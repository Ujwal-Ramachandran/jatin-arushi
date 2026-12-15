import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
for (const [w,h,n] of [[390,844,"m"],[1440,900,"d"]]) {
  const p = await b.newPage({ viewport:{width:w,height:h} });
  const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>m.type()==="error"&&errs.push(m.text().slice(0,80)));
  await p.goto("http://localhost:5103/harness.html?scene=Delhi"); await p.waitForTimeout(1500);
  for (let t=0;t<=13;t+=1) { await p.evaluate(t=>window.tl.time(t),t); await p.waitForTimeout(60); await p.screenshot({path:`screenshots/delhi/${n}-${String(t).padStart(4,"0")}.png`}); }
  await p.evaluate(()=>window.tl.time(8.8)); const r=await p.evaluate(()=>{const e=document.querySelector(".dl-names").getBoundingClientRect();return [e.x,e.right,innerWidth]});
  console.log(n,"names rect",r,[...new Set(errs)].slice(0,4));
  await p.setViewportSize({width:w+60,height:h}); await p.evaluate(()=>window.tl.time(5)); await p.waitForTimeout(100);
}
await b.close();
