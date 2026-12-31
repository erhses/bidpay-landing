'use client';

import Link from 'next/link';
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { type Guide, focusAt, guidesCopy as copy, nextGuide, stepNumber } from '@/content/guides';
import { cls } from '@/lib/format';

/** Steps fade in over a fraction of a second; land just after, on the finished picture. */
const SETTLE = 0.6;
/** How close to the edge of the view the action may get before the view moves, as a share of the app screen. */
const EDGE = 0.1;
/** Space above and below the phone when the view is at its top or bottom end, in pixels (margin in .gstage .gdev). */
const AIR = 16;

const icon = { viewBox: '0 0 20 20', width: 20, height: 20, 'aria-hidden': true } as const;
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const PlayIcon = () => (
  <svg {...icon}>
    <path d="M6 3.8v12.4L16 10z" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

/**
 * A how-to video, one step at a time. The videos are widescreen, with a small phone beside a caption nobody can read on
 * a phone. So only the phone is shown, large, by cropping the video in CSS (.gdev), and the caption is real text.
 *
 * On a small screen there is no room for the whole phone at a readable size: the view shows part of it and glides to
 * wherever the step happens (focusAt). The video plays through by itself; tapping the screen pauses it, and swiping or
 * the buttons go from step to step. It has no sound worth hearing: music only, so it is always muted.
 *
 * If the file cannot be loaded, the steps still work as a written guide.
 */
export default function GuidePlayer({ guide }: { guide: Guide }) {
  const video = useRef<HTMLVideoElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const top = useRef(0);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const last = active === guide.steps.length - 1;
  const following = nextGuide(guide);

  /** Bring the page in line with second `t` of the video: the step, how far through it, and the part in view. */
  const sync = useCallback(
    (t: number) => {
      let now = 0;
      guide.steps.forEach((s, i) => {
        if (s.at <= t + 0.05) now = i;
      });
      setActive(now);

      const from = guide.steps[now].at;
      const to = guide.steps[now + 1]?.at ?? guide.seconds;
      Array.from(bars.current?.children ?? []).forEach((bar, i) => {
        const part = i < now ? 1 : i > now ? 0 : Math.min(1, Math.max(0, (t - from) / (to - from)));
        (bar as HTMLElement).style.setProperty('--p', String(part));
      });

      if (!view.current || !device.current) return;
      const seen = view.current.clientHeight / device.current.offsetHeight;
      const f = focusAt(guide.slug, t);
      if (seen >= 1) top.current = 0;
      else {
        const air = AIR / device.current.offsetHeight;
        const start = top.current - air;
        if (f < start + EDGE || f > start + seen - EDGE) top.current = f - seen / 2 + air;
        // Settle at an end rather than cut a sliver off the phone.
        const end = 1 - seen + 2 * air;
        if (top.current < EDGE) top.current = 0;
        else if (top.current > end - EDGE) top.current = end;
      }
      device.current.style.transform = `translateY(${(-100 * top.current).toFixed(2)}%)`;
    },
    [guide],
  );

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // The file may have failed before this script was ready to hear about it.
    if (v.error) setFailed(true);
    else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {});
    const resized = new ResizeObserver(() => sync(v.currentTime));
    if (view.current) resized.observe(view.current);
    return () => resized.disconnect();
  }, [sync]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      if (video.current && !video.current.seeking) sync(video.current.currentTime);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, sync]);

  const go = (i: number) => {
    if (i < 0 || i >= guide.steps.length) return;
    const t = i ? guide.steps[i].at + SETTLE : 0;
    sync(t);
    if (!video.current || failed) return;
    video.current.currentTime = t;
    video.current.play().catch(() => {});
  };

  const toggle = () => {
    if (!video.current || failed) return;
    if (video.current.paused) video.current.play().catch(() => {});
    else video.current.pause();
  };

  const release = (e: PointerEvent) => {
    if (!press.current) return;
    const dx = e.clientX - press.current.x;
    const dy = e.clientY - press.current.y;
    press.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1));
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) toggle();
  };

  return (
    <div className="gplay">
      <div className="gtitle">
        <Link className="gback" href="/zaavar" aria-label={copy.back}>
          <svg {...icon} {...line}>
            <path d="M16 10H4m5.5-5.5L4 10l5.5 5.5" />
          </svg>
          <span>{copy.back}</span>
        </Link>
        <h1>{guide.title}</h1>
      </div>

      <div
        className={cls('gstage', !playing && !failed && 'paused')}
        ref={view}
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) press.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={release}
        onPointerCancel={() => {
          press.current = null;
        }}
      >
        <div className="gdev" ref={device}>
          <span>
            <video
              ref={video}
              src={`/video/${guide.slug}.mp4`}
              poster={`/img/zaavar/${guide.slug}-poster.webp`}
              width={1920}
              height={1080}
              muted
              playsInline
              disablePictureInPicture
              preload="auto"
              aria-label={guide.title}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onSeeked={(e) => sync(e.currentTarget.currentTime)}
              onError={() => setFailed(true)}
            />
          </span>
        </div>
        <i className="gbig" aria-hidden="true">
          <PlayIcon />
        </i>
        {failed ? (
          <p className="gfail" role="status">
            {copy.failed}
          </p>
        ) : null}
      </div>

      <div className="gtell">
        <div className="gbars" ref={bars} aria-hidden="true">
          {guide.steps.map((s) => (
            <i key={s.at} />
          ))}
        </div>
        {/* All steps share one cell, so the tallest sets the height and the buttons never jump. */}
        <div className="gcaps">
          {guide.steps.map((s, i) => (
            <div key={s.at} className={i === active ? 'on' : undefined}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <div className="gctl">
          <button type="button" className="ground" disabled={!active} onClick={() => go(active - 1)} aria-label={copy.prev}>
            <svg {...icon} {...line}>
              <path d="M12.5 4.5L7 10l5.5 5.5" />
            </svg>
          </button>
          {failed ? null : (
            <button type="button" className="ground" onClick={toggle} aria-label={playing ? copy.pause : copy.play}>
              {playing ? (
                <svg {...icon}>
                  <path d="M6.5 4v12M13.5 4v12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              ) : (
                <PlayIcon />
              )}
            </button>
          )}
          {!last ? (
            <button type="button" className="btn fill" onClick={() => go(active + 1)}>
              {copy.next}
            </button>
          ) : following ? (
            <Link className="btn fill" href={`/zaavar/${following.slug}`}>
              {copy.nextGuide}
            </Link>
          ) : (
            <button type="button" className="btn fill" onClick={() => go(0)}>
              {copy.replay}
            </button>
          )}
        </div>
      </div>

      <ol className="gsteps" aria-label={copy.steps}>
        {guide.steps.map((s, i) => (
          <li key={s.at} className={cls(i === active && 'on', i < active && 'done')}>
            <button
              type="button"
              aria-current={i === active ? 'step' : undefined}
              onClick={() => {
                go(i);
                // On a phone the list is below the player: bring the player back into view.
                if (view.current && view.current.getBoundingClientRect().top < 0) view.current.closest('.gplay')?.scrollIntoView();
              }}
            >
              <i className="num">{stepNumber(guide, i)}</i>
              {s.title}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
