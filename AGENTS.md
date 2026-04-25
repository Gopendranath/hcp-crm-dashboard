# AI Agents Documentation

## Overview

This HCP CRM system is designed with AI-first capabilities to assist Life Sciences field representatives in managing their relationships with Healthcare Professionals (HCPs). The system now includes a fully implemented LangGraph AI agent with Groq LLM integration for natural language interaction.

## Implemented AI Features

### LangGraph Agent Architecture

The system uses a stateful LangGraph agent with the following flow:
```
START → agent_node → (conditional) → tools_node → agent_node → END
```

**AgentState** (TypedDict):
- `messages`: List of LangChain BaseMessages
- `interaction_data`: Dict accumulating extracted fields across turns
- `current_interaction_id`: UUID string or None

### AI Tools (Implemented)

The system includes 5 LangChain tools that the agent can invoke:

#### 1. log_interaction
- **Purpose**: Log an HCP interaction from natural language text
- **Process**:
  - Uses Groq LLM (gemma2-9b-it) to extract fields: hcp_name, hospital, interaction_type, date, topics_discussed, materials_shared, sentiment, outcomes, follow_up_actions
  - Fuzzy matches HCP by name (case-insensitive partial match)
  - Creates minimal HCP record if not found
  - Saves extracted data to interactions table
- **Output**: `{"status": "logged", "interaction_id": "<uuid>", "extracted": {...}}`

#### 2. edit_interaction
- **Purpose**: Edit an existing interaction
- **Process**:
  - Validates interaction exists by ID
  - Updates only provided fields
  - Refreshes updated_at timestamp
- **Output**: `{"status": "updated", "interaction_id": "...", "updated_fields": [...], "record": {...}}`
- **Error**: `{"status": "error", "message": "Interaction <id> not found"}`

#### 3. suggest_followups
- **Purpose**: Generate follow-up suggestions based on interaction context
- **Process**:
  - Sends context to Groq LLM with pharma sales context prompt
  - Generates 3-5 specific, actionable follow-up actions
  - Optionally saves to ai_suggested_followups column if interaction_id provided
- **Output**: `{"suggestions": ["action 1", "action 2", "action 3", ...]}`

#### 4. summarize_interaction
- **Purpose**: Summarize long interaction notes or transcript
- **Process**:
  - Sends full text to Groq LLM
  - Generates 3-5 sentence structured summary covering: who was met, what was discussed, HCP sentiment, key outcomes, next steps
- **Output**: `{"summary": "clean structured paragraph summary here"}`

#### 5. analyze_sentiment
- **Purpose**: Analyze sentiment of interaction text
- **Process**:
  - Sends text to Groq LLM
  - Classifies as Positive/Neutral/Negative with confidence and reasoning
- **Output**: `{"sentiment": "Positive/Neutral/Negative", "confidence": "High/Medium/Low", "reasoning": "brief explanation"}`

### Chat Endpoint

**POST /chat**

Request body:
```json
{
  "message": "string (user's natural language input)",
  "conversation_history": [
    {"role": "user", "content": "..."},
    {"role": "assistant", "content": "..."}
  ]
}
```

Response body:
```json
{
  "reply": "agent's natural language response",
  "extracted_data": {...},
  "interaction_id": "<uuid or null>",
  "tool_used": "log_interaction / edit_interaction / suggest_followups / summarize_interaction / analyze_sentiment / null"
}
```

**Intent Routing**:
- "met Dr X today, discussed..." → log_interaction tool
- "edit interaction X, change..." → edit_interaction tool
- "suggest follow-ups for..." → suggest_followups tool
- "summarize these notes..." → summarize_interaction tool
- "what was the sentiment of..." → analyze_sentiment tool
- No clear intent → agent asks clarifying question, no tool called

### LLM Configuration

- **Primary Model**: llama-3.3-70b-versatile (Groq)
- **Fallback Model**: llama-3.1-8b-instant (Groq)
- **Temperature**: 0.3 (balanced for accuracy and creativity)

## AI Integration Points

### 1. AI-Suggested Follow-Ups

**Status**: Implemented

The `interactions` table includes an `ai_suggested_followups` field that is populated by the `suggest_followups` tool. The AI agent:
- Analyzes interaction sentiment, topics discussed, and outcomes
- Generates personalized follow-up recommendations
- Prioritizes follow-ups based on HCP engagement levels
- Suggests optimal timing for follow-up actions

### 2. Sentiment Analysis

**Status**: Implemented

The `interactions` table includes a `sentiment` field that can be:
- Manually set (Positive/Neutral/Negative)
- Automatically detected via the `analyze_sentiment` tool
- Extracted from natural language via the `log_interaction` tool

The system:
- Automatically detects sentiment from interaction notes
- Tracks sentiment trends over time for each HCP
- Identifies potential issues or opportunities

### 3. Intelligent Recommendations

**Status**: Partially Implemented

Current AI capabilities:
- **Follow-Up Suggestions**: Generate recommendations based on interaction outcomes
- **Interaction Summaries**: AI-powered summaries of interactions
- **Material Extraction**: Extract materials shared from natural language

Future AI agents can provide:
- **Meeting Content**: Suggest topics and materials based on HCP specialization and past interactions
- **Sample Distribution**: Recommend appropriate samples based on HCP interests and prescribing patterns
- **Territory Management**: Optimize territory assignments based on HCP density and engagement

## Data Schema for AI

The schema supports AI integration with:

- **JSONB Fields**: `attendees` and `materials_shared` in interactions table for flexible data storage
- **Text Fields**: Rich text fields for topics, outcomes, and follow-up actions
- **Nullable AI Fields**: `ai_suggested_followups` populated by AI-generated content
- **Timestamp Tracking**: `created_at` and `updated_at` for temporal analysis

## Frontend Architecture

### Tech Stack

- **React 19**: UI framework with TypeScript
- **Vite**: Build tool and dev server
- **Redux Toolkit**: State management with slices for HCP, Interaction, and Chat
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built UI components with Radix UI primitives
- **lucide-react**: Icon library
- **Nunito Sans Variable**: Font family

### Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx      # Collapsible navigation sidebar
│   │   │   ├── Header.tsx       # Page header with breadcrumbs
│   │   │   └── MainLayout.tsx   # Main layout wrapper
│   │   └── ui/                  # shadcn/ui components
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── LogInteractionPage.tsx
│   │   ├── HCPDirectoryPage.tsx
│   │   ├── InteractionsPage.tsx
│   │   └── MaterialsPage.tsx
│   ├── store/
│   │   ├── index.ts             # Redux store configuration
│   │   ├── hcpSlice.ts          # HCP state management
│   │   ├── interactionSlice.ts  # Interaction state management
│   │   └── chatSlice.ts         # Chat state management
│   ├── services/
│   │   └── api.ts               # API service layer
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── lib/
│   │   └── utils.ts             # Utility functions (cn)
│   ├── App.tsx                  # Root component with Router and Redux Provider
│   ├── main.tsx                 # Application entry point
│   └── index.css                # Global styles and CSS variables
```

### Redux Store Slices

#### hcpSlice
- **State**: `list: HCP[]`, `selected: HCP | null`, `loading: boolean`, `error: string | null`
- **Actions**: `setHCPs`, `setSelectedHCP`, `setLoading`, `setError`

#### interactionSlice
- **State**: `list: Interaction[]`, `current: Interaction | null`, `loading: boolean`, `error: string | null`
- **Actions**: `setInteractions`, `setCurrentInteraction`, `setLoading`, `setError`

#### chatSlice
- **State**: `messages: ChatMessage[]`, `loading: boolean`, `extractedData: Partial<Interaction> | null`
- **Actions**: `addMessage`, `setLoading`, `setExtractedData`, `clearChat`

### API Service Layer

Located in `src/services/api.ts` with Axios instance configured to use `VITE_API_URL` (default: http://localhost:8000).

**Services**:
- `hcpService`: getHCPs, getHCP, createHCP
- `interactionService`: getInteractions, getInteraction, createInteraction, updateInteraction, deleteInteraction
- `materialService`: getMaterials, createMaterial
- `sampleService`: getSamples, createSample
- `chatService`: sendMessage (for AI chat endpoint)

### Routing

Routes are defined in `App.tsx` using React Router:
- `/` → redirects to `/dashboard`
- `/dashboard` → DashboardPage
- `/log-interaction` → LogInteractionPage
- `/hcps` → HCPDirectoryPage
- `/interactions` → InteractionsPage
- `/materials` → MaterialsPage

### Layout Components

**Sidebar**:
- Fixed left sidebar with collapsible functionality
- Navigation items: Dashboard, Log Interaction, HCP Directory, Interactions, Materials
- Active state highlighted with shadcn/ui theme accent color
- User avatar and "Field Rep" label at bottom
- Width: 240px expanded, 64px collapsed

**Header**:
- Dynamic page title based on current route
- Breadcrumb navigation
- Notification bell icon (static)
- User avatar placeholder

**MainLayout**:
- Wraps all pages with Sidebar and Header
- Content area renders child routes via Outlet

### Styling

- Uses shadcn/ui CSS variables for theming (--background, --foreground, --primary, etc.)
- Nunito Sans Variable font applied globally
- Tailwind CSS for utility classes
- Responsive design with sidebar collapsing on smaller screens
- Dark mode support via shadcn/ui theme provider

### TypeScript Interfaces

Defined in `src/types/index.ts`:
- `HCP`: id, name, specialization, hospital, email, phone, territory, created_at
- `Interaction`: id, hcp_id, interaction_type, date, time, attendees, topics_discussed, materials_shared, sentiment, outcomes, follow_up_actions, ai_suggested_followups, created_at, updated_at
- `ChatMessage`: id, role ("user" | "assistant"), content, timestamp, tool_used?

## Integration Architecture

### Tech Stack

- **LangGraph**: Agent orchestration and state management
- **LangChain Core**: Tool definitions and message types
- **langchain-groq**: Groq LLM integration
- **Groq API**: gemma2-9b-it (primary), llama-3.3-70b-versatile (fallback)

### Implementation Details

1. **Async Processing**: AI analysis is performed asynchronously via LangGraph
2. **State Management**: Agent accumulates interaction_data across turns within state
3. **Human-in-the-Loop**: All AI suggestions can be overridden via manual CRUD endpoints
4. **Error Handling**: Groq API failures return 503 with clear message

### Security Considerations

- AI agents have appropriate access controls via database session management
- All AI-generated content is logged for audit purposes
- GROQ_API_KEY is loaded from environment variables
- AI-generated content is sanitized before storage

## Development Roadmap

### Completed (Phase 1)
- ✅ Basic sentiment analysis via analyze_sentiment tool
- ✅ Follow-up suggestion engine via suggest_followups tool
- ✅ Natural language interaction logging via log_interaction tool
- ✅ Conversation summaries via summarize_interaction tool
- ✅ LangGraph agent with tool routing
- ✅ POST /chat endpoint for natural language interaction

### Future Enhancements (Phase 2)
- **Predictive Analytics**: Predict HCP engagement likelihood and optimal contact frequency
- **Smart Routing**: Automatically route HCPs to the most appropriate field representatives
- **Material Recommendations**: Suggest relevant materials based on HCP specialization

### Future Enhancements (Phase 3)
- **Autonomous Scheduling**: AI agents that schedule and prepare for interactions
- **Real-Time Coaching**: Provide real-time suggestions during interactions
- **Performance Optimization**: Analyze field rep performance and provide coaching recommendations

## Contributing AI Features

When contributing AI features to this system:

1. Follow the existing error handling patterns (503 for AI service failures)
2. Ensure AI failures don't break core functionality
3. Add appropriate logging for AI operations
4. Document AI model versions and training data
5. Implement fallback mechanisms when AI services are unavailable
6. All tools must be individually testable via direct function call (not just via /chat)
7. Maintain backward compatibility with existing CRUD endpoints
