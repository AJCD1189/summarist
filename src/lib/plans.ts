export const plans = {
  monthly: { name: "Premium", price: "$9.99", interval: "month", cents: 999 },
  yearly: { name: "Premium Plus", price: "$99.99", interval: "year", cents: 9999 },
} as const;

export type PaidPlan = keyof typeof plans;
export type BillingStatus = {
  plan: "basic" | PaidPlan;
  status: "inactive" | "active" | "trialing";
  available: boolean;
};
