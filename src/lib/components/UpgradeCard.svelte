<script lang="ts">
  import { gameState, type UpgradeIds } from "$lib/state/game.svelte";
  import { UPGRADE_DEFINITIONS } from "$lib/config/constants";
  import { formatNumber } from "$lib/utils/numbers";

  let { id }: { id: UpgradeIds } = $props();

  let def = $derived(UPGRADE_DEFINITIONS[id]);
  let currentLevel = $derived(gameState.upgrades[id]);
  let cost = $derived(gameState.getCost(id));
  let canAfford = $derived(gameState.money >= cost);
  let isMaxed = $derived(
    "maxLevel" in def && currentLevel >= (def as any).maxLevel,
  );

  function handleBuy() {
    if (canAfford && !isMaxed) {
      gameState.buyUpgrade(id);
    }
  }
</script>

<button
  class="w-full text-left p-4 rounded-2xl backdrop-blur-sm bg-white/5 shadow-lg border border-white/10 transition-all duration-200 hover:bg-white/10 hover:border-white/20 active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100 disabled:hover:scale-100 disabled:hover:bg-white/5 disabled:hover:border-white/10 disabled:cursor-not-allowed group flex items-center justify-between overflow-hidden relative"
  disabled={!canAfford || isMaxed}
  onclick={handleBuy}
>
  <!-- Background glow when affordable -->
  {#if canAfford && !isMaxed}
    <div
      class="absolute inset-0 bg-linear-to-r from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
    ></div>
  {/if}

  <div class="flex items-center gap-4 relative z-10 w-[70%]">
    <div
      class="shrink-0 w-12 h-12 rounded-xl bg-linear-to-br from-white/20 to-white/5 flex items-center justify-center text-2xl shadow-inner border border-white/10 group-hover:scale-110 transition-transform duration-300"
    >
      {def.emoji}
    </div>
    <div class="flex-1 min-w-0">
      <h3
        class="text-white font-bold text-[1.1rem] leading-tight mb-1 flex items-center gap-2 truncate"
      >
        {def.name}
        <span
          class="text-xs bg-black/40 px-2 py-0.5 rounded-full text-white/90 whitespace-nowrap"
          >Lvl {currentLevel}</span
        >
      </h3>
      <p class="text-white/50 text-xs leading-snug line-clamp-2">
        {def.description}
      </p>
    </div>
  </div>
  <div class="text-right relative z-10 shrink-0 pl-2">
    {#if isMaxed}
      <span class="text-emerald-400 font-black text-xl drop-shadow-md">MAX</span
      >
    {:else}
      <div
        class="font-bold text-xl drop-shadow-sm flex items-center justify-end gap-1 {canAfford
          ? 'text-emerald-400'
          : 'text-red-400'}"
      >
        <span>💰</span>
        <span>{formatNumber(cost)}</span>
      </div>
      <div
        class="text-white/40 text-[10px] uppercase font-bold tracking-wider mt-0.5"
      >
        Upgrade Cost
      </div>
    {/if}
  </div>
</button>
