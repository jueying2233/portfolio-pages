// 上线时只改这里，管理口令始终留在服务端。
window.visitAPI='https://huapi-api.1932684087.workers.dev';
(()=>{
 if(location.pathname.endsWith('/stats.html')||!visitAPI||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const page=location.pathname.split('/').pop();
 const event=page==='run.html'?'run':page==='maze.html'?'maze':'home';
 // 仅记录当天本站首次打开首页的标记，不传用户标识。禁用存储时只计浏览量。
 function send(type){
  try{if(localStorage.getItem('hp-ignore'))return}catch{}
  fetch(visitAPI.replace(/\/$/,'')+'/event',{method:'POST',body:type,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
 }
 function visit(){
  send(event);
  if(event!=='home')return;
  try{
   const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
   if(localStorage.getItem('hp-day')!==day){localStorage.setItem('hp-day',day);send('first')}
  }catch{}
 }
 visit();addEventListener('pageshow',e=>{if(e.persisted)visit()});
 // 每轮播放只记一次，暂停恢复不重复计入。跳到片尾也可能触发 ended。
 const video=document.querySelector('#film video');
 if(!video)return;
 let active=false;
 video.addEventListener('playing',()=>{if(!active){active=true;send('play')}});
 video.addEventListener('ended',()=>{if(active)send('end');active=false});
})();
