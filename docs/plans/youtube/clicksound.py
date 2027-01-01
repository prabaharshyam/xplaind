"""The sound of the Subscribe button."""
import numpy as np
def clicks(SR=48000):
    """A soft press, then a small bell."""
    t = np.arange(int(1.6 * SR)) / SR; x = .16 * np.sin(2 * np.pi * 1700 * t) * np.exp(-t / .006) + .1 * np.sin(2 * np.pi * 620 * t) * np.exp(-t / .012); b = np.zeros_like(x); i = int(.3 * SR); u = t[: len(t) - i]; b[i:] = .05 * (np.sin(2 * np.pi * 1319 * u) + .35 * np.sin(2 * np.pi * 2637 * u)) * np.minimum(u / .004, 1) * np.exp(-u / .32); return x + b
