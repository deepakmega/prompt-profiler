import { countTokens } from './tokenizer';
import { MODEL_PRICES } from './models';
import chalk from 'chalk';

export type PriceMatrixResult = {
  promptText: string;
  tokenCount: number;
  modelCosts: Array<{
    model: string;
    inputCost: number;
    outputCost: number;
    totalEstimate: number;
  }>;
  formattedString: string;
};

export function generatePriceMatrix(promptText: string): PriceMatrixResult {
  const tokenCount = countTokens(promptText);

  const modelCosts = MODEL_PRICES.map(pricing => {
    const inputCost = (tokenCount / 1000) * pricing.inputPrice;
    const outputCost = ((tokenCount * 0.5) / 1000) * pricing.outputPrice;
    const totalEstimate = inputCost + outputCost;

    return {
      model: pricing.model,
      inputCost,
      outputCost,
      totalEstimate,
    };
  }).sort((a, b) => a.totalEstimate - b.totalEstimate);

  const header = chalk.cyan(
    'Model'.padEnd(20) +
    'Tokens'.padEnd(10) +
    'Input Cost'.padEnd(15) +
    'Output Cost (est.)'.padEnd(20) +
    'Total'
  );

  const rows = modelCosts.map(item =>
    item.model.padEnd(20) +
    tokenCount.toString().padEnd(10) +
    chalk.yellow((`$${item.inputCost.toFixed(6)}`).padEnd(15)) +
    chalk.yellow((`$${item.outputCost.toFixed(6)}`).padEnd(20)) +
    chalk.green(`$${item.totalEstimate.toFixed(6)}`)
  );

  const formattedString = [header, ...rows].join('\n');

  return {
    promptText,
    tokenCount,
    modelCosts,
    formattedString,
  };
}
