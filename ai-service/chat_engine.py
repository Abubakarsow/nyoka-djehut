import json
import os
import random

class ChatEngine:
    def __init__(self, knowledge_base_path='knowledge_base.json'):
        self.knowledge_base = self._load_knowledge_base(knowledge_base_path)

    def _load_knowledge_base(self, path):
        try:
            if os.path.exists(path):
                with open(path, 'r') as f:
                    return json.load(f)
            else:
                print(f"Warning: Knowledge base not found at {path}")
                return {"intents": []}
        except Exception as e:
            print(f"Error loading knowledge base: {e}")
            return {"intents": []}

    def get_response(self, message):
        if not message:
            return "Please ask me a question about your crops."

        message = message.lower()
        
        # Check for matches in knowledge base
        for intent in self.knowledge_base.get('intents', []):
            for keyword in intent.get('keywords', []):
                if keyword in message:
                    return random.choice(intent['responses'])

        # Fallback if no match found
        fallback_intent = next((i for i in self.knowledge_base.get('intents', []) if i['tag'] == 'fallback'), None)
        if fallback_intent:
            return random.choice(fallback_intent['responses'])
        
        return "I am specialized in agriculture. Please ask me about crops, pests, or diseases."
