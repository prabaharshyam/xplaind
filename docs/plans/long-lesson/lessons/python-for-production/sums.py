"""Ana's glasses: what Python really does with the text "12", and the waiting sums."""
import asyncio, subprocess, sys, tempfile, time, pathlib
from dataclasses import dataclass
from pydantic import BaseModel, Field, ValidationError, field_validator
def glasses(guests: int) -> int: return guests * 2
print("text times two:", repr(glasses("12")), "right:", glasses(12), "crates of 24:", 1212 / 24)
@dataclass
class B: name: str; guests: int
print("dataclass keeps:", B("Ruiz", "12"))
class Booking(BaseModel):
    name: str
    guests: int = Field(gt=0, le=200)
for v in ({"name": "Ruiz", "guests": "12"}, {"name": "Ruiz", "guests": "twelve"}, {"name": "Ruiz"}, {"name": "Ruiz", "guests": 1200}, {"name": "Ruiz", "guests": "12 "}, {"name":"Ruiz","guests":"1,2"}):
    try: print(v, "->", repr(Booking.model_validate(v)))
    except ValidationError as e: print(v, "-> refused:", e.errors()[0]["loc"], e.errors()[0]["type"], e.errors()[0]["msg"])
d = pathlib.Path(tempfile.mkdtemp()); (d / "order.py").write_text('def glasses(guests: int) -> int:\n    return guests * 2\n\nglasses("12")\n')
print(subprocess.run([sys.executable, "-m", "mypy", "order.py"], cwd=d, capture_output=True, text=True).stdout)
async def call(i, sem, fail):
    async with sem:
        await asyncio.sleep(.2)
        if i in fail: raise TimeoutError(i)
        return i
async def main(n, k, fail=(), **kw): s = asyncio.Semaphore(k); return await asyncio.gather(*(call(i, s, fail) for i in range(n)), **kw)
for k in (1, 10): t = time.time(); asyncio.run(main(20 if k == 1 else 200, k)); print("at once:", k, round(time.time() - t, 2), "s for", 20 if k == 1 else 200, "at 0.2 s each")
print("200 at 2 s:", 200 * 2, "s, ten at a time", 200 // 10 * 2, "s")
r = asyncio.run(main(200, 10, {7, 90, 151}, return_exceptions=True)); print("kept", sum(isinstance(x, int) for x in r), "failed", sum(isinstance(x, Exception) for x in r))
try: asyncio.run(main(200, 10, {7})); print("?")
except TimeoutError as e: print("without it: one exception, no list", repr(e))
