// 上线时只改这里，管理口令始终留在服务端。
window.visitAPI='https://huapi-api.1932684087.workers.dev';
(()=>{
 if(location.pathname.endsWith('/stats.html')||!visitAPI)return;
 // 仅在带测试参数的首页显示回执，普通扫码不改变页面。
 const panel=/(?:^|[?&])checkstats=1(?:&|$)/.test(location.search)?document.createElement('div'):null;
 const reports={};
 if(panel){
  panel.style.cssText='position:fixed;top:10px;left:10px;z-index:2147483647;color:white;background:#132327ef;padding:12px;border-radius:8px;font:14px/1.7 sans-serif;white-space:pre-line;pointer-events:auto';
  panel.onclick=()=>panel.remove();document.body.appendChild(panel);
 }
 function show(type,msg){
  if(!panel)return;
  reports[type]=msg;
  panel.textContent='统计测试 · 点此关闭（下方回执来自 Cloudflare）\n'+Object.keys(reports).map(k=>k+'  '+reports[k]).join('\n');
 }
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'){show('隐私设置','已停止统计');return}
 // 排除自己的浏览器时不加载第三方脚本。百度异步加载，失败不影响原统计。
 try{if(localStorage.getItem('hp-ignore')){show('统计','已排除此浏览器');return}}catch{}
 try{
  window._hmt=window._hmt||[];
  const hm=document.createElement('script');
  hm.async=true;
  hm.src='https://hm.baidu.com/hm.js?e6dea873d5e2db329f0471395c4ae93f';
  hm.onload=()=>show('百度脚本','已加载，数据以百度报表为准');
  hm.onerror=()=>show('百度脚本','加载失败');
  document.head.appendChild(hm);
 }catch{show('百度脚本','无法加载')}
 // 百度自动记录页面浏览，另行记录游戏入口与视频事件，避免再次上报浏览量。
 const actions={play:['正片','起播'],end:['正片','到达片尾'],maze:['小游戏','打开迷宅'],run:['小游戏','打开还贷记']};
 const page=location.pathname.split('/').pop();
 const event=page==='run.html'?'run':page==='maze.html'?'maze':'home';
 // 仅记录当天本站首次打开首页的标记，不传用户标识。禁用存储时只计浏览量。
 // 收到数据库写入成功的回执才标记首访。网络失败时不盲目重发，避免重复累加。
 async function send(type,day){
  const name={home:'首页',first:'每日访客',play:'起播',end:'片尾',run:'跑酷',maze:'迷宅'}[type];
  try{if(localStorage.getItem('hp-ignore')){show(name,'已排除此浏览器');return}}catch{}
  if(actions[type])try{window._hmt.push(['_trackEvent',...actions[type]])}catch{show('百度事件','提交失败')}
  const start=Date.now();
  show(name,'发送中');
  const timer=setTimeout(()=>show(name,'等待回执超过 5 秒'),5000);
  try{
   const res=await fetch(visitAPI+'/event',{method:'POST',body:type,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'});
   if(res.status!==204){show(name,'异常 HTTP '+res.status);return}
   if(day)try{localStorage.setItem('hp-day',day)}catch{}
   show(name,'已写入 · '+((Date.now()-start)/1000).toFixed(1)+' 秒');
  }catch{show(name,'网络失败，写入未确认')}
  finally{clearTimeout(timer)}
 }
 function visit(){
  send(event);
  if(event!=='home')return;
  try{
   const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
   if(localStorage.getItem('hp-day')!==day)send('first',day);
   else show('每日访客','今天已统计');
  }catch{show('每日访客','本地存储不可用')}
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
