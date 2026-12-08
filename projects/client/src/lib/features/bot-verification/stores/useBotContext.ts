import { defineContext } from '$lib/utils/context/defineContext.ts';

const botContext = defineContext<boolean>();

export function setBotContext(isLegitimateBot: boolean) {
  botContext.set(isLegitimateBot);
}

export function useBotContext(): boolean {
  try {
    return botContext.find() ?? false;
  } catch {
    return false;
  }
}
