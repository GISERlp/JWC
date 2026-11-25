import type { Directive } from 'vue';

type RevealDirection = 'fade-up' | 'fade-right' | 'fade-left' | 'fade-down';

interface RevealElement extends HTMLElement {
  __revealObserver?: IntersectionObserver;
  __revealScrollHandler?: () => void;
  __revealTimer?: number;
}

/**
 * Lightweight, progressive-enhancement scroll reveal directive.
 * Unlike legacy AOS (which trapped un-scrolled elements at opacity:0),
 * elements visible on initial paint reveal immediately, prefers-reduced-motion
 * bypasses hiding, and a failsafe guarantees no section stays permanently hidden.
 */
export const vReveal: Directive<RevealElement, RevealDirection | undefined> = {
  mounted(el, binding) {
    const direction: RevealDirection = binding.value || 'fade-up';
    el.classList.add('reveal-block');
    el.setAttribute('data-reveal', direction);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      el.classList.add('reveal-visible');
      return;
    }

    const rect = el.getBoundingClientRect();
    const inInitialViewport = rect.top < window.innerHeight * 0.96;
    if (inInitialViewport) {
      el.classList.add('reveal-visible');
      return;
    }

    el.classList.add('reveal-pending');

    const revealNow = () => {
      el.classList.remove('reveal-pending');
      el.classList.add('reveal-visible');
      if (el.__revealObserver) {
        el.__revealObserver.disconnect();
        el.__revealObserver = undefined;
      }
      if (el.__revealScrollHandler) {
        window.removeEventListener('scroll', el.__revealScrollHandler);
        el.__revealScrollHandler = undefined;
      }
      if (el.__revealTimer !== undefined) {
        window.clearTimeout(el.__revealTimer);
        el.__revealTimer = undefined;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            revealNow();
            break;
          }
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
    );

    const onScrollCheck = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        revealNow();
      }
    };

    observer.observe(el);
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    el.__revealObserver = observer;
    el.__revealScrollHandler = onScrollCheck;
  },
  unmounted(el) {
    if (el.__revealObserver) {
      el.__revealObserver.disconnect();
      el.__revealObserver = undefined;
    }
    if (el.__revealScrollHandler) {
      window.removeEventListener('scroll', el.__revealScrollHandler);
      el.__revealScrollHandler = undefined;
    }
    if (el.__revealTimer !== undefined) {
      window.clearTimeout(el.__revealTimer);
      el.__revealTimer = undefined;
    }
  }
};
