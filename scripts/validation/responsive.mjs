// Layout check at desktop (1440x900) and mobile (390x844) sizes.
// Reports page-level horizontal overflow and takes screenshots into SCREENSHOT_DIR (default ./responsive-shots).
// Run against a throw-away database (see README.md).
import {chromium} from 'playwright-core';
import fs from 'fs';
const BASE=process.env.MEETINGTZ_URL||'http://127.0.0.1:5173';
const OUT=process.env.SCREENSHOT_DIR||'./responsive-shots';
fs.mkdirSync(OUT,{recursive:true});
const sizes=[['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]];
const publicPages=['/','/login','/register','/about','/contact','/terms','/privacy'];
const authPages=['/dashboard','/timezones','/settings','/profile'];
const b=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome',headless:true});
const rows=[]; const stamp=Date.now();
for (const [label,viewport] of sizes) {
  const ctx=await b.newContext({viewport, isMobile: label==='mobile', hasTouch: label==='mobile'});
  const p=await ctx.newPage();
  const measure=async(path)=>{
    await p.goto(BASE+path); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(900);
    const m=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,
      wide:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>document.documentElement.clientWidth+1&&getComputedStyle(e).position!=='fixed'&&!e.closest('[class*="overflow-x"],[class*="overflow-auto"]')}).slice(0,3).map(e=>e.tagName+'.'+String(e.className).slice(0,40))}));
    const overflow=m.sw>m.cw+1;
    rows.push([label,path,overflow?'OVERFLOW':'ok',overflow?`scrollWidth ${m.sw} > ${m.cw}; e.g. ${m.wide.join(', ')}`:'']);
    if (overflow || path==='/timezones' || path==='/') await p.screenshot({path:`${OUT}/${label}-${path.replace(/\W/g,'_')||'home'}.png`});
  };
  for (const path of publicPages) await measure(path);
  // fictional account with a few zones so the timeline renders
  await p.goto(BASE+'/register'); await p.fill('#fullName','Responsive Check'); await p.fill('#email',`responsive.${label}.${stamp}@example.test`);
  await p.fill('#password','ResponsiveCheck#1'); await p.fill('#confirmPassword','ResponsiveCheck#1'); await p.check('#agreeTerms'); await p.click('button[type=submit]'); await p.waitForURL('**/dashboard');
  await p.goto(BASE+'/timezones'); await p.waitForTimeout(600);
  for (const c of ['New York','London','Berlin']) { await p.locator(`button:has-text("${c}")`).first().click(); await p.waitForTimeout(250); }
  for (const path of authPages) await measure(path);
  await ctx.close();
}
await b.close();
console.log(rows.map(r=>r.join(' | ')).join('\n'));
const bad=rows.filter(r=>r[2]!=='ok'); console.log(`\n${rows.length-bad.length}/${rows.length} pages without page-level horizontal overflow`);
process.exit(bad.length?1:0);
