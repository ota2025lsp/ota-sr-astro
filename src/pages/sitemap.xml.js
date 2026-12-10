import { getPosts } from '../lib/microcms.js';

const SITE = 'https://ota-hiroshima-sr.com';

export async function GET() {
  const posts = await getPosts();
  const staticPaths = ['/', '/kigyo.html', '/nenrei.html', '/privacy.html', '/blog/'];
  const urls = [
    ...staticPaths.map((p) => ({ loc: SITE + p })),
    ...posts.map((post) => ({
      loc: `${SITE}/blog/${post.id}/`,
      lastmod: post.updatedAt || post.publishedAt,
    })),
  ];
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${u.loc}</loc>` +
          (u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : '') +
          `</url>`
      )
      .join('\n') +
    `\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
