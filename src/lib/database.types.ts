export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProductStatus = "draft" | "pending_review" | "published" | "rejected" | "archived";
export type UserRole = "owner" | "admin" | "moderator" | "support" | "user";

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type Table<Row extends Record<string, unknown>, Insert extends Record<string, unknown>, Update extends Record<string, unknown> = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationship[];
};

export type Database = {
  public: {
    Tables: {
      categories: Table<
        { id: string; name: string; slug: string; description: string; sort_order: number; is_active: boolean; created_at: string },
        { id?: string; name: string; slug: string; description?: string; sort_order?: number; is_active?: boolean; created_at?: string }
      >;
      profiles: Table<
        { id: string; username: string; display_name: string; avatar_url: string | null; biography: string | null; is_public: boolean; role: UserRole; roblox_verified: boolean; suspended_at: string | null; created_at: string; updated_at: string },
        { id: string; username: string; display_name: string; avatar_url?: string | null; biography?: string | null; is_public?: boolean; role?: UserRole; roblox_verified?: boolean; suspended_at?: string | null; created_at?: string; updated_at?: string }
      >;
      admin_roles: Table<
        { user_id: string; role: Exclude<UserRole, "user">; permissions: string[]; assigned_by: string | null; created_at: string },
        { user_id: string; role: Exclude<UserRole, "user">; permissions?: string[]; assigned_by?: string | null; created_at?: string }
      >;
      products: Table<
        { id: string; creator_id: string; category_id: string; title: string; slug: string; short_description: string; description: string; price_robux: number; original_price_robux: number | null; is_free: boolean; game_pass_id: string | null; status: ProductStatus; version: string; thumbnail_path: string | null; features: string[]; requirements: string | null; installation: string | null; compatibility: string | null; confirmed_sales_count: number; rating_average: number | null; review_count: number; created_at: string; updated_at: string; published_at: string | null },
        { id?: string; creator_id: string; category_id: string; title: string; slug: string; short_description: string; description: string; price_robux?: number; original_price_robux?: number | null; is_free?: boolean; game_pass_id?: string | null; status?: ProductStatus; version?: string; thumbnail_path?: string | null; features?: string[]; requirements?: string | null; installation?: string | null; compatibility?: string | null; confirmed_sales_count?: number; rating_average?: number | null; review_count?: number; created_at?: string; updated_at?: string; published_at?: string | null }
      >;
      purchases: Table<
        { id: string; buyer_id: string; product_id: string; roblox_user_id: string; game_pass_id: string; status: "pending" | "confirmed" | "rejected" | "refunded"; created_at: string; verified_at: string | null },
        { id?: string; buyer_id: string; product_id: string; roblox_user_id: string; game_pass_id: string; status?: "pending" | "confirmed" | "rejected" | "refunded"; created_at?: string; verified_at?: string | null }
      >;
      purchase_verifications: Table<
        { id: string; purchase_id: string; method: string; status: "pending" | "confirmed" | "rejected"; evidence_note: string | null; evidence_url: string | null; verification_data: Json; reviewed_by: string | null; reviewed_at: string | null; created_at: string },
        { id?: string; purchase_id: string; method: string; status?: "pending" | "confirmed" | "rejected"; evidence_note?: string | null; evidence_url?: string | null; verification_data?: Json; reviewed_by?: string | null; reviewed_at?: string | null; created_at?: string }
      >;
      product_files: Table<
        { id: string; product_id: string; version_id: string | null; uploader_id: string; storage_key: string; file_name: string; file_size: number; content_type: string; created_at: string },
        { id?: string; product_id: string; version_id?: string | null; uploader_id: string; storage_key: string; file_name: string; file_size: number; content_type: string; created_at?: string }
      >;
      product_stats: Table<
        { product_id: string; views_count: number; downloads_count: number; updated_at: string },
        { product_id: string; views_count?: number; downloads_count?: number; updated_at?: string }
      >;
      product_views: Table<
        { id: string; product_id: string; user_id: string; created_at: string },
        { id?: string; product_id: string; user_id: string; created_at?: string }
      >;
      product_versions: Table<
        { id: string; product_id: string; version: string; changelog: string; created_by: string; created_at: string },
        { id?: string; product_id: string; version: string; changelog?: string; created_by: string; created_at?: string }
      >;
      roblox_accounts: Table<
        { id: string; user_id: string; roblox_user_id: string; roblox_username: string; profile_url: string; verified_at: string; created_at: string },
        { id?: string; user_id: string; roblox_user_id: string; roblox_username: string; profile_url: string; verified_at?: string; created_at?: string }
      >;
      library_entries: Table<
        { id: string; user_id: string; product_id: string; purchase_id: string | null; source: "purchase" | "free_claim" | "admin_grant"; granted_at: string },
        { id?: string; user_id: string; product_id: string; purchase_id?: string | null; source: "purchase" | "free_claim" | "admin_grant"; granted_at?: string }
      >;
      reviews: Table<
        { id: string; product_id: string; user_id: string; rating: number; body: string; created_at: string; updated_at: string },
        { id?: string; product_id: string; user_id: string; rating: number; body: string; created_at?: string; updated_at?: string }
      >;
      download_events: Table<
        { id: string; user_id: string; product_id: string; product_file_id: string; created_at: string },
        { id?: string; user_id: string; product_id: string; product_file_id: string; created_at?: string }
      >;
      sales: Table<
        { id: string; product_id: string; original_price_robux: number; sale_price_robux: number; starts_at: string; ends_at: string; active: boolean; created_at: string },
        { id?: string; product_id: string; original_price_robux: number; sale_price_robux: number; starts_at: string; ends_at: string; active?: boolean; created_at?: string }
      >;
      audit_logs: Table<
        { id: string; admin_id: string; action: string; target_type: string; target_id: string | null; details: Json; created_at: string },
        { id?: string; admin_id: string; action: string; target_type: string; target_id?: string | null; details?: Json; created_at?: string }
      >;
      reports: Table<
        { id: string; reporter_id: string; target_type: string; target_id: string; reason: string; status: string; created_at: string },
        { id?: string; reporter_id: string; target_type: string; target_id: string; reason: string; status?: string; created_at?: string }
      >;
      suggestion_rewards: Table<
        { id: string; suggestion_id: string; user_id: string; reward_type: string; reward_value: string; status: string; created_at: string },
        { id?: string; suggestion_id: string; user_id: string; reward_type: string; reward_value: string; status?: string; created_at?: string }
      >;
      wishlist_items: Table<
        { id: string; user_id: string; product_id: string; created_at: string },
        { id?: string; user_id: string; product_id: string; created_at?: string }
      >;
      suggestion_votes: Table<
        { id: string; suggestion_id: string; user_id: string; created_at: string },
        { id?: string; suggestion_id: string; user_id: string; created_at?: string }
      >;
      suggestions: Table<
        { id: string; user_id: string; title: string; description: string; status: "submitted" | "under_review" | "planned" | "completed" | "rejected"; is_public: boolean; created_at: string; updated_at: string },
        { id?: string; user_id: string; title: string; description: string; status?: "submitted" | "under_review" | "planned" | "completed" | "rejected"; is_public?: boolean; created_at?: string; updated_at?: string }
      >;
      notifications: Table<
        { id: string; user_id: string; title: string; message: string; read_at: string | null; created_at: string },
        { id?: string; user_id: string; title: string; message: string; read_at?: string | null; created_at?: string }
      >;
    };
    Views: {
      product_public: { Row: { id: string; creator_id: string; category_id: string; title: string; slug: string; short_description: string; description: string; price_robux: number; original_price_robux: number | null; is_free: boolean; game_pass_id: string | null; status: ProductStatus; version: string; thumbnail_path: string | null; features: string[]; requirements: string | null; installation: string | null; compatibility: string | null; confirmed_sales_count: number; rating_average: number | null; review_count: number; created_at: string; updated_at: string; published_at: string | null }; Relationships: Relationship[] };
      product_catalog: { Row: { id: string; creator_id: string; category_id: string; title: string; slug: string; short_description: string; description: string; price_robux: number; original_price_robux: number | null; is_free: boolean; game_pass_id: string | null; status: ProductStatus; version: string; thumbnail_path: string | null; features: string[]; requirements: string | null; installation: string | null; compatibility: string | null; confirmed_sales_count: number; rating_average: number | null; review_count: number; created_at: string; updated_at: string; published_at: string | null; creator_name: string; creator_username: string; creator_verified: boolean; category_name: string; category_slug: string; display_price_robux: number; sale_original_price_robux: number | null; sale_ends_at: string | null }; Relationships: Relationship[] };
    };
    Functions: {
      consume_rate_limit: { Args: { p_action_key: string; p_max_requests: number; p_window_seconds: number }; Returns: boolean };
      admin_review_purchase: { Args: { p_purchase_id: string; p_decision: string; p_evidence_note: string; p_evidence_url: string | null; p_evidence_reference: string }; Returns: undefined };
      admin_review_product: { Args: { p_product_id: string; p_decision: string; p_review_note: string; p_evidence_reference: string }; Returns: undefined };
      owner_set_admin_role: { Args: { p_user_id: string; p_role: UserRole; p_permissions?: string[] }; Returns: undefined };
      creator_archive_product: { Args: { p_product_id: string }; Returns: undefined };
    };
    Enums: { product_status: ProductStatus; user_role: UserRole };
    CompositeTypes: Record<string, never>;
  };
};
