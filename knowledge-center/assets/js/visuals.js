/* TITAN Knowledge Center — restrained molecular particle network */
(function () {
  "use strict";
  const canvas=document.getElementById("hero-canvas");
  if(!canvas||!canvas.getContext)return;
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors=["#72caee","#69d9bc","#8eaeff","#e76d8d"];
  let w=0,h=0,points=[],raf=0,visible=true,previous=0,resizeTimer;
  function build(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);
    w=Math.max(1,rect.width);h=Math.max(1,rect.height);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.max(20,Math.min(72,Math.round(w*h/11500)));
    points=Array.from({length:count},(_,i)=>({x:w*(.07+Math.random()*.93),y:h*Math.random(),vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:1+Math.random()*1.45,c:colors[i%colors.length]}));
  }
  function render(dt=0){
    ctx.clearRect(0,0,w,h);
    const distance=Math.min(145,w*.22);
    for(let i=0;i<points.length;i++){
      const a=points[i];a.x+=a.vx*dt;a.y+=a.vy*dt;
      if(a.x<0||a.x>w){a.vx*=-1;a.x=Math.max(0,Math.min(w,a.x))}
      if(a.y<0||a.y>h){a.vy*=-1;a.y=Math.max(0,Math.min(h,a.y))}
      for(let j=0;j<i;j++){
        const b=points[j],d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<distance){ctx.strokeStyle="rgba(118,196,235,"+((1-d/distance)*.24)+")";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
    }
    for(const p of points){ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=7;ctx.globalAlpha=.78;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
    ctx.shadowBlur=0;ctx.globalAlpha=1;
  }
  function frame(now){const dt=previous?Math.min((now-previous)/16.67,2):1;previous=now;render(dt);raf=requestAnimationFrame(frame)}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;previous=0}
  function sync(){stop();render();if(visible&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(frame)}
  build();sync();
  window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{build();sync()},150)},{passive:true});
  document.addEventListener("visibilitychange",sync);
  if(motion.addEventListener)motion.addEventListener("change",sync);
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.02}).observe(canvas);
})();
