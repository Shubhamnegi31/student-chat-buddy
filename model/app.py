from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline
from textblob import TextBlob
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Load the chatbot model (this will download on first run)
logger.info("Loading DialoGPT model... This may take a moment.")
try:
    chatbot = pipeline("text-generation", model="microsoft/DialoGPT-small")
    logger.info("✅ Model loaded successfully!")
except Exception as e:
    logger.error(f"❌ Failed to load model: {e}")
    chatbot = None

def analyze_sentiment(text):
    """Analyze sentiment of text using TextBlob"""
    try:
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        
        if polarity > 0.1:
            return "positive"
        elif polarity < -0.1:
            return "negative"
        else:
            return "neutral"
    except Exception as e:
        logger.error(f"Sentiment analysis error: {e}")
        return "neutral"

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "status": "Python ML Model is running! 🤖",
        "model": "DialoGPT-small",
        "endpoints": {
            "predict": "POST /predict",
            "health": "GET /health"
        }
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "model_loaded": chatbot is not None
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({"error": "Message cannot be empty"}), 400
        
        if chatbot is None:
            return jsonify({"error": "Model not loaded"}), 503
        
        logger.info(f"📩 Processing message: {user_message}")
        
        # Generate response using DialoGPT
        result = chatbot(user_message, max_length=100, pad_token_id=50256)
        bot_reply = result[0]['generated_text']
        
        # Remove the input from the response if it's included
        if bot_reply.startswith(user_message):
            bot_reply = bot_reply[len(user_message):].strip()
        
        if not bot_reply:
            bot_reply = "I'm here to help! Could you tell me more about what you need?"
        
        sentiment = analyze_sentiment(user_message)
        
        logger.info(f"✅ Generated reply with {sentiment} sentiment")
        
        return jsonify({
            "reply": bot_reply,
            "sentiment": sentiment,
            "model": "DialoGPT-small"
        })
        
    except Exception as e:
        logger.error(f"❌ Error in prediction: {e}")
        return jsonify({
            "error": "Failed to generate response",
            "details": str(e)
        }), 500

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🤖 Starting Python ML Model Server")
    print("="*50 + "\n")
    app.run(host='0.0.0.0', port=5000, debug=True)
