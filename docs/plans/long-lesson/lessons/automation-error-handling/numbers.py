"""The reminder robot's numbers. 400 reminders fail at the same moment; the service answers 50 calls a second and refuses the rest."""
import random
def storm(jitter, n=400, room=50, tries=4):
    rng = random.Random(4); t = [(0.0, i, 1) for i in range(n)]; refused = done = gaveup = 0; used = {}
    wait = lambda k: 5 * 2 ** (k - 1) * (1 + (rng.random() if jitter else 0)); q = [(wait(1), i, 2) for _, i, _ in t]                     # the first try failed for everybody
    while q:
        q.sort(); x, i, k = q.pop(0); s = int(x)
        if used.get(s, 0) < room: used[s] = used.get(s, 0) + 1; done += 1
        else:
            refused += 1
            if k < tries: q.append((x + wait(k), i, k + 1))
            else: gaveup += 1
    return dict(sent=done, refused=refused, given_up=gaveup)
print("everybody waits exactly 5, 10, 20 seconds:", storm(False)); print("with a little luck on top:", storm(True))
print("3,000 messages, 8 a second:", 3000 / 8, "seconds =", 3000 / 8 / 60, "minutes")
