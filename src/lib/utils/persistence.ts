import { browser } from "$app/environment";
import type { GameState } from "../state/game.svelte";
import {
  SAVE_KEY,
  MAX_OFFLINE_TIME_MS,
  MONEY_PRECISION,
  LIQUID_PRECISION,
} from "../config/constants";

export function saveGame(state: GameState) {
  if (!browser) return;

  state.lastSaved = Date.now();
  const data = state.toJSON();

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save game", e);
  }
}

export function loadGame(state: GameState) {
  if (!browser) return;

  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);

    // Basic mapping with defaults
    state.money = Number(data.money) || 0;
    state.liquid = Number(data.liquid) || 0;
    state.essence = Number(data.essence) || 0;
    state.currentLiquidIndex = Number(data.currentLiquidIndex) || 0;

    if (data.upgrades) {
      // Merge upgrades while ensuring we don't blow up if new ones are added or old ones removed
      state.upgrades = {
        ...state.upgrades,
        ...data.upgrades,
      };
    }

    const lastSaved = data.lastSaved || Date.now();
    const now = Date.now();
    const diffMs = now - lastSaved;

    // Calculate offline progress
    if (diffMs > state.pumpIntervalMs && diffMs < MAX_OFFLINE_TIME_MS) {
      const pumps = Math.floor(diffMs / state.pumpIntervalMs);
      const generatedLiquid = pumps * state.dropletVolume;

      if (state.upgrades.autoSell > 0) {
        // Approximate auto-sell by overflowing capacity
        const totalLiquidToProcess = state.liquid + generatedLiquid;
        const timesSold = Math.floor(totalLiquidToProcess / state.maxCapacity);
        const remainder = totalLiquidToProcess % state.maxCapacity;

        if (timesSold > 0) {
          const valuePerSell =
            state.maxCapacity *
            state.currentLiquid.baseValue *
            state.sellMultiplier *
            state.essenceMultiplier;
          state.money = Number(
            (state.money + timesSold * valuePerSell).toFixed(MONEY_PRECISION),
          );
        }
        state.liquid = Number(remainder.toFixed(LIQUID_PRECISION));
      } else {
        state.liquid = Number(
          Math.min(state.liquid + generatedLiquid, state.maxCapacity).toFixed(
            LIQUID_PRECISION,
          ),
        );
      }
    }
  } catch (e) {
    console.error("Failed to load save", e);
  }
}
