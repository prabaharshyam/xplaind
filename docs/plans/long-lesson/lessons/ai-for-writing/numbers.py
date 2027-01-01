"""The two emails of the film, counted. Lines marked - are cut when she reads it aloud."""
from datetime import date
DRAFT = [("", "Dear Mr Costa,"), ("-", "I hope this email finds you well."), ("", "I'm sorry that your shipment is late."), ("-", "We sincerely regret any inconvenience this may have caused."),
         ("", "The new delivery date is Saturday, 14 November."), ("", "As we promised you, one week of storage is free."), ("-", "Rest assured that we are working tirelessly on a seamless solution."),
         ("", "I'd like to call you this week, so that we can go through the next steps together."), ("", "Which time is best for you: Wednesday at ten, Thursday at three, or Friday at eleven?"),
         ("", "If none of them works, just send me another one."), ("-", "Please do not hesitate to reach out with any questions or concerns."), ("", "Best regards, Fatima")]
n = lambda t: len(t.replace(":", "").split())
if __name__ == "__main__":
    print("all", sum(n(t) for _, t in DRAFT), "kept", sum(n(t) for m, t in DRAFT if not m), [n(t) for _, t in DRAFT])
    print("this Friday", date(2026, 11, 6).strftime("%a"), "new date", date(2026, 11, 14).strftime("%a"), (date(2026, 11, 14) - date(2026, 11, 6)).days, "days later")
    print("before", 60 + 45 + 45, "after", 10 + 15 + 15, "times", 150 / 40)
