export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          email: string | null
          phone: string | null
          address: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          email?: string | null
          phone?: string | null
          address?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          email?: string | null
          phone?: string | null
          address?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      cases: {
        Row: {
          id: string
          user_id: string
          client_id: string
          title: string
          case_number: string
          case_type: string
          status: string
          description: string | null
          opened_date: string
          closed_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id: string
          title: string
          case_number: string
          case_type?: string
          status?: string
          description?: string | null
          opened_date?: string
          closed_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string
          title?: string
          case_number?: string
          case_type?: string
          status?: string
          description?: string | null
          opened_date?: string
          closed_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      sessions: {
        Row: {
          id: string
          user_id: string
          case_id: string
          title: string
          session_type: string
          scheduled_date: string
          duration_minutes: number
          location: string | null
          notes: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          case_id: string
          title: string
          session_type?: string
          scheduled_date: string
          duration_minutes?: number
          location?: string | null
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          case_id?: string
          title?: string
          session_type?: string
          scheduled_date?: string
          duration_minutes?: number
          location?: string | null
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      case_files: {
        Row: {
          id: string
          user_id: string
          case_id: string
          filename: string
          file_id: string
          file_url: string
          download_url: string
          file_type: string
          file_size: number
          category: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          case_id: string
          filename: string
          file_id: string
          file_url: string
          download_url: string
          file_type: string
          file_size: number
          category?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          case_id?: string
          filename?: string
          file_id?: string
          file_url?: string
          download_url?: string
          file_type?: string
          file_size?: number
          category?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      client_files: {
        Row: {
          id: string
          user_id: string
          client_id: string
          filename: string
          file_id: string
          file_url: string
          download_url: string
          file_type: string
          file_size: number
          category: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id: string
          filename: string
          file_id: string
          file_url: string
          download_url: string
          file_type: string
          file_size: number
          category?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string
          filename?: string
          file_id?: string
          file_url?: string
          download_url?: string
          file_type?: string
          file_size?: number
          category?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Client = Database['public']['Tables']['clients']['Row']
export type Case = Database['public']['Tables']['cases']['Row']
export type Session = Database['public']['Tables']['sessions']['Row']
export type CaseFile = Database['public']['Tables']['case_files']['Row']
export type ClientFile = Database['public']['Tables']['client_files']['Row']

export interface CaseWithClient extends Case {
  clients: Client
}

export interface SessionWithCase extends Session {
  cases: CaseWithClient
}

export interface CaseFileWithCase extends CaseFile {
  cases: Case
}

export interface ClientFileWithClient extends ClientFile {
  clients: Client
}
