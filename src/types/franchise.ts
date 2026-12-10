export interface Franchise {
  id: number;
  username: string;
  full_name: string;
  email: string;
  phone: string;
  gender?: string | null;
  dob?: string | null;
  aadhaar_no?: string | null;
  pan_no?: string | null;
  whatsapp_no?: string | null;
  address?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  pin?: string | null;
  bank_name?: string | null;
  account_holder_name?: string | null;
  account_no?: string | null;
  ifsc_code?: string | null;
  branch?: string | null;
  nominee_name?: string | null;
  nominee_relationship?: string | null;
  nominee_age?: number | null;
  nominee_contact?: string | null;
  nominee_aadhaar?: string | null;
  agreed_to_terms?: boolean;
  gstin?: string | null;
  profile_pic?: string | null;
  is_active: boolean;
  kyc_status: boolean;
  business_name: string;
  created_at: string;
}

export interface FranchiseListResponse {
  success: boolean;
  data: Franchise[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface FranchiseCreatePayload {
  full_name: string;
  business_name: string;
  email: string;
  phone: string;
  password: string;
  gender?: string;
  dob?: string;
  aadhaar_no?: string;
  pan_no?: string;
  whatsapp_no?: string;
  address?: string;
  district?: string;
  city?: string;
  state?: string;
  pin?: string;
  bank_name?: string;
  account_holder_name?: string;
  account_no?: string;
  ifsc_code?: string;
  branch?: string;
  nominee_name?: string;
  nominee_relationship?: string;
  nominee_age?: number;
  nominee_contact?: string;
  nominee_aadhaar?: string;
  agreed_to_terms?: boolean;
  gstin?: string;
  profile_pic?: string;
}

export interface FranchiseUpdatePayload {
  full_name?: string;
  business_name?: string;
  email?: string;
  phone?: string;
  password?: string;
  gender?: string;
  dob?: string;
  aadhaar_no?: string;
  pan_no?: string;
  whatsapp_no?: string;
  address?: string | null;
  district?: string;
  city?: string;
  state?: string;
  pin?: string;
  bank_name?: string;
  account_holder_name?: string;
  account_no?: string;
  ifsc_code?: string;
  branch?: string;
  nominee_name?: string;
  nominee_relationship?: string;
  nominee_age?: number;
  nominee_contact?: string;
  nominee_aadhaar?: string;
  agreed_to_terms?: boolean;
  gstin?: string;
  profile_pic?: string;
  is_active?: boolean;
}

export interface CommissionSettingHistory {
  commission_percent: number;
  created_at: string;
  updated_by_name?: string;
}

export interface CommissionSettingsData {
  commission_percent: number;
  updated_by: number;
  updated_at: string;
  history: CommissionSettingHistory[];
}

export interface CommissionSettingsResponse {
  success: boolean;
  data: CommissionSettingsData;
}
