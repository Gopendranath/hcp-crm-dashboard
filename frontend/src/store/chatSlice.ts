import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ChatMessage, Interaction } from "@/types";

interface ChatState {
  messages: ChatMessage[];
  loading: boolean;
  extractedData: Partial<Interaction> & { hcp_name?: string } | null;
}

const initialState: ChatState = {
  messages: [],
  loading: false,
  extractedData: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setExtractedData: (state, action: PayloadAction<Partial<Interaction> | null>) => {
      state.extractedData = action.payload;
    },
    clearChat: (state) => {
      state.messages = [];
      state.extractedData = null;
    },
  },
});

export const { addMessage, setLoading, setExtractedData, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
