"use client";

import Link from "next/link";
import { useAuthSession } from "../../components/auth";
import { useSubscription } from "../../components/subscription";
import { plans } from "../../lib/plans";

export function SettingsView() {
  const { ready, user, openLogin } = useAuthSession();
  const subscription = useSubscription();

  return (
    <>
      <h1>Settings</h1>
      {!ready ? (
        <div className="skeleton" role="status"><span className="sr-only">Loading settings</span></div>
      ) : !user ? (
        <div className="reader-access">
          <img className="settings-art" src="/summarist/landing.png" alt="" width={180} height={171} />
          <p>Log in to view your email and subscription.</p>
          <button type="button" className="reader-action" onClick={() => openLogin("/settings")}>Login</button>
        </div>
      ) : (
        <div className="settings-sections">
          <section aria-labelledby="settings-email">
            <h2 id="settings-email">Email</h2>
            <p>{user.email ?? "Guest account"}</p>
          </section>
          <section aria-labelledby="settings-plan">
            <h2 id="settings-plan">Subscription</h2>
            {subscription.loading ? <div className="skeleton" role="status"><span className="sr-only">Loading subscription</span></div>
              : subscription.error ? <p role="alert">{subscription.error}</p>
                : <>
                    <p>{subscription.billing?.plan && subscription.billing.plan !== "basic" ? plans[subscription.billing.plan].name : "Basic"}</p>
                    {subscription.billing?.status === "trialing" && <p>Free trial active</p>}
                    {!subscription.paid && <Link className="reader-action" href="/choose-plan">Upgrade</Link>}
                  </>}
          </section>
        </div>
      )}
    </>
  );
}
