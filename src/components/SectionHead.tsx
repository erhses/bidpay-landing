import { Fragment } from 'react';

/** Lines of a heading, broken where the design breaks them. */
export function Lines({ of }: { of: string[] }) {
  return of.map((line, i) => (
    <Fragment key={line}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}

/**
 * Section heading. The marker is the app's own payment bar, one part per section; `step` says how many parts
 * are filled, so the five sections read as one of five, two of five, and so on.
 */
export default function SectionHead({ step, name, title, lede }: { step: 1 | 2 | 3 | 4 | 5; name: string; title: string[]; lede?: string }) {
  return (
    <div className="head" data-rv="">
      <span className="part">
        <i className="b4" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <b key={n} className={n <= step ? 'on' : undefined} />
          ))}
        </i>
        {name}
      </span>
      <h2>
        <Lines of={title} />
      </h2>
      {lede ? <p>{lede}</p> : null}
    </div>
  );
}
