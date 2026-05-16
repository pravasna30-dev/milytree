import type { Person, Relationship, FamilyTreeNode, GeoCluster, Stats, GraphPath, Photo } from './types';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'API error');
  return json.data;
}

// ─── Persons ────────────────────────────────────────────────────────────────

export const persons = {
  list: () => request<Person[]>('/persons'),
  get: (id: string) => request<Person>(`/persons/${id}`),
  create: (data: Partial<Person>) =>
    request<Person>('/persons', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Person>) =>
    request<Person>(`/persons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request<void>(`/persons/${id}`, { method: 'DELETE' }),
  search: (q: string) => request<Person[]>(`/persons/search?q=${encodeURIComponent(q)}`),
  stats: () => request<Stats>('/persons/stats'),
  tree: (id: string) => request<FamilyTreeNode>(`/persons/${id}/tree`),
  ancestors: (id: string) => request<Person[]>(`/persons/${id}/ancestors`),
  descendants: (id: string) => request<Person[]>(`/persons/${id}/descendants`),
  relationships: (id: string) => request<Relationship[]>(`/persons/${id}/relationships`),
  photos: (id: string) => request<Photo[]>(`/persons/${id}/photos`),
  path: (from: string, to: string) => request<GraphPath | null>(`/persons/${from}/path/${to}`),
  geo: () => request<GeoCluster[]>('/persons/geo'),
  map: () => request<Person[]>('/persons/map'),
};

// ─── Relationships ──────────────────────────────────────────────────────────

export const relationships = {
  list: () => request<Relationship[]>('/relationships'),
  create: (data: { fromPersonId: string; toPersonId: string; type: string; typeTamil?: string; customLabel?: string; startDate?: string }) =>
    request<Relationship>('/relationships', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) =>
    request<void>(`/relationships/${id}`, { method: 'DELETE' }),
};

// ─── Photos ─────────────────────────────────────────────────────────────────

export const photos = {
  upload: async (personId: string, file: File, caption?: string, isPrimary = false) => {
    const form = new FormData();
    form.append('photo', file);
    if (caption) form.append('caption', caption);
    form.append('isPrimary', String(isPrimary));

    const res = await fetch(`${BASE}/photos/${personId}`, {
      method: 'POST',
      body: form,
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Upload failed');
    return json.data as Photo;
  },
  delete: (id: string) =>
    request<void>(`/photos/${id}`, { method: 'DELETE' }),
};
