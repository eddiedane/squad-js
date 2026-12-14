import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type { CreateSubMerchantParams, SubMerchantData } from '../types/merchants.js';

/**
 * Handles aggregator sub-merchant onboarding and configurations.
 */
export class MerchantsResource extends BaseResource {
  /**
   * Registers a new sub-merchant under an aggregator profile.
   * The returned `sub_merchant_id` can be passed to `squad.transactions.initiate` to split transactions.
   */
  async createSubMerchant(params: CreateSubMerchantParams): Promise<SquadResponse<SubMerchantData>> {
    return this.client.request<SubMerchantData>({
      method: 'POST',
      path: '/merchant/create-sub-users',
      body: params as unknown as Record<string, unknown>,
    });
  }
}
