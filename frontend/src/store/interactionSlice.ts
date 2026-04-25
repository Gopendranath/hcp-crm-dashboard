import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Interaction } from "@/types";

interface InteractionState {
  list: Interaction[];
  current: Interaction | null;
  loading: boolean;
  error: string | null;
}

const initialState: InteractionState = {
  list: [],
  current: null,
  loading: false,
  error: null,
};

const interactionSlice = createSlice({
  name: "interaction",
  initialState,
  reducers: {
    setInteractions: (state, action: PayloadAction<Interaction[]>) => {
      state.list = action.payload;
    },
    setCurrentInteraction: (state, action: PayloadAction<Interaction | null>) => {
      state.current = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setInteractions, setCurrentInteraction, setLoading, setError } = interactionSlice.actions;
export default interactionSlice.reducer;
