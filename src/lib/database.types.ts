import type { Json } from "./helpers";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          role: "founder" | "believer" | "admin";
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          role?: "founder" | "believer" | "admin";
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          full_name?: string | null;
          role?: "founder" | "believer" | "admin";
          created_at?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          id: string;
          slug: string;
          name: string;
          one_line: string | null;
          description: string | null;
          industry: string | null;
          country: string | null;
          city: string | null;
          stage: string | null;
          product_status: string | null;
          website: string | null;
          logo_url: string | null;
          founded_year: number | null;
          founder_id: string | null;
          team: Json | null;
          problem: string | null;
          solution: string | null;
          product: string | null;
          market: string | null;
          business_model: string | null;
          funding_history_declaration: string | null;
          first_believer_round: boolean | null;
          first_believer_round_details: string | null;
          roadmap: Json | null;
          is_pilot: boolean | null;
          published: boolean | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          one_line?: string | null;
          description?: string | null;
          industry?: string | null;
          country?: string | null;
          city?: string | null;
          stage?: string | null;
          product_status?: string | null;
          website?: string | null;
          logo_url?: string | null;
          founded_year?: number | null;
          founder_id?: string | null;
          team?: Json | null;
          problem?: string | null;
          solution?: string | null;
          product?: string | null;
          market?: string | null;
          business_model?: string | null;
          funding_history_declaration?: string | null;
          first_believer_round?: boolean | null;
          first_believer_round_details?: string | null;
          roadmap?: Json | null;
          is_pilot?: boolean | null;
          published?: boolean | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          one_line?: string | null;
          description?: string | null;
          industry?: string | null;
          country?: string | null;
          city?: string | null;
          stage?: string | null;
          product_status?: string | null;
          website?: string | null;
          logo_url?: string | null;
          founded_year?: number | null;
          founder_id?: string | null;
          team?: Json | null;
          problem?: string | null;
          solution?: string | null;
          product?: string | null;
          market?: string | null;
          business_model?: string | null;
          funding_history_declaration?: string | null;
          first_believer_round?: boolean | null;
          first_believer_round_details?: string | null;
          roadmap?: Json | null;
          is_pilot?: boolean | null;
          published?: boolean | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      company_members: {
        Row: {
          id: string;
          company_id: string;
          profile_id: string;
          role: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          profile_id: string;
          role?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          profile_id?: string;
          role?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      milestones: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          description: string | null;
          date: string | null;
          status: string | null;
          evidence_links: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          description?: string | null;
          date?: string | null;
          status?: string | null;
          evidence_links?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          title?: string;
          description?: string | null;
          date?: string | null;
          status?: string | null;
          evidence_links?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      evidence: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          description: string | null;
          file_url: string | null;
          file_type: string | null;
          label: "founder_submitted" | "reviewed" | "independently_verified";
          uploaded_by: string | null;
          verified_by: string | null;
          verified_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          description?: string | null;
          file_url?: string | null;
          file_type?: string | null;
          label?: "founder_submitted" | "reviewed" | "independently_verified";
          uploaded_by?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          title?: string;
          description?: string | null;
          file_url?: string | null;
          file_type?: string | null;
          label?: "founder_submitted" | "reviewed" | "independently_verified";
          uploaded_by?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      company_updates: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          body: string | null;
          published_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          body?: string | null;
          published_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          title?: string;
          body?: string | null;
          published_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      follows: {
        Row: {
          id: string;
          believer_id: string;
          company_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          believer_id: string;
          company_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          believer_id?: string;
          company_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      watchlists: {
        Row: {
          id: string;
          believer_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          believer_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          believer_id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      watchlist_items: {
        Row: {
          id: string;
          watchlist_id: string;
          company_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          watchlist_id: string;
          company_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          watchlist_id?: string;
          company_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      audit_log: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          target_type: string | null;
          target_id: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          target_type?: string | null;
          target_id?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string | null;
          action?: string;
          target_type?: string | null;
          target_id?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      believer_circles: {
        Row: {
          id: string;
          company_id: string;
          status: "draft" | "open" | "closed";
          seats_total: number;
          pool_percent: number;
          min_seats: number;
          perks: string[];
          founder_note: string | null;
          checklist: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          status?: "draft" | "open" | "closed";
          seats_total?: number;
          pool_percent?: number;
          min_seats?: number;
          perks?: string[];
          founder_note?: string | null;
          checklist?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          status?: "draft" | "open" | "closed";
          seats_total?: number;
          pool_percent?: number;
          min_seats?: number;
          perks?: string[];
          founder_note?: string | null;
          checklist?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      circle_terms: {
        Row: {
          circle_id: string;
          seat_amount_inr: number;
          instrument: "ccps" | "equity";
          discount_percent: number;
          updated_at: string;
        };
        Insert: {
          circle_id: string;
          seat_amount_inr?: number;
          instrument?: "ccps" | "equity";
          discount_percent?: number;
          updated_at?: string;
        };
        Update: {
          circle_id?: string;
          seat_amount_inr?: number;
          instrument?: "ccps" | "equity";
          discount_percent?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      seat_requests: {
        Row: {
          id: string;
          circle_id: string;
          believer_id: string;
          message: string | null;
          acknowledged_at: string;
          status: "requested" | "invited" | "declined" | "confirmed" | "withdrawn";
          show_publicly: boolean;
          seat_number: number | null;
          allotment_attested_at: string | null;
          confirmed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          circle_id: string;
          believer_id: string;
          message?: string | null;
          acknowledged_at?: string;
          status?: "requested" | "invited" | "declined" | "confirmed" | "withdrawn";
          show_publicly?: boolean;
          seat_number?: number | null;
          allotment_attested_at?: string | null;
          confirmed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          circle_id?: string;
          believer_id?: string;
          message?: string | null;
          acknowledged_at?: string;
          status?: "requested" | "invited" | "declined" | "confirmed" | "withdrawn";
          show_publicly?: boolean;
          seat_number?: number | null;
          allotment_attested_at?: string | null;
          confirmed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    "Composite Types": {
      [_ in never]: never;
    };
  };
};
