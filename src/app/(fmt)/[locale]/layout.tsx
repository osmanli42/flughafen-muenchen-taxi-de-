import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import './blog.css';

/**
 * Eigenes Root-Layout für /blog auf flughafen-muenchen-taxi.de – im Design der statischen Seite
 * (Header, Footer, Fonts und site.css kommen von dort: /assets/*, nginx liefert sie aus).
 * Die alten Next-Seiten (Tailwind, alter Header) liegen in (site) und bleiben unverändert.
 */
export const metadata: Metadata = {
  metadataBase: new URL('https://www.flughafen-muenchen-taxi.de'),
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/assets/brand/favicon-32.png', type: 'image/png', sizes: '32x32' }],
    apple: '/assets/brand/apple-touch-icon.png',
  },
};

const PHONE = '+49 151 4162 0000';
const PHONE_HREF = 'tel:+4915141620000';

const UI = {
  de: {
    home: 'Flughafen München Taxi – Startseite', nav: ['Transfers', 'Business', 'Fahrzeuge', 'Kontakt'], book: 'Jetzt buchen', menu: 'Menü',
    footerText: 'Ihr zuverlässiger Partner für Transfers zum und vom Flughafen München. Festpreise, professionelle Fahrer und höchsten Komfort.',
    navTitle: 'Navigation', navFoot: ['Home', 'Preise', 'Business', 'Fuhrpark', 'Kontakt', 'Jetzt buchen'], contact: 'Kontakt', allDay: 'Täglich 24/7 erreichbar',
    rights: 'Alle Rechte vorbehalten.', legal: ['Impressum', 'Datenschutz', 'Kontakt'], mbBook: 'Buchen', mbCall: 'Anrufen',
    waText: 'Hallo%2C%20ich%20m%C3%B6chte%20ein%20Taxi%20buchen',
    ck: { title: 'Cookies.', text: 'Notwendige sind immer aktiv; Analyse & Marketing nur mit Ihrer Einwilligung.', privacy: 'Datenschutz', reject: 'Nur notwendige', accept: 'Alle akzeptieren', adjust: 'Anpassen',
      necessary: 'Notwendig', necessaryDesc: 'Technischer Betrieb der Website – nicht deaktivierbar', always: 'Immer aktiv', analytics: 'Analyse', analyticsDesc: 'Helfen uns, die Website zu verbessern (z. B. Google Ads)',
      marketing: 'Marketing', marketingDesc: 'Für relevante Werbung und Conversion-Tracking', confirm: 'Auswahl bestätigen', label: 'Cookie-Einstellungen' },
  },
  en: {
    home: 'Munich Airport Taxi – Home', nav: ['Transfers', 'Business', 'Vehicles', 'Contact'], book: 'Book now', menu: 'Menu',
    footerText: 'Your reliable partner for transfers to and from Munich Airport. Fixed prices, professional drivers and maximum comfort.',
    navTitle: 'Navigation', navFoot: ['Home', 'Prices', 'Business', 'Fleet', 'Contact', 'Book now'], contact: 'Contact', allDay: 'Available 24/7, every day',
    rights: 'All rights reserved.', legal: ['Legal notice', 'Privacy', 'Contact'], mbBook: 'Book', mbCall: 'Call',
    waText: 'Hello%2C%20I%20would%20like%20to%20book%20a%20taxi',
    ck: { title: 'Cookies.', text: 'Necessary cookies are always active; analytics & marketing only with your consent.', privacy: 'Privacy', reject: 'Necessary only', accept: 'Accept all', adjust: 'Customise',
      necessary: 'Necessary', necessaryDesc: 'Technical operation of the website – cannot be disabled', always: 'Always active', analytics: 'Analytics', analyticsDesc: 'Help us improve the website (e.g. Google Ads)',
      marketing: 'Marketing', marketingDesc: 'For relevant advertising and conversion tracking', confirm: 'Confirm selection', label: 'Cookie settings' },
  },
};

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.8 2z"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol>
<symbol id="i-plane" viewBox="0 0 24 24"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="i-baby" viewBox="0 0 24 24"><path d="M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
<symbol id="i-headset" viewBox="0 0 24 24"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></symbol>
<symbol id="i-swap" viewBox="0 0 24 24"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M21 16l-4 4-4-4"/></symbol>
<symbol id="i-road" viewBox="0 0 24 24"><path d="M4 20 8 4M20 20 16 4M12 6v2M12 11v2M12 16v2"/></symbol>
</defs></svg>`;

const UI_SCRIPT = `(function(){
  var btn=document.getElementById('menu-btn'), root=document.documentElement, header=document.querySelector('.site-header');
  if(btn) btn.addEventListener('click',function(){ var open=root.classList.toggle('nav-open'); btn.setAttribute('aria-expanded',open?'true':'false'); document.body.style.overflow=open?'hidden':''; });
  document.querySelectorAll('#main-nav a').forEach(function(a){a.addEventListener('click',function(){root.classList.remove('nav-open');document.body.style.overflow='';});});
  function onScroll(){ if(header) header.classList.toggle('scrolled', window.scrollY>8); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
})();
(function(){
  var KEY="fmt_cookie_consent", box=document.getElementById("ck-box");
  var stored=null; try{ stored=localStorage.getItem(KEY); }catch(e){}
  if(!stored && box) setTimeout(function(){ box.style.display="block"; },600);
  function store(v){ try{ localStorage.setItem(KEY,JSON.stringify(v)); }catch(e){} if(box) box.style.display="none"; }
  window.ckToggle=function(){ var d=document.getElementById("ck-details"); d.style.display=d.style.display==="none"?"flex":"none"; };
  window.ckSave=function(all){ store({necessary:true,analytics:all,marketing:all}); };
  window.ckSaveSelected=function(){ store({necessary:true,analytics:document.getElementById("ck-analytics").checked,marketing:document.getElementById("ck-marketing").checked}); };
})();
window.addEventListener('DOMContentLoaded',function(){
  var els=[].slice.call(document.querySelectorAll('.rv'));
  function showAll(){ els.forEach(function(e){e.style.opacity=1;e.style.transform='none';}); }
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger){ showAll(); return; }
  gsap.registerPlugin(ScrollTrigger);
  if(window.Lenis){ var lenis=new Lenis({lerp:.11}); lenis.on('scroll',ScrollTrigger.update); gsap.ticker.add(function(t){lenis.raf(t*1000);}); gsap.ticker.lagSmoothing(0); }
  gsap.to(document.querySelectorAll('.hero .rv'),{opacity:1,y:0,duration:1,ease:'power3.out',stagger:.09,delay:.05});
  els.forEach(function(el){ if(el.closest('.hero')) return; gsap.to(el,{opacity:1,y:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}); });
  if(document.querySelector('.final-bg img')) gsap.to('.final-bg img',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.final',start:'top bottom',end:'bottom top',scrub:true}});
});
setTimeout(function(){ if(!window.gsap){ document.querySelectorAll('.rv').forEach(function(e){e.style.opacity=1;e.style.transform='none';}); } },2500);`;

export default function FmtBlogLayout({ children, params: { locale } }: { children: React.ReactNode; params: { locale: string } }) {
  setRequestLocale(locale);
  const t = locale === 'en' ? UI.en : UI.de;
  const wa = `https://wa.me/4915141620000?text=${t.waText}`;

  return (
    <html lang={locale === 'en' ? 'en' : 'de'}>
      <head>
        <meta name="theme-color" content="#0D121B" />
        <link rel="stylesheet" href="/assets/fonts.css" />
        <link rel="stylesheet" href="/assets/site.css" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="fmt-blog">
        <div dangerouslySetInnerHTML={{ __html: SPRITE }} />

        <header className="site-header" id="top">
          <div className="wrap header-inner">
            <a href="/" className="logo" aria-label={t.home}>
              <img className="logo-img" src="/assets/brand/logo-m-h.png" width={70} height={46} alt="" />
              <span className="logo-sep" aria-hidden="true" />
              <span className="logo-word"><b>Flughafen München</b><i>Taxi</i></span>
            </a>
            <ul className="site-nav" id="main-nav">
              <li><a href="/preise.html">{t.nav[0]}</a></li>
              <li><a href="/business.html">{t.nav[1]}</a></li>
              <li><a href="/fuhrpark.html">{t.nav[2]}</a></li>
              <li><a href="/kontakt.html">{t.nav[3]}</a></li>
            </ul>
            <div className="header-cta">
              <span className="nav-sep" aria-hidden="true" />
              <a href={PHONE_HREF} className="header-phone"><svg className="i"><use href="#i-phone" /></svg>{PHONE}</a>
              <a href="/#buchen" className="btn btn-outline-gold">{t.book}</a>
              <button className="menu-btn" id="menu-btn" aria-label={t.menu} aria-expanded="false" aria-controls="main-nav"><span /></button>
            </div>
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="wrap">
            <div className="footer-grid">
              <div className="footer-brand">
                <a href="/" className="footer-logo" aria-label={t.home}><img src="/assets/brand/logo-full-560.png" width={240} height={206} loading="lazy" alt="Flughafen München Taxi – flughafen-muenchen-taxi.de" /></a>
                <p>{t.footerText}</p>
              </div>
              <div className="footer-col">
                <h4>{t.navTitle}</h4>
                <ul>
                  <li><a href="/">{t.navFoot[0]}</a></li>
                  <li><a href="/preise.html">{t.navFoot[1]}</a></li>
                  <li><a href="/business.html">{t.navFoot[2]}</a></li>
                  <li><a href="/fuhrpark.html">{t.navFoot[3]}</a></li>
                  <li><a href="/kontakt.html">{t.navFoot[4]}</a></li>
                  <li><a href="/#buchen">{t.navFoot[5]}</a></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>{t.contact}</h4>
                <ul>
                  <li><a href={PHONE_HREF}>{PHONE}</a><br />{t.allDay}</li>
                  <li><a href="mailto:info@flughafen-muenchen-taxi.de">info@flughafen-muenchen-taxi.de</a></li>
                  <li>Eisvogelweg 2, 85356 Freising</li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <span>© {new Date().getFullYear()} Flughafen München Taxi. {t.rights}</span>
              <nav><a href="/impressum.html">{t.legal[0]}</a><a href="/datenschutz.html">{t.legal[1]}</a><a href="/kontakt.html">{t.legal[2]}</a></nav>
            </div>
            <div className="footer-word" aria-hidden="true">MUC Transfer</div>
          </div>
        </footer>

        <a href={wa} className="wa-float" target="_blank" rel="noopener" aria-label="WhatsApp">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" /><path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.121 1.523 5.855L.057 23.882a.5.5 0 0 0 .606.606l6.109-1.456A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.894a9.878 9.878 0 0 1-5.032-1.376l-.36-.214-3.733.89.906-3.643-.235-.374A9.856 9.856 0 0 1 2.106 12C2.106 6.532 6.532 2.106 12 2.106S21.894 6.532 21.894 12 17.468 21.894 12 21.894z" /></svg>
        </a>

        <nav className="mobile-bar" aria-label="Quick access">
          <a href="/#buchen" className="mb-book" id="mb-book">{t.mbBook}</a>
          <a href={PHONE_HREF}><svg className="i"><use href="#i-phone" /></svg>{t.mbCall}</a>
          <a href={wa} className="mb-wa" target="_blank" rel="noopener"><svg className="i"><use href="#i-chat" /></svg>WhatsApp</a>
        </nav>

        <div id="ck-box" style={{ display: 'none' }} role="dialog" aria-label={t.ck.label}>
          <div className="ck-main">
            <p className="ck-text"><strong>{t.ck.title}</strong> {t.ck.text} <a href="/datenschutz.html">{t.ck.privacy}</a></p>
            <div className="ck-btns">
              <button className="ck-btn" data-ck="reject">{t.ck.reject}</button>
              <button className="ck-btn ck-btn-accept" data-ck="accept">{t.ck.accept}</button>
              <button className="ck-toggle-link" data-ck="toggle">{t.ck.adjust}</button>
            </div>
          </div>
          <div className="ck-details" id="ck-details" style={{ display: 'none' }}>
            <div className="ck-row"><div><div className="ck-row-name">{t.ck.necessary}</div><div className="ck-row-desc">{t.ck.necessaryDesc}</div></div><span className="ck-always">{t.ck.always}</span></div>
            <div className="ck-row"><div><div className="ck-row-name">{t.ck.analytics}</div><div className="ck-row-desc">{t.ck.analyticsDesc}</div></div><label className="ck-toggle"><input type="checkbox" id="ck-analytics" /><span className="ck-slider" /></label></div>
            <div className="ck-row"><div><div className="ck-row-name">{t.ck.marketing}</div><div className="ck-row-desc">{t.ck.marketingDesc}</div></div><label className="ck-toggle"><input type="checkbox" id="ck-marketing" /><span className="ck-slider" /></label></div>
            <button className="ck-confirm-btn" data-ck="save">{t.ck.confirm}</button>
          </div>
        </div>

        <script dangerouslySetInnerHTML={{ __html: UI_SCRIPT + `
document.querySelectorAll('[data-ck]').forEach(function(b){ b.addEventListener('click',function(){ var a=b.getAttribute('data-ck'); if(a==='reject') ckSave(false); else if(a==='accept') ckSave(true); else if(a==='toggle') ckToggle(); else ckSaveSelected(); }); });` }} />
        <script src="/assets/js/gsap.min.js" defer />
        <script src="/assets/js/ScrollTrigger.min.js" defer />
        <script src="/assets/js/lenis.min.js" defer />
        {/* Besucher-Tracking wie auf allen statischen Seiten (Admin Live/Replay, site=fmt) */}
        <script src="/assets/js/track.js" defer />
      </body>
    </html>
  );
}
