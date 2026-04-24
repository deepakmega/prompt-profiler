import { encode } from 'gpt-tokenizer';
import { calculateCost } from './models';

export type TokenBlock = {
  text: string;
  tokens: number;
  cost: number;
};

export function countTokens(text: string): number {
  return encode(text).length;
}

export function tokenizeBlocks(text: string, model: string): TokenBlock[] {
  const sentences = text.split(/[.!?]+\s+/g).filter(s => s.trim().length > 0);
  
  return sentences.map(sentence => {
    const tokens = countTokens(sentence);
    const cost = calculateCost(tokens, 0, model);
    return { text: sentence, tokens, cost };
  });
}

export function formatTokenCount(count: number): string {
  return count.toLocaleString();
}
