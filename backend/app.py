"""Koshal Kumar - API backend for Vercel. Contact messages are stored in Supabase."""
import os, math, time, random, hmac, functools
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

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
def sb_headers(extra=None):
    """Works with the legacy service_role JWT and with the new sb_secret_... key.
    New-style keys must be sent in `apikey` only (not as a Bearer JWT)."""
    h = {"apikey": SUPABASE_KEY, "Content-Type": "application/json"}
    if not SUPABASE_KEY.startswith("sb_"):
        h["Authorization"] = f"Bearer {SUPABASE_KEY}"
    h.update(extra or {})
    return h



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
            headers=sb_headers({"Prefer": "return=minimal"}),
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


# ---------- admin panel API (password protected) ----------
TOKEN_HOURS = 12


def _signer():
    secret = os.environ.get("SECRET_KEY") or SUPABASE_KEY or "dev-only"
    return URLSafeTimedSerializer(secret, salt="koshal-admin")


def admin_required(fn):
    @functools.wraps(fn)
    def wrap(*a, **k):
        token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
        try:
            _signer().loads(token, max_age=TOKEN_HOURS * 3600)
        except (BadSignature, SignatureExpired):
            return jsonify(ok=False, message="Please log in again."), 401
        return fn(*a, **k)
    return wrap


def _sb(method, query="", **kw):
    if not (SUPABASE_URL and SUPABASE_KEY):
        raise RuntimeError("not configured")
    return requests.request(method, f"{SUPABASE_URL}/rest/v1/messages{query}", headers=sb_headers(), timeout=10, **kw)


@app.post("/api/admin/login")
def admin_login():
    pw = os.environ.get("ADMIN_PASSWORD", "")
    if not pw:
        return jsonify(ok=False, message="ADMIN_PASSWORD is not set on the server."), 500
    body = request.get_json(silent=True) or {}
    given, user = str(body.get("password", "")), str(body.get("username", ""))
    want_user = os.environ.get("ADMIN_USERNAME", "admin")
    # check both before answering so the reply does not reveal which one was wrong
    ok_pw = hmac.compare_digest(given.encode(), pw.encode())
    ok_user = hmac.compare_digest(user.encode(), want_user.encode())
    if not (ok_pw and ok_user):
        time.sleep(1)   # slows down password guessing
        return jsonify(ok=False, message="Wrong username or password."), 401
    return jsonify(ok=True, token=_signer().dumps("admin"), hours=TOKEN_HOURS)


@app.get("/api/admin/messages")
@admin_required
def admin_list():
    try:
        r = _sb("GET", "?select=*&order=created_at.desc&limit=2000")
    except Exception:
        return jsonify(ok=False, message="Database is not configured."), 500
    if not r.ok:
        return jsonify(ok=False, message="Could not read messages. Did you run supabase_admin.sql?"), 502
    return jsonify(ok=True, messages=r.json())


@app.patch("/api/admin/messages/<int:mid>")
@admin_required
def admin_update(mid):
    status = (request.get_json(silent=True) or {}).get("status")
    if status not in ("new", "read"):
        return jsonify(ok=False, message="Invalid status."), 400
    r = _sb("PATCH", f"?id=eq.{mid}", json={"status": status})
    return jsonify(ok=r.ok), (200 if r.ok else 502)


@app.delete("/api/admin/messages/<int:mid>")
@admin_required
def admin_delete(mid):
    r = _sb("DELETE", f"?id=eq.{mid}")
    return jsonify(ok=r.ok), (200 if r.ok else 502)


if __name__ == "__main__":
    app.run(debug=True, port=5000)