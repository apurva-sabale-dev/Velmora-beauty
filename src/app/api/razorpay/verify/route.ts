import { createHmac, timingSafeEqual } from "node:crypto";
import { razorpayKeys } from "@/lib/razorpay";

export async function POST(request: Request) {
  const keys = razorpayKeys();
  if (!keys) return Response.json({ verified: false, error: "Razorpay test keys are not configured." }, { status: 503 });

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    // handled by the validation below
  }
  const orderId = body.razorpay_order_id;
  const paymentId = body.razorpay_payment_id;
  const signature = body.razorpay_signature;
  if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") {
    return Response.json({ verified: false, error: "Missing payment details." }, { status: 400 });
  }

  const expected = createHmac("sha256", keys.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const verified =
    expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));

  return Response.json({ verified, paymentId: verified ? paymentId : undefined }, { status: verified ? 200 : 400 });
}
