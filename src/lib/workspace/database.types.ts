// Generated from the migrated PostgreSQL catalog by npm run workspace:types.
export type Database = {
  public: {
    Tables: {
      agreements: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          signed_at: string | null;
          created_at: string;
          updated_at: string;
          terms: string | null;
          signed_by: string | null;
          signer_name: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          signed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          terms?: string | null;
          signed_by?: string | null;
          signer_name?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["agreements"]["Insert"]>;
        Relationships: [];
      };
      approvals: {
        Row: {
          id: string;
          project_id: string;
          milestone_id: string | null;
          kind: string;
          title: string;
          state: string;
          decided_by: string | null;
          decided_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          milestone_id?: string | null;
          kind: string;
          title: string;
          state?: string;
          decided_by?: string | null;
          decided_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["approvals"]["Insert"]>;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          table_name: string;
          entity_id: string;
          operation: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          actor_id?: string | null;
          table_name: string;
          entity_id: string;
          operation: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
        Relationships: [];
      };
      change_requests: {
        Row: {
          id: string;
          project_id: string;
          author_id: string;
          kind: string;
          body: string;
          state: string;
          created_at: string;
          updated_at: string;
          quote_minor: number | null;
          quote_due_on: string | null;
          quoted_at: string | null;
          accepted_at: string | null;
          accepted_by: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          author_id?: string;
          kind: string;
          body: string;
          state?: string;
          created_at?: string;
          updated_at?: string;
          quote_minor?: number | null;
          quote_due_on?: string | null;
          quoted_at?: string | null;
          accepted_at?: string | null;
          accepted_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["change_requests"]["Insert"]>;
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          object_name: string;
          created_at: string;
          handover_only: boolean;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          object_name: string;
          created_at?: string;
          handover_only?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["documents"]["Insert"]>;
        Relationships: [];
      };
      invoices: {
        Row: {
          id: string;
          project_id: string;
          reference: string;
          category: string;
          currency: string;
          is_test: boolean;
          amount_minor: number;
          due_on: string;
          created_at: string;
          milestone_id: string | null;
          change_id: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          reference: string;
          category: string;
          currency: string;
          is_test: boolean;
          amount_minor: number;
          due_on: string;
          created_at?: string;
          milestone_id?: string | null;
          change_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          name: string;
          email: string;
          source: string;
          state: string;
          note: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          source?: string;
          state?: string;
          note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [];
      };
      memberships: {
        Row: {
          organization_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          organization_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["memberships"]["Insert"]>;
        Relationships: [];
      };
      milestones: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          due_on: string | null;
          state: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          due_on?: string | null;
          state?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["milestones"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          recipient_id: string;
          project_id: string | null;
          title: string;
          read_at: string | null;
          created_at: string;
          reminder_key: string | null;
        };
        Insert: {
          id?: string;
          recipient_id: string;
          project_id?: string | null;
          title: string;
          read_at?: string | null;
          created_at?: string;
          reminder_key?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          billing_email: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          billing_email?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["organizations"]["Insert"]>;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          invoice_id: string;
          currency: string;
          is_test: boolean;
          amount_minor: number;
          provider: string;
          provider_reference: string;
          state: string;
          verified_at: string;
          created_at: string;
          refunded_minor: number;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          currency: string;
          is_test: boolean;
          amount_minor: number;
          provider: string;
          provider_reference: string;
          state: string;
          verified_at: string;
          created_at?: string;
          refunded_minor?: number;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      project_pauses: {
        Row: {
          id: string;
          project_id: string;
          reason: string;
          started_at: string;
          started_by: string;
          ended_at: string | null;
          ended_by: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          reason: string;
          started_at?: string;
          started_by: string;
          ended_at?: string | null;
          ended_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["project_pauses"]["Insert"]>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          description: string;
          state: string;
          currency: string;
          is_test: boolean;
          created_at: string;
          updated_at: string;
          deadline: string | null;
          feedback_due_on: string | null;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          description?: string;
          state?: string;
          currency?: string;
          is_test?: boolean;
          created_at?: string;
          updated_at?: string;
          deadline?: string | null;
          feedback_due_on?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
      release_requests: {
        Row: {
          id: string;
          project_id: string;
          state: string;
          authorized_by: string | null;
          authorized_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          state?: string;
          authorized_by?: string | null;
          authorized_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["release_requests"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
    Functions: {
      workspace_access: { Args: Record<PropertyKey, never>; Returns: string };
      workspace_release_checklist: { Args: { project: string }; Returns: { agreement: boolean; deposit: boolean; milestones: boolean; acceptance: boolean; final_payment: boolean }[] };
      approve_workspace_deliverable: { Args: { approval_id: string }; Returns: undefined };
      authorize_workspace_release: { Args: { project: string }; Returns: undefined };
      sign_workspace_agreement: { Args: { agreement: string; signer: string }; Returns: undefined };
      set_workspace_pause: { Args: { project: string; reason: string | null }; Returns: undefined };
      quote_workspace_change: { Args: { request_id: string; amount: number; due: string }; Returns: undefined };
      accept_workspace_change: { Args: { request_id: string; expected_quote: number; expected_due: string }; Returns: undefined };
      begin_workspace_checkout: { Args: { invoice: string; gateway: string }; Returns: { attempt: string; total: number; unit: string; checkout_url: string | null; expires_at: number }[] };
      save_workspace_checkout: { Args: { attempt: string; redirect_url: string }; Returns: undefined };
      reconcile_workspace_payment: { Args: { gateway: string; event_key: string; kind: string; attempt: string; transaction_id: string; amount: number; unit: string; refunded: number; settled_at: string }; Returns: string };
      queue_workspace_reminders: { Args: Record<PropertyKey, never>; Returns: number };
    };
  };
};

export type WorkspaceRow<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
