import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { HCP } from "@/types";

interface HCPState {
  list: HCP[];
  selected: HCP | null;
  loading: boolean;
  error: string | null;
}

const initialState: HCPState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
};

const hcpSlice = createSlice({
  name: "hcp",
  initialState,
  reducers: {
    setHCPs: (state, action: PayloadAction<HCP[]>) => {
      state.list = action.payload;
    },
    setSelectedHCP: (state, action: PayloadAction<HCP | null>) => {
      state.selected = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setHCPs, setSelectedHCP, setLoading, setError } = hcpSlice.actions;
export default hcpSlice.reducer;
