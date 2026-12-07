export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      answer: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          id: number
          respondent: string
          survey_id: string
          tx_hash: string | null
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          id?: number
          respondent: string
          survey_id: string
          tx_hash?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: number
          respondent?: string
          survey_id?: string
          tx_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "answer_survey_id_survey_id_fk"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "all_survey_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "answer_survey_id_survey_id_fk"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "survey"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_live_survey: {
        Row: {
          archived_count: number
          count: number
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          archived_count?: number
          count?: number
          created_at?: string
          id?: number
        }
        Update: {
          archived_count?: number
          count?: number
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      daily_visitor: {
        Row: {
          count: number
          day: string
          id: number
        }
        ComputedFields: never
        Insert: {
          count?: number
          day: string
          id?: number
        }
        Update: {
          count?: number
          day?: string
          id?: number
        }
        Relationships: []
      }
      survey: {
        Row: {
          created_at: string
          description: string
          id: string
          image: string | null
          owner: string
          questions: NonNullable<Json>
          reward_amount: number
          target_number: number
          title: string
          view: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id: string
          image?: string | null
          owner: string
          questions: NonNullable<Json>
          reward_amount: number
          target_number: number
          title: string
          view?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image?: string | null
          owner?: string
          questions?: NonNullable<Json>
          reward_amount?: number
          target_number?: number
          title?: string
          view?: number
        }
        Relationships: []
      }
    }
    Views: {
      all_survey_overview: {
        Row: {
          count: number | null
          description: string | null
          id: string | null
          image: string | null
          title: string | null
          view: number | null
        }
        ComputedFields: never
        Insert: {
          count?: never
          description?: string | null
          id?: string | null
          image?: string | null
          title?: string | null
          view?: number | null
        }
        Update: {
          count?: never
          description?: string | null
          id?: string | null
          image?: string | null
          title?: string | null
          view?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      collect_live_survey: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      increment_daily_visitor: { Args: { p_day: string }; Returns: undefined }
      increment_survey_view: { Args: { p_id: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
