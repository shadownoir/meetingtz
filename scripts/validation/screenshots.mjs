// Regenerates the README screenshots with fictional demo data. Run against a throw-away database (see README.md).
import {start,BASE} from './lib.mjs';
import path from 'path'; import {fileURLToPath} from 'url';
const OUT=(process.env.SCREENSHOT_DIR||path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../docs/screenshots'))+'/';
const {b,p,errs}=await start();
const settle=async(ms=1500)=>{ await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(ms); };

// 1. Homepage (logged out)
await p.goto(BASE+'/'); await settle();
await p.screenshot({path:OUT+'homepage.png'});

// Demo account (fictional)
const EMAIL='alex.morgan.demo@example.com', PW='DemoPass#2026';
await p.goto(BASE+'/register'); await p.fill('#fullName','Alex Morgan'); await p.fill('#email',EMAIL); await p.fill('#password',PW); await p.fill('#confirmPassword',PW); await p.check('#agreeTerms'); await p.click('button[type=submit]'); await p.waitForURL('**/dashboard');

// Config A via UI: New York, Sao Paulo, London, Berlin
await p.goto(BASE+'/timezones'); await settle(800);
await p.fill('input[type=date]','2026-11-30');
await p.click('button:has-text("New York")'); await p.waitForTimeout(300);
await p.fill('#timezone-search','Paulo'); await p.waitForTimeout(400); await p.locator('text=/Paulo/i').first().click(); await p.waitForTimeout(400);
await p.fill('#timezone-search',''); await p.mouse.click(700,300); await p.waitForTimeout(200);
for (const c of ['London','Berlin']) { await p.click(`button:has-text("${c}")`); await p.waitForTimeout(300); }
await p.fill('input[placeholder="New configuration name"]','Global Product Team'); await p.click('button:has-text("Save As New")'); await p.waitForTimeout(1500);
// meeting in the overlap window (New York 09:00-11:00 = 14:00-16:00 UTC)
const c=p.locator('.hour-cell'); await c.nth(15).scrollIntoViewIfNeeded(); const a=await c.nth(15).boundingBox(), z=await c.nth(16).boundingBox();
await p.mouse.move(a.x+5,a.y+5); await p.mouse.down(); await p.mouse.move(z.x+5,z.y+5,{steps:5}); await p.mouse.up(); await p.waitForSelector('#meeting-title');
await p.fill('#meeting-title','Product Sync'); await p.click('button:has-text("Create")'); await p.waitForTimeout(1000);
await p.locator('button:has-text("Update")').first().click(); await p.click('button:has-text("Yes, Save Changes")'); await p.waitForTimeout(1800);

// Configs B and C through the app's own API (synthetic data)
const tok=await p.evaluate(()=>localStorage.getItem('token'));
const tz=(name,city,country,identifier,offset,s='09:00',e='17:00')=>({name,city,country,identifier,offset,workingHoursStart:s,workingHoursEnd:e});
const mk=async(name,timezones)=>{ const r=await p.request.post(BASE+'/api/timezone',{headers:{Authorization:'Bearer '+tok},data:{name,timezones,isDefault:false}}); if(!r.ok()) throw new Error(name+' '+r.status()+' '+await r.text()); };
await mk('Client Calls',[tz('Pacific Time','Los Angeles','USA','America/Los_Angeles','UTC-7/UTC-8'),tz('Greenwich Mean Time','London','Europe','Europe/London','UTC+1/UTC+0'),tz('Japan Standard Time','Tokyo','Japan','Asia/Tokyo','UTC+9')]);
await mk('APAC Standup',[tz('Singapore Time','Singapore','Singapore','Asia/Singapore','UTC+8'),tz('Japan Standard Time','Tokyo','Japan','Asia/Tokyo','UTC+9'),tz('Australian Eastern Time','Sydney','Australia','Australia/Sydney','UTC+10/UTC+11')]);

await p.goto(BASE+'/dashboard'); await p.waitForTimeout(800); await p.locator('button:has-text("Upgrade to Pro")').first().click(); await p.click('button:has-text("Upgrade Now")'); await p.waitForTimeout(2500);
await mk('EMEA Leadership',[tz('Greenwich Mean Time','London','Europe','Europe/London','UTC+1/UTC+0'),tz('Central European Time','Berlin','Europe','Europe/Berlin','UTC+2/UTC+1'),tz('Gulf Standard Time','Dubai','UAE','Asia/Dubai','UTC+4')]);
await mk('Support Rotation',[tz('Eastern Time','Toronto','Canada','America/Toronto','UTC-4/UTC-5'),tz('Greenwich Mean Time','Dublin','Ireland','Europe/Dublin','UTC+1/UTC+0'),tz('India Standard Time','Mumbai','India','Asia/Kolkata','UTC+5:30')]);
// 2. Timeline screenshot: reload so the default config + meeting load from the database
await p.goto(BASE+'/timezones'); await settle(1800);
await p.fill('input[type=date]','2026-11-30'); await settle(800);
// load Global Product Team (default) if not auto-loaded
if (!(await p.locator('h3:has-text("Sao Paulo"), h3:has-text("São Paulo")').count())) { console.log('config not auto-loaded'); }
const tl=p.locator('h2:has-text("Timezone Comparison"), h3:has-text("Timezone Comparison")').first();
await p.evaluate(()=>{ const h=[...document.querySelectorAll('h2,h3')].find(e=>e.textContent.trim()==='Timezone Comparison'); window.scrollTo(0,h.getBoundingClientRect().top+window.scrollY-80); }); await settle(800);
await p.screenshot({path:OUT+'timeline.png'});

// 3. Dashboard
await p.goto(BASE+'/dashboard'); await settle(1500);
await p.screenshot({path:OUT+'dashboard.png'});

// 4. Dark mode (timeline page)
await p.goto(BASE+'/settings'); await p.click('button:has-text("Dark")'); await p.click('button[type=submit]:has-text("Save Settings")'); await p.waitForTimeout(1000);
await p.goto(BASE+'/timezones'); await settle(1800);
await p.fill('input[type=date]','2026-11-30'); await settle(800);
await p.evaluate(()=>{ const h=[...document.querySelectorAll('h2,h3')].find(e=>e.textContent.trim()==='Timezone Comparison'); window.scrollTo(0,h.getBoundingClientRect().top+window.scrollY-80); }); await settle(800);
await p.screenshot({path:OUT+'dark-mode.png'});
console.log('errors:',[...new Set(errs)].join(' | ')||'none');
await b.close();
