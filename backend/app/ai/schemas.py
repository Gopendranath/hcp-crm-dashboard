from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List


class ChatRequest(BaseModel):
    message: str = Field(..., description="User's natural language input")
    conversation_history: Optional[List[Dict[str, str]]] = Field(
        default=[],
        description="Conversation history as list of role/content dicts"
    )
    current_interaction_id: Optional[str] = Field(
        default=None,
        description="Current interaction ID if one exists in the conversation"
    )


class ChatResponse(BaseModel):
    reply: str = Field(..., description="Agent's natural language response")
    extracted_data: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Extracted interaction data if applicable"
    )
    interaction_id: Optional[str] = Field(
        default=None,
        description="Interaction ID if one was created/updated"
    )
    tool_used: Optional[str] = Field(
        default=None,
        description="Name of tool used (log_interaction, edit_interaction, etc.)"
    )
