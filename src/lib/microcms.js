import { createClient } from 'microcms-js-sdk';

// 環境変数（ローカルは .env / 本番は Netlify の Environment variables）
const serviceDomain =
  import.meta.env.MICROCMS_SERVICE_ID || process.env.MICROCMS_SERVICE_ID;
const apiKey = import.meta.env.MICROCMS_API_KEY || process.env.MICROCMS_API_KEY;

let client = null;
if (serviceDomain && apiKey) {
  client = createClient({ serviceDomain, apiKey });
}

// カテゴリの型ゆれ（文字列・配列・参照オブジェクト）を吸収
export function getCats(p) {
  let c = p.category;
  if (!c) return [];
  if (!Array.isArray(c)) c = [c];
  return c
    .map((x) => (x && typeof x === 'object' ? x.name || x.id || '' : x))
    .filter(Boolean);
}

// 記事一覧（公開済み）を取得。失敗しても [] を返してビルドを止めない。
export async function getPosts() {
  if (!client) {
    console.warn(
      '[microCMS] 環境変数が未設定のため記事を取得しませんでした（ビルドは継続します）。'
    );
    return [];
  }
  try {
    const data = await client.getList({
      endpoint: 'blog',
      queries: { limit: 100, orders: '-publishedAt' },
    });
    return data.contents || [];
  } catch (err) {
    console.error('[microCMS] 記事一覧の取得に失敗:', err.message);
    return [];
  }
}

// 日付を「2026年6月11日」形式へ
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

// 本文HTMLから抜粋テキストを作る
export function excerptOf(post, len = 100) {
  if (post.excerpt) return post.excerpt;
  const text = (post.body || post.content || '').replace(/<[^>]+>/g, '').trim();
  return text.length > len ? text.slice(0, len) + '…' : text;
}
