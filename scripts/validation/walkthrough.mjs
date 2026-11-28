// Browser walkthrough of the main flows. Run against a throw-away database (see README.md).
// Each run registers a fresh set of accounts, so use a new database or change the e-mail addresses to re-run.
import {start,login,BASE} from './lib.mjs';
const {b,ctx,p,errs}=await start();
const results=[];
const step=async(name,fn)=>{ try{ const r=await fn(); results.push(['PASS',name,r||'']); }catch(e){ results.push(['FAIL',name,String(e.message).split('\n')[0].slice(0,200)]); await p.screenshot({path:`walkthrough-fail-${results.length}.png`}).catch(()=>{}); } };
const ok=(c,m)=>{ if(!c) throw new Error('assert: '+m); };
const EMAIL='walkthrough.user@example.test', PW='TestPass#456';
const txt=async()=> (await p.locator('body').innerText());
const card=(name)=>p.locator(`h3:has-text("${name}")`).locator('xpath=ancestor::div[contains(@class,"border-l")][1]');

// A. Home and navigation
await step('home loads with title/hero/pricing/testimonials', async()=>{ await p.goto(BASE+'/'); await p.waitForSelector('h1'); const t=await txt(); ok(/Meeting Time Zone Visualizer/.test(t),'hero'); ok(/Simple, Transparent Pricing/.test(t),'pricing'); ok(/What Our Users Say/.test(t),'testimonials'); });
for (const [name,path,re] of [['About','/about',/About|solving/i],['Terms','/terms',/Terms/i],['Privacy','/privacy',/Privacy/i],['Contact','/contact',/Contact/i]])
  await step(`nav: ${name} page`, async()=>{ await p.goto(BASE+'/'); await p.locator(`footer a:has-text("${name}")`).first().click(); await p.waitForURL('**'+path); ok(re.test(await txt()),'content'); });
await step('home interactive demo: quick-add timezone shows card', async()=>{ await p.goto(BASE+'/'); await p.locator('button:has-text("London")').first().click(); await p.waitForTimeout(500); ok(/London/.test(await txt()),'london'); });
await step('contact form submit (simulated)', async()=>{ await p.goto(BASE+'/contact'); const inputs=await p.$$('form input[type=text], form input[type=email], form textarea'); for(const [i,h] of inputs.entries()){ const t=await h.getAttribute('type'); await h.fill(t==='email'?'walkthrough.contact@example.test':(i===inputs.length-1?'Synthetic test message for the demo form.':'Test Person')); } for (const sel of await p.$$('form select')) { await sel.selectOption({index:1}); } await p.click('form button[type=submit]'); await p.waitForTimeout(2500); ok(/thank|success|sent/i.test(await txt()),'success message'); });
await step('newsletter signup', async()=>{ await p.goto(BASE+'/'); await p.fill('footer input[type=email]','walkthrough.news@example.info'); await p.click('footer button:has-text("Sign up")'); await p.waitForTimeout(1000); return (await p.locator('footer').innerText()).replace(/\s+/g,' ').slice(-120); });

// B. Auth
await step('protected route redirects when logged out', async()=>{ await p.goto(BASE+'/dashboard'); await p.waitForTimeout(800); ok(/login/.test(p.url()),'redirect to login: '+p.url()); });
await step('register new account -> dashboard', async()=>{ await p.goto(BASE+'/register'); await p.fill('#fullName','Taylor Demo'); await p.fill('#email',EMAIL); await p.fill('#password',PW); await p.fill('#confirmPassword',PW); await p.check('#agreeTerms'); await p.click('button[type=submit]'); await p.waitForURL('**/dashboard',{timeout:8000}); });
await step('logout', async()=>{ await p.click('button:has-text("Taylor Demo")'); await p.click('button:has-text("Logout")'); await p.waitForTimeout(800); const t=await txt(); ok(/Sign In|Login/.test(t) && !/Taylor Demo/.test(t),'logged out UI'); });
await step('login with wrong password shows error', async()=>{ await p.goto(BASE+'/login'); await p.fill('#email',EMAIL); await p.fill('#password','wrong'); await p.click('button[type=submit]'); await p.waitForTimeout(1000); ok(/login/.test(p.url()) && /invalid|incorrect|failed|error/i.test(await txt()),'error msg'); });
await step('duplicate registration rejected', async()=>{ await p.goto(BASE+'/register'); await p.fill('#fullName','Dup'); await p.fill('#email',EMAIL); await p.fill('#password',PW); await p.fill('#confirmPassword',PW); await p.check('#agreeTerms'); await p.click('button[type=submit]'); await p.waitForTimeout(1000); ok(/register/.test(p.url()) && /already exists|error/i.test(await txt()),'dup error'); });
await step('login with valid credentials', async()=>{ await login(p,EMAIL,PW); });
await step('session persists after reload', async()=>{ await p.reload(); await p.waitForTimeout(800); ok(/dashboard/.test(p.url()),'still on dashboard'); });

// C. Timezones
await p.goto(BASE+'/timezones'); await p.waitForTimeout(800);
await step('select weekday date (Mon 2026-11-30)', async()=>{ await p.fill('input[type=date]','2026-11-30'); await p.waitForTimeout(300); ok((await p.inputValue('input[type=date]'))==='2026-11-30','date value'); });
await step('add timezone via search', async()=>{ await p.fill('#timezone-search','Tokyo'); await p.waitForTimeout(400); await p.click('text=Japan Standard Time'); await p.waitForTimeout(400); ok(/Tokyo, Japan/.test(await txt()),'tokyo card'); await p.fill('#timezone-search',''); await p.mouse.click(700,300); });
await step('add via quick-add (New York, London, Berlin)', async()=>{ for (const c of ['New York','London','Berlin']) { await p.click(`button:has-text("${c}")`); await p.waitForTimeout(300);} const t=await txt(); ok(/New York, USA/.test(t)&&/London, Europe/.test(t)&&/Berlin, Europe/.test(t),'cards'); });
await step('remove a timezone (Tokyo)', async()=>{ await card('Tokyo, Japan').locator('button').first().click(); await p.waitForTimeout(500); const hs=(await p.locator('h3').allInnerTexts()).join('|'); ok(!/Tokyo, Japan/.test(hs),'tokyo gone'); });
await step('edit working hours (New York 08:00-16:00)', async()=>{ await card('New York, USA').locator('button:has-text("Edit")').click(); await p.fill('input[id^="start-America/New_York"]','08:00'); await p.fill('input[id^="end-America/New_York"]','16:00'); await p.click('button:has-text("Save"):not(:has-text("Save As"))'); await p.waitForTimeout(500); ok(/08:00 - 16:00/.test(await txt()),'hours shown'); });
await step('timeline renders rows + overlap + suggested times', async()=>{ const t=await txt(); ok(/Overlap/.test(t)&&/Suggested Meeting Times/.test(t),'overlap/suggestions'); const n=await p.locator('.hour-cell').count(); ok(n>=72,'cells '+n); return n+' hour cells'; });

// D. Save config, meetings

// E. Dashboard / settings / profile
await step('dashboard renders', async()=>{ await p.goto(BASE+'/dashboard'); await p.waitForTimeout(1000); const t=await txt(); ok(/Dashboard/.test(t),'title'); return t.replace(/\s+/g,' ').slice(0,160); });
await step('settings: dark mode + 12h saved and persist', async()=>{ await p.goto(BASE+'/settings'); await p.click('button:has-text("Dark")'); await p.click('button:has-text("12-hour")'); await p.click('button[type=submit]:has-text("Save Settings")'); await p.waitForTimeout(1000); await p.reload(); await p.waitForTimeout(1000); const dark=await p.evaluate(()=>document.documentElement.classList.contains('dark')); ok(dark,'dark class after reload'); });
await step('settings: back to light', async()=>{ await p.click('button:has-text("Light")'); await p.click('button:has-text("24-hour")'); await p.click('button[type=submit]:has-text("Save Settings")'); await p.waitForTimeout(800); const dark=await p.evaluate(()=>document.documentElement.classList.contains('dark')); ok(!dark,'light'); });
await step('profile: rename account', async()=>{ await p.goto(BASE+'/profile'); await p.fill('#fullName','Taylor Demo'); await p.click('button:has-text("Save Changes")'); await p.waitForTimeout(800); });

// F. Simulated upgrade
await step('simulated Pro upgrade via modal', async()=>{ await p.goto(BASE+'/dashboard'); await p.locator('button:has-text("Upgrade to Pro")').first().click(); await p.click('button:has-text("Upgrade Now")'); await p.waitForTimeout(2500); ok(/Successfully upgraded|Pro/i.test(await txt()),'success'); });
await step('Pro plan persisted + 4th config now allowed', async()=>{ await p.goto(BASE+'/profile'); await p.waitForTimeout(800); ok(/Pro/.test(await txt()),'pro on profile'); await p.goto(BASE+'/timezones'); await p.waitForTimeout(800); await p.fill('input[type=date]','2026-11-30'); await p.click('button:has-text("London")'); await p.click('button:has-text("Berlin")'); await p.fill('input[placeholder="New configuration name"]','Pro Cfg'); await p.click('button:has-text("Save As New")'); await p.waitForTimeout(1200); ok(/Pro Cfg/.test(await txt()),'4th config saved'); });
await step('API auth: no token -> 401; profile has no admin fields', async()=>{ const tok=await p.evaluate(()=>localStorage.getItem('token')); const r1=await p.request.get(BASE+'/api/meetings'); ok(r1.status()===401,'no token status '+r1.status()); const me=await (await p.request.get(BASE+'/api/user/profile',{headers:{Authorization:'Bearer '+tok}})).json(); ok(me.user.membershipPlan==='pro' && !('role' in me.user) && !('isAdmin' in me.user),'no admin fields'); });

console.log(results.map(r=>`${r[0]} | ${r[1]}${r[2]?' | '+r[2]:''}`).join('\n'));
console.log('\nPASS',results.filter(r=>r[0]==='PASS').length,'FAIL',results.filter(r=>r[0]==='FAIL').length);
const uniq=[...new Set(errs)]; console.log('\nCONSOLE/NETWORK ERRORS ('+uniq.length+' unique):\n'+uniq.join('\n'));
await b.close();
