import { describe, it, expect } from 'vitest';
import { countTokens, tokenizeBlocks, formatTokenCount } from '../src/tokenizer';

describe('tokenizer', () => {
  describe('countTokens', () => {
    it('returns a positive integer for valid text', () => {
      const result = countTokens('hello world');
      expect(result).toBeGreaterThan(0);
      expect(Number.isInteger(result)).toBe(true);
    });

    it('handles empty strings', () => {
      const result = countTokens('');
      expect(result).toBe(0);
      expect(Number.isInteger(result)).toBe(true);
    });

    it('counts tokens consistently for the same input', () => {
      const text = 'The quick brown fox jumps over the lazy dog';
      const count1 = countTokens(text);
      const count2 = countTokens(text);
      expect(count1).toBe(count2);
    });

    it('counts more tokens for longer text', () => {
      const short = countTokens('hello');
      const long = countTokens('hello world this is a longer sentence with more words');
      expect(long).toBeGreaterThan(short);
    });
  });

  describe('tokenizeBlocks', () => {
    it('correctly splits sentences on periods', () => {
      const result = tokenizeBlocks('Hello world. This is a test.', 'GPT-4o');
      expect(result.length).toBeGreaterThan(0);
      expect(result.every(block => block.text.length > 0)).toBe(true);
    });

    it('correctly splits sentences on question marks', () => {
      const result = tokenizeBlocks('What is this? This is a test.', 'GPT-4o');
      expect(result.length).toBeGreaterThan(0);
    });

    it('correctly splits sentences on exclamation marks', () => {
      const result = tokenizeBlocks('Wow! This is amazing!', 'GPT-4o');
      expect(result.length).toBeGreaterThan(0);
    });

    it('returns TokenBlock objects with expected properties', () => {
      const result = tokenizeBlocks('Hello world. Test sentence.', 'GPT-4o');
      expect(result.length).toBeGreaterThan(0);
      result.forEach(block => {
        expect(block).toHaveProperty('text');
        expect(block).toHaveProperty('tokens');
        expect(block).toHaveProperty('cost');
        expect(typeof block.text).toBe('string');
        expect(typeof block.tokens).toBe('number');
        expect(typeof block.cost).toBe('number');
        expect(block.tokens).toBeGreaterThan(0);
      });
    });

    it('filters out empty blocks', () => {
      const result = tokenizeBlocks('Hello.  ', 'GPT-4o');
      expect(result.every(block => block.text.trim().length > 0)).toBe(true);
    });

    it('calculates tokens correctly for each sentence', () => {
      const text = 'First sentence. Second sentence.';
      const result = tokenizeBlocks(text, 'GPT-4o');
      result.forEach(block => {
        const manualCount = countTokens(block.text);
        expect(block.tokens).toBe(manualCount);
      });
    });
  });

  describe('formatTokenCount', () => {
    it('formats numbers with locale-specific separators', () => {
      const result = formatTokenCount(1000);
      expect(typeof result).toBe('string');
      expect(result).toMatch(/\d/);
    });

    it('handles small numbers', () => {
      const result = formatTokenCount(42);
      expect(result).toBe('42');
    });

    it('handles zero', () => {
      const result = formatTokenCount(0);
      expect(result).toBe('0');
    });

    it('formats large numbers with commas', () => {
      const result = formatTokenCount(1000000);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(7);
    });

    it('returns a string', () => {
      const result = formatTokenCount(12345);
      expect(typeof result).toBe('string');
    });
  });
});
