export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type DatabaseTable = {
  Row: Record<string, unknown>;
  Insert: Record<string, unknown>;
  Update: Record<string, unknown>;
};

type DatabaseView = {
  Row: Record<string, unknown>;
};

type DatabaseFunction = {
  Args: Record<string, unknown>;
  Returns: unknown;
};

export type Database = {
  public: {
    Tables: Record<string, DatabaseTable>;
    Views: Record<string, DatabaseView>;
    Functions: Record<string, DatabaseFunction>;
    Enums: Record<string, string[]>;
    CompositeTypes: Record<string, unknown>;
  };
};
