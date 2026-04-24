import { countTokens } from './tokenizer';
import { calculateCost, getModel } from './models';

export type ComparerResult = {
  promptA: string;
  promptB: string;
  tokensA: number;
  tokensB: number;
  tokenDiff: number;
  costA: number;
  costB: number;
  costDiff: number;
  jaccardSimilarity: number;
};

function computeJaccardSimilarity(textA: string, textB: string): number {
  const wordSetA = new Set(
    textA
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 0)
  );

  const wordSetB = new Set(
    textB
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 0)
  );

  const intersection = new Set([...wordSetA].filter(w => wordSetB.has(w)));
  const union = new Set([...wordSetA, ...wordSetB]);

  return union.size === 0 ? 0 : intersection.size / union.size;
}

export function comparePrompts(
  promptA: string,
  promptB: string,
  modelName: string
): ComparerResult {
  const model = getModel(modelName);
  if (!model) {
    throw new Error(`Model "${modelName}" not found`);
  }

  const tokensA = countTokens(promptA);
  const tokensB = countTokens(promptB);
  const tokenDiff = Math.abs(tokensA - tokensB);

  const costA = calculateCost(tokensA, 0, modelName);
  const costB = calculateCost(tokensB, 0, modelName);
  const costDiff = Math.abs(costA - costB);

  const jaccardSimilarity = computeJaccardSimilarity(promptA, promptB);

  return {
    promptA,
    promptB,
    tokensA,
    tokensB,
    tokenDiff,
    costA,
    costB,
    costDiff,
    jaccardSimilarity,
  };
}
