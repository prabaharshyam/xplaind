// XP-1 (2026-12-09, owner: "we need to do the hands on labs as well, give a different name for ours, it should be
// more than they have"): Xplorables, small interactive explainers that show an AI idea moving. Each runs only in
// the browser: no model calls (release 1), no account, nothing sent anywhere. Pure data: no React, no DOM.

export type XTopic = "Language models" | "Retrieval" | "Agents" | "Safety and trust" | "Machine learning" | "Cost and speed";
export const X_TOPICS: readonly XTopic[] = ["Language models", "Retrieval", "Agents", "Safety and trust", "Machine learning", "Cost and speed"];

export type Xplorable = {
  id: string;
  /** A verb-first promise of what you will do. */
  title: string;
  /** The short name, for cards and links. */
  name: string;
  summary: string;
  minutes: number;
  topic: XTopic;
  /** Lessons it belongs to; each lesson links back to it. */
  lessons: string[];
  /** Two or three things to watch for while you play. */
  notice: string[];
};

export const XPLORABLES: Xplorable[] = [
  {
    id: "tokens",
    name: "Tokens",
    title: "Watch a sentence turn into tokens",
    summary: "Type in English, Hindi or Tamil and see how a GPT-4o-family model cuts it into pieces, and how many there are.",
    minutes: 3,
    topic: "Language models",
    lessons: ["tokens-and-context", "ai-in-indian-languages", "first-llm-api-call"],
    notice: ["Common English words are one token; rare words split into several.", "The same sentence in Hindi or Tamil usually needs more tokens, so it costs more."],
  },
  {
    id: "context-window",
    name: "Context window",
    title: "Fill a context window until something falls out",
    summary: "Add instructions, documents and chat turns to a fixed budget and see what the model can no longer see.",
    minutes: 3,
    topic: "Language models",
    lessons: ["tokens-and-context", "context-engineering", "long-context-vs-rag"],
    notice: ["The reply needs room too: reserve it before adding documents.", "Old chat turns are the first thing an app drops or summarises."],
  },
  {
    id: "temperature",
    name: "Temperature",
    title: "Turn up the temperature and watch the next word change",
    summary: "One prompt, one list of likely next words. Move temperature and top-p and draw words yourself.",
    minutes: 3,
    topic: "Language models",
    lessons: ["how-models-pick-words", "how-llm-inference-works"],
    notice: ["Low temperature makes the top word almost certain.", "Top-p cuts off the long tail of odd words before sampling."],
  },
  {
    id: "prompt-builder",
    name: "Prompt builder",
    title: "Build a prompt one part at a time",
    summary: "Switch on role, context, task, format and examples and see how the prompt, and the answer, sharpen.",
    minutes: 4,
    topic: "Language models",
    lessons: ["prompt-design", "prompting-without-jargon", "structured-output"],
    notice: ["A clear task and an output format do more than a long role.", "One example shows the model the pattern faster than a paragraph of rules."],
  },
  {
    id: "embeddings-map",
    name: "Embeddings map",
    title: "Find a word's neighbours on a map of meaning",
    summary: "Words placed by meaning on a flat map. Pick one and see which others sit closest, and why.",
    minutes: 3,
    topic: "Retrieval",
    lessons: ["embeddings", "vector-search"],
    notice: ["Close on the map means similar in meaning, not similar in spelling.", "A real embedding has hundreds of dimensions; this map squashes it to two."],
  },
  {
    id: "similarity",
    name: "Cosine similarity",
    title: "Drag two arrows and measure how alike they are",
    summary: "Move two vectors and watch the angle, the dot product and the cosine score update.",
    minutes: 2,
    topic: "Retrieval",
    lessons: ["embeddings", "vector-search", "maths-for-ml"],
    notice: ["Cosine only cares about direction, not length.", "Pointing the same way scores 1, at right angles 0, opposite ways −1."],
  },
  {
    id: "chunking",
    name: "Chunking",
    title: "Cut a document into chunks and see what breaks",
    summary: "Paste text, choose chunk size and overlap, and see where sentences get split in half.",
    minutes: 3,
    topic: "Retrieval",
    lessons: ["chunking", "rag-app", "document-parsing-ocr"],
    notice: ["Chunks that are too small lose the context around a fact.", "Overlap repeats a little text so a fact on a boundary survives."],
  },
  {
    id: "retrieval",
    name: "Retrieval",
    title: "Ask a question and see which passages a RAG app finds",
    summary: "A small company handbook, a few questions, and keyword search against meaning search side by side.",
    minutes: 4,
    topic: "Retrieval",
    lessons: ["rag-app", "hybrid-search-reranking", "check-retrieval"],
    notice: ["Keyword search misses a passage that uses different words.", "Meaning search can miss an exact code or name: that is why apps use both."],
  },
  {
    id: "agent-loop",
    name: "Agent loop",
    title: "Step through an agent as it plans, acts and checks",
    summary: "Watch an agent book a meeting one step at a time, and set the step limit that stops a runaway.",
    minutes: 4,
    topic: "Agents",
    lessons: ["agent-loop", "tool-calling", "agent-budgets-kill-switches"],
    notice: ["Each step is one model call: more steps cost more.", "A step limit turns an endless loop into a clear failure."],
  },
  {
    id: "tool-call",
    name: "Tool calls",
    title: "Read the JSON a model sends when it wants a tool",
    summary: "Pick a user message and see the tool the model asks for, the arguments, and what your code sends back.",
    minutes: 3,
    topic: "Agents",
    lessons: ["tool-calling", "structured-output", "mcp-servers-clients"],
    notice: ["The model never runs the tool: your code does.", "A wrong argument is caught by checking the JSON against a schema."],
  },
  {
    id: "prompt-injection",
    name: "Prompt injection",
    title: "Hide an instruction in an email and see if the assistant obeys",
    summary: "An email assistant reads a message with a hidden command. Switch defences on and watch the outcome change.",
    minutes: 4,
    topic: "Safety and trust",
    lessons: ["prompt-injection", "guardrails", "agent-tool-security"],
    notice: ["Text the model reads can act like an instruction.", "Limiting what tools can do helps more than asking the model to be careful."],
  },
  {
    id: "fairness",
    name: "Fairness check",
    title: "Compare approval rates and spot a warning sign",
    summary: "Two groups of loan applicants. Move the approval rates and see when the four-fifths rule raises a flag.",
    minutes: 3,
    topic: "Safety and trust",
    lessons: ["bias-fairness", "ai-risk-frameworks"],
    notice: ["High accuracy overall can hide a group treated worse.", "A ratio below 0.8 is a reason to look closer, not proof."],
  },
  {
    id: "eval-threshold",
    name: "Eval threshold",
    title: "Slide a threshold and trade precision for recall",
    summary: "Twenty scored answers, one cut-off. See what you catch, what you miss and what you flag by mistake.",
    minutes: 3,
    topic: "Safety and trust",
    lessons: ["evals-test-sets", "choosing-a-metric", "llm-judges"],
    notice: ["A strict threshold flags fewer good answers but misses more bad ones.", "Which mistake is worse decides where the line goes."],
  },
  {
    id: "neuron",
    name: "One neuron",
    title: "Tune one neuron by hand",
    summary: "Two inputs, two weights and a bias. Move the sliders and watch the output and the decision line.",
    minutes: 3,
    topic: "Machine learning",
    lessons: ["neural-networks", "maths-for-ml"],
    notice: ["A weight says how much an input matters.", "The bias moves the line without turning it."],
  },
  {
    id: "gradient-descent",
    name: "Gradient descent",
    title: "Roll a ball downhill with gradient descent",
    summary: "Pick a learning rate and watch training find the lowest point, overshoot it, or crawl.",
    minutes: 3,
    topic: "Machine learning",
    lessons: ["neural-networks", "pytorch-basics", "maths-for-ml"],
    notice: ["Too small a step is slow; too big a step jumps past the bottom.", "Training is this step repeated millions of times."],
  },
  {
    id: "overfitting",
    name: "Overfitting",
    title: "Fit a curve until it memorises the noise",
    summary: "Raise the curve's flexibility and watch training error fall while test error rises.",
    minutes: 3,
    topic: "Machine learning",
    lessons: ["regression-models", "cross-validation-leakage", "statistics-for-ml"],
    notice: ["A perfect score on training data is a warning sign.", "Test data the model never saw is the honest score."],
  },
  {
    id: "big-o",
    name: "Big O",
    title: "Grow the input and watch slow code fall behind",
    summary: "Drag the number of items and compare how many steps O(1), O(log n), O(n) and O(n²) take.",
    minutes: 2,
    topic: "Machine learning",
    lessons: ["big-o-complexity", "arrays-strings-hashing", "sorting-and-searching"],
    notice: ["At 20 items everything looks fast.", "At lakhs of items O(n²) is hopeless; a hash map saves the day."],
  },
  {
    id: "model-memory",
    name: "Model memory",
    title: "Check whether a model fits on your GPU",
    summary: "Choose model size and number format and see the gigabytes for weights and working memory.",
    minutes: 3,
    topic: "Cost and speed",
    lessons: ["lora-and-memory-maths", "gpus-quantization", "vllm-open-weights"],
    notice: ["Billions of weights times bytes per weight gives gigabytes.", "Quantising to 4 bits cuts memory by about four times from 16 bits."],
  },
  {
    id: "token-cost",
    name: "Token cost",
    title: "Work out what an AI feature costs a month",
    summary: "Set requests a day and tokens in and out, type in your model's price, and see the monthly bill in US dollars.",
    minutes: 3,
    topic: "Cost and speed",
    lessons: ["cost-control", "pricing-ai-features", "ai-cost-of-ownership"],
    notice: ["Output tokens usually cost more than input tokens.", "A long system prompt is paid for on every single request."],
  },
  {
    id: "caching",
    name: "Caching",
    title: "Turn on a cache and watch cost and waiting time drop",
    summary: "Move the share of repeat questions and see how many calls a cache saves.",
    minutes: 2,
    topic: "Cost and speed",
    lessons: ["caching-and-speed", "cost-control", "caching-cdns"],
    notice: ["Savings grow with how often people ask the same thing.", "A cached answer can go stale: give it an expiry."],
  },
  {
    id: "latency",
    name: "Streaming",
    title: "Feel the difference streaming makes to waiting",
    summary: "Same answer, same speed. Watch it arrive all at once or word by word, and time the first word.",
    minutes: 2,
    topic: "Cost and speed",
    lessons: ["how-llm-inference-works", "caching-and-speed", "latency-load-testing"],
    notice: ["Streaming does not make the answer finish sooner.", "It makes the first word appear sooner, which is what people feel."],
  },
  {
    id: "batching",
    name: "Batching",
    title: "Serve many users at once with batching",
    summary: "Move the batch size and see throughput rise while each user waits a little longer.",
    minutes: 3,
    topic: "Cost and speed",
    lessons: ["batching-model-tiering", "how-llm-inference-works", "vllm-open-weights"],
    notice: ["Bigger batches serve more people per GPU.", "Each person waits a bit longer for their answer."],
  },
];

export const xplorable = (id: string) => XPLORABLES.find((x) => x.id === id);
export const xplorablesFor = (lessonId: string) => XPLORABLES.filter((x) => x.lessons.includes(lessonId));
