import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/billing/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return new NextResponse("Missing STRIPE_WEBHOOK_SECRET", { status: 500 });
  }

  const stripe = getStripe();
  const body = await request.text();

  const signature = (await headers()).get("stripe-signature");
  if (!signature) {
    return new NextResponse("Missing stripe-signature", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = (session.client_reference_id ?? session.metadata?.user_id) || undefined;

    if (userId) {
      await supabase
        .from("users")
        .update({ subscription_status: "pro" })
        .eq("id", userId);
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const userId = sub.metadata?.user_id || undefined;

    if (userId) {
      await supabase
        .from("users")
        .update({ subscription_status: "expired" })
        .eq("id", userId);
    }
  }

  if (event.type === "customer.subscription.updated") {
    const sub = event.data.object as Stripe.Subscription;
    const userId = sub.metadata?.user_id || undefined;

    if (userId) {
      const isActive = sub.status === "active" || sub.status === "trialing";
      await supabase
        .from("users")
        .update({ subscription_status: isActive ? "pro" : "expired" })
        .eq("id", userId);
    }
  }

  return NextResponse.json({ received: true });
}
