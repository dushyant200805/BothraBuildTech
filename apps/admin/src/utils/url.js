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

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return getPublicWebsiteUrl(url);
}
