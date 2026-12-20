export function razorpayKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.startsWith("PASTE_") || keySecret.startsWith("PASTE_")) return null;
  return { keyId, keySecret };
}
