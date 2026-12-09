import { NextResponse } from 'next/server';
import { citiesBySlug } from '@/lib/citiesData';
import { cityLivePrice, placeLivePrice, CityLive } from '@/lib/livePrice';

/**
 * GET /blog/preise.json – Live-Festpreise für die Preistabelle auf preise.html (statische Seite).
 * Gleiche Engine wie Hero-Formular und Städteseiten; liegt unter /blog, weil nginx nur diesen
 * Pfad an Next weiterreicht. Stündlich neu berechnet (Next-Datencache).
 */
export const revalidate = 3600;

type Row = { key: string; slug?: string; address?: string; lat?: number; lng?: number };

const ROWS: Row[] = [
  { key: 'muc-nord', address: '80807 München-Milbertshofen', lat: 48.184, lng: 11.575 },
  { key: 'muc-zentrum', address: '80335 München Hauptbahnhof', lat: 48.1402, lng: 11.5586 },
  { key: 'muc-ost', address: '81825 München-Trudering', lat: 48.125, lng: 11.665 },
  { key: 'muc-west', address: '81241 München-Pasing', lat: 48.1497, lng: 11.461 },
  { key: 'muc-sued', address: '81369 München-Sendling', lat: 48.1183, lng: 11.544 },
  { key: 'muc-neuhausen', address: '80634 München-Neuhausen', lat: 48.156, lng: 11.532 },
  { key: 'muc-solln', address: '81479 München-Solln', lat: 48.079, lng: 11.523 },
  ...[
    'freising', 'landshut', 'dachau', 'erding', 'ebersberg', 'fuerstenfeldbruck', 'starnberg', 'wolfratshausen',
    'ingolstadt', 'rosenheim', 'augsburg', 'garmisch-partenkirchen', 'bad-toelz', 'murnau', 'weilheim', 'miesbach',
    'salzburg', 'innsbruck', 'kufstein', 'kitzbuehl', 'zuerich', 'st-gallen', 'basel', 'bern',
  ].map((k) => ({ key: k, slug: `taxi-${k}-flughafen-muenchen` })),
  { key: 'linz', address: 'Linz, Österreich' },
  { key: 'wien', address: 'Wien, Österreich' },
];

export async function GET() {
  const out: Record<string, { kombi: number; van: number; km: number; url?: string }> = {};
  const results = await Promise.all(
    ROWS.map(async (r): Promise<[Row, CityLive | null]> => {
      const city = r.slug ? citiesBySlug[r.slug] : undefined;
      if (city) return [r, await cityLivePrice(city)];
      if (!r.address) return [r, null];
      const p = await placeLivePrice(r.address, r.lat != null && r.lng != null ? { lat: r.lat, lng: r.lng } : null, { kombi: 0, van: 0, km: 0, min: 0 });
      return [r, p.live ? p : null];
    })
  );
  for (const [r, p] of results) {
    if (!p || !(p.kombi > 0)) continue;
    out[r.key] = { kombi: p.kombi, van: p.van, km: Math.round(p.km), ...(r.slug && citiesBySlug[r.slug] ? { url: `/blog/${r.slug}` } : {}) };
  }
  return NextResponse.json(
    { updated: new Date().toISOString(), prices: out },
    { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600' } }
  );
}
