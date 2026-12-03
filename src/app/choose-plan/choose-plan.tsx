"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuthSession } from "../../components/auth";
import { useSubscription } from "../../components/subscription";
import { plans, type PaidPlan } from "../../lib/plans";

export function ChoosePlan() {
  const { user, ready, openLogin } = useAuthSession();
  const subscription = useSubscription();
  const [plan, setPlan] = useState<PaidPlan>("yearly");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || working || subscription.paid) return;
    if (!user || user.isAnonymous) {
      openLogin("/choose-plan");
      return;
    }
    setError("");
    setWorking(true);
    try {
      const token = await user.getIdToken();
      const request = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ plan }),
      });
      const payload = await request.json();
      if (!request.ok) throw new Error(payload.error);
      const url = new URL(payload.url);
      if (url.origin !== "https://checkout.stripe.com") throw new Error("Checkout link is unavailable. Try again.");
      window.location.assign(url.href);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout couldn’t open. Try again.");
      setWorking(false);
    }
  }

  return (
    <div className="plan-page">
      <header className="plan-header">
        <Link href="/for-you">← For you</Link>
        <Image src="/summarist/logo.png" alt="Summarist" width={165} height={38} />
        <Link href="/settings">Settings</Link>
      </header>
      <main>
        <section className="plan-hero" aria-labelledby="plan-title">
          <div>
            <h1 id="plan-title">Read and listen without limits</h1>
            <p>Unlock the full library of Summarist book summaries.</p>
          </div>
          <Image src="/summarist/pricing-top.png" alt="" width={300} height={252} />
        </section>
        <form className="plan-form" onSubmit={checkout}>
          <fieldset disabled={working}>
            <legend>Choose your plan</legend>
            {(Object.keys(plans) as PaidPlan[]).map((option) => (
              <label className="plan-option" key={option}>
                <input type="radio" name="plan" value={option} checked={option === plan} onChange={() => { setPlan(option); setError(""); }} />
                <span>
                  <strong>{plans[option].name}</strong>
                  <span>{plans[option].price} per {plans[option].interval}</span>
                  {option === "yearly" && <small>7-day free trial for eligible accounts</small>}
                </span>
              </label>
            ))}
          </fieldset>
          {subscription.paid ? <p>Your subscription is active. <Link href="/settings">View Settings</Link></p> : (
            <>
              {user?.isAnonymous && <p>Create an email account to subscribe.</p>}
              <button type="submit" disabled={!ready || working || subscription.loading}>
                {working ? "Opening checkout…" : user && !user.isAnonymous ? "Continue to test checkout" : "Log in to continue"}
              </button>
              <p className="plan-test-note">Stripe test mode uses test cards.</p>
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </form>
        <section className="plan-faq" aria-labelledby="plan-faq-title">
          <h2 id="plan-faq-title">Frequently asked questions</h2>
          <details><summary>What does Premium include?</summary><p>Both plans unlock the full collection of text and audio book summaries.</p></details>
          <details><summary>How does the trial work?</summary><p>Eligible annual subscribers get seven days before their first scheduled payment. The checkout page shows the trial and renewal terms.</p></details>
          <details><summary>Where can I check my plan?</summary><p>Open Settings after signing in to see your current subscription.</p></details>
        </section>
      </main>
    </div>
  );
}
