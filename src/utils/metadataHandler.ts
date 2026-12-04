export interface MetadataRequest {
  url?: string;
}

export interface MetadataResponse {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
}

export interface LinkMetadataResult {
  success: 1;
  title: string;
  description: string;
  image: string;
  meta: {
    title: string;
    description: string;
    image?: { url: string };
  };
}

export function validatePublicHttpUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.')
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractLinkMetadata(html: string, targetUrl: string): LinkMetadataResult {
  const parsed = new URL(targetUrl);
  const pick = (prop: string) =>
    html.match(
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`,
        'i'
      )
    )?.[1] ||
    html.match(
      new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`,
        'i'
      )
    )?.[1] ||
    '';

  const title =
    pick('og:title') ||
    pick('twitter:title') ||
    html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ||
    parsed.hostname;

  const description =
    pick('og:description') || pick('twitter:description') || pick('description') || '';

  let image = pick('og:image') || pick('twitter:image') || '';
  if (image && !/^https?:\/\//i.test(image)) {
    try {
      image = new URL(image, parsed.origin).toString();
    } catch {
      image = '';
    }
  }

  return {
    success: 1,
    title,
    description,
    image,
    meta: {
      title,
      description,
      image: image ? { url: image } : undefined,
    },
  };
}

/**
 * Reusable Node/Connect/Express-compatible middleware for `/api/metadata` & `/api/fetchUrl`.
 * Can be mounted directly in Express (`app.use('/api/metadata', metadataHandler)`)
 * or Vite `server.middlewares.use('/api/metadata', metadataHandler)`.
 */
export async function metadataHandler(req: MetadataRequest, res: MetadataResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json');
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const target = reqUrl.searchParams.get('url')?.trim() || '';
    const parsed = validatePublicHttpUrl(target);
    if (!parsed) {
      res.statusCode = 400;
      res.end(JSON.stringify({ success: 0, error: 'Invalid or private URL' }));
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NextGenEditorBot/1.0)' },
    });
    clearTimeout(timer);

    const html = await response.text();
    const payload = extractLinkMetadata(html, parsed.toString());
    res.end(JSON.stringify(payload));
  } catch (err) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        success: 0,
        error: err instanceof Error ? err.message : 'Metadata fetch failed',
      })
    );
  }
}
