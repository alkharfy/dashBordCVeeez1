import { Timestamp } from "firebase/firestore";

export interface Task {
  id?: string;
  title: string;
  description?: string;
  client: {
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    job_title?: string;
  };
  requested_services: string[];
  package?: string;
  delivery_sla?: '3h' | '12h' | '24h' | '48h' | '72h';
  price_breakdown?: {
    base_amount: number;
    rush_fee?: number;
    discounts?: number;
  };
  total_amount: number;
  amount_paid: number;
  amount_remaining: number;
  created_by: string;
  assigned_designer: string;
  notes_for_designer?: string;
  notes_for_moderator?: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: Timestamp;
  created_at: Timestamp;
  updated_at: Timestamp;
  payment_proof_1_url?: string;
  payment_proof_2_url?: string;
}
