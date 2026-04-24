import axios from 'axios';
import { countTokens } from './tokenizer';
import { calculateCost, getModel } from './models';

export type CompressorResult = {
  original: string;
  suggested: string;
  tokensSaved: number;
  costSaved: number;
};

const FILLER_PHRASES = [
  /\bPlease\b/gi,
  /\bMake sure to\b/gi,
  /\bvery\b/gi,
  /\breally\b/gi,
  /\bjust\b/gi,
  /\quite\b/gi,
  /\bextremely\b/gi,
  /\bincredibly\b/gi,
  /\bbasically\b/gi,
];

function ruleBasedCompress(text: string): string {
  let compressed = text;
  FILLER_PHRASES.forEach(phrase => {
    compressed = compressed.replace(phrase, '').replace(/\s+/g, ' ');
  });
  return compressed.trim();
}

export async function compressPrompt(
  promptText: string,
  modelName: string
): Promise<CompressorResult> {
  const model = getModel(modelName);
  if (!model) {
    throw new Error(`Model '${modelName}' not found`);
  }

  let suggestedText = promptText;
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You are an expert at rewriting prompts to be more concise while preserving meaning. Remove filler words, passive voice, and redundancy. Return ONLY the compressed prompt, no explanation.',
            },
            {
              role: 'user',
              content: promptText,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
        }
      );

      suggestedText = response.data.choices[0].message.content.trim();
    } catch {
      suggestedText = ruleBasedCompress(promptText);
    }
  } else {
    suggestedText = ruleBasedCompress(promptText);
  }

  const originalTokens = countTokens(promptText);
  const suggestedTokens = countTokens(suggestedText);
  const tokensSaved = originalTokens - suggestedTokens;
  const costSaved = calculateCost(tokensSaved, 0, modelName);

  return {
    original: promptText,
    suggested: suggestedText,
    tokensSaved,
    costSaved,
  };
}
