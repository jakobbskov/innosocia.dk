import { getCollection } from 'astro:content';
import { books, themeName } from '../data/books.mjs';
export const sectionPath = (entry: any) => `/fagbibliotek/${entry.data.book}/${entry.data.slug}/`;
export async function getLibrary() {
  const all = await getCollection('fagafsnit', ({data}) => data.status === 'udgivet');
  const keys = new Set<string>(); const orders = new Set<string>();
  for (const entry of all) {
    const d = entry.data; const key = `${d.book}/${d.slug}`; const order = `${d.book}/${d.order}`;
    if (keys.has(key) || orders.has(order)) throw new Error(`Dublet i fagbibliotek: ${key} / ${order}`);
    if (!entry.body?.trim()) throw new Error(`Udgivet afsnit uden tekst: ${key}`);
    keys.add(key); orders.add(order);
  }
  const entries = all.sort((a,b) => books.findIndex(x=>x.id===a.data.book)-books.findIndex(x=>x.id===b.data.book) || a.data.order-b.data.order);
  return entries;
}
export function getThemes(entries: Awaited<ReturnType<typeof getLibrary>>) {
  return [...new Set(entries.flatMap(e=>e.data.themes))].map(id=>({id, title:themeName(id), entries:entries.filter(e=>e.data.themes.includes(id))})).sort((a,b)=>a.title.localeCompare(b.title,'da'));
}
