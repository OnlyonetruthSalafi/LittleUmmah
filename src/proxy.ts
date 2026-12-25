import { NextResponse, type NextRequest } from "next/server";

/*
  เลือกภาษาจาก URL (คู่มือ Next: guides/internationalization + file-conventions/proxy)

  - rewrite ภายในจาก /learn/moral ไปที่ /th/learn/moral
    บน Vercel ทำที่นี่: คำขอเปลี่ยนหน้า (RSC) กลายเป็น /games.rsc ก่อนถึงกฎใน next.config.ts ซึ่งข้ามพาธที่มีนามสกุล
    จึงเคยได้ 404 แล้วทุกลิงก์โหลดใหม่ทั้งหน้า (ในเครื่องไม่เห็นอาการนี้)
    ในเครื่องใช้กฎใน next.config.ts: next start -H 127.0.0.1 จะ redirect วนถ้า rewrite จาก proxy
  - /th/... ที่พิมพ์เข้ามาตรงๆ -> redirect ไป URL ไม่มี prefix ให้มีที่อยู่เดียวต่อหน้า
  - /en/... ผ่านไปตรงๆ
  - เลือกภาษาให้อัตโนมัติเฉพาะหน้าแรก "/" และเฉพาะเมื่อเบราว์เซอร์ไม่มีภาษาไทยในรายการเลย
    ลิงก์หน้าด้านในที่พ่อแม่ส่งต่อกันใน LINE จะไม่ถูกเด้งไปภาษาอื่น ถ้าเคยเลือกภาษาเอง (คุกกี้ lu-lang) ใช้ตามนั้น
    ปิดไว้ (AUTO_SELECT = false) จนกว่าเนื้อหาอังกฤษครบ — เปิดเมื่อเจ้าของโปรเจกต์อนุมัติ

  Proxy จัดการ redirect ภาษาและลิงก์เดิมก่อนใช้ rewrite
*/
const AUTO_SELECT = false;
export const LANG_COOKIE = "lu-lang";

function prefersEnglish(request: NextRequest): boolean {
  const chosen = request.cookies.get(LANG_COOKIE)?.value;
  if (chosen) return chosen === "en";
  const accept = request.headers.get("accept-language");
  if (!accept) return false; // บอทค้นหาและเครื่องที่ไม่ส่งภาษา = ไทย
  const langs = accept.split(",").map((part) => part.split(";")[0].trim().toLowerCase());
  return !langs.some((l) => l === "th" || l.startsWith("th-"));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const retiredGame = pathname.match(/^\/(?:en\/|th\/)?games\/(buttons-zips|sand-trails)\/?$/);
  if (retiredGame) {
    const url = request.nextUrl.clone();
    const replacement = retiredGame[1] === "sand-trails" ? "sandcastle" : "canal-lock";
    url.pathname = (pathname.startsWith("/en/") ? "/en" : "") + "/games/" + replacement;
    return NextResponse.redirect(url, 308);
  }

  // Redirect before locale handling so Thai rewrites cannot hide the legacy URL.
  const legacy = pathname.match(/^(\/en|\/th)?\/learn\/arabic(\/.*)?$/);
  if (legacy) {
    const url = request.nextUrl.clone();
    url.pathname = `${legacy[1] === "/en" ? "/en" : ""}/learn/languages${legacy[2] ?? ""}`;
    // No fragment in Location: the browser inherits #kids / #juniors.
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  if (pathname === "/th" || pathname.startsWith("/th/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (AUTO_SELECT && pathname === "/" && prefersEnglish(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/en";
    return NextResponse.redirect(url, 307);
  }

  if (!process.env.VERCEL) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/th" : `/th${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // ข้าม _next, API และไฟล์ใน public (มีนามสกุล เช่น .webp .mp3 .ico)
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
