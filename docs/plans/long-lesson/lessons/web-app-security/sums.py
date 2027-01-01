"""The apostrophe and the brackets of the lesson, on a little database of our own in memory."""
import html, sqlite3
c = sqlite3.connect(":memory:"); c.execute("create table customers(name)"); c.executemany("insert into customers values(?)", [("O'Brien",), ("Leo",), ("Asha",)])
for t in ("Leo", "O'Brien", "x' OR 'a'='a"):
    try: r = c.execute("SELECT name FROM customers WHERE name = '" + t + "'").fetchall()
    except sqlite3.OperationalError as e: r = e
    print(t, "| glued:", r, "| two envelopes:", c.execute("SELECT name FROM customers WHERE name = ?", (t,)).fetchall())
print(html.escape("<b>hello</b>"), html.escape("O'Brien").replace("&#x27;", "&#39;"))
