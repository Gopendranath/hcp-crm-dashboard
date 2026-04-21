# HCP CRM Backend

AI-first CRM HCP module for Life Sciences field representatives built with FastAPI.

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

4. Update the `.env` file with your database URL:
```
DATABASE_URL=postgresql+asyncpg://user:password@host:port/database
APP_ENV=development
APP_VERSION=1.0.0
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
│   ├── models/                 # SQLAlchemy models
│   ├── schemas/                # Pydantic schemas
│   ├── routers/                # API route handlers
│   └── exceptions.py            # Exception handlers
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
