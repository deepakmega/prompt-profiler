import { describe, it, expect, afterEach } from 'vitest';
import { exportAnalysis, ExportFormat } from '../src/exporter';
import { readFileSync, unlinkSync } from 'fs';
import path from 'path';
import os from 'os';

describe('exporter', () => {
  const tempFiles: string[] = [];

  afterEach(() => {
    // Clean up temp files created during tests
    tempFiles.forEach(file => {
      try {
        unlinkSync(file);
      } catch {
        // File might have already been deleted
      }
    });
    tempFiles.length = 0;
  });

  it('should export analysis to JSON format with valid structure', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'This is a test prompt for JSON export.';
    const model = 'GPT-4o';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data).toBeDefined();
    expect(typeof data).toBe('object');
  });

  it('should include expected keys in JSON export', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-keys-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt for checking keys.';
    const model = 'Claude 3.5 Sonnet';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data).toHaveProperty('prompt');
    expect(data).toHaveProperty('tokens');
    expect(data).toHaveProperty('model');
    expect(data).toHaveProperty('cost');
    expect(data).toHaveProperty('exportedAt');
  });

  it('should export correct prompt text in JSON', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-prompt-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Exact prompt content to verify.';
    const model = 'GPT-4.1';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data.prompt).toBe(prompt);
  });

  it('should export correct model name in JSON', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-model-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Any test prompt.';
    const model = 'Gemini 1.5 Pro';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data.model).toBe(model);
  });

  it('should calculate and include tokens in JSON export', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-tokens-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt for token counting.';
    const model = 'Llama 3';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data.tokens).toBeDefined();
    expect(typeof data.tokens).toBe('number');
    expect(data.tokens).toBeGreaterThan(0);
  });

  it('should calculate and include cost in JSON export', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-cost-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt for cost calculation.';
    const model = 'GPT-4o';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data.cost).toBeDefined();
    expect(typeof data.cost).toBe('number');
    expect(data.cost).toBeGreaterThanOrEqual(0);
  });

  it('should export analysis to TXT format with raw prompt text', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-${Date.now()}.txt`);
    tempFiles.push(outputPath);

    const prompt = 'This is raw prompt text for TXT export.';
    const model = 'GPT-4o';

    exportAnalysis(prompt, model, {
      format: 'txt',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');

    expect(fileContent).toBe(prompt);
  });

  it('should preserve exact content in TXT export', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-export-exact-${Date.now()}.txt`);
    tempFiles.push(outputPath);

    const prompt = 'Line 1\nLine 2\nLine 3\nSpecial chars: !@#$%';
    const model = 'Claude 3.5 Sonnet';

    exportAnalysis(prompt, model, {
      format: 'txt',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');

    expect(fileContent).toBe(prompt);
  });

  it('should throw error for unknown model name', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-unknown-model-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt.';
    const unknownModel = 'NonExistentModel999';

    expect(() => {
      exportAnalysis(prompt, unknownModel, {
        format: 'json',
        outPath: outputPath,
      });
    }).toThrow(Error);

    expect(() => {
      exportAnalysis(prompt, unknownModel, {
        format: 'json',
        outPath: outputPath,
      });
    }).toThrow(`Model "${unknownModel}" not found`);
  });

  it('should throw error for invalid format string', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-invalid-format-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt.';
    const model = 'GPT-4o';
    const invalidFormat = 'invalid' as ExportFormat;

    expect(() => {
      exportAnalysis(prompt, model, {
        format: invalidFormat,
        outPath: outputPath,
      });
    }).toThrow(Error);

    expect(() => {
      exportAnalysis(prompt, model, {
        format: invalidFormat,
        outPath: outputPath,
      });
    }).toThrow(`Invalid format: "${invalidFormat}". Must be "json" or "txt"`);
  });

  it('should successfully export to os.tmpdir() paths', () => {
    const outputPath = path.join(os.tmpdir(), `test-tmpdir-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt for tmpdir export.';
    const model = 'GPT-4o';

    expect(() => {
      exportAnalysis(prompt, model, {
        format: 'json',
        outPath: outputPath,
      });
    }).not.toThrow();

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data).toBeDefined();
  });

  it('should create nested directories if they do not exist', () => {
    const tempDir = os.tmpdir();
    const nestedPath = path.join(tempDir, `nested-${Date.now()}`, 'deep', 'output.json');
    tempFiles.push(nestedPath);

    const prompt = 'Test prompt for nested directory creation.';
    const model = 'GPT-4o';

    expect(() => {
      exportAnalysis(prompt, model, {
        format: 'json',
        outPath: nestedPath,
      });
    }).not.toThrow();

    const fileContent = readFileSync(nestedPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data).toBeDefined();
  });

  it('should produce readable JSON files', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-readable-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt for readability check.';
    const model = 'Claude 3.5 Sonnet';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');

    expect(() => {
      JSON.parse(fileContent);
    }).not.toThrow();
  });

  it('should produce readable TXT files with expected content', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-readable-txt-${Date.now()}.txt`);
    tempFiles.push(outputPath);

    const prompt = 'Expected content for readability test.';
    const model = 'GPT-4o';

    exportAnalysis(prompt, model, {
      format: 'txt',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');

    expect(fileContent).toBe(prompt);
  });

  it('should handle case-insensitive model names', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-case-insensitive-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt.';
    const modelLowercase = 'gpt-4o';

    expect(() => {
      exportAnalysis(prompt, modelLowercase, {
        format: 'json',
        outPath: outputPath,
      });
    }).not.toThrow();

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data.model).toBe(modelLowercase);
  });

  it('should include ISO timestamp in JSON export', () => {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `test-timestamp-${Date.now()}.json`);
    tempFiles.push(outputPath);

    const prompt = 'Test prompt for timestamp.';
    const model = 'GPT-4o';

    exportAnalysis(prompt, model, {
      format: 'json',
      outPath: outputPath,
    });

    const fileContent = readFileSync(outputPath, 'utf-8');
    const data = JSON.parse(fileContent);

    expect(data.exportedAt).toBeDefined();
    expect(typeof data.exportedAt).toBe('string');

    const parsedDate = new Date(data.exportedAt);
    expect(parsedDate).not.toEqual(new Date('Invalid'));
  });
});
