import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import cities, { CityData } from '@/lib/citiesData';
import { cityLivePrice, placeLivePrice, fmtPrice, CityLive, AIRPORT_ADDRESS } from '@/lib/livePrice';

const SITE_URL = 'https://www.flughafen-muenchen-taxi.de';
const PHONE = '+49 151 4162 0000';
const PHONE_HREF = 'tel:+4915141620000';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Taxi Flughafen München: Kosten, Dauer & Festpreise | Flughafen München Taxi',
  description:
    'Was kostet ein Taxi zum Flughafen München? Aktuelle Festpreise aus München und über 100 Orten in Bayern, Österreich und der Schweiz, Fahrtdauer und Tipps für eine stressfreie Anreise.',
  alternates: { canonical: `${SITE_URL}/blog/taxi-flughafen-muenchen` },
  openGraph: { title: 'Taxi Flughafen München: Kosten, Dauer & Festpreise', type: 'article', url: `${SITE_URL}/blog/taxi-flughafen-muenchen`, siteName: 'Flughafen München Taxi' },
};

/** Münchner Stadtteile (Mittelpunkt) – Preis live wie im Hero-Formular. */
const AREAS: { area: string; address: string; lat: number; lng: number; fb: [number, number] }[] = [
  { area: 'München Hauptbahnhof / Innenstadt', address: '80335 München Hauptbahnhof', lat: 48.1402, lng: 11.5586, fb: [96, 106] },
  { area: 'Schwabing / Maxvorstadt', address: '80802 München-Schwabing', lat: 48.1617, lng: 11.5866, fb: [94, 101.5] },
  { area: 'Bogenhausen / Haidhausen', address: '81675 München-Bogenhausen', lat: 48.1452, lng: 11.6110, fb: [95, 103] },
  { area: 'Pasing / Laim', address: '81241 München-Pasing', lat: 48.1497, lng: 11.4610, fb: [115, 125] },
  { area: 'Sendling / Giesing', address: '81369 München-Sendling', lat: 48.1183, lng: 11.5440, fb: [105, 115] },
  { area: 'Unterschleißheim', address: '85716 Unterschleißheim, Deutschland', lat: 48.2806, lng: 11.5770, fb: [58.5, 66] },
  { area: 'Garching bei München', address: '85748 Garching bei München, Deutschland', lat: 48.2490, lng: 11.6510, fb: [50, 57] },
];

const FAQS: [string, string][] = [
  ['Wie lange dauert ein Taxi vom Flughafen München ins Zentrum?', 'Die Fahrt vom Flughafen München (MUC) in die Münchner Innenstadt dauert je nach Verkehrslage 35 bis 50 Minuten. Die Strecke beträgt ca. 40 km über die A9.'],
  ['Was passiert bei Flugverspätung?', 'Wir überwachen Ihren Flug in Echtzeit und warten bis zu 60 Minuten kostenlos auf Sie. Bei Verspätungen passen wir die Abholzeit automatisch an – ohne Aufpreis.'],
  ['Gibt es Kindersitze im Taxi zum Flughafen München?', 'Ja, Babyschale, Kindersitz und Sitzerhöhung sind bei uns kostenlos. Bitte bei der Buchung angeben.'],
  ['Wie früh sollte ich das Taxi zum Flughafen München bestellen?', 'Am besten 24–48 Stunden im Voraus. Online buchen können Sie bis kurz vor der Fahrt; für sehr kurzfristige Fahrten rufen Sie uns bitte an.'],
  ['Wie bezahle ich?', 'Bezahlt wird beim Fahrer – bar, mit EC- oder Kreditkarte. Firmenkunden können auf Rechnung fahren.'],
];

const COUNTRY: Record<CityData['country'], string> = { DE: 'Bayern & Deutschland', AT: 'Österreich', CH: 'Schweiz' };

export default async function TaxiFlughafenMuenchenPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const blogBase = params.locale === 'en' ? '/en/blog' : '/blog';
  const eur = (n: number) => `${fmtPrice(n, 'de')} €`;

  const [areas, cityPrices] = await Promise.all([
    Promise.all(AREAS.map((a) => placeLivePrice(a.address, { lat: a.lat, lng: a.lng }, { kombi: a.fb[0], van: a.fb[1], km: 0, min: 0 }))),
    Promise.all(cities.map((c) => cityLivePrice(c))),
  ]);
  const hbf = areas[0];

  const rows = cities
    .map((c, i) => ({ c, p: cityPrices[i] as CityLive }))
    .sort((a, b) => a.p.km - b.p.km);
  const groups = (['DE', 'AT', 'CH'] as const)
    .map((cc) => ({ cc, rows: rows.filter((r) => r.c.country === cc) }))
    .filter((g) => g.rows.length);

  const schema = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
      { '@type': 'Question', name: 'Was kostet ein Taxi vom Flughafen München in die Innenstadt?', acceptedAnswer: { '@type': 'Answer', text: `Ein Festpreis-Taxi zwischen dem Flughafen München und dem Hauptbahnhof / der Innenstadt kostet ab ${eur(hbf.kombi)} im Kombi (1–4 Personen) und ab ${eur(hbf.van)} im Van (bis 8 Personen).` } },
      ...FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    ] },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Taxi Flughafen München', item: `${SITE_URL}/blog/taxi-flughafen-muenchen` },
    ] },
  ];
  const arrow = <svg className="i"><use href="#i-arrow" /></svg>;
  const book = (addr: string) => `/anfrage.html?${new URLSearchParams({ abholort: addr, zielort: AIRPORT_ADDRESS }).toString()}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="hero hx cx-hero">
        <div className="hx-bg">
          <picture>
            <source media="(max-width:640px)" srcSet="/images/home/hero_night_m.webp" />
            <img src="/images/home/hero_night.webp" width={1920} height={984} alt="Taxi vor dem Terminal am Flughafen München bei Nacht" fetchPriority="high" />
          </picture>
        </div>
        <div className="wrap hx-grid">
          <div className="hx-copy">
            <nav className="cx-crumbs rv" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Taxi Flughafen München</span></nav>
            <span className="hx-eyebrow rv">Ratgeber Flughafentransfer</span>
            <h1 className="rv">Taxi Flughafen München<br /><span className="gold">Kosten & Festpreise</span></h1>
            <p className="hx-sub rv">Was kostet die Fahrt, wie lange dauert sie und worauf sollten Sie achten? Alle aktuellen Festpreise aus München und über {cities.length} Orten auf einen Blick.</p>
            <div className="cx-chips rv">
              {['Festpreis garantiert', '60 Min. kostenlose Wartezeit', 'Flugüberwachung', '24/7'].map((c) => <span key={c}><svg className="i"><use href="#i-check" /></svg>{c}</span>)}
            </div>
          </div>
          <div className="hx-card rv">
            <span className="hx-card-eyebrow">Beliebteste Strecke</span>
            <h2>Innenstadt ⇄ Flughafen München</h2>
            <div className="cx-route">
              <div><svg className="i"><use href="#i-pin" /></svg><span><small>Abholort</small>München Hauptbahnhof / Innenstadt</span></div>
              <div><svg className="i"><use href="#i-plane" /></svg><span><small>Ziel</small>Flughafen München (MUC) – Terminal 1 / 2</span></div>
            </div>
            <div className="hx-result">
              <div className="hx-res-head"><span>Festpreis ab</span><small>{Math.round(hbf.km)} km · ca. {hbf.min} Min.</small></div>
              <div className="hx-res-opts">
                <a className="hx-opt on" href={`${book(AREAS[0].address)}&fahrzeug=Kombi`}><b>Kombi</b><small>1–4 Personen</small><strong>{eur(hbf.kombi)}</strong></a>
                <a className="hx-opt" href={`${book(AREAS[0].address)}&fahrzeug=Van`}><b>Van</b><small>bis 8 Personen</small><strong>{eur(hbf.van)}</strong></a>
              </div>
              <a className="hx-submit" href="/#buchen">Preis für Ihre Adresse {arrow}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="cx-sec">
        <div className="wrap">
          <div className="eyebrow rv"><b>01</b> München</div>
          <h2 className="title rv">Festpreise aus <em>München & Umgebung</em></h2>
          <p className="cx-lead rv">Der Flughafen München (MUC) liegt rund <strong>40 km nördlich</strong> der Innenstadt im Erdinger Moos. Die Hauptroute führt über die A9 – je nach Tageszeit dauert die Fahrt <strong>35 bis 50 Minuten</strong>. Bei uns zahlen Sie einen <strong>Festpreis</strong>, unabhängig von Stau oder Umleitungen.</p>
          <div className="cx-tablewrap rv">
            <table className="cx-table">
              <thead><tr><th>Abholort</th><th>Entfernung</th><th>Fahrtzeit</th><th>Kombi</th><th>Van</th></tr></thead>
              <tbody>
                {AREAS.map((a, i) => (
                  <tr key={a.area}><td><a href={book(a.address)}>{a.area}</a></td><td>{Math.round(areas[i].km)} km</td><td>ca. {areas[i].min} Min.</td><td className="p">ab {eur(areas[i].kombi)}</td><td className="p">ab {eur(areas[i].van)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cx-note">Festpreise pro Fahrzeug inkl. MwSt. und Gepäck, gleicher Preis in beide Richtungen. Den exakten Preis für Ihre Adresse zeigt das Buchungsformular.</p>
        </div>
      </section>

      <section className="cx-sec alt">
        <div className="wrap">
          <div className="eyebrow rv"><b>02</b> Alle Ziele</div>
          <h2 className="title rv">Taxi zum Flughafen München <em>aus {cities.length} Orten</em></h2>
          {groups.map((g) => (
            <div key={g.cc} className="rv">
              <h3 style={{ fontFamily: 'var(--serif)', fontWeight: 700, fontSize: 22, margin: '44px 0 0' }}>{COUNTRY[g.cc]}</h3>
              <div className="cx-tablewrap">
                <table className="cx-table" style={{ marginTop: 16 }}>
                  <thead><tr><th>Ort</th><th>Entfernung</th><th>Kombi</th><th>Van</th></tr></thead>
                  <tbody>
                    {g.rows.map(({ c, p }) => (
                      <tr key={c.slug}><td><a href={`${blogBase}/${c.slug}`}>Taxi {c.nameDE}</a></td><td>{Math.round(p.km)} km</td><td className="p">ab {eur(p.kombi)}</td><td className="p">ab {eur(p.van)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cx-sec">
        <div className="wrap">
          <div className="eyebrow rv"><b>03</b> Planung</div>
          <h2 className="title rv">Wann sollte ich <em>losfahren?</em></h2>
          <div className="cx-split">
            <div className="rv">
              <p><strong>Frühflüge (vor 8 Uhr):</strong> Wenig Verkehr – 60 Minuten Puffer bis zum Check-in genügen meist.</p>
              <p><strong>Tagesflüge (8–17 Uhr):</strong> 75–90 Minuten Puffer einplanen.</p>
              <p><strong>Freitagnachmittag & Messezeiten:</strong> Stau auf der A9 ist fast garantiert – 90 Minuten und mehr.</p>
              <p><strong>Nachtflüge:</strong> Wenig Verkehr, 60 Minuten reichen in der Regel.</p>
              <h3>Abholung bei der Ankunft</h3>
              <p>Bei vorgebuchten Fahrten empfängt Sie Ihr Fahrer mit Namensschild im Ankunftsbereich von Terminal 1 oder 2 – kein Suchen, kein Schlangestehen. Wir überwachen Ihren Flug und warten bis zu 60 Minuten kostenlos.</p>
              <h3>Mit Kindern unterwegs</h3>
              <p>Babyschale, Kindersitz und Sitzerhöhung sind kostenlos – bitte bei der Buchung angeben. In Deutschland gilt die Kindersitzpflicht auch im Taxi.</p>
            </div>
            <div className="rv">
              <div className="cx-facts">
                <dl>
                  <dt>Taxi (Festpreis)</dt><dd>ab {eur(hbf.kombi)} pro Fahrzeug</dd>
                  <dt>S-Bahn S1 / S8</dt><dd>ca. 13 € pro Person</dd>
                  <dt>Fahrzeit Taxi</dt><dd>35–50 Min.</dd>
                  <dt>Fahrzeit S-Bahn</dt><dd>40–50 Min. + Umstiege</dd>
                  <dt>Haustür-Service</dt><dd>nur Taxi</dd>
                  <dt>Bei Flugverspätung</dt><dd>Taxi wartet kostenlos</dd>
                </dl>
              </div>
              <div className="cx-known"><svg className="i"><use href="#i-star" /></svg><p><strong>Fazit:</strong> Für Familien und Gruppen mit Gepäck ist das Festpreis-Taxi meist günstiger pro Person und deutlich bequemer als die S-Bahn.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="cx-sec alt">
        <div className="wrap">
          <div className="eyebrow rv"><b>04</b> Fahrzeuge</div>
          <h2 className="title rv">Welches Fahrzeug <em>passt zu Ihnen?</em></h2>
          <div className="cx-veh">
            <article className="rv">
              <figure><img src="/images/home/car_kombi.webp" width={1000} height={747} loading="lazy" alt="Limousine / Kombi" /></figure>
              <div className="body"><h3>Limousine / Kombi</h3><p>Mercedes E-Klasse · 1–4 Personen · bis 4 Koffer · ideal für Einzelreisende & Paare</p>
                <div className="price"><small>Innenstadt ab</small><b>{eur(hbf.kombi)}</b></div>
                <a className="btn btn-primary" href="/#buchen"><span className="dot" />Preis berechnen</a></div>
            </article>
            <article className="rv">
              <figure><img src="/images/home/car_van.webp" width={1000} height={747} loading="lazy" alt="Van / Großraum" /></figure>
              <div className="body"><h3>Van / Großraum</h3><p>Mercedes V-Klasse · bis 8 Personen · bis 8 Koffer · ideal für Familien & Gruppen</p>
                <div className="price"><small>Innenstadt ab</small><b>{eur(hbf.van)}</b></div>
                <a className="btn btn-primary" href="/#buchen"><span className="dot" />Preis berechnen</a></div>
            </article>
          </div>
        </div>
      </section>

      <section className="cx-sec">
        <div className="wrap">
          <div className="eyebrow rv"><b>05</b> FAQ</div>
          <h2 className="title rv">Häufige Fragen zum <em>Taxi Flughafen München</em></h2>
          <div className="cx-faq">
            <details className="rv" open><summary>Was kostet ein Taxi vom Flughafen München in die Innenstadt?</summary><p>Ein Festpreis-Taxi zwischen dem Flughafen München und dem Hauptbahnhof / der Innenstadt kostet ab {eur(hbf.kombi)} im Kombi (1–4 Personen) und ab {eur(hbf.van)} im Van (bis 8 Personen) – inklusive MwSt., in beide Richtungen.</p></details>
            {FAQS.map(([q, a]) => <details key={q} className="rv"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      <section className="final">
        <div className="final-bg"><img src="/images/home/cta.webp" width={1920} height={1072} loading="lazy" alt="" /></div>
        <div className="wrap final-inner">
          <h2 className="rv">Bereit für Ihre <em>Fahrt?</em></h2>
          <div className="final-row rv">
            <div><p>Festpreis berechnen und online buchen – pünktlich, persönlich, 24/7.</p><a href={PHONE_HREF} className="final-phone">{PHONE}</a></div>
            <div className="final-btns"><a href="/#buchen" className="btn btn-primary">Online buchen {arrow}</a><a href="/fuhrpark.html" className="btn btn-ghost">Fuhrpark ansehen</a></div>
          </div>
        </div>
      </section>
    </>
  );
}
