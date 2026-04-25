"""
Interactive script to test the chat endpoint with context persistence.
Run with: uv run python test_chat.py
"""

import requests
import json

CHAT_URL = "http://localhost:8000/chat/"

class ChatTester:
    def __init__(self):
        self.conversation_history = []
    
    def send_message(self, message: str):
        """Send a message to the chat endpoint."""
        payload = {
            "message": message,
            "conversation_history": self.conversation_history
        }
        
        try:
            response = requests.post(CHAT_URL, json=payload)
            response.raise_for_status()
            result = response.json()
            
            # Add user message to history
            self.conversation_history.append({"role": "user", "content": message})
            
            # Add assistant reply to history
            self.conversation_history.append({"role": "assistant", "content": result.get("reply", "")})
            
            return result
        except requests.exceptions.RequestException as e:
            return {"error": str(e)}
    
    def clear_history(self):
        """Clear conversation history."""
        self.conversation_history = []
        print("Conversation history cleared.")
    
    def show_history(self):
        """Show current conversation history."""
        print("\n=== Conversation History ===")
        for i, msg in enumerate(self.conversation_history):
            role = msg["role"].upper()
            content = msg["content"]
            print(f"{role}: {content}")
        print("============================\n")

def main():
    tester = ChatTester()
    
    print("=== HCP CRM Chat Tester ===")
    print("Commands:")
    print("  Type your message to send to the chat endpoint")
    print("  'clear' - Clear conversation history")
    print("  'history' - Show conversation history")
    print("  'quit' - Exit")
    print("============================\n")
    
    while True:
        user_input = input("You: ").strip()
        
        if user_input.lower() == 'quit':
            print("Goodbye!")
            break
        elif user_input.lower() == 'clear':
            tester.clear_history()
        elif user_input.lower() == 'history':
            tester.show_history()
        elif user_input:
            print("Sending...")
            result = tester.send_message(user_input)
            
            if "error" in result:
                print(f"Error: {result['error']}")
            else:
                print(f"\n=== Raw Response ===")
                print(json.dumps(result, indent=2))
                print("===================\n")

if __name__ == "__main__":
    main()


# uv run python test_chat.py
# clear - Clear conversation history
# history - Show current conversation history
# quit - Exit