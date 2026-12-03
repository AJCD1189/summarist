"use client";

import { useEffect, useState } from "react";
import { useAuthSession } from "./auth";
import type { BillingStatus } from "../lib/plans";

type StatusResult = {
  uid: string;
  billing?: BillingStatus;
  error?: string;
};

export function useSubscription(enabled = true) {
  const { user } = useAuthSession();
  const [result, setResult] = useState<StatusResult | null>(null);

  useEffect(() => {
    if (!enabled || !user || user.isAnonymous) return;
    const controller = new AbortController();
    async function load() {
      if (!user) return;
      try {
        const token = await user.getIdToken();
        const request = await fetch("/api/billing", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: "no-store",
        });
        const payload = await request.json();
        if (!request.ok) throw new Error(payload.error);
        if (!controller.signal.aborted) setResult({ uid: user.uid, billing: payload });
      } catch {
        if (!controller.signal.aborted) setResult({ uid: user.uid, error: "Subscription status couldn’t load. Try refreshing." });
      }
    }
    void load();
    return () => controller.abort();
  }, [enabled, user]);

  if (!enabled || !user || user.isAnonymous) return { loading: false, paid: false };
  const current = result?.uid === user.uid ? result : null;
  return { loading: !current, paid: Boolean(current?.billing && current.billing.plan !== "basic"), ...current };
}
