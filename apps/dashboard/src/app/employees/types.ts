export interface Employee {
  id: string;
  profile_id: string;
  store_id: string;
  employee_code: string;
  role: string;
  job_title: string | null;
  phone: string | null;
  email: string | null;
  invitation_status: string;
  is_active: boolean;
  store: { id: string; name: string } | null;
}
