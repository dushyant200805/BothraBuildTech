export function getPublicWebsiteUrl(subPath = '') {
  if (typeof window !== 'undefined') {
    if (window.location.port === '5174') {
      const cleanSub = subPath ? (subPath.startsWith('/') ? subPath : `/${subPath}`) : '';
      return `http://localhost:5173${cleanSub}`;
    }
    const adminIndex = window.location.pathname.indexOf('/admin');
    const folderBase = adminIndex !== -1 ? window.location.pathname.substring(0, adminIndex) : '';
    const cleanSub = subPath ? (subPath.startsWith('/') ? subPath : `/${subPath}`) : '/';
    return `${window.location.origin}${folderBase}${cleanSub}`;
  }
  return subPath || '/';
}

const MISSING_IMAGE_ALIASES = {
  '/reception-lounge-interior.jpg': '/architecture-curved-white-facade.jpg',
  '/courtyard-walkway-perspective.jpg': '/garden-pavilion-reflection.jpg',
};

export function resolveImageUrl(url) {
  if (!url) return '';
  const normalized = MISSING_IMAGE_ALIASES[url] || url;
  if (normalized.startsWith('http://') || normalized.startsWith('https://') || normalized.startsWith('data:')) {
    return normalized;
  }
  return getPublicWebsiteUrl(normalized);
}
