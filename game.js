(() => {
'use strict';
const $=id=>document.getElementById(id), cvs=$('world'), portrait=$('portrait');
ctx=cvs.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
const SAVE='yana-vanya-story-v2', N=STORY.length, TOTAL=STORY.filter(s=>s.item).length;
const challenges=[...new Set(STORY.map(s=>s.mini).filter(Boolean))];
const freshSave=()=>({chapter:0,collected:[],wins:[],done:false,finished:false});
let saved=freshSave(),replay=false;
const paused=()=>$('menu').open||$('choice').open||$('gift').open;
const wonAll=()=>challenges.length>0&&saved.wins.length===challenges.length;
const hasProgress=()=>saved.chapter||saved.collected.length||saved.wins.length||saved.done||saved.finished;
try{
 const x=JSON.parse(localStorage.getItem(SAVE));
 if(x&&Array.isArray(x.collected)){
  saved.chapter=Number.isInteger(x.chapter)?Math.max(0,Math.min(N-1,x.chapter)):0;
  saved.collected=[...new Set(x.collected.filter(i=>Number.isInteger(i)&&i>=0&&i<N&&STORY[i].item))];
  saved.wins=challenges.filter(k=>Array.isArray(x.wins)&&x.wins.includes(k));
  saved.done=!!x.done;saved.finished=!!x.finished;
 }
}catch{}
let mode='title',chapter=0,phase='pre',dlg=-1,dialogLines=[],done=false,auto=true,transition=false,camera=0,now=0,toastTimer,mini=null,activeScene=STORY[0],sceneToken=0,stepClock=0;
let musicEnabled=true;
const bedTracks=Array.from({length:6},(_,i)=>new Audio('bed-beat-'+i+'.mp3'));let bedTrack=null;
for(let a of bedTracks){a.loop=true;a.volume=.32;a.preload='auto'}
function bedMusic(track){if(track!==null&&track!==bedTrack){try{bedTracks[track].currentTime=0}catch{}}bedTrack=track;syncMusic()}
function miniPulse(kind){gameSound.fx(kind==='win'?'win':'error');const el=$('miniFlash');el.classList.remove('win','fail');void el.offsetWidth;el.classList.add(kind)}

let controls={left:false,right:false};
let player={x:85,face:1,moving:false,done:false};
const speed=155,trigger=354,exit=817;
function save(){try{localStorage.setItem(SAVE,JSON.stringify(saved))}catch{}}
function syncMusic(){
 const bedOverride=mode==='mini'&&bedTrack!==null;
 gameSound.scene(activeScene.zone,mini?.kind,mode,bedOverride);
 bedTracks.forEach((a,i)=>{if(musicEnabled&&bedOverride&&i===bedTrack){a.volume=.32;a.play().catch(()=>{})}else a.pause()})
}
function updateHeader(){
 const wins=saved.wins.length+' / '+challenges.length;
 $('winCount').textContent='✓ '+wins;
 $('chapBtn').setAttribute('aria-label','Главы. Мини-игр без пропуска: '+wins);
 $('count').textContent=saved.collected.length+' / '+TOTAL;
 let value=mode==='game'||mode==='mini'?Math.round((chapter+(done?1:Math.min(.85,player.x/exit)))/N*100):(mode==='end'||mode==='cinematic')?100:Math.round(saved.collected.length/TOTAL*100);
 $('percent').textContent=value+'%';$('progressFill').style.width=value+'%';
 $('progressLabel').textContent=mode==='game'||mode==='mini'?'ПУТЕШЕСТВИЕ':(mode==='end'||mode==='cinematic')?'ИСТОРИЯ ПРОЙДЕНА':'НАЧАЛО ИСТОРИИ';
}
function setAuto(v){auto=v;$('autoBtn').textContent='Автоход: '+(v?'вкл':'выкл');$('autoBtn').setAttribute('aria-pressed',String(v))}
function setMiniUI(v){$('miniPanel').hidden=!v;$('miniControls').hidden=!v;$('underbar').hidden=v;$('game').classList.toggle('mini-active',v)}
function startAt(i,preserve=false){
 replay=false;$('reward').hidden=true;$('miniFlash').classList.remove('win','fail');
 sceneToken++;$('finalGreeting').classList.remove('visible');$('game').classList.remove('cinematic');$('fade').style.transitionDuration='';$('fade').style.opacity=0;bedTrack=null;mode='game';chapter=i;activeScene={...STORY[i]};phase='pre';dlg=-1;transition=false;mini=null;done=preserve&&saved.chapter===i&&saved.done;camera=0;
 if(done&&activeScene.trip)activeScene={...activeScene,zone:'clockhouse',where:'Петербург • дом с круглыми окнами',npc:'vanya'};if(done&&activeScene.mini==='aivar')activeScene.npc='none';if(done&&activeScene.mini==='bed'){activeScene.npc='vanya';activeScene.stood=true}
 player={x:done?385:i===0?345:85,face:1,moving:false,done};controls.left=controls.right=false;
 setMiniUI(false);$('titleScreen').hidden=true;$('endScreen').hidden=true;$('hud').hidden=false;$('objective').hidden=false;$('dialog').hidden=true;
 $('autoBtn').disabled=false;$('where').textContent=activeScene.where;$('sceneTitle').textContent=activeScene.title;
 $('objectiveText').textContent=done?'Продолжай путь вправо':activeScene.task;
 saved.chapter=i;saved.done=done;saved.finished=false;save();updateHeader();syncMusic();
 if(i===N-1&&done){finish();return}if(i===N-2&&done){activeScene.cinematic=true;moveChapter(N-1,true);return}if(i===0&&!done){activeScene.sitting=true;showDialogue(activeScene.pre)}
}
function ask(question,details,accept,action){
 const box=$('choice');
 $('question').textContent=question;$('details').textContent=details;
 $('acceptChoice').textContent=accept;
 $('cancelChoice').onclick=()=>box.close();
 $('acceptChoice').onclick=()=>{box.close();action()};
 if(mini)mini.keys={};
 box.showModal();
}
function resetGame(){
 if($('menu').open)$('menu').close();
 clearTimeout(toastTimer);$('toast').classList.remove('show');
 saved=freshSave();$('giftArt').removeAttribute('src');
 $('continueBtn').hidden=true;$('startBtn').textContent='Начать путешествие';
 setAuto(true);startAt(0);
}
function requestReset(){
 ask('Начать с самого начала?','Все воспоминания, победы в мини-играх и доступ к подарку в этом браузере будут сброшены.','Сбросить всё',resetGame);
}
function startNew(){if(hasProgress())requestReset();else resetGame()}
function showDialogue(lines){
 if(!lines?.length){afterDialogue();return}dialogLines=lines;dlg=0;player.moving=false;controls.left=controls.right=false;
 $('dialog').hidden=false;$('objectiveText').textContent='';$('objective').hidden=true;updateDialogue();
}
function updateDialogue(){
 gameSound.fx('text',.65);let [speaker,line]=dialogLines[dlg];if(activeScene.zone==='chat')activeScene.sitting=dlg<3;$('speaker').textContent=speaker.includes(' · ')?speaker.split(' · ')[0]+'  /  '+speaker.split(' · ')[1]:speaker;$('line').textContent=line;$('lineCount').textContent=(dlg+1)+' / '+dialogLines.length;
 activeScene.kiss=(!speaker&&/поцелуй|целуетесь/.test(line))||speaker==='Яна'&&line==='НЕТ ТЫ!';activeScene.fall=(!speaker&&line.includes('падает'));if(!speaker&&line.includes('убегает в туалет'))activeScene.runAway=now;const d=$('dialog');d.className=!speaker?'narration':speaker.includes(' · ')?'chat':speaker==='Яна'?'yana':speaker==='Ваня'?'vanya':'other';
 $('nextBtn').innerHTML=(dlg===dialogLines.length-1?'Продолжить':'Далее')+' <span>▸</span>';if(speaker)drawPortrait(portrait,speaker);
}
window.addEventListener('spriteatlasready',()=>{if(dlg>=0&&dialogLines[dlg]?.[0])drawPortrait(portrait,dialogLines[dlg][0])});
function showToast(item){gameSound.fx('sparkle');clearTimeout(toastTimer);$('toast').textContent='♥  Артефакт: '+item;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600)}
function startTrip(){
 const token=sceneToken;gameSound.fx('door');phase='trip';activeScene={...STORY[chapter],zone:'bus',where:'Остановка • автобус до Обводного',npc:'none'};
 $('fade').style.opacity=1;transition=true;setTimeout(()=>{if(token!==sceneToken)return;player.x=85;camera=0;$('where').textContent=activeScene.where;$('objectiveText').textContent='Дойди до автобуса';$('objective').hidden=false;$('fade').style.opacity=0;transition=false;syncMusic()},380)
}
function boardBus(){if(transition)return;const token=sceneToken;gameSound.fx('door');transition=true;phase='boarding';activeScene.boardAt=now;player.moving=false;controls.left=controls.right=false;$('objectiveText').textContent='Яна села в автобус!';setTimeout(()=>{if(token!==sceneToken)return;transition=false;openMini()},950)}
function afterDialogue(){
 dlg=-1;$('dialog').hidden=true;
 if(phase==='pre'&&STORY[chapter].trip){phase='leavingHome';activeScene.sitting=false;player.face=1;$('objective').hidden=false;$('objectiveText').textContent='Выходи из дома';return}
 if(phase==='pre'&&STORY[chapter].mini){openMini();return}
 completeScene();
}
const restartDelivery=$('restartDelivery');
restartDelivery.onclick=()=>{
 if(mode!=='mini'||mini?.kind!=='delivery'||mini.finished||paused())return;
 $('miniFlash').classList.remove('win','fail');
 mini.initDelivery();
 mini.feedback='';mini.flash=0;
 $('miniStatus').textContent=mini.status();
};
function openMini(){
 mode='mini';phase='mini';controls.left=controls.right=false;player.moving=false;$('hud').hidden=true;$('objective').hidden=true;$('dialog').hidden=true;
 setMiniUI(true);$('miniSkip').disabled=false;
 const kind=STORY[chapter].mini;
 restartDelivery.hidden=kind!=='delivery';
 restartDelivery.disabled=false;
 const session=new MiniGame(kind,()=>{
  if(mode!=='mini'||session!==mini)return;
  $('miniSkip').disabled=true;
  restartDelivery.disabled=true;
  if(!saved.wins.includes(kind)){saved.wins.push(kind);save();updateHeader()}
  setTimeout(()=>{if(mode==='mini'&&mini===session)closeMini()},780);
 },miniPulse,bedMusic,(name,vol)=>gameSound.fx(name,vol));
 mini=session;syncMusic();
 $('miniTitle').textContent=MINI[kind][0];$('miniStatus').textContent=mini.status();
 $('miniAction').textContent={dice:'Бросить кубик',wolf:'Прыжок',keeper:'Прыжок',blanket:'Тянуть',bed:'Тянуть',photo:'Снять',guard:'Отразить',theatre:'Опустить клешню',doodle:'Штрих'}[kind]||'Действие';
 $('miniAction').hidden=['delivery','maze','dance','climb','squash','cocktails','fire','dough','aivar','doodle','rats','plus'].includes(kind);
 const dpad=$('miniControls').querySelector('.dpad');dpad.hidden=!['maze','dance','climb','keeper','squash','fire'].includes(kind);dpad.querySelector('[data-key=down]').hidden=['fire','dance'].includes(kind);dpad.querySelector('[data-key=up]').hidden=kind==='fire';
 updateHeader();
}
function closeMini(){
 if(replay&&mode==='mini'){
  replay=false;mini=null;$('miniFlash').classList.remove('win','fail');
  finish();return;
 }
 if(mode!=='mini')return;bedMusic(null);$('miniFlash').classList.remove('win','fail');mini=null;setMiniUI(false);mode='game';phase='post';$('hud').hidden=false;$('objective').hidden=true;
 if(STORY[chapter].trip){activeScene={...STORY[chapter],zone:'clockhouse',where:'Петербург • дом с круглыми окнами',npc:'vanya'};player.x=354;camera=100;$('where').textContent=activeScene.where}
 if(STORY[chapter].mini==='aivar')activeScene.npc='none';if(STORY[chapter].mini==='bed'){activeScene.npc='vanya';activeScene.stood=true}
 syncMusic();if(STORY[chapter].post?.length)showDialogue(STORY[chapter].post);else completeScene();
}
function completeScene(){
 phase='done';activeScene.kiss=false;activeScene.fall=false;done=true;player.done=true;$('dialog').hidden=true;$('objective').hidden=false;$('objectiveText').textContent=chapter===N-1?'С Новым годом!':'Продолжай путь вправо';
 if(STORY[chapter].item&&!saved.collected.includes(chapter)){saved.collected.push(chapter);showToast(STORY[chapter].item)}
 saved.chapter=chapter;saved.done=true;save();updateHeader();
 if(chapter===N-1){startFinale();return}if(chapter===N-2){activeScene.cinematic=true;$('objective').hidden=true;moveChapter(N-1,true)}
}
function next(){
 if(paused()||transition)return;
 if(mode==='title'){if(saved.finished)finish();else if(hasProgress())startAt(saved.chapter,true);else startNew();return}
 if(mode==='mini'){if(!mini?.finished){mini?.press('action');mini?.release('action')}return}
 if(mode!=='game')return;
 syncMusic();
 if(dlg>=0){dlg++;if(dlg<dialogLines.length){updateDialogue();return}afterDialogue();return}
 if(phase==='leavingHome')return;
 if(!done&&player.x>(phase==='trip'?400:260)){player.x=Math.max(player.x,phase==='trip'?480:trigger);if(phase==='trip')boardBus();else showDialogue(activeScene.pre)}
}
function moveChapter(i,slow=false){
 if(transition||mode!=='game')return;let token=sceneToken;transition=true;player.moving=false;controls.left=controls.right=false;
 $('fade').style.transitionDuration=slow?'1.5s':'.38s';$('fade').style.opacity=1;
 if(!slow)gameSound.fx('door',.45);
 setTimeout(()=>{if(token!==sceneToken)return;startAt(i);if(slow)$('fade').style.transitionDuration='1.5s';$('fade').style.opacity=0},slow?1600:420)
}
function startFinale(){
 const token=sceneToken;mode='cinematic';activeScene.kiss=true;activeScene.cinematic=true;activeScene.finaleAt=now;
 player.moving=false;controls.left=controls.right=false;$('objective').hidden=true;$('hud').hidden=true;
 $('game').classList.add('cinematic');$('autoBtn').disabled=true;$('finalGreeting').classList.add('visible');
 gameSound.fx('festive');syncMusic();updateHeader();
 setTimeout(()=>{if(token!==sceneToken||mode!=='cinematic')return;$('fade').style.transitionDuration='3.2s';$('fade').style.opacity=1},4700);
 setTimeout(()=>{if(token===sceneToken&&mode==='cinematic')finish()},8350);
}
function showReward(){
 $('underbar').hidden=true;
 $('rewardCount').textContent='БЕЗ ПРОПУСКА  ·  '+saved.wins.length+' / '+challenges.length;
 $('rewardText').textContent=wonAll()?'Все мини-игры пройдены!':'Для тайного подарка нужно пройти все мини игры!';
 $('rewardBtn').textContent=wonAll()?'Открыть тайный подарок ♥':'Доиграть';
 $('reward').hidden=false;
}
$('rewardBtn').onclick=()=>{
 if(mode!=='end')return;
 if(!wonAll()){openMenu('missing');return}
 $('giftArt').src=$('giftDownload').href;$('gift').showModal();gameSound.fx('sparkle');
};
$('closeGift').onclick=()=>$('gift').close();
function replayMissing(i){
 if(mode!=='end'||!STORY[i].mini||saved.wins.includes(STORY[i].mini))return;
 replay=true;chapter=i;activeScene={...STORY[i]};done=false;dlg=-1;
 $('endScreen').hidden=true;$('reward').hidden=true;openMini();
}
function finish(){
 chapter=N-1;activeScene=STORY[chapter];sceneToken++;bedTrack=null;mode='end';$('game').classList.remove('cinematic');$('finalGreeting').classList.remove('visible');$('fade').style.transitionDuration='1s';$('fade').style.opacity=0;transition=false;player.moving=false;syncMusic();setMiniUI(false);$('hud').hidden=true;$('objective').hidden=true;$('dialog').hidden=true;$('titleScreen').hidden=true;$('endScreen').hidden=false;$('autoBtn').disabled=true;saved.finished=true;saved.done=true;save();updateHeader();showReward()}
function update(dt){
 if(mode==='mini'){if(!paused()&&mini)mini.update(dt);return}
 if(mode!=='game'||transition||dlg>=0||paused()){player.moving=false;return}
 let dir=phase==='leavingHome'?1:(controls.right||auto?1:0)-(controls.left?1:0);
 if(dir){player.face=dir;player.moving=true;player.x=Math.max(24,Math.min(WORLD-20,player.x+dir*speed*dt))}else player.moving=false;
 if(player.moving){stepClock-=dt;if(stepClock<=0){gameSound.fx(activeScene.zone==='rink'?'skate':'step',.48);stepClock=.30}}else stepClock=0;
 if(phase==='leavingHome'){if(player.x>=exit)startTrip()}else if(!done&&player.x>=(phase==='trip'?480:trigger)){player.x=phase==='trip'?480:trigger;if(phase==='trip')boardBus();else showDialogue(activeScene.pre)}
 else if(done&&player.x>=exit&&chapter<N-1)moveChapter(chapter+1);
 let target=Math.max(0,Math.min(WORLD-W,player.x-250));camera+=(target-camera)*Math.min(1,dt*8);if(Math.abs(target-camera)<.2)camera=target;
}
let last=performance.now(),frame=0;
function loop(time){let dt=Math.min(.3,(time-last)/1000);last=time;if(!paused())now+=dt;update(dt);
 if(mode==='mini'&&mini){mini.draw();if(frame%4===0){$('miniStatus').textContent=mini.status();if(mini.kind==='bed')$('miniAction').hidden=!!mini.bedPuzzle}}
 else{let s=mode==='title'||mode==='end'?STORY[N-1]:activeScene;renderScene(s,mode==='title'||mode==='end'?25:camera,now,player,dlg>=0,mode==='title'||mode==='end')}
 if(++frame%12===0&&(mode==='game'||mode==='mini'))updateHeader();requestAnimationFrame(loop)
}
function openMenu(kind){controls.left=controls.right=false;if(mini)mini.keys={};const menu=$('menu'),body=$('menuBody');body.replaceChildren();
 $('resetBtn').hidden=kind!=='chap';
 if(kind==='missing'){
  $('modalKicker').textContent='БЕЗ ПРОПУСКА  ·  '+saved.wins.length+' / '+challenges.length;
  $('modalTitle').textContent='Осталось пройти';
  const list=document.createElement('div');list.className='chapter-list';
  STORY.forEach((s,i)=>{
   if(!s.mini||saved.wins.includes(s.mini))return;
   const b=document.createElement('button');b.className='chapter-row';b.textContent=MINI[s.mini][0];
   b.onclick=()=>{menu.close();replayMissing(i)};list.append(b);
  });
  body.append(list);menu.showModal();menu.scrollTop=0;return;
 }
 $('modalKicker').textContent=kind==='mem'?'СУНДУЧОК':'ПУТЕШЕСТВИЕ';$('modalTitle').textContent=kind==='mem'?'Наши воспоминания':'Главы истории';
 let note=document.createElement('p');note.className='modal-note';note.textContent=kind==='mem'?'Собрано '+saved.collected.length+' из '+TOTAL+'. Открывай памятные предметы, проходя историю.':'Без пропуска: '+saved.wins.length+' из '+challenges.length+'. Галочка отмечает победу. Выберите главу, чтобы переиграть её.';body.append(note);
 let list=document.createElement('div');list.className=kind==='mem'?'memory-list':'chapter-list';
 STORY.forEach((sc,i)=>{if(kind==='mem'){if(!sc.item)return;let card=document.createElement('div');let unlocked=saved.collected.includes(i);card.className='memory'+(!unlocked?' locked':'');card.append(iconCanvas(unlocked?sc.icon:'heart'));let label=document.createElement('span');label.textContent=unlocked?sc.item:'???';card.append(label);list.append(card)}else{let row=document.createElement('button');row.className='chapter-row'+(mode==='game'&&i===chapter?' current':'');let title=document.createElement('span');title.textContent=sc.title;let state=document.createElement('span');state.textContent=sc.mini?(saved.wins.includes(sc.mini)?'✓':'◈'):(saved.collected.includes(i)?'♥':'');if(sc.mini&&saved.wins.includes(sc.mini)){state.className='won';state.title='Пройдено без пропуска'}row.append(title,state);row.onclick=()=>{menu.close();setAuto(true);startAt(i,false)};list.append(row)}});
 body.append(list);menu.showModal()
}
 $('memBtn').onclick=()=>openMenu('mem');$('chapBtn').onclick=()=>openMenu('chap');$('endMem').onclick=()=>openMenu('mem');$('closeMenu').onclick=()=>$('menu').close();
 $('startBtn').onclick=startNew;$('continueBtn').onclick=()=>{if(saved.finished)finish();else startAt(saved.chapter,true)};$('restartBtn').onclick=requestReset;$('resetBtn').onclick=requestReset;
 $('nextBtn').onclick=next;$('actionBtn').onclick=next;$('autoBtn').onclick=()=>setAuto(!auto);$('miniSkip').onclick=()=>{
  if(mode!=='mini'||!mini||mini.finished)return;
  const current=mini;
  ask('Пропустить мини-игру?',saved.wins.includes(mini.kind)?'Предыдущая победа сохранится.':'Пропуск не засчитывается как победа. Можно будет вернуться позже.','Пропустить',()=>{
   if(mode==='mini'&&mini===current&&!mini.finished)closeMini();
  });
 };
 $('musicBtn').onclick=()=>{musicEnabled=!musicEnabled;$('musicBtn').setAttribute('aria-pressed',String(musicEnabled));$('musicBtn').textContent=musicEnabled?'♪':'♪ выкл';gameSound.setEnabled(musicEnabled);syncMusic()};
 const full=$('fullBtn');
 full.hidden=!document.fullscreenEnabled;
 function updateFull(){
  const on=!!document.fullscreenElement;
  full.title=on?'Выйти из полноэкранного режима':'На весь экран';
  full.setAttribute('aria-label',full.title);
  full.setAttribute('aria-pressed',String(on));
  full.textContent=on?'✕':'⛶';
 }
 document.addEventListener('fullscreenchange',updateFull);updateFull();
 full.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await $('app').requestFullscreen();
  }catch{full.title='Браузер не разрешил полноэкранный режим'}
  full.blur();
 };
 function bindMove(id,key){let b=$(id);function release(){controls[key]=false;b.classList.remove('active')}b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='game'&&dlg<0){b.setPointerCapture(e.pointerId);controls[key]=true;b.classList.add('active');if(key==='left'&&auto)setAuto(false)}});for(let k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,release)}
 bindMove('leftBtn','left');bindMove('rightBtn','right');
 for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;const release=()=>{mini?.release(k);b.classList.remove('active')};b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='mini'&&mini){b.setPointerCapture(e.pointerId);mini.press(k);b.classList.add('active')}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);b.addEventListener('click',e=>{if(e.detail===0&&mode==='mini'){mini?.press(k);mini?.release(k)}})}
 function canvasPointer(e,type){if(mode!=='mini'||!mini||mini.finished)return;let b=cvs.getBoundingClientRect(),left=b.left,top=b.top,bw=b.width,bh=b.height;if(getComputedStyle(cvs).objectFit==='contain'){let scale=Math.min(bw/W,bh/H);let w=W*scale,h=H*scale;left+=(bw-w)/2;top+=(bh-h)/2;bw=w;bh=h}let x=(e.clientX-left)*W/bw,y=(e.clientY-top)*H/bh;if(type==='down'&&(x<0||x>W||y<0||y>H))return;if(type==='down'){e.preventDefault();cvs.setPointerCapture(e.pointerId)}if(type==='move'&&!e.buttons&&['dough','aivar','blanket','bed','doodle'].includes(mini.kind))return;mini.pointer(type,x,y)}
 cvs.addEventListener('pointerdown',e=>canvasPointer(e,'down'));cvs.addEventListener('pointermove',e=>canvasPointer(e,'move'));cvs.addEventListener('pointerup',e=>canvasPointer(e,'up'));cvs.addEventListener('pointercancel',e=>canvasPointer(e,'up'));
 function keyName(e){return {KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',Space:'action',Enter:'action',KeyE:'action'}[e.code]}
 window.addEventListener('keydown',e=>{if(paused())return;let k=keyName(e);if(!k)return;
 if(e.target===restartDelivery&&(e.code==='Enter'||e.code==='Space'))return;
 if(mode==='mini'){e.preventDefault();if(mini?.finished)return;if(!e.repeat)mini?.press(k);return}
 if(k==='action'){if(e.target instanceof HTMLButtonElement&&e.code==='Enter')return;e.preventDefault();if(!e.repeat)next();return}
 if(['left','right'].includes(k)){e.preventDefault();if(mode==='game'&&dlg<0){controls[k]=true;if(k==='left'&&auto)setAuto(false)}}});
 window.addEventListener('keyup',e=>{let k=keyName(e);if(k){controls[k]=false;mini?.release(k)}});
 window.addEventListener('blur',()=>{controls.left=controls.right=false;if(mini)mini.keys={}});
 setAuto(true);if(hasProgress()){$('continueBtn').hidden=false;$('startBtn').textContent='Начать заново'}
 updateHeader();requestAnimationFrame(loop);
})();
