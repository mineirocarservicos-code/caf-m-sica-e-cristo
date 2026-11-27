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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_secrets: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          button_label: string | null
          created_at: string
          id: string
          image_path: string | null
          is_active: boolean
          link_url: string | null
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          button_label?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          link_url?: string | null
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          button_label?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          link_url?: string | null
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          color: string | null
          cover_path: string | null
          created_at: string
          description: string | null
          id: string
          kind: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          color?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kind: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          color?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      devotionals: {
        Row: {
          body: string | null
          cover_path: string | null
          created_at: string
          id: string
          is_published: boolean
          publish_date: string
          slug: string
          song_id: string | null
          title: string
          updated_at: string
          verse_reference: string | null
          verse_text: string | null
        }
        Insert: {
          body?: string | null
          cover_path?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          publish_date?: string
          slug: string
          song_id?: string | null
          title: string
          updated_at?: string
          verse_reference?: string | null
          verse_text?: string | null
        }
        Update: {
          body?: string | null
          cover_path?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          publish_date?: string
          slug?: string
          song_id?: string | null
          title?: string
          updated_at?: string
          verse_reference?: string | null
          verse_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devotionals_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      playlist_songs: {
        Row: {
          playlist_id: string
          position: number
          song_id: string
        }
        Insert: {
          playlist_id: string
          position?: number
          song_id: string
        }
        Update: {
          playlist_id?: string
          position?: number
          song_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "playlist_songs_playlist_id_fkey"
            columns: ["playlist_id"]
            isOneToOne: false
            referencedRelation: "playlists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "playlist_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      playlists: {
        Row: {
          cover_path: string | null
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          cover_path?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          cover_path?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      plays: {
        Row: {
          id: number
          played_at: string
          song_id: string
        }
        Insert: {
          id?: never
          played_at?: string
          song_id: string
        }
        Update: {
          id?: never
          played_at?: string
          song_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plays_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      podcast_episodes: {
        Row: {
          audio_path: string | null
          cover_path: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          episode_number: number | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          song_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          audio_path?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          episode_number?: number | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          song_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          audio_path?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          episode_number?: number | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          song_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "podcast_episodes_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          body: string | null
          category_id: string | null
          cover_path: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          body?: string | null
          category_id?: string | null
          cover_path?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          category_id?: string | null
          cover_path?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          buy_url: string | null
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          image_paths: string[]
          is_published: boolean
          name: string
          price_cents: number | null
          slug: string
          sort_order: number
          stock: number | null
          updated_at: string
        }
        Insert: {
          buy_url?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_paths?: string[]
          is_published?: boolean
          name: string
          price_cents?: number | null
          slug: string
          sort_order?: number
          stock?: number | null
          updated_at?: string
        }
        Update: {
          buy_url?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_paths?: string[]
          is_published?: boolean
          name?: string
          price_cents?: number | null
          slug?: string
          sort_order?: number
          stock?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      push_messages: {
        Row: {
          body: string
          created_at: string
          daily_key: string | null
          failed_count: number
          id: string
          kind: string
          send_at: string
          sent_at: string | null
          sent_count: number
          status: string
          title: string
          url: string
        }
        Insert: {
          body?: string
          created_at?: string
          daily_key?: string | null
          failed_count?: number
          id?: string
          kind?: string
          send_at?: string
          sent_at?: string | null
          sent_count?: number
          status?: string
          title: string
          url?: string
        }
        Update: {
          body?: string
          created_at?: string
          daily_key?: string | null
          failed_count?: number
          id?: string
          kind?: string
          send_at?: string
          sent_at?: string | null
          sent_count?: number
          status?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_success_at: string | null
          p256dh: string
          user_agent: string | null
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_success_at?: string | null
          p256dh: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_success_at?: string | null
          p256dh?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      schema_migrations: {
        Row: {
          applied_at: string
          name: string
        }
        Insert: {
          applied_at?: string
          name: string
        }
        Update: {
          applied_at?: string
          name?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      slug_redirects: {
        Row: {
          created_at: string
          old_slug: string
          song_id: string
        }
        Insert: {
          created_at?: string
          old_slug: string
          song_id: string
        }
        Update: {
          created_at?: string
          old_slug?: string
          song_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "slug_redirects_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      song_categories: {
        Row: {
          category_id: string
          song_id: string
        }
        Insert: {
          category_id: string
          song_id: string
        }
        Update: {
          category_id?: string
          song_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "song_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_categories_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      song_comments: {
        Row: {
          author_name: string
          created_at: string
          id: string
          is_visible: boolean
          message: string
          song_id: string
          visitor_id: string
        }
        Insert: {
          author_name: string
          created_at?: string
          id?: string
          is_visible?: boolean
          message: string
          song_id: string
          visitor_id: string
        }
        Update: {
          author_name?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          message?: string
          song_id?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "song_comments_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      song_likes: {
        Row: {
          created_at: string
          song_id: string
          visitor_id: string
        }
        Insert: {
          created_at?: string
          song_id: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          song_id?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "song_likes_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      songs: {
        Row: {
          artist: string | null
          audio_path: string | null
          chapter_number: number | null
          composer: string | null
          cover_path: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          featured_order: number
          id: string
          is_featured: boolean
          is_published: boolean
          lyrics: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          artist?: string | null
          audio_path?: string | null
          chapter_number?: number | null
          composer?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          featured_order?: number
          id?: string
          is_featured?: boolean
          is_published?: boolean
          lyrics?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          artist?: string | null
          audio_path?: string | null
          chapter_number?: number | null
          composer?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          featured_order?: number
          id?: string
          is_featured?: boolean
          is_published?: boolean
          lyrics?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      exec_migration_sql: { Args: { p_sql: string }; Returns: undefined }
      has_admin: { Args: never; Returns: boolean }
      is_admin: { Args: never; Returns: boolean }
      is_public_media: {
        Args: { p_bucket: string; p_name: string }
        Returns: boolean
      }
      song_comment_count: { Args: { p_song_id: string }; Returns: number }
      song_like_info: {
        Args: { p_song_id: string; p_visitor_id: string }
        Returns: {
          liked: boolean
          likes: number
        }[]
      }
      toggle_song_like: {
        Args: { p_song_id: string; p_visitor_id: string }
        Returns: {
          liked: boolean
          likes: number
        }[]
      }
    }
    Enums: {
      app_role: "admin"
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
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
