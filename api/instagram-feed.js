/**
 * Vercel Serverless Function — /api/instagram-feed
 *
 * Returns the latest posts from the Beej3D Instagram professional account via the
 * Instagram Graph API on graph.facebook.com (for Facebook-style "EAA..." tokens).
 *
 * Environment variables (set in Vercel dashboard, never in code):
 *   INSTAGRAM_ACCESS_TOKEN — Page access token (or long-lived user token) starting "EAA"
 *   INSTAGRAM_ACCOUNT_ID   — Instagram professional account ID (optional if the fallback below is right)
 *
 * Response: { posts: [ { id, mediaType, mediaUrl, thumbnailUrl, permalink, caption, timestamp } ] }
 * Cached at the Vercel CDN for 10 minutes.
 */

const GRAPH_API = 'https://graph.facebook.com/v22.0';
const DEFAULT_ACCOUNT_ID = '17841477346182810'; // an account ID is an identifier, not a secret
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const POST_LIMIT = 12;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const accountId = process.env.INSTAGRAM_ACCOUNT_ID || DEFAULT_ACCOUNT_ID;

  if (!token) {
    console.error('[ig-feed] INSTAGRAM_ACCESS_TOKEN env var not set');
    return res.status(500).json({ error: 'Instagram feed not configured.' });
  }

  try {
    const url = new URL(`${GRAPH_API}/${accountId}/media`);
    url.searchParams.set('fields', FIELDS);
    url.searchParams.set('limit', String(POST_LIMIT));
    url.searchParams.set('access_token', token);

    const igRes = await fetch(url.toString());
    if (!igRes.ok) {
      const err = await igRes.json().catch(() => ({}));
      // Details are logged server-side only (Vercel → Logs), not sent to visitors.
      console.error('[ig-feed] Instagram API error:', JSON.stringify(err?.error || err));
      return res.status(502).json({ error: 'Could not fetch Instagram posts.' });
    }

    const { data = [] } = await igRes.json();

    const posts = data
      .filter((i) => ['IMAGE', 'CAROUSEL_ALBUM', 'VIDEO'].includes(i.media_type))
      .map((i) => {
        // For videos/reels media_url is the video file, so use the thumbnail as the image.
        const image = i.media_type === 'VIDEO' ? i.thumbnail_url : i.media_url || i.thumbnail_url;
        return {
          id: i.id,
          mediaType: i.media_type,
          mediaUrl: image || null,
          thumbnailUrl: i.thumbnail_url || image || null,
          permalink: i.permalink,
          caption: (i.caption || '').slice(0, 220),
          timestamp: i.timestamp,
        };
      })
      .filter((p) => p.mediaUrl);

    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
    return res.status(200).json({ posts });
  } catch (err) {
    console.error('[ig-feed] Unexpected error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}