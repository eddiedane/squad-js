import type { SquadCurrency, SquadPaymentChannel } from './common.js';

/**
 * Parameters to initiate an inline payment transaction.
 */
export interface InitiateTransactionParams {
  /**
   * Amount to charge, in the lowest currency unit (e.g. kobo for NGN, cents for USD).
   * Example: For ₦1,000, pass `1000 * 100` (100000).
   */
  amount: number;

  /**
   * Customer's email address.
   */
  email: string;

  /**
   * Currency code for the transaction. Defaults to 'NGN'.
   */
  currency?: SquadCurrency;

  /**
   * Payment initiation style. Typically 'inline'.
   */
  initiate_type?: 'inline' | string;

  /**
   * Unique transaction reference. If omitted, Squad generates one automatically.
   */
  transaction_ref?: string;

  /**
   * Name of the customer.
   */
  customer_name?: string;

  /**
   * URL to redirect the customer to after payment completes.
   */
  callback_url?: string;

  /**
   * List of allowed payment channels for this transaction.
   * Options: 'card', 'bank', 'ussd', 'transfer'.
   */
  payment_channels?: SquadPaymentChannel[];

  /**
   * Arbitrary custom key-value pairs stored with the transaction.
   */
  metadata?: Record<string, unknown>;

  /**
   * Whether to pass transaction processing charge to the customer.
   */
  pass_charge?: boolean;

  /**
   * Unique sub-merchant ID when splitting funds for an aggregator account.
   */
  sub_merchant_id?: string;
}

/**
 * Response payload from initiating a transaction.
 */
export interface InitiateTransactionData {
  checkout_url: string;
  transaction_ref: string;
  merchant_info?: {
    merchant_id?: string;
    merchant_name?: string;
    merchant_logo?: string;
  };
}

/**
 * Verified details of a completed or pending transaction.
 */
export interface VerifyTransactionData {
  transaction_amount: number;
  transaction_ref: string;
  email: string;
  transaction_status: 'Success' | 'Failed' | 'Pending' | 'Abandoned' | string;
  transaction_currency_id: SquadCurrency | string;
  created_at: string;
  gateway_transaction_ref?: string;
  merchant_amount?: number;
  payment_information?: {
    payment_type?: string;
    pan?: string;
    card_type?: string;
    token_id?: string;
    [key: string]: unknown;
  };
  meta?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Parameters to charge a customer's previously saved card token.
 */
export interface ChargeCardParams {
  /**
   * Amount in lowest currency denomination (kobo/cents).
   */
  amount: number;

  /**
   * Card token generated during a prior successful payment.
   */
  token_id: string;

  /**
   * Unique transaction reference.
   */
  transaction_ref?: string;

  /**
   * Currency code. Defaults to 'NGN'.
   */
  currency_id?: SquadCurrency;
}

export interface ChargeCardData {
  transaction_ref: string;
  status: string;
  amount: number;
  [key: string]: unknown;
}

/**
 * Parameters to cancel an active recurring card authorization.
 */
export interface CancelRecurringParams {
  /**
   * Authorization code(s) to cancel/revoke.
   */
  auth_code: string | string[];
}

export interface CancelRecurringData {
  message?: string;
  [key: string]: unknown;
}

/**
 * Parameters to request a refund on a completed transaction.
 */
export interface RefundParams {
  /**
   * Unique reference identifying the payment channel/medium (from webhook or verify).
   */
  gateway_transaction_ref: string;

  /**
   * Unique reference identifying the transaction.
   */
  transaction_ref: string;

  /**
   * Refund scope: 'Full' or 'Partial'.
   */
  refund_type: 'Full' | 'Partial';

  /**
   * Merchant justification for issuing the refund.
   */
  reason_for_refund: string;

  /**
   * Required when `refund_type` is 'Partial'. Amount in kobo/cents.
   */
  refund_amount?: number;
}

export interface RefundData {
  gateway_refund_status: string;
  refund_status: number;
  refund_reference: string;
  [key: string]: unknown;
}
