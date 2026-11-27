import type { APIRoute } from 'astro';
import { getLibrary, sectionPath } from '../../lib/library';
import { books, themeName } from '../../data/books.mjs';
export const prerender = true;
export const GET: APIRoute = async () => {
 const entries=await getLibrary();
 return new Response(JSON.stringify(entries.map(e=>({title:e.data.title,summary:e.data.summary,url:sectionPath(e),text:[e.data.title,e.data.summary,e.data.chapter,books.find(b=>b.id===e.data.book)?.subtitle,...e.data.themes.map(themeName),e.body].join(' ').toLocaleLowerCase('da')}))),{headers:{'Content-Type':'application/json; charset=utf-8'}});
};
