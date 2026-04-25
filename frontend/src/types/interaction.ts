export interface Interaction {
  id: string;
  hcp_id: string;
  interaction_type: string;
  date?: string;
  time?: string;
  attendees?: string | string[];
  topics_discussed?: string;
  materials_shared?: string | string[];
  sentiment?: string;
  outcomes?: string;
  follow_up_actions?: string;
  ai_suggested_followups?: string | null;
  created_at: string;
  updated_at: string;
}
