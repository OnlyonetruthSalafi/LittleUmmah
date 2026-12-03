/*
  แปลงภาพต้นฉบับที่วาดมาให้เป็นไฟล์ WebP ที่พร้อมเสิร์ฟจริง

  ต้นฉบับเป็น PNG ใบละ 1-2MB ซึ่งใหญ่เกินจะเก็บลง git และไม่จำเป็น
  เพราะภาพแสดงจริงเล็กกว่านั้นมาก WebP ยังคมบนจอความละเอียดสูงแต่เล็กลงราวสิบเท่า

  ต้นฉบับ .png ถูก .gitignore ไว้ ไฟล์ที่ commit จริงคือ .webp
  รันซ้ำได้ทุกครั้งที่มีภาพใหม่:  node scripts/optimize-images.mjs
*/
import { createHash } from "node:crypto";
import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { homeIslandNames, prepareHomeIsland, scanHomeAlpha } from "./home-island-alpha.mjs";

/* เกาะแสดงกว้างสุดราว 230px จึงพอที่ 900px สำหรับจอ 3x
   ส่วนพื้นหลังกินเต็มความกว้างจอ จึงต้องใหญ่กว่า
   หุ่นยนต์ในการ์ดช่วงวัยแสดงราว 112px จึงพอที่ 400px */
// Retired homepage PNGs are archived in output/home-2/unused-islands, outside JOBS.
const JOBS = [
  { dir: "public/games/vip/harbor", width: 1536, quality: 86 },
  { dir: "public/stories/little-bird", width: 1200, quality: 82 },
  { dir: "public/stories/palm-riddle", width: 1200, quality: 82 },
  { dir: "public/stories/mother-bird", width: 1200, quality: 82 },
  { dir: "public/stories/camel-complaint", width: 1200, quality: 82 },
  { dir: "public/stories/sea-plank", width: 1200, quality: 82 },
  { dir: "public/stories/visit-brother", width: 1200, quality: 82 },
  { dir: "public/stories/crying-trunk", width: 1200, quality: 82 },
  { dir: "public/stories/water-fingers", width: 1200, quality: 82 },
  { dir: "public/stories/talking-cow", width: 1200, quality: 82 },
  { dir: "public/stories/three-men", width: 1200, quality: 82 },
  { dir: "public/stories/gold-jar", width: 1200, quality: 82 },
  { dir: "public/stories/kind-merchant", width: 1200, quality: 82 },
  { dir: "public/stories/sulayman-judgment", width: 1200, quality: 82 },
  { dir: "public/stories/water-dog", width: 1200, quality: 82 },
  { dir: "public/stories/thorn-branch", width: 1200, quality: 82 },
  { dir: "public/stories/cloud-garden", width: 1200, quality: 82 },
  { dir: "public/languages", width: 1024, quality: 88 },
  { dir: "public/games/block-builders", width: 1000, quality: 88 },
  { dir: "public/brand", width: 800, quality: 90 },
  { dir: "public/games/balance-scale", width: 1000, quality: 88 },
  { dir: "public/games/coin-box", width: 1000, quality: 88 },
  { dir: "public/games/bead-lacing", width: 1100, quality: 88 },
  // Selected MEM-1 islands: keep source dimensions so measured cream bounds stay exact.
  { dir: "public/games/memory", width: 1400, quality: 88 },
  { dir: "public/games/shape/pastel", width: 900, quality: 88 },
  { dir: "public/stories/garden-owners", width: 1200, quality: 82 },
  { dir: "public/stories/two-gardens", width: 1200, quality: 82 },
  { dir: "public/games/sequence", width: 1100, quality: 88 },
  // หนังสือนิทาน: ภาพหน้าคู่แสดงกว้างสุด 1100px (ครึ่งละ ~550px) 1200 พอ และไฟล์เล็กลงราวครึ่ง ปกกว้าง 1024 อยู่แล้ว
  { dir: "public/stories/nuh", width: 1200, quality: 82 },
  { dir: "public/stories/gold-jar-paper", width: 1080, quality: 87 },
  { dir: "public/stories/gold-jar-paper/turns", width: 2400, quality: 81 },
  { dir: "public/stories/nuh-paper", width: 1080, quality: 87 },
  { dir: "public/stories/nuh-paper/turns", width: 2400, quality: 81 },
  { dir: "public/stories/yunus", width: 1200, quality: 82 },
  { dir: "public/stories/musa", width: 1200, quality: 82 },
  { dir: "public/stories/ants", width: 1200, quality: 82 },
  { dir: "public/stories/ibrahim-fire", width: 1200, quality: 82 },
  { dir: "public/stories/kaaba", width: 1200, quality: 82 },
  { dir: "public/stories/cave", width: 1200, quality: 82 },
  { dir: "public/stories/yusuf", width: 1200, quality: 82 },
  { dir: "public/games/classroom", width: 1920, quality: 82 },
  // โลโก้ผู้สนับสนุนใน Footer (แสดง ~76px, จอ 2x = 152) — IMG-7 วาดใหม่จากโลโก้ Shuhada ที่เจ้าของโปรเจกต์ให้มา
  { dir: "public/sponsors", width: 256, quality: 90 },
  { dir: "public/stories/shelf", width: 1400, quality: 84 },
  // หนังสือนิทานแบบสมจริง (docs/briefs/archive/CODEX_STORYBOOK_BRIEF.md): เล่มเปิดหน้าว่างแสดงกว้างสุด ~1250px คมบนจอ 2x ที่ 2400, กระดาษ/ลายปกใน 1024 ไม่ขยาย
  { dir: "public/stories/book", width: 2400, quality: 86 },
  { dir: "public/islands", width: 900, quality: 86 },
  { dir: "public/Character", width: 400, quality: 86 },
  { dir: "public/Character/run", width: 640, quality: 86, trim: true },
  // หุ่นหน้าตรงโบกมือ/ยืนถือจอย ต่อท้ายการวิ่งในหน้ารวมเกม — ไม่ trim สามเฟรมจะได้ตำแหน่งตรงกันเป๊ะ (ตัวหุ่นกึ่งกลางภาพ)
  { dir: "public/Character/greet", width: 640, quality: 86 },
  // ผองเพื่อนนูรี (IMG-8 เจ้าของโปรเจกต์อนุมัติ 9 พ.ย. 2026) — ทุกไฟล์สเกลเดียวกัน (นูรีอ้างอิง 829px บนแคนวาส 1024) ห้าม trim ไม่งั้นสัดส่วนความสูงเพี้ยน
  { dir: "public/Character/friends", width: 480, quality: 86 },
  // เกาะมารยาท: ภาพการ์ดแสดงกว้างสุด ~260px, ภาพเกาะหัวหน้า ~560px, ป้ายวัย ~60px (ภาพจาก Codex, docs/briefs/archive/CODEX_MORAL_BRIEF.md)
  { dir: "public/moral", width: 1100, quality: 84 },
  // หุ่นยนต์นำทางเกาะมารยาท สี่ท่า ไม่ trim ให้ตำแหน่งตรงกันทุกเฟรม แสดงกว้างสุด ~190px
  { dir: "public/moral/guide", width: 512, quality: 86 },
  // ฉากการ์ตูนครูนูรี (ทุกบท ตัวละครหุ่นยนต์ docs/briefs/archive/CODEX_MORAL_SCENES_BRIEF.md) แสดงกว้างสุด ~860px ในหน้าต่างการ์ตูน
  { dir: "public/moral/scenes", width: 1600, quality: 80 },
  // เกาะสำรวจโลก: การ์ดและภาพเกาะหัวหน้าแบบเดียวกับเกาะมารยาท, ฉากการ์ตูนถิ่นที่อยู่ของสัตว์ (docs/briefs/archive/CODEX_EXPLORE_BRIEF.md)
  // ภาพถ่ายสัตว์จริงใน public/explore/photos เป็น WebP จาก Wikimedia Commons อยู่แล้ว ไม่ผ่านขั้นนี้
  { dir: "public/faith", width: 1100, quality: 84 },
  { dir: "public/faith/scenes", width: 1536, quality: 80 },
  { dir: "public/explore", width: 1100, quality: 84 },
  { dir: "public/explore/scenes", width: 1600, quality: 80 },
  { dir: "public/BG", width: 1920, quality: 80 },
  { dir: "public/games/puzzle", width: 900, quality: 86 },
  { dir: "public/games/hub", width: 640, quality: 85 },
  { dir: "public/games/buttons-zips", width: 1120, quality: 83 },
  { dir: "public/games/canal-lock", width: 1120, quality: 83 },
  { dir: "public/games/sand-trails", width: 1120, quality: 83 },
  { dir: "public/games/sandcastle", width: 1120, quality: 83 },
  { dir: "public/games/marble-run", width: 1120, quality: 83 },
  { dir: "public/games/toy-machines", width: 1200, quality: 87 },
  { dir: "public/games/track-builder", width: 1280, quality: 84 },
  { dir: "public/games/color-match", width: 1280, quality: 90 },
  { dir: "public/games/common/objects", width: 320, quality: 86 },
  // ไอเท็มอัปเกรดร้านน้ำปั่น (VIP-2, Codex imagegen) แสดง 64px ในหน้าซื้อของ และ ~130px ในฉากร้าน
  { dir: "public/games/vip/shop", width: 384, quality: 88 },
  { dir: "public/games/vip/card", width: 1600, quality: 84 },
  // เกมสวนผัก (VIP-5, Codex imagegen): ของในฉากแสดงไม่เกิน ~200px ฉากหลังเต็มจอ
  { dir: "public/games/vip/garden", width: 384, quality: 88 },
  { dir: "public/games/vip/garden-bg", width: 1600, quality: 82 },
  // เกมร้านอาหาร (VIP-6, Codex imagegen): จานอาหารแสดงไม่เกิน ~160px ฉากหลังเต็มจอ
  { dir: "public/games/vip/restaurant", width: 384, quality: 88 },
  { dir: "public/games/vip/restaurant-bg", width: 1600, quality: 82 },
  { dir: "public/games/common/backgrounds", width: 1280, quality: 83 },
];


/*
  ลบดวงตาและจมูกของแมวในภาพพื้นหลังออก ตามข้อกำหนดข้อ 1.1 ใน AGENTS.md
  เด็กสองคนในภาพหันหลังอยู่แล้วจึงผ่าน ส่วนแมวหันหน้าเข้าหาคนดู

  วิธี: วางแผ่นสีขนแมวทับตำแหน่งตาและจมูกแล้วเบลอขอบเล็กน้อยให้กลืนกับขนรอบข้าง
  ค่าสีมาจากการสุ่มอ่านพิกเซลรอบดวงตาในภาพต้นฉบับจริง
  พิกัดอ้างอิงกับภาพต้นฉบับขนาด 1672x941 ถ้าเปลี่ยนภาพพื้นหลังต้องหาพิกัดใหม่
*/
const CAT_FACE_PATCH = {
  /*
    ผูกกับ sha256 ของไฟล์ต้นฉบับ ไม่ใช่ชื่อไฟล์
    ถ้าเช็คด้วยชื่อ ไฟล์ที่ตั้งชื่อต่างไปแม้แต่ตัวพิมพ์เล็ก-ใหญ่จะหลุดการลบหน้าแมวไปเงียบๆ
    และภาพคนละใบที่บังเอิญขนาดเท่ากันก็จะโดนทาสีทับผิดตำแหน่ง
  */
  sha256: "661ac3751c360cdcce2080a4a2e9853a019a3d907a8ba4ef06db993fafde8764",
  sourceWidth: 1672,
  sourceHeight: 941,
  svg: `<svg xmlns='http://www.w3.org/2000/svg' width='1672' height='941'>
    <defs>
      <filter id='soft' x='-60%' y='-60%' width='220%' height='220%'>
        <feGaussianBlur stdDeviation='1.1'/>
      </filter>
      <linearGradient id='fur' x1='0' y1='0' x2='0.3' y2='1'>
        <stop offset='0%' stop-color='#fdfaf5'/>
        <stop offset='60%' stop-color='#f8ece8'/>
        <stop offset='100%' stop-color='#f0dcd4'/>
      </linearGradient>
    </defs>
    <g filter='url(#soft)'>
      <ellipse cx='539.5' cy='784.5' rx='5.2' ry='5.6' fill='url(#fur)'/>
      <ellipse cx='545.2' cy='787.4' rx='3.6' ry='3.0' fill='#fbeef0'/>
    </g>
  </svg>`,
};

/*
  ภาพพื้นหลังที่ตรวจแล้วว่าไม่มีใบหน้ามนุษย์หรือสัตว์เลย จึงไม่ต้องทาทับอะไร
  ผูกกับ sha256 เหมือน CAT_FACE_PATCH ภาพที่เปลี่ยนแม้พิกเซลเดียวต้องตรวจใหม่
  - BGLower.png: เมืองลอยฟ้า เมฆ ดาวเคราะห์ จรวด ดาวเทียม — ตรวจทั้งสี่ส่วนของภาพแล้ว ไม่มีคนหรือสัตว์
*/
const REVIEWED_FACELESS_BG = new Set([
  "ff0c6ddbd035aa66b036fe4d5ed3b993bac5676c779ab4fcbcafc13ff2b19358",
]);

/*
  บันทึก sha256 ของภาพต้นฉบับทุกใบลง manifest ที่ commit จริง
  ต้นฉบับ .png ไม่ได้อยู่ใน git เพราะใหญ่มาก คนที่ clone ไปทำต่อจึงต้องขอไฟล์จากเจ้าของ
  manifest นี้ทำให้ตรวจได้ว่าไฟล์ที่ได้มาเป็นชุดเดียวกับที่ใช้สร้าง .webp ที่อยู่ใน repo หรือไม่
*/
const manifest = JSON.parse(await readFile('scripts/source-images.json', 'utf8'));

let before = 0;
let after = 0;

for (const job of JOBS) {
  if (process.argv[2] && job.dir !== process.argv[2]) continue;
  let files;
  try {
    files = (await readdir(job.dir)).filter((f) => /\.png$/i.test(f));
  } catch {
    console.log(`ข้าม ${job.dir} (ไม่มีโฟลเดอร์)`);
    continue;
  }
  if (files.length === 0) continue;

  console.log(`\n${job.dir}`);
  for (const file of files.sort()) {
    if (process.argv[3] && file !== process.argv[3]) continue;
    const src = path.join(job.dir, file);
    const out = path.join(job.dir, file.replace(/\.png$/i, "").toLowerCase() + ".webp");

    const srcSize = (await stat(src)).size;

    const bytes = await readFile(src);
    const digest = createHash("sha256").update(bytes).digest("hex");
    manifest[src.replaceAll("\\", "/")] = digest;

    const isHomeIsland = job.dir === "public/islands" && homeIslandNames.includes(file.replace(/\.png$/i, ""));
    const normalizeAlpha = isHomeIsland || job.dir === "public/languages";
    let pipeline = sharp(normalizeAlpha ? await prepareHomeIsland(bytes) : bytes);
    if (job.trim) pipeline = pipeline.trim({ threshold: 10 });
    const isBackgroundDir = job.dir === "public/BG";
    const isPatchTarget = digest === CAT_FACE_PATCH.sha256;

    /*
      ทุกไฟล์ในโฟลเดอร์พื้นหลังต้องเป็นภาพที่ผ่านการลบหน้าแมวแล้วเท่านั้น
      ถ้ามีภาพพื้นหลังใบใหม่เข้ามา ต้องหยุดให้คนตรวจก่อน ไม่ใช่ปล่อยผ่านเงียบๆ
    */
    if (isBackgroundDir && !isPatchTarget && !REVIEWED_FACELESS_BG.has(digest)) {
      throw new Error(
        `${src} ไม่ตรงกับภาพพื้นหลังที่ตรวจแล้ว (sha256 ${digest.slice(0, 12)}...)
` +
          `ถ้าเป็นภาพใหม่ ต้องตรวจว่ามีใบหน้ามนุษย์หรือสัตว์หรือไม่ หาพิกัดที่ต้องลบใหม่ แล้วอัปเดต CAT_FACE_PATCH ก่อน`,
      );
    }

    if (isPatchTarget) {
      const meta = await pipeline.metadata();
      if (
        meta.width !== CAT_FACE_PATCH.sourceWidth ||
        meta.height !== CAT_FACE_PATCH.sourceHeight
      ) {
        throw new Error(
          `${file} ขนาดเปลี่ยนเป็น ${meta.width}x${meta.height} — พิกัดที่ใช้ลบหน้าแมวไม่ตรงแล้ว`,
        );
      }
      pipeline = sharp(
        await sharp(bytes)
          .composite([{ input: Buffer.from(CAT_FACE_PATCH.svg), top: 0, left: 0 }])
          .png()
          .toBuffer(),
      );
      console.log("    (ลบตาและจมูกแมวออกแล้ว)");
    }

    pipeline = pipeline.resize(job.dir === 'public/games/bead-lacing' && !['island.png', 'tray.png', 'island-tilt.png'].includes(file) ? 320 : file === 'game-hub-bg.png' ? 1536 : job.dir === 'public/games/sequence' && file === 'block.png' ? 320 : job.width, null, { fit: "inside", withoutEnlargement: true });
    // Resampling can reintroduce alpha=254 deep inside a solid surface.
    // Normalize the final-resolution silhouette before lossless alpha encoding.
    if (normalizeAlpha) pipeline = sharp(await prepareHomeIsland(await pipeline.png().toBuffer()));
    await pipeline
      .webp({ quality: job.quality, effort: 6 })
      .toFile(out);
    if (normalizeAlpha) {
      const alpha = await scanHomeAlpha(out);
      if (!alpha.transparent || !alpha.opaque || alpha.interiorTranslucent) {
        throw new Error(`HOME-2 alpha scan failed: ${JSON.stringify(alpha)}`);
      }
      console.log(`    alpha: ${alpha.opaque} opaque, ${alpha.edge} edge, no translucent interior`);
    }
    const outSize = (await stat(out)).size;

    before += srcSize;
    after += outSize;
    console.log(
      `  ${file.padEnd(14)} ${(srcSize / 1024).toFixed(0).padStart(5)}KB -> ${(outSize / 1024).toFixed(0).padStart(4)}KB  ${path.basename(out)}`,
    );
  }
}

/*
  ฉบับตัดกลางของพื้นหลัง CSS สำหรับจอตั้ง (12 พ.ย. 2026 — ความเร็วหน้าเกม)
  background-size: cover บนกรอบแนวตั้งใช้แค่แถบกลางของภาพ จึงตัดจากภาพที่ย่อด้วยค่าเดียวกับไฟล์เต็ม (width/quality เดิม)
  พิกเซลที่เห็นเท่าเดิม แต่ไฟล์เล็กลงมาก ratio = กว้าง/สูง ของแถบที่เก็บ — ใช้ใน interiors.css และ games-hub.css
  สร้างเฉพาะส่วนนี้ (ไม่แตะ JOBS):  node scripts/optimize-images.mjs --crops-only
*/
const CROPS = [
  { src: "public/games/hub/game-hub-bg.png", width: 1536, quality: 85, outs: [["game-hub-bg-square.webp", 1], ["game-hub-bg-narrow.webp", 0.75]] },
];
for (const crop of CROPS) {
  if (process.argv[3] && path.posix.basename(crop.src) !== process.argv[3]) continue;
  if (process.argv[2] && process.argv[2] !== "--crops-only" && process.argv[2] !== path.posix.dirname(crop.src)) continue;
  const resized = await sharp(crop.src).resize(crop.width, null, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
  const { width, height } = await sharp(resized).metadata();
  for (const [name, ratio] of crop.outs) {
    const cropWidth = Math.round(height * ratio);
    const out = path.join(path.dirname(crop.src), name);
    await sharp(resized)
      .extract({ left: Math.round((width - cropWidth) / 2), top: 0, width: cropWidth, height })
      .webp({ quality: crop.quality, effort: 6 })
      .toFile(out);
    console.log(`  crop ${name} ${cropWidth}x${height} ${((await stat(out)).size / 1024).toFixed(0)}KB`);
  }
}

await writeFile(
  "scripts/source-images.json",
  JSON.stringify(manifest, null, 2) + "\n",
  "utf8",
);

console.log(
  `\nรวม ${(before / 1024 / 1024).toFixed(1)}MB -> ${(after / 1024 / 1024).toFixed(2)}MB (เหลือ ${((after / before) * 100).toFixed(0)}%)`,
);
console.log("บันทึก sha256 ของต้นฉบับไว้ที่ scripts/source-images.json");
