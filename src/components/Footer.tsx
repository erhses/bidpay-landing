import { footer } from '@/content/site';

/** `base="/"` on pages without the landing sections, so the section links lead back to them. */
export default function Footer({ base = '' }: { base?: '' | '/' }) {
  return (
    <footer>
      <div className="wrap">
        <div>
          <a className="logo" href={base || '#top'}>
            <img src="/img/icon.webp" alt="" width={32} height={32} />
            BID Pay
          </a>
          <p>{footer.about}</p>
        </div>
        <ul>
          {footer.links.map((link) => (
            <li key={link.href}>
              {'external' in link ? (
                <a href={link.href} target="_blank" rel="noopener">
                  {link.label}
                </a>
              ) : (
                <a href={link.href.startsWith('#') ? base + link.href : link.href}>{link.label}</a>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap legal">
        <small>{footer.copyright}</small>
      </div>
    </footer>
  );
}
