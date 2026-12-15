import type { G9kReview } from "@/lib/g9k-review";

export type GameEntry = {
  id: string;
  label: string;
  html: string;
  description?: string;
  game: string;
  model: string;
  provider?: string;
  sourceModelId?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  generationCostUsd?: number;
  generatedAt?: string;
  /** True when the generated HTML failed to parse/run (set during display prep). */
  broken?: boolean;
  /** Game9K static review score (set during display prep, see lib/g9k-review.ts). */
  review?: G9kReview;
};
