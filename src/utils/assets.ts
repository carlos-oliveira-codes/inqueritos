/**
 * Resolve caminhos relativos em `public/` usando `import.meta.env.BASE_URL`
 * para que arquivos JSON e imagens funcionem tanto no `npm run dev` quanto no
 * `npm run build` (incluindo deploys sob subcaminhos).
 * URLs absolutas (`http:`, `https:`, `data:`, `blob:`) são preservadas intactas.
 */
export function resolvePublicUrl(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^(?:https?:|data:|blob:|\/\/)/i.test(trimmed)) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL ?? '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = trimmed.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
