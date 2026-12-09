import { Fragment } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import cities, { citiesBySlug, allCitySlugs, CityData } from '@/lib/citiesData';
import enTranslations from '@/lib/citiesDataEn';
import { cityLivePrice, fmtPrice, bookingUrl, AIRPORT_ADDRESS, geoFor } from '@/lib/livePrice';

const SITE_URL = 'https://www.flughafen-muenchen-taxi.de';
const PHONE = '+49 151 4162 0000';
const PHONE_HREF = 'tel:+4915141620000';

// Preise stündlich neu (Admin-Änderungen auf flughafen-muenchen.taxi)
export const revalidate = 3600;

type Props = { params: { citySlug: string; locale: string } };

export async function generateStaticParams() {
  return ['de', 'en'].flatMap((locale) => allCitySlugs.map((citySlug) => ({ locale, citySlug })));
}

const eur = (n: number, locale: string) => (locale === 'en' ? `€${fmtPrice(n, locale)}` : `${fmtPrice(n, locale)} €`);
const kmStr = (km: number, _locale?: string) => String(Math.round(km));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const city = citiesBySlug[params.citySlug];
  if (!city) return {};
  const live = await cityLivePrice(city);
  const isEN = params.locale === 'en';
  const price = eur(live.kombi, params.locale);
  const km = kmStr(live.km, params.locale);
  const title = isEN
    ? `Taxi ${city.name} to Munich Airport – Fixed Price ${price}`
    : `Taxi ${city.nameDE} Flughafen München – Festpreis ${price}`;
  const description = isEN
    ? `Fixed-price taxi from ${city.name} to Munich Airport (MUC): ${km} km, approx. ${live.min} min. From ${price}, 24/7, flight monitoring, free cancellation. Book online.`
    : `Taxi von ${city.nameDE} zum Flughafen München (MUC): ${km} km, ca. ${live.min} Min. Festpreis ab ${price}, 24/7, Flugüberwachung, kostenlose Stornierung. Jetzt online buchen.`;
  const url = `${SITE_URL}/${isEN ? 'en/' : ''}blog/${params.citySlug}`;
  return {
    title: `${title} | Flughafen München Taxi`,
    description,
    alternates: {
      canonical: url,
      languages: { de: `${SITE_URL}/blog/${params.citySlug}`, en: `${SITE_URL}/en/blog/${params.citySlug}` },
    },
    openGraph: { title, description, type: 'article', url, siteName: 'Flughafen München Taxi', images: [{ url: `${SITE_URL}/images/home/hero_night.webp`, width: 1920, height: 984 }] },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

const countryName = {
  de: { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz' },
  en: { DE: 'Germany', AT: 'Austria', CH: 'Switzerland' },
} as const;

/** Weitere Orte: gleiches Land, ähnliche Entfernung (interne Verlinkung). */
function nearby(city: CityData, n = 8): CityData[] {
  const km = geoFor(city.slug)?.km ?? city.distance_km;
  return cities
    .filter((c) => c.slug !== city.slug && c.country === city.country)
    .map((c) => ({ c, d: Math.abs((geoFor(c.slug)?.km ?? c.distance_km) - km) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.c);
}

export default async function CityBlogPage({ params }: Props) {
  setRequestLocale(params.locale);
  const base = citiesBySlug[params.citySlug];
  if (!base) notFound();

  const locale = params.locale;
  const isEN = locale === 'en';
  const L = isEN ? 'en' : 'de';
  const t = isEN ? enTranslations[params.citySlug] : null;

  const live = await cityLivePrice(base);
  const others = nearby(base);
  const otherPrices = await Promise.all(others.map((c) => cityLivePrice(c)));

  const name = isEN ? base.name : base.nameDE;
  const km = kmStr(live.km, locale);
  const min = live.min;
  const kp = eur(live.kombi, locale);
  const vp = eur(live.van, locale);
  const desc = t?.description ?? base.description;
  const hist = t?.history ?? base.history;
  const knownFor = t?.known_for ?? base.known_for;
  const sights = t?.sights ?? base.sights;

  const toAirport = bookingUrl(live.address);
  const fromAirport = `/anfrage.html?${new URLSearchParams({ abholort: AIRPORT_ADDRESS, zielort: live.address }).toString()}`;
  const withVeh = (href: string, v: 'Kombi' | 'Van') => `${href}&fahrzeug=${v}`;
  const blogBase = isEN ? '/en/blog' : '/blog';

  const ui = isEN ? {
    crumbs: ['Home', 'Airport taxi', `Taxi ${name}`],
    eyebrow: 'Fixed-price airport transfer',
    h1a: `Taxi ${name}`, h1b: 'Munich Airport',
    sub: `${km} km · approx. ${min} min. Personal service, comfortable ride, clear fixed price – in both directions.`,
    chips: ['Fixed price guaranteed', '60 min free waiting', 'Flight monitoring', '24/7'],
    cardEyebrow: 'Your fixed price', cardTitle: `${name} ⇄ Munich Airport`,
    routeFrom: 'Pick-up', routeTo: 'Destination', airport: 'Munich Airport (MUC) – Terminal 1 / 2',
    resHead: 'Fixed price from', perCar: 'per vehicle',
    kombi: 'Saloon', kombiSub: '1–4 people', van: 'Van', vanSub: 'up to 8 people',
    book: 'Book now', back: `Munich Airport → ${name}`, fromNote: 'From the centre of ' + name + '. Exact price for your address in the booking form.',
    wa: 'Questions? Message us.',
    stats: [[`${km} km`, 'Distance'], [`~${min} min`, 'Travel time'], [kp, 'Saloon from'], [vp, 'Van from']],
    s1: 'Transfer & prices', s1Title: <>Taxi {name} – <em>Munich Airport</em></>,
    s1Lead: t?.intro
      ? t.intro.replace('{km}', km).replace('{min}', String(min))
      : `From ${name} to Munich Airport (MUC) is approx. <strong>${km} km</strong>; at normal traffic the drive takes about <strong>${min} minutes</strong>. You get the fixed price before you book – no taximeter, no traffic surcharge.`,
    vehKombi: 'Saloon / Estate', vehKombiSub: 'Mercedes E-Class · 1–4 people · up to 4 suitcases',
    vehVan: 'Van / People carrier', vehVanSub: 'Mercedes V-Class · up to 8 people · up to 8 suitcases',
    from: 'from', bookVeh: 'Book',
    inclTitle: 'Included in every fixed price',
    incl: ['Meet & greet with name sign in the terminal', 'Up to 60 min free waiting – also for delays', 'Real-time flight monitoring', 'Tolls included, no traffic surcharge', 'Child seats free of charge on request', 'Free cancellation up to 3 hours before'],
    note: 'Prices from the centre of ' + name + ' incl. VAT. Payment in cash, by EC or credit card to the driver.',
    s2: `About ${name}`, s2Title: <>{name} – <em>overview</em></>,
    histTitle: 'History', knownLabel: 'Known for',
    facts: ['Country', 'District / region', 'Residents', 'Population growth', 'Area', 'Elevation'],
    s3: 'Sights', s3Title: <>What to see in <em>{name}</em></>, hlTitle: 'Highlights nearby',
    s4: 'FAQ', s4Title: <>Questions about the <em>taxi from {name}</em></>,
    faqs: [
      [`How much is a taxi from ${name} to Munich Airport?`, `The fixed price from the centre of ${name} to Munich Airport (MUC) starts at ${kp} for a saloon (1–4 people) and ${vp} for a van (up to 8 people). Tolls and VAT are included. Your exact price for your address appears in the booking form.`],
      [`How long does the drive from ${name} to Munich Airport take?`, `About ${min} minutes at normal traffic for ${km} km. For early flights we recommend leaving with enough buffer – we will gladly help you plan the pick-up time.`],
      [`Do you also drive from Munich Airport to ${name}?`, `Yes. We monitor your flight, meet you with a name sign and wait up to 60 minutes free of charge – also in case of delays. The price is the same in both directions.`],
      ['How do I book and pay?', 'Book online in a few steps and receive your confirmation by e-mail. You pay the driver in cash, by EC or credit card; companies can pay by invoice.'],
      ['Can I cancel free of charge?', 'Yes, cancellation is free of charge up to 3 hours before the pick-up time.'],
    ],
    s5: 'More destinations', s5Title: <>Taxi to Munich Airport <em>from nearby towns</em></>, allCities: 'All destinations & prices',
    finalTitle: <>Book your taxi from {name} <em>now.</em></>, finalSub: `Fixed price from ${kp} · 24/7 · personal confirmation`, finalBook: 'Book online', finalFleet: 'View fleet',
  } : {
    crumbs: ['Home', 'Flughafentaxi', `Taxi ${name}`],
    eyebrow: 'Festpreis-Flughafentransfer',
    h1a: `Taxi ${name}`, h1b: 'Flughafen München',
    sub: `${km} km · ca. ${min} Min. Persönlicher Service, komfortable Fahrt, klarer Festpreis – in beide Richtungen.`,
    chips: ['Festpreis garantiert', '60 Min. kostenlose Wartezeit', 'Flugüberwachung', '24/7'],
    cardEyebrow: 'Ihr Festpreis', cardTitle: `${name} ⇄ Flughafen München`,
    routeFrom: 'Abholort', routeTo: 'Ziel', airport: 'Flughafen München (MUC) – Terminal 1 / 2',
    resHead: 'Festpreis ab', perCar: 'pro Fahrzeug',
    kombi: 'Kombi', kombiSub: '1–4 Personen', van: 'Van', vanSub: 'bis 8 Personen',
    book: 'Jetzt buchen', back: `Flughafen München → ${name}`, fromNote: `Ab Ortsmitte ${name}. Den exakten Preis für Ihre Adresse zeigt das Buchungsformular.`,
    wa: 'Fragen? Schreiben Sie uns.',
    stats: [[`${km} km`, 'Entfernung'], [`~${min} Min.`, 'Fahrtzeit'], [kp, 'Kombi ab'], [vp, 'Van ab']],
    s1: 'Transfer & Preise', s1Title: <>Taxi {name} – <em>Flughafen München</em></>,
    s1Lead: `Von ${name} zum Flughafen München (MUC) sind es ca. <strong>${km} km</strong>; bei normaler Verkehrslage dauert die Fahrt etwa <strong>${min} Minuten</strong>. Den Festpreis sehen Sie vor der Buchung – kein Stau-Aufschlag, keine Überraschungen.`,
    vehKombi: 'Limousine / Kombi', vehKombiSub: 'Mercedes E-Klasse · 1–4 Personen · bis 4 Koffer',
    vehVan: 'Van / Großraum', vehVanSub: 'Mercedes V-Klasse · bis 8 Personen · bis 8 Koffer',
    from: 'ab', bookVeh: 'Buchen',
    inclTitle: 'In jedem Festpreis enthalten',
    incl: ['Abholung mit Namensschild im Terminal', 'Bis 60 Min. kostenlose Wartezeit – auch bei Verspätung', 'Echtzeit-Flugüberwachung', 'Maut inklusive, kein Stau-Aufschlag', 'Kindersitze auf Anfrage kostenlos', 'Kostenlose Stornierung bis 3 Std. vorher'],
    note: `Preise ab Ortsmitte ${name} inkl. MwSt. Zahlung bar, mit EC- oder Kreditkarte beim Fahrer.`,
    s2: `Über ${name}`, s2Title: <>{name} – <em>Überblick</em></>,
    histTitle: 'Geschichte', knownLabel: 'Bekannt für',
    facts: ['Land', 'Landkreis / Region', 'Einwohner', 'Bevölkerungsentwicklung', 'Fläche', 'Höhe ü. NN'],
    s3: 'Sehenswürdigkeiten', s3Title: <>Sehenswertes in <em>{name}</em></>, hlTitle: 'Highlights in der Umgebung',
    s4: 'FAQ', s4Title: <>Häufige Fragen zum <em>Taxi ab {name}</em></>,
    faqs: [
      [`Was kostet ein Taxi von ${name} zum Flughafen München?`, `Der Festpreis ab Ortsmitte ${name} zum Flughafen München (MUC) beginnt bei ${kp} für einen Kombi (1–4 Personen) und ${vp} für einen Van (bis 8 Personen). Maut und MwSt. sind inklusive. Den exakten Preis für Ihre Adresse zeigt das Buchungsformular.`],
      [`Wie lange dauert die Fahrt von ${name} zum Flughafen München?`, `Für die ${km} km brauchen wir bei normaler Verkehrslage ca. ${min} Minuten. Bei frühen Flügen planen wir gern mit ausreichend Puffer – sprechen Sie uns an.`],
      [`Fahren Sie auch vom Flughafen München nach ${name}?`, `Ja. Wir überwachen Ihren Flug, holen Sie mit Namensschild ab und warten bis zu 60 Minuten kostenlos – auch bei Verspätungen. Der Preis ist in beide Richtungen gleich.`],
      ['Wie buche und bezahle ich?', 'Sie buchen online in wenigen Schritten und erhalten eine Bestätigung per E-Mail. Bezahlt wird beim Fahrer – bar, mit EC- oder Kreditkarte; Firmen auch auf Rechnung.'],
      ['Kann ich kostenlos stornieren?', 'Ja, eine Stornierung ist bis 3 Stunden vor der Abholzeit kostenlos.'],
    ],
    s5: 'Weitere Orte', s5Title: <>Taxi zum Flughafen München <em>aus der Umgebung</em></>, allCities: 'Alle Ziele & Preise',
    finalTitle: <>Jetzt Taxi ab {name} <em>buchen.</em></>, finalSub: `Festpreis ab ${kp} · 24/7 · persönliche Bestätigung`, finalBook: 'Online buchen', finalFleet: 'Fuhrpark ansehen',
  };

  const nf = new Intl.NumberFormat(isEN ? 'en-GB' : 'de-DE');
  const facts: [string, string][] = [
    [ui.facts[0], countryName[L][base.country]],
    ...(base.district ? [[ui.facts[1], base.district] as [string, string]] : []),
    [ui.facts[2], `${nf.format(base.population)} (${base.population_year})`],
    [ui.facts[3], base.population_growth],
    [ui.facts[4], `${nf.format(base.area_km2)} km²`],
    [ui.facts[5], `${nf.format(base.elevation_m)} m`],
  ];

  const pageUrl = `${SITE_URL}${blogBase}/${params.citySlug}`;
  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: ui.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: ui.crumbs[1], item: `${SITE_URL}${blogBase}/taxi-flughafen-muenchen` },
        { '@type': 'ListItem', position: 3, name: ui.crumbs[2], item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'TaxiService',
      name: `Taxi ${name} – ${ui.h1b}`,
      url: pageUrl,
      areaServed: { '@type': 'City', name: base.nameDE },
      provider: {
        '@type': 'LocalBusiness', name: 'Flughafen München Taxi', url: SITE_URL, telephone: '+4915141620000',
        address: { '@type': 'PostalAddress', streetAddress: 'Eisvogelweg 2', postalCode: '85356', addressLocality: 'Freising', addressCountry: 'DE' },
      },
      offers: [
        { '@type': 'Offer', name: ui.kombi, price: live.kombi.toFixed(2), priceCurrency: 'EUR' },
        { '@type': 'Offer', name: ui.van, price: live.van.toFixed(2), priceCurrency: 'EUR' },
      ],
    },
  ];

  const arrow = <svg className="i"><use href="#i-arrow" /></svg>;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="hero hx cx-hero">
        <div className="hx-bg">
          <picture>
            <source media="(max-width:640px)" srcSet="/images/home/hero_night_m.webp" />
            <img src="/images/home/hero_night.webp" width={1920} height={984} alt={isEN ? 'Taxi at Munich Airport terminal at night' : 'Taxi vor dem Terminal am Flughafen München bei Nacht'} fetchPriority="high" />
          </picture>
        </div>
        <div className="wrap hx-grid">
          <div className="hx-copy">
            <nav className="cx-crumbs rv" aria-label="Breadcrumb">
              <a href="/">{ui.crumbs[0]}</a><span aria-hidden="true">/</span>
              <a href={`${blogBase}/taxi-flughafen-muenchen`}>{ui.crumbs[1]}</a><span aria-hidden="true">/</span>
              <span>{ui.crumbs[2]}</span>
            </nav>
            <span className="hx-eyebrow rv">{ui.eyebrow}</span>
            <h1 className="rv">{ui.h1a}<br /><span className="gold">{ui.h1b}</span></h1>
            <p className="hx-sub rv">{ui.sub}</p>
            <div className="cx-chips rv">
              {ui.chips.map((c) => <span key={c}><svg className="i"><use href="#i-check" /></svg>{c}</span>)}
            </div>
          </div>

          <div className="hx-card rv" id="buchen">
            <span className="hx-card-eyebrow">{ui.cardEyebrow}</span>
            <h2>{ui.cardTitle}</h2>
            <div className="cx-route">
              <div><svg className="i"><use href="#i-pin" /></svg><span><small>{ui.routeFrom}</small>{live.address}</span></div>
              <div><svg className="i"><use href="#i-plane" /></svg><span><small>{ui.routeTo}</small>{ui.airport}</span></div>
            </div>
            <div className="hx-result">
              <div className="hx-res-head"><span>{ui.resHead}</span><small>{km} km · {isEN ? `approx. ${min} min` : `ca. ${min} Min.`}</small></div>
              <div className="hx-res-opts">
                <a className="hx-opt on" href={withVeh(toAirport, 'Kombi')}><b>{ui.kombi}</b><small>{ui.kombiSub}</small><strong>{kp}</strong></a>
                <a className="hx-opt" href={withVeh(toAirport, 'Van')}><b>{ui.van}</b><small>{ui.vanSub}</small><strong>{vp}</strong></a>
              </div>
              <p className="cx-from">{ui.fromNote}</p>
              <a className="hx-submit" href={toAirport}>{ui.book} {arrow}</a>
              <a className="cx-back" href={fromAirport}>{ui.back}</a>
            </div>
            <a className="hx-wa" href={`https://wa.me/4915141620000?text=${encodeURIComponent(isEN ? `Hello, I would like to book a taxi ${name} – Munich Airport` : `Hallo, ich möchte ein Taxi ${name} – Flughafen München buchen`)}`} target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z" /></svg>{ui.wa}
            </a>
          </div>
        </div>
      </section>

      <div className="cx-stats">
        <div className="wrap cx-stats-grid">
          {ui.stats.map(([v, l]) => <div className="cx-stat" key={l}><b>{v}</b><span>{l}</span></div>)}
        </div>
      </div>

      {/* ── 01 Transfer & Preise ─────────────────────────── */}
      <section className="cx-sec">
        <div className="wrap">
          <div className="eyebrow rv"><b>01</b> {ui.s1}</div>
          <h2 className="title rv">{ui.s1Title}</h2>
          <p className="cx-lead rv" dangerouslySetInnerHTML={{ __html: ui.s1Lead }} />
          <div className="cx-veh">
            <article className="rv">
              <figure><img src="/images/home/car_kombi.webp" width={1000} height={747} loading="lazy" alt={ui.vehKombi} /></figure>
              <div className="body">
                <h3>{ui.vehKombi}</h3><p>{ui.vehKombiSub}</p>
                <div className="price"><small>{ui.from}</small><b>{kp}</b></div>
                <a className="btn btn-primary" href={withVeh(toAirport, 'Kombi')}><span className="dot" />{ui.bookVeh} – {ui.kombi}</a>
              </div>
            </article>
            <article className="rv">
              <figure><img src="/images/home/car_van.webp" width={1000} height={747} loading="lazy" alt={ui.vehVan} /></figure>
              <div className="body">
                <h3>{ui.vehVan}</h3><p>{ui.vehVanSub}</p>
                <div className="price"><small>{ui.from}</small><b>{vp}</b></div>
                <a className="btn btn-primary" href={withVeh(toAirport, 'Van')}><span className="dot" />{ui.bookVeh} – {ui.van}</a>
              </div>
            </article>
          </div>
          <div className="cx-incl rv">
            <h3>{ui.inclTitle}</h3>
            <ul>{ui.incl.map((i) => <li key={i}><svg className="i"><use href="#i-check" /></svg>{i}</li>)}</ul>
          </div>
          <p className="cx-note">{ui.note}</p>
        </div>
      </section>

      {/* ── 02 Über die Stadt ────────────────────────────── */}
      <section className="cx-sec alt">
        <div className="wrap">
          <div className="eyebrow rv"><b>02</b> {ui.s2}</div>
          <h2 className="title rv">{ui.s2Title}</h2>
          <div className="cx-split">
            <div className="rv">
              <p>{desc}</p>
              <h3>{ui.histTitle}</h3>
              <p>{hist}</p>
            </div>
            <div className="rv">
              <div className="cx-facts"><dl>{facts.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl></div>
              {knownFor && <div className="cx-known"><svg className="i"><use href="#i-star" /></svg><p><strong>{ui.knownLabel}:</strong> {knownFor}</p></div>}
            </div>
          </div>
        </div>
      </section>

      {/* ── 03 Sehenswürdigkeiten ────────────────────────── */}
      {sights.length > 0 && (
        <section className="cx-sec">
          <div className="wrap">
            <div className="eyebrow rv"><b>03</b> {ui.s3}</div>
            <h2 className="title rv">{ui.s3Title}</h2>
            <ol className="cx-sights">{sights.map((s, i) => <li className="rv" key={i}>{s}</li>)}</ol>
            {base.highlight && base.highlight.length > 0 && (
              <>
                <h3 className="rv" style={{ fontFamily: 'var(--serif)', fontWeight: 700, fontSize: 22, marginTop: 48 }}>{ui.hlTitle}</h3>
                <div className="cx-hl">
                  {base.highlight.map((h, i) => (
                    <article className="rv" key={i}><h3>{isEN ? h.titleEN : h.titleDE}</h3><p>{isEN ? h.textEN : h.textDE}</p></article>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* ── 04 FAQ ───────────────────────────────────────── */}
      <section className="cx-sec alt">
        <div className="wrap">
          <div className="eyebrow rv"><b>04</b> {ui.s4}</div>
          <h2 className="title rv">{ui.s4Title}</h2>
          <div className="cx-faq">
            {ui.faqs.map(([q, a], i) => (
              <details key={i} className="rv" open={i === 0}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* ── 05 Weitere Orte ──────────────────────────────── */}
      {others.length > 0 && (
        <section className="cx-sec cx-cities">
          <div className="wrap">
            <div className="eyebrow rv"><b>05</b> {ui.s5}</div>
            <h2 className="title rv">{ui.s5Title}</h2>
            <div className="cities-grid">
              {others.map((c, i) => (
                <a className="city-card rv" key={c.slug} href={`${blogBase}/${c.slug}`}>
                  <div className="city-info">
                    <span className="city-name">{isEN ? c.name : c.nameDE}<span className="city-km">{Math.round(otherPrices[i].km)} km</span></span>
                    <span className="city-price">{ui.from} {eur(otherPrices[i].kombi, locale)}</span>
                  </div>
                  <span className="city-arrow">{arrow}</span>
                </a>
              ))}
            </div>
            <div className="cities-foot"><p>{isEN ? 'Fixed prices from the town centre, incl. VAT.' : 'Festpreise ab Ortsmitte, inkl. MwSt.'}</p><a href={`${blogBase}/taxi-flughafen-muenchen`} className="btn-link">{ui.allCities} {arrow}</a></div>
          </div>
        </section>
      )}

      {/* ── Final CTA ───────────────────────────────────── */}
      <section className="final">
        <div className="final-bg"><img src="/images/home/cta.webp" width={1920} height={1072} loading="lazy" alt="" /></div>
        <div className="wrap final-inner">
          <h2 className="rv">{ui.finalTitle}</h2>
          <div className="final-row rv">
            <div>
              <p>{ui.finalSub}</p>
              <a href={PHONE_HREF} className="final-phone">{PHONE}</a>
            </div>
            <div className="final-btns">
              <a href={toAirport} className="btn btn-primary">{ui.finalBook} {arrow}</a>
              <a href="/fuhrpark.html" className="btn btn-ghost">{ui.finalFleet}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
