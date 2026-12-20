type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name?: string; email?: string; contact?: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
};

type RazorpayInstance = { open: () => void; on: (event: "payment.failed", cb: (e: { error?: { description?: string } }) => void) => void };

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export type PaymentOutcome =
  | { status: "paid"; paymentId: string }
  | { status: "unconfigured" }
  | { status: "cancelled" }
  | { status: "failed"; message: string };

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
    script.addEventListener("error", () => resolve(false));
    if (!existing) {
      script.src = SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

export async function payWithRazorpay(details: {
  amount: number;
  name: string;
  email: string;
  phone: string;
}): Promise<PaymentOutcome> {
  const orderResponse = await fetch("/api/razorpay/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: details.amount }),
  }).catch(() => null);
  if (!orderResponse) return { status: "failed", message: "You seem to be offline. Please try again." };
  const order = (await orderResponse.json()) as {
    configured?: boolean;
    orderId?: string;
    amount?: number;
    currency?: string;
    keyId?: string;
    error?: string;
  };
  if (order.configured === false) return { status: "unconfigured" };
  if (!orderResponse.ok || !order.orderId || !order.keyId) {
    return { status: "failed", message: order.error ?? "Could not start the payment." };
  }

  if (!(await loadScript()) || !window.Razorpay) {
    return { status: "failed", message: "Razorpay Checkout could not load. Check your connection." };
  }
  const Razorpay = window.Razorpay;

  return new Promise((resolve) => {
    let lastError = "";
    const checkout = new Razorpay({
      key: order.keyId!,
      amount: order.amount!,
      currency: order.currency ?? "INR",
      order_id: order.orderId!,
      name: "VELMORA",
      description: "Everyday beauty, beautifully you",
      prefill: { name: details.name, email: details.email, contact: details.phone },
      theme: { color: "#6E2F45" },
      handler: async (response) => {
        const verify = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(response),
        }).catch(() => null);
        const result = verify ? ((await verify.json()) as { verified?: boolean; paymentId?: string }) : null;
        resolve(
          result?.verified && result.paymentId
            ? { status: "paid", paymentId: result.paymentId }
            : { status: "failed", message: "We couldn’t verify that payment, so the order was not placed. Please try again." },
        );
      },
      modal: {
        ondismiss: () => resolve(lastError ? { status: "failed", message: lastError } : { status: "cancelled" }),
      },
    });
    // Razorpay keeps its window open after a failed attempt so the shopper can retry there.
    checkout.on("payment.failed", (event) => {
      lastError = event.error?.description ?? "The payment failed. Please try again.";
    });
    checkout.open();
  });
}
