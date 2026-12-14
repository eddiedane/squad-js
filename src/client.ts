import { SquadAPIError, SquadAuthenticationError } from './errors.js';
import type { SquadConfig, SquadEnvironment, SquadResponse } from './types/common.js';

export const SQUAD_SANDBOX_URL = 'https://sandbox-api-d.squadco.com';
export const SQUAD_PRODUCTION_URL = 'https://api-d.squadco.com';

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  path: string;
  body?: Record<string, unknown> | unknown[];
  query?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
}

/**
 * Low-level HTTP transport client for Squad Pay API.
 */
export class HttpClient {
  readonly secretKey: string;
  readonly environment: SquadEnvironment;
  readonly baseUrl: string;
  readonly merchantId?: string;
  readonly timeoutMs: number;
  private readonly customFetch?: typeof fetch;

  constructor(config: SquadConfig) {
    if (!config || !config.secretKey || typeof config.secretKey !== 'string') {
      throw new SquadAuthenticationError('A valid Squad Secret Key is required.');
    }

    this.secretKey = config.secretKey.trim();

    // Auto-detect environment if not explicitly set
    if (config.environment) {
      this.environment = config.environment;
    } else {
      this.environment = this.secretKey.startsWith('sandbox_') ? 'sandbox' : 'production';
    }

    this.baseUrl = config.baseUrl ?? (this.environment === 'sandbox' ? SQUAD_SANDBOX_URL : SQUAD_PRODUCTION_URL);
    this.merchantId = config.merchantId;
    this.timeoutMs = config.timeoutMs ?? 30000;
    this.customFetch = config.fetch;
  }

  /**
   * Helper to format a payout transaction reference with the merchant ID prefix if configured.
   */
  formatReference(ref: string): string {
    if (!this.merchantId) return ref;
    const prefix = `${this.merchantId}_`;
    return ref.startsWith(prefix) ? ref : `${prefix}${ref}`;
  }

  /**
   * Dispatches an HTTP request to the Squad API.
   */
  async request<T>(options: RequestOptions): Promise<SquadResponse<T>> {
    const fetchImpl = this.customFetch ?? globalThis.fetch;
    if (typeof fetchImpl !== 'function') {
      throw new Error(
        'No fetch implementation available. Ensure you are on Node 18+ or provide a custom fetch in SquadConfig.'
      );
    }

    const url = new URL(options.path, this.baseUrl);
    if (options.query) {
      for (const [key, val] of Object.entries(options.query)) {
        if (val !== undefined && val !== null) {
          url.searchParams.set(key, String(val));
        }
      }
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.secretKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetchImpl(url.toString(), {
        method: options.method ?? 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });
    } catch (err: unknown) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new SquadAPIError(`Request timed out after ${this.timeoutMs}ms`, 408);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }

    let payload: unknown;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
    } else {
      payload = await response.text();
    }

    if (!response.ok) {
      const message =
        typeof payload === 'object' && payload !== null && 'message' in payload
          ? String((payload as { message: unknown }).message)
          : `Squad API returned HTTP ${response.status}`;
      throw new SquadAPIError(message, response.status, payload);
    }

    const result = payload as SquadResponse<T>;

    // Squad API sometimes returns 200 OK with success: false in payload
    if (typeof result === 'object' && result !== null && 'success' in result && result.success === false) {
      throw new SquadAPIError(result.message || 'Squad API returned an error', result.status ?? response.status, result);
    }

    return result;
  }
}
