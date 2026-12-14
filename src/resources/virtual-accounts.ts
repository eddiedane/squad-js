import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type {
  CreateCustomerVirtualAccountParams,
  CustomerVirtualAccountData,
  CreateDynamicVirtualAccountParams,
  DynamicVirtualAccountData,
  SimulateVirtualAccountPaymentParams,
  SimulateVirtualAccountPaymentData,
} from '../types/virtual-accounts.js';

/**
 * Handles static B2C and dynamic virtual accounts (DVA) for automated collections.
 */
export class VirtualAccountsResource extends BaseResource {
  /**
   * Creates a dedicated, BVN-linked static virtual account for a customer.
   */
  async createCustomer(
    params: CreateCustomerVirtualAccountParams
  ): Promise<SquadResponse<CustomerVirtualAccountData>> {
    return this.client.request<CustomerVirtualAccountData>({
      method: 'POST',
      path: '/virtual-account',
      body: params as unknown as Record<string, unknown>,
    });
  }

  /**
   * Generates a dynamic, transaction-bound virtual account from your assigned merchant pool.
   */
  async createDynamic(
    params: CreateDynamicVirtualAccountParams
  ): Promise<SquadResponse<DynamicVirtualAccountData>> {
    return this.client.request<DynamicVirtualAccountData>({
      method: 'POST',
      path: '/virtual-account/create-dynamic-virtual-account',
      body: params as unknown as Record<string, unknown>,
    });
  }

  /**
   * Retrieves customer details associated with a Virtual Account Number.
   */
  async getByAccountNumber(
    virtualAccountNumber: string
  ): Promise<SquadResponse<CustomerVirtualAccountData>> {
    const trimmed = encodeURIComponent(virtualAccountNumber.trim());
    return this.client.request<CustomerVirtualAccountData>({
      method: 'GET',
      path: `/virtual-account/customer/${trimmed}`,
    });
  }

  /**
   * Simulates an inbound bank payment to a virtual account (Sandbox environment only).
   */
  async simulatePayment(
    params: SimulateVirtualAccountPaymentParams
  ): Promise<SquadResponse<SimulateVirtualAccountPaymentData>> {
    return this.client.request<SimulateVirtualAccountPaymentData>({
      method: 'POST',
      path: '/virtual-account/simulate/payment',
      body: {
        virtual_account_number: params.virtual_account_number,
      },
    });
  }
}
