"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/requireUser";
import { getStripe } from "@/lib/billing/stripe";

export async function startProCheckout() {
  const { user } = await requireUser();

  const priceId = process.env.STRIPE_PRICE_ID;
  if (!priceId) {
    throw new Error("Missing STRIPE_PRICE_ID (create the $7.99/mo price in Stripe and paste the price_... id)");
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    client_reference_id: user.id,
    customer_email: user.email ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: {
      metadata: {
        user_id: user.id,
      },
    },
    success_url: `${appUrl}/settings?checkout=success`,
    cancel_url: `${appUrl}/pro?checkout=cancel`,
    metadata: {
      user_id: user.id,
    },
  });

  if (!session.url) {
    throw new Error("Stripe checkout session missing url");
  }

  redirect(session.url);
}
