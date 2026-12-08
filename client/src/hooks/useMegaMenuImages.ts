import { useEffect, useState } from "react";

const API_BASE_URL = 'https://www.sunson-tech.com/api';

type ImageMap = Record<string, string>;

let cache: ImageMap | null = null;
let inflight: Promise<ImageMap> | null = null;
const listeners = new Set<(map: ImageMap) => void>();

function notify(map: ImageMap) {
  cache = map;
  listeners.forEach((l) => l(map));
}

export function fetchMegaMenuImages(force = false): Promise<ImageMap> {
  if (cache && !force) return Promise.resolve(cache);
  if (inflight && !force) return inflight;
  inflight = fetch(`${API_BASE_URL}/mega-menu-images`)
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      const map = data && typeof data === 'object' && !Array.isArray(data) ? (data as ImageMap) : {};
      notify(map);
      return map;
    })
    .catch(() => cache || {})
    .finally(() => { inflight = null; });
  return inflight;
}

/** Admin-set image overrides for the mega menu, keyed like "product:<id>" / "company:<id>". */
export function useMegaMenuImages(): ImageMap {
  const [map, setMap] = useState<ImageMap>(cache || {});
  useEffect(() => {
    listeners.add(setMap);
    fetchMegaMenuImages();
    return () => { listeners.delete(setMap); };
  }, []);
  return map;
}

export async function saveMegaMenuImage(key: string, image: string): Promise<void> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/mega-menu-images/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ image }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to save image');
  }
  notify({ ...(cache || {}), [key]: image });
}

export async function resetMegaMenuImage(key: string): Promise<void> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/mega-menu-images/${encodeURIComponent(key)}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to reset image');
  const next = { ...(cache || {}) };
  delete next[key];
  notify(next);
}
