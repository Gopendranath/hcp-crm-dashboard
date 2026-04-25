// Interaction Types
export const INTERACTION_TYPES = {
  MEETING: "Meeting",
  CALL: "Call",
  EMAIL: "Email",
} as const;

export const INTERACTION_TYPE_OPTIONS = [
  { value: INTERACTION_TYPES.MEETING, label: "Meeting" },
  { value: INTERACTION_TYPES.CALL, label: "Call" },
  { value: INTERACTION_TYPES.EMAIL, label: "Email" },
];

// Sentiment Values
export const SENTIMENTS = {
  POSITIVE: "Positive",
  NEUTRAL: "Neutral",
  NEGATIVE: "Negative",
} as const;

export const SENTIMENT_OPTIONS = [
  { value: SENTIMENTS.POSITIVE, label: "😊 Positive" },
  { value: SENTIMENTS.NEUTRAL, label: "○ Neutral" },
  { value: SENTIMENTS.NEGATIVE, label: "☹ Negative" },
];

// Form Validation
export const REQUIRED_FIELDS = {
  HCP_ID: "hcp_id",
  INTERACTION_TYPE: "interaction_type",
} as const;

// UI Constants
export const HCP_SEARCH_MIN_LENGTH = 2;
export const HCP_SEARCH_DEBOUNCE_MS = 300;
export const AI_HIGHLIGHT_DURATION_MS = 2000;

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: "dd-MM-yyyy",
  API: "yyyy-MM-dd",
  TIME: "HH:mm",
} as const;

// Chat Constants
export const CHAT = {
  MAX_HISTORY_LENGTH: 20,
  EMPTY_STATE_MESSAGE: "Log interaction details here\n(e.g., \"Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure\")\nor ask for help.",
} as const;
