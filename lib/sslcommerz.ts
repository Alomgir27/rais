import SSLCommerzPayment from "sslcommerz-lts";

/** Whether real (non-placeholder) SSLCommerz sandbox/live credentials are present. */
export function isSslcommerzConfigured(): boolean {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  return Boolean(
    storeId &&
      storePassword &&
      !storeId.includes("replace_me") &&
      !storePassword.includes("replace_me"),
  );
}

/** Lazily builds an SSLCommerz client, or `null` if not configured. */
export function getSslcommerzClient(): SSLCommerzPayment | null {
  if (!isSslcommerzConfigured()) return null;

  const storeId = process.env.SSLCOMMERZ_STORE_ID!;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD!;
  const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

  return new SSLCommerzPayment(storeId, storePassword, isLive);
}

export type SslcommerzInitData = {
  total_amount: number;
  currency: string;
  tran_id: string;
  success_url: string;
  fail_url: string;
  cancel_url: string;
  ipn_url: string;
  cus_name: string;
  cus_email: string;
  cus_add1: string;
  cus_add2?: string;
  cus_city: string;
  cus_state: string;
  cus_postcode: string;
  cus_country: string;
  cus_phone: string;
  ship_name: string;
  ship_add1: string;
  ship_add2?: string;
  ship_city: string;
  ship_state: string;
  ship_postcode: string;
  ship_country: string;
  product_name: string;
  product_category: string;
  product_profile: string;
  shipping_method: string;
};

/** Initializes an SSLCommerz payment session and returns the GatewayPageURL to redirect to. */
export async function initSslcommerzPayment(
  data: SslcommerzInitData,
): Promise<string | null> {
  const client = getSslcommerzClient();
  if (!client) return null;

  const response = await client.init(data);
  return typeof response?.GatewayPageURL === "string" ? response.GatewayPageURL : null;
}

export type SslcommerzValidationResult = {
  status: string;
  tran_id: string;
  val_id: string;
  amount: string;
  currency: string;
  [key: string]: unknown;
};

/** Server-to-server validation of a transaction against SSLCommerz — always call this before trusting a payment. */
export async function validateSslcommerzPayment(
  val_id: string,
): Promise<SslcommerzValidationResult | null> {
  const client = getSslcommerzClient();
  if (!client) return null;

  const response = await client.validate({ val_id });
  return (response as SslcommerzValidationResult) ?? null;
}

/** A validation response is only trustworthy when the status is VALID or VALIDATED. */
export function isValidSslcommerzStatus(status: string | undefined): boolean {
  return status === "VALID" || status === "VALIDATED";
}
