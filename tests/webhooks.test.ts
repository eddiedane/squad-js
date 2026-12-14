import { describe, it, expect } from 'vitest';
import { Squad, Webhooks, SquadSignatureVerificationError } from '../src/index.js';

describe('Webhooks Verification', () => {
  const secretKey = 'sandbox_sk_webhook_secret_key_123';
  const payload = JSON.stringify({
    Event: 'charge_successful',
    TransactionRef: 'SQCHIZ3634573076082',
    Body: {
      amount: 500000,
      transaction_ref: 'SQCHIZ3634573076082',
      gateway_ref: 'GW_991823',
      transaction_status: 'Success',
      email: 'customer@example.com',
      currency: 'NGN',
      created_at: '2026-11-24T20:00:00Z',
    },
  });

  it('generates reproducible HMAC-SHA512 signatures', () => {
    const webhooks = new Webhooks(secretKey);
    const sig1 = webhooks.generateSignature(payload, secretKey);
    const sig2 = webhooks.generateSignature(payload, secretKey);

    expect(sig1).toBe(sig2);
    expect(sig1).toHaveLength(128); // SHA-512 hex is 128 characters
  });

  it('verifies a valid signature correctly', () => {
    const squad = new Squad({ secretKey });
    const signature = squad.webhooks.generateSignature(payload, secretKey);

    const isValid = squad.webhooks.verifySignature(payload, signature);
    expect(isValid).toBe(true);
  });

  it('rejects an invalid signature or tampered payload', () => {
    const squad = new Squad({ secretKey });
    const signature = squad.webhooks.generateSignature(payload, secretKey);

    const tamperedPayload = payload.replace('500000', '100000');
    expect(squad.webhooks.verifySignature(tamperedPayload, signature)).toBe(false);
    expect(squad.webhooks.verifySignature(payload, 'invalid_signature')).toBe(false);
  });

  it('constructEvent returns parsed, typed event object', () => {
    const squad = new Squad({ secretKey });
    const signature = squad.webhooks.generateSignature(payload, secretKey);

    const event = squad.webhooks.constructEvent(payload, signature);

    expect(event.Event).toBe('charge_successful');
    if (event.Event === 'charge_successful') {
      expect(event.TransactionRef).toBe('SQCHIZ3634573076082');
      expect(event.Body.amount).toBe(500000);
      expect(event.Body.email).toBe('customer@example.com');
    }
  });

  it('constructEvent throws SquadSignatureVerificationError on invalid signature', () => {
    const squad = new Squad({ secretKey });
    expect(() => squad.webhooks.constructEvent(payload, 'bad_sig')).toThrow(
      SquadSignatureVerificationError
    );
  });

  it('works identically via static Squad.webhooks utility', () => {
    const signature = Squad.webhooks.generateSignature(payload, secretKey);
    expect(Squad.webhooks.verifySignature(payload, signature, secretKey)).toBe(true);

    const event = Squad.webhooks.constructEvent(payload, signature, secretKey);
    expect(event.Event).toBe('charge_successful');
  });

  it('handles Uint8Array / Buffer payloads seamlessly', () => {
    const squad = new Squad({ secretKey });
    const bufferPayload = Buffer.from(payload, 'utf-8');
    const signature = squad.webhooks.generateSignature(bufferPayload, secretKey);

    expect(squad.webhooks.verifySignature(bufferPayload, signature)).toBe(true);
    const event = squad.webhooks.constructEvent(bufferPayload, signature);
    expect(event.Event).toBe('charge_successful');
  });
});
