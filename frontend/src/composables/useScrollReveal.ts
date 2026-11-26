import type { Directive } from 'vue';

type RevealDirection = 'fade-up' | 'fade-right' | 'fade-left' | 'fade-down';

interface RevealElement extends HTMLElement {
  __revealObserver?: IntersectionObserver;
  __revealDirection?: RevealDirection;
}

/**
 * 滚动淡入 / 淡出，行为对齐山东大学本科生院的 AOS：
 *   AOS.init({ duration: 1500, offset: 0, disable: 'mobile' })
 *   data-aos="fade-up" —— 起始位移 100px，进入视口即播放，滚出视口复位，再进入重播。
 *
 * 安全约束（沿用旧实现）：
 * - prefers-reduced-motion 常显，不参与动画；
 * - 手机端与 AOS 的 disable: 'mobile' 一致，直接常显；
 * - 首屏元素同步置为可见，避免闪白；
 * - 不支持 IntersectionObserver 时一律常显。
 */
export const vReveal: Directive<RevealElement, RevealDirection | undefined> = {
  mounted(el, binding) {
    const direction: RevealDirection = binding.value || 'fade-up';
    el.classList.add('reveal-block');
    el.setAttribute('data-reveal', direction);
    el.__revealDirection = direction;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // AOS 的 disable: 'mobile' —— 手机上不播滚动动画
    const isMobile =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;

    if (prefersReduced || isMobile || typeof IntersectionObserver === 'undefined') {
      el.classList.add('reveal-visible');
      return;
    }

    // 首屏内的元素直接显示，不参与动画（避免首帧闪白）
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('reveal-visible');
    } else {
      el.classList.add('reveal-pending');
    }

    let first = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (first) {
            first = false;
            continue;
          }
          if (entry.isIntersecting) {
            el.classList.remove('reveal-pending');
            el.classList.add('reveal-visible');
            el.removeAttribute('aria-hidden');
          } else {
            el.classList.add('reveal-pending');
            el.classList.remove('reveal-visible');
            el.setAttribute('aria-hidden', 'true');
          }
        }
      },
      // offset: 0 —— 元素刚碰到视口边缘就算进入
      { threshold: 0, rootMargin: '0px' }
    );

    observer.observe(el);
    el.__revealObserver = observer;
  },
  unmounted(el) {
    if (el.__revealObserver) {
      el.__revealObserver.disconnect();
      el.__revealObserver = undefined;
    }
  }
};
