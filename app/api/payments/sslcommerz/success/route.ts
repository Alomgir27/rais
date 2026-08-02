import { NextRequest, NextResponse } from "next/server";
import { isValidSslcommerzStatus, validateSslcommerzPayment } from "@/lib/sslcommerz";
import { markOrderPaidBySslTranId } from "@/lib/commerce";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

/**
 * SSLCommerz redirects the customer's browser here (via a POSTed HTML form)
 * after a successful payment. We re-validate server-to-server before
 * trusting the payment and marking the order as paid.
 */
export async function POST(request: NextRequest) {
  let tranId: string | null = null;
  let valId: string | null = null;

  try {
    const formData = await request.formData();
    tranId = formData.get("tran_id")?.toString() ?? null;
    valId = formData.get("val_id")?.toString() ?? null;
  } catch {
    // fall through — handled below
  }

  if (!tranId || !valId) {
    return NextResponse.redirect(`${APP_URL}/checkout?error=payment_failed`, 303);
  }

  try {
    const validation = await validateSslcommerzPayment(valId);
    if (
      !validation ||
      !isValidSslcommerzStatus(validation.status) ||
      validation.tran_id !== tranId
    ) {
      return NextResponse.redirect(`${APP_URL}/checkout?error=payment_failed`, 303);
    }

    const order = await markOrderPaidBySslTranId(tranId, valId);
    if (!order) {
      return NextResponse.redirect(`${APP_URL}/checkout?error=payment_failed`, 303);
    }

    return NextResponse.redirect(
      `${APP_URL}/checkout/success?order=${order.id}`,
      303,
    );
  } catch (error) {
    console.error("[api/payments/sslcommerz/success] validation failed", error);
    return NextResponse.redirect(`${APP_URL}/checkout?error=payment_failed`, 303);
  }
}
