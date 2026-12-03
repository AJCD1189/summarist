import { createHash, randomUUID } from "node:crypto";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import Stripe from "stripe";
import { plans, type BillingStatus, type PaidPlan } from "../../../lib/plans";


class BillingError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

type CheckoutAttempt = {
  id: string;
  plan: PaidPlan;
  expiresAt: number;
  trial: boolean;
  price: string;
  origin: string;
  sessionId?: string;
};

function configuration() {
  const secret = process.env.STRIPE_SECRET_KEY;
  const monthly = process.env.STRIPE_MONTHLY_PRICE_ID;
  const yearly = process.env.STRIPE_YEARLY_PRICE_ID;
  const origin = process.env.SUMMARIST_ORIGIN;
  if (!secret?.startsWith("sk_test_") || !monthly || !yearly || monthly === yearly || !origin) return null;
  return { stripe: new Stripe(secret, { timeout: 10000, maxNetworkRetries: 2 }), prices: { monthly, yearly }, origin: new URL(origin).origin };
}

function adminApp() {
  const name = "summarist-billing";
  const existing = getApps().find((app) => app.name === name);
  if (existing) return existing;
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const credential = json ? cert(JSON.parse(json)) : applicationDefault();
  return initializeApp({ credential, projectId: process.env.FIREBASE_PROJECT_ID }, name);
}

async function verifiedUser(request: Request) {
  const token = /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) throw new BillingError("Log in to continue.", 401);

  const app = adminApp();
  try {
    const identity = await getAuth(app).verifyIdToken(token);
    return { identity, db: getFirestore(app) };
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? error.code : null;
    if (code === "auth/argument-error" || code === "auth/id-token-expired" || code === "auth/invalid-id-token") {
      throw new BillingError("Your session expired. Log in again.", 401);
    }
    throw error;
  }
}

function response(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function failure(error: unknown) {
  if (error instanceof BillingError) return response({ error: error.message }, error.status);
  console.error("Summarist billing request failed", typeof error === "object" && error && "code" in error ? error.code : "unknown");
  return response({ error: "Billing is unavailable right now. Try again in a moment." }, 503);
}

async function accountSubscriptions(stripe: Stripe, customer: string, prices: Record<PaidPlan, string>) {
  let plan: BillingStatus["plan"] = "basic";
  let status: BillingStatus["status"] = "inactive";
  let usedTrial = false;
  let checkoutBlocked = false;

  for await (const subscription of stripe.subscriptions.list({ customer, status: "all", limit: 100 })) {
    for (const item of subscription.items.data) {
      const itemPlan = item.price.id === prices.yearly ? "yearly" : item.price.id === prices.monthly ? "monthly" : null;
      if (!itemPlan) continue;

      if (subscription.trial_start != null) usedTrial = true;
      if (subscription.status !== "canceled" && subscription.status !== "incomplete_expired") checkoutBlocked = true;

      if (subscription.status === "active" || subscription.status === "trialing") {
        if (plan === "basic" || itemPlan === "yearly") {
          plan = itemPlan;
          status = subscription.status === "trialing" ? "trialing" : "active";
        }
      }
    }
  }

  return { plan, status, usedTrial, checkoutBlocked };
}

export async function GET(request: Request) {
  try {
    const config = configuration();
    if (!config) return response({ plan: "basic", status: "inactive", available: false } satisfies BillingStatus);
    const { identity, db } = await verifiedUser(request);
    const record = await db.collection("summaristBilling").doc(identity.uid).get();
    const customer = record.get("customer") as string | undefined;
    if (!customer) return response({ plan: "basic", status: "inactive", available: true } satisfies BillingStatus);
    const { plan, status } = await accountSubscriptions(config.stripe, customer, config.prices);
    return response({ plan, status, available: true } satisfies BillingStatus);
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request) {
  try {
    const config = configuration();
    if (!config) throw new BillingError("Stripe test checkout has not been configured.", 503);
    const { stripe, prices, origin } = config;
    if (request.headers.get("origin") !== origin) throw new BillingError("Open checkout from Summarist.", 403);
    const { identity, db } = await verifiedUser(request);
    if (identity.firebase.sign_in_provider === "anonymous" || !identity.email) {
      throw new BillingError("Use an account with an email address to subscribe.", 403);
    }

    const input = await request.json().catch(() => null);
    const plan: unknown = input?.plan;
    if (plan !== "monthly" && plan !== "yearly") throw new BillingError("Choose a subscription plan.", 400);

    const ref = db.collection("summaristBilling").doc(identity.uid);
    let customer = (await ref.get()).get("customer") as string | undefined;
    if (!customer) {
      const userKey = createHash("sha256").update(identity.uid).digest("hex");
      const created = await stripe.customers.create({ metadata: { firebaseUID: identity.uid } }, { idempotencyKey: `summarist-customer-${userKey}` });
      customer = await db.runTransaction(async (transaction) => {
        const existing = (await transaction.get(ref)).get("customer") as string | undefined;
        if (existing) return existing;
        transaction.set(ref, { customer: created.id }, { merge: true });
        return created.id;
      });
    }

    const membership = await accountSubscriptions(stripe, customer, prices);
    if (membership.checkoutBlocked) throw new BillingError("This account already has a subscription on file. Check Settings or manage it in Stripe.", 409);

    const price = await stripe.prices.retrieve(prices[plan]);
    if (!price.active || price.livemode || price.currency !== "usd" || price.unit_amount !== plans[plan].cents ||
      price.recurring?.interval !== plans[plan].interval || price.recurring?.interval_count !== 1) {
      throw new BillingError("The Stripe price does not match the selected plan. Check the test prices in Stripe.", 503);
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const attempt = await db.runTransaction(async (transaction) => {
      const existing = (await transaction.get(ref)).get("attempt") as CheckoutAttempt | undefined;
      if (existing && existing.expiresAt > timestamp) {
        if (existing.plan !== plan) {
          throw new BillingError(`Resume your ${existing.plan} checkout, or wait for it to expire before switching plans.`, 409);
        }
        return existing;
      }
      const next: CheckoutAttempt = {
        id: randomUUID(),
        plan,
        price: price.id,
        origin,
        expiresAt: timestamp + 3600,
        trial: plan === "yearly" && !membership.usedTrial,
      };
      transaction.update(ref, { attempt: next });
      return next;
    });

    if (!attempt.sessionId && attempt.expiresAt - timestamp < 1810) {
      throw new BillingError("The previous checkout attempt is expiring. Try again later.", 409);
    }

    const session = attempt.sessionId
      ? await stripe.checkout.sessions.retrieve(attempt.sessionId)
      : await stripe.checkout.sessions.create({
        mode: "subscription",
        customer,
        client_reference_id: identity.uid,
        line_items: [{ price: attempt.price, quantity: 1 }],
        allowed_payment_method_types: ["card"],
        expires_at: attempt.expiresAt,
        success_url: `${attempt.origin}/settings?checkout=success`,
        cancel_url: `${attempt.origin}/choose-plan`,
        ...(attempt.trial ? { subscription_data: { trial_period_days: 7 } } : {}),
      }, { idempotencyKey: `summarist-checkout-${attempt.id}` });

    if (session.status !== "open" || !session.url) throw new BillingError("Checkout is closed. Check your subscription in Settings.", 409);
    if (!attempt.sessionId) {
      await db.runTransaction(async (transaction) => {
        const current = (await transaction.get(ref)).get("attempt") as CheckoutAttempt | undefined;
        if (current?.id === attempt.id) transaction.update(ref, { "attempt.sessionId": session.id });
      });
    }
    return response({ url: session.url });
  } catch (error) {
    return failure(error);
  }
}
