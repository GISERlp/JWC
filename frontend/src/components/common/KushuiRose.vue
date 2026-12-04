<template>
  <span class="kushui-rose" aria-hidden="true"></span>
</template>

<style scoped>
.kushui-rose {
  --flower-size: 38px;
  --flower-left: 10px;
  position: absolute;
  inset: 0 auto 0 0;
  display: flex;
  align-items: center;
  width: 58px;
  pointer-events: none;
  background: radial-gradient(ellipse at left center, #477eaa24, transparent 75%);
}

.kushui-rose::before,
.kushui-rose::after {
  content: '';
  position: absolute;
  left: var(--flower-left);
  width: var(--flower-size);
  height: var(--flower-size);
  background: center / contain no-repeat;
  transform-origin: 52% 57%;
  transition: opacity 360ms ease-in-out, transform 440ms ease-in-out, mask-size 440ms ease-in-out;
}

.kushui-rose::before {
  background-image: url('/assets/decorative/kushui-rose-bud-160.png');
  opacity: calc(1 - var(--bloom, 0));
  transform: scale(calc(1 - .12 * var(--bloom, 0)));
}

.kushui-rose::after {
  background-image: url('/assets/decorative/kushui-rose-blue-porcelain-160.png');
  mask-image: radial-gradient(ellipse, black 54%, transparent 72%);
  mask-repeat: no-repeat;
  mask-position: 52% 48%;
  mask-size: calc(28% + 192% * var(--bloom, 0)) calc(28% + 192% * var(--bloom, 0));
  opacity: var(--bloom, 0);
  transform: scale(calc(.83 + .17 * var(--bloom, 0)));
}

:global(.kushui-rose-link:focus-visible) { --bloom: 1; }

@media (hover: hover) and (pointer: fine) {
  :global(.kushui-rose-link:hover) { --bloom: 1; }
}

@media (max-width: 640px) {
  .kushui-rose { --flower-size: 30px; --flower-left: 4px; width: 39px; }
}

@media (prefers-reduced-motion: reduce) {
  .kushui-rose::before,
  .kushui-rose::after { transition: none; }
}
</style>
