export interface DisputeItem {
  ticket_id: string;
  transaction_ref: string;
  amount: number;
  reason: string;
  status: string;
  created_at: string;
  expires_at?: string;
  [key: string]: unknown;
}

export interface DisputeUploadUrlData {
  upload_url: string;
  file_key?: string;
  [key: string]: unknown;
}

export interface DisputeResolutionData {
  ticket_id: string;
  status: string;
  message?: string;
  [key: string]: unknown;
}
