import { NextRequest, NextResponse } from "next/server";
import { isValidSslcommerzStatus, validateSslcommerzPayment } from "@/lib/sslcommerz";
import { markOrderPaidBySslTranId } from "@/lib/commerce";

/**
 * SSLCommerz's server-to-server Instant Payment Notification. Idempotent —
 * `markOrderPaidBySslTranId` is a no-op if the order is already PAID, so
 * this is safe to receive multiple times (and safe to receive in addition
 * to the browser-facing /success redirect above).
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const tranId = formData.get("tran_id")?.toString();
    const valId = formData.get("val_id")?.toString();

    if (!tranId || !valId) {
      return NextResponse.json({ error: "Missing tran_id or val_id" }, { status: 400 });
    }

    const validation = await validateSslcommerzPayment(valId);
    if (
      !validation ||
      !isValidSslcommerzStatus(validation.status) ||
      validation.tran_id !== tranId
    ) {
      return NextResponse.json({ error: "Invalid transaction" }, { status: 400 });
    }

    await markOrderPaidBySslTranId(tranId, valId);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[api/payments/sslcommerz/ipn] handler failed", error);
    return NextResponse.json({ error: "IPN handler failed" }, { status: 500 });
  }
}
