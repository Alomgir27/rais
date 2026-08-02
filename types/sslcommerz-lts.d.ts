/**
 * Minimal type declarations for `sslcommerz-lts` — the package ships no
 * official TypeScript types. See https://github.com/sslcommerz/SSLCommerz-NodeJS
 */
declare module "sslcommerz-lts" {
  export type SslcommerzApiResponse = Record<string, unknown> & {
    status?: string;
    GatewayPageURL?: string;
  };

  export default class SSLCommerzPayment {
    constructor(store_id: string, store_passwd: string, live?: boolean);
    init(data: Record<string, unknown>): Promise<SslcommerzApiResponse>;
    validate(data: Record<string, unknown>): Promise<SslcommerzApiResponse>;
    initiateRefund(data: Record<string, unknown>): Promise<SslcommerzApiResponse>;
    refundQuery(data: Record<string, unknown>): Promise<SslcommerzApiResponse>;
    transactionQueryBySessionId(
      data: Record<string, unknown>,
    ): Promise<SslcommerzApiResponse>;
    transactionQueryByTransactionId(
      data: Record<string, unknown>,
    ): Promise<SslcommerzApiResponse>;
  }
}
