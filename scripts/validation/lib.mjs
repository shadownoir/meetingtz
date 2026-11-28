import { chromium } from 'playwright-core';
export const BASE=process.env.MEETINGTZ_URL||'http://127.0.0.1:5173';
export async function start(){
  const b = await chromium.launch({ channel:process.env.PW_CHANNEL||'chrome', headless:true });
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const p = await ctx.newPage(); const errs=[];
  p.on('console', m => { if (m.type()==='error') errs.push('console.error: '+m.text().slice(0,200)); });
  p.on('pageerror', e => errs.push('pageerror: '+e.message.slice(0,200)));
  p.on('response', r => { if (r.status()>=400) errs.push(`HTTP ${r.status()} ${r.request().method()} ${r.url().replace(BASE,'')}`); });
  return {b,ctx,p,errs};
}
// Prints visible interactive elements (handy when writing new steps)
export const dump = async (p,label)=>{
  const els = await p.$$eval('button, a, input, select, textarea, h1, h2, h3', ns => ns.filter(n => n.offsetParent).map(n => `${n.tagName.toLowerCase()}[${n.getAttribute('type')||''}|${n.id||n.name||''}] ${(n.innerText||n.placeholder||n.getAttribute('href')||n.value||'').trim().replace(/\s+/g,' ').slice(0,70)}`));
  console.log('=== '+label+' '+p.url()); console.log(els.join('\n'));
};
export async function login(p,email,pw){ await p.goto(BASE+'/login'); await p.fill('#email',email); await p.fill('#password',pw); await p.click('button[type=submit]'); await p.waitForURL('**/dashboard',{timeout:8000}); }
