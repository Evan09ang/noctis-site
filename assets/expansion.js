(() => {
  const box=document.querySelector('.exp-player');
  if (!box) return;
  const options=[...box.querySelectorAll('[data-source]')];
  const audio=[...box.querySelectorAll('audio')];
  const film=box.querySelector('video');
  const play=box.querySelector('#exp-play');
  const motion=box.querySelector('#exp-motion');
  const info=box.querySelector('#exp-status');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let frozen=reduced.matches||Boolean(navigator.connection?.saveData);
  let selected=options[0], visible=false, active=null, requested=false, sequence=0;
  const file=()=> 'assets/'+selected.dataset.source;
  const controls=()=>{
    play.setAttribute('aria-pressed',String(requested));
    play.setAttribute('aria-label',(requested?'暂停':'试听')+selected.textContent);
    play.querySelector('use').setAttribute('href','assets/icons.svg#'+(requested?'pause':'play'));
  };
  function stop(){
    sequence++;
    audio.forEach(el=>el.pause());
    requested=false;
    active=null;
    controls();
  }
  document.addEventListener('noctis:hero',stop);
  window.addEventListener('pagehide',stop);
  async function listen(){
    document.dispatchEvent(new Event('noctis:exp'));
    const id=++sequence;
    requested=true;
    controls();
    const previous=active;
    const next=audio.find(track=>track!==previous);
    next.pause();
    next.src=file()+'.m4a';
    next.volume=0;
    info.textContent='';
    try {
      await next.play();
      if (id!==sequence) return;
      active=next;
      if (next.volume!==0) {
        previous?.pause();
        return;
      }
      const volume=previous?.volume??0;
      const start=performance.now();
      function fade(now){
        if(id!==sequence) return;
        const t=Math.max(0,Math.min(1,(now-start)/540));
        if(previous) previous.volume=volume*Math.cos(t*Math.PI/2);
        next.volume=.52*Math.sin(t*Math.PI/2);
        if(t<1) requestAnimationFrame(fade);
        else previous?.pause();
      }
      requestAnimationFrame(fade);
    } catch {
      if(id!==sequence) return;
      stop();
      info.textContent='暂时无法播放，轻点重试';
    }
  }
  function animate(){
    motion.textContent=frozen?'播放画面':'暂停画面';
    if (!visible||document.hidden||frozen) {film.pause();return;}
    if(film.getAttribute('src')!==file()+'.mp4') film.src=file()+'.mp4';
    film.muted=true;
    film.play().catch(()=>{});
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      animate();
    }).observe(box);
  } else { visible=true; }
  motion.addEventListener('click',()=>{frozen=!frozen;animate();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();animate();});
  reduced.addEventListener('change',()=>{frozen=reduced.matches;animate();});
  play.addEventListener('click',()=>requested?stop():listen());
  options.forEach((button,index)=>button.addEventListener('click',()=>{
    if(button===selected) return;
    selected.setAttribute('aria-pressed','false');
    selected=button;
    selected.setAttribute('aria-pressed','true');
    box.querySelector('#exp-name').textContent=selected.textContent;
    box.querySelector('#exp-category').textContent=selected.dataset.pack;
    box.querySelector('.exp-count').textContent='0'+(index+1)+' / 06';
    film.pause();
    film.removeAttribute('src');
    film.poster=file()+'.jpg';
    film.load();
    info.textContent='';
    animate();
    controls();
    if(requested) listen();
  }));
  animate();
  const screen=document.querySelector('#new-screen');
  const choices=[...document.querySelectorAll('[data-shot]')];
  choices.forEach(btn=>btn.addEventListener('click',()=>{
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    screen.src='assets/v18-'+btn.dataset.shot+'.jpg';
    screen.alt=btn.dataset.alt;
    if(!reduced.matches)screen.animate([{opacity:.6,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
  }));
})();
