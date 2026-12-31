'use client';

import { type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { formShown, merchant } from '@/content/merchant';
import { cls } from '@/lib/format';
import type { ShopApi, ShopState } from '@/three/shop3d';
import MerchantForm from './MerchantForm';
import { Lines } from './SectionHead';

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
/** Letters the sign may need, so that both alphabets of the web font are loaded before anything is written on it. */
const LETTERS = 'АаӨөҮүЁё ABCabc 0123456789 “”&№';

/**
 * The merchant page is one story told by one 3D shop. It stays on screen while the words scroll past: it shows what each
 * paragraph is about, night falls at the form, every answer brings the shop to life, and sending it brings the morning.
 * Without the live scene (reduced motion, no WebGL, no script) a still of the shop stands in its place and the form works
 * the same. `qr` is the code on the pay stand, one string of 0 and 1 per row.
 */
export default function MerchantStory({ qr, children }: { qr: string[]; children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ShopApi | null>(null);
  /** Everything the shop has been told, so that it catches up if the scene loads late. */
  const told = useRef<Partial<ShopState>>({});
  /** What the form has said, which applies only while the form is on screen. */
  const answers = useRef<Partial<ShopState>>({ floors: 2, lights: formShown ? 0 : 3 });
  const [live, setLive] = useState(false);
  const [night, setNight] = useState(false);
  const atForm = useRef(false);

  const tell = useCallback((next: Partial<ShopState>) => {
    Object.assign(told.current, next);
    scene.current?.set(next);
  }, []);

  const onShop = useCallback(
    (next: Partial<ShopState>) => {
      Object.assign(answers.current, next);
      tell(next);
      if (next.open) setNight(false);
    },
    [tell],
  );

  /* the block at the reading line decides what the shop is doing */
  useEffect(() => {
    const blocks = Array.from(story.current?.querySelectorAll<HTMLElement>('[data-view]') ?? []);
    let now = '';
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = innerHeight * 0.62;
      let view = 'home';
      blocks.forEach((b) => {
        if (b.getBoundingClientRect().top <= line) view = b.dataset.view ?? 'home';
      });
      if (view === now) return;
      now = view;
      atForm.current = view === 'form';
      if (atForm.current) {
        const dark = !answers.current.open;
        setNight(dark);
        tell({ ...answers.current, view: 'home', night: dark });
      } else {
        setNight(false);
        tell({ view: view as ShopState['view'], night: false, floors: 1, branches: 1, open: false });
      }
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }, [tell]);

  useEffect(() => {
    const root = document.documentElement;
    const el = stage.current;
    const cv = canvas.current;
    if (!el || !cv || !root.hasAttribute('data-3d')) return;
    let alive = true;
    const cleanup: Array<() => void> = [];

    (async () => {
      try {
        const logo = new Image();
        logo.src = '/img/icon.webp';
        const [{ default: shopScene }] = await Promise.all([import('@/three/shop3d'), logo.decode()]);
        const font = getComputedStyle(root).getPropertyValue('--font-head').trim();
        if (font && document.fonts) await document.fonts.load(`600 40px ${font}`, LETTERS).catch(() => undefined);
        if (!alive) return;

        const api = shopScene(cv, { font: font || undefined, logo, sign: merchant.sign, qr });
        scene.current = api;
        api.set(told.current);
        setLive(true);
        api.start();

        const seen = new IntersectionObserver((entries) => entries.forEach((entry) => (entry.isIntersecting ? api.start() : api.stop())));
        seen.observe(el);
        const sized = new ResizeObserver(() => api.fit());
        sized.observe(el);
        const onVisibility = () => (document.hidden ? api.stop() : api.start());
        document.addEventListener('visibilitychange', onVisibility);
        /* until the form is reached, the roof shows one kind of shop after another */
        const kinds = ['shirt', 'sofa', 'phone', 'food', 'car', 'beauty'];
        let k = 0;
        const turn = window.setInterval(() => {
          if (!atForm.current && !document.hidden) tell({ good: kinds[++k % kinds.length] });
        }, 2800);
        cleanup.push(() => {
          window.clearInterval(turn);
          seen.disconnect();
          sized.disconnect();
          document.removeEventListener('visibilitychange', onVisibility);
          api.dispose();
          scene.current = null;
        });
      } catch {
        // No WebGL after all, or the scene failed to load: show the still.
        root.removeAttribute('data-3d');
      }
    })();

    return () => {
      alive = false;
      cleanup.forEach((undo) => undo());
    };
  }, [qr, tell]);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const box = stage.current?.getBoundingClientRect();
    if (e.pointerType !== 'mouse' || !scene.current || !box) return;
    scene.current.point(clamp(((e.clientX - box.left) / box.width) * 2 - 1), clamp(((e.clientY - box.top) / box.height) * 2 - 1));
  };

  const { points, start } = merchant;
  return (
    <div className={cls('mstory', night && 'night', live && 'live')} ref={story} onPointerMove={onMove}>
      <div className="wrap mgrid">
        <section className="mhero" data-view="home">
          {children}
        </section>
        <div className="mstage" ref={stage}>
          <img className="poster" src="/img/m-shop.webp" alt="" width={1100} height={1100} />
          <canvas ref={canvas} role="img" aria-label={merchant.hero.imageAlt} />
        </div>
        <div className="mbeats">
          {points.map((p) => (
            <section key={p.view} data-view={p.view}>
              <h2>
                <Lines of={[...p.title]} />
              </h2>
              <p>{p.text}</p>
            </section>
          ))}
        </div>
        <section className="mapply" id="huselt" data-view="form">
          <h2>
            <Lines of={[...start.title]} />
          </h2>
          <p>{formShown ? start.lede : start.after}</p>
          <MerchantForm onShop={onShop} />
          {formShown ? <small>{start.after}</small> : null}
        </section>
      </div>
    </div>
  );
}
