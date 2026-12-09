import { z } from 'zod';

const prosAndConsSchema = z.object({
  pros: z.array(z.string()),
  cons: z.array(z.string()),
});

const SentimentOverallSchema = z.enum(['positive', 'negative', 'mixed']);

export const SentimentAnalysisSchema = z.object({
  overall: SentimentOverallSchema.nullish(),
  score: z.number().nullish(),
  analysis: z.string(),
  highlight: z.string(),
  aspect: prosAndConsSchema,
});

export type SentimentAnalysis = z.infer<typeof SentimentAnalysisSchema>;
