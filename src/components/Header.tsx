'use client';

import { useEffect, useState } from 'react';
import { downloadLabel, nav } from '@/content/site';
import { cls } from '@/lib/format';
import DownloadLink from './DownloadLink';

/** From another page a section link leads back to the landing page, except how-to videos, which have a page of their own. */
function linkFor(href: string, base: string) {
  if (!href.startsWith('#')) return href;
  return base && href === '#zaavar' ? '/zaavar' : base + href;
}

/**
 * At the top of the page the header is part of the hero and scrolls away with it, so it never sits over the 3D
 * scene. Once the hero has left the screen it comes back as a floating bar and marks the section in view.
 * Pages without the landing sections pass `base="/"`, so the links lead back to them; there it simply scrolls away.
 * `action` replaces the download button on a page with something else to do.
 */
export default function Header({ base = '', action }: { base?: '' | '/'; action?: { href: string; label: string } }) {
  const [mode, setMode] = useState<'hero' | 'bar' | 'leaving'>('hero');
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const heroEl = document.getElementById('hero');
    /* /merchant is marked while the band that leads to it (#merchant) is in view */
    const sections = nav.map((item) => document.querySelector(item.href.replace('/', '#')));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let past = false;
    let frame = 0;

    const track = () => {
      frame = 0;
      const now = !!heroEl && heroEl.getBoundingClientRect().bottom < 100;
      if (now !== past) {
        past = now;
        setMode(now ? 'bar' : calm ? 'hero' : 'leaving');
      }
      const line = innerHeight * 0.4;
      let current = -1;
      sections.forEach((section, i) => {
        if (section && section.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(track);
    };

    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    queue();
    return () => {
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cls('top', mode !== 'hero' && 'stuck', mode === 'leaving' && 'out')}
      onAnimationEnd={(e) => {
        if (e.animationName === 'lift') setMode((m) => (m === 'leaving' ? 'hero' : m));
      }}
    >
      <a className="logo" href={base || '#top'} aria-label="BID Pay">
        <img src="/img/icon.webp" alt="" width={32} height={32} />
        BID Pay
      </a>
      <nav aria-label="Үндсэн цэс">
        {nav.map((item, i) => (
          <a key={item.href} href={linkFor(item.href, base)} className={i === active ? 'on' : undefined}>
            {item.label}
          </a>
        ))}
      </nav>
      {action ? (
        <a className="btn fill small" href={action.href}>
          {action.label}
        </a>
      ) : (
        <DownloadLink className="btn fill small">{downloadLabel}</DownloadLink>
      )}
    </header>
  );
}
