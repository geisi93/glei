import { useEffect, useState } from 'preact/hooks';

// Hash routes, so a monitor can be bookmarked/shared and the app works on any static host:
//   #/                                   home (search + saved monitors)
//   #/stop/<id>?name=<name>              choose lines/directions
//   #/monitor/<id>?name=<name>&l=<keys>  the display (&top=1: flush at the top instead of centred)

export type Route =
  | { page: 'home' }
  | { page: 'impressum' }
  | { page: 'datenschutz' }
  | { page: 'stop'; stopId: string; name: string; keys: string[] }
  | { page: 'monitor'; stopId: string; name: string; keys: string[]; top: boolean };

export function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(query);
  if (path === '/impressum') return { page: 'impressum' };
  if (path === '/datenschutz') return { page: 'datenschutz' };
  const m = /^\/(stop|monitor)\/(.+)$/.exec(path);
  if (!m) return { page: 'home' };
  const keys = (params.get('l') ?? '').split(',').filter(Boolean);
  const base = { stopId: decodeURIComponent(m[2]), name: params.get('name') ?? '', keys };
  return m[1] === 'stop' ? { page: 'stop', ...base } : { page: 'monitor', ...base, top: params.get('top') === '1' };
}

export function href(page: 'stop' | 'monitor', stopId: string, name: string, keys: string[] = [], top = false): string {
  const params = new URLSearchParams({ name });
  if (keys.length) params.set('l', keys.join(','));
  if (top) params.set('top', '1');
  return `#/${page}/${encodeURIComponent(stopId)}?${params}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(location.hash));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

/** "Graz Moserhofgasse" → "Moserhofgasse" for display; other towns keep their prefix. */
export const shortName = (name: string) => name.replace(/^Graz\s+/, '');
