import {
  LIQUID_TYPES,
  UPGRADE_DEFINITIONS,
  BASE_CAPACITY,
  BASE_VOLUME,
  BASE_PUMP_INTERVAL,
  COST_MULTIPLIER,
  DISTILL_THRESHOLD,
  CAPACITY_SCALING,
  VOLUME_SCALING,
  PUMP_SPEED_SCALING,
  PRICE_SCALING,
  MIN_PUMP_INTERVAL,
  ESSENCE_GAIN_FACTOR,
  MONEY_PRECISION,
  LIQUID_PRECISION,
  UNLOCK_MULT_BASE,
  OFF_SAVE_VERSION,
} from "../config/constants";

export type UpgradeIds = keyof typeof UPGRADE_DEFINITIONS;

export class GameState {
  money = $state(0);
  liquid = $state(0);
  essence = $state(0);
  lastSaved = $state(Date.now());

  upgrades = $state({
    dropletVolume: 0,
    tankCapacity: 0,
    pumpSpeed: 0,
    priceMultiplier: 0,
    autoSell: 0,
  });

  currentLiquidIndex = $state(0);

  // Derived state
  currentLiquid = $derived(
    LIQUID_TYPES[this.currentLiquidIndex] || LIQUID_TYPES[0],
  );
  maxCapacity = $derived(
    BASE_CAPACITY * Math.pow(CAPACITY_SCALING, this.upgrades.tankCapacity),
  );
  dropletVolume = $derived(
    BASE_VOLUME * Math.pow(VOLUME_SCALING, this.upgrades.dropletVolume),
  );
  pumpIntervalMs = $derived(
    Math.max(
      MIN_PUMP_INTERVAL,
      BASE_PUMP_INTERVAL *
        Math.pow(PUMP_SPEED_SCALING, this.upgrades.pumpSpeed),
    ),
  );
  sellMultiplier = $derived(
    Math.pow(PRICE_SCALING, this.upgrades.priceMultiplier),
  );
  essenceMultiplier = $derived(1 + this.essence * ESSENCE_GAIN_FACTOR); // each essence gives 10% global mult

  constructor() {}

  tap() {
    this.addLiquid(this.dropletVolume);
  }

  pump() {
    this.addLiquid(this.dropletVolume);
  }

  addLiquid(amount: number) {
    if (this.liquid < this.maxCapacity) {
      // Use precision-safe addition for idle logic
      this.liquid = Number((this.liquid + amount).toFixed(LIQUID_PRECISION));
      if (this.liquid > this.maxCapacity) {
        this.liquid = this.maxCapacity;
      }
    }

    if (this.liquid >= this.maxCapacity && this.upgrades.autoSell > 0) {
      this.sell();
    }
  }

  sell() {
    if (this.liquid > 0) {
      const earned =
        this.liquid *
        this.currentLiquid.baseValue *
        this.sellMultiplier *
        this.essenceMultiplier;

      // Round to fixed decimal places for money to avoid IEEE 754 precision issues in display
      this.money = Number((this.money + earned).toFixed(MONEY_PRECISION));
      this.liquid = 0;
    }
  }

  getCost(upgradeId: UpgradeIds) {
    const def = UPGRADE_DEFINITIONS[upgradeId];
    const baseCost = def.baseCost;
    const level = this.upgrades[upgradeId] as number;
    return Math.floor(baseCost * Math.pow(COST_MULTIPLIER, level));
  }

  buyUpgrade(upgradeId: UpgradeIds) {
    const cost = this.getCost(upgradeId);
    const def = UPGRADE_DEFINITIONS[upgradeId];
    const maxLvl = "maxLevel" in def ? (def as any).maxLevel : Infinity;
    const currentLevel = this.upgrades[upgradeId] as number;

    if (this.money >= cost && currentLevel < maxLvl) {
      this.money = Number((this.money - cost).toFixed(MONEY_PRECISION));
      this.upgrades[upgradeId]++;
      return true;
    }
    return false;
  }

  distill() {
    if (this.money < DISTILL_THRESHOLD) return;

    // Calculate essence based on money
    const newEssence = Math.floor(Math.sqrt(this.money / DISTILL_THRESHOLD));
    if (newEssence > 0) {
      this.essence += newEssence;
      this.money = 0;
      this.liquid = 0;
      this.upgrades = {
        dropletVolume: 0,
        tankCapacity: 0,
        pumpSpeed: 0,
        priceMultiplier: 0,
        autoSell: 0,
      };
      this.currentLiquidIndex = 0;
    }
  }

  setLiquidType(index: number) {
    if (index >= 0 && index < LIQUID_TYPES.length) {
      // Check if unlocked: requires priceMultiplier Lvl 2^(index+1) or index 0
      const isUnlocked =
        index === 0 ||
        this.upgrades.priceMultiplier >= Math.pow(UNLOCK_MULT_BASE, index + 1);

      if (isUnlocked && this.currentLiquidIndex !== index) {
        this.currentLiquidIndex = index;
        // Clear liquid if switching types to avoid exploit
        this.liquid = 0;
      }
    }
  }

  toJSON() {
    return {
      version: OFF_SAVE_VERSION,
      money: this.money,
      liquid: this.liquid,
      essence: this.essence,
      lastSaved: Date.now(),
      upgrades: this.upgrades,
      currentLiquidIndex: this.currentLiquidIndex,
    };
  }
}

export const gameState = new GameState();
