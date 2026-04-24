# prompt-profiler

A TypeScript CLI tool for analyzing, optimizing, and comparing AI prompts with real token counts and cost estimation across models.

## Features

- **annotate**: Side-by-side annotated prompt viewer with per-block token count and USD cost
- **compress**: Compression suggestions powered by LLM (OpenAI API) with rule-based fallback
- **compare**: A/B compare two prompts with token diff, cost diff, and semantic similarity
- **matrix**: Model price matrix for instant cost comparison across GPT-4o, Claude, Gemini, Llama
- **export**: Export as JSON report or optimized `.txt` prompt

## Installation

```bash
npm install
```

## Usage

### Feature 1 – Annotate (with gpt-4o model)
```bash
npx ts-node src/index.ts annotate "Summarize the document in detail including all key points and major themes." --model gpt-4o
```

### Feature 2 – Compress (with or without OPENAI_API_KEY)
```bash
npx ts-node src/index.ts compress "Please make sure to summarize the following document in a very detailed and comprehensive manner."
```

### Feature 3 – Compare
```bash
npx ts-node src/index.ts compare \
  "Summarize the document in detail with all key points." \
  "Briefly summarize the document."
```

### Feature 4 – Matrix
```bash
npx ts-node src/index.ts matrix "You are a helpful assistant. Answer the question concisely."
```

### Feature 5 – Export
```bash
npx ts-node src/index.ts export "Your prompt text" --format json --out report.json
```

## API / Library

### Tokenizer Module

```typescript
// Count total tokens in text
tokenizer.countTokens(text: string): number

// Tokenize text into blocks with metadata
tokenizer.tokenizeBlocks(text: string, model?: string): Block[]
```

### Models Module

```typescript
// Calculate cost for a given model
models.calculateCost(inputTokens: number, outputTokens: number, model: string): number

// Get model configuration
models.getModel(name: string): Model
```

## Environment Variables

- **OPENAI_API_KEY** (optional): API key for OpenAI compression feature. If not provided, rule-based compression fallback is used.

## Dependencies

- **gpt-tokenizer**: Token counting for OpenAI models
- **commander**: CLI command framework
- **chalk**: Terminal string styling
- **axios**: HTTP client for API requests
