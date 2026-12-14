import { describe, it, expect, vi } from 'vitest';
import { Squad, SquadAuthenticationError, SquadAPIError } from '../src/index.js';
import { SQUAD_SANDBOX_URL, SQUAD_PRODUCTION_URL } from '../src/client.js';

describe('Squad Client Initialization', () => {
  it('throws SquadAuthenticationError when secret key is missing or empty', () => {
    // @ts-expect-error Testing invalid input
    expect(() => new Squad({})).toThrow(SquadAuthenticationError);
    expect(() => new Squad({ secretKey: '' })).toThrow(SquadAuthenticationError);
  });

  it('auto-detects sandbox environment when key starts with sandbox_sk_', () => {
    const squad = new Squad({ secretKey: 'sandbox_sk_test_123' });
    expect(squad.client.environment).toBe('sandbox');
    expect(squad.client.baseUrl).toBe(SQUAD_SANDBOX_URL);
  });

  it('auto-detects production environment when key does not start with sandbox_', () => {
    const squad = new Squad({ secretKey: 'sk_live_123456789' });
    expect(squad.client.environment).toBe('production');
    expect(squad.client.baseUrl).toBe(SQUAD_PRODUCTION_URL);
  });

  it('allows explicit environment override', () => {
    const squad = new Squad({
      secretKey: 'sandbox_sk_test_123',
      environment: 'production',
    });
    expect(squad.client.environment).toBe('production');
    expect(squad.client.baseUrl).toBe(SQUAD_PRODUCTION_URL);
  });

  it('allows custom baseUrl override', () => {
    const squad = new Squad({
      secretKey: 'sandbox_sk_test_123',
      baseUrl: 'https://proxy.mycompany.com/squad',
    });
    expect(squad.client.baseUrl).toBe('https://proxy.mycompany.com/squad');
  });

  it('formats transfer reference using merchantId when provided', () => {
    const squad = new Squad({
      secretKey: 'sandbox_sk_123',
      merchantId: 'MYMERCH',
    });
    expect(squad.client.formatReference('TX100')).toBe('MYMERCH_TX100');
    // Does not double prefix
    expect(squad.client.formatReference('MYMERCH_TX100')).toBe('MYMERCH_TX100');
  });
});

describe('HTTP Client Transport', () => {
  it('sends correct Authorization and Content-Type headers', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        status: 200,
        success: true,
        message: 'Success',
        data: { balance: 500000 },
      }),
    });

    const squad = new Squad({
      secretKey: 'sandbox_sk_test_key',
      fetch: mockFetch as unknown as typeof fetch,
    });

    await squad.transfers.getBalance();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];

    expect(url).toBe('https://sandbox-api-d.squadco.com/merchant/balance');
    expect(init.method).toBe('GET');
    expect((init.headers as Record<string, string>)['Authorization']).toBe(
      'Bearer sandbox_sk_test_key'
    );
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
  });

  it('throws SquadAPIError when response is not ok', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        status: 400,
        success: false,
        message: 'Invalid account number',
      }),
    });

    const squad = new Squad({
      secretKey: 'sandbox_sk_test_key',
      fetch: mockFetch as unknown as typeof fetch,
    });

    await expect(
      squad.transfers.lookupAccount({ bank_code: '000013', account_number: '123' })
    ).rejects.toThrow(SquadAPIError);
  });

  it('throws SquadAPIError when response is 200 but success is false', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        status: 200,
        success: false,
        message: 'Transaction reference already exists',
        data: null,
      }),
    });

    const squad = new Squad({
      secretKey: 'sandbox_sk_test_key',
      fetch: mockFetch as unknown as typeof fetch,
    });

    await expect(
      squad.transactions.verify('REF_EXISTS')
    ).rejects.toThrow('Transaction reference already exists');
  });
});
