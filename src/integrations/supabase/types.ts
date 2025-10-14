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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      cofounder_profile_questions: {
        Row: {
          collaboration_style: string | null
          commitment_level: string | null
          communication_preference: string | null
          created_at: string
          domain_interest: string | null
          id: string
          partnership_expectations: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          collaboration_style?: string | null
          commitment_level?: string | null
          communication_preference?: string | null
          created_at?: string
          domain_interest?: string | null
          id?: string
          partnership_expectations?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          collaboration_style?: string | null
          commitment_level?: string | null
          communication_preference?: string | null
          created_at?: string
          domain_interest?: string | null
          id?: string
          partnership_expectations?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cofounder_profiles: {
        Row: {
          bio: string | null
          created_at: string
          full_name: string
          id: string
          industry_interest: string | null
          skills: string[] | null
          tagline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          full_name: string
          id?: string
          industry_interest?: string | null
          skills?: string[] | null
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          full_name?: string
          id?: string
          industry_interest?: string | null
          skills?: string[] | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cofounder_questions: {
        Row: {
          created_at: string
          id: string
          is_required: boolean
          options: Json | null
          order_sequence: number
          question_category: string
          question_text: string
          question_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          order_sequence: number
          question_category: string
          question_text: string
          question_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          order_sequence?: number
          question_category?: string
          question_text?: string
          question_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      cofounders: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          country_code: string | null
          created_at: string
          email: string
          equity_expectations: string | null
          full_name: string
          id: string
          industry: string | null
          location_city: string | null
          phone_number: string | null
          portfolio_highlights: Json | null
          remote_preference: string | null
          tagline: string | null
          updated_at: string
          user_id: string
          value_i_add: string[] | null
          venture_status: string[] | null
          what_i_look_for: string[] | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          email: string
          equity_expectations?: string | null
          full_name: string
          id?: string
          industry?: string | null
          location_city?: string | null
          phone_number?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          tagline?: string | null
          updated_at?: string
          user_id: string
          value_i_add?: string[] | null
          venture_status?: string[] | null
          what_i_look_for?: string[] | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          email?: string
          equity_expectations?: string | null
          full_name?: string
          id?: string
          industry?: string | null
          location_city?: string | null
          phone_number?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
          value_i_add?: string[] | null
          venture_status?: string[] | null
          what_i_look_for?: string[] | null
        }
        Relationships: []
      }
      confession_comments: {
        Row: {
          confession_id: string
          created_at: string
          id: string
          message: string
          parent_comment_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          confession_id: string
          created_at?: string
          id?: string
          message: string
          parent_comment_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          confession_id?: string
          created_at?: string
          id?: string
          message?: string
          parent_comment_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "confession_comments_confession_id_fkey"
            columns: ["confession_id"]
            isOneToOne: false
            referencedRelation: "venture_confessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "confession_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "confession_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      confession_likes: {
        Row: {
          confession_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          confession_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          confession_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "confession_likes_confession_id_fkey"
            columns: ["confession_id"]
            isOneToOne: false
            referencedRelation: "venture_confessions"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          created_at: string
          id: string
          recipient_id: string
          requester_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          recipient_id: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          recipient_id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      founder_profile_extended: {
        Row: {
          created_at: string
          equity_split_approach: string | null
          funding_plans: string | null
          id: string
          market_tested: string | null
          open_to_multiple_cofounders: string | null
          quick_pitch: string | null
          startup_stage: string | null
          three_year_vision: string | null
          updated_at: string
          user_id: string
          values_and_dealbreakers: string | null
          vesting_schedule_preference: string | null
        }
        Insert: {
          created_at?: string
          equity_split_approach?: string | null
          funding_plans?: string | null
          id?: string
          market_tested?: string | null
          open_to_multiple_cofounders?: string | null
          quick_pitch?: string | null
          startup_stage?: string | null
          three_year_vision?: string | null
          updated_at?: string
          user_id: string
          values_and_dealbreakers?: string | null
          vesting_schedule_preference?: string | null
        }
        Update: {
          created_at?: string
          equity_split_approach?: string | null
          funding_plans?: string | null
          id?: string
          market_tested?: string | null
          open_to_multiple_cofounders?: string | null
          quick_pitch?: string | null
          startup_stage?: string | null
          three_year_vision?: string | null
          updated_at?: string
          user_id?: string
          values_and_dealbreakers?: string | null
          vesting_schedule_preference?: string | null
        }
        Relationships: []
      }
      founder_profileprogresscircle: {
        Row: {
          created_at: string
          equity_split_approach: string | null
          funding_plans: string | null
          id: string
          is_complete: boolean
          market_tested: string | null
          open_to_multiple_cofounders: string | null
          quick_pitch: string | null
          startup_stage: string | null
          three_year_vision: string | null
          updated_at: string
          user_id: string
          values_and_dealbreakers: string | null
          vesting_schedule_preference: string | null
        }
        Insert: {
          created_at?: string
          equity_split_approach?: string | null
          funding_plans?: string | null
          id?: string
          is_complete?: boolean
          market_tested?: string | null
          open_to_multiple_cofounders?: string | null
          quick_pitch?: string | null
          startup_stage?: string | null
          three_year_vision?: string | null
          updated_at?: string
          user_id: string
          values_and_dealbreakers?: string | null
          vesting_schedule_preference?: string | null
        }
        Update: {
          created_at?: string
          equity_split_approach?: string | null
          funding_plans?: string | null
          id?: string
          is_complete?: boolean
          market_tested?: string | null
          open_to_multiple_cofounders?: string | null
          quick_pitch?: string | null
          startup_stage?: string | null
          three_year_vision?: string | null
          updated_at?: string
          user_id?: string
          values_and_dealbreakers?: string | null
          vesting_schedule_preference?: string | null
        }
        Relationships: []
      }
      founder_profiles: {
        Row: {
          bio: string | null
          company_name: string | null
          created_at: string
          full_name: string
          id: string
          industry: string | null
          tagline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          company_name?: string | null
          created_at?: string
          full_name: string
          id?: string
          industry?: string | null
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          company_name?: string | null
          created_at?: string
          full_name?: string
          id?: string
          industry?: string | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      founder_questions: {
        Row: {
          created_at: string
          id: string
          is_required: boolean
          options: Json | null
          order_sequence: number
          question_category: string
          question_text: string
          question_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          order_sequence: number
          question_category: string
          question_text: string
          question_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          order_sequence?: number
          question_category?: string
          question_text?: string
          question_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      founders: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          country_code: string | null
          created_at: string
          email: string
          equity_expectations: string | null
          full_name: string
          id: string
          industry: string | null
          location_city: string | null
          phone_number: string | null
          portfolio_highlights: Json | null
          remote_preference: string | null
          tagline: string | null
          updated_at: string
          user_id: string
          value_i_add: string[] | null
          venture_status: string[] | null
          what_i_look_for: string[] | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          email: string
          equity_expectations?: string | null
          full_name: string
          id?: string
          industry?: string | null
          location_city?: string | null
          phone_number?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          tagline?: string | null
          updated_at?: string
          user_id: string
          value_i_add?: string[] | null
          venture_status?: string[] | null
          what_i_look_for?: string[] | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          email?: string
          equity_expectations?: string | null
          full_name?: string
          id?: string
          industry?: string | null
          location_city?: string | null
          phone_number?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
          value_i_add?: string[] | null
          venture_status?: string[] | null
          what_i_look_for?: string[] | null
        }
        Relationships: []
      }
      investor_confessions: {
        Row: {
          created_at: string
          id: string
          message: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      investor_profile_questions: {
        Row: {
          created_at: string
          decision_timeline: string | null
          engagement_level: string | null
          funding_range: string | null
          geographic_focus: string | null
          id: string
          investment_stage: string | null
          mentorship_involvement: string | null
          portfolio_size: string | null
          preferred_sectors: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          decision_timeline?: string | null
          engagement_level?: string | null
          funding_range?: string | null
          geographic_focus?: string | null
          id?: string
          investment_stage?: string | null
          mentorship_involvement?: string | null
          portfolio_size?: string | null
          preferred_sectors?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          decision_timeline?: string | null
          engagement_level?: string | null
          funding_range?: string | null
          geographic_focus?: string | null
          id?: string
          investment_stage?: string | null
          mentorship_involvement?: string | null
          portfolio_size?: string | null
          preferred_sectors?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      investor_profiles: {
        Row: {
          bio: string | null
          company_name: string | null
          created_at: string
          full_name: string
          id: string
          investment_range: string | null
          sectors_of_interest: string[] | null
          tagline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          company_name?: string | null
          created_at?: string
          full_name: string
          id?: string
          investment_range?: string | null
          sectors_of_interest?: string[] | null
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          company_name?: string | null
          created_at?: string
          full_name?: string
          id?: string
          investment_range?: string | null
          sectors_of_interest?: string[] | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      investor_questions: {
        Row: {
          created_at: string
          id: string
          is_required: boolean
          options: Json | null
          order_sequence: number
          question_category: string
          question_text: string
          question_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          order_sequence: number
          question_category: string
          question_text: string
          question_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          order_sequence?: number
          question_category?: string
          question_text?: string
          question_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      investors: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          country_code: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          investment_range: string | null
          investment_stage_preference: string[] | null
          location_city: string | null
          phone_number: string | null
          portfolio_highlights: Json | null
          remote_preference: string | null
          sectors_of_interest: string[] | null
          tagline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          investment_range?: string | null
          investment_stage_preference?: string[] | null
          location_city?: string | null
          phone_number?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          sectors_of_interest?: string[] | null
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          investment_range?: string | null
          investment_stage_preference?: string[] | null
          location_city?: string | null
          phone_number?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          sectors_of_interest?: string[] | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          receiver_id: string
          sender_id: string
          timestamp: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          receiver_id: string
          sender_id: string
          timestamp?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          receiver_id?: string
          sender_id?: string
          timestamp?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          confession_id: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          related_user_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          confession_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          related_user_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          confession_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          related_user_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_data: {
        Row: {
          country_code: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          phone_number: string | null
          questionnaire_answers: Json | null
          role: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          country_code?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone_number?: string | null
          questionnaire_answers?: Json | null
          role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone_number?: string | null
          questionnaire_answers?: Json | null
          role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_data_audit_log: {
        Row: {
          action: string
          created_at: string
          data_snapshot: Json | null
          id: string
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          data_snapshot?: Json | null
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          data_snapshot?: Json | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_rate_limit: {
        Row: {
          attempt_count: number
          last_attempt: string
          locked_until: string | null
          user_id: string
        }
        Insert: {
          attempt_count?: number
          last_attempt?: string
          locked_until?: string | null
          user_id: string
        }
        Update: {
          attempt_count?: number
          last_attempt?: string
          locked_until?: string | null
          user_id?: string
        }
        Relationships: []
      }
      pitchdeck_slides: {
        Row: {
          ask: string
          background_color: string
          category: string
          created_at: string
          description: string | null
          equity_range: string | null
          id: string
          logo_url: string | null
          market_share: string
          stage: string
          updated_at: string
          user_id: string
          venture_name: string
        }
        Insert: {
          ask: string
          background_color?: string
          category: string
          created_at?: string
          description?: string | null
          equity_range?: string | null
          id?: string
          logo_url?: string | null
          market_share: string
          stage: string
          updated_at?: string
          user_id: string
          venture_name: string
        }
        Update: {
          ask?: string
          background_color?: string
          category?: string
          created_at?: string
          description?: string | null
          equity_range?: string | null
          id?: string
          logo_url?: string | null
          market_share?: string
          stage?: string
          updated_at?: string
          user_id?: string
          venture_name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          equity_expectations: string | null
          full_name: string | null
          id: string
          location_city: string | null
          looking_for: string | null
          portfolio_highlights: Json | null
          remote_preference: string | null
          role: string | null
          tagline: string | null
          updated_at: string | null
          value_i_add: string[] | null
          venture_status: string[] | null
          what_i_look_for: string[] | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          equity_expectations?: string | null
          full_name?: string | null
          id: string
          location_city?: string | null
          looking_for?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          role?: string | null
          tagline?: string | null
          updated_at?: string | null
          value_i_add?: string[] | null
          venture_status?: string[] | null
          what_i_look_for?: string[] | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          equity_expectations?: string | null
          full_name?: string | null
          id?: string
          location_city?: string | null
          looking_for?: string | null
          portfolio_highlights?: Json | null
          remote_preference?: string | null
          role?: string | null
          tagline?: string | null
          updated_at?: string | null
          value_i_add?: string[] | null
          venture_status?: string[] | null
          what_i_look_for?: string[] | null
        }
        Relationships: []
      }
      questionnaire_responses: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          questionnaire_type: string
          responses: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          questionnaire_type: string
          responses?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          questionnaire_type?: string
          responses?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: string
          message_content: string
          reason: string
          reported_message_id: string
          reporter_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_content: string
          reason: string
          reported_message_id: string
          reporter_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message_content?: string
          reason?: string
          reported_message_id?: string
          reporter_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      venture_confessions: {
        Row: {
          created_at: string
          id: string
          message: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      venture_requests: {
        Row: {
          created_at: string
          id: string
          requester_id: string
          status: string
          updated_at: string
          venture_id: string
          venture_owner_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          requester_id: string
          status?: string
          updated_at?: string
          venture_id: string
          venture_owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          requester_id?: string
          status?: string
          updated_at?: string
          venture_id?: string
          venture_owner_id?: string
        }
        Relationships: []
      }
      venture_weather_updates: {
        Row: {
          caption: string
          created_at: string
          goal_achievement_status: string | null
          id: string
          updated_at: string
          user_id: string
          venture_name: string
          weather_status: string
        }
        Insert: {
          caption: string
          created_at?: string
          goal_achievement_status?: string | null
          id?: string
          updated_at?: string
          user_id: string
          venture_name: string
          weather_status: string
        }
        Update: {
          caption?: string
          created_at?: string
          goal_achievement_status?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          venture_name?: string
          weather_status?: string
        }
        Relationships: []
      }
      ventures: {
        Row: {
          competitive_advantage: string | null
          created_at: string
          current_team: string | null
          equity_range: string | null
          funding_stage: string | null
          growth_strategy: string | null
          id: string
          image_url: string | null
          industry: string | null
          location: string | null
          logo_url: string | null
          revenue_model: string | null
          stage_of_venture: string | null
          tagline: string | null
          target_market: string | null
          team_size: number | null
          updated_at: string
          user_id: string
          venture_name: string
        }
        Insert: {
          competitive_advantage?: string | null
          created_at?: string
          current_team?: string | null
          equity_range?: string | null
          funding_stage?: string | null
          growth_strategy?: string | null
          id?: string
          image_url?: string | null
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          revenue_model?: string | null
          stage_of_venture?: string | null
          tagline?: string | null
          target_market?: string | null
          team_size?: number | null
          updated_at?: string
          user_id: string
          venture_name: string
        }
        Update: {
          competitive_advantage?: string | null
          created_at?: string
          current_team?: string | null
          equity_range?: string | null
          funding_stage?: string | null
          growth_strategy?: string | null
          id?: string
          image_url?: string | null
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          revenue_model?: string | null
          stage_of_venture?: string | null
          tagline?: string | null
          target_market?: string | null
          team_size?: number | null
          updated_at?: string
          user_id?: string
          venture_name?: string
        }
        Relationships: []
      }
      weather_card_likes: {
        Row: {
          created_at: string
          id: string
          user_id: string
          weather_update_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          weather_update_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          weather_update_id?: string
        }
        Relationships: []
      }
      weather_update_likes: {
        Row: {
          action_type: string
          created_at: string
          id: string
          user_id: string
          weather_update_id: string
        }
        Insert: {
          action_type?: string
          created_at?: string
          id?: string
          user_id: string
          weather_update_id: string
        }
        Update: {
          action_type?: string
          created_at?: string
          id?: string
          user_id?: string
          weather_update_id?: string
        }
        Relationships: []
      }
      weather_updates: {
        Row: {
          achieved_goal: string
          caption: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
          venture_id: string
          weather_status: string
        }
        Insert: {
          achieved_goal: string
          caption: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          venture_id: string
          weather_status: string
        }
        Update: {
          achieved_goal?: string
          caption?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          venture_id?: string
          weather_status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_delete_user: {
        Args: { user_uuid: string }
        Returns: boolean
      }
      check_onboarding_rate_limit: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      get_comment_thread: {
        Args: { confession_uuid: string }
        Returns: {
          confession_id: string
          created_at: string
          id: string
          message: string
          parent_comment_id: string
          reply_count: number
          updated_at: string
          user_avatar: string
          user_id: string
          user_name: string
        }[]
      }
      get_roles_for_email: {
        Args: { email_address: string }
        Returns: {
          role: string
          user_id: string
        }[]
      }
      get_threaded_comments: {
        Args: { confession_uuid: string }
        Returns: {
          confession_id: string
          created_at: string
          id: string
          message: string
          parent_comment_id: string
          reply_count: number
          updated_at: string
          user_avatar: string
          user_id: string
          user_name: string
        }[]
      }
      get_user_profiles: {
        Args: { user_uuid: string }
        Returns: {
          profile_data: Json
          role: string
        }[]
      }
      get_user_role: {
        Args: { user_uuid: string }
        Returns: string
      }
      get_user_roles: {
        Args: { user_uuid: string }
        Returns: {
          role: string
        }[]
      }
      get_user_roles_from_tables: {
        Args: { user_uuid: string }
        Returns: {
          role: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "founder" | "cofounder" | "investor"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["founder", "cofounder", "investor"],
    },
  },
} as const
