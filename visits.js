// 上线时只改这里，管理口令始终留在服务端。
window.visitAPI='https://huapi-api.1932684087.workers.dev';
(()=>{
 if(location.pathname.endsWith('/stats.html')||!visitAPI||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const page=location.pathname.split('/').pop();
 const event=page==='run.html'?'run':page==='maze.html'?'maze':'home';
 // 仅记录当天本站首次打开首页的标记，不传用户标识。禁用存储时只计浏览量。
 function send(type){
  try{if(localStorage.getItem('hp-ignore'))return}catch{}
  fetch(visitAPI.replace(/\/$/,'')+'/event',{method:'POST',body:type,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).then(response=>{
   if(!response.ok)console.warn('[访问统计]',type,response.status);
  }).catch(()=>console.warn('[访问统计] 网络请求失败',type));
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
 // 每轮仅上报一次。脚本晚到时，通过已播放区间补记，单纯拖动进度条不算起播。
 let active=false,finished=false;
 function started(){
  if(active)return;
  active=true;finished=false;send('play');
 }
 function ended(){
  if(finished)return;
  if(!active&&video.played.length)started();
  if(active)send('end');
  active=false;finished=true;
 }
 function checkProgress(){
  if(video.ended){ended();return}
  if(!active&&!video.seeking&&video.played.length&&(!finished||(!video.paused&&video.currentTime>0)))started();
 }
 video.addEventListener('playing',started);
 video.addEventListener('timeupdate',checkProgress);
 video.addEventListener('ended',ended);
 video.addEventListener('emptied',()=>{active=false;finished=false});
 // 脚本加载时用户可能已经暂停，仍可用实际播放区间确认本轮开始过。
 checkProgress();
})();
