"""Koshal Kumar - API backend for Vercel. Contact messages are stored in Supabase."""
import os, math, time, random
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

try:  # local run: read keys from backend/.env  (on Vercel the dashboard env vars are used instead)
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))
except ImportError:
    pass

app = Flask(__name__)

# Comma separated list, e.g. "https://koshal.netlify.app,https://yourdomain.com". "*" = allow all (testing only)
ORIGINS = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()]
CORS(app, resources={r"/api/*": {"origins": ORIGINS}})

SUPABASE_URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")   # keep secret, server only


# ---------- live stats (stateless, so it works on serverless) ----------
def _point(slot):
    rnd = random.Random(slot)
    v = 55 + 22 * math.sin(slot / 5) + 11 * math.sin(slot / 2.3) + rnd.uniform(-5, 5)
    return round(max(15, min(95, v)), 1)


def live_stats():
    slot = int(time.time() // 2.5)
    rnd = random.Random(slot)
    return {
        "series": [_point(slot - 23 + i) for i in range(24)],
        "revenue": 48250 + rnd.randint(-300, 900),
        "visitors": 12400 + rnd.randint(-80, 160),
        "leads": 342 + rnd.randint(-4, 8),
        "conversion": round(rnd.uniform(3.1, 4.6), 1),
        "uptime": 99.9,
        "split": {"Web": 30, "Mobile": 20, "AI/ML": 25, "Analytics": 15, "Bots": 10},
        "bars": [rnd.randint(25, 100) for _ in range(10)],
    }


# ---------- contact -> Supabase ----------
def save_message(src):
    name = (src.get("name") or "").strip()[:100]
    email = (src.get("email") or "").strip()[:150]
    message = (src.get("message") or "").strip()[:3000]
    project = (src.get("project") or "").strip()[:100]
    if not (name and email and message) or "@" not in email:
        return False, "Please fill in your name, a valid email and a message.", 400
    if not (SUPABASE_URL and SUPABASE_KEY):
        return False, "Server is not configured yet.", 500
    try:
        r = requests.post(
            f"{SUPABASE_URL}/rest/v1/messages",
            headers={"apikey": SUPABASE_KEY, "Authorization": f"Bearer {SUPABASE_KEY}",
                     "Content-Type": "application/json", "Prefer": "return=minimal"},
            json={"name": name, "email": email, "project": project, "message": message},
            timeout=10,
        )
    except requests.RequestException:
        return False, "Could not reach the database. Please try again.", 502
    if not r.ok:
        return False, "Could not save your message. Please try again.", 502
    return True, f"Thanks {name}! Your message is in. I'll reply soon.", 200


# ---------- routes ----------
@app.get("/")
@app.get("/api/health")
def health():
    return jsonify(ok=True, service="koshal-api", supabase=bool(SUPABASE_URL and SUPABASE_KEY))


@app.get("/api/stats")
def api_stats():
    r = jsonify(live_stats())
    r.headers["Cache-Control"] = "no-store"
    return r


@app.post("/api/contact")
def api_contact():
    ok, msg, code = save_message(request.get_json(silent=True) or request.form)
    return jsonify(ok=ok, message=msg), code


if __name__ == "__main__":
    app.run(debug=True, port=5000)