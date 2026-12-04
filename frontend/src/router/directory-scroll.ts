// A sidebar activation is the only navigation that carries a directory reading position.
let pending: { from: string; href: string; top: number } | undefined;

export function rememberDirectoryScroll(from: string, link: HTMLAnchorElement) {
  pending = { from, href: link.href, top: window.scrollY };
}

export function takeDirectoryScroll(from: string, to: string) {
  const click = pending;
  pending = undefined;
  if (!click || click.from !== from || click.href !== window.location.href) return;

  const section = document.querySelector('.ny-main');
  const rows = section?.querySelector('.ny-content > ul');
  if (!section || !rows) return;

  const mobileHeader = document.querySelector('.mobile-header__bar')?.getBoundingClientRect().height || 0;
  const headerHeight = mobileHeader || document.getElementById('fixedNav')?.getBoundingClientRect().height || 0;
  const sectionTop = window.scrollY + section.getBoundingClientRect().top;
  const readingStart = Math.max(0, sectionTop - headerHeight);

  // The section edge stays fixed while the mobile menu folds above the rows.
  if (mobileHeader) return { top: readingStart, behavior: 'instant' as const };
  if (from === to) return { top: click.top, behavior: 'instant' as const };

  const bounds = rows.getBoundingClientRect();
  const listTop = window.scrollY + bounds.top - click.top;
  const listBottom = window.scrollY + bounds.bottom - click.top;
  const rowHeight = rows.firstElementChild?.getBoundingClientRect().height || 0;
  const rowVisible = listTop < window.innerHeight - rowHeight && listBottom >= headerHeight + rowHeight;
  return { top: rowVisible ? click.top : readingStart, behavior: 'instant' as const };
}
