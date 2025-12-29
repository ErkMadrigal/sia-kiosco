export async function urlToBlob(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`No pude descargar imagen: HTTP ${res.status}`);
  return await res.blob();
}

export function captureVideoFrameToBlob(videoEl, mime = "image/jpeg", quality = 0.92) {
  const canvas = document.createElement("canvas");
  const w = videoEl.videoWidth;
  const h = videoEl.videoHeight;

  if (!w || !h) throw new Error("La cámara aún no está lista (videoWidth/videoHeight=0).");

  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(videoEl, 0, 0, w, h);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

export function stopStream(stream) {
  if (!stream) return;
  stream.getTracks().forEach(t => t.stop());
}
