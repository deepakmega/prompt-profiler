import { describe, it, expect } from 'vitest';
import { generatePriceMatrix } from '../src/price-matrix';
import { MODEL_PRICES } from '../src/models';

describe('generatePriceMatrix', () => {
  it('returns an array with all 6 models', () => {
    const result = generatePriceMatrix('This is a test prompt');
    expect(result.modelCosts).toHaveLength(6);
    const resultModels = result.modelCosts.map(m => m.model).sort();
    const expectedModels = MODEL_PRICES.map(p => p.model).sort();
    expect(resultModels).toEqual(expectedModels);
  });

  it('returns results sorted ascending by totalEstimate', () => {
    const result = generatePriceMatrix('This is a test prompt for sorting');
    const totalEstimates = result.modelCosts.map(m => m.totalEstimate);
    
    for (let i = 1; i < totalEstimates.length; i++) {
      expect(totalEstimates[i]).toBeGreaterThanOrEqual(totalEstimates[i - 1]);
    }
  });

  it('tokenCount in result matches input count', () => {
    const promptText = 'Hello world this is a test';
    const result = generatePriceMatrix(promptText);
    
    expect(result.tokenCount).toBeGreaterThan(0);
    expect(result.promptText).toBe(promptText);
  });

  it('result has expected shape and properties', () => {
    const result = generatePriceMatrix('Test prompt');
    
    expect(result).toHaveProperty('promptText');
    expect(result).toHaveProperty('tokenCount');
    expect(result).toHaveProperty('modelCosts');
    expect(result).toHaveProperty('formattedString');
    
    result.modelCosts.forEach(cost => {
      expect(cost).toHaveProperty('model');
      expect(cost).toHaveProperty('inputCost');
      expect(cost).toHaveProperty('outputCost');
      expect(cost).toHaveProperty('totalEstimate');
      
      expect(typeof cost.model).toBe('string');
      expect(typeof cost.inputCost).toBe('number');
      expect(typeof cost.outputCost).toBe('number');
      expect(typeof cost.totalEstimate).toBe('number');
      
      expect(cost.inputCost).toBeGreaterThanOrEqual(0);
      expect(cost.outputCost).toBeGreaterThanOrEqual(0);
      expect(cost.totalEstimate).toBeGreaterThanOrEqual(0);
    });
  });

  it('different inputs produce different outputs', () => {
    const shortPrompt = 'Short';
    const longPrompt = 'This is a much longer prompt that contains significantly more text and should result in different token counts and therefore different cost estimates for all models included in the price matrix comparison.';
    
    const result1 = generatePriceMatrix(shortPrompt);
    const result2 = generatePriceMatrix(longPrompt);
    
    expect(result1.tokenCount).not.toBe(result2.tokenCount);
    expect(result1.modelCosts[0].totalEstimate).not.toBe(result2.modelCosts[0].totalEstimate);
  });

  it('formattedString contains expected content', () => {
    const result = generatePriceMatrix('Test prompt');
    
    expect(result.formattedString).toContain('Model');
    expect(result.formattedString).toContain('Tokens');
    expect(result.formattedString).toContain('Input Cost');
    expect(result.formattedString).toContain('Output Cost');
    expect(result.formattedString).toContain('Total');
    
    MODEL_PRICES.forEach(pricing => {
      expect(result.formattedString).toContain(pricing.model);
    });
  });

  it('cost calculation is consistent', () => {
    const prompt = 'Consistent test';
    const result = generatePriceMatrix(prompt);
    
    result.modelCosts.forEach(cost => {
      const expectedTotal = cost.inputCost + cost.outputCost;
      expect(cost.totalEstimate).toBeCloseTo(expectedTotal, 10);
    });
  });

  it('handles empty string', () => {
    const result = generatePriceMatrix('');
    
    expect(result.tokenCount).toBe(0);
    expect(result.modelCosts).toHaveLength(6);
    result.modelCosts.forEach(cost => {
      expect(cost.inputCost).toBe(0);
      expect(cost.outputCost).toBe(0);
      expect(cost.totalEstimate).toBe(0);
    });
  });

  it('handles very long prompts', () => {
    const longPrompt = 'word '.repeat(10000);
    const result = generatePriceMatrix(longPrompt);
    
    expect(result.tokenCount).toBeGreaterThan(0);
    expect(result.modelCosts).toHaveLength(6);
    result.modelCosts.forEach(cost => {
      expect(cost.totalEstimate).toBeGreaterThan(0);
      expect(isNaN(cost.totalEstimate)).toBe(false);
    });
  });

  it('totalEstimate is greater than or equal to both inputCost and outputCost', () => {
    const result = generatePriceMatrix('Cost comparison test');
    
    result.modelCosts.forEach(cost => {
      expect(cost.totalEstimate).toBeGreaterThanOrEqual(cost.inputCost);
      expect(cost.totalEstimate).toBeGreaterThanOrEqual(cost.outputCost);
    });
  });
});
