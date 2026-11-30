/**
 * Vercel Serverless Function — /api/instagram-feed
 *
 * Returns the latest posts from the Beej3D Instagram account
 * (Instagram API with Instagram Login).
 *
 * Environment variable (set in Vercel dashboard, never in code):
 *   INSTAGRAM_ACCESS_TOKEN — long-lived Instagram User access token
 *
 * Response: { posts: [ { id, mediaType, mediaUrl, thumbnailUrl, permalink, caption, timestamp } ] }
 *
 * Cached at the Vercel CDN for 10 minutes so the Instagram API isn't hit on every page load.
 */

const IG_API = 'https://graph.instagram.com/v22.0';
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const POST_LIMIT = 12;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    console.error('[ig-feed] INSTAGRAM_ACCESS_TOKEN env var not set');
    return res.status(500).json({ error: 'Instagram feed not configured.' });
  }

  try {
    const mediaUrl = new URL(`${IG_API}/me/media`);
    mediaUrl.searchParams.set('fields', FIELDS);
    mediaUrl.searchParams.set('limit', String(POST_LIMIT));
    mediaUrl.searchParams.set('access_token', token);

    // Run the token refresh alongside the media request and AWAIT it, because
    // serverless functions can be frozen once the response is sent, which would
    // cut off an un-awaited background request.
    const [mediaRes] = await Promise.all([
      fetch(mediaUrl.toString()),
      refreshToken(token),
    ]);

    if (!mediaRes.ok) {
      const err = await mediaRes.json().catch(() => ({}));
      // Log details server-side only; don't expose them to visitors.
      console.error('[ig-feed] Instagram API error:', JSON.stringify(err));
      return res.status(502).json({ error: 'Could not fetch Instagram posts.' });
    }

    const { data = [] } = await mediaRes.json();

    const posts = data
      .filter((i) => ['IMAGE', 'CAROUSEL_ALBUM', 'VIDEO'].includes(i.media_type))
      .map((i) => {
        // For videos/reels, media_url is the video file, so use the thumbnail as the image.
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

/**
 * Extends the long-lived token's 60-day life. Needs only the token (no app id/secret).
 * Fails harmlessly if the token is under 24h old. Never throws.
 */
async function refreshToken(token) {
  try {
    const url = new URL(`${IG_API}/refresh_access_token`);
    url.searchParams.set('grant_type', 'ig_refresh_token');
    url.searchParams.set('access_token', token);
    const r = await fetch(url.toString());
    if (!r.ok) {
      const body = await r.json().catch(() => ({}));
      console.warn('[ig-feed] Token refresh skipped:', body?.error?.message || `HTTP ${r.status}`);
      return;
    }
    const body = await r.json();
    if (body.access_token && body.access_token !== token) {
      console.info('[ig-feed] Token value changed. Update INSTAGRAM_ACCESS_TOKEN in Vercel.');
    }
  } catch (err) {
    console.warn('[ig-feed] Token refresh error:', err.message);
  }
}
