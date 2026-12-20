"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { StorefrontShell } from "@/components/storefront-shell";
import { useStore } from "@/context/store";

export default function LoginPage() {
  return (
    <StorefrontShell>
      <Login />
    </StorefrontShell>
  );
}

function Login() {
  const router = useRouter();
  const { currentCustomer, cart } = useStore();

  useEffect(() => {
    if (currentCustomer) router.replace(cart.length ? "/checkout" : "/account");
  }, [currentCustomer, cart.length, router]);

  return (
    <section className="mx-auto grid max-w-[980px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-20">
      <div>
        <p className="eyebrow">Velmora members</p>
        <h1 className="font-display mt-3 text-4xl leading-none sm:text-5xl">Your ritual, remembered.</h1>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Sign in to place orders, track deliveries, and collect Velmora Glow Points on every purchase — redeemable on
          your next order.
        </p>
      </div>
      <div className="border border-border p-7">
        <AuthForm onSuccess={() => undefined} />
      </div>
    </section>
  );
}
