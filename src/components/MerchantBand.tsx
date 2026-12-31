import Link from 'next/link';
import { merchant } from '@/content/merchant';
import { Lines } from './SectionHead';

/** Landing page: speaks to shop owners for a moment, and leads them to /merchant. */
export default function MerchantBand() {
  const { band } = merchant;
  return (
    <section className="sec alt mband" id="merchant">
      <div className="wrap">
        <img src="/img/m-shop.webp" alt="" width={1100} height={1100} loading="lazy" data-rv="" />
        <div data-rv="">
          <h2>
            <Lines of={[...band.title]} />
          </h2>
          <p>{band.text}</p>
          <Link className="btn fill" href="/merchant">
            {band.button}
          </Link>
        </div>
      </div>
    </section>
  );
}
