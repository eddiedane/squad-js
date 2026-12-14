/**
 * Supported Squad deployment environments.
 */
export type SquadEnvironment = 'sandbox' | 'production';

/**
 * Options used to initialize the Squad client instance.
 */
export interface SquadConfig {
  /**
   * Secret API key obtained from your Squad dashboard.
   * Can be either sandbox (`sandbox_sk_...`) or production (`sk_...`).
   */
  secretKey: string;

  /**
   * Target environment. If omitted, it will automatically be inferred
   * from the `secretKey` prefix (`sandbox_sk_` -> 'sandbox', otherwise 'production').
   */
  environment?: SquadEnvironment;

  /**
   * Custom API base URL if you need to proxy or mock Squad endpoints.
   * Overrides the automatic environment URL.
   */
  baseUrl?: string;

  /**
   * Optional Merchant ID. When supplied, it is automatically prefixed to
   * transfer and payout references (e.g. `MERCHANTID_ref`) as required by Squad.
   */
  merchantId?: string;

  /**
   * Request timeout in milliseconds. Defaults to 30000 (30 seconds).
   */
  timeoutMs?: number;

  /**
   * Custom fetch implementation (optional, defaults to global `fetch`).
   */
  fetch?: typeof fetch;
}

/**
 * Standard envelope returned by Squad API endpoints.
 */
export interface SquadResponse<T> {
  status: number;
  success: boolean;
  message: string;
  data: T;
}

/**
 * Supported payment channels.
 */
export type SquadPaymentChannel = 'card' | 'bank' | 'ussd' | 'transfer';

/**
 * Supported transaction currencies.
 */
export type SquadCurrency = 'NGN' | 'USD';
