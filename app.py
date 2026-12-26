import time
from pathlib import Path
import psutil
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Written by the deploy workflow, so we can check which commit is live
VERSION_FILE = Path(__file__).with_name("VERSION")
VERSION = VERSION_FILE.read_text().strip() if VERSION_FILE.exists() else "dev"

# 5-second in-memory cache to prevent repeated system calls
TELEMETRY_CACHE = {
    "data": {},
    "last_updated": 0
}

def get_uptime():
    """Calculates server uptime into a clean HUD format."""
    uptime_seconds = time.time() - psutil.boot_time()
    days, remainder = divmod(uptime_seconds, 86400)
    hours, remainder = divmod(remainder, 3600)
    if days > 0:
        return f"{int(days)}d {int(hours)}h"
    return f"{int(hours)}h {int(remainder // 60)}m"

@app.route('/api/telemetry', methods=['GET'])
def get_telemetry():
    current_time = time.time()
    
    # Cache Check: Returns instantly if data is less than 5 seconds old
    if current_time - TELEMETRY_CACHE["last_updated"] < 5:
        return jsonify(TELEMETRY_CACHE["data"]), 200

    # Build safe payload (Omit OS/Kernel)
    fresh_data = {
        "status": "Online",
        "version": VERSION,
        "cpu_usage": f"{psutil.cpu_percent(interval=0.1)}%",
        "ram_usage": f"{psutil.virtual_memory().percent}%",
        "uptime": get_uptime()
    }
    
    TELEMETRY_CACHE["data"] = fresh_data
    TELEMETRY_CACHE["last_updated"] = current_time
    
    return jsonify(fresh_data), 200

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000)