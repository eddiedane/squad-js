/**
 * Gender representation in Squad BVN validation:
 * '1' = Male, '2' = Female.
 */
export type SquadGender = '1' | '2';

/**
 * Parameters to create a static B2C virtual account.
 * Note: Values are strictly validated against NIBSS BVN records.
 */
export interface CreateCustomerVirtualAccountParams {
  /** Customer's first name as registered on BVN */
  first_name: string;

  /** Customer's last name as registered on BVN */
  last_name: string;

  /** Optional middle name */
  middle_name?: string;

  /** Customer's 11-digit mobile number (e.g. '08012345678') */
  mobile_num: string;

  /** Date of birth in `mm/dd/yyyy` format */
  dob: string;

  /** Customer's email address */
  email: string;

  /** 11-digit Bank Verification Number */
  bvn: string;

  /** Gender: '1' for Male, '2' for Female */
  gender: SquadGender;

  /** Customer's physical address */
  address: string;

  /** Unique internal customer identifier in your system */
  customer_identifier: string;

  /** Optional 10-digit GTBank settlement account */
  beneficiary_account?: string;
}

export interface CustomerVirtualAccountData {
  first_name: string;
  last_name: string;
  bank_code: string;
  customer_identifier: string;
  virtual_account_number: string;
  created_at: string;
  [key: string]: unknown;
}

/**
 * Parameters to create a dynamic virtual account (DVA).
 */
export interface CreateDynamicVirtualAccountParams {
  /**
   * Expected deposit amount in kobo.
   */
  amount: number;

  /**
   * Account validity duration in seconds (e.g. 1800 for 30 minutes).
   */
  duration?: number;

  /**
   * Unique transaction reference.
   */
  transaction_ref?: string;

  /**
   * Optional customer identifier or name.
   */
  customer_identifier?: string;
}

export interface DynamicVirtualAccountData {
  virtual_account_number: string;
  account_name: string;
  bank_name: string;
  bank_code: string;
  transaction_ref: string;
  amount: number;
  expires_at?: string;
  [key: string]: unknown;
}

/**
 * Parameters to simulate an inbound payment to a virtual account (Sandbox only).
 */
export interface SimulateVirtualAccountPaymentParams {
  virtual_account_number: string;
}

export interface SimulateVirtualAccountPaymentData {
  message?: string;
  [key: string]: unknown;
}
