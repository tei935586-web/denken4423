'use strict';
const Sound=(()=>{
 const key='denken4423-sound-v1', types=['game','study','bgm'], names=['ゲーム','勉強','BGM'];
 const defaults={mute:false,game:{on:true,volume:50},study:{on:true,volume:50},bgm:{on:false,volume:100}};
 let generation=0;
 let cfg=JSON.parse(JSON.stringify(defaults)),ctx=null, voices=new Set();
 try{const s=JSON.parse(localStorage.getItem(key));if(s){cfg.mute=s.mute===true;for(const t of types){if(typeof s[t]?.on==='boolean')cfg[t].on=s[t].on;if(Number.isFinite(s[t]?.volume))cfg[t].volume=Math.max(0,Math.min(100,s[t].volume));}}}catch{}
 // One-time migration; preserve all switches and other volumes.
 try{if(localStorage.getItem(key+'-bgm12')!=='1'){cfg.bgm.volume=100;localStorage.setItem(key,JSON.stringify(cfg));localStorage.setItem(key+'-bgm12','1')}}catch{}
 const music=new Audio('./assets/sound/bgm/shizuku.mp3');music.loop=true;music.preload='none';music.volume=1;
 let musicGain=null,musicSource=null;
 function musicGraph(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx??=new AC();if(!musicGain){musicGain=ctx.createGain();musicGain.gain.value=0;musicSource=ctx.createMediaElementSource(music);musicSource.connect(musicGain);musicGain.connect(ctx.destination);}return true;}
 let inGame=false,preview=false,fade=null,mediaToken=0;
 function syncMusic(immediate=false){
  const token=++mediaToken;clearInterval(fade);const wanted=(inGame||preview)&&!cfg.mute&&cfg.bgm.on&&cfg.bgm.volume>0&&!document.hidden;
  if(!wanted&&!musicGain){music.pause();return;}
  try{if(!musicGraph())return;}catch{music.pause();return;}
  const target=wanted?cfg.bgm.volume/100:0;
  if(wanted){if(ctx.state!=='running')ctx.resume().catch(()=>{});music.play().catch(()=>{});}
  const g=musicGain.gain,now=ctx.currentTime;g.cancelScheduledValues(now);
  if(immediate){g.setValueAtTime(target,now);if(!wanted)music.pause();return;}
  g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(target,now+1);
  if(!wanted)fade=setTimeout(()=>{if(token===mediaToken)music.pause()},1000);
 }
 function scene(game){if(inGame===game&&!preview)return;inGame=game;preview=false;syncMusic();}
 function stop(){generation++;for(const o of voices){try{o.stop()}catch{}}voices.clear()}
 function save(){try{localStorage.setItem(key,JSON.stringify(cfg))}catch{}}
 function set(t,k,v){if(t==='mute')cfg.mute=!!v;else if(types.includes(t)){if(k==='on')cfg[t].on=!!v;else if(k==='volume'&&Number.isFinite(+v))cfg[t].volume=Math.max(0,Math.min(100,+v));}stop();save();if(t==='mute'||t==='bgm'){if(cfg.mute||!cfg.bgm.on)preview=false;syncMusic(true)}}
 async function play(t,notes=[[660,0.08],[880,0.12]],wave='triangle'){
  if(!types.includes(t)||cfg.mute||!cfg[t].on||!cfg[t].volume||document.hidden)return false;
  const token=generation;
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx??=new AC();if(ctx.state!=='running')await ctx.resume();if(token!==generation||cfg.mute||!cfg[t].on||!cfg[t].volume||document.hidden||ctx.state!=='running')return false;let at=ctx.currentTime+.015;for(const [hz,d] of notes){const o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;o.frequency.value=hz;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.12*cfg[t].volume/100,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(ctx.destination);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect()};o.start(at);o.stop(at+d+.01);at+=d+.025;}return true}catch{return false}
 }
 const studyNotes={select:[[660,.045]],start:[[392,.07],[523,.07],[659,.13]],correct:[[659,.075],[880,.12]],wrong:[[330,.11],[262,.16]],next:[[523,.045]],master:[[523,.065],[659,.065],[880,.14]],complete:[[523,.08],[659,.08],[784,.08],[1047,.24]],finish:[[392,.09],[523,.09],[659,.09],[784,.22]]};
 function study(name){if(!studyNotes[name])return;stop();return play('study',studyNotes[name]);}
 const gameNotes={buy:[[988,.065],[1319,.11]],poor:[[294,.08],[220,.12]],room:[[523,.06],[784,.06],[1047,.13]],name:[[659,.06],[988,.12]],open:[[660,.045]],close:[[440,.045]],pet:[[523,.06],[784,.10]],eat:[[330,.07],[440,.07],[330,.07],[523,.13]],happy:[[784,.07],[988,.07],[1175,.12]],sad:[[392,.12],[294,.18]],level:[[392,.10],[523,.10],[659,.10],[784,.10],[1047,.25]],love:[[523,.12],[659,.12],[784,.12],[659,.12],[1047,.28]],sleep:[[440,.15],[330,.22]]};
 function game(name){if(!gameNotes[name])return;stop();return play('game',gameNotes[name]);}
 function html(){return `<button id="soundMute" type="button" aria-pressed="${cfg.mute}">${cfg.mute?'一括ミュート解除':'すべてのサウンドを消す'}</button><p class="muted">${cfg.mute?'すべての音を停止中':'個別設定を保持したまま一括消音できます'}</p>`+types.map((t,i)=>`<div class="sound-group"><label><input type="checkbox" data-sound-on="${t}" ${cfg[t].on?'checked':''} ${cfg.mute?'disabled':''}> ${names[i]}</label><label>音量 <output id="sound-${t}">${cfg[t].volume}%</output><input type="range" min="0" max="100" step="5" value="${cfg[t].volume}" data-sound-volume="${t}" ${cfg.mute||!cfg[t].on?'disabled':''}></label><button type="button" data-sound-test="${t}" ${cfg.mute||!cfg[t].on?'disabled':''}>試聴</button></div>`).join('')+'<p class="muted">BGM：育成画面のみ再生。雫のワルツ / BGMer</p><p id="soundStatus" role="status"></p>'}
 function bind(redraw){const m=document.getElementById('soundMute');if(!m)return;m.onclick=()=>{set('mute',null,!cfg.mute);redraw()};document.querySelectorAll('[data-sound-on]').forEach(e=>e.onchange=()=>{set(e.dataset.soundOn,'on',e.checked);redraw()});document.querySelectorAll('[data-sound-volume]').forEach(e=>e.oninput=()=>{set(e.dataset.soundVolume,'volume',+e.value);document.getElementById('sound-'+e.dataset.soundVolume).textContent=e.value+'%'});document.querySelectorAll('[data-sound-test]').forEach(e=>e.onclick=async()=>{const t=e.dataset.soundTest;stop();if(t==='bgm'){preview=!preview;syncMusic();const status=document.getElementById('soundStatus');if(status)status.textContent=preview?'BGM試聴中（再度押すと停止）':'試聴停止';return;}const ok=await play(t,t==='game'?[[440,.09],[660,.14]]:t==='study'?[[660,.08],[880,.12]]:[[392,.18],[494,.18],[587,.25]]);const status=document.getElementById('soundStatus');if(status)status.textContent=ok?'試聴中':'音量・設定・端末の音声出力をご確認ください'});}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();preview=false;syncMusic(true)}else syncMusic()});window.addEventListener('pagehide',()=>{stop();preview=false;clearInterval(fade);music.pause();if(musicGain){musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.value=0}});
 return {html,bind,play,stop,set,study,game,scene};
})();
