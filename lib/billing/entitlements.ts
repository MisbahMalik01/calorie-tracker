import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SubscriptionStatus = "trial" | "pro" | "expired";

export type UserEntitlement = {
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string | null;
  isProActive: boolean;
};

export async function getUserEntitlement(userId: string): Promise<UserEntitlement> {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("users")
    .select("subscription_status, trial_ends_at")
    .eq("id", userId)
    .maybeSingle();

  const subscriptionStatus = (data?.subscription_status ?? "trial") as SubscriptionStatus;
  const trialEndsAt = (data?.trial_ends_at ?? null) as string | null;

  const now = Date.now();
  const trialActive = trialEndsAt ? new Date(trialEndsAt).getTime() > now : false;
  const isProActive = subscriptionStatus === "pro" || (subscriptionStatus === "trial" && trialActive);

  return {
    subscriptionStatus,
    trialEndsAt,
    isProActive,
  };
}
