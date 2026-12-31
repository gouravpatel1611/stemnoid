export const blobToAddress = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

async function open(src) {
  const img = new Image();
  try { img.src = src; await img.decode(); return img; }
  catch { throw new Error("That file could not be opened as an image. Use a JPG or PNG."); }
}
function draw(img, longest, quality) {
  const scale = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight)), canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise(done => canvas.toBlob(done, "image/jpeg", quality));
}

// Shrinks photos until they fit in one Firestore document (1 MB, and text form is a third larger).
// Drawing them again also removes the GPS location that phones store in photos.
const LIMIT = 650_000;
async function shrink(src) {
  const img = await open(src); let blob;
  for (const [longest, quality] of [[1800, .86], [1600, .8], [1400, .72], [1100, .7], [800, .65]]) {
    blob = await draw(img, longest, quality);
    if (blob.size <= LIMIT) break;
  }
  return blob;
}
export async function shrinkImage(file) {
  const src = URL.createObjectURL(file);
  try { return await shrink(src); } finally { URL.revokeObjectURL(src); }
}
// For images that are already data addresses, such as those in a backup
export const fitAddress = async address => (address.length * .75 <= LIMIT ? address : blobToAddress(await shrink(address)));
export const thumbnail = async address => blobToAddress(await draw(await open(address), 480, .7));
