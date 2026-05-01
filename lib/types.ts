export type Graduate = {
  id?: string;
  nama: string;
  nis: string;
  nisn: string;
  konsentrasi: string;
  status: string;
  created_at?: string;
};

export type Settings = {
  id?: string;
  school_name: string;
  school_logo_url: string;
  academic_year: string;
  announcement_date: string; // ISO string
  created_at?: string;
};
