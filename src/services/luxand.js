const LUXAND_TOKEN = import.meta.env.VITE_LUXAND_TOKEN; // ponlo en tu .env

export async function similarity(faceBlob1, faceBlob2) {
  const headers = new Headers();
  headers.append("token", LUXAND_TOKEN);

  const form = new FormData();
  form.append("face1", faceBlob1, "face1.jpg");
  form.append("face2", faceBlob2, "face2.jpg");

  const res = await fetch("https://api.luxand.cloud/photo/similarity", {
    method: "POST",
    headers,
    body: form,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `Luxand HTTP ${res.status}`);
  }
  return data;
}
