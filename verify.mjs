import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const fingerprint =
  "90:4C:06:9A:65:F7:53:82:2E:92:C9:99:FC:A6:FE:64:76:EE:C0:BC:16:22:44:3C:58:C8:2D:6E:41:BF:15:A7";
const assetLinks = JSON.parse(
  await readFile(new URL("./.well-known/assetlinks.json", import.meta.url), "utf8"),
);

assert.deepEqual(assetLinks, [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "no.momentsapp",
      sha256_cert_fingerprints: [fingerprint],
    },
  },
]);

for (const file of ["index.html", "404.html"]) {
  const html = await readFile(new URL(`./${file}`, import.meta.url), "utf8");
  assert.match(html, /play\.google\.com\/store\/apps\/details\?id=no\.momentsapp/);
  assert.match(html, /android/i);
}

const home = await readFile(new URL("./index.html", import.meta.url), "utf8");
const canonicals = [...home.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
assert.deepEqual(canonicals.map((match) => match[1]), ["https://moments.community/"]);

const fallback = await readFile(new URL("./404.html", import.meta.url), "utf8");
assert.match(fallback, /var STORE = isAndroid \? GOOGLE_PLAY : APP_STORE/);
assert.match(fallback, /window\.location\.href = STORE/);

console.log("Moments link contract verified.");
