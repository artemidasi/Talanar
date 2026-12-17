import { FOOTER_GROUPS } from '../model/footerLinks';
import { FooterColumn } from './FooterColumn';

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__title">Таланар</p>
          <p className="site-footer__note">
            Фантастический мир для настольных ролевых игр по D&amp;D.
          </p>
        </div>

        <div className="site-footer__groups">
          {FOOTER_GROUPS.map((group) => (
            <FooterColumn key={group.title} group={group} />
          ))}
        </div>
      </div>

      <div className="site-footer__bottom">
        <p>
          <small>© {CURRENT_YEAR} Таланар</small>
        </p>
      </div>
    </footer>
  );
}
