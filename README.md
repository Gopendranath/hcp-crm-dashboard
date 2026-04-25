# HCP CRM Backend

AI-first CRM HCP module for Life Sciences field representatives built with FastAPI and LangGraph.

## Tech Stack

- Python 3.11+
- FastAPI (latest)
- SQLAlchemy 2.0 (async with asyncpg driver)
- Alembic for migrations
- PostgreSQL
- Pydantic v2
- python-dotenv
- uvicorn (ASGI server)
- uv (package manager)
- LangGraph (agent orchestration)
- LangChain Core (tool definitions)
- langchain-groq (Groq LLM integration)
- Groq API (llama-3.3-70b-versatile, llama-3.1-8b-instant)

## Prerequisites

- Python 3.11 or higher
- uv installed (https://github.com/astral-sh/uv)
- PostgreSQL database (or Neon PostgreSQL)

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies using uv:
```bash
uv sync
```

3. Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

4. Update the `.env` file with your database URL and Groq API key:
```
DATABASE_URL=postgresql+asyncpg://user:password@host:port/database
APP_ENV=development
APP_VERSION=1.0.0
GROQ_API_KEY=your_groq_api_key_here
```

## Database Setup

Run the initial migration to create the database tables (this will drop any existing tables):

```bash
cd backend
uv run alembic upgrade head
```

The migration will create the following tables:
- `hcps` - Healthcare professionals
- `materials` - Marketing materials
- `interactions` - Field rep interactions with HCPs
- `samples_distributed` - Sample distribution records

## Running the Server

Start the FastAPI server:

```bash
cd backend
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, access the interactive API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Health Check
- `GET /` - Health check endpoint

### HCP Endpoints
- `POST /hcps` - Create a new HCP
- `GET /hcps` - List all HCPs (supports `?search=` and `?specialization=` filters)
- `GET /hcps/{id}` - Get a specific HCP by ID

### Materials Endpoints
- `POST /materials` - Create a new material
- `GET /materials` - List all materials (supports `?type=` filter)

### Interactions Endpoints
- `POST /interactions` - Create a new interaction
- `GET /interactions` - List all interactions (supports `?hcp_id=`, `?interaction_type=`, `?date=` filters)
- `GET /interactions/{id}` - Get a specific interaction by ID
- `PUT /interactions/{id}` - Partially update an interaction
- `DELETE /interactions/{id}` - Delete an interaction

### Samples Endpoints
- `POST /samples` - Log a sample distribution
- `GET /samples` - List all sample distributions
- `GET /samples/{interaction_id}` - Get samples for a specific interaction

### Chat Endpoint (AI)
- `POST /chat` - Natural language interaction with LangGraph AI agent

## AI Architecture

The system includes a LangGraph AI agent that enables natural language interaction for CRM operations.

### LangGraph Agent Flow

```
START → agent_node → (conditional) → tools_node → agent_node → END
```

The agent uses a stateful architecture with:
- **AgentState**: Contains messages, interaction data, and current interaction ID
- **Agent Node**: Uses LLM to decide which tool to call based on user intent
- **Tools Node**: Executes the selected tool and returns results
- **Conditional Routing**: Determines whether to call a tool or end the conversation

### AI Tools

The agent has access to 5 tools:

1. **log_interaction**: Extract interaction data from natural language and log to database
2. **edit_interaction**: Update existing interactions
3. **suggest_followups**: Generate follow-up recommendations based on interaction context
4. **summarize_interaction**: Summarize long interaction notes or transcripts
5. **analyze_sentiment**: Analyze sentiment of interaction text

### Intent Routing

The agent automatically routes to the appropriate tool based on user intent:

- "met Dr X today, discussed..." → log_interaction
- "edit interaction X, change..." → edit_interaction
- "suggest follow-ups for..." → suggest_followups
- "summarize these notes..." → summarize_interaction
- "what was the sentiment of..." → analyze_sentiment
- No clear intent → asks clarifying question

### Getting a Groq API Key

1. Visit https://console.groq.com/
2. Sign up or log in
3. Create a new API key
4. Add the key to your `.env` file as `GROQ_API_KEY`

### Example Chat Requests

**Log an interaction:**
```json
POST /chat
{
  "message": "I met Dr. Sarah Johnson today at City Hospital. We discussed the new cardiovascular drug. She seemed interested and asked for clinical trial data. The sentiment was positive.",
  "conversation_history": []
}
```

**Analyze sentiment:**
```json
POST /chat
{
  "message": "What was the sentiment of my last interaction with Dr. Smith?",
  "conversation_history": []
}
```

**Suggest follow-ups:**
```json
POST /chat
{
  "message": "Suggest some follow-up actions for my interaction where we discussed the new oncology treatment",
  "conversation_history": []
}
```

**Summarize interaction:**
```json
POST /chat
{
  "message": "Summarize this interaction: We met for 30 minutes, discussed three different products, the HCP expressed concerns about side effects, we agreed to send additional clinical data, and scheduled a follow-up meeting next month.",
  "conversation_history": []
}
```

**Edit interaction:**
```json
POST /chat
{
  "message": "Edit interaction abc-123 to change the sentiment to Positive",
  "conversation_history": []
}
```

### Error Handling

- **422 Unprocessable Entity**: Empty message or invalid request
- **503 Service Unavailable**: Groq API failure or AI service unavailable
- **Tool errors**: Relayed through the agent's natural language response

All AI failures are handled gracefully and don't break existing CRUD endpoints.

## Error Handling

The API returns the following error responses:

- `400 Bad Request` - Duplicate email, invalid foreign key reference
- `404 Not Found` - Resource not found (HCP, Interaction, Material)
- `422 Unprocessable Entity` - Validation error (missing required fields)
- `500 Internal Server Error` - Unexpected server error

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI app setup
│   ├── database.py             # Database connection
│   ├── ai/                     # AI module
│   │   ├── __init__.py
│   │   ├── state.py            # AgentState TypedDict
│   │   ├── llm.py              # Groq LLM initialization
│   │   ├── tools.py            # 5 LangChain tools
│   │   ├── agent.py            # LangGraph graph
│   │   └── schemas.py          # Chat request/response schemas
│   ├── models/                 # SQLAlchemy models
│   ├── schemas/                # Pydantic schemas
│   ├── routers/                # API route handlers
│   │   └── chat.py             # Chat endpoint
│   └── exceptions.py           # Exception handlers
├── alembic/                    # Database migrations
├── alembic.ini
├── pyproject.toml
└── .env.example
```

## Development

To create new database migrations:

```bash
cd backend
uv run alembic revision --autogenerate -m "description"
uv run alembic upgrade head
```

## License

MIT
