/**
 * One-off: pulls primary product images from krishnaayurved.com (Shopify products.json).
 * Run: node scripts/download-krishna-images.mjs
 */
import fs from "fs";
import https from "https";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "../public/images/products/krishna");

const rows = [
  { id: 1, title: "Diabic Care Juice" },
  { id: 2, title: "She Care Juice" },
  { id: 3, title: "Cholesterol Care Juice" },
  { id: 4, title: "Freshoeaze Powder" },
  { id: 5, title: "Skin Glow Herbal Oil", useTitle: "Pure Neem Oil" },
  { id: 6, title: "Immunity Booster Tablet", useTitle: "Geloy Ghanvati Tablet" },
  { id: 7, title: "Acidity Care Juice" },
  { id: 8, title: "Fat Reducer Juice" },
  { id: 9, title: "Patharchatadi Swaras" },
  { id: 10, title: "Kanchnar Guggul" },
  { id: 11, title: "Skin & Pimple Care Juice" },
  { id: 12, title: "Kesh Arogyam Oil", useTitle: "Kesharogyam Hair Oil" },
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(
        url,
        {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; PharmaStorefront/1.0)",
            Accept: "application/json",
          },
        },
        (res) => {
          let data = "";
          res.on("data", (c) => (data += c));
          res.on("end", () => {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              reject(new Error(`Bad JSON from ${url}: ${String(e)}`));
            }
          });
        },
      )
      .on("error", reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(
        url,
        {
          headers: { "User-Agent": "Mozilla/5.0 (compatible; PharmaStorefront/1.0)" },
        },
        (res) => {
          if (res.statusCode === 301 || res.statusCode === 302) {
            const loc = res.headers.location;
            file.close();
            fs.unlink(dest, () => {});
            if (!loc) return reject(new Error("Redirect without location"));
            return resolve(downloadFile(loc, dest));
          }
          if (res.statusCode !== 200) {
            file.close();
            fs.unlink(dest, () => {});
            return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          }
          res.pipe(file);
          file.on("finish", () => file.close(() => resolve()));
        },
      )
      .on("error", (err) => {
        file.close();
        fs.unlink(dest, () => {});
        reject(err);
      });
  });
}

async function loadAllProducts() {
  let all = [];
  let page = 1;
  for (;;) {
    const data = await fetchJson(
      `https://krishnaayurved.com/collections/all/products.json?limit=250&page=${page}`,
    );
    if (!data.products?.length) break;
    all = all.concat(data.products);
    page += 1;
    if (page > 20) break;
  }
  return all;
}

function sizedUrl(src) {
  const u = new URL(src);
  u.searchParams.set("width", "900");
  return u.toString();
}

function extFromUrl(src) {
  const base = src.split("?")[0].toLowerCase();
  if (base.endsWith(".png")) return "png";
  if (base.endsWith(".webp")) return "webp";
  return "jpg";
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const products = await loadAllProducts();
  const byTitle = new Map(products.map((p) => [p.title, p]));

  for (const row of rows) {
    const lookup = row.useTitle ?? row.title;
    const p = byTitle.get(lookup);
    if (!p?.images?.[0]?.src) {
      console.error("Missing product:", lookup);
      process.exitCode = 1;
      continue;
    }
    const src = sizedUrl(p.images[0].src);
    const ext = extFromUrl(p.images[0].src);
    const dest = path.join(outDir, `${row.id}.${ext}`);
    console.log(row.id, row.title, "->", lookup, "->", dest);
    await downloadFile(src, dest);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
