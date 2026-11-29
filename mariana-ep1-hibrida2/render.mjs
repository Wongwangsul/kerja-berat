// Render penuh EP1 Palung Mariana VERSI HIBRIDA (animasi + footage asli) ke out/mariana-ep1-hibrida2.mp4
// Env: CHROME_BIN (opsional), CONCURRENCY (default 3)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, ensureBrowser } from "@remotion/renderer";
import { statSync } from "node:fs";
import path from "node:path";

const t0 = Date.now();
let browserExecutable = process.env.CHROME_BIN || undefined;
if (!browserExecutable) {
  await ensureBrowser();
  console.log("browser ensured (remotion default)");
}
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
console.log("bundle_s", ((Date.now() - t0) / 1000).toFixed(1));

const composition = await selectComposition({ serveUrl, id: "MarianaEP1Hibrida2", browserExecutable, chromiumOptions: { gl: "swangle" } });
console.log("comp", composition.id, composition.durationInFrames, "frames");
const t1 = Date.now();
let last = 0;
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: "out/mariana-ep1-hibrida2.mp4",
  scale: 1, browserExecutable, chromiumOptions: { gl: "swangle" },
  concurrency: Number(process.env.CONCURRENCY || 3), crf: 18,
  timeoutInMilliseconds: 1200000,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 2) { last = p; console.log("progress", p + "%", ((Date.now() - t1) / 1000).toFixed(0) + "s"); } },
});
console.log("DONE frames", composition.durationInFrames, "render_s", ((Date.now() - t1) / 1000).toFixed(1), "size", statSync("out/mariana-ep1-hibrida2.mp4").size);
console.log("ALL_DONE total_s", ((Date.now() - t0) / 1000).toFixed(1));
