import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type { CreatePaymentLinkParams, PaymentLinkData } from '../types/payment-links.js';

/**
 * Handles creation and management of hosted payment links.
 */
export class PaymentLinksResource extends BaseResource {
  /**
   * Generates a shareable hosted payment link with custom currencies and expiration.
   */
  async create(params: CreatePaymentLinkParams): Promise<SquadResponse<PaymentLinkData>> {
    return this.client.request<PaymentLinkData>({
      method: 'POST',
      path: '/payment_link/otp',
      body: params as unknown as Record<string, unknown>,
    });
  }
}
