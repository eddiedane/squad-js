/**
 * Parameters to create a sub-merchant under an aggregator account.
 */
export interface CreateSubMerchantParams {
  /** Business or display name of the sub-merchant */
  display_name: string;

  /** Sub-merchant's settlement bank account name */
  account_name: string;

  /** Sub-merchant's settlement bank account number */
  account_number: string;

  /** Bank code for settlement (e.g. '058' or '000013') */
  bank_code: string;

  /** Name of the bank (e.g. 'GTBank') */
  bank: string;
}

export interface SubMerchantData {
  sub_merchant_id: string;
  account_id?: string;
  account_name: string;
  account_number: string;
  bank_code: string;
  bank: string;
  [key: string]: unknown;
}
