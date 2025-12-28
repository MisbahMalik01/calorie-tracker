import { redirect } from "next/navigation";
import { getUserEntitlement } from "@/lib/billing/entitlements";

export async function requireProAccess(userId: string) {
  const entitlement = await getUserEntitlement(userId);

  if (!entitlement.isProActive) {
    redirect("/pro");
  }

  return entitlement;
}
