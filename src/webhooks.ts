import { createHmac, timingSafeEqual } from 'node:crypto';
import { SquadSignatureVerificationError } from './errors.js';
import type { SquadWebhookEvent } from './types/webhooks.js';

/**
 * Utility for verifying and constructing typed Squad webhook events.
 */
export class Webhooks {
  private readonly defaultSecretKey?: string;

  constructor(defaultSecretKey?: string) {
    this.defaultSecretKey = defaultSecretKey;
  }

  /**
   * Header name used by Squad to deliver the HMAC-SHA512 webhook signature.
   */
  static readonly SIGNATURE_HEADER = 'x-squad-encrypted-body';

  /**
   * Generates the HMAC-SHA512 hash of a payload using the provided secret key.
   *
   * @param rawBody - Raw webhook request body as a string or Buffer/Uint8Array
   * @param secretKey - Squad merchant secret key
   * @returns Hex-encoded HMAC-SHA512 signature in lowercase
   */
  generateSignature(rawBody: string | Uint8Array, secretKey: string): string {
    const key = Buffer.from(secretKey, 'utf-8');
    const data = typeof rawBody === 'string' ? Buffer.from(rawBody, 'utf-8') : Buffer.from(rawBody);
    return createHmac('sha512', key).update(data).digest('hex').toLowerCase();
  }

  /**
   * Verifies whether the incoming signature matches the HMAC-SHA512 hash of the payload.
   *
   * @param rawBody - The raw, unparsed request body
   * @param signature - Signature from `x-squad-encrypted-body` header
   * @param secretKey - Merchant secret key (defaults to the client's secret key)
   */
  verifySignature(rawBody: string | Uint8Array, signature: string | null | undefined, secretKey?: string): boolean {
    const key = secretKey ?? this.defaultSecretKey;
    if (!key) {
      throw new SquadSignatureVerificationError(
        'Secret key is required to verify webhook signatures. Provide it at Squad initialization or pass it to verifySignature.'
      );
    }

    if (!signature || typeof signature !== 'string') {
      return false;
    }

    const computed = this.generateSignature(rawBody, key);
    const expectedBuf = Buffer.from(computed.toLowerCase(), 'utf-8');
    const receivedBuf = Buffer.from(signature.trim().toLowerCase(), 'utf-8');

    if (expectedBuf.length !== receivedBuf.length) {
      return false;
    }

    return timingSafeEqual(expectedBuf, receivedBuf);
  }

  /**
   * Validates the webhook signature and returns the parsed, strongly-typed event object.
   * Throws `SquadSignatureVerificationError` if the signature is missing or invalid.
   *
   * @example
   * ```ts
   * const event = squad.webhooks.constructEvent(rawBody, req.headers['x-squad-encrypted-body']);
   * if (event.Event === 'charge_successful') {
   *   console.log(event.Body.amount, event.Body.transaction_ref);
   * }
   * ```
   */
  constructEvent(
    rawBody: string | Uint8Array,
    signature: string | null | undefined,
    secretKey?: string
  ): SquadWebhookEvent {
    const isValid = this.verifySignature(rawBody, signature, secretKey);
    if (!isValid) {
      throw new SquadSignatureVerificationError(
        'The provided webhook signature is invalid or did not match the computed hash.'
      );
    }

    const text = typeof rawBody === 'string' ? rawBody : Buffer.from(rawBody).toString('utf-8');
    try {
      return JSON.parse(text) as SquadWebhookEvent;
    } catch {
      throw new SquadSignatureVerificationError('Webhook payload could not be parsed as valid JSON.');
    }
  }
}
