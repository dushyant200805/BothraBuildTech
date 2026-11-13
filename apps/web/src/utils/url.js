export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (typeof window !== 'undefined') {
    const parts = window.location.pathname.split('/').filter(Boolean);
    const topLevelRoutes = ['about-us', 'founders', 'projects', 'businesses', 'other-businesses', 'contact', 'legal', 'privacy-policy', 'terms-of-use', 'preview', 'admin', 'apps', 'assets'];
    const basePath = (parts.length > 0 && !topLevelRoutes.includes(parts[0])) ? `/${parts[0]}` : '';
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    return `${window.location.origin}${basePath}${cleanUrl}`;
  }
  return url;
}
