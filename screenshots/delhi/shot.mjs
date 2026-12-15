import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
for (const [w,h,n] of [[1440,900,"d"],[390,844,"m"]]) {
  const p = await b.newPage({ viewport:{width:w,height:h} });
  p.on("crash",()=>console.log("CRASH"));
  await p.goto("http://localhost:5103/harness.html?scene=Delhi"); await p.waitForTimeout(2500);
  for (let t=0;t<=13;t+=1) { await p.evaluate(t=>{window.tl.time(t)},t); await p.screenshot({path:`screenshots/delhi/${n}-${String(t).padStart(2,"0")}.png`}); }
  await p.close();
}
await b.close();
