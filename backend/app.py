import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from bs4 import BeautifulSoup
from google import genai

app = Flask(__name__)
# Configured CORS completely to allow requests from your React Frontend
CORS(app, resources={r"/*": {"origins": "*"}})

API_KEY = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=API_KEY)

website_content = ""

@app.route("/")
def home():
    return "URL RAG Chatbot Backend Running"

@app.route("/load-url", methods=["POST"])
def load_url():
    global website_content
    try:
        data = request.get_json()
        url = data.get("url")
        
        if not url:
            return jsonify({"error": "URL missing"}), 400
            
        # Fetch HTML content from the website
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers)
        
        # Extract plain text from HTML using BeautifulSoup
        soup = BeautifulSoup(response.text, 'html.parser')
        website_content = soup.get_text(separator=' ', strip=True)
        
        return jsonify({"message": "Website content loaded successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/chat", methods=["POST"])
def chat():
    global website_content
    try:
        data = request.get_json()
        user_question = data.get("question")
        
        if not user_question:
            return jsonify({"error": "Question missing"}), 400
            
        if not website_content:
            return jsonify({"error": "Please load a URL first"}), 400
            
        # Creating context-based prompt for Gemini AI
        prompt = f"""
        You are a helpful assistant. Answer the user's question based strictly on the provided website content.
        
        Website Content:
        {website_content}
        
        User Question: {user_question}
        """
        
        # Generating response from Gemini
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        
        return jsonify({"reply": response.text}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)