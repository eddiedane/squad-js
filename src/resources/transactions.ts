import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type {
  InitiateTransactionParams,
  InitiateTransactionData,
  VerifyTransactionData,
  ChargeCardParams,
  ChargeCardData,
  CancelRecurringParams,
  CancelRecurringData,
  RefundParams,
  RefundData,
} from '../types/transactions.js';

/**
 * Handles payment transactions, payment links, token charges, and refunds.
 */
export class TransactionsResource extends BaseResource {
  /**
   * Initiates a payment session and returns a hosted Squad checkout URL.
   *
   * @example
   * ```ts
   * const res = await squad.transactions.initiate({
   *   amount: 5000 * 100, // ₦5,000 in kobo
   *   email: 'customer@example.com',
   *   currency: 'NGN',
   * });
   * console.log(res.data.checkout_url);
   * ```
   */
  async initiate(params: InitiateTransactionParams): Promise<SquadResponse<InitiateTransactionData>> {
    const payload = {
      currency: 'NGN',
      initiate_type: 'inline',
      ...params,
    };

    return this.client.request<InitiateTransactionData>({
      method: 'POST',
      path: '/transaction/initiate',
      body: payload,
    });
  }

  /**
   * Verifies the status of a transaction using its transaction reference.
   *
   * @example
   * ```ts
   * const res = await squad.transactions.verify('SQCHIZ3634573076082');
   * if (res.data.transaction_status === 'Success') {
   *   // Fulfill order
   * }
   * ```
   */
  async verify(transactionRef: string): Promise<SquadResponse<VerifyTransactionData>> {
    const trimmed = encodeURIComponent(transactionRef.trim());
    return this.client.request<VerifyTransactionData>({
      method: 'GET',
      path: `/transaction/verify/${trimmed}`,
    });
  }

  /**
   * Charges a previously saved card token (for recurring or subscription payments).
   */
  async chargeCard(params: ChargeCardParams): Promise<SquadResponse<ChargeCardData>> {
    const payload = {
      currency_id: 'NGN',
      ...params,
    };

    return this.client.request<ChargeCardData>({
      method: 'POST',
      path: '/transaction/charge_card',
      body: payload,
    });
  }

  /**
   * Cancels/revokes an active recurring payment authorization.
   */
  async cancelRecurring(params: CancelRecurringParams): Promise<SquadResponse<CancelRecurringData>> {
    const codes = Array.isArray(params.auth_code) ? params.auth_code : [params.auth_code];

    return this.client.request<CancelRecurringData>({
      method: 'PATCH',
      path: '/transaction/cancel/recurring',
      body: { auth_code: codes },
    });
  }

  /**
   * Initiates a full or partial refund for a completed transaction.
   */
  async refund(params: RefundParams): Promise<SquadResponse<RefundData>> {
    const body: Record<string, unknown> = {
      gateway_transaction_ref: params.gateway_transaction_ref,
      transaction_ref: params.transaction_ref,
      refund_type: params.refund_type,
      reason_for_refund: params.reason_for_refund,
    };

    if (params.refund_type === 'Partial') {
      if (typeof params.refund_amount !== 'number') {
        throw new Error('refund_amount is required when refund_type is "Partial"');
      }
      body.refund_amount = String(params.refund_amount);
    }

    return this.client.request<RefundData>({
      method: 'POST',
      path: '/transaction/refund',
      body,
    });
  }
}
