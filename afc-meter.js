/* Read-only live machine multiplier. No calibration or mode writes originate here. */
(function(root){
 'use strict';
 function reading(value){
  if(typeof value!=='number'||!Number.isFinite(value)||value<=0)return {value:null,delta:null,x:null};
  var delta=(value-1)*100;
  return {value:value,delta:Math.abs(delta)<.00001?0:delta,x:10+180*(Math.max(-20,Math.min(20,delta))+20)/40};
 }
 if(typeof module==='object'&&module.exports){module.exports={reading:reading};return;}
 var sample=null,stamp=0,key='',busy=false,sequence=0,lastAttempt=0;
 function context(){
  var profile=typeof curProfileObj==='object'&&curProfileObj&&curProfileObj.profile;
  return {title:profile&&profile.title||'',key:JSON.stringify([state.connected,curProfileObj&&curProfileObj.id,profile])};
 }
 function render(){
  var el=document.getElementById('afcMeter');if(!el)return;
  var c=context(),fresh=sample&&sample.key===c.key&&Date.now()-stamp<20000&&state.connected;
  var s=fresh?sample.status:null,r=reading(fresh?sample.value:null);
  var match=!!(s&&s.profile&&((s.profile.title||s.profile.activeTitle)===c.title));
  var auto=!!(match&&!s.stopped&&afcAutoActive(s,c.title));
  var mode=auto?'afcTagAuto':s&&(s.enabled===false||s.plugin.enabled===false)?'afcTagOff':s&&(s.held||s.stopped||s.enabled&&s.calibrationWritesAllowed===false)?'afcTagPaused':match&&s.profile.mode==='manual'?'afcTagManual':null;
  var modeText=mode?t(mode):'—',text=r.value===null?'—':(r.delta>0?'+':'')+r.delta.toFixed(1)+'% · ×'+r.value.toFixed(3);
  el.setAttribute('data-mode',modeText);
  document.getElementById('afcmMode').setAttribute('aria-label',t('afcTitle')+' · '+modeText);
  document.getElementById('afcmMode').classList.toggle('auto',auto);
  el.setAttribute('data-reading',text);
  var needle=document.getElementById('afcmNeedle');needle.toggleAttribute('hidden',r.x===null);
  if(r.x!==null)needle.setAttribute('transform','translate('+r.x+' 0)');
  el.title=t('afcTitle')+' · '+modeText;
  el.setAttribute('aria-label',el.title+' · '+text+(r.delta!==null&&Math.abs(r.delta)>20?' (±20%)':''));el.setAttribute('data-auto',String(auto));
 }
 function refresh(){
  var c=context();
  if(c.key!==key){key=c.key;sample=null;stamp=0;lastAttempt=0;sequence++;}
  render();
  if(document.hidden||typeof _asleep!=='undefined'&&_asleep||!state.connected||busy||Date.now()-lastAttempt<8000)return;
  busy=true;lastAttempt=Date.now();var token=++sequence;
  Promise.all([
   api('GET','/api/v1/machine/calibration',null,4000).catch(function(){return null;}),
   api('GET','/api/v1/plugins/'+AFC_ID+'/status',null,4000).catch(function(){return null;})
  ]).then(function(results){
   if(token!==sequence||context().key!==c.key||!state.connected||_asleep)return;
   var v=results[0]&&results[0].flowMultiplier,s=results[1];
   sample={key:c.key,value:typeof v==='number'?v:null,status:s&&s.plugin&&(s.schemaVersion===1||afcIsV2(s))?s:null};stamp=Date.now();render();
  }).finally(function(){busy=false;});
 }
 function boot(){
  var ticks=document.getElementById('afcmTicks');if(!ticks)return;
  var h='';for(var i=0;i<=40;i++){var x=10+i*4.5;h+='<path class="afcm-ticks'+(i===20?' afcm-zero':'')+'" d="M'+x+' '+(i%10===0?13:i%5===0?17:21)+'V28"/>';}
  ticks.innerHTML=h;root.AFC_METER={refresh:refresh,render:render};refresh();setInterval(refresh,1000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(typeof window!=='undefined'?window:globalThis);
