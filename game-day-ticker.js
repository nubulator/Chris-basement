/* Standalone Game Day league ticker: Top 25 when OSU selected; all NFL for Browns/Bengals. */
(function(){
'use strict';
const host=document.getElementById('gd-ticker');
if(!host)return;
const label=host.querySelector('.gd-ticker-label');
const viewport=host.querySelector('.gd-ticker-viewport');
const nfl='https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?limit=100';
const college='https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?groups=80&limit=300';
let requestId=0, lastRendered='', lastMode='', lastMatchups='';
function selected(){const byClass=document.body.classList.contains('osu')?'osu':document.body.classList.contains('bengals')?'bengals':document.body.classList.contains('browns')?'browns':null;if(byClass)return byClass;const query=new URLSearchParams(location.search).get('team');return ['osu','browns','bengals'].includes(query)?query:'browns'}
function score(x){const s=x?.score;return s && typeof s==='object'?(s.displayValue??s.value??'0'):(s??'0')}
function rank(x){const r=Number(x?.curatedRank?.current??x?.rank??x?.team?.rank);return Number.isInteger(r)&&r>=1&&r<=25?r:null}
function teamName(x){return x?.team?.location||x?.team?.shortDisplayName||x?.team?.displayName||x?.team?.abbreviation||'TEAM'}
function localTime(date){return new Date(date).toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})+' ET'}
function status(event){const st=event?.status||{},ty=st.type||{};if(ty.state==='post')return 'FINAL';if(ty.state==='in'){const quarter=Number(st.period)||0;const period=quarter>4?'OT':quarter?'Q'+quarter:'LIVE';return period+(st.displayClock&&st.displayClock!=='0:00'?' '+st.displayClock:'')};return event?.date?localTime(event.date):'SCHEDULED'}
function item(event,osu){const players=event?.competitions?.[0]?.competitors||[];if(players.length<2)return null;if(osu&&!players.some(p=>rank(p)!==null))return null;const away=players.find(p=>p.homeAway==='away')||players[0],home=players.find(p=>p.homeAway==='home')||players[1];const state=event?.status?.type?.state;const aRank=osu?rank(away):null,hRank=osu?rank(home):null;return {away:teamName(away),home:teamName(home),aRank,hRank,aScore:score(away),hScore:score(home),playing:state==='in'||state==='post',status:status(event),priority:state==='in'?0:state==='pre'?1:2,time:Date.parse(event.date)||0}}
function empty(message){viewport.replaceChildren();const node=document.createElement('span');node.className='gd-ticker-empty';node.textContent=message;viewport.append(node)}
function render(games){if(!games.length){empty('No games to display right now');return}const track=document.createElement('div');track.className='gd-ticker-track';function group(){const g=document.createElement('div');g.className='gd-ticker-group';for(const game of games){const div=document.createElement('span');div.className='gd-ticker-game';for(const [name,ranked,scoreText] of [[game.away,game.aRank,game.aScore],[game.home,game.hRank,game.hScore]]){const nameEl=document.createElement('strong');if(ranked)nameEl.className='gd-ranked';nameEl.textContent=(ranked?'#'+ranked+' ':'')+name+(game.playing?' '+scoreText:'');div.append(nameEl)}const s=document.createElement('span');s.className='gd-time';s.textContent=game.status;div.append(s);g.append(div)}return g}track.append(group(),group());viewport.replaceChildren(track);track.style.animationDuration=Math.max(12,Math.round(track.firstElementChild.scrollWidth/95))+'s'}
function updateExisting(games){
 const nodes=viewport.querySelectorAll('.gd-ticker-game');
 if(nodes.length!==games.length*2)return false;
 for(let i=0;i<nodes.length;i++){
  const game=games[i%games.length],node=nodes[i],names=node.querySelectorAll('strong'),time=node.querySelector('.gd-time');
  if(names.length!==2||!time)return false;
  for(const [j,name,ranked,points] of [[0,game.away,game.aRank,game.aScore],[1,game.home,game.hRank,game.hScore]]){
   names[j].className=ranked?'gd-ranked':'';
   names[j].textContent=(ranked?'#'+ranked+' ':'')+name+(game.playing?' '+points:'');
  }
  time.textContent=game.status;
 }
 return true;
}
let activeRequest;
async function refresh() {
 const osu = selected() === 'osu';
 const mode = osu ? 'college' : 'nfl';
 if (activeRequest && mode === lastMode) return;
 if (activeRequest) activeRequest.abort();
 const controller = new AbortController();
 activeRequest = controller;
 const id = ++requestId;
 const timeout = setTimeout(() => controller.abort(), 12000);
 if (lastMode !== mode) {
  lastMode = mode;
  lastRendered = '';
  lastMatchups = '';
  empty('Loading ' + (osu ? 'Top 25' : 'NFL') + ' scores.');
 }
 label.textContent = osu ? 'TOP 25' : 'NFL SCORES';
 host.setAttribute('aria-label', osu ? 'Top 25 college football scores' : 'NFL scores');
 try {
  const response = await fetch(osu ? college : nfl, { cache: 'no-store', signal: controller.signal });
  if (!response.ok) throw Error('Scores unavailable');
  const data = await response.json();
  if (id !== requestId) return;
  if (!Array.isArray(data.events)) throw Error('Scoreboard is missing events');
  const games = data.events.map(event => item(event, osu)).filter(Boolean)
   .sort((a, b) => a.priority - b.priority || a.time - b.time);
  const signature = JSON.stringify(games);
  if (signature === lastRendered) return;
  const matchups = JSON.stringify(games.map(game => [game.away, game.home]));
  if (matchups !== lastMatchups || !updateExisting(games)) render(games);
  lastMatchups = matchups;
  lastRendered = signature;
 } catch {
  if (id !== requestId) return;
  lastRendered = '';
  lastMatchups = '';
  empty('Scores temporarily unavailable • retrying automatically');
 } finally {
  clearTimeout(timeout);
  if (id === requestId) activeRequest = null;
 }
}
refresh();setInterval(()=>{const mode=selected()==='osu'?'college':'nfl';if(mode!==lastMode||!document.hidden)refresh()},5000);
for(const id of ['osu','browns','bengals'])document.getElementById(id)?.addEventListener('click',()=>{const mode=id==='osu'?'college':'nfl';if(mode!==lastMode){lastMode='';queueMicrotask(refresh)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
