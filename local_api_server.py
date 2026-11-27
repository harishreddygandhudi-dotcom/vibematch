"""
LOCAL API SERVER for VibeMatch
Uses: Groq API or local Ollama
No external dependencies needed
"""

from flask import Flask, jsonify, request, json
import os
from datetime import datetime

app = Flask(__name__)

# Enable CORS
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
    response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    return response

# Your API Keys
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "gsk_YOUR_GROQ_KEY_HERE")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "your-gemini-key")

# ============ ENDPOINTS ============

@app.route('/api/token', methods=['GET', 'OPTIONS'])
def get_token():
    """
    Returns token for frontend to use with Groq/Gemini
    Frontend needs THIS to connect to AI
    """
    if request.method == 'OPTIONS':
        return '', 204
    
    return jsonify({
        "token": GROQ_API_KEY,
        "provider": "groq",
        "model": "mixtral-8x7b-32768",
        "timestamp": datetime.now().isoformat()
    }), 200

@app.route('/api/config', methods=['GET', 'OPTIONS'])
def get_config():
    """Get configuration for frontend"""
    if request.method == 'OPTIONS':
        return '', 204
    
    return jsonify({
        "provider": "groq",
        "model": "mixtral-8x7b-32768",
        "local": True,
        "base_url": "http://localhost:8000",
        "tts": "local",
        "stt": "local"
    }), 200

@app.route('/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({
        "status": "ok",
        "service": "vibematch-api",
        "local": True,
        "time": datetime.now().isoformat()
    }), 200

@app.route('/api/sheets/save', methods=['POST', 'OPTIONS'])
def save_to_sheets():
    """
    Save student data (for when Google Sheets is not available)
    """
    if request.method == 'OPTIONS':
        return '', 204
    
    data = request.get_json()
    
    # Log to console / file
    print(f"""
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    NEW STUDENT DATA SAVED
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    Phone: {data.get('phone')}
    Name: {data.get('name')}
    Level: {data.get('level')}
    Duration: {data.get('duration')}
    Timestamp: {datetime.now().isoformat()}
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    """)
    
    # Save to local JSON file
    try:
        with open('student_data.json', 'a') as f:
            json.dump({
                "phone": data.get('phone'),
                "name": data.get('name'),
                "level": data.get('level'),
                "transcript": data.get('transcript'),
                "duration": data.get('duration'),
                "timestamp": datetime.now().isoformat()
            }, f)
            f.write('\n')
    except:
        pass
    
    return jsonify({
        "status": "saved",
        "message": "Student data logged"
    }), 200

@app.route('/api/test', methods=['GET'])
def test():
    """Test endpoint"""
    return jsonify({
        "message": "VibeMatch API is working!",
        "groq_connected": bool(GROQ_API_KEY and GROQ_API_KEY != "gsk_YOUR_GROQ_KEY_HERE"),
        "local": True
    }), 200

# ============ ERROR HANDLERS ============

@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Server error"}), 500

# ============ START SERVER ============

if __name__ == '__main__':
    print("""
    ╔════════════════════════════════════╗
    ║   VibeMatch LOCAL API Server       ║
    ╠════════════════════════════════════╣
    ║ Running on: http://localhost:5000  ║
    ║ CORS: Enabled                      ║
    ║ Frontend: http://localhost:5173    ║
    ╚════════════════════════════════════╝
    """)
    app.run(debug=True, host='0.0.0.0', port=5000, use_reloader=False)
