/*
  ไอคอนบนหน้าจอมือถือ ("เพิ่มไปยังหน้าจอโฮม") จากครูนูรีตัวเดิม บนพื้นฟ้าของเว็บ
  maskable เว้นขอบ 20% เพราะ Android ตัดมุมเป็นวงกลม
  วิธีใช้: node scripts/make-app-icons.mjs
*/
import sharp from "sharp";
const sky = (size) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#4fa8e8"/><stop offset="1" stop-color="#cdeeff"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
for (const [file, size, share] of [["icon-192", 192, 0.94], ["icon-512", 512, 0.94], ["icon-maskable-512", 512, 0.72], ["apple-touch-icon", 180, 0.9]]) {
  const robot = await sharp("public/Character/welcome.webp").trim().resize(Math.round(size * share), Math.round(size * share), { fit: "contain", background: "#0000" }).toBuffer();
  await sharp(sky(size)).composite([{ input: robot }]).flatten({ background: "#4fa8e8" }).png({ palette: true, quality: 90 }).toFile(`public/icons/${file}.png`);
}
