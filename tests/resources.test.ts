import { describe, it, expect, vi } from 'vitest';
import { Squad } from '../src/index.js';

describe('Domain Resources', () => {
  const secretKey = 'sandbox_sk_mock_123';

  it('transactions.initiate dispatches correct payload', async () => {
    let capturedBody: unknown;
    let capturedPath: string = '';

    const mockFetch = vi.fn().mockImplementation((url: string, init: RequestInit) => {
      capturedPath = new URL(url).pathname;
      capturedBody = JSON.parse(init.body as string);
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Success',
          data: {
            checkout_url: 'https://checkout.squadco.com/pay/abc',
            transaction_ref: 'SQ_REF_1',
          },
        }),
      });
    });

    const squad = new Squad({ secretKey, fetch: mockFetch as unknown as typeof fetch });

    const res = await squad.transactions.initiate({
      amount: 100000,
      email: 'eddie@example.com',
    });

    expect(capturedPath).toBe('/transaction/initiate');
    expect(capturedBody).toEqual({
      currency: 'NGN',
      initiate_type: 'inline',
      amount: 100000,
      email: 'eddie@example.com',
    });
    expect(res.data.checkout_url).toBe('https://checkout.squadco.com/pay/abc');
  });

  it('transactions.verify calls /transaction/verify/:ref', async () => {
    let capturedPath: string = '';

    const mockFetch = vi.fn().mockImplementation((url: string) => {
      capturedPath = new URL(url).pathname;
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Success',
          data: {
            transaction_amount: 100000,
            transaction_ref: 'SQ_REF_99',
            transaction_status: 'Success',
          },
        }),
      });
    });

    const squad = new Squad({ secretKey, fetch: mockFetch as unknown as typeof fetch });
    const res = await squad.transactions.verify('SQ_REF_99');

    expect(capturedPath).toBe('/transaction/verify/SQ_REF_99');
    expect(res.data.transaction_status).toBe('Success');
  });

  it('transactions.refund requires refund_amount when refund_type is Partial', async () => {
    const squad = new Squad({ secretKey });
    await expect(
      squad.transactions.refund({
        gateway_transaction_ref: 'GW_1',
        transaction_ref: 'TX_1',
        refund_type: 'Partial',
        reason_for_refund: 'Return item',
      })
    ).rejects.toThrow('refund_amount is required when refund_type is "Partial"');
  });

  it('transfers.initiate formats merchant prefix automatically', async () => {
    let capturedBody: unknown;

    const mockFetch = vi.fn().mockImplementation((_url: string, init: RequestInit) => {
      capturedBody = JSON.parse(init.body as string);
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Transfer queued',
          data: { transaction_reference: 'SBN_MERCH_TX999', status: 'Pending' },
        }),
      });
    });

    const squad = new Squad({
      secretKey,
      merchantId: 'SBN_MERCH',
      fetch: mockFetch as unknown as typeof fetch,
    });

    await squad.transfers.initiate({
      transaction_reference: 'TX999',
      amount: 500000,
      bank_code: '000013',
      account_number: '0123456789',
      account_name: 'TEST BENEFICIARY',
      remark: 'Settlement',
    });

    expect((capturedBody as Record<string, unknown>).transaction_reference).toBe(
      'SBN_MERCH_TX999'
    );
    expect((capturedBody as Record<string, unknown>).amount).toBe('500000');
  });

  it('virtualAccounts.createCustomer calls /virtual-account', async () => {
    let capturedPath = '';
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      capturedPath = new URL(url).pathname;
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Account created',
          data: { virtual_account_number: '9876543210' },
        }),
      });
    });

    const squad = new Squad({ secretKey, fetch: mockFetch as unknown as typeof fetch });
    const res = await squad.virtualAccounts.createCustomer({
      first_name: 'John',
      last_name: 'Doe',
      mobile_num: '08012345678',
      dob: '01/15/1990',
      email: 'john@example.com',
      bvn: '22222222222',
      gender: '1',
      address: '123 Tech Street, Lagos',
      customer_identifier: 'USER_101',
    });

    expect(capturedPath).toBe('/virtual-account');
    expect(res.data.virtual_account_number).toBe('9876543210');
  });

  it('paymentLinks.create calls /payment_link/otp', async () => {
    let capturedPath = '';
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      capturedPath = new URL(url).pathname;
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Link created',
          data: { hash: 'demo-link' },
        }),
      });
    });

    const squad = new Squad({ secretKey, fetch: mockFetch as unknown as typeof fetch });
    await squad.paymentLinks.create({
      name: 'Event Ticket',
      hash: 'demo-link',
      link_status: 1,
      expire_by: '2026-12-31T23:59:59.000Z',
      amounts: [{ amount: 500000, currency_id: 'NGN' }],
      currency_id: 'NGN',
      description: 'Tech conference ticket',
    });

    expect(capturedPath).toBe('/payment_link/otp');
  });

  it('disputes.resolve dispatches action as query parameter', async () => {
    let capturedUrl = '';
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      capturedUrl = url;
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Resolved',
          data: { ticket_id: 'TICK_1', status: 'Accepted' },
        }),
      });
    });

    const squad = new Squad({ secretKey, fetch: mockFetch as unknown as typeof fetch });
    await squad.disputes.resolve('TICK_1', 'accept');

    expect(capturedUrl).toContain('/dispute/TICK_1/resolve?action=accept');
  });

  it('utilities.vendAirtime calls /vending/purchase/airtime', async () => {
    let capturedPath = '';
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      capturedPath = new URL(url).pathname;
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          status: 200,
          success: true,
          message: 'Airtime vended',
          data: { status: 'Success' },
        }),
      });
    });

    const squad = new Squad({ secretKey, fetch: mockFetch as unknown as typeof fetch });
    await squad.utilities.vendAirtime({
      amount: 100000,
      phone_number: '08012345678',
    });

    expect(capturedPath).toBe('/vending/purchase/airtime');
  });
});
