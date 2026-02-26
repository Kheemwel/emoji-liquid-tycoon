# Game Design Document: Emoji Liquid Tycoon

## 1. Game Identity

- **Concept:** A minimalist clicker/idle game where players generate, bottle, and sell various liquids to build an empire.
- **Genre:** Idle / Clicker / Management
- **Platform:** Web (Mobile-first PWA)
- **Target Audience:** Casual gamers, fans of "numbers go up" games.
- **Art Style:** Minimalist, Emoji-based UI with vibrant liquid colors.

---

## 2. Core Gameplay Loop

```mermaid
graph TD
    A[Click Tank/Screen] -->|Generate Liquid| B[Fill Tank]
    B -->|Tank Full| C[Sell Liquid]
    C -->|Earn Money| D[Buy Upgrades / Unlock Liquids]
    D -->|Increased Efficiency| A
```

1. **Tap:** The player clicks/taps to produce droplets of liquid.
2. **Fill:** Droplets accumulate in a central tank.
3. **Sell:** Once the tank is full (or manually triggered), the liquid is sold for cash.
4. **Upgrade:** Money is spent to increase droplet volume, price per liter, or unlock higher-tier liquids (Juice, Soda, etc.).

---

## 3. Game Mechanics

### 3.1 Liquid Generation

- **Manual Tap:** Each click spawns a "droplet" emoji that falls into the tank.
- **Liquid Pump (Unlockable):** Passive liquid generation that drops liquid at a set interval. This continues even while offline.
- **Volume:** The amount of liquid per click/drop starts at 1L and can be upgraded.
- **Pump Speed (Upgrade):** Decreases the interval between automatic drops (starts at 1 drop/second. Min limit: 0.05s / 20 drops per sec). Directly improves offline production.

### 3.2 The Tank

- **Capacity:** The tank has a maximum volume (e.g., 100L).
- **Filling:** Visual representation of the tank filling up as droplets hit the bottom.
- **Overflow:** (Optional) If not sold, generation stops or liquid is wasted.

### 3.3 Selling

- **Manual Sell:** Button becomes active when the tank has liquid.
- **Auto-Sell:** Upgradeable feature that automatically sells liquid when the tank reaches 100%, crucial for extended offline/idle play.

---

## 4. Game Elements

### 4.1 Liquid Tiers

| Tier | Liquid       | Emoji | Value per Liter | Unlock Cost |
| :--- | :----------- | :---- | :-------------- | :---------- |
| 1    | Water        | 💧    | $0.10           | Default     |
| 2    | Orange Juice | 🍊    | $0.50           | $100        |
| 3    | Soda         | 🥤    | $1.20           | $500        |
| 4    | Coffee       | ☕    | $3.00           | $2,000      |
| 5    | Liquid Gold  | 🪙    | $10.00          | $10,000     |

### 4.2 Upgrades

- **Droplet Volume:** Increases liters per click or pump drop (+1L per level). Base Cost: $10.
- **Pump Speed:** Decreases the delay between automatic drops. Base Cost: $50.
- **Tank Capacity:** Increases the maximum liters the tank can hold. **Crucial for offline progress** (Liquid stops producing once the tank is full unless Auto-Sell is active). Base Cost: $20.
- **Price Multiplier:** Increases the global base $ value of all liquids. Base Cost: $100.
- **Auto-Sell:** Automatically sells liquid when the tank is full. Unlock Cost: $1,000.

_Note: Upgrade costs scale exponentially (e.g., `Cost = Base Cost _ (1.15 ^ Level)`).\*

---

## 5. Progression & Economy

### 5.1 Progression

- **Short-term:** Filling the current tank.
- **Mid-term:** Unlocking the next liquid type.
- **Long-term:** Prestige (Resetting for a permanent multiplier).

### 5.2 Prestige (Distill System)

- When reaching a net worth of $1,000,000 (1M), players unlock the "Distill" option.
- Resets money, liquid, upgrades, and unlocked liquids.
- Grants **"Essence"** based on lifetime earnings (e.g., 1 Essence per $1M earned).
- Each Essence provides a **+2% permanent multiplier** to all liquid base values.

---

## 6. UI & UX

### 6.1 Layout

- **Top:** Currency display ($) and Current Liquid type.
- **Center:** The Tank (SVG-based). Droplets fall from the top of the screen/tank.
- **Bottom:** Upgrade menu (Tabs for Liquids, Upgrades, Prestige).

### 6.2 Visuals (SVG vs Canvas)

- **Recommendation:** **SVG**.
- **Why?** Since the game uses Emojis and a single tank, SVG allows for easy manipulation of the "liquid level" using CSS/Svelte transitions. It stays sharp on all screen sizes (Responsive).
- **Animations:** Use Svelte 5 runes for reactive state and simple CSS keyframes for falling droplets.

---

## 7. Technical Requirements

- **Framework:** SvelteKit (Svelte 5) using `adapter-static` for simple edge/client deployment.
- **Styling:** Tailwind CSS with a Dark Mode primary design, using Glassmorphism for the UI.
- **State Management:** Svelte Runes (`$state`, `$derived`) with strict TypeScript types.
- **Persistence:** `localStorage` for saving progress, wrapped in a custom Svelte 5 state class.
- **PWA:** `@vite-pwa/sveltekit` for robust offline capability, asset caching, and App-like installation.
- **Offline Progress:** Calculate elapsed time since last save. The **Liquid Pump** will fill the tank up to its **Max Capacity** while the player is away. If the **Auto-Sell** upgrade is unlocked, excess liquid is automatically sold to generate offline earnings.
