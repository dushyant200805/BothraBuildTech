export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    const parts = window.location.pathname.split('/').filter(Boolean);
    if (parts.length > 0) {
      const cleanUrl = url.startsWith('/') ? url : `/${url}`;
      return `/${parts[0]}${cleanUrl}`;
    }
  }
  return url;
}

export function normalizeImageField(item, fallback = '') {
  if (!item) return fallback ? resolveImageUrl(fallback) : '';
  if (typeof item === 'string') return resolveImageUrl(item);
  const raw =
    item.image ||
    item.featuredImage ||
    item.featured_image ||
    item.coverImage ||
    item.data?.image ||
    item.data?.featuredImage ||
    item.data?.featured_image ||
    fallback ||
    '';
  return raw ? resolveImageUrl(raw) : '';
}
