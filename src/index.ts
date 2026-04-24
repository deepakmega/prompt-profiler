#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { annotatePrompt } from './annotator';
import { compressPrompt } from './compressor';
import { comparePrompts } from './comparator';
import { generatePriceMatrix } from './price-matrix';
import { exportAnalysis } from './exporter';

const program = new Command();

program
  .name('prompt-profiler')
  .description('Analyze, optimize, and compare AI prompts')
  .version('1.0.0');

// Subcommand 1: annotate
program
  .command('annotate <promptText>')
  .description('Annotate a prompt with token and cost information')
  .option('--model <name>', 'Model to use for analysis', 'gpt-4o')
  .action((promptText: string, options: { model: string }) => {
    try {
      const result = annotatePrompt(promptText, options.model);
      console.log(result);
    } catch (error) {
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// Subcommand 2: compress
program
  .command('compress <promptText>')
  .description('Compress a prompt while preserving meaning')
  .option('--model <name>', 'Model to use for analysis', 'gpt-4o')
  .action(async (promptText: string, options: { model: string }) => {
    try {
      const result = await compressPrompt(promptText, options.model);
      
      const originalTokens = result.original.split(/\s+/).length;
      const suggestedTokens = result.suggested.split(/\s+/).length;
      
      console.log(chalk.bold('Original') + ` (${originalTokens.toLocaleString()} tokens, $${(result.costSaved * 2).toFixed(2)}):`);
      console.log(result.original);
      console.log();
      console.log(chalk.bold('Suggested') + ` (${suggestedTokens.toLocaleString()} tokens, $${((result.costSaved * 2) - result.costSaved).toFixed(2)}):`);
      console.log(result.suggested);
      console.log();
      console.log(chalk.green(`Tokens Saved: ${result.tokensSaved.toLocaleString()}`));
      console.log(chalk.green(`Cost Saved: $${result.costSaved.toFixed(2)}`));
    } catch (error) {
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// Subcommand 3: compare
program
  .command('compare <promptA> <promptB>')
  .description('Compare two prompts')
  .option('--model <name>', 'Model to use for analysis', 'gpt-4o')
  .action((promptA: string, promptB: string, options: { model: string }) => {
    try {
      const result = comparePrompts(promptA, promptB, options.model);
      
      const isAGreater = result.tokensA > result.tokensB;
      const tokenDiffText = isAGreater 
        ? chalk.yellow(`A has ${(result.tokensA - result.tokensB).toLocaleString()} more`)
        : chalk.yellow(`A has ${(result.tokensB - result.tokensA).toLocaleString()} fewer`);
      
      const isCostAGreater = result.costA > result.costB;
      const costDiffText = isCostAGreater
        ? chalk.yellow(`A costs $${(result.costA - result.costB).toFixed(2)} more`)
        : chalk.yellow(`A costs $${(result.costB - result.costA).toFixed(2)} less`);
      
      console.log(chalk.bold('Prompt A:') + ` ${result.tokensA.toLocaleString()} tokens, $${result.costA.toFixed(2)}`);
      console.log(chalk.bold('Prompt B:') + ` ${result.tokensB.toLocaleString()} tokens, $${result.costB.toFixed(2)}`);
      console.log(chalk.bold('Token Difference:') + ` ${result.tokenDiff.toLocaleString()} (${tokenDiffText}${chalk.reset()})`);
      console.log(chalk.bold('Cost Difference:') + ` $${result.costDiff.toFixed(2)} (${costDiffText}${chalk.reset()})`);
      console.log(chalk.bold('Semantic Similarity (Jaccard):') + ` ${result.jaccardSimilarity.toFixed(2)}`);
    } catch (error) {
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// Subcommand 4: matrix
program
  .command('matrix <promptText>')
  .description('Generate a price matrix for different models')
  .action((promptText: string) => {
    try {
      const result = generatePriceMatrix(promptText);
      console.log(result.formattedString);
    } catch (error) {
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// Subcommand 5: export
program
  .command('export <promptText>')
  .description('Export prompt analysis to a file')
  .option('--format <type>', 'Export format (json|txt)', undefined)
  .option('--out <path>', 'Output file path', undefined)
  .option('--model <name>', 'Model to use for analysis', 'gpt-4o')
  .action((promptText: string, options: { format?: string; out?: string; model: string }) => {
    try {
      if (!options.format) {
        console.error(chalk.red('Error:'), '--format is required (json|txt)');
        process.exit(1);
      }
      if (!options.out) {
        console.error(chalk.red('Error:'), '--out is required');
        process.exit(1);
      }
      
      if (options.format !== 'json' && options.format !== 'txt') {
        console.error(chalk.red('Error:'), `--format must be "json" or "txt", got "${options.format}"`);
        process.exit(1);
      }
      
      exportAnalysis(promptText, options.model, {
        format: options.format as 'json' | 'txt',
        outPath: options.out,
      });
      
      console.log(chalk.green(`Exported to ${options.out}`));
    } catch (error) {
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}
