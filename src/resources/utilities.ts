import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type {
  BillerItem,
  ListProductsParams,
  ProductItem,
  CustomerLookupParams,
  CustomerLookupData,
  VendUtilityParams,
  VendUtilityData,
  VendAirtimeParams,
  VendAirtimeData,
} from '../types/utilities.js';

/**
 * Handles telecommunication airtime, data bundles, and utility bill payments.
 */
export class UtilitiesResource extends BaseResource {
  /**
   * Lists all supported billers and service providers.
   */
  async listBillers(): Promise<SquadResponse<BillerItem[]>> {
    return this.client.request<BillerItem[]>({
      method: 'GET',
      path: '/billers',
    });
  }

  /**
   * Lists available products and plans for a specific biller.
   */
  async listProducts(params: ListProductsParams): Promise<SquadResponse<ProductItem[]>> {
    return this.client.request<ProductItem[]>({
      method: 'POST',
      path: '/products',
      body: params as unknown as Record<string, unknown>,
    });
  }

  /**
   * Validates a customer account, meter number, or smartcard number before purchase.
   */
  async lookupCustomer(params: CustomerLookupParams): Promise<SquadResponse<CustomerLookupData>> {
    return this.client.request<CustomerLookupData>({
      method: 'POST',
      path: '/lookup',
      body: params as unknown as Record<string, unknown>,
    });
  }

  /**
   * Completes a utility bill or subscription purchase.
   */
  async vend(params: VendUtilityParams): Promise<SquadResponse<VendUtilityData>> {
    return this.client.request<VendUtilityData>({
      method: 'POST',
      path: '/vend',
      body: params as unknown as Record<string, unknown>,
    });
  }

  /**
   * Vends mobile airtime directly to a phone number.
   */
  async vendAirtime(params: VendAirtimeParams): Promise<SquadResponse<VendAirtimeData>> {
    return this.client.request<VendAirtimeData>({
      method: 'POST',
      path: '/vending/purchase/airtime',
      body: params as unknown as Record<string, unknown>,
    });
  }

  /**
   * Retrieves the transaction status of a utility purchase using your merchant reference.
   */
  async getTransactionStatus(merchantReference: string): Promise<SquadResponse<VendUtilityData>> {
    const ref = encodeURIComponent(merchantReference.trim());
    return this.client.request<VendUtilityData>({
      method: 'GET',
      path: `/transactions/${ref}`,
    });
  }
}
