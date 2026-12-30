// Main/monitor parity for every machine action; all gateway traffic is synthetic.
'use strict';
const {chromium}=require('playwright'),assert=require('assert/strict');
const base=process.env.SKIN_PREVIEW_URL||'http://127.0.0.1:4186';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:900},serviceWorkers:'block'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());if(u.origin===base&&!/^\/(api|ws)\//.test(u.pathname))return r.continue();
   const body=/\/(devices|plugins|profiles|shots|beans|grinders)$/.test(u.pathname)?[]:{};
   return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
  });
  await p.addInitScript(()=>{localStorage.setItem('aurora_prefs',JSON.stringify({lang:'zh',fx:true}));window.WebSocket=class{static OPEN=1;constructor(){this.readyState=3}close(){}send(){}};});
  await p.goto(base+'/index.html');await p.waitForTimeout(500);
  let checked=0;
  for(const night of [false,true])for(const action of ['idle','espresso','steam','flush','hotWater']){
   await p.evaluate(({night,action})=>{
    if(_monOpen)closeMonitor(true);prefs.night=night;applyNight();
    state.connected=true;state.machine={state:action,substate:'ready'};state.pressure=6.4;state.flow=2.7;state.groupTemp=93;state.mixTemp=92.8;state.steamTemp=150;
   },{night,action});
   await p.waitForTimeout(100);await p.evaluate(()=>updateMachineUI());
   const read=selector=>p.locator(selector).evaluateAll(es=>es.map(e=>{
    const v=e.querySelector('.gauge-val');return {background:getComputedStyle(e).backgroundImage,ink:getComputedStyle(v).color,text:v.textContent.replace(/\s+/g,' ').trim()};
   }));
   // Hot-water/flush intentionally replace the pressure dial with temperature.
   const main=await read('.app .gauge.dial');assert.equal(main.length,['flush','hotWater'].includes(action)?1:2);
   await p.evaluate(()=>openMonitor(false));await p.waitForTimeout(100);
   const monitor=await read('#monPage .mon-gauge.dial');assert.deepEqual(monitor,main,`${night?'dark':'light'}/${action}: same finish and values`);
   assert.ok(main.every(g=>g.background.includes('radial-gradient')),'backlighting is present');checked++;
  }
  assert.deepEqual(errors,[]);console.log(`PASS ${checked} main/monitor action-theme combinations: same background, ink, live readings and units`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
