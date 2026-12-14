import { BaseResource } from './base.js';
import type { SquadResponse } from '../types/common.js';
import type { DisputeItem, DisputeUploadUrlData, DisputeResolutionData } from '../types/disputes.js';

/**
 * Handles transaction chargebacks, evidence uploads, and resolution.
 */
export class DisputesResource extends BaseResource {
  /**
   * Retrieves all customer-raised chargebacks and transaction disputes.
   */
  async list(): Promise<SquadResponse<DisputeItem[]>> {
    return this.client.request<DisputeItem[]>({
      method: 'GET',
      path: '/dispute',
    });
  }

  /**
   * Generates a pre-signed URL to upload evidence when rejecting a dispute.
   *
   * @param ticketId - Dispute ticket ID
   * @param fileName - Name of the evidence file to upload (e.g. 'receipt.pdf')
   */
  async getUploadUrl(ticketId: string, fileName: string): Promise<SquadResponse<DisputeUploadUrlData>> {
    const tid = encodeURIComponent(ticketId.trim());
    const fn = encodeURIComponent(fileName.trim());
    return this.client.request<DisputeUploadUrlData>({
      method: 'GET',
      path: `/dispute/upload-url/${tid}/${fn}`,
    });
  }

  /**
   * Resolves a dispute claim by accepting or rejecting it.
   * Note: Claims must be resolved within 24 hours of notification.
   */
  async resolve(
    ticketId: string,
    action: 'accept' | 'reject'
  ): Promise<SquadResponse<DisputeResolutionData>> {
    const tid = encodeURIComponent(ticketId.trim());
    return this.client.request<DisputeResolutionData>({
      method: 'GET',
      path: `/dispute/${tid}/resolve`,
      query: { action },
    });
  }
}
