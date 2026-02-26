export const LIQUID_TYPES = [
  {
    id: "water",
    name: "Water",
    emoji: "💧",
    baseValue: 1,
    color: "#3b82f6",
    hex: "bg-blue-500",
  },
  {
    id: "juice",
    name: "Juice",
    emoji: "🧃",
    baseValue: 5,
    color: "#f59e0b",
    hex: "bg-amber-500",
  },
  {
    id: "milk",
    name: "Milk",
    emoji: "🥛",
    baseValue: 25,
    color: "#f3f4f6",
    hex: "bg-gray-100",
  },
  {
    id: "coffee",
    name: "Coffee",
    emoji: "☕",
    baseValue: 100,
    color: "#451a03",
    hex: "bg-stone-800",
  },
  {
    id: "potion",
    name: "Potion",
    emoji: "🧪",
    baseValue: 500,
    color: "#10b981",
    hex: "bg-emerald-500",
  },
  {
    id: "liquid_gold",
    name: "Liquid Gold",
    emoji: "🌟",
    baseValue: 2500,
    color: "#fbbf24",
    hex: "bg-amber-400",
  },
];

export const UPGRADE_DEFINITIONS = {
  dropletVolume: {
    id: "dropletVolume",
    name: "Droplet Volume",
    description: "Increases liquid per tap & pump.",
    baseCost: 10,
    emoji: "💧",
  },
  tankCapacity: {
    id: "tankCapacity",
    name: "Tank Capacity",
    description: "Increases maximum tank limit.",
    baseCost: 15,
    emoji: "🪣",
  },
  pumpSpeed: {
    id: "pumpSpeed",
    name: "Pump Speed",
    description: "Decreases time between passive drops.",
    baseCost: 50,
    emoji: "⏱️",
  },
  priceMultiplier: {
    id: "priceMultiplier",
    name: "Price Multiplier",
    description: "Sell your liquid for more money.",
    baseCost: 100,
    emoji: "📈",
  },
  autoSell: {
    id: "autoSell",
    name: "Auto-Sell",
    description: "Automatically sells when tank is full.",
    baseCost: 5000,
    emoji: "🤖",
    maxLevel: 1,
  },
};

export const BASE_CAPACITY = 100;
export const BASE_VOLUME = 1;
export const BASE_PUMP_INTERVAL = 3000; // ms
export const COST_MULTIPLIER = 1.15;
export const DISTILL_THRESHOLD = 1_000_000; // Required money to prestige

// Scaling Factors
export const CAPACITY_SCALING = 1.5;
export const VOLUME_SCALING = 1.5;
export const PUMP_SPEED_SCALING = 0.85;
export const PRICE_SCALING = 1.2;
export const MIN_PUMP_INTERVAL = 200;
export const ESSENCE_GAIN_FACTOR = 0.1; // 10% per essence
export const UNLOCK_MULT_BASE = 2; // Price mult required is 2^(index+1)

// Precision Settings
export const MONEY_PRECISION = 2;
export const LIQUID_PRECISION = 4;

// Save & Persistence
export const SAVE_KEY = "emoji-liquid-tycoon-save";
export const SAVE_INTERVAL_MS = 5000;
export const OFF_SAVE_VERSION = 1;
export const MAX_OFFLINE_TIME_MS = 1000 * 60 * 60 * 24 * 7; // 1 week

// Loop Intervals
export const TICK_INTERVAL_MS = 100;
export const MAX_TICK_DT_MS = 60000; // 1 minute cap for single tick catch-up
