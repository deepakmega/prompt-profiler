import { describe, it, expect } from 'vitest';
import { annotatePrompt } from '../src/annotator';

describe('annotatePrompt', () => {
  it('returns a string', () => {
    const result = annotatePrompt('Test prompt', 'GPT-4o');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('output contains TOTAL indicator', () => {
    const result = annotatePrompt('First sentence. Second sentence. Third sentence.', 'GPT-4o');
    expect(result).toContain('TOTAL');
  });

  it('output contains cost information', () => {
    const result = annotatePrompt('Test prompt with cost', 'Claude 3.5 Sonnet');
    expect(result).toMatch(/\$/);
  });

  it('output contains token count header', () => {
    const result = annotatePrompt('Sample text for annotation', 'GPT-4o');
    expect(result).toContain('Tokens');
  });

  it('throws error with unknown model name', () => {
    expect(() => {
      annotatePrompt('Test prompt', 'NonExistentModel');
    }).toThrow(Error);
    
    expect(() => {
      annotatePrompt('Test prompt', 'NonExistentModel');
    }).toThrow(/not found/);
  });

  it('works with all valid model names', () => {
    const validModels = [
      'GPT-4o',
      'GPT-4.1',
      'Claude 3.5 Sonnet',
      'Claude 3.7',
      'Gemini 1.5 Pro',
      'Llama 3'
    ];
    
    const testPrompt = 'Test prompt for models';
    
    validModels.forEach(model => {
      const result = annotatePrompt(testPrompt, model);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  it('works with case-insensitive model names', () => {
    const prompt = 'Case test';
    const result1 = annotatePrompt(prompt, 'GPT-4o');
    const result2 = annotatePrompt(prompt, 'gpt-4o');
    const result3 = annotatePrompt(prompt, 'GPT-4O');
    
    expect(result1).toBeDefined();
    expect(result2).toBeDefined();
    expect(result3).toBeDefined();
  });

  it('works with short prompts', () => {
    const result = annotatePrompt('Hi', 'GPT-4o');
    expect(result).toContain('TOTAL');
    expect(result).toMatch(/\$/);
  });

  it('works with long prompts', () => {
    const longPrompt = 'This is a test. ' + 'Word '.repeat(1000);
    const result = annotatePrompt(longPrompt, 'Claude 3.5 Sonnet');
    
    expect(result).toContain('TOTAL');
    expect(result).toMatch(/\$/);
  });

  it('works with prompts containing special characters', () => {
    const specialPrompt = 'Test with @#$%^&*() symbols! Question? Exclamation!';
    const result = annotatePrompt(specialPrompt, 'GPT-4o');
    
    expect(result).toContain('TOTAL');
    expect(result).toMatch(/\$/);
  });

  it('output contains block numbers', () => {
    const multiSentencePrompt = 'First sentence. Second sentence. Third sentence.';
    const result = annotatePrompt(multiSentencePrompt, 'GPT-4o');
    
    expect(result).toContain('Block #');
  });

  it('output contains cost column', () => {
    const result = annotatePrompt('Test for cost column. Another sentence.', 'Gemini 1.5 Pro');
    expect(result).toContain('Cost');
  });

  it('output contains text column', () => {
    const result = annotatePrompt('Test for text column display', 'Llama 3');
    expect(result).toContain('Text');
  });

  it('works with multiline prompts', () => {
    const multilinePrompt = `First line with content.
    Second line with more content.
    Third line with additional text.`;
    
    const result = annotatePrompt(multilinePrompt, 'GPT-4o');
    expect(result).toContain('TOTAL');
    expect(result).toMatch(/\$/);
  });

  it('handles prompts with multiple sentence delimiters', () => {
    const prompt = 'Question? Exclamation! Period. All work.';
    const result = annotatePrompt(prompt, 'Claude 3.5 Sonnet');
    
    expect(result).toContain('TOTAL');
  });

  it('output has consistent formatting with headers and separators', () => {
    const result = annotatePrompt('Test prompt. Another test.', 'GPT-4o');
    
    expect(result).toContain('Block #');
    expect(result).toContain('Tokens');
    expect(result).toContain('Cost');
    expect(result).toContain('Text');
    expect(result).toContain('Avg:');
  });

  it('total tokens and total cost are calculated and displayed', () => {
    const result = annotatePrompt('Test one. Test two. Test three.', 'GPT-4o');
    
    expect(result).toContain('TOTAL');
    expect(result).toMatch(/TOTAL\s+\d+/);
  });

  it('throws error for empty string model name', () => {
    expect(() => {
      annotatePrompt('Test prompt', '');
    }).toThrow();
  });

  it('works correctly with minimal sentence prompt', () => {
    const result = annotatePrompt('Test', 'GPT-4o');
    expect(result).toContain('TOTAL');
    expect(result).toMatch(/\$/);
  });
});
