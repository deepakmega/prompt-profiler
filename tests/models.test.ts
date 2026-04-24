import { describe, it, expect } from 'vitest';
import { getModel, calculateCost, MODEL_PRICES } from '../src/models';

describe('models', () => {
  describe('getModel', () => {
    it('returns a defined model object for "GPT-4o"', () => {
      const result = getModel('GPT-4o');
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
    });

    it('returns a model with expected properties', () => {
      const result = getModel('GPT-4o');
      expect(result).toHaveProperty('model');
      expect(result).toHaveProperty('inputPrice');
      expect(result).toHaveProperty('outputPrice');
      expect(typeof result?.model).toBe('string');
      expect(typeof result?.inputPrice).toBe('number');
      expect(typeof result?.outputPrice).toBe('number');
    });

    it('returns undefined for nonexistent models', () => {
      const result = getModel('nonexistent');
      expect(result).toBeUndefined();
    });

    it('is case-insensitive', () => {
      const result1 = getModel('gpt-4o');
      const result2 = getModel('GPT-4o');
      const result3 = getModel('GPT-4O');
      expect(result1).toBeDefined();
      expect(result1).toEqual(result2);
      expect(result1).toEqual(result3);
    });

    it('returns models from MODEL_PRICES array', () => {
      MODEL_PRICES.forEach(pricing => {
        const result = getModel(pricing.model);
        expect(result).toEqual(pricing);
      });
    });

    it('returns undefined for empty string', () => {
      const result = getModel('');
      expect(result).toBeUndefined();
    });
  });

  describe('calculateCost', () => {
    it('calculates cost for 1000 input tokens with no output tokens for GPT-4o', () => {
      const result = calculateCost(1000, 0, 'GPT-4o');
      expect(result).toBeCloseTo(0.003, 5);
    });

    it('returns 0 for unknown model', () => {
      const result = calculateCost(1000, 0, 'unknown-model');
      expect(result).toBe(0);
    });

    it('returns 0 when input tokens is 0', () => {
      const result = calculateCost(0, 0, 'GPT-4o');
      expect(result).toBe(0);
    });

    it('returns 0 when both input and output tokens are 0', () => {
      const result = calculateCost(0, 0, 'GPT-4o');
      expect(result).toBe(0);
    });

    it('calculates cost with both input and output tokens', () => {
      const inputTokens = 1000;
      const outputTokens = 500;
      const result = calculateCost(inputTokens, outputTokens, 'GPT-4o');
      
      const gpt4o = getModel('GPT-4o');
      const expectedCost = (inputTokens / 1000) * gpt4o!.inputPrice + 
                           (outputTokens / 1000) * gpt4o!.outputPrice;
      
      expect(result).toBeCloseTo(expectedCost, 5);
    });

    it('calculates different costs for different models', () => {
      const inputTokens = 1000;
      const outputTokens = 0;
      
      const gpt4oCost = calculateCost(inputTokens, outputTokens, 'GPT-4o');
      const gemineCost = calculateCost(inputTokens, outputTokens, 'Gemini 1.5 Pro');
      
      expect(gpt4oCost).not.toEqual(gemineCost);
      expect(gpt4oCost).toBeGreaterThan(gemineCost);
    });

    it('is case-insensitive for model names', () => {
      const cost1 = calculateCost(1000, 0, 'gpt-4o');
      const cost2 = calculateCost(1000, 0, 'GPT-4o');
      expect(cost1).toBe(cost2);
    });

    it('returns a number', () => {
      const result = calculateCost(500, 250, 'Claude 3.5 Sonnet');
      expect(typeof result).toBe('number');
    });

    it('handles large token counts', () => {
      const result = calculateCost(1000000, 500000, 'Llama 3');
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    it('returns cost greater than 0 for non-zero tokens', () => {
      const result = calculateCost(100, 50, 'GPT-4o');
      expect(result).toBeGreaterThan(0);
    });

    it('correctly applies pricing formula', () => {
      const inputTokens = 2000;
      const outputTokens = 1000;
      const model = 'Claude 3.5 Sonnet';
      const pricing = getModel(model)!;
      
      const expectedCost = (inputTokens / 1000) * pricing.inputPrice + 
                          (outputTokens / 1000) * pricing.outputPrice;
      const result = calculateCost(inputTokens, outputTokens, model);
      
      expect(result).toBeCloseTo(expectedCost, 10);
    });
  });

  describe('MODEL_PRICES', () => {
    it('contains known models', () => {
      const modelNames = MODEL_PRICES.map(p => p.model);
      expect(modelNames).toContain('GPT-4o');
      expect(modelNames).toContain('Claude 3.5 Sonnet');
      expect(modelNames).toContain('Gemini 1.5 Pro');
    });

    it('has valid pricing for all models', () => {
      MODEL_PRICES.forEach(pricing => {
        expect(pricing.inputPrice).toBeGreaterThan(0);
        expect(pricing.outputPrice).toBeGreaterThan(0);
        expect(typeof pricing.model).toBe('string');
      });
    });
  });
});
