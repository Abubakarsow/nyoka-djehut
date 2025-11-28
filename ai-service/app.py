from flask import Flask, jsonify, request
import os
from image_processor import ImageProcessor
from chat_engine import ChatEngine

app = Flask(__name__)

# Initialize engines
image_processor = ImageProcessor()
chat_engine = ChatEngine()

@app.route('/')
def home():
    return jsonify({
        "message": "AI Crop Doctor Service is running",
        "version": "2.0.0",
        "capabilities": ["Image Analysis", "Agricultural Chatbot"]
    })

@app.route('/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({"error": "No image provided"}), 400
    
    image = request.files['image']
    if image.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # Save temporarily
    temp_path = os.path.join("uploads", image.filename)
    os.makedirs("uploads", exist_ok=True)
    image.save(temp_path)
    
    try:
        # Analyze using the image processor
        result = image_processor.analyze(temp_path)
        return jsonify(result)
    finally:
        # Cleanup
        if os.path.exists(temp_path):
            os.remove(temp_path)

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    if not data or 'message' not in data:
        return jsonify({"error": "No message provided"}), 400
    
    user_message = data['message']
    response = chat_engine.get_response(user_message)
        
    return jsonify({"response": response})

if __name__ == '__main__':
    print("Starting AI Crop Doctor Service v2.0...")
    app.run(debug=True, port=5001)
