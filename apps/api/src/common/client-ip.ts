import type { Request } from 'express';

/**
 * The caller's IP for rate limiting and webhook audit rows. Behind Cloudflare
 * every request arrives from a Cloudflare address, so the real client is in a
 * header Cloudflare sets (CLIENT_IP_HEADER=cf-connecting-ip). Enable it only
 * when the API is reachable solely through Cloudflare: otherwise anyone could
 * send the header and pick their own IP.
 */
const CLIENT_IP_HEADER = process.env.CLIENT_IP_HEADER?.toLowerCase();

export function clientIp(request: Request): string {
  const forwarded = CLIENT_IP_HEADER
    ? request.header(CLIENT_IP_HEADER)
    : undefined;
  return forwarded ?? request.ip ?? 'unknown';
}
