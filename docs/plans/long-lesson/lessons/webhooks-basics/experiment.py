"""The double invoice, made to happen for real: two copies of one event, a look first and a write after, against one insert that can fail."""
import hmac, hashlib, json, sqlite3, threading, time, os
def look_then_write(gap):
    seen, made = set(), []
    def one(copy):
        if "evt_771" not in seen: time.sleep(.05); seen.add("evt_771"); made.append(copy)          # 50 ms of work between the look and the write
    a, b = threading.Thread(target=one, args=("first",)), threading.Thread(target=one, args=("second",)); a.start(); time.sleep(gap); b.start(); a.join(); b.join(); return len(made)
print("copies at the same moment:", look_then_write(.001), "invoices; an hour apart (here .2 s):", look_then_write(.2), "invoice")
p = "/tmp/events.db"; os.path.exists(p) and os.remove(p); c = sqlite3.connect(p); c.execute("create table events (id text unique, status text)"); c.commit(); c.close(); R = []
def insert(copy):
    d = sqlite3.connect(p, timeout=5)
    try: d.execute("insert into events values ('evt_771', 'received')"); d.commit(); R.append((copy, "saved"))
    except sqlite3.IntegrityError as e: R.append((copy, str(e)))
    d.close()
T = [threading.Thread(target=insert, args=(x,)) for x in ("first", "second")]; [t.start() for t in T]; [t.join() for t in T]; print(R)
body = b'{"event":"payment.captured","id":"pay_771","amount":4800}'; sec = b"our-secret"; s = hmac.new(sec, body, hashlib.sha256).hexdigest(); print("seal", s[:12], "...")
print("one cent changed:", hmac.new(sec, body.replace(b"4800", b"4801"), hashlib.sha256).hexdigest()[:12], "..."); print("same data, new spaces:", hmac.new(sec, json.dumps(json.loads(body)).encode(), hashlib.sha256).hexdigest()[:12], "...")
print("asking every minute:", 24 * 60, "times a day; 12 orders; empty answers:", 24 * 60 - 12)
