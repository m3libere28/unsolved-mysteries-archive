/* Native-video-driven diffuse bounce, sampled at low resolution, never from third-party embeds. */
export function createTVBounce(plate) {
  const canvas=document.createElement('canvas');canvas.className='room-tv-bounce';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen';plate.append(canvas);
  const ctx=canvas.getContext('2d');const sample=document.createElement('canvas');sample.width=24;sample.height=18;const sx=sample.getContext('2d',{willReadFrequently:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let masks=[],key='',visible=true,last=0,alive=true,drawn=false,colors=[[0,0,0],[0,0,0],[0,0,0]];
  const observer=new IntersectionObserver(([e])=>visible=e.isIntersecting);observer.observe(plate);
  function update({width,height,phone}) {
    const k=`${width}:${height}:${phone}`;if(k===key)return;key=k;drawn=false;
    canvas.width=Math.min(width,phone?540:960);canvas.height=Math.round(height*canvas.width/width);
    masks=Array.from({length:3},()=>{const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;return c;});
    const wash=(index,poly,center,radius,alpha)=>{const c=masks[index].getContext('2d');c.save();c.scale(canvas.width,canvas.height);c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();const g=c.createRadialGradient(...center,0,...center,radius);g.addColorStop(0,`rgba(255,255,255,${alpha})`);g.addColorStop(.4,`rgba(255,255,255,${alpha*.65})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,1,1);c.restore();};
    if(phone){
      wash(0,[[0,.216],[.036,.25],[.036,.75],[0,.78]],[.03,.49],.65,.66);
      wash(1,[[0,.765],[1,.765],[1,.845],[0,.845]],[.49,.77],.73,.65);
      wash(2,[[.965,.25],[1,.216],[1,.78],[.965,.75]],[.97,.49],.65,.66);
      wash(1,[[0,.94],[1,.94],[1,1],[0,1]],[.5,.95],.65,.2);
    }else{
      // Actual screen-facing rim, top of books and table pool, with occlusion at cabinet base.
      wash(0,[[.379,.155],[.414,.19],[.414,.694],[.384,.747]],[.409,.42],.42,.84);
      wash(0,[[.176,.45],[.331,.45],[.331,.846],[.176,.846]],[.326,.62],.34,.3);
      wash(1,[[.385,.704],[.79,.689],[.799,.742],[.383,.758]],[.585,.709],.38,.8);
      wash(1,[[.205,.83],[.369,.895],[.935,.84],[.985,.962],[.01,.975]],[.587,.925],.54,.4);
      wash(1,[[.077,.829],[.267,.829],[.256,.949],[.062,.958]],[.25,.87],.33,.25);
      wash(2,[[.789,.189],[.814,.17],[.808,.724],[.789,.739]],[.8,.46],.37,.7);
      wash(0,[[.38,.135],[.8,.146],[.8,.18],[.405,.18]],[.59,.18],.35,.4);
      wash(0,[[0,.61],[.143,.61],[.143,.87],[0,.87]],[.14,.72],.22,.1);
    }
  }
  function tick(time){
    if(!alive)return;requestAnimationFrame(tick);if(time-last<125)return;last=time;
    if(document.hidden||!visible||(document.body.classList.contains('paused')&&drawn)||(reduced.matches&&drawn))return;
    const video=window.archiveCRTPreview?.video;if(!video||video.readyState<2||!masks.length)return;
    sx.drawImage(window.archiveCRTPreview.frame?.() || video,0,0,24,18);const pixels=sx.getImageData(0,0,24,18).data;const sums=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];
    for(let y=0;y<18;y++)for(let x=0;x<24;x++){
      const zone=x<8?0:x>15?2:1;const weight=zone===1?(y>8?1:.35):1;const i=(y*24+x)*4;
      for(let c=0;c<3;c++)sums[zone][c]+=pixels[i+c]*weight;sums[zone][3]+=weight;
    }
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const report=[];
    masks.forEach((mask,z)=>{
      const rgb=sums[z].slice(0,3).map(v=>v/sums[z][3]);
      for(let c=0;c<3;c++)colors[z][c]+=(rgb[c]-colors[z][c])*(drawn?.42:1);
      const rgbSmooth=colors[z];const luma=(rgbSmooth[0]*.2126+rgbSmooth[1]*.7152+rgbSmooth[2]*.0722)/255;
      const alpha=Math.min(.57,Math.sqrt(luma)*1.12);const peak=Math.max(22,...rgbSmooth);const tint=rgbSmooth.map(v=>Math.round(210*v/peak));
      const m=mask.getContext('2d');m.globalCompositeOperation='source-in';m.fillStyle=`rgb(${tint.join(',')})`;m.fillRect(0,0,mask.width,mask.height);m.globalCompositeOperation='source-over';
      ctx.globalAlpha=alpha;ctx.drawImage(mask,0,0);report.push({rgb:rgbSmooth.map(Math.round),energy:+alpha.toFixed(3)});
    });
    ctx.globalAlpha=1;canvas.dataset.response=JSON.stringify(report);canvas.dataset.videoTime=video.currentTime.toFixed(2);drawn=true;
  }
  requestAnimationFrame(tick);return {update,destroy(){alive=false;observer.disconnect();canvas.remove();}};
}
