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
