"""Recomputes the figures in the batch 21 explainer scripts from the lessons' own assumptions."""

# point-in-time-features: AUCs are the lesson's simulation output; the gain and loss follow from them
print("point in time: lost", round((0.88 - 0.64) * 100), "points, gained", round((0.69 - 0.64) * 100))

# online-offline-consistency: rule of three
print("consistency: 3/3,000 =", 3 / 3000 * 100, "%; 3/5,000 =", 3 / 5000 * 100, "%")

# streaming-features: 20 million cards, 3 payments a day, one hour of raw events; average missing share of a window
events_per_hour = 20e6 * 3 / 24
print("streaming: events an hour", round(events_per_hour / 1e6, 1), "million; at ~40 bytes", round(events_per_hour * 40 / 1e6), "MB")
print("  fixed 60 one-minute buckets of 8 bytes:", round(20e6 * 60 * 8 / 1e9, 1), "GB")
print("  hourly job of 10 minutes: average age", 10 + 60 / 2, "minutes")

# feature-platform-operations
print("platform: size", 30e6 * 80 * 8 * 2 * 2 / 1e9, "GB (77 GiB);", "slow with 10 reads", round((1 - .99 ** 10) * 100, 1),
      "% with 40", round((1 - .99 ** 40) * 100), "%; backfill", round(365 * .5), "hours, quarter of machines",
      round(365 * .5 / 24 / .25), "days")

# gpu-autoscaling-in-depth
print("autoscaling: 100/70 =", round(100 / 70, 2), "; four spares over a 16-hour evening =", 4 * 16, "server hours; table values are the lesson's simulation")

# gpu-sharing-and-scheduling
print("sharing: useful share", round(.78 * .55 * .92 * 100), "%; GPUs back", 31 - 5, "+", 7 - 2, "=", 31 - 5 + 7 - 2)

# ml-finops (example prices)
print("finops: $4 at 65/39/15%:", round(4 / .65, 2), round(4 / .39, 2), round(4 / .15, 2), "; spot", round((1 - .35 * 1.2) * 100), "% saved;",
      "newer GPU per model", round((6 * .5 / 4 - 1) * 100), "%; early stop", .1 + .5 * .2 + .25 * .7, "; 21 GPUs saves",
      round((1 - 72.01 / 103.72) * 100), "%")

# ml-platform-design
print("platform design: budget", round(.005 * 30 * 24, 1), "h; 99.99%", round(.0001 * 30 * 24 * 60, 1), "min; value",
      20 * 2 * 8 * 9000 * .3, "; team", 6 * 110_000)
