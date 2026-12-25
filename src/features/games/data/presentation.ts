import type { GameSlug, Label } from './catalog';

type GamePresentation = {
  /** Learning-star award per completed level; omitted keeps existing game rewards. */
  world: Label;
  description: Label;
  levels: [Label, Label, Label];
  /**
    หน้าแนะนำเกมแบบ "หุ่นยนต์สอนด้วยเสียง" แทนการอ่านข้อความยาวๆ
    ใส่แล้วหน้าแนะนำจะตัดคำโปรย คำอธิบาย และป้ายชื่อโลกออก เหลือคำสั่งบรรทัดเดียว
    แล้วให้หุ่นยนต์พูดสอนวิธีเล่นจากไฟล์ /audio/th/howto-<slug>.mp3 ก่อนปุ่มเริ่มเล่นจะโผล่
    เปิดทีละเกมโดยเจ้าของโปรเจกต์ ไม่เปิดพร้อมกันทั้งแปดเกม
  */
  scenicIntro?: boolean;
  voiceIntro?: boolean;
  /** คลิปสอนเล่นชุดใหม่เมื่อวิธีเล่นเปลี่ยน ไม่ใส่ = howto-<slug> */
  howtoClip?: string;
  /** ภาพตัวอย่างของแต่ละด่านบนการ์ดเลือกด่าน (ตอนนี้ใช้กับจิ๊กซอว์: ภาพบนจิ๊กซอว์ + เส้นตัดชิ้นของด่านนั้น) */
  levelArt?: { src: string; columns: number; rows: number; label: Label }[];
  /** เกมพูดบทของตัวเอง: ตอนเริ่ม (เช่น นับถอยหลัง) GameShell ไม่อ่านคำสั่งทับ และหน้าผลลัพธ์เล่นแค่เสียงเอฟเฟค ไม่พูดคำชมทับ */
  ownVoice?: boolean;
  /**
    เล่นต่อกันเป็นเส้นทาง ไม่มีการ์ดเลือกด่าน: ผ่านด่านแล้วไปด่านต่อไปทันที (ฉากใหม่ ยากขึ้น)
    เปิดหน้าเกมใหม่จะต่อจากด่านถัดจากที่ผ่านล่าสุด ผ่านครบทุกด่านแล้วเริ่มด่านแรกใหม่
    เจ้าของโปรเจกต์สั่งให้เขาวงกตแสงเป็นแบบนี้ (1 ต.ค. 2026)
  */
  journey?: boolean;
  /**
    กดเล่นบนจอสัมผัสแล้วเต็มจอ + ล็อกแนวนอน (engine/fullscreen.ts) ออกจากเกมแล้วคืนจอปกติ
    เปิดเฉพาะเกมที่มี layout แนวนอนบนมือถือแล้ว ทีละเกม หลังเจ้าของโปรเจกต์ตรวจ
  */
  fullscreen?: boolean;
  /** Opt-in viewport layout; does not change games that retain the original shell. */
  landscapeBoard?: boolean;
  /** จำนวนด่านที่เปิดให้เลือกจริง ไม่ใส่ = ครบสามด่าน */
  levelCount?: 1 | 2 | 3;
  starsPerLevel?: 1 | 2 | 3;
  destinations: Label;
  pieces: Label;
};

export const gamePresentation: Record<GameSlug, GamePresentation> = {
  'canal-lock': {
    scenicIntro: true, landscapeBoard: true, fullscreen: true,
    world: { th: 'ท่าเรือสองระดับ', en: 'The Canal Lift' },
    description: { th: 'แตะหรือหมุนวงล้อฟ้าเพื่อเติมน้ำ ดึงห่วงส้มเพื่อปล่อยน้ำ พอน้ำตรงขีดทอง ให้โยกคันโยกทองข้างประตู', en: 'Turn the blue wheel to fill, or pull the orange ring to drain. When the water meets the gold mark, move the gold gate lever. You can tap each part, too.' },
    levels: [{ th: 'พาเรือขึ้น', en: 'Lift the boat' }, { th: 'ลงสู่ท่าล่าง', en: 'Sail down' }, { th: 'รับเรือท่าล่าง', en: 'Pick up below' }],
    destinations: { th: 'ท่าเรือ', en: 'Harbour' }, pieces: { th: 'ประตูน้ำ', en: 'Canal lock' },
  },
  'sandcastle': {
    scenicIntro: true, landscapeBoard: true, fullscreen: true,
    world: { th: 'หาดปราสาททราย', en: 'Sandcastle Beach' },
    description: { th: 'รดน้ำให้ทรายชื้น ตบกองทราย 3 ที แล้วปาดให้มน คว่ำพิมพ์บนหาดและเลือกธงของหนู', en: 'Moisten the sand, pat it three times and smooth it into shape. Turn out the mould on the beach and choose your flag.' },
    levels: [{ th: 'หอคอยแรก', en: 'First tower' }, { th: 'ประตูหอคู่', en: 'Twin towers' }, { th: 'ปราสาทยอดธง', en: 'The high keep' }],
    destinations: { th: 'ลานก่อปราสาท', en: 'Building plot' }, pieces: { th: 'พิมพ์ทราย', en: 'Sand mould' },
  },
  'marble-run': {
    scenicIntro: true, landscapeBoard: true, fullscreen: true,
    world: { th: 'สะพานฟ้าลูกแก้ว', en: 'Marble Skyway' }, description: { th: 'ลองแตะคันโยกสีแดงให้รางหันไปหาดาว แล้วกดปล่อย ดูแผ่นใต้ลูกแก้วเปิดออก', en: 'Tap the red lever toward the star. Press release and watch the plates open.' },
    levels: [{ th: 'อ่าวกังหัน', en: 'Windmill Bay' }, { th: 'ผากังหันน้ำ', en: 'Copper Falls' }, { th: 'ยอดผาผลึก', en: 'Crystal Spires' }],
    destinations: { th: 'ถ้วย', en: 'Cup' }, pieces: { th: 'ราง', en: 'Ramp' },
  },
  'track-builder': {
    scenicIntro: true,
    landscapeBoard: true, fullscreen: true,
    world: { th: 'รถไฟข้ามหุบเขา', en: 'Valley Express' },
    description: { th: 'ดูช่องสีทองบนสะพาน แล้วแตะรางบนรถเข็นที่มีรูปพอดีกับช่องนั้น', en: 'Look at the golden gap on the bridge. Tap the matching track on the cart.' },
    levels: [{ th: 'ทุ่งสน', en: 'Pine Valley' }, { th: 'ผาแดง', en: 'Red Canyon' }, { th: 'ยอดหิมะ', en: 'Snow Summit' }],
    destinations: { th: 'สถานีปลายทาง', en: 'Destination station' }, pieces: { th: 'ชิ้นราง', en: 'Track pieces' },
  },
  'block-builders': {
    fullscreen: true, landscapeBoard: true, voiceIntro: true, ownVoice: true, journey: true, starsPerLevel: 1,
    world: { th: 'เกาะช่างสร้างบ้าน', en: 'Block Builders Island' },
    description: { th: 'ดูรูปทรงและสี ต่อฐานก่อนวางชั้นบน', en: 'Match shapes and colors. Build supports before the top.' },
    levels: [{ th: 'บ้านน้อย', en: 'Little houses' }, { th: 'ประตูโค้ง', en: 'Arched doorways' }, { th: 'อาคารสองชั้น', en: 'Two-storey buildings' }],
    destinations: { th: 'ช่องเงาแบบบ้าน', en: 'Building outlines' }, pieces: { th: 'บล็อกไม้', en: 'Wooden blocks' },
  },
  'balance-scale': {
    fullscreen: true, landscapeBoard: true, voiceIntro: true, howtoClip: 'howto-balance-scale-2', ownVoice: true, journey: true, starsPerLevel: 1,
    world: { th: 'เกาะตาชั่งสมดุล', en: 'Balance Scale Island' },
    description: { th: 'นับจุด รวมบล็อก แล้วเปรียบเทียบน้ำหนัก', en: 'Count dots, add blocks and compare weights.' },
    levels: [{ th: 'นับบล็อก', en: 'Count blocks' }, { th: 'รวมหน่วย', en: 'Add weights' }, { th: 'เปรียบเทียบ', en: 'Compare weights' }],
    destinations: { th: 'จานตาชั่ง', en: 'Weighing pans' }, pieces: { th: 'บล็อกน้ำหนัก', en: 'Weight blocks' },
  },
  'coin-box': {
    scenicIntro: true, howtoClip: 'howto-coin-box-2', landscapeBoard: true, fullscreen: true, ownVoice: true, journey: true, starsPerLevel: 1,
    world: { th: 'โรงนับเหรียญกังหันทอง', en: 'The Golden Coin Mill' },
    description: { th: 'หมุนล้อเติมเหรียญบนราง แล้วเปิดรางให้เหรียญไหลลงกล่องจนได้จำนวนที่ขอ', en: 'Turn the wheel to load coins. Open the gate and count them into the box.' },
    levels: [{ th: 'นับ 1–3', en: 'Count 1–3' }, { th: 'นับ 1–5', en: 'Count 1–5' }, { th: 'นับ 1–10', en: 'Count 1–10' }],
    destinations: { th: 'ช่องหยอดเหรียญ', en: 'Coin slot' }, pieces: { th: 'เหรียญทอง', en: 'Gold coins' },
  },
  'bead-lacing': {
    voiceIntro: true, journey: true, starsPerLevel: 1,
    // เต็มจอ + ล็อกแนวนอนบนจอสัมผัสแบบเกมเก็บแสง (เจ้าของโปรเจกต์สั่ง 8 พ.ย. 2026)
    fullscreen: true, landscapeBoard: true,
    world: { th: 'เกาะร้อยลูกปัด', en: 'Bead Workshop Island' },
    description: { th: 'ดูสีและรูปทรง แล้วร้อยตามแบบ', en: 'Look at the colors and shapes, then lace the pattern.' },
    levels: [{ th: 'ร้อย 3 เม็ด', en: 'Lace three beads' }, { th: 'ร้อย 5 เม็ด', en: 'Lace five beads' }, { th: 'ต่อแบบซ้ำ', en: 'Continue a repeating pattern' }],
    destinations: { th: 'ปลายเชือก', en: 'Cord tip' }, pieces: { th: 'ถาดลูกปัด', en: 'Bead tray' },
  },
  'color-match': {
    scenicIntro: true,
    landscapeBoard: true,
    fullscreen: true,
    world: { th: 'อ่าวประภาคาร', en: 'Lighthouse Bay' },
    description: { th: 'ดูสีใบเรือ แล้วแตะประภาคารสีเดียวกันเพื่อพาเรือเข้าท่า', en: 'Look at the sail. Tap the lighthouse of the same color to bring the boat home.' },
    levels: [{ th: '2 สี', en: '2 colors' }, { th: '3 สี', en: '3 colors' }, { th: '4 สี', en: '4 colors' }],
    destinations: { th: 'เลือกประภาคาร', en: 'Pick a lighthouse' }, pieces: { th: 'ใบเรือ', en: 'Sail' },
  },
  'shape-match': {
    landscapeBoard: true,
    fullscreen: true,
    world: { th: 'ห้องของเล่นรูปทรง', en: 'The Shape Studio' },
    description: { th: 'ดูขอบรูป แล้วหาช่องที่พอดีกัน', en: 'Look at the outline. Find a perfect fit.' },
    voiceIntro: true,
    // เกมนี้มีด่านเดียว ใช้ครบห้ารูปทรงเสมอ เพราะแผ่นฐานวาดหลุมมาครบห้าหลุม
    levelCount: 1,
    levels: [{ th: '5 รูปทรง', en: 'Five shapes' }, { th: '5 รูปทรง', en: 'Five shapes' }, { th: '5 รูปทรง', en: 'Five shapes' }],
    destinations: { th: 'รูปนี้ลงช่องไหนดี?', en: 'Find the matching outline' }, pieces: { th: 'ชิ้นรูปทรงของเรา', en: 'Our shape pieces' },
  },
  memory: {
    fullscreen: true, landscapeBoard: true,
    world: { th: 'ลานสมบัติความจำ', en: 'The Memory Treasury' },
    description: { th: 'เปิดทีละสองภาพ แล้วตามหาคู่ของมัน', en: 'Reveal two treasures and find their pair.' },
    levels: [{ th: '6 ใบ · 3 คู่', en: '6 cards · 3 pairs' }, { th: '12 ใบ · 6 คู่', en: '12 cards · 6 pairs' }, { th: '16 ใบ · 8 คู่', en: '16 cards · 8 pairs' }],
    destinations: { th: 'สมบัติที่ซ่อนอยู่', en: 'Hidden treasures' }, pieces: { th: 'เปิดภาพหาคู่', en: 'Reveal a pair' },
  },
  puzzle: {
    fullscreen: true, landscapeBoard: true,
    world: { th: 'ช่างต่อเมืองน้อย', en: 'The Little City Builders' },
    description: { th: 'ต่อทีละชิ้น ให้เมืองสวยกลับมาครบ', en: 'Build a beautiful little city, piece by piece.' },
    levels: [{ th: '4 ชิ้น', en: '4 pieces' }, { th: '6 ชิ้น', en: '6 pieces' }, { th: '9 ชิ้น', en: '9 pieces' }],
    // ภาพบนจิ๊กซอว์ของแต่ละด่าน (ที่เดียวที่กำหนด) — เกมจริง (PuzzleBoard) กับการ์ดเลือกด่านใช้ร่วมกัน
    levelArt: [{ src: '/games/puzzle/picture-1.webp', columns: 2, rows: 2, label: { th: 'จันทร์เสี้ยว ดาว ต้นอินทผลัม และอาคารโดมฟ้า', en: 'A crescent, a star, a date palm and a blue dome' } }, { src: '/games/puzzle/picture-2.webp', columns: 3, rows: 2, label: { th: 'สวนน้ำพุโอเอซิส', en: 'An oasis fountain garden' } }, { src: '/games/puzzle/courtyard.webp', columns: 3, rows: 3, label: { th: 'ลานมัสยิดโดมทอง', en: 'A golden-dome masjid courtyard' } }],
    destinations: { th: 'มาสร้างภาพนี้ด้วยกัน', en: 'Let’s build this picture' }, pieces: { th: 'ชิ้นภาพที่รอเราอยู่', en: 'Your picture pieces' },
  },
  'arabic-match': {
    scenicIntro: true, howtoClip: 'howto-arabic-match-2',
    landscapeBoard: true,
    fullscreen: true,
    world: { th: 'โรงพิมพ์อักษรอาหรับ', en: 'The Arabic Letterpress' },
    description: { th: 'ดูอักษรบนขาตั้ง หมุนแม่พิมพ์ให้ตรง แล้วโยกคันพิมพ์', en: 'Look at the sample, turn the matching die into place and pull the lever.' },
    levels: [{ th: 'สองตัวแรกในชุด', en: 'First two letters' }, { th: 'สองตัวหลังในชุด', en: 'Last two letters' }, { th: 'ครบสี่ตัวในชุด', en: 'All four letters' }],
    destinations: { th: 'บ้านของอักษร', en: 'Letter homes' }, pieces: { th: 'เลือกบล็อกอักษร', en: 'Pick a letter block' },
  },
  sequence: {
    landscapeBoard: true,
    fullscreen: true,
    world: { th: 'เกาะนักเรียงตัวน้อย', en: 'Little Builders Island' },
    voiceIntro: true,
    description: { th: 'พาของเล่นขึ้นเกาะ เรียงขนาด จำนวน และความสูงจากน้อยไปมาก', en: 'Bring the toys to the island. Order their size, number and height.' },
    levels: [{ th: 'เล็ก → ใหญ่', en: 'Small to large' }, { th: 'น้อย → มาก', en: 'Count 1 to 4' }, { th: 'เตี้ย → สูง', en: 'Short to tall' }],
    destinations: { th: 'เรียงไปตามทาง', en: 'Follow the trail' }, pieces: { th: 'ชิ้นไหนมาก่อนนะ?', en: 'Which comes first?' },
  },
  'find-object': {
    scenicIntro: true, howtoClip: 'howto-find-object-2',
    landscapeBoard: true,
    fullscreen: true,
    world: { th: 'กล้องส่องหอสมบัติ', en: 'The Discovery Gallery' },
    description: { th: 'ดูคำใบ้ เลื่อนกล้องไปตามตู้จัดแสดง แล้วถ่ายภาพของที่ตามหา', en: 'Follow the clue, slide the camera along the cases and photograph your find.' },
    levels: [{ th: 'ตามหาภาพ', en: 'Picture hunt' }, { th: 'ตามหาเงา', en: 'Shadow hunt' }, { th: 'ไขปริศนา', en: 'Riddle hunt' }],
    destinations: { th: 'ลองมองในสวน', en: 'Explore the garden' }, pieces: { th: 'ตามหาภาพนี้', en: 'Find this treasure' },
  },
  'light-maze': {
    world: { th: 'เกาะเขาวงกตแสง', en: 'Light Maze Island' },
    description: { th: 'พาหุ่นลูกกลมเก็บเม็ดแสงให้ครบ เลือกทางหลบเพื่อนหุ่นยนต์ ใช้ดาว นาฬิกา โล่ และประตูวาร์ปช่วย', en: 'Guide the round robot to every light. Find a way around the robot friends with stars, clocks, shields and portals.' },
    ownVoice: true,
    journey: true,
    fullscreen: true,
    levels: [{ th: 'เมืองแสงสี', en: 'Neon Courtyard' }, { th: 'สวนคริสตัล · เพื่อน 2 ตัว', en: 'Crystal Grove · 2 friends' }, { th: 'ลานลอยฟ้า · เพื่อน 3 ตัว', en: 'Sky Ruins · 3 friends' }],
    destinations: { th: 'เม็ดแสงบนเกาะ', en: 'Lights on the island' }, pieces: { th: 'พาหุ่นลูกกลมเดิน', en: 'Move the round robot' },
  },
  sort: {
    scenicIntro: true, howtoClip: 'howto-sort-2',
    landscapeBoard: true,
    fullscreen: true,
    world: { th: 'ท่าเรือเครนจิ๋ว', en: 'Little Crane Quay' },
    description: { th: 'ดูของที่เครนยกอยู่ ขับไปเหนือรถที่ป้ายตรงกัน แล้วหย่อนของ', en: 'Look at the cargo. Drive above the matching wagon and lower the hook.' },
    levels: [{ th: 'แยกตามสี', en: 'Sort by color' }, { th: 'แยกตามรูป', en: 'Sort by shape' }, { th: 'แยกตามขนาด', en: 'Sort by size' }],
    destinations: { th: 'ตะกร้าของแต่ละกลุ่ม', en: 'A basket for each group' }, pieces: { th: 'ช่วยจัดของเล่นกัน', en: 'Let’s sort our toys' },
  },
};
