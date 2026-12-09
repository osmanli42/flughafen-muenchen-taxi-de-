import type { CityData } from '@/lib/citiesData';
import { cityGeo, CityGeo } from '@/lib/citiesGeo';

/**
 * Live-Festpreis für die Städteseiten (/blog/[citySlug]) – dieselbe Preis-Engine wie das
 * Hero-Formular auf flughafen-muenchen-taxi.de und die Städteseiten von flughafen-muenchen.taxi:
 *   1. Google-Distanz Flughafen München Terminal 1 ↔ Ortsmitte (munich /maps/distance, wie im Hero)
 *   2. Preis als lokaler Kunde (munich /popular-routes/city-quote: Festpreisrouten,
 *      Pflichtfahrgebiet, Mindestpreis – alles aus dem Admin)
 * Ergebnisse werden im Next-Datencache gehalten (Distanz 24 h, Preis 1 h).
 * Fällt die API aus, bleiben die statischen Werte aus citiesData stehen.
 */
const MUNICH_API = (process.env.MUNICH_API_URL || 'https://flughafen-muenchen.taxi/api').replace(/\/$/, '');
export const AIRPORT_ADDRESS = 'Flughafen München Terminal 1, 85356 München-Flughafen';

export type CityLive = {
  kombi: number;
  van: number;
  km: number;
  min: number;
  address: string;
  live: boolean;
};

export function geoFor(slug: string): CityGeo | undefined {
  return cityGeo[slug] || cityGeo[slug.replace(/ö/g, 'oe').replace(/ä/g, 'ae').replace(/ü/g, 'ue').replace(/ß/g, 'ss')];
}

async function postJson(path: string, body: unknown, revalidate: number): Promise<any | null> {
  try {
    const res = await fetch(`${MUNICH_API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      next: { revalidate },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error('[city price]', path, 'HTTP', res.status);
      return null;
    }
    return await res.json();
  } catch (e) {
    console.error('[city price]', path, (e as Error)?.message);
    return null;
  }
}

export async function cityLivePrice(city: CityData): Promise<CityLive> {
  const g = geoFor(city.slug);
  const address = g?.address || `${city.nameDE}, ${city.country === 'AT' ? 'Österreich' : city.country === 'CH' ? 'Schweiz' : 'Deutschland'}`;
  return placeLivePrice(address, g ? { lat: g.lat, lng: g.lng } : null, {
    kombi: city.kombi_price, van: city.van_price, km: g?.km ?? city.distance_km, min: g?.min ?? city.drive_minutes,
  });
}

/** Festpreis für eine beliebige Adresse (z. B. Münchner Stadtteile auf der Ratgeberseite). */
export async function placeLivePrice(
  address: string,
  pos: { lat: number; lng: number } | null,
  fb: { kombi: number; van: number; km: number; min: number },
): Promise<CityLive> {
  // 1) Distanz wie im Hero-Formular (Google, ab Terminal 1)
  const dist = await postJson('/maps/distance', { origin: AIRPORT_ADDRESS, destination: address }, 86400);
  const km = typeof dist?.distance_km === 'number' && dist.distance_km > 0 ? dist.distance_km : fb.km;
  const min = typeof dist?.duration_minutes === 'number' && dist.duration_minutes > 0 ? dist.duration_minutes : fb.min;

  // 2) Preis als lokaler Kunde (mit Koordinaten) bzw. über die Preis-Engine
  if (pos) {
    const q = await postJson('/popular-routes/city-quote', { lat: pos.lat, lng: pos.lng, km, address }, 3600);
    const p = q?.prices;
    if (p && p.kombi > 0 && p.van > 0) return { kombi: p.kombi, van: p.van, km, min, address, live: true };
  } else {
    const [k, v] = await Promise.all(
      (['kombi', 'van'] as const).map((vehicle_type) =>
        postJson('/bookings/calculate-price', {
          vehicle_type, distance_km: km, pickup_address: address, dropoff_address: AIRPORT_ADDRESS, price_only: true,
        }, 3600)
      )
    );
    if (k?.total_price > 0 && v?.total_price > 0) return { kombi: k.total_price, van: v.total_price, km, min, address, live: true };
  }
  return { kombi: fb.kombi, van: fb.van, km, min, address, live: false };
}

/** 387.5 → "387,50" (de/tr) bzw. "387.50" (en); ganze Beträge ohne Nachkommastellen. */
export function fmtPrice(n: number, locale: string): string {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(2);
  return locale === 'en' ? s : s.replace('.', ',');
}

/** Buchungslink: Buchungsformular von flughafen-muenchen-taxi.de mit Strecke vorausgefüllt. */
export function bookingUrl(address: string): string {
  const q = new URLSearchParams({ abholort: address, zielort: AIRPORT_ADDRESS });
  return `/anfrage.html?${q.toString()}`;
}
