'use strict';
// Keep both languages on the Live entry point. Ignore the prototype's generic 'lang' key.
const requested=new URLSearchParams(location.search).get('lang');
const explicit=requested==='ru'||requested==='en';
let lang='ru';
try {
  if(explicit)localStorage.setItem('storage-challenge.language',requested);
  if(!explicit&&!location.pathname.endsWith('/index-ru.html')&&localStorage.getItem('storage-challenge.language')==='en')lang='en';
} catch {}
if(explicit)lang=requested;
document.documentElement.lang=lang;
const ru=lang==='ru', t=(a,b)=>ru?a:b;
if('scrollRestoration' in history)history.scrollRestoration='manual';
const $=id=>document.getElementById(id);
const el=(tag,value,cls)=>{const a=document.createElement(tag);if(value!=null)a.textContent=value;if(cls)a.className=cls;return a};
const icon=name=>{const i=el('i',null,'icon');i.style.setProperty('--icon','url("icons/'+name+'.svg")');return i};
const colors=['#ff699f','#62bcff','#ffaa59','#58e6a2'];
const symbols=['heart','message-circle','repeat-2','users'];
const names=[t('Лайки','Likes'),t('Комментарии','Comments'),t('Репосты и отправки','Shares'),t('Подписчики','Followers'),t('Просмотры','Views'),t('Все действия','All actions')];
const keys=['likes','comments','shares','followers'],rates=['like_rate','comment_rate','share_rate','follower_rate'];
const num=n=>n==null?'—':n.toLocaleString(lang,{maximumFractionDigits:2});
function size(n){
  if(n==null)return '—';
  const i=Math.max(0,Math.min(4,Math.floor(Math.log10(Math.max(1,Math.abs(n)))/3)));
  return num(n/1000**i)+' '+t(['Б','КБ','МБ','ГБ','ТБ'],['B','KB','MB','GB','TB'])[i];
}
const lite=matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.hardwareConcurrency<=2||navigator.connection?.saveData;
document.body.classList.toggle('lite',!!lite);
const pages={home:t('Главная','Live'),stats:t('Статистика','Stats'),videos:t('Ролики','Videos'),rules:t('Правила','Rules')};
for(const [id,title] of Object.entries(pages)){
  const a=el('a',title);a.href='#'+id;$('nav').append(a);
  if(id!=='home')$(id).querySelector('h1').textContent=title;
}
for(const a of document.querySelectorAll('.langs a')){
  a.classList.toggle('active',a.lang===lang);
  if(a.lang===lang)a.setAttribute('aria-current','true');
}
function route(){
  const id=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home';
  for(const key of Object.keys(pages))$(key).hidden=key!==id;
  for(const a of $('nav').children)a.classList.toggle('active',a.hash==='#'+id);
  for(const a of document.querySelectorAll('.langs a'))a.hash=id==='home'?'':'#'+id;
  scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
const footer=document.querySelector('footer');
footer.append(el('strong','Storage Challenge Live'));
for(const [href,title] of [['terms',t('Условия','Terms')],['privacy',t('Конфиденциальность','Privacy')],['https://github.com/Ogyyy29/storage-challenge/issues',t('Связаться','Contact')]]){
  const a=el('a',title);a.href=href.startsWith('http')?href:href+t('-ru','')+'.html';footer.append(a);
}
$('how').href='#rules';$('how').textContent=t('Как участвовать','How to play');
$('profile').append(icon('arrow-up-right'));
$('drive').textContent=t('ЗАНЯТО НА SSD','SSD USED');
$('activity').textContent=t('Вклад зрителей','Audience activity');
$('feedTitle').textContent=t('Последние начисления','Recent activity');
$('todayTitle').textContent=t('Сегодня','Today');
$('note').textContent=t('Репосты и отправки — все действия «Поделиться» (share_count). TikTok не выделяет репосты отдельно.','Shares include all share actions (share_count). TikTok does not provide a separate repost count.');
$('rulesNote').textContent=t('Участвуй в TikTok на роликах челленджа. Новые действия учитываются при следующем замере. Начисленные байты попадают в очередь. На экране ноутбука показано только реально выделенное место. Цветовые эффекты художественные.','Interact with challenge videos on TikTok. New actions count at the next measurement. Earned bytes enter a queue. The laptop shows only actual disk usage. Visual effects are artistic.')+' '+$('note').textContent;
function shape(parent,tag,attrs){
  const a=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);
  parent.append(a);return a;
}
for(let i=0;i<36;i++)shape($('segments'),'rect',{x:151+i*9.4,y:199,width:7,height:18,rx:2,fill:'#2b3d4a'});
for(let j=0;j<5;j++){
  const n=j===4?9:15,step=25+j*1.6;
  for(let i=0;i<n;i++){
    const x=320+(i-n/2)*step+(j===4&&i<5?-3*step:j===4?3*step:0);
    shape($('keyboard'),'rect',{x,y:301+j*9,width:(j===4&&i===4?7:1)*step-3,height:6,rx:1.6,fill:'#07121d',stroke:'currentColor','stroke-width':.55});
  }
}
for(const side of [0,1])for(let i=0;i<7;i++){
  const y=76+i*30;
  const d='M-14 '+y+'h'+(32+i*4)+'l24 '+(i<3?17:-17)+'H99';
  const transform=side?'translate(640 0) scale(-1 1)':'';
  shape($('traces'),'path',{d,transform,opacity:.2});
  const p=shape($('traces'),'path',{d,transform,class:'pulse','stroke-width':2});p.style.animationDelay=-i*.61+'s';
}
const empty=()=>el('p',t('Пока нет опубликованных данных.','No data published yet.'));
const row=(a,b)=>{const d=el('div',null,'row');d.append(el('span',a),el('em',b));return d};
const block=(parent,title,items)=>{
  const box=el('article');box.append(el('h2',title),...(items.length?items:[empty()]));$(parent).append(box);return box;
};
function move(start,k){
  if(lite||document.hidden||$('home').hidden)return;
  const a=start.getBoundingClientRect(),b=$('used').getBoundingClientRect();
  const i=icon(symbols[k]);i.classList.add('fly');Object.assign(i.style,{left:a.x+'px',top:a.y+'px',color:colors[k]});
  document.body.append(i);
  i.animate([{opacity:1},{transform:'translate('+(b.x+b.width/2-a.x)+'px,'+(b.y-a.y)+'px) scale(.5)',opacity:0}],{duration:900,easing:'ease-in'}).onfinish=()=>i.remove();
}
function count(node,from,to,format=num){
  node.textContent=format(to);
  if(lite||from==null||from===to||document.hidden||$('home').hidden)return;
  const start=performance.now();
  function frame(now){
    if(!node.isConnected)return;
    const p=Math.min(1,Math.max(0,(now-start)/650));
    node.textContent=format(Math.round(to-(to-from)*(1-p)**3));
    if(p<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
let current=null, loaded=false, lastVersion=0, offline=false;
function status(){
  const d=current,x=d?.live;
  const age=Date.now()-Date.parse(d?.last_heartbeat);
  const on=x?.source==='production'&&age>=-60000&&age<420000;
  const done=x?.state==='closed'||(d&&d.occupied_bytes>=d.limit_bytes);
  const text=done?t('ЗАВЕРШЁН','FINISHED'):x?.state==='paused'?t('ПАУЗА','PAUSED'):x?.source==='manual'?t('ВРУЧНУЮ','MANUAL'):on&&!offline?'LIVE':!loaded&&!offline?t('СИНХРОНИЗАЦИЯ','SYNCING'):'OFFLINE';
  $('status').textContent=text;$('status').classList.toggle('on',text==='LIVE');
  $('network').textContent=offline?t('Нет связи с облаком. Повторим запрос автоматически.','Cloud unavailable. Retrying automatically.'):'';
}
function render(d,old){
  const x=d?.live||{}, visible=x.visible||[0,1,2,3],ratio=d?Math.min(1,d.occupied_bytes/d.limit_bytes):0;
  document.documentElement.style.setProperty('--a',ratio>.95?'#ff7180':ratio>.75?'#ffbc67':['#53f3cf','#bca1ff','#64caff'][x.theme]||'#53f3cf');
  $('title').replaceChildren(...(x.title?[x.title]:[t('Зрители против','Viewers vs'),el('br'),el('em',t('ноутбука','the laptop'))]));
  $('description').textContent=x.description||t('Каждый лайк, комментарий, репост и подписка занимает место на SSD моего ноутбука. Следи за результатами в реальном времени.','Every like, comment, share and follow takes up space on my laptop’s SSD. Watch the challenge unfold in real time.');
  const profile=/^https:\/\/www\.tiktok\.com\/@[\w.]{1,32}$/.test(x.profile)?x.profile:'';
  $('profile').hidden=!profile;if(profile)$('profile').href=profile;
  $('season').textContent=d?t('Сезон '+d.season+'  /  День '+d.challenge_day,'Season '+d.season+'  /  Day '+d.challenge_day):t('Ждём первую публикацию','Awaiting first update');
  count($('used'),old?.occupied_bytes,d?.occupied_bytes,size);
  $('percentage').textContent=d?num(ratio*100)+'%  /  '+size(d.limit_bytes):t('НЕТ ДАННЫХ','NO DATA');
  [...$('segments').children].forEach((a,i)=>a.setAttribute('fill',i<ratio*36?'currentColor':'#2b3d4a'));
  $('summary').replaceChildren();
  for(const [title,v] of [[t('Осталось','Remaining'),d?Math.max(0,d.limit_bytes-d.occupied_bytes):null],[t('Начислено','Earned'),d?.accrued_bytes],[t('В очереди','Queued'),x.queue],[t('За сегодня','Today'),d?.today_bytes]]){
    const box=el('div');box.append(el('small',title),el('strong',size(v)));$('summary').append(box);
  }
  $('fresh').textContent=d?t('Обновлено ','Updated ')+new Date(d.updated_at).toLocaleString(lang):t('Ожидание данных от владельца','Waiting for owner data');
  $('cards').replaceChildren();
  for(const k of visible){
    const v=d?.[keys[k]],prev=old?.live?.visible?.includes(k)?old[keys[k]]:null;
    const card=el('div',null,'card'),title=el('div',null,'metric'),value=el('strong');
    card.style.setProperty('--c',colors[k]);title.append(icon(symbols[k]),names[k]);card.append(title,value);
    const latest=x.feed?.find(a=>a[1]===k);
    card.append(el('em',latest?'+'+num(latest[2])+' · +'+size(latest[3]):t('Прирост —','Change —')),
      el('small',size(d?.[rates[k]])+t(' за действие',' per action')),el('small',t('Вклад · ','Earned · ')+size(x.amounts?.[k])));
    $('cards').append(card);count(value,prev,v);
    if(prev!=null&&v>prev)move(title,k);
  }
  if(!visible.length)$('cards').append(empty());
  $('feed').replaceChildren(...(x.feed?.length?x.feed.map(([ts,k,n,b])=>{
    const a=row('+'+num(n)+' · '+names[k],'+'+size(b));a.prepend(el('small',new Date(ts*1000).toLocaleString(lang)));a.style.setProperty('--c',colors[k]);return a;
  }):[empty()]));
  $('today').replaceChildren(...(d?[row(t('Начислено сегодня','Earned today'),size(d.today_bytes)),row(t('Осталось до цели','To goal'),size(Math.max(0,d.limit_bytes-d.occupied_bytes))),row(t('Цель сезона','Season goal'),size(d.limit_bytes))]:[empty()]));
  $('clips').replaceChildren();
  if(!profile||!x.videos?.length)$('clips').append(empty());
  else for(const [id,desc,stats] of x.videos){
    if(!/^\d+$/.test(id))continue;
    const box=block('clips',desc||'TikTok',Object.entries(stats).map(([k,n])=>row(names[k],num(n))));
    const link=el('a',t('Смотреть в TikTok','Watch on TikTok'),'cta');link.href=profile+'/video/'+id;link.target='_blank';link.rel='noopener noreferrer';box.append(link);
  }
  analytics(d,x);
  const signature=JSON.stringify(d&&[d.limit_bytes,...rates.map(k=>d[k])]);
  if($('calculator').dataset.signature!==signature){calculator(d);$('calculator').dataset.signature=signature}
  status();
}
function analytics(d,x){
  const h=x.history||[];
  $('charts').replaceChildren();$('insights').replaceChildren();
  for(const [title,k] of [[t('Заполнение SSD','SSD usage'),2],[t('Действия по дням','Daily actions'),3]]){
    const box=block('charts',title,[]);
    if(h.length){
      box.lastChild.remove();
      const svg=shape(box,'svg',{viewBox:'0 0 500 154',role:'img','aria-label':title});
      const peak=Math.max(1,...h.map(r=>r[k])),step=490/h.length;
      h.forEach((v,i)=>{
        const height=v[k]*138/peak;
        const bar=shape(svg,'rect',{x:5+i*step,y:144-height,width:Math.min(36,step*.78),height,rx:2,fill:'var(--a)'});
        shape(bar,'title',{}).textContent=v[0]+' · '+(k===2?size(v[k]):num(v[k]));
      });
      box.append(row(h[0][0],h.at(-1)[0]));
    }
  }
  const sample=h.slice(-8,-1);
  const best=h.reduce((a,b)=>a&&a[1]>=b[1]?a:b,null);
  const pace=sample.length>=3&&sample.every(r=>r[4])?(sample.at(-1)[2]-sample[0][2])/(sample.length-1):0;
  block('insights',t('Итоги','Highlights'),best?[row(t('Лучший день','Best day'),best[0]+' · '+size(best[1])),row(t('До цели при текущем темпе','Estimated time left'),pace>0&&d.occupied_bytes<d.limit_bytes?Math.ceil((d.limit_bytes-d.occupied_bytes)/pace)+t(' дн.',' days'):t('Нет прогноза','No forecast'))]:[]);
  const translations={'Первый лайк':'First like','Первый комментарий':'First comment','Первый подписчик':'First follower','Самый активный день':'Most active day','Рекорд суточного начисления':'Daily record','Лайки':'Likes','Комментарии':'Comments','Отправки':'Shares','Подписчики':'Followers','Просмотры':'Views','Байт':'Bytes','Первый':'First','ГБ':'GB','МБ':'MB'};
  block('insights',t('Достижения','Achievements'),(x.awards||[]).map(s=>row('★',ru?s:Object.entries(translations).reduce((a,[k,v])=>a.replace(k,v),s))));
  block('insights',t('Активные события','Active events'),(x.events||[]).filter(v=>v[2]*1000>Date.now()).map(([k,p,end])=>row(names[k]+' · '+p+'%',new Date(end*1000).toLocaleString(lang))));
  block('insights',t('Архив сезонов','Season archive'),(x.archive||[]).map(([day,n,goal])=>row(day,size(n)+' / '+size(goal))));
  $('days').replaceChildren(el('h2',t('История по дням','Daily history')),...(h.length?[...h].reverse().map(([day,b,used,n])=>row(day+' · '+num(n)+t(' действ.',' actions'),'+'+size(b)+' · SSD '+size(used))):[empty()]));
}
function calculator(d){
  const box=$('calculator'),values=[...box.querySelectorAll('input')].map(a=>a.value);
  box.replaceChildren(el('h2',t('Калькулятор места','Space calculator')),el('p',t('Расчёт не меняет статистику. Тарифы за одно действие.','Estimates do not affect the challenge. Rates per action.')));
  if(!d){box.append(empty());return}
  const out=el('strong'),inputs=[];
  function calc(){out.textContent=size(inputs.reduce((s,a,i)=>s+Math.min(1e6,Math.max(0,Math.floor(Number(a.value)||0)))*d[rates[i]],0))}
  rates.forEach((r,i)=>{
    const a=el('input');a.type='number';a.inputMode='numeric';a.min=0;a.max=1000000;a.value=values[i]||0;a.setAttribute('aria-label',names[i]);inputs.push(a);
    a.oninput=calc;a.onchange=()=>{a.value=Math.min(1e6,Math.max(0,Math.floor(Number(a.value)||0)));calc()};
    const field=row(names[i]+' · '+size(d[r]),'');field.lastChild.replaceWith(a);box.append(field);
  });
  box.append(el('p',t('Итого, до 1 000 000 действий каждого типа','Total, up to 1,000,000 of each action')),out,row(t('Лимит сезона','Season limit'),size(d.limit_bytes)));calc();
}
const project='https://iznsmyxlthfasgzcnsbo.supabase.co',key='sb_publishable_8etB1dz1SOwNITA4flw2Fg_EYoI6Za5';
let client,channel,presence,timer,clock,abort,epoch=0,attempt=0,subscribed=false;
function viewers(){
  if(!current?.live?.presence||!subscribed){
    $('presence').hidden=true;
    const prev=presence;presence=null;
    if(prev)client.removeChannel(prev);return;
  }
  if(presence)return;
  const pc=presence=client.channel('audience');
  pc.on('presence',{event:'sync'},()=>{
    if(pc!==presence)return;
    $('presence').textContent=t('Вкладок · ','Tabs · ')+Object.values(pc.presenceState()).flat().length;
    $('presence').hidden=false;
  }).subscribe(state=>{if(state==='SUBSCRIBED'&&pc===presence)pc.track({online:true});else if(pc===presence&&['CLOSED','CHANNEL_ERROR','TIMED_OUT'].includes(state))fallback(epoch)});
}
function accept(data){
  const version=Date.parse(data?.updated_at)||0;
  if(version<lastVersion)return;
  loaded=true;offline=false;
  if(!data?.live&&current){offline=true;status();return}
  const d=data?.live?.source&&version&&!data.live.hidden&&data.limit_bytes>0?data:null;
  if(d&&current&&d.live.revision===current.live.revision){
    if(Date.parse(d.last_heartbeat)>Date.parse(current.last_heartbeat))current.last_heartbeat=d.last_heartbeat;
    status();return;
  }
  const old=d&&d.season===current?.season&&d.live.source===current.live.source?current:null;
  lastVersion=version;current=d;render(d,old);viewers();
}
async function read(id){
  abort?.abort();
  const controller=abort=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
  try{
    const response=await fetch(project+'/rest/v1/live_stats?id=eq.1&select=*',{headers:{apikey:key},signal:controller.signal,cache:'no-store'});
    if(!response.ok)throw Error();
    const rows=await response.json();
    if(id===epoch&&controller===abort&&rows[0]?.id===1)accept(rows[0]);
    else if(!rows.length)throw Error();
  }catch{
    if(id===epoch&&controller===abort){offline=true;status()}
  }finally{clearTimeout(timeout)}
}
function stop(){
  epoch++;clearTimeout(timer);clearInterval(clock);abort?.abort();subscribed=false;
  if(client){const old=client;old.removeAllChannels().finally(()=>old.realtime.disconnect())}
  channel=presence=client=null;$('presence').hidden=true;
}
function fallback(id){
  if(id!==epoch||document.hidden)return;
  stop();
  const next=epoch;
  clock=setInterval(status,15000);
  timer=setTimeout(async()=>{
    if(next!==epoch)return;
    if(++attempt%5===0)start();
    else {await read(next);fallback(next)}
  },Math.min(300000,60000*2**Math.min(3,attempt))+Math.random()*18000);
}
async function start(){
  stop();
  if(document.hidden)return;
  const id=epoch;
  clock=setInterval(status,15000);
  await read(id);
  if(id!==epoch)return;
  try{
    client=window.supabase.createClient(project,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    channel=client.channel('stats').on('postgres_changes',{event:'UPDATE',schema:'public',table:'live_stats',filter:'id=eq.1'},event=>{
      if(id===epoch)accept(event.new);
    });
    timer=setTimeout(()=>fallback(id),15000);
    channel.subscribe(state=>{
      if(id!==epoch)return;
      if(state==='SUBSCRIBED'){
        clearTimeout(timer);subscribed=true;attempt=0;viewers();read(id);
      }else if(['TIMED_OUT','CLOSED','CHANNEL_ERROR'].includes(state))fallback(id);
    });
  }catch{fallback(id)}
}
document.addEventListener('visibilitychange',()=>{
  document.body.classList.toggle('lite',!!lite||document.hidden);
  if(document.hidden){stop();document.querySelectorAll('.fly').forEach(e=>e.remove())}
  else start();
});
window.addEventListener('online',start);
window.addEventListener('offline',()=>{offline=true;status();stop()});
render(null);start();
