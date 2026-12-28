// Original UI, synthetic gateway, no external writes or device commands.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
const p=await b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:2,serviceWorkers:'block'}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
const profile={title:'甜甜萃',target_weight:100,steps:[{name:'预浸',pump:'flow',flow:3,temperature:93,seconds:8},{name:'萃取',pump:'pressure',pressure:6,temperature:93,seconds:35}]};
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin==='http://127.0.0.1:4186'&&!/^\/(api|ws)\//.test(u.pathname))return r.continue();
let body={};if(u.pathname==='/api/v1/profiles')body=[{id:'preview',profile,isDefault:true}];
if(u.pathname==='/api/v1/workflow')body={profile,context:{targetDoseWeight:18,targetYield:100}};
if(/\/(shots|beans|devices|plugins|grinders)$/.test(u.pathname))body=[];
return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});});
await p.addInitScript(()=>{localStorage.setItem('aurora_prefs',JSON.stringify({lang:'zh',fx:true}));window.WebSocket=class{static OPEN=1;constructor(){this.readyState=3}close(){}send(){}}});
await p.goto('http://127.0.0.1:4186/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{
state.machine={state:'idle',substate:'ready'};state.connected=true;state.scaleConnected=true;state.scaleName='BM-ESP';state.groupTemp=93;state.mixTemp=92.8;state.targetGroupTemp=93;
state.devices=[{id:'de1',type:'machine',name:'Decent DE1',state:'connected'},{id:'plugin:timemore-esp.reaplugin:esp:AA:BB',type:'scale',name:'BM-ESP',state:'connected',connectionRole:'primary'}];
updateConnUI('on');updateMachineUI();updateScaleUI();syncHdrState();updateShotBtn();
syncShotLock();
settings.doseIn=18;settings.doseOut=100;syncRecipe();
chartReviewing=true;chartReviewLabel='本曲线上次实际萃取';const start=Date.now()-43000;
['t','wt','pressure','flow','wflow','weight','frame','groupTemp','mixTemp','targetGroup','targetMix','targetPressure','targetFlow'].forEach(k=>chart[k]=[]);
for(let i=0;i<=86;i++){let s=i/2;chart.t.push(start+s*1000);chart.wt.push(start+s*1000);chart.pressure.push(s<8?s/4:6-(s-8)*.04);chart.flow.push(s<8?3:2+Math.sin(s)*.03);chart.wflow.push(s<8?0:2.3);chart.weight.push(s<8?0:(s-8)*2.3);chart.frame.push(s<8?0:1);chart.groupTemp.push(93);chart.mixTemp.push(92.8);chart.targetGroup.push(93);chart.targetMix.push(93);chart.targetPressure.push(6);chart.targetFlow.push(3)}drawChart();
});
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const out=path.resolve('output/playwright/retro-lighting');fs.mkdirSync(out,{recursive:true});
for(const theme of ['dark','light']){
 await p.evaluate(theme=>{document.body.classList.toggle('night',theme==='dark');state.pressure=6.4;state.flow=2.7;applyGauges('pressure','flow');},theme);
 await p.waitForTimeout(500);
 const link=p.locator('link[href="retro-gauge-lighting.css"]');
 await link.evaluate(e=>e.disabled=true);await p.waitForTimeout(150);
 await p.locator('.live>.gauges').screenshot({path:path.join(out,theme+'-before.png')});
 await link.evaluate(e=>e.disabled=false);await p.waitForTimeout(150);
 await p.locator('.live>.gauges').screenshot({path:path.join(out,theme+'-after.png')});
 await p.screenshot({path:path.join(out,theme+'-main.png'),fullPage:true});
 await p.locator('#weightTap').screenshot({path:path.join(out,theme+'-scale-control.png')});
 const info=await p.locator('.live .gauge').first().evaluate(e=>({background:getComputedStyle(e).backgroundImage,glass:getComputedStyle(e,'::after').pointerEvents,value:e.innerText}));
 if(!info.background.includes('radial-gradient')||info.glass!=='none'||!info.value.includes('6.4'))throw Error(JSON.stringify(info));
 await p.evaluate(()=>{
 const cn=document.getElementById('wsConnect'),nm=document.getElementById('wsName');
 const c=getComputedStyle(cn);if(c.width!=='26px'||c.height!=='26px'||!c.boxShadow.includes('inset')||getComputedStyle(cn.firstElementChild).boxShadow!=='none')throw Error('Scale control size or one-sided relief');
 if(getComputedStyle(nm).display==='none'||!nm.textContent.includes('BM-ESP'))throw Error('Scale name missing');
 const s={plugin:{},enabled:true,machines:{'s:preview':{programs:{},overrides:{}}},target:{serial:'preview'},calibrationWritesAllowed:true,profile:{title:'甜甜萃',mode:'auto'}};
 if(!afcLineHtml(s,'甜甜萃').includes('afc-state-light on'))throw Error('Auto green missing');
 for(const patch of [{enabled:false},{calibrationWritesAllowed:false},{held:{reason:'paused'}},{profile:{title:'甜甜萃',mode:'manual'}}]){
  if(afcLineHtml(Object.assign({},s,patch),'甜甜萃').includes('afc-state-light on'))throw Error('Inactive auto shows green');
 }
 if(afcLineHtml(null,'甜甜萃').includes('afc-state-light on'))throw Error('Absent plugin shows green');
 state.scaleConnected=false;updateScaleUI();
 if(cn.getAttribute('aria-checked')!=='false'||getComputedStyle(nm).display!=='none')throw Error('Disconnected state');
 state.scaleConnected=true;updateScaleUI();
});
console.log(theme,info.value);
 await p.evaluate(()=>{openMonitor(false);applyGauges('monPressure','monFlow');});await p.waitForTimeout(500);
 await p.screenshot({path:path.join(out,theme+'-monitor.png')});
 const monitor=await p.locator('#monPage .mon-gauge.dial').first().evaluate(e=>getComputedStyle(e).backgroundImage);
 if(!monitor.includes('radial-gradient'))throw Error('Monitor lighting missing');
 await p.evaluate(()=>closeMonitor(true));await p.waitForTimeout(450);
 await p.evaluate(()=>document.body.classList.add('no-fx'));
 if(await p.locator('.live .gauge.dial').first().evaluate(e=>getComputedStyle(e,'::after').display)!=='none')throw Error('No-fx reflection remains');
 await p.evaluate(()=>document.body.classList.remove('no-fx'));
}
if(errors.length)throw Error(errors.join('\n'));console.log('PASS lighting preview; mocked gateway only');await b.close();
})().catch(e=>{console.error(e);process.exitCode=1});
