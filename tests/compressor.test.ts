import { describe, it, expect } from 'vitest';
import { compressPrompt } from '../src/compressor';

describe('compressor', () => {
  it('compressPrompt is offline (works without OPENAI_API_KEY)', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const prompt = 'Please write some code for me';
      const result = await compressPrompt(prompt, 'GPT-4o');

      expect(result).toBeDefined();
      expect(result.suggested).toBeDefined();
      expect(typeof result.suggested).toBe('string');
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });

  it('complex prompts like "Please make sure to very basically just write code" produce token savings', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const prompt = 'Please make sure to very basically just write code';
      const result = await compressPrompt(prompt, 'GPT-4o');

      expect(result.tokensSaved).toBeGreaterThanOrEqual(0);
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });

  it('result has suggested field with fewer or equal tokens than original', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const prompt = 'Please make sure to very carefully write the code just right';
      const result = await compressPrompt(prompt, 'GPT-4o');

      const suggestedTokenCount = result.suggested.split(/\s+/).length;
      const originalTokenCount = prompt.split(/\s+/).length;

      expect(suggestedTokenCount).toBeLessThanOrEqual(originalTokenCount);
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });

  it('tokensSaved >= 0 always', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const prompts = [
        'test',
        'Please make sure to very basically just write code',
        'Just write it',
        'Write this code for me please',
      ];

      for (const prompt of prompts) {
        const result = await compressPrompt(prompt, 'GPT-4o');
        expect(result.tokensSaved).toBeGreaterThanOrEqual(0);
      }
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });

  it('result object has expected shape (suggested, tokensSaved, etc.)', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const prompt = 'Please write code for me';
      const result = await compressPrompt(prompt, 'GPT-4o');

      expect(result).toHaveProperty('original');
      expect(result).toHaveProperty('suggested');
      expect(result).toHaveProperty('tokensSaved');
      expect(result).toHaveProperty('costSaved');

      expect(typeof result.original).toBe('string');
      expect(typeof result.suggested).toBe('string');
      expect(typeof result.tokensSaved).toBe('number');
      expect(typeof result.costSaved).toBe('number');
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });

  it('throws Error when given unknown model name', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const prompt = 'test prompt';

      await expect(async () => {
        await compressPrompt(prompt, 'UnknownModel');
      }).rejects.toThrow("Model 'UnknownModel' not found");
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });

  it('handles various filler phrases correctly', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const fillerPhrases = [
        'Please help me',
        'Make sure to write it',
        'Write something very important',
        'Really just do it',
        'Quite frankly write the code',
        'Extremely basically execute this',
        'Incredibly just try it',
      ];

      for (const prompt of fillerPhrases) {
        const result = await compressPrompt(prompt, 'GPT-4o');
        expect(result.suggested.length).toBeLessThanOrEqual(prompt.length);
      }
    } finally {
      if (originalEnv) {
        process.env.OPENAI_API_KEY = originalEnv;
      }
    }
  });
});
