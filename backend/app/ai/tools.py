from langchain_core.tools import tool
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models.hcp import HCP
from app.models.interaction import Interaction
from app.ai.llm import get_llm
from langchain_groq import ChatGroq
from datetime import datetime
import json
import uuid
from typing import Optional
import logging
import os
from dotenv import load_dotenv

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
logger = logging.getLogger(__name__)


async def get_db_session():
    """Get a database session."""
    async with AsyncSessionLocal() as session:
        yield session


@tool
async def log_interaction(text: str) -> dict:
    """
    Log an HCP interaction from natural language text.
    
    Args:
        text: Raw natural language text describing an HCP interaction
        
    Returns:
        Dict with status, interaction_id, and extracted fields
    """
    try:
        # Use a plain LLM without tool binding for extraction
        llm = ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=GROQ_API_KEY,
            temperature=0.3,
        )
        
        # Extract fields from text using LLM
        extraction_prompt = f"""
        Extract the following fields from this interaction description:
        - hcp_name (name of the healthcare professional)
        - hospital (hospital name if mentioned)
        - interaction_type (Meeting/Call/Email)
        - date (YYYY-MM-DD format if mentioned, otherwise use today's date: {datetime.now().strftime('%Y-%m-%d')})
        - time (HH:MM format in 24-hour format if mentioned, otherwise null)
        - topics_discussed (brief summary)
        - materials_shared (list of material names, or empty list if none)
        - sentiment (Positive/Neutral/Negative)
        - outcomes (brief summary of outcomes)
        - follow_up_actions (brief summary of follow-up actions)
        
        Return as JSON with these exact field names.
        
        Interaction description: {text}
        """
        
        response = await llm.ainvoke(extraction_prompt)
        
        # Log the raw response for debugging
        logger.info(f"Raw LLM response: {response.content}")
        
        try:
            extracted_data = json.loads(response.content)
        except json.JSONDecodeError:
            # Try to extract JSON from response
            import re
            json_match = re.search(r'\{.*\}', response.content, re.DOTALL)
            if json_match:
                extracted_data = json.loads(json_match.group())
            else:
                # If still no JSON, try to extract from function call format
                func_match = re.search(r'<function=log_interaction\{.*\}></function>', response.content, re.DOTALL)
                if func_match:
                    # Extract the JSON part from the function call
                    json_str = func_match.group().replace('<function=log_interaction', '').replace('></function>', '')
                    extracted_data = json.loads(json_str)
                else:
                    logger.error(f"Failed to parse LLM response: {response.content}")
                    raise ValueError("Failed to parse LLM response as JSON")
        
        # Look up HCP by name (fuzzy match)
        async with AsyncSessionLocal() as session:
            hcp_name = extracted_data.get("hcp_name", "")
            
            # If hcp_name is None or empty, try to extract from the original text
            if not hcp_name or hcp_name == "None":
                # Simple regex to extract doctor name from text
                import re
                # Look for patterns like "Dr. Name" or "Doctor Name"
                dr_match = re.search(r'(?:Dr\.?\s|Doctor\s)([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)', text, re.IGNORECASE)
                if dr_match:
                    hcp_name = dr_match.group(0)
                else:
                    # Fallback: use the text itself if no specific name found
                    logger.warning(f"Could not extract HCP name from: {text}")
                    hcp_name = "Unknown"
            
            result = await session.execute(
                select(HCP).where(HCP.name.ilike(f"%{hcp_name}%"))
            )
            hcp = result.scalar_one_or_none()
            
            # Create minimal HCP if not found
            if not hcp:
                # Only create HCP if we have a valid name
                if hcp_name and hcp_name != "Unknown" and hcp_name != "None":
                    new_hcp = HCP(
                        name=hcp_name,
                        hospital=extracted_data.get("hospital"),
                    )
                    session.add(new_hcp)
                    await session.commit()
                    await session.refresh(new_hcp)
                    hcp_id = new_hcp.id
                else:
                    # Cannot create HCP without valid name
                    logger.error(f"Cannot create HCP with invalid name: {hcp_name}")
                    return json.dumps({
                        "status": "error",
                        "message": f"Could not extract valid HCP name from the text. Please provide the doctor's name."
                    })
            else:
                hcp_id = hcp.id
            
            # Create interaction
            interaction = Interaction(
                hcp_id=hcp_id,
                interaction_type=extracted_data.get("interaction_type", "Meeting"),
                date=extracted_data.get("date", datetime.now().strftime("%Y-%m-%d")),
                time=extracted_data.get("time"),
                topics_discussed=extracted_data.get("topics_discussed"),
                materials_shared=json.dumps(extracted_data.get("materials_shared", [])),
                sentiment=extracted_data.get("sentiment"),
                outcomes=extracted_data.get("outcomes"),
                follow_up_actions=extracted_data.get("follow_up_actions"),
                ai_suggested_followups=None,
                created_at=str(datetime.utcnow()),
                updated_at=str(datetime.utcnow()),
            )
            
            session.add(interaction)
            await session.commit()
            await session.refresh(interaction)
            
            return json.dumps({
                "status": "logged",
                "interaction_id": interaction.id,
                "extracted": extracted_data
            })
            
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


@tool
async def edit_interaction(interaction_id: str, fields_to_update: dict) -> dict:
    """
    Edit an existing interaction.
    
    Args:
        interaction_id: UUID of the interaction to edit
        fields_to_update: Dict of field:value pairs to update
        
    Returns:
        Dict with status, interaction_id, updated_fields, and record
    """
    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(
                select(Interaction).where(Interaction.id == interaction_id)
            )
            interaction = result.scalar_one_or_none()
            
            if not interaction:
                return json.dumps({
                    "status": "error",
                    "message": f"Interaction {interaction_id} not found"
                })
            
            updated_fields = []
            
            # Update provided fields
            for field, value in fields_to_update.items():
                if hasattr(interaction, field):
                    if field in ["attendees", "materials_shared"] and isinstance(value, list):
                        setattr(interaction, field, json.dumps(value))
                    else:
                        setattr(interaction, field, value)
                    updated_fields.append(field)
            
            # Update timestamp
            interaction.updated_at = str(datetime.utcnow())
            
            await session.commit()
            await session.refresh(interaction)
            
            return json.dumps({
                "status": "updated",
                "interaction_id": interaction_id,
                "updated_fields": updated_fields,
                "record": {
                    "id": interaction.id,
                    "hcp_id": interaction.hcp_id,
                    "interaction_type": interaction.interaction_type,
                    "date": interaction.date,
                    "time": interaction.time,
                    "topics_discussed": interaction.topics_discussed,
                    "materials_shared": interaction.materials_shared,
                    "sentiment": interaction.sentiment,
                    "outcomes": interaction.outcomes,
                    "follow_up_actions": interaction.follow_up_actions,
                    "updated_at": interaction.updated_at,
                }
            })

    except Exception as e:
        return json.dumps({
            "status": "error",
            "message": str(e)
        })


@tool
async def suggest_followups(context: str, interaction_id: Optional[str] = None) -> dict:
    """
    Generate follow-up suggestions based on interaction context.
    
    Args:
        context: Interaction context text (topics, sentiment, outcomes)
        interaction_id: Optional interaction ID to save suggestions to
        
    Returns:
        Dict with list of follow-up suggestions
    """
    try:
        llm = get_llm()
        
        prompt = f"""
        Based on this interaction context, generate 3-5 specific, actionable follow-up actions 
        relevant to life sciences / pharma sales context.
        
        Context: {context}
        
        Return as a JSON list of strings, where each string is a specific follow-up action.
        """
        
        response = await llm.ainvoke(prompt)
        
        try:
            suggestions = json.loads(response.content)
        except json.JSONDecodeError:
            import re
            json_match = re.search(r'\[.*\]', response.content, re.DOTALL)
            if json_match:
                suggestions = json.loads(json_match.group())
            else:
                # Fallback: parse line by line
                suggestions = [line.strip() for line in response.content.split('\n') if line.strip() and not line.startswith('-')]
        
        # Save to interaction if interaction_id provided
        if interaction_id:
            async with AsyncSessionLocal() as session:
                result = await session.execute(
                    select(Interaction).where(Interaction.id == interaction_id)
                )
                interaction = result.scalar_one_or_none()
                if interaction:
                    interaction.ai_suggested_followups = json.dumps(suggestions)
                    await session.commit()
        
        return json.dumps({
            "suggestions": suggestions
        })

    except Exception as e:
        return json.dumps({
            "status": "error",
            "message": str(e)
        })


@tool
async def summarize_interaction(text: str) -> dict:
    """
    Summarize long interaction notes or transcript.
    
    Args:
        text: Long unstructured notes or voice transcript text
        
    Returns:
        Dict with structured summary
    """
    try:
        llm = get_llm()
        
        prompt = f"""
        Summarize this interaction text into a clean 3-5 sentence structured paragraph covering:
        - Who was met
        - What was discussed
        - HCP sentiment
        - Key outcomes
        - Next steps
        
        Text: {text}
        
        Provide only the summary paragraph, no additional text.
        """
        
        response = await llm.ainvoke(prompt)
        
        return json.dumps({
            "summary": response.content.strip()
        })

    except Exception as e:
        return json.dumps({
            "status": "error",
            "message": str(e)
        })


@tool
async def analyze_sentiment(text: str) -> dict:
    """
    Analyze sentiment of interaction text.
    
    Args:
        text: Interaction text or conversation description
        
    Returns:
        Dict with sentiment, confidence, and reasoning
    """
    try:
        llm = get_llm()
        
        prompt = f"""
        Analyze the sentiment of this interaction text.
        
        Classify as exactly one of: Positive, Neutral, or Negative.
        Provide a brief reasoning for your classification.
        Estimate confidence as High, Medium, or Low.
        
        Text: {text}
        
        Return as JSON with fields: sentiment, confidence, reasoning.
        """
        
        response = await llm.ainvoke(prompt)
        
        try:
            result = json.loads(response.content)
        except json.JSONDecodeError:
            import re
            json_match = re.search(r'\{.*\}', response.content, re.DOTALL)
            if json_match:
                result = json.loads(json_match.group())
            else:
                # Fallback parsing
                result = {
                    "sentiment": "Neutral",
                    "confidence": "Medium",
                    "reasoning": response.content[:200]
                }
        
        return json.dumps(result)
        
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
