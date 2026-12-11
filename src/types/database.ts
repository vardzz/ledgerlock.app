export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      audit_logs: {
        Row: {
          seq: number;
          transaction_id: string;
          action: Database["public"]["Enums"]["audit_action"];
          user_id: string;
          old_value: Json | null;
          new_value: Json | null;
          prev_hash: string;
          hash: string;
          created_at: string;
        };
        Insert: {
          seq?: never;
          transaction_id: string;
          action: Database["public"]["Enums"]["audit_action"];
          user_id: string;
          old_value?: Json | null;
          new_value?: Json | null;
          prev_hash: string;
          hash: string;
          created_at?: string;
        };
        Update: {
          seq?: never;
          transaction_id?: string;
          action?: Database["public"]["Enums"]["audit_action"];
          user_id?: string;
          old_value?: Json | null;
          new_value?: Json | null;
          prev_hash?: string;
          hash?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      flags: {
        Row: {
          id: string;
          audit_seq: number;
          transaction_id: string;
          risk: Database["public"]["Enums"]["risk_level"];
          score: number;
          reasons: Json;
          status: Database["public"]["Enums"]["flag_status"];
          reviewed_by: string | null;
          review_note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          audit_seq: number;
          transaction_id: string;
          risk: Database["public"]["Enums"]["risk_level"];
          score: number;
          reasons: Json;
          status?: Database["public"]["Enums"]["flag_status"];
          reviewed_by?: string | null;
          review_note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          audit_seq?: number;
          transaction_id?: string;
          risk?: Database["public"]["Enums"]["risk_level"];
          score?: number;
          reasons?: Json;
          status?: Database["public"]["Enums"]["flag_status"];
          reviewed_by?: string | null;
          review_note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "flags_audit_seq_fkey";
            columns: ["audit_seq"];
            isOneToOne: true;
            referencedRelation: "audit_logs";
            referencedColumns: ["seq"];
          },
          {
            foreignKeyName: "flags_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string;
          role: Database["public"]["Enums"]["user_role"];
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          type: Database["public"]["Enums"]["tx_type"];
          description: string;
          amount: number;
          category: string | null;
          tx_date: string;
          created_by: string;
          updated_by: string | null;
          is_deleted: boolean;
          version: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type: Database["public"]["Enums"]["tx_type"];
          description: string;
          amount: number;
          category?: string | null;
          tx_date: string;
          created_by: string;
          updated_by?: string | null;
          is_deleted?: boolean;
          version?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          type?: Database["public"]["Enums"]["tx_type"];
          description?: string;
          amount?: number;
          category?: string | null;
          tx_date?: string;
          created_by?: string;
          updated_by?: string | null;
          is_deleted?: boolean;
          version?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "transactions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "transactions_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      verify_audit_chain: {
        Args: Record<PropertyKey, never>;
        Returns: {
          intact: boolean;
          total_entries: number;
          broken_seq: number | null;
          reason: string | null;
        }[];
      };
    };
    Enums: {
      audit_action: "create" | "update" | "delete";
      flag_status: "open" | "reviewed" | "dismissed";
      risk_level: "low" | "medium" | "high";
      tx_type: "income" | "expense" | "asset" | "liability" | "equity";
      user_role: "admin" | "employee";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type UserRole = Database["public"]["Enums"]["user_role"];
export type TxType = Database["public"]["Enums"]["tx_type"];
export type AuditAction = Database["public"]["Enums"]["audit_action"];
export type RiskLevel = Database["public"]["Enums"]["risk_level"];
export type FlagStatus = Database["public"]["Enums"]["flag_status"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
export type AuditLog = Database["public"]["Tables"]["audit_logs"]["Row"];
export type Flag = Database["public"]["Tables"]["flags"]["Row"];
