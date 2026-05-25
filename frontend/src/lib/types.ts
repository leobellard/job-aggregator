export interface Offer {
  id: string;
  external_id: string;
  source: string;
  title: string;
  description?: string;
  company_name: string;
  city?: string;
  country?: string;
  location_display?: string;
  contract_type_unified?: string;
  remote_type?: string;
  salary_min_eur?: number;
  salary_max_eur?: number;
  original_currency?: string;
  salary_min_original?: number;
  salary_max_original?: number;
  experience_years?: number;
  tech_stack?: string[];
  posted_at?: string;
  ai_summary?: string;
  is_active: boolean;
  eu_work_permit_required?: boolean;
}

export interface OffersPageResponse {
  total: number;
  page: number;
  size: number;
  offers: Offer[];
}

export interface User {
  id: string;
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
}
