import { onMounted, onUnmounted, ref } from 'vue';

export function useScrollState() {
  const scrollY = ref(0);
  const isScrolled = ref(false);
  const showBackToTop = ref(false);
  let rafId: number | null = null;

  const update = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    scrollY.value = y;
    isScrolled.value = y > 24;
    showBackToTop.value = y > 200;
    rafId = null;
  };

  const onScroll = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(update);
  };

  const scrollToTop = (durationMs = 500) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || durationMs <= 0) {
      window.scrollTo(0, 0);
      return;
    }

    const startY = window.scrollY || window.pageYOffset || 0;
    if (startY <= 0) return;

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Cubic ease-in-out
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      window.scrollTo(0, Math.round(startY * (1 - eased)));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  };

  onMounted(() => {
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
  });

  onUnmounted(() => {
    window.removeEventListener('scroll', onScroll);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  return {
    scrollY,
    isScrolled,
    showBackToTop,
    scrollToTop
  };
}
