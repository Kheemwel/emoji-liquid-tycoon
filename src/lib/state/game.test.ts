import { describe, it, expect, beforeEach } from "vitest";
import { GameState } from "./game.svelte";
import { BASE_CAPACITY, BASE_VOLUME } from "../config/constants";

describe("GameState", () => {
  let game: GameState;

  beforeEach(() => {
    game = new GameState();
  });

  it("initializes with default values", () => {
    expect(game.money).toBe(0);
    expect(game.liquid).toBe(0);
    expect(game.essence).toBe(0);
    expect(game.maxCapacity).toBe(BASE_CAPACITY);
    expect(game.dropletVolume).toBe(BASE_VOLUME);
  });

  it("tap() adds liquid based on dropletVolume", () => {
    game.tap();
    expect(game.liquid).toBe(BASE_VOLUME);
  });

  it("pump() adds liquid based on dropletVolume", () => {
    game.pump();
    expect(game.liquid).toBe(BASE_VOLUME);
  });

  it("addLiquid() respects maxCapacity", () => {
    game.addLiquid(game.maxCapacity + 50);
    expect(game.liquid).toBe(game.maxCapacity);
  });

  it("sell() converts liquid to money", () => {
    game.addLiquid(10);
    game.sell();
    expect(game.liquid).toBe(0);
    // Base value for liquid index 0 (Water) is 1. Current sell multiplier is 1.
    expect(game.money).toBe(10);
  });

  it("buyUpgrade() spends money and increments upgrade level", () => {
    game.money = 1000;
    const initialLevel = game.upgrades.dropletVolume;

    game.buyUpgrade("dropletVolume");

    expect(game.upgrades.dropletVolume).toBe(initialLevel + 1);
    expect(game.money).toBeLessThan(1000);
    // Droplet volume should increase because it's a derived state based on the upgrade level
    expect(game.dropletVolume).toBeGreaterThan(BASE_VOLUME);
  });

  it("setLiquidType() changes liquid index and resets liquid to 0", () => {
    game.addLiquid(10);
    expect(game.liquid).toBe(10);

    game.setLiquidType(1);

    expect(game.currentLiquidIndex).toBe(1);
    expect(game.liquid).toBe(0);
  });

  it("distill() resets progress and adds essence based on money", () => {
    game.money = 4_000_000; // sqrt(4) = 2 essence
    game.liquid = 50;
    game.upgrades.dropletVolume = 5;

    game.distill();

    expect(game.essence).toBe(2);
    expect(game.money).toBe(0);
    expect(game.liquid).toBe(0);
    expect(game.upgrades.dropletVolume).toBe(0);
  });
});
