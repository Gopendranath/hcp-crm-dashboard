import axios from "axios";
import type { HCP, Interaction, ChatMessage, Material } from "@/types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper to parse JSON strings or return arrays
const parseJsonField = (field: string | string[] | undefined): string[] => {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  try {
    return JSON.parse(field);
  } catch {
    return [];
  }
};

// HCP Service
export const hcpService = {
  getHCPs: async (params?: { search?: string; specialization?: string }) => {
    const response = await api.get("/hcps", { params });
    return response.data;
  },
  getHCP: async (id: string) => {
    const response = await api.get(`/hcps/${id}`);
    return response.data;
  },
  createHCP: async (data: Partial<HCP>) => {
    const response = await api.post("/hcps", data);
    return response.data;
  },
  updateHCP: async (id: string, data: Partial<HCP>) => {
    const response = await api.put(`/hcps/${id}`, data);
    return response.data;
  },
  deleteHCP: async (id: string) => {
    const response = await api.delete(`/hcps/${id}`);
    return response.data;
  },
};

// Interaction Service
export const interactionService = {
  getInteractions: async (params?: {
    hcp_id?: string;
    interaction_type?: string;
    date?: string;
  }): Promise<Interaction[]> => {
    const response = await api.get("/interactions", { params });
    const interactions = response.data;
    // Parse JSON strings to arrays
    return interactions.map((int: Interaction) => ({
      ...int,
      attendees: parseJsonField(int.attendees),
      materials_shared: parseJsonField(int.materials_shared),
    }));
  },
  getInteraction: async (id: string): Promise<Interaction> => {
    const response = await api.get(`/interactions/${id}`);
    const interaction = response.data;
    return {
      ...interaction,
      attendees: parseJsonField(interaction.attendees),
      materials_shared: parseJsonField(interaction.materials_shared),
    };
  },
  createInteraction: async (data: Partial<Interaction>): Promise<Interaction> => {
    const response = await api.post("/interactions", data);
    const interaction = response.data;
    return {
      ...interaction,
      attendees: parseJsonField(interaction.attendees),
      materials_shared: parseJsonField(interaction.materials_shared),
    };
  },
  updateInteraction: async (id: string, data: Partial<Interaction>): Promise<Interaction> => {
    const response = await api.put(`/interactions/${id}`, data);
    const interaction = response.data;
    return {
      ...interaction,
      attendees: parseJsonField(interaction.attendees),
      materials_shared: parseJsonField(interaction.materials_shared),
    };
  },
  deleteInteraction: async (id: string) => {
    const response = await api.delete(`/interactions/${id}`);
    return response.data;
  },
};

// Material Service
export const materialService = {
  getMaterials: async (params?: { type?: string }): Promise<Material[]> => {
    const response = await api.get("/materials", { params });
    return response.data;
  },
  getMaterial: async (id: string): Promise<Material> => {
    const response = await api.get(`/materials/${id}`);
    return response.data;
  },
  createMaterial: async (data: Partial<Material>): Promise<Material> => {
    const response = await api.post("/materials", data);
    return response.data;
  },
  updateMaterial: async (id: string, data: Partial<Material>): Promise<Material> => {
    const response = await api.put(`/materials/${id}`, data);
    return response.data;
  },
  deleteMaterial: async (id: string) => {
    const response = await api.delete(`/materials/${id}`);
    return response.data;
  },
};

// Chat Service
export const chatService = {
  sendMessage: async (message: string, conversation_history: ChatMessage[], current_interaction_id?: string) => {
    // Transform ChatMessage objects to simple role/content dicts
    const history = conversation_history.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
    const response = await api.post("/chat/", {
      message,
      conversation_history: history,
      current_interaction_id,
    });
    return response.data;
  },
};

export default api;
