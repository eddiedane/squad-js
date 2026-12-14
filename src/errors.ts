/**
 * Base error class for all Squad SDK errors.
 */
export class SquadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SquadError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when an API request fails with a non-2xx response or API error payload.
 */
export class SquadAPIError extends SquadError {
  /** HTTP status code (e.g. 400, 401, 404, 500) */
  readonly statusCode: number;

  /** The response payload returned by Squad, if any */
  readonly rawResponse: unknown;

  constructor(message: string, statusCode: number, rawResponse?: unknown) {
    super(message);
    this.name = 'SquadAPIError';
    this.statusCode = statusCode;
    this.rawResponse = rawResponse;
  }
}

/**
 * Thrown when the provided API key is missing or improperly formatted.
 */
export class SquadAuthenticationError extends SquadError {
  constructor(message = 'Invalid or missing Squad Secret Key.') {
    super(message);
    this.name = 'SquadAuthenticationError';
  }
}

/**
 * Thrown when a webhook signature fails verification.
 */
export class SquadSignatureVerificationError extends SquadError {
  constructor(message = 'Webhook signature verification failed.') {
    super(message);
    this.name = 'SquadSignatureVerificationError';
  }
}
