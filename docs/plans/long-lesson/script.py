"""The narration of the long Attention video, one line per clip: id, seconds of silence after it, words.
Run: python script.py   (writes script.json for the voice, and prints the length)"""
import json, os

S = """
a01 0.5 | Two messages land in a shop's inbox.
a02 0.6 | My phone won't take a charge.
a03 0.7 | My card won't take a charge.
a04 3.2 | There are two desks. One does repairs, and one does billing. Where would you send each message?
a05 0.6 | The phone goes to repairs, and the card goes to billing. Easy.
a06 0.6 | But you didn't have much to go on. Five of the six words are the same. And charge means something different each time. In the first message, it's electricity. In the second one, it's money.
a07 2.2 | So how does a computer know which charge it's reading?
a08 1.2 | The answer is called attention. It's inside almost every A I that writes text. And you can work it out by hand, with small numbers. So let's do that.

b01 0.5 | A model can't read letters. So every word is first swapped for a row of numbers, from one big table. It's like looking it up in a dictionary.
b02 0.5 | Here's the row for charge in the first message. And here's the row for charge in the second one.
b03 0.6 | It's the same row, because it's the same word. Nothing in it says phone, and nothing in it says card.
b04 0.5 | So the row has to change. It has to pick something up from the words around it.
b05 2.4 | What's the simplest way to do that?
b06 0.6 | You could take the average. Add up the rows of all the words, and divide.
b07 0.5 | Let's try it on the first message. I'll use rows with only two numbers, and give them names. Power, and money. And I'll leave out my and a, to keep the sums short.
b08 0.5 | Phone is all about power. Ten and zero. Won't says nothing about either. Zero and zero. You can take power, and you can take money. So, five and five. And charge is strongly about both. Ten and ten.
b09 0.6 | Add them up, and divide by four. That's about six for power, and about four for money.
b10 0.6 | It's a weak answer. And here's why. The word phone settles the question. But it was heard exactly as loudly as the word won't.
b11 0.6 | So we want an average where some words count more than others. A weighted average. And that's really all attention is.
b12 1.2 | The only question left is, who decides the weights?

c01 0.5 | The words do. For that, every word gets three short lists of its own.
c02 0.4 | The first one is a note. It says what this word is looking for. It's called the query.
c03 0.4 | The second one is a badge. It says what this word is, so that others can find it. That's the key.
c04 0.5 | And the third one is a parcel. It's what the word hands over, once somebody picks it. That's the value.
c05 0.5 | You've already seen the parcels. They're the numbers we just averaged. Power, and money.
c06 0.7 | Where do the lists come from? The model has three more tables of numbers. It multiplies the row of a word with each of them, and out come the note, the badge, and the parcel. Nobody types those tables in. They're learnt in training.
c07 2.8 | Now look at charge. It doesn't know what it means yet. So what should it write on its note?
c08 0.5 | Something like this. I'm looking for a product. And also, a little, for how it's used.
c09 0.5 | In numbers, that's three for product, and one for use.
c10 0.9 | Now the badges. Phone is a product. One and zero. Won't is neither. Zero and zero. Take is strongly about use. Zero and two. And charge is about use as well. Zero and one.

d01 0.5 | Now hold the note next to each badge, and measure how well they match.
d02 0.6 | That's simple. Multiply the numbers that are in the same place, and add up.
d03 0.6 | Phone first. Three times one is three. One times zero is zero. Together, that's three.
d04 0.6 | Next, won't. Three times zero, and one times zero. That's zero.
d05 5.0 | You do the last two. Which score does take get, and which score does charge get, with its own badge?
d06 0.6 | Take gets two. One times two is two. And charge gets one.
d07 0.6 | This little sum is called a dot product. You'll see that word everywhere, and it always means this. Multiply what's in the same place, and add up.
d08 1.2 | A high score means the badge is what the note asked for. Zero means it isn't.

e01 0.5 | So now we have four scores. Three, zero, two, and one. How do they become weights?
e02 0.5 | A weight is a share. Together, they have to make one hundred percent. And no share can be below zero.
e03 0.6 | But a score can be below zero, when a badge is the opposite of what the note asks for. So we can't just divide every score by the total.
e04 0.6 | Here's a nice way out. Give every word one coin. Then, for every point in its score, double its coins.
e05 0.6 | Won't has no points. It keeps its one coin. Charge has one point. Two coins. Take has two points. Four coins. And phone has three. That's eight coins.
e06 0.6 | And a score of minus one? Then you cut the coin in half. It gets small, but never below zero.
e07 0.7 | Altogether, there are fifteen coins. Phone has eight of them. That's fifty three percent. Take has twenty seven. Charge has thirteen. And won't has seven.
e08 0.6 | Real models do the same, with one small change. For every point, they don't multiply by two, but by about two point seven. That number is called e, and it makes the maths of training easier.
e09 0.6 | So phone gets e times e times e. That's about twenty. Take gets about seven point four. Charge gets two point seven. And won't still has one.
e10 0.7 | Divide by the total, and here are the real shares. Phone gets sixty four percent. Take, twenty four. Charge, nine. And won't, three.
e11 1.2 | This step is called softmax. The highest score wins, but it wins softly. The others still get something.

f01 0.5 | One last step. Open the parcels. And from each one, take only as much as its share.
f02 0.5 | The parcel from phone is ten and zero. Sixty four percent of it is six point four, for power.
f03 0.5 | The parcel from take is five and five. Twenty four percent of it is one point two, and one point two.
f04 0.5 | The one from won't is empty. And charge takes nine percent of its own. That's zero point nine, twice.
f05 0.7 | Now add them up. Power, eight point five. Money, two point one.
f06 0.6 | The plain average gave us six and four. Now it's eight and a half, and two. That's a clear answer. This charge comes out of a socket.
f07 0.7 | In a real model, this result is added to the row that charge already had. So the word keeps what it knew, and gets what it needed. The message goes to repairs.
f08 0.6 | Now the other message. Take out phone, and put in card. A card is a product too, so the badge stays the same. But the parcel is different. Zero for power, and ten for money.
f09 5.0 | So what's going to change? The scores, the shares, or the result? Take a moment.
f10 0.6 | The note and the badges are the same. So the scores are the same, and the shares are too. Only one parcel is different.
f11 0.7 | And now, power gets two point one, and money gets eight point five. This message goes to billing.
f12 1.4 | Remember this one. Keys decide who is heard. Values decide what is said.

g01 0.6 | That's the whole idea, and you did it by hand. But when you make it bigger, problems turn up. And each one explains another piece of a real model.
g02 0.6 | The first problem. Our lists had two numbers. Real ones often have a hundred and twenty eight. And a dot product adds up one product for every place. So longer lists give bigger scores.
g03 0.6 | How much bigger? We tried it with random numbers. With two numbers in a list, a typical score is about one point four, above zero or below. With a hundred and twenty eight, it's about eleven.
g04 0.6 | And why is that bad? Because every point multiplies the coins. Eleven points ahead means about sixty thousand times as many coins.
g05 0.6 | So one word takes nearly everything. In our test with eight random words, the winner got ninety one percent on average. That's hardly an average any more.
g06 0.6 | The repair is one small division. Before softmax, divide every score by the square root of the length of the lists. For a hundred and twenty eight, that's about eleven.
g07 0.6 | In the same test, the winner now gets thirty six percent. The others are back in the conversation.
g08 1.3 | I skipped this in our small example. Put it in, and the shares are almost exactly the ones you got with the coins.

h01 0.5 | So far, only charge has looked around. But every word does this, and all at the same time.
h02 0.6 | So put all the notes on top of each other, one row for each word. This table is called Q. Do the same with the badges, and you get K. And with the parcels, you get V.
h03 0.6 | Now hold every note next to every badge. Six notes, six badges. So the scores fill a grid, six by six.
h04 0.6 | Every row in this grid belongs to one word. It says how much that word takes from each of the others.
h05 0.6 | And now, you can read the famous formula. Q times K is every note next to every badge. The small T only means that K is turned on its side, so the tables fit together.
h06 0.6 | Divide by the square root of d, the length of the lists. Softmax makes shares out of the scores. And times V means, open the parcels.
h07 1.3 | It comes from a paper from twenty seventeen, called Attention Is All You Need. And you've now done every part of it by hand.

i01 0.6 | The second problem is a strange one, because at first it looks like success.
i02 0.6 | A model learns by guessing the next word. It guesses, and then you show it the right one. And to save time, you do this for every place in the message at once.
i03 0.7 | But then, look at the grid. This is the row for phone. And this square is won't. That's exactly the word that phone has to guess. So it could just look at the answer.
i04 0.6 | What happens if you let it? We tried. We made up some short support messages, and trained two very small models on them. They're the same, but one of them can look ahead.
i05 0.6 | A low score is good here. And because nobody can know which message comes next, the best honest score is about zero point seven.
i06 0.7 | The first model gets zero point seven. The one that looks ahead gets almost zero. It looks brilliant.
i07 0.5 | Then we gave both of them two words, and let them write the rest. My phone.
i08 0.6 | The first model wrote, my phone won't take a charge. Repairs.
i09 0.6 | And the brilliant one wrote, my phone lost its a a charge. Billing.
i10 3.2 | So what went wrong?
i11 0.6 | It never learnt to guess. It only learnt to copy the next word. And when you really use it, there is no next word yet.
i12 0.7 | So you cover these squares. Every score that looks ahead is set to minus infinity, and softmax turns that into zero coins. Each word sees only itself, and the words before it. This cover is called the causal mask.
i13 1.3 | And if a training score ever looks too good to be true, check the mask first.

j01 0.6 | This is the real grid of our first model. These numbers aren't made up.
j02 0.6 | Look at the row for charge. Seventy one percent goes to phone. The rest stays with charge itself. Nobody told it to look there.
j03 3.4 | Now the message with the card. What do you think it looks at this time?
j04 0.6 | Not at card. That gets one percent. Charge keeps ninety eight for itself. And still, the model sends the message to billing, and that's right.
j05 0.7 | How? It found a shortcut. It only checks if there's a device. And if there isn't, then it must be about money. In our small world, that always works.
j06 0.6 | So be careful when you read a grid like this. It shows you where a word looks. It doesn't always tell you why.
j07 1.3 | And one grid is only one way of looking. A real model has many of them side by side, called heads. Each head has its own notes, badges, and parcels.

k01 0.6 | One thing is still missing. The order of the words.
k02 0.6 | Change the order of the rows in our example. The scores are the same, and so is the result. An average doesn't care who came first.
k03 0.6 | But people do. The dog chased the cat. The cat chased the dog.
k04 0.7 | So the position has to get into the numbers. Many models do it by turning. Think of every note and every badge as an arrow. The later a word comes in the text, the more its arrow is turned.
k05 1.3 | And when a note meets a badge, only the difference between the two turns counts. So the score also depends on how far apart the words are. This is called rope, short for rotary position embedding.

l01 0.5 | And now, the question that ends up on the bill. How big does the grid get?
l02 2.8 | Six words need six times six squares. That's thirty six. And how many do twelve words need?
l03 0.6 | A hundred and forty four. The text is twice as long, but the grid is four times as big.
l04 0.7 | Now think of a very long contract, with a hundred and thirty one thousand tokens. A token is a word, or a piece of one. That's seventeen billion squares, for only one head. With two bytes each, that's thirty four gigabytes.
l05 0.6 | So engineers work through the grid in small blocks, and never store the whole thing. That's flash attention. And while a model writes, it keeps the badges and parcels of the earlier words, so it doesn't have to make them again. That's the K V cache.
l07 1.3 | But the squares still have to be worked out. And that's why long prompts are slower, and cost more.

m01 0.5 | Here's everything in code. It's shorter than you'd think.
m02 0.6 | First the note, the badges, and the parcels. The scores are one line. Softmax is two. And opening the parcels is one more.
m03 1.2 | Run it, and you get the shares that you worked out by hand. And the same result. Eight point five, and two point one.

n01 0.5 | Your turn. Two short questions.
n02 5.5 | One. A prompt grows from one thousand tokens to three thousand. How many times as many squares does the grid have?
n03 0.8 | Nine times. Three times as many rows, and three times as many columns.
n04 5.5 | Two. You change the value of a word, but you don't touch its key. Does the word get a bigger share?
n05 1.2 | No. The share comes from the query and the key. The value only changes what is handed over.

o01 0.6 | And if someone asks you in an interview how attention works, here's a short answer.
o02 0.7 | Every token makes a query, a key, and a value. The query is compared with the keys it's allowed to see, using a dot product, and the scores are divided by the square root of the key length. Softmax turns them into shares. And the output is the average of the values, weighted by those shares.
o03 0.6 | Then name the catch. The grid grows with the square of the text, so long prompts are expensive.
o04 1.2 | And then give them your example. Two messages, one word, and two desks.

p01 0.6 | Here's something to try. Type in the code, and change the note to zero and three. Now it only looks for use. Which word wins?
p02 0.7 | Say your guess before you run it. If it's right, you've understood attention.
p03 1.6 | And you know how one word can mean two things. It asks its neighbours.
"""

SEGMENTS = []
for line in S.strip().splitlines():
    if line.strip():
        head, say = line.split(" | ", 1)
        sid, gap = head.split()
        SEGMENTS.append({"id": sid, "gap": float(gap), "say": say.strip()})

if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    json.dump({"segments": SEGMENTS}, open(os.path.join(here, "script.json"), "w"), indent=1, ensure_ascii=False)
    words = sum(len(s["say"].split()) for s in SEGMENTS)
    gaps = sum(s["gap"] for s in SEGMENTS)
    import re
    sent = [x for s in SEGMENTS for x in re.split(r"(?<=[.?!])\s+", s["say"])]
    print(len(SEGMENTS), "clips", words, "words", round(gaps), "s of silence", round((words / 165 * 60 + gaps) / 60, 1), "min at 165 wpm;",
          round(words / len(sent), 1), "words a sentence, longest", max(len(x.split()) for x in sent))
