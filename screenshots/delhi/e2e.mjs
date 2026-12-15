import { chromium } from "playwright-core";
import fs from "node:fs";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
for (const [w,h,dpr] of [[390,844,3],[1440,900,1]]) {
  const dir=`screenshots/delhi/e2e${w}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  const p = await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr})).newPage();
  await p.goto("http://localhost:4173",{waitUntil:"networkidle"}); await p.waitForTimeout(1500);
  for (let i=26;i<=52;i++){ const t=i/2;
    await p.evaluate(f=>{scrollTo(0,f*(document.documentElement.scrollHeight-innerHeight))},t/81); await p.waitForTimeout(450);
    fs.writeFileSync(`${dir}/${String(i).padStart(3,"0")}.jpg`, await p.screenshot({type:"jpeg",quality:75,scale:"css"})); }
}
await b.close();
