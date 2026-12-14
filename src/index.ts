import { HttpClient } from './client.js';
import { Webhooks } from './webhooks.js';
import { TransactionsResource } from './resources/transactions.js';
import { TransfersResource } from './resources/transfers.js';
import { VirtualAccountsResource } from './resources/virtual-accounts.js';
import { PaymentLinksResource } from './resources/payment-links.js';
import { MerchantsResource } from './resources/merchants.js';
import { DisputesResource } from './resources/disputes.js';
import { UtilitiesResource } from './resources/utilities.js';
import type { SquadConfig } from './types/common.js';

/**
 * Modern, typesafe JavaScript/TypeScript client for Squad Pay (HabariPay / GTCO).
 *
 * @example
 * ```ts
 * import { Squad } from 'squadpay';
 *
 * const squad = new Squad({
 *   secretKey: process.env.SQUAD_SECRET_KEY!,
 * });
 *
 * // Initiate a checkout session
 * const checkout = await squad.transactions.initiate({
 *   amount: 5000 * 100, // ₦5,000 in kobo
 *   email: 'customer@example.com',
 * });
 *
 * // Verify incoming webhook
 * const event = squad.webhooks.constructEvent(rawBody, signature);
 * ```
 */
export class Squad {
  /** Low-level HTTP transport client */
  readonly client: HttpClient;

  /** Payment initiation, card tokenization, recurring payments, and refunds */
  readonly transactions: TransactionsResource;

  /** Recipient account lookup, bank payouts, and ledger balance */
  readonly transfers: TransfersResource;

  /** Dedicated static customer virtual accounts and dynamic accounts (DVA) */
  readonly virtualAccounts: VirtualAccountsResource;

  /** Hosted payment links */
  readonly paymentLinks: PaymentLinksResource;

  /** Sub-merchant onboarding and aggregator split management */
  readonly merchants: MerchantsResource;

  /** Chargeback tracking and evidence resolution */
  readonly disputes: DisputesResource;

  /** Airtime, data, bill payments, and telecommunication utilities */
  readonly utilities: UtilitiesResource;

  /** HMAC-SHA512 webhook signature verification and event parsing */
  readonly webhooks: Webhooks;

  /** Standalone Webhooks utility with static signature methods */
  static readonly webhooks = new Webhooks();

  constructor(config: SquadConfig) {
    this.client = new HttpClient(config);
    this.transactions = new TransactionsResource(this.client);
    this.transfers = new TransfersResource(this.client);
    this.virtualAccounts = new VirtualAccountsResource(this.client);
    this.paymentLinks = new PaymentLinksResource(this.client);
    this.merchants = new MerchantsResource(this.client);
    this.disputes = new DisputesResource(this.client);
    this.utilities = new UtilitiesResource(this.client);
    this.webhooks = new Webhooks(this.client.secretKey);
  }
}

// Default export for maximum DX ergonomics
export default Squad;

// Export all error classes
export {
  SquadError,
  SquadAPIError,
  SquadAuthenticationError,
  SquadSignatureVerificationError,
} from './errors.js';

// Export Webhooks utility
export { Webhooks } from './webhooks.js';

// Export all types
export type * from './types/common.js';
export type * from './types/transactions.js';
export type * from './types/transfers.js';
export type * from './types/virtual-accounts.js';
export type * from './types/payment-links.js';
export type * from './types/merchants.js';
export type * from './types/disputes.js';
export type * from './types/utilities.js';
export type * from './types/webhooks.js';
