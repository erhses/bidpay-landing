'use client';

import { useEffect } from 'react';

/* what is on the phone, and for how long it shows when playing by itself (ms); the words are read by the styles in
   globals.css (.flow[data-s~=…]) */
const PHASES: Array<readonly [string, number]> = [
  ['shop', 1500],
  ['shop tap1', 600],
  ['shop sheet', 700],
  ['shop sheet split', 1500],
  ['shop sheet split tap2', 600],
  ['home split', 900],
  ['home split paid', 700],
  ['home split paid toast', 1900],
  ['home split paid', 1200],
];
/* which step each phase belongs to, where a step starts when it is chosen, and where it rests with reduced motion */
const STEP_OF = [0, 0, 1, 1, 1, 2, 2, 2, 2];
const START = [0, 2, 5];
const REST = [0, 3, 6];
/* the number of parts changes every time the flow starts over, so no single count reads as the offer */
const COUNTS = [3, 4, 2, 6, 5];
/* scrolling: the share of the scroll each phase gets. It ends on the paid toast, which holds longest; the last
   phase above (toast gone) is only for playing by itself. */
const SHARE = [1.1, 0.5, 0.8, 1.1, 0.5, 0.8, 1, 1.6];
const ENDS = SHARE.map((_, i) => SHARE.slice(0, i + 1).reduce((a, b) => a + b, 0) / SHARE.reduce((a, b) => a + b, 0));
/* keep the stuck flow clear of the floating site bar, and of the bottom edge */
const TOP = 80;
const EDGE = 16;

/**
 * Moves section 2's phone through the shop, the split sheet and the home screen with the first part paid.
 * - Scrolling drives it: the section's track is made taller than the flow, the flow sticks, and how far the visitor
 *   has scrolled through the track picks the screen, so nobody waits for it. If the flow would not fit on screen even
 *   with a smaller phone, it plays by itself instead while on screen, pausing under the mouse and in hidden tabs.
 * - The steps are buttons: when scrolling drives it they scroll to their screen, otherwise they jump to it.
 * - With reduced motion nothing sticks or plays; the buttons still switch screens. Without script the first screen
 *   shows and the section is its normal height.
 */
export default function SplitMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-flow]');
    const track = root?.parentElement;
    const phone = root?.querySelector<HTMLElement>('.fphone');
    if (!root || !track || !phone) return;
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-to]'));
    const stage = root.querySelector<HTMLElement>('.fstage');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let at = 0;
    let pass = 0;
    let started = false;
    let timer = 0;
    let frame = 0;
    let visible = false;
    let held = false;
    let scrolling = false;
    let dist = 0;
    let top = TOP;
    let fitFor = '';

    const show = (k: number) => {
      if (k === at && started) return;
      /* starting over: show a different number of parts */
      if (at === 0 && k > 0) {
        if (started) {
          pass += 1;
          root.dataset.n = String(COUNTS[pass % COUNTS.length]);
        }
        started = true;
      }
      at = k;
      root.dataset.s = PHASES[k][0];
      const step = STEP_OF[k];
      root.dataset.step = String(step);
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === step)));
    };

    /* playing by itself */
    const schedule = () => {
      window.clearTimeout(timer);
      if (!scrolling && !still && visible && !held && !document.hidden) timer = window.setTimeout(next, PHASES[at][1]);
    };
    function next() {
      show((at + 1) % PHASES.length);
      schedule();
    }

    /* driven by scrolling */
    const update = () => {
      frame = 0;
      if (!scrolling) return;
      const p = (top - track.getBoundingClientRect().top) / dist;
      const k = p <= 0 ? 0 : p >= 1 ? ENDS.length - 1 : ENDS.findIndex((e) => p < e);
      show(k);
    };
    const onScroll = () => {
      if (scrolling && !frame) frame = requestAnimationFrame(update);
    };

    /* stick the flow if it fits on screen, shrinking the phone a little if it has to */
    const fit = () => {
      fitFor = `${innerWidth}x${innerHeight}`;
      phone.style.zoom = '';
      root.style.top = '';
      track.style.height = '';
      delete track.dataset.scroll;
      scrolling = false;
      if (!still) {
        /* measure the stuck layout, which is more compact on phones */
        track.dataset.scroll = '';
        const room = innerHeight - TOP - EDGE;
        const h = root.offsetHeight;
        if (h > room) {
          const ph = phone.getBoundingClientRect().height;
          const scale = (room - (h - ph)) / ph;
          if (scale >= 0.72) phone.style.zoom = String(((ph / 548) * scale).toFixed(3));
        }
        const fh = root.offsetHeight;
        if (fh <= room) {
          scrolling = true;
          dist = Math.round(Math.min(1700, Math.max(1000, innerHeight * 1.7)));
          top = Math.max(TOP, Math.round((innerHeight - fh) / 2));
          root.style.top = `${top}px`;
          track.style.height = `${fh + dist}px`;
        } else {
          phone.style.zoom = '';
          delete track.dataset.scroll;
        }
      }
      if (scrolling) update();
      else schedule();
    };
    /* phones resize the window as their toolbars come and go: only fit again when the size really changes */
    const onResize = () => {
      const [w, h] = fitFor.split('x').map(Number);
      if (innerWidth !== w || Math.abs(innerHeight - h) > 140) fit();
    };

    const choose = (e: Event) => {
      const step = Number((e.currentTarget as HTMLElement).dataset.to);
      if (scrolling) {
        const from = START[step] === 0 ? 0 : ENDS[START[step] - 1];
        window.scrollTo({ top: window.scrollY + track.getBoundingClientRect().top - top + from * dist + 4 });
        return;
      }
      show(still ? REST[step] : START[step]);
      schedule();
    };
    buttons.forEach((b) => b.addEventListener('click', choose));

    const watch =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([e]) => {
              visible = e.isIntersecting;
              schedule();
            },
            { threshold: 0.35 },
          )
        : null;
    if (watch) watch.observe(root);
    else visible = true;
    /* only a mouse holds it: a tap on a touch screen fires pointerenter without a matching leave */
    const hold = (on: boolean) => (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      held = on;
      schedule();
    };
    const onHold = hold(true);
    const onFree = hold(false);
    stage?.addEventListener('pointerenter', onHold);
    stage?.addEventListener('pointerleave', onFree);
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    /* Opening a link such as /#tatah: the browser heads for the section before fit() makes this one taller, and stops
       short of it. Go there again once the height is known, unless the visitor is already moving, came back or reloaded. */
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    let aim = location.hash.length > 1 && entry?.type === 'navigate';
    const letGo = () => {
      aim = false;
    };
    const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    moves.forEach((m) => window.addEventListener(m, letGo, { passive: true }));
    const settle = () => {
      fit();
      if (aim) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    };
    settle();
    if (document.fonts) document.fonts.ready.then(settle).then(letGo);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      watch?.disconnect();
      buttons.forEach((b) => b.removeEventListener('click', choose));
      stage?.removeEventListener('pointerenter', onHold);
      stage?.removeEventListener('pointerleave', onFree);
      document.removeEventListener('visibilitychange', schedule);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      moves.forEach((m) => window.removeEventListener(m, letGo));
      letGo();
      phone.style.zoom = '';
      root.style.top = '';
      track.style.height = '';
      delete track.dataset.scroll;
    };
  }, []);
  return null;
}
