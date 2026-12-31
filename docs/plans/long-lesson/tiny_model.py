"""The small model behind the real numbers in the long Attention video. One layer, one head, 32 numbers per list,
trained to guess the next word of short, made-up support messages; the last "word" is the desk each one goes to.
Seeded, CPU only, under half a minute. Run: python tiny_model.py"""
import math, random, json, sys
import torch, torch.nn as nn, torch.nn.functional as F
torch.set_num_threads(1)

random.seed(1); torch.manual_seed(1)
DEVICE = ["phone", "laptop", "tablet", "watch", "camera", "speaker"]
MONEY = ["card", "account", "bill", "statement", "invoice"]
SAID = ["won't take a charge", "lost its charge", "has a strange charge", "won't show a charge", "needs a new charge"]

def message():
    who = random.choice(["my", "the", "our"])
    if random.random() < 0.5:
        return f"{who} {random.choice(DEVICE)} {random.choice(SAID)} repairs"
    return f"{who} {random.choice(MONEY)} {random.choice(SAID)} billing"

VOCAB = ["<pad>"] + sorted({w for s in DEVICE + MONEY + SAID + ["my the our repairs billing"] for w in s.split()})
ID = {w: i for i, w in enumerate(VOCAB)}
enc = lambda s: [ID[w] for w in s.split()]
N = 9

class Tiny(nn.Module):
    def __init__(s, mask, d=32):
        super().__init__()
        s.mask, s.d = mask, d
        s.word, s.place = nn.Embedding(len(VOCAB), d), nn.Embedding(N, d)
        s.q, s.k, s.v = (nn.Linear(d, d, bias=False) for _ in range(3))
        s.out = nn.Linear(d, len(VOCAB))
        for e in (s.word, s.place): nn.init.normal_(e.weight, std=0.3)
    def forward(s, ids):
        x = s.word(ids) + s.place(torch.arange(ids.shape[1]))
        scores = s.q(x) @ s.k(x).transpose(1, 2) / math.sqrt(s.d)
        if s.mask:
            n = ids.shape[1]
            scores = scores.masked_fill(torch.triu(torch.ones(n, n, dtype=bool), 1), -math.inf)
        w = scores.softmax(-1)
        return s.out(x + w @ s.v(x)), w, scores

def batch(n=128):
    rows = [enc(message()) for _ in range(n)]
    m = max(map(len, rows))
    return torch.tensor([r + [0] * (m - len(r)) for r in rows])

def train(mask, steps=1500):
    net = Tiny(mask); opt = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=0.05); curve = []
    for i in range(steps):
        b = batch(); logits, _, _ = net(b[:, :-1])
        loss = F.cross_entropy(logits.reshape(-1, len(VOCAB)), b[:, 1:].reshape(-1), ignore_index=0)
        opt.zero_grad(); loss.backward(); opt.step(); curve.append(loss.item())
    return net, curve

def write(net, start, n=7):
    ids = enc(start)
    for _ in range(n):
        ids.append(int(net(torch.tensor([ids]))[0][0, -1].argmax()))
        if VOCAB[ids[-1]] in ("repairs", "billing") or len(ids) >= N: break
    return " ".join(VOCAB[i] for i in ids)

if __name__ == "__main__":
    out = {}
    for mask in (True, False):
        net, c = train(mask)
        print("mask" if mask else "NO mask", "params", sum(p.numel() for p in net.parameters()), "loss first/last", round(c[0], 2), round(sum(c[-50:]) / 50, 3))
        for s in ("my phone won't take a charge", "my card won't take a charge"):
            logits, w, sc = net(torch.tensor([enc(s)]))
            p = logits[0, -1].detach().softmax(-1)
            print(s, "repairs %.3f billing %.3f" % (p[ID["repairs"]], p[ID["billing"]]))
            if mask:
                print("      " + " ".join(f"{x:>7}" for x in s.split()))
                for word, row in zip(s.split(), w[0]): print(f"{word:>7}", " ".join(f"{100*x:7.1f}" for x in row.tolist()))
        for s in ("my phone", "my card", "the card", "our laptop"): print("  writes:", write(net, s))
        # how well each does when it has to write one word at a time, seeing only what is there
        ok = tot = 0
        for _ in range(400):
            m = enc(message()); logits = net(torch.tensor([m[:-1]]))[0][0, -1]; ok += int(logits.argmax()) == m[-1]; tot += 1
        print("  right desk:", ok / tot)
        out["mask" if mask else "nomask"] = c
        if mask:  # where "charge" looks, for every noun
            for who in DEVICE + MONEY:
                w = net(torch.tensor([enc(f"my {who} won't take a charge")]))[1][0, -1]
                print(f"  charge -> {who}: {100*w[1].item():.1f}%  itself: {100*w[-1].item():.1f}%")
            for m in ("phone", "card"):
                out["grid_" + m] = net(torch.tensor([enc(f"my {m} won't take a charge")]))[1][0].tolist()
    best = (math.log(2) + (math.log(6) + math.log(5)) / 2 + math.log(5)) / 5.8
    print("best honest loss", round(best, 3))
    json.dump(out, open(sys.argv[1] if len(sys.argv) > 1 else "/tmp/curves.json", "w"))
