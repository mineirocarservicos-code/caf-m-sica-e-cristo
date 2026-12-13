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
        ComputedFields: never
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
      auto_post_log: {
        Row: {
          attempts: number
          caption: string | null
          created_at: string
          error: string | null
          kind: string | null
          media_id: string | null
          slot: string
          status: string
          updated_at: string
          video_path: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          caption?: string | null
          created_at?: string
          error?: string | null
          kind?: string | null
          media_id?: string | null
          slot: string
          status?: string
          updated_at?: string
          video_path?: string | null
        }
        Update: {
          attempts?: number
          caption?: string | null
          created_at?: string
          error?: string | null
          kind?: string | null
          media_id?: string | null
          slot?: string
          status?: string
          updated_at?: string
          video_path?: string | null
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
        ComputedFields: never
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
      book_bookmarks: {
        Row: {
          book_id: string
          page: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          book_id: string
          page: number
          updated_at?: string
          user_id: string
        }
        Update: {
          book_id?: string
          page?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_bookmarks_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      book_reads: {
        Row: {
          book_id: string
          finished_at: string | null
          opened_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          book_id: string
          finished_at?: string | null
          opened_at?: string
          user_id: string
        }
        Update: {
          book_id?: string
          finished_at?: string | null
          opened_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_reads_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      book_sections: {
        Row: {
          created_at: string
          id: string
          slug: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          slug: string
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          slug?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          access: string
          audio: Json | null
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          page_count: number
          page_height: number | null
          page_width: number | null
          pages_dir: string | null
          section_id: string | null
          slug: string
          sort_order: number
          subtitle: string | null
          text_path: string | null
          title: string
          toc: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access?: string
          audio?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          page_count?: number
          page_height?: number | null
          page_width?: number | null
          pages_dir?: string | null
          section_id?: string | null
          slug: string
          sort_order?: number
          subtitle?: string | null
          text_path?: string | null
          title: string
          toc?: Json | null
          updated_at?: string
        }
        Update: {
          access?: string
          audio?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          page_count?: number
          page_height?: number | null
          page_width?: number | null
          pages_dir?: string | null
          section_id?: string | null
          slug?: string
          sort_order?: number
          subtitle?: string | null
          text_path?: string | null
          title?: string
          toc?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "books_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "book_sections"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        ComputedFields: never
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
      game_scores: {
        Row: {
          created_at: string
          day: string
          game: string
          id: string
          points: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          game: string
          id?: string
          points?: number
          user_id: string
        }
        Update: {
          created_at?: string
          day?: string
          game?: string
          id?: string
          points?: number
          user_id?: string
        }
        Relationships: []
      }
      playlist_songs: {
        Row: {
          playlist_id: string
          position: number
          song_id: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
      pro_invites: {
        Row: {
          code: string
          created_at: string
          inviter: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          inviter: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          inviter?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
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
        ComputedFields: never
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
      profile_options: {
        Row: {
          created_at: string
          id: string
          kind: string
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          label: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          birthday: string | null
          book_style: string | null
          book_styles: string[]
          books_read: string | null
          city: string | null
          created_at: string
          email: string | null
          interests: string[]
          music_style: string | null
          music_styles: string[]
          name: string
          photo: string | null
          plan: string
          plan_until: string | null
          reading_now: string | null
          state: string | null
          updated_at: string
          user_id: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          birthday?: string | null
          book_style?: string | null
          book_styles?: string[]
          books_read?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          interests?: string[]
          music_style?: string | null
          music_styles?: string[]
          name?: string
          photo?: string | null
          plan?: string
          plan_until?: string | null
          reading_now?: string | null
          state?: string | null
          updated_at?: string
          user_id: string
          whatsapp?: string | null
        }
        Update: {
          bio?: string | null
          birthday?: string | null
          book_style?: string | null
          book_styles?: string[]
          books_read?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          interests?: string[]
          music_style?: string | null
          music_styles?: string[]
          name?: string
          photo?: string | null
          plan?: string
          plan_until?: string | null
          reading_now?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: []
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
        ComputedFields: never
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
      push_reminders: {
        Row: {
          day: string
          hour: number
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          hour: number
          sent_at?: string
          user_id: string
        }
        Update: {
          day?: string
          hour?: number
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          admin_alert: boolean
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_success_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_alert?: boolean
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_success_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          admin_alert?: boolean
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_success_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      schema_migrations: {
        Row: {
          applied_at: string
          name: string
        }
        ComputedFields: never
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
      signup_alerts: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      slug_redirects: {
        Row: {
          created_at: string
          old_slug: string
          song_id: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
          author_photo: string | null
          created_at: string
          id: string
          is_visible: boolean
          message: string
          song_id: string
          user_id: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          author_photo?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          message: string
          song_id: string
          user_id?: string | null
          visitor_id: string
        }
        Update: {
          author_name?: string
          author_photo?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          message?: string
          song_id?: string
          user_id?: string | null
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
      song_favorites: {
        Row: {
          created_at: string
          song_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          song_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          song_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "song_favorites_song_id_fkey"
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
        ComputedFields: never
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
          lyrics_sync: Json | null
          slug: string
          story_video: Json | null
          title: string
          updated_at: string
        }
        ComputedFields: never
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
          lyrics_sync?: Json | null
          slug: string
          story_video?: Json | null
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
          lyrics_sync?: Json | null
          slug?: string
          story_video?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_playlist_songs: {
        Row: {
          added_at: string
          playlist_id: string
          song_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          playlist_id: string
          song_id: string
        }
        Update: {
          added_at?: string
          playlist_id?: string
          song_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_playlist_songs_playlist_id_fkey"
            columns: ["playlist_id"]
            isOneToOne: false
            referencedRelation: "user_playlists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_playlist_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_playlists: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          is_owner: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          is_owner?: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          is_owner?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitors: {
        Row: {
          city: string | null
          country: string | null
          device: string
          first_seen: string
          id: string
          is_admin: boolean
          last_seen: string
          region: string | null
          visits: number
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          device?: string
          first_seen?: string
          id: string
          is_admin?: boolean
          last_seen?: string
          region?: string | null
          visits?: number
        }
        Update: {
          city?: string | null
          country?: string | null
          device?: string
          first_seen?: string
          id?: string
          is_admin?: boolean
          last_seen?: string
          region?: string | null
          visits?: number
        }
        Relationships: []
      }
      wisdom_free: {
        Row: {
          correct: number
          created_at: string
          day: string
          id: string
          points: number
          theme: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correct: number
          created_at?: string
          day: string
          id?: string
          points?: number
          theme: string
          total: number
          user_id: string
        }
        Update: {
          correct?: number
          created_at?: string
          day?: string
          id?: string
          points?: number
          theme?: string
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      wisdom_free_seen: {
        Row: {
          q: number
          seen_at: string
          theme: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          q: number
          seen_at?: string
          theme: string
          user_id: string
        }
        Update: {
          q?: number
          seen_at?: string
          theme?: string
          user_id?: string
        }
        Relationships: []
      }
      wisdom_log: {
        Row: {
          choice: number | null
          correct: boolean | null
          created_at: string
          day: string
          points: number
          q: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          choice?: number | null
          correct?: boolean | null
          created_at?: string
          day: string
          points?: number
          q: number
          user_id: string
        }
        Update: {
          choice?: number | null
          correct?: boolean | null
          created_at?: string
          day?: string
          points?: number
          q?: number
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_invites: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          created_at: string
          invitee_email: string
          invitee_name: string
          inviter_email: string
          inviter_name: string
          used_at: string
        }[]
      }
      admin_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_owner: boolean
          user_id: string
        }[]
      }
      admin_set_admin: {
        Args: { p_on: boolean; p_user: string }
        Returns: undefined
      }
      admin_set_plan: {
        Args: { p_plan: string; p_until?: string; p_user: string }
        Returns: undefined
      }
      exec_migration_sql: { Args: { p_sql: string }; Returns: undefined }
      has_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_pro: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_public_media: {
        Args: { p_bucket: string; p_name: string }
        Returns: boolean
      }
      my_invite: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          used: boolean
        }[]
      }
      my_plan: { Args: Record<PropertyKey, never>; Returns: string }
      redeem_invite: { Args: { p_code: string }; Returns: string }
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
      top_songs: {
        Args: { p_limit?: number }
        Returns: {
          plays: number
          song_id: string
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
