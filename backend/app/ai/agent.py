from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, AIMessage
from app.ai.state import AgentState
from app.ai.llm import get_llm
from app.ai.tools import log_interaction, edit_interaction, suggest_followups, summarize_interaction, analyze_sentiment
import logging
import uuid

logger = logging.getLogger(__name__)

# List of available tools
tools = [log_interaction, edit_interaction, suggest_followups, summarize_interaction, analyze_sentiment]


async def agent_node(state: AgentState) -> AgentState:
    """
    Agent node that uses the LLM to decide which tool to call or respond to user.
    """
    llm = get_llm()

    messages = state["messages"]

    # Check if the last message was a tool result - if so, generate a response and stop
    if messages and hasattr(messages[-1], 'tool_call_id') and messages[-1].tool_call_id:
        tool_result = messages[-1].content

        # Check if the tool returned an error
        if '"status": "error"' in tool_result or 'Error:' in tool_result:
            try:
                import json
                error_data = json.loads(tool_result)
                error_msg = error_data.get("message", "An error occurred")
            except:
                error_msg = tool_result

            response_content = f"I couldn't log that interaction. {error_msg} Please provide more details like the doctor's name and what was discussed."
        else:
            # Tool succeeded - parse the result and create a friendly response
            try:
                import json
                result_data = json.loads(tool_result)
                if result_data.get("status") == "logged":
                    hcp_name = result_data.get("extracted", {}).get("hcp_name", "the HCP")
                    interaction_type = result_data.get("extracted", {}).get("interaction_type", "interaction")
                    response_content = f"I've logged your {interaction_type.lower()} with {hcp_name}. Is there anything else you'd like to add?"
                elif result_data.get("status") == "updated":
                    response_content = "I've updated the interaction as requested."
                elif result_data.get("suggestions"):
                    suggestions = result_data.get("suggestions", [])
                    response_content = "Here are some follow-up suggestions:\n" + "\n".join([f"• {s}" for s in suggestions[:5]])
                elif result_data.get("summary"):
                    response_content = f"Here's a summary:\n\n{result_data.get('summary')}"
                elif result_data.get("sentiment"):
                    response_content = f"Sentiment analysis: {result_data.get('sentiment')} (Confidence: {result_data.get('confidence', 'N/A')})"
                else:
                    response_content = "I've processed your request."
            except:
                response_content = "I've processed your request."

        return {
            "messages": [AIMessage(content=response_content)],
            "interaction_data": state.get("interaction_data", {}),
            "current_interaction_id": state.get("current_interaction_id"),
        }

    # Get the last user message for intent detection
    last_user_message = ""
    for msg in reversed(messages):
        if isinstance(msg, HumanMessage):
            last_user_message = msg.content.lower()
            break
    
    # Simple intent detection to manually trigger tools
    tool_to_call = None
    tool_args = {}
    
    # Check if there's a current interaction_id and user is providing additional details
    current_interaction_id = state.get("current_interaction_id")
    
    # Try to extract interaction_id from conversation history if not in state
    if not current_interaction_id:
        for msg in messages:
            if hasattr(msg, 'content') and msg.content:
                try:
                    import json
                    # Look for interaction_id in tool results
                    if '"interaction_id"' in msg.content:
                        import re
                        id_match = re.search(r'"interaction_id"\s*:\s*"([a-f0-9-]{36})"', msg.content)
                        if id_match:
                            current_interaction_id = id_match.group(1)
                            break
                except:
                    pass
    
    has_time_info = any(word in last_user_message for word in ['at', 'time', 'pm', 'am', ':', 'o\'clock'])
    has_date_info = any(word in last_user_message for word in ['today', 'yesterday', 'tomorrow', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])
    
    # If we have a current interaction and user is adding time/date details, edit it
    if current_interaction_id and (has_time_info or has_date_info):
        tool_to_call = edit_interaction
        # Extract time/date from the message
        import re
        time_match = re.search(r'(\d{1,2})(?::(\d{2}))?\s*(am|pm)?', last_user_message, re.IGNORECASE)
        fields_to_update = {}
        if time_match:
            hour = int(time_match.group(1))
            minute = int(time_match.group(2)) if time_match.group(2) else 0
            period = time_match.group(3) or 'am'
            if period.lower() == 'pm' and hour != 12:
                hour += 12
            elif period.lower() == 'am' and hour == 12:
                hour = 0
            fields_to_update['time'] = f"{hour:02d}:{minute:02d}"
        
        tool_args = {"interaction_id": current_interaction_id, "fields_to_update": fields_to_update}
    
    # Detect log_interaction intent
    # Must have action verb AND (doctor name OR substantial description of what happened)
    elif not current_interaction_id:
        has_action_verb = any(word in last_user_message for word in ['met', 'met with', 'meeting', 'called', 'call', 'email', 'visited', 'spoke to', 'spoke with', 'discussed', 'talked to', 'talked with', 'saw', 'visited'])
        has_doctor_name = 'dr.' in last_user_message or 'doctor' in last_user_message
        has_substantial_content = len(last_user_message.split()) > 15  # Require more words for context

        if has_action_verb and (has_doctor_name or has_substantial_content):
            tool_to_call = log_interaction
            # Pass full conversation context to the tool, not just the last message
            full_context = " ".join([msg.content for msg in messages if isinstance(msg, HumanMessage)])
            tool_args = {"text": full_context}
    
    # Detect edit_interaction intent
    elif 'edit' in last_user_message or 'update' in last_user_message or 'change' in last_user_message:
        # Extract interaction ID if present
        import re
        id_match = re.search(r'[a-f0-9-]{36}', last_user_message)
        if id_match:
            tool_to_call = edit_interaction
            tool_args = {"interaction_id": id_match.group(), "fields_to_update": {}}
    
    # Detect suggest_followups intent
    elif 'suggest' in last_user_message or 'follow-up' in last_user_message or 'followup' in last_user_message:
        tool_to_call = suggest_followups
        tool_args = {"context": last_user_message}
    
    # Detect summarize_interaction intent
    elif 'summarize' in last_user_message or 'summary' in last_user_message:
        tool_to_call = summarize_interaction
        tool_args = {"text": last_user_message}
    
    # Detect analyze_sentiment intent
    elif 'sentiment' in last_user_message or 'feel' in last_user_message or 'how did' in last_user_message:
        tool_to_call = analyze_sentiment
        tool_args = {"text": last_user_message}
    
    # If a tool should be called, create a tool call message
    if tool_to_call:
        tool_call_id = str(uuid.uuid4())
        tool_call_msg = AIMessage(
            content="",
            tool_calls=[{
                "name": tool_to_call.name,
                "args": tool_args,
                "id": tool_call_id,
            }]
        )
        
        return {
            "messages": [tool_call_msg],
            "interaction_data": state.get("interaction_data", {}),
            "current_interaction_id": state.get("current_interaction_id"),
        }
    
    # Add system prompt to guide the agent
    system_prompt = """You are a helpful AI assistant for a Healthcare Professional (HCP) CRM system used by Life Sciences field representatives.

You have access to the following tools:
- log_interaction: Log an HCP interaction from natural language text (use when user describes meeting/call/email with an HCP)
- edit_interaction: Edit an existing interaction (use when user wants to update an interaction by ID)
- suggest_followups: Generate follow-up suggestions based on interaction context (use when user asks for follow-up ideas)
- summarize_interaction: Summarize long interaction notes or transcript (use when user wants a summary)
- analyze_sentiment: Analyze sentiment of interaction text (use when user asks about sentiment)

CRITICAL RULES - READ CAREFULLY:
- NEVER call log_interaction for brief messages like "I met Dr. X yesterday" or "Met with Dr. Y"
- ONLY call log_interaction when the user provides SUBSTANTIAL details about the interaction
- Substantial details MUST include: HCP name + what was discussed OR what happened OR the outcome
- If the user says "hey", "hi", "hello", or similar greetings, respond naturally WITHOUT calling any tool
- If the user's message is under 15 words or lacks interaction details, ALWAYS ask clarifying questions first
- DO NOT hallucinate or make up information - only extract what the user actually tells you
- If you cannot identify what was discussed or the outcome from the user's message, ask for clarification

CONVERSATION STYLE:
- Be conversational and natural, like a helpful colleague
- When information is incomplete, ask specific questions: "What did you discuss with Dr. Williams?" or "What was the outcome of the meeting?"
- After logging an interaction, provide a brief summary and ask relevant follow-up questions
- Example: "I've logged your meeting with Dr. Williams. Would you like to add any details about what you discussed or the outcome?"
- After calling a tool, always provide a natural language response explaining what was done
- Example after logging: "I've logged your interaction with Dr. Smith. The meeting covered cardiovascular drug discussions."
- Example after editing: "I've updated the interaction to reflect the changes you requested."
- Be proactive in suggesting next steps when appropriate

When the user's intent is unclear or information is incomplete, ask a clarifying question instead of calling a tool.
"""
    
    # Add system message if not present
    if not messages or not isinstance(messages[0], AIMessage):
        messages = [AIMessage(content=system_prompt)] + messages
    
    # Use plain LLM without tool binding to avoid Groq compatibility issues
    response = await llm.ainvoke(messages)
    
    return {
        "messages": [response],
        "interaction_data": state.get("interaction_data", {}),
        "current_interaction_id": state.get("current_interaction_id"),
    }


async def tools_node(state: AgentState) -> AgentState:
    """
    Tools node that executes the selected tool.
    """
    messages = state["messages"]
    last_message = messages[-1]
    
    if not last_message.tool_calls:
        return state
    
    tool_results = []
    
    for tool_call in last_message.tool_calls:
        tool_name = tool_call["name"]
        tool_args = tool_call["args"]
        
        # Find the tool
        tool = None
        for t in tools:
            if t.name == tool_name:
                tool = t
                break
        
        if tool:
            try:
                result = await tool.ainvoke(tool_args)
                tool_results.append(
                    AIMessage(
                        content=str(result),
                        tool_call_id=tool_call["id"],
                    )
                )
            except Exception as e:
                logger.error(f"Error executing tool {tool_name}: {e}")
                tool_results.append(
                    AIMessage(
                        content=f"Error: {str(e)}",
                        tool_call_id=tool_call["id"],
                    )
                )
        else:
            tool_results.append(
                AIMessage(
                    content=f"Tool {tool_name} not found",
                    tool_call_id=tool_call["id"],
                )
            )
    
    return {
        "messages": tool_results,
        "interaction_data": state.get("interaction_data", {}),
        "current_interaction_id": state.get("current_interaction_id"),
    }


def should_continue(state: AgentState) -> str:
    """
    Determine whether to continue to tools or end the conversation.
    """
    messages = state["messages"]
    last_message = messages[-1]
    
    # If last message has tool calls, go to tools
    if last_message.tool_calls:
        return "tools"
    
    # If last message is a tool result (has tool_call_id), go back to agent for response
    if hasattr(last_message, 'tool_call_id') and last_message.tool_call_id:
        return "agent"
    
    return END


def create_graph() -> StateGraph:
    """
    Create and compile the LangGraph agent graph.
    """
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("agent", agent_node)
    workflow.add_node("tools", tools_node)
    
    # Set entry point
    workflow.set_entry_point("agent")
    
    # Add conditional edges
    workflow.add_conditional_edges(
        "agent",
        should_continue,
        {
            "tools": "tools",
            END: END,
        }
    )
    
    # Add edge from tools back to agent
    workflow.add_edge("tools", "agent")
    
    # Compile the graph
    graph = workflow.compile()
    
    logger.info("LangGraph agent graph compiled successfully")
    
    return graph


# Global graph instance
graph = None


def get_graph() -> StateGraph:
    """
    Get or create the global graph instance.
    """
    global graph
    # Always recreate graph to ensure latest LLM configuration
    graph = create_graph()
    return graph
