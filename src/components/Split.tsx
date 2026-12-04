import { split } from '@/content/site';
import SectionHead from './SectionHead';
import SplitMotion from './SplitMotion';

const { app } = split;
/* six of everything that is split; data-n on .flow shows 2 to 6 of them */
const SIX = [0, 1, 2, 3, 4, 5];
const Line = ({ x, y, w, h, tone }: { x: number; y: number; w: number; h?: number; tone?: 'dark' | 'light' }) => (
  <i className={'f-ln' + (tone ? ' ' + tone : '')} style={{ left: x, top: y, width: w, height: h }} />
);

/**
 * How split payment works: three steps beside a phone that plays them in BID Pay's own look. The shop screen, the
 * split sheet, then the home screen with the first part paid. Grey lines stand in for names and figures.
 * The page renders the first screen; SplitMotion moves it along as the visitor scrolls (data-s on .flow lists what
 * is on screen) and the steps double as buttons that jump to their screen.
 */
export default function Split() {
  return (
    <section className="sec" id="huvaan">
      <div className="wrap">
        <SectionHead step={1} name={split.name} title={split.title} lede={split.lede} />
        <div className="ftrack">
          <div className="flow" data-flow="" data-s="shop" data-step="0" data-n="3">
            <ol className="fsteps" data-rv="">
              {split.steps.map((step, i) => (
                <li key={step.title}>
                  <button type="button" className="fstep" data-to={i} aria-pressed={i === 0}>
                    <span className="fdot" aria-hidden="true" />
                    <b>{step.title}</b>
                    <span className="ft">{step.text}</span>
                  </button>
                  {i < split.steps.length - 1 ? <span className="fline" aria-hidden="true"><i /></span> : null}
                </li>
              ))}
            </ol>

            <div className="fstage" data-rv="" role="img" aria-label={app.alt}>
              <div className="fphone" aria-hidden="true">
                <div className="fscreen">
                  <span className="f-island" />
                  <span className="f-time">9:41</span>

                  {/* 1. the product in BID shop */}
                  <div className="fs fs-shop">
                    <span className="f-back">‹</span>
                    <span className="f-title">{app.shop}</span>
                    <span className="f-tile">
                      <img src={app.product} alt="" width={1200} height={900} loading="lazy" />
                    </span>
                    <Line x={16} y={292} w={160} h={11} tone="dark" />
                    <Line x={16} y={312} w={104} />
                    <Line x={16} y={344} w={210} h={7} tone="light" />
                    <Line x={16} y={358} w={180} h={7} tone="light" />
                    <span className="f-btn f-buy">{app.split}</span>
                    <span className="f-tap f-tap1" />
                  </div>

                  {/* 2. the split sheet */}
                  <span className="fs-dim" />
                  <div className="fs-sheet">
                    <span className="f-grab" />
                    <span className="f-h">{app.split}</span>
                    <Line x={18} y={52} w={124} />
                    <span className="fbar">
                      {SIX.map((k) => (
                        <i key={k} />
                      ))}
                    </span>
                    <span className="fticks">
                      {SIX.map((k) => (
                        <i key={k} />
                      ))}
                    </span>
                    <span className="f-chip">{app.example}</span>
                    <span className="f-btn f-ok">{app.confirm}</span>
                    <span className="f-tap f-tap2" />
                  </div>

                  {/* 3. the home screen, first part paid */}
                  <div className="fs fs-home">
                    <span className="f-grad" />
                    <span className="f-avatar" />
                    <span className="f-hello">{app.hello}</span>
                    <span className="f-name">{app.name}</span>
                    <span className="f-tabs">
                      {app.tabs.map((t, k) => (
                        <span key={t} className={k === 0 ? 'on' : undefined}>
                          {t}
                        </span>
                      ))}
                    </span>
                    <span className="f-card f-limit">
                      <Line x={14} y={14} w={70} h={7} tone="light" />
                      <Line x={14} y={28} w={120} h={12} tone="dark" />
                      <span className="f-used" />
                    </span>
                    <span className="f-sub">{app.purchases}</span>
                    <span className="f-card f-buyc">
                      <span className="f-thumb">
                        <img src={app.product} alt="" width={1200} height={900} loading="lazy" />
                      </span>
                      <span className="f-shop">{app.shop}</span>
                      <Line x={62} y={32} w={96} h={12} tone="dark" />
                      <span className="f-rule" />
                      <Line x={14} y={80} w={60} h={7} tone="light" />
                      <Line x={14} y={94} w={90} h={11} tone="dark" />
                      <span className="fpay">
                        {SIX.map((k) => (
                          <i key={k}>
                            <b />
                          </i>
                        ))}
                      </span>
                    </span>
                    <span className="f-card f-next">
                      <span className="f-thumb" />
                      <Line x={62} y={16} w={70} h={7} tone="light" />
                      <Line x={62} y={30} w={110} h={11} tone="dark" />
                    </span>
                    <span className="f-nav">
                      {app.nav.map((t, k) => (
                        <span key={t} className={k === 0 ? 'on' : undefined}>
                          <i />
                          {t}
                        </span>
                      ))}
                    </span>
                  </div>

                  <span className="fs-toast">
                    <span className="f-ok-dot">
                      <svg viewBox="0 0 24 24">
                        <path d="M6 12.5l4 4 8-9" />
                      </svg>
                    </span>
                    {app.paid}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <SplitMotion />
    </section>
  );
}
