/**
 * Compresses raster image uploads in the browser to WebP/JPEG so base64 payloads
 * stay small (~40-100 KB) instead of multi-megabyte PNGs.
 */
export function readCompressedImageAsDataUrl(file, { maxDim = 1000, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (
        typeof rawDataUrl !== 'string' ||
        file.type === 'image/svg+xml' ||
        file.size <= 80 * 1024
      ) {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;
        if (!width || !height) {
          resolve(rawDataUrl);
          return;
        }

        const scale = Math.min(1, maxDim / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const webp = canvas.toDataURL('image/webp', quality);
        if (webp.startsWith('data:image/webp') && webp.length < rawDataUrl.length) {
          resolve(webp);
          return;
        }

        const jpeg = canvas.toDataURL('image/jpeg', quality);
        resolve(jpeg.length < rawDataUrl.length ? jpeg : rawDataUrl);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
