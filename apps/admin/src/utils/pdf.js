// Client-side PDF compression for brochure uploads.
//
// Big architectural PDFs easily exceed the hosting request-body limit when sent
// as base64. To keep uploads reliable we re-render each page to a downscaled
// JPEG and rebuild a smaller PDF. This rasterizes the pages (text is no longer
// selectable), which is fine for a visual brochure and gives large, predictable
// size reductions. pdfjs + pdf-lib are imported dynamically by the caller so they
// are only loaded when a PDF actually needs compressing.
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

function bytesToDataUri(bytes, mime = 'application/pdf') {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < arr.length; i += chunk) {
    binary += String.fromCharCode.apply(null, arr.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

export function readFileAsDataUri(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Could not read the file'));
    reader.readAsDataURL(file);
  });
}

async function renderToJpegPdf(data, { maxWidth, quality }) {
  const pdf = await pdfjsLib.getDocument({ data: data.slice(0) }).promise;
  try {
    const out = await PDFDocument.create();
    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const scale = base.width > maxWidth ? maxWidth / base.width : 1;
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      const jpegUrl = canvas.toDataURL('image/jpeg', quality);
      const jpegBytes = Uint8Array.from(atob(jpegUrl.split(',')[1]), (c) => c.charCodeAt(0));
      const img = await out.embedJpg(jpegBytes);
      const p = out.addPage([canvas.width, canvas.height]);
      p.drawImage(img, { x: 0, y: 0, width: canvas.width, height: canvas.height });
      canvas.width = 0;
      canvas.height = 0;
    }
    return await out.save();
  } finally {
    try { await pdf.destroy(); } catch { /* ignore */ }
  }
}

/**
 * Compress a PDF File under `targetBytes`, lowering resolution/quality in steps
 * until it fits (or the smallest achievable). Returns the result as a data URI.
 * @returns {Promise<{ dataUri: string, bytes: number, originalBytes: number }>}
 */
export async function compressPdfToDataUri(file, targetBytes) {
  const data = new Uint8Array(await file.arrayBuffer());
  const attempts = [
    { maxWidth: 1600, quality: 0.72 },
    { maxWidth: 1400, quality: 0.6 },
    { maxWidth: 1200, quality: 0.5 },
    { maxWidth: 1000, quality: 0.42 },
    { maxWidth: 860, quality: 0.38 },
  ];
  let best = null;
  for (const opt of attempts) {
    let bytes;
    try {
      bytes = await renderToJpegPdf(data, opt);
    } catch (err) {
      if (best) break;
      throw err;
    }
    if (!best || bytes.length < best.length) best = bytes;
    if (bytes.length <= targetBytes) break;
  }
  if (!best) throw new Error('PDF compression produced no output');
  return { dataUri: bytesToDataUri(best), bytes: best.length, originalBytes: file.size };
}
