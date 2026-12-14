# squadpay

Modern, universal, and typesafe TypeScript SDK for **[Squad Pay](https://docs.squadco.com/)** (HabariPay / GTCO).

Designed with Stripe-grade developer experience (DX), zero external runtime dependencies, full type inference, and native support across **Node.js 18+**, **Next.js (App Router & Route Handlers)**, **Cloudflare Workers**, **Bun**, and **Deno**.

---

## Features

* **Universal Runtime**: Built on standard `fetch` and Web/Node cryptographic primitives. Zero heavy dependencies.
* **Stripe-grade Ergonomics**: Familiar resource-based API (`squad.transactions`, `squad.transfers`, `squad.virtualAccounts`, etc.).
* **Smart Environment Detection**: Automatically selects `sandbox` or `production` from your secret key (`sandbox_sk_...` vs `sk_...`).
* **Bulletproof Webhooks**: Timing-safe HMAC-SHA512 verification with strongly-typed discriminated union events (`squad.webhooks.constructEvent(...)`).
* **Automated Gotcha Handling**: Auto-prefixes transfer references with `merchantId` to prevent common Squad API integration failures.
* **Strict Type Safety**: Written in pure TypeScript with zero `any`, strict null checks, and comprehensive JSDoc autocomplete.
* **Dual ESM/CJS Output**: First-class support for both modern ESM (`import`) and legacy CommonJS (`require`).

---

## Installation

```bash
# pnpm
pnpm add squadpay

# npm
npm install squadpay

# bun
bun add squadpay
```

---

## Quickstart

```typescript
import { Squad } from 'squadpay';

// Auto-detects sandbox if key starts with 'sandbox_sk_'
const squad = new Squad({
  secretKey: process.env.SQUAD_SECRET_KEY!,
  merchantId: 'SBN_12345', // Optional: auto-prefixes payout transaction references
});

// 1. Initiate an inline payment session
const checkout = await squad.transactions.initiate({
  amount: 5000 * 100, // ₦5,000 in kobo
  email: 'customer@example.com',
  currency: 'NGN',
});

console.log(checkout.data.checkout_url);
console.log(checkout.data.transaction_ref);
```

---

## Webhooks (Next.js App Router)

Squad signs webhooks using **HMAC-SHA512** passed in the `x-squad-encrypted-body` header. `squadpay` verifies the signature using timing-safe comparisons and returns a strongly-typed discriminated union.

```typescript
// app/api/webhook/squad/route.ts
import { Squad } from 'squadpay';

const squad = new Squad({
  secretKey: process.env.SQUAD_SECRET_KEY!,
});

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-squad-encrypted-body');

  try {
    const event = squad.webhooks.constructEvent(rawBody, signature);

    switch (event.Event) {
      case 'charge_successful':
        console.log('Payment received:', event.Body.amount, event.Body.transaction_ref);
        // Fulfill customer order
        break;

      case 'transfer_successful':
        console.log('Payout completed:', event.Body.transaction_reference);
        break;

      case 'virtual_account_success':
        console.log('Virtual account deposit:', event.Body.amount, event.Body.virtual_account_number);
        break;
    }

    return Response.json({ received: true });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
```

---

## API Reference

### 1. Transactions (`squad.transactions`)

```typescript
// Initiate Checkout
const session = await squad.transactions.initiate({
  amount: 2500 * 100, // ₦2,500
  email: 'buyer@example.com',
  currency: 'NGN',
  payment_channels: ['card', 'bank', 'transfer', 'ussd'],
});

// Verify Transaction
const status = await squad.transactions.verify('SQCHIZ3634573076082');
if (status.data.transaction_status === 'Success') {
  // Value delivered
}

// Charge Saved Card Token (Recurring / Subscriptions)
const charge = await squad.transactions.chargeCard({
  amount: 5000 * 100,
  token_id: 'TOK_abc123',
});

// Cancel Recurring Authorization
await squad.transactions.cancelRecurring({
  auth_code: 'AUTH_SlYtufQzy_452037',
});

// Full or Partial Refund
await squad.transactions.refund({
  gateway_transaction_ref: 'GW_TX_123',
  transaction_ref: 'TX_123',
  refund_type: 'Full',
  reason_for_refund: 'Order cancelled by customer',
});
```

### 2. Transfers & Payouts (`squad.transfers`)

```typescript
// 1. Resolve recipient account before payout
const account = await squad.transfers.lookupAccount({
  bank_code: '000013', // GTBank
  account_number: '0123456789',
});
console.log('Recipient:', account.data.account_name);

// 2. Disburse funds (merchantId is auto-prefixed if configured)
const transfer = await squad.transfers.initiate({
  transaction_reference: 'PAYOUT_9921',
  amount: 10000 * 100, // ₦10,000
  bank_code: '000013',
  account_number: '0123456789',
  account_name: account.data.account_name,
  remark: 'Vendor settlement',
});

// 3. Query ledger balance
const balance = await squad.transfers.getBalance();
console.log('Balance in Kobo:', balance.data.balance);
```

### 3. Virtual Accounts (`squad.virtualAccounts`)

```typescript
// Dedicated static customer NUBAN (validated against BVN database)
const customerAccount = await squad.virtualAccounts.createCustomer({
  first_name: 'Jane',
  last_name: 'Doe',
  mobile_num: '08012345678',
  dob: '05/20/1992',
  email: 'jane@example.com',
  bvn: '22222222222',
  gender: '2', // '1' = Male, '2' = Female
  address: 'Plot 4, Victoria Island, Lagos',
  customer_identifier: 'CUST_001',
});

// Dynamic Virtual Account (DVA) assigned per transaction with expiry
const dynamicAccount = await squad.virtualAccounts.createDynamic({
  amount: 15000 * 100,
  duration: 1800, // 30 minutes
});

// Retrieve customer by account number
const details = await squad.virtualAccounts.getByAccountNumber('9988776655');

// Simulate inbound payment (Sandbox only)
await squad.virtualAccounts.simulatePayment({
  virtual_account_number: '9988776655',
});
```

### 4. Payment Links (`squad.paymentLinks`)

```typescript
const link = await squad.paymentLinks.create({
  name: 'Conference Registration',
  hash: 'tech-summit-2026',
  link_status: 1, // Active
  expire_by: '2026-12-31T23:59:59.000Z',
  amounts: [{ amount: 50000 * 100, currency_id: 'NGN' }],
  currency_id: 'NGN',
  description: 'Ticket pass for Tech Summit 2026',
});
```

### 5. Aggregator & Sub-merchants (`squad.merchants`)

```typescript
const subMerchant = await squad.merchants.createSubMerchant({
  display_name: 'Vendor Store A',
  account_name: 'Vendor A Ltd',
  account_number: '0123456789',
  bank_code: '058',
  bank: 'GTBank',
});

// Split transaction to this sub-merchant:
await squad.transactions.initiate({
  amount: 20000 * 100,
  email: 'buyer@example.com',
  sub_merchant_id: subMerchant.data.sub_merchant_id,
});
```

### 6. Disputes & Chargebacks (`squad.disputes`)

```typescript
// List disputes
const disputes = await squad.disputes.list();

// Generate pre-signed evidence upload URL for rejection
const upload = await squad.disputes.getUploadUrl('TICKET_123', 'delivery_receipt.pdf');

// Resolve dispute (accept or reject within 24h)
await squad.disputes.resolve('TICKET_123', 'reject');
```

### 7. Utilities & VAS (`squad.utilities`)

```typescript
// List service billers
const billers = await squad.utilities.listBillers();

// Vend mobile airtime
await squad.utilities.vendAirtime({
  amount: 1000 * 100, // ₦1,000
  phone_number: '08012345678',
});
```

---

## Error Handling

All SDK errors inherit from `SquadError`:

```typescript
import {
  Squad,
  SquadAPIError,
  SquadAuthenticationError,
  SquadSignatureVerificationError,
} from 'squadpay';

try {
  await squad.transactions.verify('INVALID_REF');
} catch (error) {
  if (error instanceof SquadAPIError) {
    console.error('HTTP Status:', error.statusCode);
    console.error('Message:', error.message);
    console.error('Raw Payload:', error.rawResponse);
  } else if (error instanceof SquadAuthenticationError) {
    console.error('Check your API keys:', error.message);
  } else if (error instanceof SquadSignatureVerificationError) {
    console.error('Tampered webhook payload:', error.message);
  }
}
```

---

## Configuration Options

```typescript
interface SquadConfig {
  /** Squad Secret Key (sandbox_sk_... or sk_...) */
  secretKey: string;

  /** Target environment ('sandbox' | 'production'). Inferred by default. */
  environment?: 'sandbox' | 'production';

  /** Optional custom base URL (for proxying or mocking) */
  baseUrl?: string;

  /** Optional Merchant ID (auto-prefixes transfer references) */
  merchantId?: string;

  /** Request timeout in milliseconds (defaults to 30,000ms) */
  timeoutMs?: number;

  /** Custom fetch implementation (optional) */
  fetch?: typeof fetch;
}
```

---

## License

MIT © [Eddie](https://github.com)
