import type { SquadCurrency } from './common.js';

export interface PaymentLinkAmount {
  amount: number;
  currency_id: SquadCurrency | string;
}

/**
 * Parameters to create a shareable payment link.
 */
export interface CreatePaymentLinkParams {
  /** Title or display name of the payment link */
  name: string;

  /** Unique URL-friendly slug/hash for the link */
  hash: string;

  /** Status of the link: 1 for Active, 0 for Inactive */
  link_status: 1 | 0;

  /** Expiration timestamp in ISO 8601 format (e.g. '2026-12-31T23:59:59.000Z') */
  expire_by: string;

  /** Accepted currency amounts in lowest denomination (kobo/cents) */
  amounts: PaymentLinkAmount[];

  /** Primary currency code */
  currency_id: SquadCurrency | string;

  /** Public description of the purpose of the payment */
  description: string;

  /** Optional URL where customer is redirected after successful payment */
  redirect_link?: string;

  /** Optional message displayed to the customer upon payment completion */
  return_msg?: string;
}

export interface PaymentLinkData {
  link_url?: string;
  hash: string;
  name: string;
  status: string | number;
  [key: string]: unknown;
}
