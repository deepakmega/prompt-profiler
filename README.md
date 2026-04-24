# prompt-profiler

> Stop guessing what your prompts cost. See token counts, dollars, and savings—instantly.

![demo](./assets/demo.gif)  
*GIF: Annotate a prompt with live token counts and cost breakdown*

## Why prompt-profiler?

- **Prompt bloat is invisible.** You craft detailed instructions and never ask: how many tokens is this costing me?
- **Hidden costs kill budgets.** Small prompt changes = big price deltas across models. You need to *see* them.
- **No diff tooling for prompts.** Git doesn't count tokens. Compare side-by-side, measure savings, iterate smarter.

## Install

```bash
npm install prompt-profiler
```

Or globally:
```bash
npm install -g prompt-profiler
```

Then use `prompt-profiler` instead of `npx ts-node src/index.ts`.

## Quickstart

### 1. Annotate a prompt (see token count + cost)
```bash
npx ts-node src/index.ts annotate "Summarize the document in detail including all key points and major themes." --model gpt-4o
```

### 2. Compress a prompt (powered by LLM or rule-based)
```bash
npx ts-node src/index.ts compress "Please make sure to summarize the following document in a very detailed and comprehensive manner."
```

### 3. Compare two prompts (token diff + cost savings)
```bash
npx ts-node src/index.ts compare "Summarize the document in detail with all key points." "Briefly summarize the document."
```

### 4. Price matrix across models (GPT-4o, Claude, Gemini, Llama)
```bash
npx ts-node src/index.ts matrix "You are a helpful assistant. Answer the question concisely."
```

### 5. Export analysis as JSON or TXT
```bash
npx ts-node src/index.ts export "Your prompt text" --format json --out report.json
```

## Features

| Command | What it does | Key output |
|---------|------------|-----------|
| **annotate** | Break down a prompt into blocks; show tokens & cost per section | Per-block token count, total USD cost for model |
| **compress** | Suggest a shorter prompt without losing meaning (uses OpenAI API or fallback rules) | Original vs. compressed, tokens saved, $ saved |
| **compare** | A/B test two prompts side-by-side | Token diff, cost diff, semantic similarity (Jaccard) |
| **matrix** | Show cost across multiple models for the same prompt | Price table: GPT-4o, Claude, Gemini, Llama |
| **export** | Save analysis to disk as JSON or plain-text | Structured report or `.txt` prompt file |

## Examples

### Annotate with model option
```bash
npx ts-node src/index.ts annotate "You are an expert at {domain}. Analyze the following:" --model gpt-4-turbo
```
Output: `Tokens: 18 | Cost: $0.00027` (per block)

### Compress without API key (uses rule-based fallback)
```bash
npx ts-node src/index.ts compress "In this document, we will discuss in great detail the following topics in a comprehensive manner..."
```
Output: Original (42 tokens, $0.0006) → Suggested (28 tokens, $0.0004) | **Saved: 14 tokens, $0.0002**

### Compare with token diff
```bash
npx ts-node src/index.ts compare \
  "Please provide a detailed summary of the entire article." \
  "Summarize the article."
```
Output:  
- Prompt A: 12 tokens, $0.00018  
- Prompt B: 4 tokens, $0.00006  
- **Token Difference: 8** (A has 8 more)  
- **Cost Difference: $0.00012** (A costs more)  
- **Semantic Similarity: 0.85**

### Matrix across multiple models
```bash
npx ts-node src/index.ts matrix "Classify this sentiment."
```
Output: Table with cost per model (input & output)

### Export to JSON report
```bash
npx ts-node src/index.ts export "Your prompt" --format json --out analysis.json
```

### Export to optimized TXT
```bash
npx ts-node src/index.ts export "Your long prompt text..." --format txt --out prompt-optimized.txt
```

## Roadmap

- [ ] **Web UI** — Interactive dashboard (Next.js + React deps already bundled)
- [ ] **Streaming token counter** — Real-time updates as you edit
- [ ] **More model pricing** — Include Anthropic, Google AI Studio, local models
- [ ] **VS Code extension** — Inline token counts in your editor
- [ ] **Batch processing** — Compare 50+ prompts at once
- [ ] **Prompt templates library** — Best-practice prompts with cost benchmarks

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'Add my feature'`
4. Push & open a PR

**Testing `compress`:** Set `OPENAI_API_KEY` to run the full test suite. Without it, rule-based fallback is used.

```bash
OPENAI_API_KEY=sk-... npm test
```

## License

MIT &copy; 2025 prompt-profiler contributors  
See [LICENSE](./LICENSE) for details.
