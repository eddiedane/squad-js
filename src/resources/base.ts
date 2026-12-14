import type { HttpClient } from '../client.js';

/**
 * Base resource class providing shared access to the low-level HTTP client.
 */
export abstract class BaseResource {
  protected readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }
}
