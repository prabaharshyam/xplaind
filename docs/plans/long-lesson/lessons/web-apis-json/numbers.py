"""A small copy of the archive on this computer, in the shape OpenAQ's documentation shows: 437 made-up stations, a key, pages, and one 429. The film's code runs against it."""
import json, threading, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import requests
N, seen = 437, {"n": 0}
class H(BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def say(s, code, body, **h):
        b = json.dumps(body).encode(); s.send_response(code); [s.send_header(k.replace("_", "-"), v) for k, v in h.items()]; s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        u = urllib.parse.urlparse(s.path); q = dict(urllib.parse.parse_qsl(u.query))
        if s.headers.get("X-API-Key") != "my-card": return s.say(401, {"detail": "Unauthorized"})
        if u.path.endswith("/latest"): return s.say(200, {"meta": {"page": 1, "limit": 100, "found": 2}, "results": [{"value": 182.0, "sensorsId": 1001}, {"value": 301.0, "sensorsId": 1002}]})
        seen["n"] += 1
        if seen["n"] == 4: return s.say(429, {"detail": "Too many requests"}, Retry_After="2")
        p, l = int(q.get("page", 1)), int(q.get("limit", 100)); s.say(200, {"meta": {"page": p, "limit": l, "found": N}, "results": [{"id": i, "name": f"Station {i}"} for i in range((p - 1) * l + 1, min(p * l, N) + 1)]})
srv = ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{srv.server_port}/v3"
web = requests.Session(); web.trust_env = False
r = web.get(BASE + "/locations", params={"iso": "IN"}, headers={"Authorization": "Bearer my-card"}, timeout=20); print("key in the wrong place:", r.status_code)
web.headers["X-API-Key"] = "my-card"; d = web.get(BASE + "/locations", params={"iso": "IN"}, timeout=20).json(); print("first try:", len(d["results"]), d["meta"])
def get_json(path, params=None):
    for wait in (1, 2, 4, None):
        r = web.get(BASE + path, params=params, timeout=20)
        if (r.status_code == 429 or r.status_code >= 500) and wait: w = int(r.headers.get("Retry-After", wait)); print("  ", r.status_code, "wait", w); time.sleep(w); continue
        r.raise_for_status(); return r.json()
rows, page = [], 1
while True:
    got = get_json("/locations", {"iso": "IN", "page": page})["results"]; rows += got; print("  page", page, len(got))
    if len(got) < 100: break
    page += 1
print("all:", len(rows)); d = get_json("/locations/8118/latest"); print(d["results"][0]["value"])
try: d["results"]["value"]
except TypeError as e: print("TypeError:", e)
