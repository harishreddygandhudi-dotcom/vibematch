"""
OLLAMA ONLY - Local Voice Chat with Ollama
No Gemini API needed
No external dependencies
Just local Ollama + Ollama WebSocket
"""

import asyncio
import aiohttp
import json
from datetime import datetime

class OllamaVoiceClient:
    def __init__(self, ollama_url="http://localhost:11434"):
        self.ollama_url = ollama_url
        self.conversation_log = []
        self.is_running = False
        
    async def start_conversation(self, student_name, student_phone, student_level):
        """Start conversation with student"""
        print(f"""
        ╔════════════════════════════════════╗
        ║ VibeMatch - Ollama Local Chat      ║
        ║ Student: {student_name:30} ║
        ║ Phone: {student_phone:30}║
        ║ Level: {student_level:31}║
        ╚════════════════════════════════════╝
        """)
        
        self.is_running = True
        self.student_name = student_name
        self.student_phone = student_phone
        self.student_level = student_level
        
        # System prompt for Riley (local)
        system_prompt = """You are Riley, a cool career counselor. You help students discover hidden careers based on their interests.
        - Sound human and casual (use "bro", "yeah", "like")
        - Keep responses SHORT (1-2 sentences max)
        - Ask about their hobbies/interests
        - Show them career paths they don't know about
        - Build their confidence
        - Speak naturally, not robotic
        """
        
        # Start with greeting
        initial_message = await self.get_ollama_response(
            "Hi there! I'm Riley. So what's one thing you absolutely love doing when you have free time?",
            system_prompt
        )
        
        self.conversation_log.append(f"Riley: {initial_message}")
        print(f"\nRiley: {initial_message}\n")
        
        # Continue conversation
        while self.is_running:
            try:
                user_input = input("You: ")
                if user_input.lower() in ['exit', 'quit', 'end', 'bye']:
                    self.is_running = False
                    break
                
                # Get Riley's response
                response = await self.get_ollama_response(user_input, system_prompt)
                
                # Log conversation
                self.conversation_log.append(f"Student: {user_input}")
                self.conversation_log.append(f"Riley: {response}")
                
                print(f"\nRiley: {response}\n")
                
            except KeyboardInterrupt:
                self.is_running = False
                print("\nCall ended.")
                break
    
    async def get_ollama_response(self, user_message, system_prompt):
        """Get response from local Ollama"""
        try:
            async with aiohttp.ClientSession() as session:
                # Ollama API endpoint
                url = f"{self.ollama_url}/api/generate"
                
                payload = {
                    "model": "mistral",  # Or qwen2.5 if you have it
                    "prompt": f"{system_prompt}\n\nStudent: {user_message}\n\nRiley:",
                    "stream": False,
                    "temperature": 0.7
                }
                
                async with session.post(url, json=payload, timeout=aiohttp.ClientTimeout(total=30)) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        return data.get("response", "Sorry, I didn't understand that.").strip()
                    else:
                        return "Ollama is not responding. Make sure it's running on port 11434."
        except Exception as e:
            return f"Error: {str(e)}"
    
    def save_to_file(self):
        """Save conversation to file"""
        filename = f"student_{self.student_phone}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
        
        with open(filename, 'w') as f:
            f.write(f"Student Name: {self.student_name}\n")
            f.write(f"Phone: {self.student_phone}\n")
            f.write(f"Level: {self.student_level}\n")
            f.write(f"Date: {datetime.now().isoformat()}\n")
            f.write("="*50 + "\n\n")
            f.write("\n".join(self.conversation_log))
        
        print(f"\n✅ Conversation saved to: {filename}")
        return filename

# ============ SIMPLE CLI ============

async def main():
    print("""
    ╔════════════════════════════════════╗
    ║   VibeMatch - Ollama Local Chat    ║
    ║   NO API Keys Needed               ║
    ║   Just Ollama Running Locally      ║
    ╚════════════════════════════════════╝
    """)
    
    # Get student info
    name = input("Your name: ")
    phone = input("Your phone: ")
    level = input("Your study level: ")
    
    # Create client
    client = OllamaVoiceClient()
    
    # Start conversation
    await client.start_conversation(name, phone, level)
    
    # Save to file
    client.save_to_file()
    
    print("\n✅ Thank you for chatting with Riley!")

if __name__ == "__main__":
    asyncio.run(main())
