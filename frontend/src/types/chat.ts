import type { Interaction } from "./interaction";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  tool_used?: string;
}

export interface ChatResponse {
  reply: string;
  extracted_data?: Partial<Interaction> & { hcp_name?: string };
  interaction_id?: string | null;
  tool_used?: string;
}
