import { NextResponse } from "next/server";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export async function POST() {
  return NextResponse.redirect(`${APP_URL}/checkout?error=payment_cancelled`, 303);
}

export async function GET() {
  return NextResponse.redirect(`${APP_URL}/checkout?error=payment_cancelled`, 303);
}
