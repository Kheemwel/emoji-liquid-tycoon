<script lang="ts">
  let { x, emoji }: { x: number; emoji: string } = $props();
</script>

<div
  class="absolute z-15 pointer-events-none text-2xl drop-shadow-md animate-drop"
  style="left: {x - 16}px; top: -20px;"
>
  {emoji}
</div>

<style>
  @keyframes drop {
    0% {
      transform: translate3d(0, 0, 0) scale(1.5);
      opacity: 1;
    }
    100% {
      transform: translate3d(0, 400px, 0) scale(0.5);
      opacity: 0;
    }
  }
  .animate-drop {
    will-change: transform, opacity;
    animation: drop 0.8s cubic-bezier(0.4, 0, 1, 1) forwards;
  }
</style>
