import Link from 'next/link';
import type { CSSProperties } from 'react';
import { type Guide, clock, focusAt, stepCount } from '@/content/guides';

/** One how-to video as a link: the app on the moment that matters, what it helps you do, and how long it is. */
export default function GuideCard({ guide }: { guide: Guide }) {
  return (
    <Link className="gcard" href={`/zaavar/${guide.slug}`}>
      <span className="gthumb" style={{ '--f': focusAt(guide.slug, guide.thumbAt) } as CSSProperties}>
        <span className="gdev">
          <span>
            <img src={`/img/zaavar/${guide.slug}.webp`} alt="" width={408} height={890} loading="lazy" />
          </span>
        </span>
        <i aria-hidden="true">
          <svg viewBox="0 0 12 14" width="12" height="14">
            <path d="M1.5 1.2v11.6L11 7z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </i>
      </span>
      <span className="gname">
        <b>{guide.title}</b>
        <small className="num">
          <span>{clock(guide.seconds)}</span>
          <span>{stepCount(guide)}</span>
        </small>
      </span>
    </Link>
  );
}
