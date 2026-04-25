from fastapi import APIRouter, HTTPException, status
from langchain_core.messages import HumanMessage, AIMessage
from app.ai.schemas import ChatRequest, ChatResponse
from app.ai.agent import get_graph
from app.ai.state import AgentState
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/simple")
async def simple_chat():
    """Simple test endpoint without AI."""
    return {"status": "ok", "message": "Simple chat works"}


@router.post("/", response_model=ChatResponse, status_code=status.HTTP_200_OK)
async def chat(request: ChatRequest):
    """
    Chat endpoint that uses LangGraph agent to process natural language requests.

    The agent can:
    - Log interactions from natural language
    - Edit existing interactions
    - Suggest follow-ups
    - Summarize interactions
    - Analyze sentiment
    """
    try:
        logger.info(f"Received chat request: message='{request.message}', history={request.conversation_history}")

        # Validate message is not empty
        if not request.message or not request.message.strip():
            logger.error(f"Empty message received: '{request.message}'")
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Message cannot be empty"
            )
        
        # Convert conversation history to LangChain messages
        messages = []
        for msg in request.conversation_history:
            if msg.get("role") == "user":
                messages.append(HumanMessage(content=msg.get("content", "")))
            elif msg.get("role") == "assistant":
                messages.append(AIMessage(content=msg.get("content", "")))
        
        # Add the new message
        messages.append(HumanMessage(content=request.message))
        
        # Get the LangGraph graph
        graph = get_graph()
        
        # Initialize state
        initial_state: AgentState = {
            "messages": messages,
            "interaction_data": {},
            "current_interaction_id": request.current_interaction_id,
        }
        
        # Invoke the graph
        result = await graph.ainvoke(initial_state)
        
        # Extract the last message as the reply
        last_message = result["messages"][-1]
        reply = last_message.content.strip() if last_message.content else "I've processed your request."
        
        # Determine which tool was used (if any)
        tool_used = None
        extracted_data = None
        interaction_id = result.get("current_interaction_id")
        
        # Check if any tool was called in the messages
        for msg in result["messages"]:
            if hasattr(msg, 'tool_calls') and msg.tool_calls:
                tool_used = msg.tool_calls[0].get("name")
                break
        
        # If a tool was used, look for the tool result message
        if tool_used:
            for msg in result["messages"]:
                if hasattr(msg, 'content') and msg.content and msg.content.strip().startswith('{'):
                    try:
                        import json
                        tool_result = json.loads(msg.content)
                        if isinstance(tool_result, dict):
                            if "interaction_id" in tool_result:
                                interaction_id = tool_result["interaction_id"]
                            if "extracted" in tool_result:
                                extracted_data = tool_result["extracted"]
                            # For edit_interaction, return the updated fields as extracted_data
                            if tool_used == "edit_interaction" and "record" in tool_result:
                                extracted_data = tool_result["record"]
                    except json.JSONDecodeError:
                        pass
        
        return ChatResponse(
            reply=reply,
            extracted_data=extracted_data,
            interaction_id=interaction_id,
            tool_used=tool_used
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service unavailable, try again"
        )
