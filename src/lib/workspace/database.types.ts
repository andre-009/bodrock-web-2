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
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          signed_at?: string | null;
          created_at?: string;
          updated_at?: string;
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
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          object_name: string;
          created_at?: string;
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
        };
        Insert: {
          id?: string;
          recipient_id: string;
          project_id?: string | null;
          title: string;
          read_at?: string | null;
          created_at?: string;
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
    };
  };
};

export type WorkspaceRow<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
