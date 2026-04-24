import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { countTokens } from './tokenizer';
import { calculateCost, getModel } from './models';

export type ExportFormat = 'json' | 'txt';

export type ExportOptions = {
  format: ExportFormat;
  outPath: string;
};

export function exportAnalysis(
  promptText: string,
  modelName: string,
  options: ExportOptions
): void {
  const model = getModel(modelName);
  if (!model) {
    throw new Error(`Model "${modelName}" not found`);
  }

  if (options.format !== 'json' && options.format !== 'txt') {
    throw new Error(`Invalid format: "${options.format}". Must be "json" or "txt"`);
  }

  const outDir = path.dirname(options.outPath);
  if (outDir !== '.') {
    mkdirSync(outDir, { recursive: true });
  }

  if (options.format === 'json') {
    const tokens = countTokens(promptText);
    const cost = calculateCost(tokens, 0, modelName);
    const data = {
      prompt: promptText,
      tokens,
      model: modelName,
      cost,
      exportedAt: new Date().toISOString(),
    };
    writeFileSync(options.outPath, JSON.stringify(data, null, 2));
  } else if (options.format === 'txt') {
    writeFileSync(options.outPath, promptText);
  }
}
