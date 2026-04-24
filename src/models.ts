export type ModelPricing = {
  model: string;
  inputPrice: number;
  outputPrice: number;
};

export const MODEL_PRICES: ModelPricing[] = [
  { model: 'GPT-4o', inputPrice: 0.003, outputPrice: 0.006 },
  { model: 'GPT-4.1', inputPrice: 0.003, outputPrice: 0.006 },
  { model: 'Claude 3.5 Sonnet', inputPrice: 0.003, outputPrice: 0.015 },
  { model: 'Claude 3.7', inputPrice: 0.003, outputPrice: 0.015 },
  { model: 'Gemini 1.5 Pro', inputPrice: 0.001, outputPrice: 0.002 },
  { model: 'Llama 3', inputPrice: 0.0005, outputPrice: 0.0015 },
];

export function calculateCost(inputTokens: number, outputTokens: number, model: string): number {
  const pricing = getModel(model);
  if (!pricing) return 0;
  
  const inputCost = (inputTokens / 1000) * pricing.inputPrice;
  const outputCost = (outputTokens / 1000) * pricing.outputPrice;
  
  return inputCost + outputCost;
}

export function getModel(name: string): ModelPricing | undefined {
  return MODEL_PRICES.find(p => p.model.toLowerCase() === name.toLowerCase());
}
