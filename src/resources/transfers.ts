import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type {
  AccountLookupParams,
  AccountLookupData,
  InitiateTransferParams,
  InitiateTransferData,
  MerchantBalanceData,
} from '../types/transfers.js';

/**
 * Handles account lookups, bank payouts, and merchant ledger balances.
 */
export class TransfersResource extends BaseResource {
  /**
   * Validates recipient bank account details before initiating a transfer.
   *
   * @example
   * ```ts
   * const recipient = await squad.transfers.lookupAccount({
   *   bank_code: '000013',
   *   account_number: '0123456789',
   * });
   * console.log(recipient.data.account_name);
   * ```
   */
  async lookupAccount(params: AccountLookupParams): Promise<SquadResponse<AccountLookupData>> {
    return this.client.request<AccountLookupData>({
      method: 'POST',
      path: '/payout/account/lookup',
      body: {
        bank_code: params.bank_code,
        account_number: params.account_number,
      },
    });
  }

  /**
   * Initiates a fund transfer from your Squad ledger to an external bank account.
   *
   * @example
   * ```ts
   * const transfer = await squad.transfers.initiate({
   *   transaction_reference: 'TRANS_991823',
   *   amount: 5000 * 100, // ₦5,000 in kobo
   *   bank_code: '000013',
   *   account_number: '0123456789',
   *   account_name: 'JENNY SQUAD',
   *   remark: 'Payment for supplies',
   * });
   * ```
   */
  async initiate(params: InitiateTransferParams): Promise<SquadResponse<InitiateTransferData>> {
    const formattedRef = this.client.formatReference(params.transaction_reference);

    return this.client.request<InitiateTransferData>({
      method: 'POST',
      path: '/payout/transfer',
      body: {
        transaction_reference: formattedRef,
        amount: String(params.amount),
        bank_code: params.bank_code,
        account_number: params.account_number,
        account_name: params.account_name,
        currency_id: params.currency_id ?? 'NGN',
        remark: params.remark,
      },
    });
  }

  /**
   * Fetches the current merchant ledger balance in kobo.
   */
  async getBalance(): Promise<SquadResponse<MerchantBalanceData>> {
    return this.client.request<MerchantBalanceData>({
      method: 'GET',
      path: '/merchant/balance',
    });
  }
}
