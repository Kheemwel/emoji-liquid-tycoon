<script lang="ts">
  import { gameState } from "$lib/state/game.svelte";
  import Droplet from "./Droplet.svelte";

  let tankElement: HTMLDivElement | undefined = $state();
  let droplets: { id: number; x: number; emoji: string }[] = $state([]);
  let nextDropletId = 0;

  // Calculate fill percentage
  let fillPercentage = $derived(
    (gameState.liquid / gameState.maxCapacity) * 100,
  );

  function handleTap(e: MouseEvent) {
    gameState.tap();

    if (tankElement) {
      const rect = tankElement.getBoundingClientRect();
      const x = e.clientX - rect.left;

      droplets = [
        ...droplets,
        { id: nextDropletId++, x, emoji: gameState.currentLiquid.emoji },
      ];

      setTimeout(() => {
        droplets = droplets.slice(1);
      }, 800);
    }
  }
</script>

<div
  bind:this={tankElement}
  class="relative w-full max-w-sm h-96 mx-auto rounded-4xl border-4 border-white/40 backdrop-blur-md bg-white/10 shadow-[0_8px_32px_0_rgba(255,255,255,0.1)] overflow-hidden cursor-pointer transition-transform active:scale-95 group"
  onclick={handleTap}
  onkeydown={(e) => e.key === "Enter" && handleTap(e as any)}
  role="button"
  tabindex="0"
>
  <!-- Capacity indicator text -->
  <div
    class="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none drop-shadow-xl select-none"
  >
    <span
      class="text-4xl font-black text-white mix-blend-difference drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
    >
      {Math.floor(gameState.liquid).toLocaleString()} / {Math.floor(
        gameState.maxCapacity,
      ).toLocaleString()}L
    </span>
    <div
      class="mt-4 px-4 py-2 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 flex items-center gap-2"
    >
      <span class="text-2xl">{gameState.currentLiquid.emoji}</span>
      <span class="text-xl text-white font-bold tracking-wide uppercase"
        >Tap to Fill</span
      >
    </div>
  </div>

  <div
    class="absolute bottom-0 w-full transition-all duration-300 ease-out z-10 {gameState
      .currentLiquid.hex}"
    style="height: {fillPercentage}%; will-change: height;"
  >
    <!-- Subtle wave effect at the surface -->
    <div
      class="absolute top-0 w-full h-8 -mt-4 opacity-50 bg-white/40 rounded-[100%] blur-[2px]"
    ></div>
    <!-- Liquid bubbling/glow -->
    <div
      class="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/20 to-transparent"
    ></div>
  </div>

  <!-- Render visual droplets -->
  {#each droplets as drop (drop.id)}
    <Droplet x={drop.x} emoji={drop.emoji} />
  {/each}
</div>
