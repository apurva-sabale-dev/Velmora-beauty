import { razorpayKeys } from "@/lib/razorpay";

const MAX_AMOUNT_RUPEES = 500_000;

export async function POST(request: Request) {
  const keys = razorpayKeys();
  if (!keys) {
    return Response.json({ configured: false, error: "Razorpay test keys are not configured." }, { status: 503 });
  }

  let amount = 0;
  try {
    const body = (await request.json()) as { amount?: unknown };
    amount = Number(body.amount);
  } catch {
    // handled by the validation below
  }
  if (!Number.isFinite(amount) || amount < 1 || amount > MAX_AMOUNT_RUPEES) {
    return Response.json({ error: "Invalid order amount." }, { status: 400 });
  }

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `velmora_${Date.now().toString(36)}`,
    }),
  });
  const data = (await response.json()) as { id?: string; amount?: number; currency?: string; error?: { description?: string } };
  if (!response.ok || !data.id) {
    return Response.json({ error: data.error?.description ?? "Razorpay could not create the order." }, { status: 502 });
  }

  return Response.json({ configured: true, orderId: data.id, amount: data.amount, currency: data.currency, keyId: keys.keyId });
}
