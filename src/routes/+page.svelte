<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import { gameState, type UpgradeIds } from "$lib/state/game.svelte";
  import {
    LIQUID_TYPES,
    UPGRADE_DEFINITIONS,
    DISTILL_THRESHOLD,
    TICK_INTERVAL_MS,
    MAX_TICK_DT_MS,
    SAVE_INTERVAL_MS,
    UNLOCK_MULT_BASE,
  } from "$lib/config/constants";
  import { saveGame, loadGame } from "$lib/utils/persistence";
  import { formatNumber } from "$lib/utils/numbers";
  import Tank from "$lib/components/Tank.svelte";
  import UpgradeCard from "$lib/components/UpgradeCard.svelte";

  let pumpInterval: ReturnType<typeof setTimeout>;
  let saveInterval: ReturnType<typeof setInterval>;

  onMount(() => {
    loadGame(gameState);

    let lastTick = Date.now();
    let accumulatedTime = 0;

    const loop = () => {
      const now = Date.now();
      const dt = now - lastTick;
      lastTick = now;

      // Handle background tab or large lag spikes by capping dt
      const cappedDt = Math.min(dt, MAX_TICK_DT_MS);
      accumulatedTime += cappedDt;

      while (accumulatedTime >= gameState.pumpIntervalMs) {
        gameState.pump();
        accumulatedTime -= gameState.pumpIntervalMs;
      }

      pumpInterval = setTimeout(loop, TICK_INTERVAL_MS);
    };
    loop();

    // Save loop
    saveInterval = setInterval(() => {
      saveGame(gameState);
    }, SAVE_INTERVAL_MS);
  });

  onDestroy(() => {
    clearTimeout(pumpInterval);
    clearInterval(saveInterval);
  });

  // Derived state for the UI
  const upgradeKeys = Object.keys(UPGRADE_DEFINITIONS) as UpgradeIds[];

  let canDistill = $derived(gameState.money >= DISTILL_THRESHOLD);
  let potentialEssence = $derived(
    Math.floor(Math.sqrt(gameState.money / DISTILL_THRESHOLD)),
  );

  let isDrawerOpen = $state(false);
  let isDistillModalOpen = $state(false);
</script>

<svelte:head>
  <title>Emoji Liquid Tycoon</title>
</svelte:head>

<div
  class="h-dvh w-full bg-slate-900 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-emerald-500/30 font-medium overflow-hidden relative"
>
  <!-- LEFT COLUMN: Status & Tank -->
  <section
    class="flex-1 p-6 flex flex-col items-center pt-6 md:pt-12 relative overflow-y-auto overflow-x-hidden no-scrollbar pb-16 md:pb-6"
  >
    <!-- Dynamic Background Glow based on current liquid -->
    <div
      class="absolute inset-0 transition-colors duration-1000 -z-10 bg-radial-gradient"
      style="background: radial-gradient(circle at 50% 30%, {LIQUID_TYPES[
        gameState.currentLiquidIndex
      ].color}2a 0%, transparent 60%);"
    ></div>

    <!-- Status Bar -->
    <div
      class="w-full max-w-md flex justify-between items-center bg-slate-800/60 backdrop-blur-md p-5 rounded-3xl border border-white/5 shadow-2xl mb-8 relative z-50"
    >
      <div class="flex flex-col">
        <span
          class="text-slate-400/80 text-[10px] uppercase font-black tracking-[0.2em] mb-1"
          >Balance</span
        >
        <div
          class="text-3xl font-black text-white hover:scale-105 transition-transform origin-left cursor-default flex items-center gap-2"
        >
          <span class="text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            >💰</span
          >
          <span
            class="bg-linear-to-br from-emerald-300 to-green-500 text-transparent bg-clip-text drop-shadow-sm"
            >{formatNumber(gameState.money)}</span
          >
        </div>
      </div>

      {#if gameState.essence > 0}
        <div class="flex flex-col items-end">
          <span
            class="text-indigo-300 text-xs uppercase font-bold tracking-wider"
            >Essence</span
          >
          <div
            class="text-xl font-black text-indigo-400 flex items-center gap-1 drop-shadow-sm"
          >
            ✨ {formatNumber(gameState.essence)}
          </div>
          <span class="text-[10px] text-indigo-500 font-bold"
            >+{Math.round((gameState.essenceMultiplier - 1) * 100)}% Boost</span
          >
        </div>
      {/if}
    </div>

    <!-- Main Tank -->
    <div
      class="flex-1 flex flex-col items-center w-full max-w-sm justify-center mb-8"
    >
      <Tank />
    </div>

    <!-- Actions Area -->
    <div class="w-full max-w-sm flex flex-col gap-4 mt-auto md:mt-0 pt-4">
      <!-- Open Shop Button (Mobile Only) -->
      <button
        class="md:hidden w-full py-4 rounded-2xl font-black text-xl uppercase tracking-widest shadow-xl transition-all active:scale-95 border-2 bg-linear-to-r from-indigo-500 to-purple-500 border-white/20 text-white hover:brightness-110 shadow-indigo-500/30"
        onclick={() => (isDrawerOpen = true)}
      >
        <span class="relative z-10 flex items-center justify-center gap-2">
          🛒 Open Shop
        </span>
      </button>

      <!-- Sell Button -->
      <button
        class="w-full py-4 rounded-2xl font-black text-xl uppercase tracking-widest shadow-xl transition-all active:scale-95 border-2 group relative overflow-hidden {gameState.liquid >
        0
          ? 'bg-linear-to-r from-emerald-500 to-green-500 border-white/20 text-white hover:brightness-110 shadow-emerald-500/30'
          : 'bg-slate-800 border-white/5 text-slate-500 cursor-not-allowed shadow-none'}"
        disabled={gameState.liquid === 0}
        onclick={() => gameState.sell()}
      >
        <span class="relative z-10 flex items-center justify-center gap-2">
          Sell Liquid
          {#if gameState.liquid > 0}
            <span
              class="text-sm bg-black/20 px-2 py-0.5 rounded-full font-bold"
            >
              +${formatNumber(
                gameState.liquid *
                  gameState.currentLiquid.baseValue *
                  gameState.sellMultiplier *
                  gameState.essenceMultiplier,
              )}
            </span>
          {/if}
        </span>
        {#if gameState.liquid > 0}
          <!-- Scanline effect -->
          <div
            class="absolute top-0 left-0 w-full h-full bg-linear-to-b from-transparent via-white/20 to-transparent -translate-y-full group-hover:animate-[scan_2s_ease-in-out_infinite]"
          ></div>
        {/if}
      </button>

      <!-- Distill (Prestige) button -->
      {#if gameState.money >= DISTILL_THRESHOLD / 2 || gameState.essence > 0}
        <div
          class="w-full p-5 border border-indigo-500/30 bg-indigo-900/20 backdrop-blur-md rounded-3xl relative overflow-hidden shadow-2xl"
        >
          <div
            class="absolute inset-0 bg-linear-to-br from-indigo-500/5 to-purple-500/5"
          ></div>
          <div
            class="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-indigo-500 to-purple-500 opacity-50"
          ></div>

          <div class="relative z-10">
            <h3
              class="text-sm font-black text-indigo-300 flex items-center gap-2 mb-2 uppercase tracking-wide"
            >
              ✨ Distill (Prestige)
            </h3>
            <p
              class="text-xs text-indigo-200/50 mb-4 font-medium leading-relaxed"
            >
              Reset progress. Gain ✨ Essence per {formatNumber(
                DISTILL_THRESHOLD,
              )} dollars. (+10% permanent profit each)
            </p>
            <button
              class="w-full py-3 rounded-xl font-bold transition-all border {canDistill
                ? 'bg-indigo-600/80 backdrop-blur-md border-indigo-400/50 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 active:scale-95'
                : 'bg-slate-800/30 border-white/5 text-slate-500 cursor-not-allowed'}"
              disabled={!canDistill}
              onclick={() => (isDistillModalOpen = true)}
            >
              {canDistill
                ? `Distill for ✨${potentialEssence}`
                : `Needs 💰${formatNumber(DISTILL_THRESHOLD)}`}
            </button>
          </div>
        </div>
      {/if}
    </div>
  </section>

  <!-- Distill Modal Overlay -->
  {#if isDistillModalOpen}
    <div class="fixed inset-0 z-100 flex items-center justify-center p-4">
      <button
        class="absolute inset-0 bg-black/80 backdrop-blur-md cursor-default border-none w-full h-full"
        aria-label="Close dialog"
        onclick={() => (isDistillModalOpen = false)}
      ></button>

      <div
        class="bg-slate-900 border border-indigo-500/50 rounded-3xl p-6 max-w-sm w-full relative z-10 shadow-[0_0_50px_rgba(99,102,241,0.3)] animate-in fade-in zoom-in-95 duration-200"
      >
        <div
          class="absolute inset-0 bg-radial-gradient from-indigo-500/10 to-transparent opacity-50 pointer-events-none rounded-3xl"
          style="background: radial-gradient(circle at top, rgba(99,102,241,0.15) 0%, transparent 70%);"
        ></div>

        <div class="flex flex-col items-center text-center relative z-10">
          <div
            class="w-16 h-16 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/40 mb-4 shadow-inner"
          >
            <span class="text-4xl filter drop-shadow">✨</span>
          </div>

          <h2 class="text-2xl font-black text-white tracking-tight mb-2">
            Prestige Time?
          </h2>

          <p class="text-slate-300 text-sm mb-6 leading-relaxed">
            Are you sure you want to distill all your progress? You will lose
            all <span class="text-emerald-400 font-bold">money</span>,
            <span class="text-blue-400 font-bold">liquid</span>, and
            <span class="text-purple-400 font-bold">upgrades</span>.
          </p>

          <div
            class="bg-indigo-950/50 border border-indigo-500/30 rounded-xl p-4 w-full mb-6"
          >
            <span
              class="text-indigo-300 text-xs font-bold uppercase tracking-wider block mb-1"
              >Reward</span
            >
            <div
              class="text-3xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            >
              +{potentialEssence} <span class="text-xl">Essence</span>
            </div>
            <div class="text-indigo-400 text-xs mt-1 font-medium">
              Adds +{potentialEssence * 10}% permanent global multiplier
            </div>
          </div>

          <div class="flex gap-3 w-full">
            <button
              class="flex-1 py-3 rounded-xl font-bold bg-slate-800 text-white/80 hover:bg-slate-700 hover:text-white transition-colors border border-white/10"
              onclick={() => (isDistillModalOpen = false)}
            >
              Cancel
            </button>
            <button
              class="flex-1 py-3 rounded-xl font-bold bg-linear-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 active:scale-95 transition-all border border-indigo-400/50"
              onclick={() => {
                gameState.distill();
                isDistillModalOpen = false;
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  {/if}

  <!-- RIGHT COLUMN: Upgrades -->
  {#if isDrawerOpen}
    <!-- Overlay for mobile -->
    <button
      class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity border-none cursor-default w-full h-full"
      aria-label="Close drawer"
      onclick={() => (isDrawerOpen = false)}
    ></button>
  {/if}

  <section
    class="fixed inset-y-0 right-0 z-50 w-[85%] max-w-md md:w-[450px] bg-slate-900 md:bg-slate-800/60 flex flex-col transition-transform duration-300 ease-out md:static md:translate-x-0 {isDrawerOpen
      ? 'translate-x-0 shadow-2xl'
      : 'translate-x-full'} md:border-l border-white/5 md:backdrop-blur-lg shadow-[-20px_0_40px_rgba(0,0,0,0.5)] overscroll-contain"
  >
    <!-- Close Button (Mobile Only) -->
    <button
      class="md:hidden absolute top-4 right-4 z-50 bg-slate-800 hover:bg-slate-700 text-white/70 hover:text-white border border-white/10 w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg transition-colors"
      aria-label="Close drawer"
      onclick={() => (isDrawerOpen = false)}
    >
      ✕
    </button>

    <div
      class="p-6 sticky top-0 z-20 bg-slate-900/95 md:bg-slate-900/80 backdrop-blur-md border-b border-white/5 shadow-2xl pb-4 pt-16 md:pt-6 overflow-hidden"
    >
      <h2
        class="text-2xl font-black text-white shrink-0 tracking-tight flex items-center gap-2"
      >
        <span class="text-3xl filter drop-shadow">🚀</span> Upgrades
      </h2>

      <!-- Liquid Types Selection -->
      <div class="mt-6 mb-4">
        <div class="flex justify-between items-end mb-3 px-1">
          <h3
            class="text-[11px] uppercase font-black tracking-[0.2em] text-slate-400 flex items-center gap-2"
          >
            <span
              class="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse"
            ></span>
            Liquids
          </h3>
        </div>
        <div
          class="flex gap-3 px-3 py-3 pb-4 bg-white/5 backdrop-blur-md rounded-2xl overflow-x-auto snap-x snap-mandatory border border-white/10 shadow-xl scroll-smooth liquid-scroll relative"
          style="-webkit-overflow-scrolling: touch; touch-action: pan-x;"
        >
          {#each LIQUID_TYPES as liquid, i}
            {@const isUnlocked =
              i === 0 ||
              gameState.upgrades.priceMultiplier >=
                Math.pow(UNLOCK_MULT_BASE, i + 1)}
            <button
              class="relative shrink-0 snap-center flex flex-col items-center justify-center w-[80px] h-[86px] rounded-xl transition-all duration-300 {gameState.currentLiquidIndex ===
              i
                ? 'bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.1)] scale-100 border border-white/30 ring-1 ring-white/5'
                : 'bg-black/20 border border-white/5 hover:bg-white/10 hover:border-white/20 scale-95 origin-bottom'} {isUnlocked
                ? ''
                : 'opacity-70 saturate-50 pointer-events-none'}"
              onclick={() => gameState.setLiquidType(i)}
              title={isUnlocked
                ? liquid.name
                : `Requires Price Multiplier Lvl ${Math.pow(UNLOCK_MULT_BASE, i + 1)}`}
            >
              {#if gameState.currentLiquidIndex === i}
                <div
                  class="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-slate-800 shadow-[0_0_8px_rgba(52,211,153,0.9)] z-10"
                ></div>
              {/if}

              <span
                class="text-3xl filter drop-shadow-xl mb-1 transition-transform duration-300 relative z-0 {gameState.currentLiquidIndex ===
                i
                  ? 'scale-125 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]'
                  : ''}"
              >
                {liquid.emoji}
              </span>
              <span
                class="text-[10px] font-black uppercase tracking-wider mt-1 {gameState.currentLiquidIndex ===
                i
                  ? 'text-white drop-shadow-md'
                  : 'text-slate-400'}"
              >
                {liquid.name}
              </span>

              {#if !isUnlocked}
                <div
                  class="absolute inset-0 flex items-center justify-center bg-slate-900/80 rounded-xl backdrop-blur-md border border-white/5 overflow-hidden"
                >
                  <div class="flex flex-col items-center p-1 text-center">
                    <span class="text-xl mb-1 filter drop-shadow-md">🔒</span>
                    <span
                      class="text-[8px] font-black text-white/50 uppercase leading-tight"
                      >Mult {Math.pow(2, i + 1)}</span
                    >
                  </div>
                </div>
              {/if}
            </button>
          {/each}
        </div>
      </div>
    </div>

    <div class="p-6 flex-1 overflow-y-auto space-y-4 pb-12 md:pb-6 relative">
      <!-- subtle gradient indicating scrollable area -->
      <div
        class="absolute inset-x-0 top-0 h-4 bg-linear-to-b from-black/10 to-transparent pointer-events-none z-10"
      ></div>

      {#each upgradeKeys as key}
        <UpgradeCard id={key} />
      {/each}
    </div>
  </section>
</div>

<style>
  /* Hide scrollbar for Chrome, Safari and Opera */
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  /* Hide scrollbar for IE, Edge and Firefox */
  .no-scrollbar {
    -ms-overflow-style: none; /* IE and Edge */
    scrollbar-width: none; /* Firefox */
  }

  /* Custom scrollbar for liquid selection */
  .liquid-scroll {
    scrollbar-width: thin;
    scrollbar-color: #6366f1 rgba(255, 255, 255, 0.03);
  }

  .liquid-scroll::-webkit-scrollbar {
    height: 5px;
  }

  .liquid-scroll::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.03);
    border-radius: 20px;
    margin: 0 16px;
  }

  .liquid-scroll::-webkit-scrollbar-thumb {
    background: linear-gradient(to right, #6366f1, #a855f7);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  .liquid-scroll::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(to right, #818cf8, #c084fc);
    box-shadow: 0 0 12px rgba(99, 102, 241, 0.5);
  }

  @keyframes scan {
    0% {
      transform: translateY(-100%);
    }
    100% {
      transform: translateY(100%);
    }
  }
</style>
