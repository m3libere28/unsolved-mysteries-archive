/* Atmospheric motion never modifies the approved portrait, its pixels or crop. */
(()=>{'use strict';
 const hero=document.querySelector('.hero'), image=hero?.querySelector('.hero-image');
 if(!hero||!image||!image.getAttribute('src')?.endsWith('robert-stack-hero-v2.webp')||hero.querySelector('.hero-atmosphere'))return;
 const atmosphere=document.createElement('div');atmosphere.className='hero-atmosphere is-paused';atmosphere.setAttribute('aria-hidden','true');
 atmosphere.innerHTML='<div class="hero-background-effects"><div class="hero-glow"></div><div class="hero-reflection"></div><div class="hero-floor-light"></div><div class="hero-fog"></div></div>';
 image.after(atmosphere);const plane=atmosphere.firstElementChild;
 const button=document.createElement('button');button.type='button';button.className='hero-motion-toggle';hero.append(button);
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)'),key='unsolved-background-atmosphere-paused';let manual=false,visible=false;
 try{manual=localStorage.getItem(key)==='true'}catch{}
 function positionValue(v,axis){if(v==='center')return .5;if(v==='left'||v==='top')return 0;if(v==='right'||v==='bottom')return 1;return v?.endsWith('%')?parseFloat(v)/100:axis;}
 function align(){
  if(!image.naturalWidth)return;
  const box=image.getBoundingClientRect(), parent=hero.getBoundingClientRect(), css=getComputedStyle(image);
  atmosphere.style.left=(box.left-parent.left)+'px';atmosphere.style.top=(box.top-parent.top)+'px';atmosphere.style.width=box.width+'px';atmosphere.style.height=box.height+'px';
  const values=css.objectPosition.split(/\s+/),px=positionValue(values[0],.5),py=positionValue(values[1]||'50%',.5);
  const scale=Math.max(box.width/image.naturalWidth,box.height/image.naturalHeight),x=(box.width-image.naturalWidth*scale)*px,y=(box.height-image.naturalHeight*scale)*py;
  plane.style.width=image.naturalWidth+'px';plane.style.height=image.naturalHeight+'px';plane.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;
 }
 function update(){const paused=manual||motion.matches||!visible||document.hidden;atmosphere.classList.toggle('is-paused',paused);button.setAttribute('aria-pressed',String(paused));button.disabled=motion.matches;button.textContent=motion.matches?'Atmosphere paused · reduced motion':manual?'Resume atmosphere':paused?'Atmosphere paused':'Pause atmosphere';button.setAttribute('aria-label',motion.matches?'Background atmosphere paused because reduced motion is enabled':manual?'Resume background atmosphere':'Pause background atmosphere');button.title=motion.matches?'Your system reduced-motion preference is respected':manual?'Background motion is paused; preference saved':'Subtle fog and light in the background only';}
 button.addEventListener('click',()=>{manual=!manual;try{localStorage.setItem(key,String(manual))}catch{}update()});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()},{threshold:0}).observe(hero);
 new ResizeObserver(align).observe(image);image.addEventListener('load',align);window.addEventListener('resize',align,{passive:true});document.addEventListener('visibilitychange',update);motion.addEventListener('change',update);align();update();
})();
