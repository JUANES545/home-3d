const $=id=>document.getElementById(id);
const seek=$('seek'),duration=Number(seek.max);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let time=0,active=-1,frame=0,last=0,lateral=false;
const steps=[...$('steps').children].map((item,i)=>{
  const name=item.querySelector('b').textContent;
  const button=document.createElement('button');
  button.innerHTML=`<span>${i+1}</span> ${name}`;
  button.onclick=()=>jump(i);
  const text=[...item.querySelectorAll('p')];
  item.replaceChildren(button);
  return {name,button,text};
});
$('steps').className='ready';
const interval=duration/steps.length;
const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function move(id,x,y){
  $(id).setAttribute('transform',`translate(${x} ${y})`);
}
function fade(id,amount){
  $(id).setAttribute('opacity',amount);
}
// Each pose depends only on the playhead, including when scrubbing backwards.
function draw(){
  const t=reduced.matches?active*interval+8:time;
  function ramp(start,end){
    const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
    return u*u*(3-2*u);
  }
  const review=ramp(40,47),wood=ramp(50,56),mount=ramp(60,66);
  const lift=ramp(70,74),seat=ramp(76,79);
  const preview=1-ramp(2,9);
  if(lateral){
    const gap=100*(1-wood);
    move('cladding',gap,0);
    move('sidePlate',gap+165*(1-mount),0);
    move('sideTV',335-335*ramp(71,76),-20*(lift-seat));
    fade('sideKey',ramp(76,78));
    fade('sideClip',ramp(10,16));
    move('sideClip',-70*(1-ramp(10,17)),0);
    fade('sidePaper',ramp(19,23)*(1-ramp(38,43)));
    move('sidePaper',85*(1-ramp(20,28)),35*(1-ramp(29,36)));
    fade('insert',wood);
    fade('support',review*(1-ramp(69,73)));
    $('sideNote').textContent=active<4?'Capas separadas · Sin escala':active===4?'El peso va al concreto':active<7?'Pino a ras · Propuesta sin validar':'Verificar ambos enganches';
    return;
  }
  const zoom=ramp(9,17)+ramp(20,26)-2*ramp(70,74);
  const scale=1+.6*zoom;
  const marking=ramp(28,30)*(1-ramp(40,41))+ramp(59,60)*(1-ramp(70,71));
  $('wallDetail').setAttribute('transform',`translate(400 ${167+Math.min(1,zoom)*84+55*marking}) scale(${scale}) translate(-400 -167)`);
  fade('measure',1-ramp(8,11)+ramp(78,80));
  $('ruler').setAttribute('stroke-dasharray',`${370*ramp(0,5)} 400`);
  fade('furniture',1-ramp(9,13)+ramp(67,71));
  fade('rear',ramp(9,12)*(1-ramp(18,21)));
  move('clips',0,-65*(1-ramp(10,17)));
  fade('paper',ramp(19,23)*(1-ramp(39,44)));
  fade('paperRows',marking);
  move('paper',0,66*(1-ramp(20,27)));
  fade('marking',marking);
  fade('check',ramp(41,43)*(1-ramp(48,51)));
  fade('woodLabel',1-ramp(58,59));
  fade('proposal',ramp(50,53)*(1-ramp(58,59)));
  fade('wood',wood);
  move('upper',0,-24*(1-wood));
  move('lower',0,24*(1-wood));
  fade('plates',mount);
  fade('tv',preview+ramp(70,73));
  move('tv',0,38*(ramp(68,70)-lift)-12*(lift-seat));
}
function show(seconds){
  time=Math.max(0,Math.min(duration,seconds));
  const index=Math.min(steps.length-1,Math.floor(time/interval));
  if(index!==active){
    active=index;
    const step=steps[index];
    const heading=document.createElement('h2');
    heading.textContent=step.name;
    const count=document.createElement('strong');
    count.textContent=`Paso ${index+1} de ${steps.length}`;
    $('caption').replaceChildren(count,heading,...step.text);
    for(const s of steps)s.button.removeAttribute('aria-current');
    step.button.setAttribute('aria-current','step');
    $('prev').disabled=index===0;
    $('next').disabled=index===steps.length-1;
  }
  seek.value=time;
  const clock=`${stamp(time)} / ${stamp(duration)}`;
  if($('clock').textContent!==clock)$('clock').textContent=clock;
  seek.setAttribute('aria-valuetext',`${stamp(time)}, ${steps[index].name}`);
  $('sceneTitle').textContent=`${lateral?'Despiece lateral':'Vista frontal'}: ${steps[index].name}`;
  draw();
}
function pause(){
  cancelAnimationFrame(frame);
  frame=0;
  $('play').textContent=time===duration?'Reproducir de nuevo':'Reproducir';
}
function tick(now){
  show(time+(now-last)/1000);
  last=now;
  if(time===duration)pause();
  else frame=requestAnimationFrame(tick);
}
function play(){
  if(time===duration)show(0);
  last=performance.now();
  $('play').textContent='Pausar';
  frame=requestAnimationFrame(tick);
}
function jump(i){
  if(lateral&&(i===3||i===6))$('front').click();
  show(i*interval+(i===steps.length-1?9:6));
  pause();
  const scene=document.querySelector('svg');
  if(scene.getBoundingClientRect().top<0)scene.scrollIntoView({block:'start'});
}
$('play').onclick=()=>frame?pause():play();
$('repeat').onclick=()=>{pause();show(0);play()};
$('prev').onclick=()=>jump(active-1);
$('next').onclick=()=>jump(active+1);
seek.onpointerdown=pause;
seek.oninput=()=>{show(Number(seek.value));pause()};
for(const id of ['front','side'])$(id).onclick=()=>{
  lateral=id==='side';
  $('front').setAttribute('aria-pressed',!lateral);
  $('side').setAttribute('aria-pressed',lateral);
  $('elevation').setAttribute('visibility',lateral?'hidden':'visible');
  $('profile').setAttribute('visibility',lateral?'visible':'hidden');
  show(time);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
reduced.addEventListener('change',draw);
$('player').hidden=false;
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe($('player'));
show(0);
