import type { Experiment } from '../models/Experiment.ts';
import type { ExperimentVariant } from '../models/ExperimentVariant.ts';

const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;

function fnv1a(input: string): number {
  return new TextEncoder()
    .encode(input)
    .reduce(
      (hash, byte) => Math.imul(hash ^ byte, FNV_PRIME) >>> 0,
      FNV_OFFSET,
    );
}

function fmix32(hash: number): number {
  const first = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  const second = Math.imul(first ^ (first >>> 13), 0xc2b2ae35);

  return (second ^ (second >>> 16)) >>> 0;
}

type ToExperimentVariantParams = {
  experiment: Experiment;
  userId: string | number;
};

export function toExperimentVariant({
  experiment,
  userId,
}: ToExperimentVariantParams): ExperimentVariant {
  const isTest = fmix32(fnv1a(`${experiment}:${userId}`)) >>> 31 === 1;

  return isTest ? 'test' : 'control';
}
