/**
 * Webhook event payload for a successful charge.
 */
export interface ChargeSuccessfulEvent {
  Event: 'charge_successful';
  TransactionRef: string;
  Body: {
    amount: number;
    transaction_ref: string;
    gateway_ref: string;
    transaction_status: 'Success' | string;
    email: string;
    merchant_amount?: number;
    fee?: number;
    currency: string;
    customer_name?: string;
    payment_type?: string;
    card_type?: string;
    pan?: string;
    token_id?: string;
    recurring_auth_code?: string;
    meta?: Record<string, unknown>;
    created_at: string;
    [key: string]: unknown;
  };
}

/**
 * Webhook event payload for a successful payout transfer.
 */
export interface TransferSuccessfulEvent {
  Event: 'transfer_successful';
  TransactionRef: string;
  Body: {
    amount: number;
    transaction_reference: string;
    recipient_account_number: string;
    recipient_account_name: string;
    recipient_bank_code: string;
    fee: number;
    currency_id: string;
    status: 'Success' | string;
    created_at: string;
    [key: string]: unknown;
  };
}

/**
 * Webhook event payload for a failed payout transfer.
 */
export interface TransferFailedEvent {
  Event: 'transfer_failed';
  TransactionRef: string;
  Body: {
    amount: number;
    transaction_reference: string;
    recipient_account_number?: string;
    reason: string;
    currency_id: string;
    status: 'Failed' | string;
    [key: string]: unknown;
  };
}

/**
 * Webhook event payload when a dynamic virtual account receives a valid payment.
 */
export interface DynamicVirtualAccountSuccessEvent {
  Event: 'virtual_account_success' | 'dva_success';
  TransactionRef: string;
  Body: {
    virtual_account_number: string;
    amount: number;
    transaction_ref: string;
    sender_account_name?: string;
    sender_bank?: string;
    settlement_amount?: number;
    created_at: string;
    [key: string]: unknown;
  };
}

/**
 * Webhook event payload when a dynamic virtual account expires without payment.
 */
export interface DynamicVirtualAccountExpiredEvent {
  Event: 'virtual_account_expired' | 'dva_expired';
  TransactionRef: string;
  Body: {
    virtual_account_number: string;
    transaction_ref: string;
    created_at: string;
    [key: string]: unknown;
  };
}

/**
 * Webhook event payload when an incoming payment to a DVA does not match expected amount.
 */
export interface DynamicVirtualAccountMismatchEvent {
  Event: 'virtual_account_mismatch' | 'dva_mismatch';
  TransactionRef: string;
  Body: {
    virtual_account_number: string;
    expected_amount: number;
    received_amount: number;
    transaction_ref: string;
    [key: string]: unknown;
  };
}

/**
 * Fallback event for any other or future Squad webhook notifications.
 */
export interface GenericSquadEvent {
  Event: string;
  TransactionRef?: string;
  Body?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Discriminated union of all recognized Squad webhook events.
 */
export type SquadWebhookEvent =
  | ChargeSuccessfulEvent
  | TransferSuccessfulEvent
  | TransferFailedEvent
  | DynamicVirtualAccountSuccessEvent
  | DynamicVirtualAccountExpiredEvent
  | DynamicVirtualAccountMismatchEvent;
