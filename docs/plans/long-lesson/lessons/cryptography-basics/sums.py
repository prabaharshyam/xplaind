"""Fingerprints, salt, speed and the paint trick of the lesson, for real. Speeds are of the computer it runs on."""
import base64, hashlib, time
for s in ("invoice 100", "invoice 101"): print(s, hashlib.sha256(s.encode()).hexdigest()[:16])
print("coffee ->", base64.b64encode(b"coffee").decode())
t = time.time(); n = 0
while time.time() - t < 1: hashlib.sha256(b"x%d" % n).digest(); n += 1
t = time.time(); hashlib.scrypt(b"sunshine", salt=b"a"*16, n=2**17, r=8, p=1, maxmem=2**28); d = time.time() - t
print("fast ones in a second:", n, "| slow ones:", round(1/d, 1), "| a billion slow ones:", round(1e9*d/86400/365, 1), "years")
for s in (b"salt-of-nora----", b"salt-of-ben-----"): print("sunshine +", s.decode(), hashlib.scrypt(b"sunshine", salt=s, n=2**14, r=8, p=1).hex()[:12])
p, g, a, b = 23, 5, 6, 15; print("everybody sees", pow(g, a, p), pow(g, b, p), "| both get", pow(pow(g, b, p), a, p), pow(pow(g, a, p), b, p))
