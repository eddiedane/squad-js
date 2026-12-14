import type { SquadCurrency } from './common.js';

/**
 * Parameters to verify a destination bank account.
 */
export interface AccountLookupParams {
  /**
   * The destination bank's unique NIP bank code (e.g. '000013' for GTBank).
   */
  bank_code: string;

  /**
   * 10-digit NUBAN destination bank account number.
   */
  account_number: string;
}

export interface AccountLookupData {
  account_name: string;
  account_number: string;
  bank_code?: string;
  [key: string]: unknown;
}

/**
 * Parameters to initiate a transfer/payout to an external bank account.
 */
export interface InitiateTransferParams {
  /**
   * Unique transaction reference.
   * Note: Squad requires appending your Merchant ID (e.g. 'MERCHANTID_12345').
   * If `merchantId` was provided during Squad client setup, squad-js automatically
   * prefixes it for you if it isn't already prefixed.
   */
  transaction_reference: string;

  /**
   * Amount to transfer, in kobo (e.g. 500000 for ₦5,000).
   */
  amount: number;

  /**
   * Destination bank's NIP code (e.g. '000013').
   */
  bank_code: string;

  /**
   * 10-digit NUBAN account number.
   */
  account_number: string;

  /**
   * Exact account name, as returned by `squad.transfers.lookupAccount`.
   */
  account_name: string;

  /**
   * Narrative or remark accompanying the transfer.
   */
  remark: string;

  /**
   * Currency code. Defaults to 'NGN'.
   */
  currency_id?: SquadCurrency;
}

export interface InitiateTransferData {
  transaction_reference: string;
  response_description?: string;
  status?: string;
  [key: string]: unknown;
}

/**
 * Merchant ledger wallet balance.
 */
export interface MerchantBalanceData {
  /**
   * Available balance in kobo.
   */
  balance: number;

  /**
   * Currency code (e.g. 'NGN').
   */
  currency_id: string;

  merchant_id?: string;
  [key: string]: unknown;
}
