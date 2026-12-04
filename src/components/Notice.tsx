import { notice } from '@/content/site';

/** Thin bar at the top that tells existing BID app customers something new waits for them in BID Pay. */
export default function Notice() {
  return (
    <div className="strip">
      <a href={notice.href}>
        {notice.text} <u>{notice.link}</u>
      </a>
    </div>
  );
}
