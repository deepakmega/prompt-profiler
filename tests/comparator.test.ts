import { describe, it, expect } from 'vitest';
import { comparePrompts } from '../src/comparator';

describe('comparator', () => {
  it('identical prompts produce tokenDiff = 0 and jaccardSimilarity = 1', () => {
    const prompt = 'This is a test prompt for comparison';
    const result = comparePrompts(prompt, prompt, 'GPT-4o');

    expect(result.tokenDiff).toBe(0);
    expect(result.jaccardSimilarity).toBe(1);
  });

  it('empty prompt B produces jaccardSimilarity = 0', () => {
    const promptA = 'This is a test prompt';
    const promptB = '';
    const result = comparePrompts(promptA, promptB, 'GPT-4o');

    expect(result.jaccardSimilarity).toBe(0);
  });

  it('jaccardSimilarity is between 0 and 1', () => {
    const promptA = 'The quick brown fox jumps over the lazy dog';
    const promptB = 'A fast red fox leaps over a sleeping dog';
    const result = comparePrompts(promptA, promptB, 'GPT-4o');

    expect(result.jaccardSimilarity).toBeGreaterThanOrEqual(0);
    expect(result.jaccardSimilarity).toBeLessThanOrEqual(1);
  });

  it('tokenDiff is correctly calculated', () => {
    const promptA = 'short';
    const promptB = 'this is a much longer prompt with many more tokens';
    const result = comparePrompts(promptA, promptB, 'GPT-4o');

    const expectedDiff = Math.abs(result.tokensA - result.tokensB);
    expect(result.tokenDiff).toBe(expectedDiff);
  });

  it('throws Error when given unknown model name', () => {
    const promptA = 'test prompt';
    const promptB = 'another test';

    expect(() => {
      comparePrompts(promptA, promptB, 'UnknownModel');
    }).toThrow('Model "UnknownModel" not found');
  });

  it('different prompts produce non-zero token diffs', () => {
    const promptA = 'short';
    const promptB = 'this is a longer prompt';
    const result = comparePrompts(promptA, promptB, 'GPT-4o');

    expect(result.tokenDiff).toBeGreaterThan(0);
  });

  it('returns result with all expected fields', () => {
    const promptA = 'test prompt A';
    const promptB = 'test prompt B';
    const result = comparePrompts(promptA, promptB, 'GPT-4o');

    expect(result).toHaveProperty('promptA');
    expect(result).toHaveProperty('promptB');
    expect(result).toHaveProperty('tokensA');
    expect(result).toHaveProperty('tokensB');
    expect(result).toHaveProperty('tokenDiff');
    expect(result).toHaveProperty('costA');
    expect(result).toHaveProperty('costB');
    expect(result).toHaveProperty('costDiff');
    expect(result).toHaveProperty('jaccardSimilarity');
  });
});
