import asyncio
from app.ai.agent import get_graph
from app.ai.state import AgentState
from langchain_core.messages import HumanMessage

async def test():
    graph = get_graph()
    state: AgentState = {
        'messages': [HumanMessage(content='I met Dr. Williams yesterday')],
        'interaction_data': {},
        'current_interaction_id': None
    }
    try:
        result = await graph.ainvoke(state)
        print("Result:", result)
    except Exception as e:
        print("Error:", e)
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())
