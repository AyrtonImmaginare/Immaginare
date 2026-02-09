"use client";

export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          name: string;
          city: string | null;
          currency: string;
          address: string | null;
          director_name: string | null;
          director_phone: string | null;
          notices_email: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["companies"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["companies"]["Row"]>;
        Relationships: [];
      };
      company_housing_locations: {
        Row: {
          id: string;
          company_id: string;
          name: string;
          address: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["company_housing_locations"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["company_housing_locations"]["Row"]>;
        Relationships: [];
      };
      company_configs: {
        Row: {
          company_id: string;
          config: unknown;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["company_configs"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["company_configs"]["Row"]>;
        Relationships: [];
      };
      employees: {
        Row: {
          id: string;
          company_id: string;
          number: number;
          name: string;
          position: string;
          housing: string | null;
          is_driver: boolean;
          hourly_rate: number | null;
          housing_deduction: number | null;
          start_date: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["employees"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["employees"]["Row"]>;
        Relationships: [];
      };
      attendance_logs: {
        Row: {
          id: string;
          company_id: string;
          employee_id: string;
          type: "IN" | "OUT";
          ts: string;
          source: "qr" | "admin";
          video_path: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["attendance_logs"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["attendance_logs"]["Row"]>;
        Relationships: [];
      };
      advances: {
        Row: {
          id: string;
          company_id: string;
          employee_id: string;
          amount: number;
          ts: string;
          note: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["advances"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["advances"]["Row"]>;
        Relationships: [];
      };
      absence_records: {
        Row: {
          id: string;
          company_id: string;
          employee_id: string;
          date: string;
          status: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["absence_records"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["absence_records"]["Row"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
