import type { Metadata } from 'next';
import QRCode from 'qrcode';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import MerchantStory from '@/components/MerchantStory';
import { Lines } from '@/components/SectionHead';
import { merchant } from '@/content/merchant';
import { qrTarget } from '@/content/site';
import { shareTags } from '@/lib/share';

export const metadata: Metadata = shareTags('/merchant', merchant.name, merchant.description);

/** The code on the shop's pay stand. It is the real one from the landing page, so anyone who scans it gets the app. */
const { modules } = QRCode.create(qrTarget, { errorCorrectionLevel: 'M' });
const qr = Array.from({ length: modules.size }, (_, y) => Array.from({ length: modules.size }, (_, x) => (modules.get(y, x) ? 1 : 0)).join(''));

/** For shops that want to take BID Pay: what it gives them, and the request form. */
export default function MerchantPage() {
  const { hero } = merchant;
  return (
    <div className="page">
      <Header base="/" action={{ href: '#huselt', label: merchant.apply }} />
      <main id="top">
        <MerchantStory qr={qr}>
          <h1>
            <Lines of={[...hero.title]} />
          </h1>
          <p>{hero.lede}</p>
          <a className="btn fill" href="#huselt">
            {merchant.apply}
          </a>
          <small>{hero.trust}</small>
        </MerchantStory>
      </main>
      <Footer base="/" />
    </div>
  );
}
