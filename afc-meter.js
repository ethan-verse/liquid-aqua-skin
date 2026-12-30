/* Read-only live machine multiplier. No calibration or mode writes originate here. */
(function(root){
 'use strict';
 function reading(value){
  if(typeof value!=='number'||!Number.isFinite(value)||value<=0)return {value:null,delta:null,x:null};
  var delta=(value-1)*100;
  return {value:value,delta:Math.abs(delta)<.00001?0:delta,x:10+180*(Math.max(-20,Math.min(20,delta))+20)/40};
 }
 function identity(info,devices){
  if(!info||typeof info.serialNumber!=='string'||!info.serialNumber.trim()||typeof info.model!=='string'||!info.model.trim()||!Array.isArray(devices))return null;
  var machines=devices.filter(function(d){return d&&d.type==='machine';});
  if(machines.some(function(d){return d.state==='connecting'||d.state==='disconnecting';}))return null;
  var connected=machines.filter(function(d){return d.state==='connected'&&d.available!==false;});
  if(connected.length!==1||typeof connected[0].id!=='string'||!connected[0].id)return null;
  return {id:connected[0].id,serial:info.serialNumber.trim(),model:info.model.trim()};
 }
 function sameMachine(a,b){return !!(a&&b&&a.id===b.id&&a.serial===b.serial&&a.model===b.model);}
 if(typeof module==='object'&&module.exports){module.exports={reading:reading,identity:identity,sameMachine:sameMachine};return;}
 var sample=null,stamp=0,key='',busy=false,sequence=0,lastAttempt=0,paused=false;
 function context(){
  var profile=typeof curProfileObj==='object'&&curProfileObj&&curProfileObj.profile;
  var devices=(state.devices||[]).filter(function(d){return d&&d.type==='machine'&&['connected','connecting','disconnecting'].indexOf(d.state)>=0;}).map(function(d){return [d.id,d.state,d.available];});
  return {title:profile&&profile.title||'',key:JSON.stringify([GATEWAY.http,state.connected,devices,curProfileObj&&curProfileObj.id,profile])};
 }
 function screenPaused(){return document.hidden||document.body.classList.contains('mobile-scan')||_asleep||_pageOpen||fwHoldsAwake()||(state.machine&&state.machine.state==='sleeping');}
 function controlBusy(){return !!_connBusy||!!_brewReconnectBusy||!!state.deviceBusy||state.shotRunning||state.steamRunning||state.waterRunning||state.flushRunning||['espresso','steam','hotWater','flush'].indexOf(state.machine&&state.machine.state)>=0;}
 function blocked(){return screenPaused()||controlBusy();}
 function invalidate(){sample=null;stamp=0;lastAttempt=0;sequence++;}
 function pause(){if(!paused){paused=true;invalidate();}}
 function valid(token,c){return token===sequence&&state.connected&&context().key===c.key&&!blocked();}
 function get(path){return api('GET',path,null,4000);}
 function setAttr(el,name,value){if(el.getAttribute(name)!==value)el.setAttribute(name,value);}
 function setHidden(el,value){if(el.hasAttribute('hidden')!==value)el.toggleAttribute('hidden',value);}
 function inspect(){
  return Promise.all([get('/api/v1/machine/info'),get('/api/v1/devices')]).then(function(r){return identity(r[0],r[1]);});
 }
 function render(){
  var el=document.getElementById('afcMeter');if(!el||screenPaused()||(controlBusy()&&state.connected))return;
  var c=context(),fresh=sample&&sample.key===c.key&&Date.now()-stamp<20000&&state.connected;
  var s=fresh?sample.status:null,r=reading(fresh?sample.value:null);
  var match=!!(s&&s.profile&&((s.profile.title||s.profile.activeTitle)===c.title));
  var serial=s&&((s.target&&s.target.serial)||s.expectedSerial);
  var sameTarget=!!(s&&sample&&sample.identity&&serial===sample.identity.serial&&(!s.target||!s.target.model||s.target.model===sample.identity.model));
  var auto=!!(match&&sameTarget&&s.ready!==false&&!s.stopped&&afcAutoActive(s,c.title));
  var mode=auto?'afcTagAuto':s&&(s.enabled===false||s.plugin.enabled===false)?'afcTagOff':s&&(s.held||s.stopped||s.enabled&&s.calibrationWritesAllowed===false)?'afcTagPaused':match&&sameTarget&&s.profile.mode==='manual'?'afcTagManual':null;
  var modeText=mode?t(mode):'—',text=r.value===null?'—':(r.delta>0?'+':'')+r.delta.toFixed(1)+'% · ×'+r.value.toFixed(3);
  setAttr(el,'data-mode',modeText);
  setAttr(document.getElementById('afcmMode'),'aria-label',t('afcTitle')+' · '+modeText);
  document.getElementById('afcmMode').classList.toggle('auto',auto);
  setAttr(el,'data-reading',text);
  var needle=document.getElementById('afcmNeedle');setHidden(needle,r.x===null);
  var left=r.x===null?'':(+(r.x/2).toFixed(4))+'%';
  if(r.x!==null&&needle.style.left!==left)needle.style.left=left;
  setAttr(el,'title',t('afcTitle')+' · '+modeText);
  setAttr(el,'aria-label',el.title+' · '+text+(r.delta!==null&&Math.abs(r.delta)>20?' (±20%)':''));setAttr(el,'data-auto',String(auto));
 }
 function refresh(){
  var c=context();
  if(c.key!==key){key=c.key;invalidate();}
  if(blocked()){pause();if(!state.connected)render();return;}
  if(paused){paused=false;invalidate();}
  render();
  if(!state.connected||busy||Date.now()-lastAttempt<8000)return;
  busy=true;lastAttempt=Date.now();var token=++sequence;
  inspect().then(function(before){
   if(!valid(token,c))return;
   if(!before)throw new Error('machine_unconfirmed');
   return Promise.all([get('/api/v1/machine/calibration'),get('/api/v1/plugins/'+AFC_ID+'/status').catch(function(){return null;})]).then(function(results){
    if(!valid(token,c))return;
    return inspect().then(function(after){
     if(!valid(token,c))return;
     if(!sameMachine(before,after))throw new Error('machine_changed');
     var v=results[0]&&results[0].flowMultiplier,s=results[1];
     sample={key:c.key,identity:after,value:typeof v==='number'?v:null,status:s&&s.plugin&&(s.schemaVersion===1||afcIsV2(s))?s:null};stamp=Date.now();render();
    });
   });
  }).catch(function(){
   if(valid(token,c)){sample=null;stamp=0;render();}
  }).finally(function(){busy=false;});
 }
 function boot(){
  var ticks=document.getElementById('afcmTicks');if(!ticks)return;
  var h='';for(var i=0;i<=40;i++){var x=10+i*4.5;h+='<path class="afcm-ticks'+(i===20?' afcm-zero':'')+'" d="M'+x+' '+(i%10===0?13:i%5===0?17:21)+'V28"/>';}
  ticks.innerHTML=h;root.AFC_METER={refresh:refresh,render:render,pause:pause};refresh();setInterval(refresh,1000);
  document.addEventListener('visibilitychange',refresh);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(typeof window!=='undefined'?window:globalThis);
