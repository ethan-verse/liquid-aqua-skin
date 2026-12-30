// Real UI with read-only calibration fixtures; no machine or provider access.
'use strict';
const {chromium}=require('playwright'),assert=require('assert/strict');
const base=process.env.SKIN_PREVIEW_URL||'http://127.0.0.1:4186';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'}),errors=[],reads=[];
  let value=1.05,status={plugin:{id:'auto-flow-cal.reaplugin'},enabled:true,calibrationWritesAllowed:true,target:{serial:'123'},machines:{'s:123':{}},profile:{title:'Test',mode:'auto'}};
  let hold=null,release=null;
  let info={model:'DE1Pro',serialNumber:'123'},inventory=[{id:'de1',type:'machine',state:'connected',available:true}];
  const profile={title:'Test',target_weight:36,steps:[]};
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.origin===base&&!/^\/(api|ws)\//.test(u.pathname))return route.continue();
   let body={};
   if(u.pathname==='/api/v1/profiles')body=[{id:'test',profile,isDefault:true}];
   if(u.pathname==='/api/v1/workflow')body={profile,context:{targetDoseWeight:18,targetYield:36}};
   if(/\/(shots|beans|devices|plugins|grinders)$/.test(u.pathname))body=[];
   if(u.pathname==='/api/v1/machine/info'){reads.push(route.request().method());body=info;}
   if(u.pathname==='/api/v1/devices'){reads.push(route.request().method());body=inventory;}
   if(u.pathname==='/api/v1/machine/calibration'){
    reads.push(route.request().method());const captured=value;if(hold)await hold;body={flowMultiplier:captured};
   }
   if(u.pathname==='/api/v1/plugins/auto-flow-cal.reaplugin/status'){reads.push(route.request().method());body=status;}
   return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
  });
  await p.addInitScript(()=>{localStorage.setItem('aurora_prefs',JSON.stringify({lang:'zh',fx:true}));window.WebSocket=class{static OPEN=1;constructor(){this.readyState=3}close(){}send(){}};});
  await p.goto(base+'/index.html');await p.waitForFunction(()=>!!window.AFC_METER);
  await p.evaluate(profile=>{curProfileObj={id:'test',profile};state.connected=true;AFC_METER.refresh();},profile);
  await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading.includes('+5.0%'));
  assert.equal(await p.locator('#afcMeter').getAttribute('data-auto'),'true');
  assert.equal(await p.locator('#afcmReading,#afcmModeText,.afcm-head').count(),0,'no numeric or mode heading');
  assert.ok(await p.evaluate(()=>{
   const lamp=document.getElementById('afcmMode'),meter=document.getElementById('afcMeter');
   return !meter.contains(lamp)&&getComputedStyle(lamp).width==='7px'&&getComputedStyle(lamp).backgroundColor==='rgb(44, 170, 116)';
  }),'small automatic-status lamp outside the ruler');
  assert.equal(await p.locator('#wsConnect').count(),0);
  assert.ok(await p.locator('.afcm-labels>span').evaluateAll(es=>es.length===5&&es.every(e=>{
   const s=getComputedStyle(e),m=new DOMMatrix(s.transform==='none'?undefined:s.transform);
   return !e.closest('svg')&&!s.fontFamily.includes('Liquid')&&m.a===1&&m.d===1&&m.b===0&&m.c===0;
  })),'regular HTML labels keep native proportions without scaling');
  assert.ok(await p.locator('#afcmNeedle').evaluate(e=>{const c=getComputedStyle(e,'::before');return c.width==='6px'&&c.height==='6px'&&c.borderRadius==='50%';}),'pointer head is a CSS circle outside the stretched SVG');
  assert.ok(await p.locator('#weightNum').evaluate(e=>getComputedStyle(e).fontFamily.includes('Liquid Dot Numbers Heavy')),'weight uses the timer heavy face');
  assert.ok(await p.locator('.afcm-labels>span').evaluateAll(es=>es.every((e,i)=>!i||es[i-1].getBoundingClientRect().right<e.getBoundingClientRect().left)),'ruler labels do not overlap: '+JSON.stringify(await p.locator('.afcm-labels>span').evaluateAll(es=>es.map(e=>({text:e.textContent,x:e.getBoundingClientRect().x,w:e.getBoundingClientRect().width,font:getComputedStyle(e).fontFamily,size:getComputedStyle(e).fontSize})))));
  assert.ok(await p.evaluate(()=>{
   const ruler=document.querySelector('.afcm-ruler').getBoundingClientRect(),positions=[.05,.275,.5,.725,.95];
   return [...document.querySelectorAll('.afcm-number')].every((e,i)=>{const r=e.getBoundingClientRect();return Math.abs((r.left+r.right)/2-(ruler.left+ruler.width*positions[i]))<.5;});
  }),'number centres match their ticks independently of signs and percent');
  async function refresh(){await p.evaluate(()=>{Date.now=(()=>{const now=Date.now()+9000;return ()=>now;})();AFC_METER.refresh();});}
  value=.9;status.profile.mode='manual';await refresh();
  await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading.includes('-10.0%'));
  assert.equal(await p.locator('#afcMeter').getAttribute('data-auto'),'false');
  assert.equal(await p.locator('#afcMeter').getAttribute('data-mode'),'手动');
  value=null;status.enabled=false;await refresh();
  await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading==='—');
  assert.ok(await p.locator('#afcmNeedle').evaluate(e=>e.hasAttribute('hidden')));
  assert.equal(await p.locator('#afcMeter').getAttribute('data-mode'),'关闭');
  value=1.8;await refresh();
  await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading.includes('+80.0%'));
  assert.equal(await p.locator('#afcmNeedle').evaluate(e=>e.style.left),'95%');
  // Cached reads do not establish automatic authority for another machine.
  value=1.05;status.enabled=true;status.profile.mode='auto';info={model:'DE1Pro',serialNumber:'456'};
  await refresh();await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading.includes('+5.0%'));
  assert.equal(await p.locator('#afcMeter').getAttribute('data-auto'),'false','wrong target cannot light auto');
  status.target.serial='456';await refresh();await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.auto==='true');
  // Conflicting inventory clears the reading rather than guessing a machine.
  inventory.push({...inventory[0],id:'other'});await refresh();
  await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading==='—');inventory.pop();
  // Pause without requests or DOM paints; resume revalidates instead of reusing cache.
  for(const setting of ['sleep','background','page','firmware','connection','phone','shot','steam','water','flush']){
   const count=reads.length;
   await p.evaluate(setting=>{
    if(setting==='sleep'){_asleep=true;AFC_METER.pause();}
    if(setting==='background')Object.defineProperty(document,'hidden',{configurable:true,value:true});
    if(setting==='page')_pageOpen=true;
    if(setting==='firmware')_fwRunning=true;
    if(setting==='connection')_connBusy='de1';
    if(setting==='phone')document.body.classList.add('mobile-scan');
    if(setting==='shot')state.shotRunning=true;
    if(setting==='steam')state.steamRunning=true;
    if(setting==='water')state.waterRunning=true;
    if(setting==='flush')state.flushRunning=true;
    window.__afcMutations=0;window.__afcObserver=new MutationObserver(ms=>__afcMutations+=ms.length);
    __afcObserver.observe(document.getElementById('afcMeter'),{subtree:true,attributes:true,childList:true,characterData:true});
    AFC_METER.refresh();AFC_METER.render();
   },setting);
   await p.waitForTimeout(80);assert.equal(reads.length,count,setting+' does not request calibration');
   assert.equal(await p.evaluate(()=>__afcMutations),0,setting+' does not repaint hidden meter');
   await p.evaluate(()=>{__afcObserver.disconnect();_asleep=false;_pageOpen=false;_fwRunning=false;_connBusy='';state.shotRunning=false;state.steamRunning=false;state.waterRunning=false;state.flushRunning=false;delete document.hidden;document.body.classList.remove('mobile-scan');AFC_METER.refresh();});
   await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.auto==='true');
  }
  // A machine that changes during the physical read invalidates the bracket.
  hold=new Promise(r=>release=r);await refresh();await p.waitForTimeout(100);
  info={model:'DE1Pro',serialNumber:'789'};release();hold=null;
  await p.waitForFunction(()=>document.getElementById('afcMeter').dataset.reading==='—');
  info={model:'DE1Pro',serialNumber:'456'};
  // A late response for a previous profile must never populate the new profile.
  value=1.1;hold=new Promise(r=>release=r);await refresh();await p.waitForTimeout(100);
  await p.evaluate(()=>{curProfileObj={id:'new',profile:{title:'New',steps:[]}};AFC_METER.refresh();});
  release();hold=null;await p.waitForTimeout(100);
  assert.equal(await p.locator('#afcMeter').getAttribute('data-reading'),'—');
  await p.evaluate(()=>{state.connected=false;AFC_METER.refresh();});
  assert.ok(await p.locator('#afcmNeedle').evaluate(e=>e.hasAttribute('hidden')));
  assert.ok(reads.length>0&&reads.every(m=>m==='GET'),'meter never writes');
  assert.deepEqual(errors,[]);
  console.log('PASS AFC meter modes, identity brackets, wrong target, pause/resume (10 display/control states), stale profile, range, disconnect and GET-only access');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
