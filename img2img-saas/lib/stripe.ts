import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
  typescript: true,
});

// Credit packages
export const CREDIT_PACKAGES = [
  {
    id: "starter",
    name: "Starter",
    credits: 100,
    price: 500, // $5.00 in cents
    priceDisplay: "$5",
    description: "100 credits · ~16 images",
  },
  {
    id: "pro",
    name: "Pro",
    credits: 300,
    price: 1200, // $12.00
    priceDisplay: "$12",
    description: "300 credits · ~50 images",
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    credits: 800,
    price: 2500, // $25.00
    priceDisplay: "$25",
    description: "800 credits · ~133 images",
  },
];

export function getPackageById(id: string) {
  return CREDIT_PACKAGES.find((p) => p.id === id);
}
