export type SessionTab = {
  title: string;
  url: string;
  faviconUrl: string | null;
  index: number;
};

export type SavedSession = {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  tabs: SessionTab[];
};

export interface Database {
  public: {
    Tables: {
      sessions: {
        Row: SavedSession;
        Insert: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
          tabs?: SessionTab[];
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
          tabs?: SessionTab[];
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
