// Checks horizontal overflow + errors at the brief's viewport list. Writes preview/viewports.json
const { chromium } = require("playwright");
const fs = require("fs"); const path = require("path");
const base = process.env.BASE_URL || "http://localhost:4173/";
const vps = [[320,568],[360,780],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]];
(async () => {
  const browser = await chromium.launch(); const out = [];
  for (const [w,h] of vps) {
    const ctx = await browser.newContext({ viewport:{width:w,height:h}, isMobile: w < 768, hasTouch: w < 768 });
    const page = await ctx.newPage(); const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    page.on("console", m => { if (m.type()==="error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto(base, { waitUntil: "networkidle" });
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y=0;y<total;y+=h*0.8){ await page.evaluate(v=>window.scrollTo(0,v),y); await page.waitForTimeout(80); }
    const r = await page.evaluate(() => {
      window.scrollTo(300,0); const sx = window.scrollX; window.scrollTo(0,0);
      const wide = [...document.querySelectorAll("body *")].filter(el => { const b = el.getBoundingClientRect(); return b.width>0 && b.right > window.innerWidth + 1 && getComputedStyle(el).position !== "fixed"; }).slice(0,5).map(el => el.tagName.toLowerCase()+(el.id?"#"+el.id:"")+(el.className&&typeof el.className==="string"?"."+el.className.split(" ").slice(0,2).join("."):""));
      return { scrollX: sx, docWidth: document.documentElement.scrollWidth, wide };
    });
    const h1 = await page.evaluate(() => { const e = document.querySelector("h1"); const cs = getComputedStyle(e); return { size: cs.fontSize, lines: Math.round(e.getBoundingClientRect().height / parseFloat(cs.lineHeight)) }; });
    out.push({ viewport:`${w}x${h}`, horizontalScroll: r.scrollX>0, h1, errors, wideElements: r.wide });
    console.log(`${w}x${h}`, "scrollX>0:", r.scrollX>0, "h1:", h1.size, "lines", h1.lines, "errors:", errors.length, r.wide.length? "wide:"+r.wide.join(","):"");
    await ctx.close();
  }
  fs.mkdirSync("preview",{recursive:true}); fs.writeFileSync(path.join("preview","viewports.json"), JSON.stringify(out,null,2));
  await browser.close();
})();
