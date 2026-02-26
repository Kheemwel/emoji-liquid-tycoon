# Deployment & Technical Plan

## Tech Stack Deep Dive

- **Svelte 5 (Runes):** We will use `$state` for the game loop (money, liquid amount) and `$derived` for calculating multipliers and unlock statuses.
- **Tailwind CSS:** For the "Glassmorphism" effect on the tank and responsive layout.
- **Emojis:** Using Emojis for "assets" as requested.

## Project Structure

```text
/src
  /lib
    /components
      Tank.svelte        <-- The SVG Tank & Liquid
      UpgradeCard.svelte <-- Reusable button for upgrades
      Droplet.svelte     <-- Individual falling droplets
    /state
      game.svelte.ts     <-- Global game state class using runes
    /utils
      persistence.ts     <-- LocalStorage helpers
      numbers.ts         <-- Number formatting (1K, 1M, 1B)
    /config
      constants.ts       <-- Base costs, liquid tiers, upgrade formulas
  /routes
    +layout.svelte       <-- Global layout (PWA updates)
    +page.svelte         <-- Main Game UI
```

## Development Phases

### Phase 1: Core Mechanic (The Tap)

- Implement basic Svelte state (`$state`) for `money`, `liquid`, and `maxCapacity`.
- Create the SVG Tank that fills up based on `liquid / maxCapacity`.
- Clicking generates a droplet that increases `liquid`.
- Ensure liquid generation stops when `liquid >= maxCapacity`.

### Phase 2: Economy & Upgrades

- Add a list of "Liquid Types" (Water, Juice, etc.).
- Implement the "Sell" button to reset liquid and add to `money`.
- Create an "Upgrade" menu with standard scaling math (`Cost = Base * (1.15 ^ Level)`):
  - **Droplet Volume:** Increases liquid per tap/pump.
  - **Tank Capacity:** Increases `maxCapacity`.
  - **Pump Speed:** Decreases interval between passive liquid drops.
  - **Price Multiplier:** Increases earnings when selling.
  - **Auto-Sell:** Automatically sells when tank is full.

### Phase 3: Polish & Persistence

- Add animations for droplets using CSS transitions.
- Implement `localStorage` save/load logic.
- Add Offline Progress calculation:
  - Calculate `time_offline`.
  - Fill tank to `maxCapacity` based on `Pump Speed` and `Droplet Volume`.
  - If `Auto-Sell` is active, convert all mathematically overflowing liquid into `money`.

### Phase 4: Prestige System

- Implement "Distill" functionality when player maxes out or hits a specific wealth threshold.
- Reset `money`, `liquid`, and core upgrades.
- Reward `Essence` currency which provides a global, permanent multiplier to all future income using Svelte Runes `$derived` state.

### Phase 5: PWA Support

- Install and configure `@vite-pwa/sveltekit` along with `@sveltejs/adapter-static`.
- Generate app icons (192x192, 512x512) and maskable icons.
- Configure Workbox for precaching all static assets for full offline play capability.
- Implement `ReloadPrompt.svelte` for app update notifications.
