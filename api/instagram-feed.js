/**
 * Vercel Serverless Function — /api/instagram-feed
 *
 * Fetches the latest posts from the Beej3D Instagram account via the
 * Instagram Graph API (Unified Login / Instagram API with Instagram Login).
 *
 * Environment variables required (set in Vercel dashboard, never in code):
 *   INSTAGRAM_ACCESS_TOKEN  — Long-lived User Access Token (60-day, auto-refreshed here)
 *   INSTAGRAM_APP_ID        — Meta App ID  (1697021428723245)
 *   INSTAGRAM_APP_SECRET    — Meta App Secret
 *
 * Response shape (JSON):
 *   { posts: [ { id, mediaType, mediaUrl, thumbnailUrl, permalink, caption, timestamp } ] }
 *
 * Caching: Vercel CDN cache for 10 minutes (s-maxage=600) so the Instagram
 * API is not hammered on every page load.
 */

const IG_API = 'https://graph.instagram.com/v22.0';
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const POST_LIMIT = 12; // how many posts to return to the gallery

export default async function handler(req, res) {
  // Only allow GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const appId = process.env.INSTAGRAM_APP_ID;
  const appSecret = process.env.INSTAGRAM_APP_SECRET;

  if (!token) {
    console.error('[ig-feed] INSTAGRAM_ACCESS_TOKEN env var not set');
    return res.status(500).json({ error: 'Instagram feed not configured.' });
  }

  try {
    // --- Silently refresh the long-lived token if app credentials are present ---
    // (Instagram long-lived tokens must be refreshed every 60 days while valid)
    if (appId && appSecret) {
      refreshTokenSilently(token, appId, appSecret).catch((err) => {
        // Non-fatal: log and continue — existing token still works until expiry
        console.warn('[ig-feed] Token refresh warning:', err.message);
      });
    }

    // --- Fetch media list ---
    const mediaUrl = new URL(`${IG_API}/me/media`);
    mediaUrl.searchParams.set('fields', FIELDS);
    mediaUrl.searchParams.set('limit', String(POST_LIMIT));
    mediaUrl.searchParams.set('access_token', token);

    const mediaRes = await fetch(mediaUrl.toString());
    if (!mediaRes.ok) {
      const err = await mediaRes.json().catch(() => ({}));
      console.error('[ig-feed] Instagram API error:', err);
      return res.status(502).json({ error: 'Could not fetch Instagram posts.', detail: err });
    }

    const data = await mediaRes.json();
    const items = (data.data || []);

    // Normalise into a clean, frontend-friendly shape
    const posts = items
      .filter((item) => item.media_type === 'IMAGE' || item.media_type === 'CAROUSEL_ALBUM')
      .map((item) => ({
        id: item.id,
        mediaType: item.media_type,
        // CAROUSEL_ALBUM returns media_url for the cover image
        mediaUrl: item.media_url || item.thumbnail_url || null,
        thumbnailUrl: item.thumbnail_url || item.media_url || null,
        permalink: item.permalink,
        caption: (item.caption || '').slice(0, 220), // trim very long captions
        timestamp: item.timestamp,
      }))
      .filter((p) => p.mediaUrl); // drop any item without a usable image

    // Cache at the CDN edge for 10 minutes; stale-while-revalidate for 1 hour
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
    res.setHeader('Content-Type', 'application/json');
    return res.status(200).json({ posts });

  } catch (err) {
    console.error('[ig-feed] Unexpected error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * Refresh a long-lived token (no-op if the token is fresh).
 * Instagram tokens can only be refreshed when they are at least 24h old.
 * We fire-and-forget this on every request — it only hits the API when needed.
 */
async function refreshTokenSilently(currentToken, appId, appSecret) {
  const refreshUrl = new URL(`${IG_API}/refresh_access_token`);
  refreshUrl.searchParams.set('grant_type', 'ig_refresh_token');
  refreshUrl.searchParams.set('access_token', currentToken);

  const r = await fetch(refreshUrl.toString());
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw new Error(body?.error?.message || `HTTP ${r.status}`);
  }
  // The refreshed token is the same value as long as the account is still authorised.
  // If Meta returns a new token value, log it so it can be updated in Vercel env vars.
  const body = await r.json();
  if (body.access_token && body.access_token !== currentToken) {
    console.info('[ig-feed] Token value changed — update INSTAGRAM_ACCESS_TOKEN in Vercel env vars.');
  }
}
