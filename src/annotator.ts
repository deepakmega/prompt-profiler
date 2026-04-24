import chalk from 'chalk';
import { tokenizeBlocks } from './tokenizer';
import { getModel } from './models';

export function annotatePrompt(promptText: string, modelName: string): string {
  const model = getModel(modelName);
  if (!model) {
    throw new Error(`Model '${modelName}' not found`);
  }

  const blocks = tokenizeBlocks(promptText, modelName);

  let output = '';

  // Header row
  output += chalk.cyan('Block #') + '\t' + 
            chalk.cyan('Tokens') + '\t' + 
            chalk.cyan('Cost') + '\t' + 
            chalk.cyan('Text') + '\n';
  output += chalk.cyan('─'.repeat(80)) + '\n';

  // Data rows
  blocks.forEach((block, index) => {
    const blockNum = (index + 1).toString();
    const tokens = chalk.yellow(block.tokens.toString());
    const cost = chalk.green('$' + block.cost.toFixed(6));
    const text = block.text.substring(0, 40) + (block.text.length > 40 ? '...' : '');
    
    output += blockNum + '\t' + tokens + '\t' + cost + '\t' + chalk.reset(text) + '\n';
  });

  // Summary row
  output += chalk.cyan('─'.repeat(80)) + '\n';
  const totalTokens = blocks.reduce((sum, b) => sum + b.tokens, 0);
  const totalCost = blocks.reduce((sum, b) => sum + b.cost, 0);
  const avgCostPerBlock = blocks.length > 0 ? totalCost / blocks.length : 0;

  output += chalk.cyan('TOTAL') + '\t' + 
            chalk.yellow(totalTokens.toString()) + '\t' + 
            chalk.green('$' + totalCost.toFixed(6)) + '\t' +
            chalk.cyan('Avg: $' + avgCostPerBlock.toFixed(6)) + '\n';

  return output;
}
