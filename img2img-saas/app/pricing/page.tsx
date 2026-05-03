"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { CREDIT_PACKAGES } from "@/lib/stripe";

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const handlePurchase = async (packageId: string) => {
    setLoading(packageId);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const res = await fetch("/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ packageId }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to create checkout");
      }
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-16 text-center">
        <h1 className="text-3xl font-bold sm:text-5xl">
          Simple, Transparent Pricing
        </h1>
        <p className="mt-4 text-lg text-dark-200">
          Pay only for what you use. No subscriptions, no hidden fees.
        </p>
      </div>

      {/* Credit Packages */}
      <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-3">
        {CREDIT_PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className={`card relative ${
              pkg.popular
                ? "border-primary-500 shadow-lg shadow-primary-500/10"
                : ""
            }`}
          >
            {pkg.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-primary-600 px-4 py-1 text-xs font-semibold text-white">
                  Most Popular
                </span>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-lg font-bold">{pkg.name}</h3>
              <div className="mt-2">
                <span className="text-4xl font-bold">{pkg.priceDisplay}</span>
              </div>
              <p className="mt-2 text-sm text-dark-200">{pkg.description}</p>
            </div>

            <button
              onClick={() => handlePurchase(pkg.id)}
              disabled={loading === pkg.id}
              className={`w-full ${
                pkg.popular ? "btn-primary" : "btn-secondary"
              }`}
            >
              {loading === pkg.id ? "Loading..." : "Buy Credits"}
            </button>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="mx-auto mt-24 max-w-2xl">
        <h2 className="mb-8 text-center text-2xl font-bold">
          Frequently Asked Questions
        </h2>

        <div className="space-y-6">
          {[
            {
              q: "How do credits work?",
              a: "Each image generation costs credits depending on the model. SD3.5 Medium costs 4 credits, SD3.5 Large costs 6 credits. You can generate about 25 images with the Starter pack.",
            },
            {
              q: "Do credits expire?",
              a: "No. Your credits never expire and roll over indefinitely.",
            },
            {
              q: "What payment methods do you accept?",
              a: "We accept all major credit cards, Apple Pay, and Google Pay through Stripe.",
            },
            {
              q: "Can I get a refund?",
              a: "Yes, unused credits can be refunded within 7 days of purchase. Contact support@pixelforge.ai.",
            },
            {
              q: "Is there a free trial?",
              a: "Yes! Every new account gets 10 free credits to try out the service. No credit card required.",
            },
          ].map((item) => (
            <div key={item.q} className="card">
              <h3 className="mb-2 font-semibold">{item.q}</h3>
              <p className="text-sm text-dark-200">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
