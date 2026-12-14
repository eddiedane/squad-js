export interface BillerItem {
  id: string | number;
  name: string;
  category?: string;
  description?: string;
  [key: string]: unknown;
}

export interface ListProductsParams {
  biller_id: string | number;
  [key: string]: unknown;
}

export interface ProductItem {
  id: string | number;
  name: string;
  amount: number;
  [key: string]: unknown;
}

export interface CustomerLookupParams {
  biller_id: string | number;
  customer_id: string;
  [key: string]: unknown;
}

export interface CustomerLookupData {
  customer_name?: string;
  customer_id: string;
  [key: string]: unknown;
}

export interface VendUtilityParams {
  biller_id: string | number;
  product_id?: string | number;
  amount: number;
  phone_number: string;
  customer_id: string;
  merchant_reference: string;
  [key: string]: unknown;
}

export interface VendUtilityData {
  token?: string;
  units?: string | number;
  status: string;
  merchant_reference: string;
  [key: string]: unknown;
}

export interface VendAirtimeParams {
  amount: number;
  phone_number: string;
  network_id?: string;
  [key: string]: unknown;
}

export interface VendAirtimeData {
  status: string;
  reference?: string;
  [key: string]: unknown;
}
