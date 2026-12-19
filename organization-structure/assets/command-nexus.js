/* TITAN Command Nexus: directory interaction and procedural 3D-style division sculpture */
(function(){
"use strict";
const toggle=document.getElementById("toggle"),details=[...document.querySelectorAll(".division details")],input=document.getElementById("member-search"),clear=document.getElementById("clear-search"),results=document.getElementById("search-results"),status=document.getElementById("search-status"),list=document.getElementById("search-list");
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
function toggleState(){toggle.textContent=details.every(d=>d.open)?"Sembunyikan semua anggota":"Tampilkan semua anggota";}
toggle.addEventListener("click",()=>{const open=details.some(d=>!d.open);details.forEach(d=>d.open=open);toggleState();});
details.forEach(d=>d.addEventListener("toggle",toggleState));
const records=[...document.querySelectorAll(".person strong,.govrow b")].map(name=>{
 const el=name.closest(".govrow")||name.closest(".person"), division=el.closest(".division"), panel=el.closest(".panel");
 const role=el.querySelector(".role")?.textContent||panel?.querySelector(".role")?.textContent||"";
 const company=el.querySelector("small")?.textContent||"";
 return {el,name:name.textContent,role,company,division:division?.querySelector("h2")?.textContent||""};
});
function normalize(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function search(){
 const q=normalize(input.value.trim());clear.hidden=!q;results.hidden=!q;list.replaceChildren();
 if(!q){status.textContent="";return;}
 const terms=q.split(/\s+/),found=records.filter(r=>{const s=normalize([r.name,r.role,r.company,r.division].join(" "));return terms.every(t=>s.includes(t));});
 status.textContent=found.length?found.length+" hasil ditemukan · pilih untuk menuju profil":"Tidak ada pengurus atau anggota yang cocok.";
 found.forEach(r=>{const button=document.createElement("button");button.type="button";button.className="search-result";
 const title=document.createElement("strong"),meta=document.createElement("small");title.textContent=r.name;meta.textContent=[r.role,r.company,r.division].filter(Boolean).join(" · ");button.append(title,meta);
 button.addEventListener("click",()=>{const d=r.el.closest("details");if(d)d.open=true;document.querySelectorAll(".search-focus").forEach(x=>x.classList.remove("search-focus"));r.el.classList.add("search-focus");r.el.setAttribute("tabindex","-1");r.el.focus({preventScroll:true});r.el.scrollIntoView({behavior:reduce.matches?"auto":"smooth",block:"center"});setTimeout(()=>r.el.classList.remove("search-focus"),3600);});list.append(button);});
}
input.addEventListener("input",search);clear.addEventListener("click",()=>{input.value="";search();input.focus();});input.addEventListener("keydown",e=>{if(e.key==="Escape"){input.value="";search();}});
const W=220,H=106,TAU=2*Math.PI,visuals=[];
const palette=["#52d8ff","#6ee7a0","#ffbc70","#bd9bff","#f58ebd"];
function lin(c,x,y,x2,y2,stops){let g=c.createLinearGradient(x,y,x2,y2);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;}
function rad(c,x,y,r,stops){let g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;}
function path(c,pts,fill,stroke,w=1){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function line(c,pts,color,w=1){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function circle(c,x,y,r,fill,stroke,w=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function ell(c,x,y,rx,ry,color,w=1,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke();}}
function ball(c,x,y,r,col){circle(c,x,y,r,rad(c,x-r*.35,y-r*.4,r*1.45,[[0,"#f1ffff"],[.2,col],[.52,"#345d73"],[.83,"#112737"],[1,"#0a1828"]]),col+"b0",.8);circle(c,x-r*.23,y-r*.28,r*.13,"#f1ffff91");}
function molecule(c,t,col){
 const pts=[];for(let i=0;i<5;i++){const a=t*.47+i*TAU/5;pts.push({x:Math.cos(a)*36,y:Math.sin(a)*17-4,z:Math.sin(a)});}
 // Rods behind the central sphere, each shaded like a polished laboratory model.
 pts.forEach(p=>{line(c,[[0,0],[p.x,p.y]],"#071322",6);line(c,[[0,-1],[p.x,p.y-1]],lin(c,0,0,p.x,p.y,[[0,"#b7f0ff"],[.7,"#4b94ae"],[1,"#193c57"]]),3.4);});
 pts.sort((a,b)=>a.z-b.z);pts.filter(p=>p.z<0).forEach(p=>ball(c,p.x,p.y,9,col));ball(c,0,0,13,col);pts.filter(p=>p.z>=0).forEach(p=>ball(c,p.x,p.y,10,col));
}
function drop(c,t,col){
 // Transparent glass collar with dark petroleum droplet and reactive green accents.
 ell(c,0,26,25,6,"#7dbda477",1,"#193b34");
 c.beginPath();c.moveTo(0,-35);c.bezierCurveTo(6,-22,25,-8,25,7);c.bezierCurveTo(25,25,13,33,0,33);c.bezierCurveTo(-15,33,-25,24,-25,7);c.bezierCurveTo(-25,-8,-7,-24,0,-35);c.closePath();
 c.fillStyle=rad(c,-11,-8,50,[[0,"#e5ffc8"],[.13,"#8bd592"],[.24,"#3b855b"],[.47,"#1d463d"],[.76,"#0c2329"],[1,"#07171f"]]);c.fill();c.strokeStyle="#9ce7b5";c.lineWidth=1.15;c.stroke();
 c.beginPath();c.moveTo(-9,-17);c.bezierCurveTo(-15,-6,-18,0,-17,10);c.strokeStyle="#d4ffcbbb";c.lineWidth=2;c.stroke();
 for(let i=0;i<3;i++){let a=t*.7+i*TAU/3;ball(c,Math.cos(a)*37,Math.sin(a)*18+1,3.9,col);}
}
function shield(c,col){
 const p=[[0,-33],[29,-21],[27,7],[20,21],[0,35],[-20,21],[-27,7],[-29,-21]];
 path(c,p.map(([x,y])=>[x+5,y+4]),"#704929","#c48a56",1);
 path(c,p,lin(c,-29,-33,25,32,[[0,"#ffe1b4"],[.24,"#d9a06e"],[.48,"#68503e"],[.72,"#a26e46"],[1,"#432c27"]]),"#ffdfb1",1.2);
 const inner=p.map(([x,y])=>[x*.82,y*.8]);path(c,inner,lin(c,-24,-25,23,27,[[0,"#55443a"],[.4,"#293a43"],[1,"#122334"]]),"#ffc78688",.9);
 line(c,[[-11,1],[-2,11],[15,-9]],"#ffbd71",5);line(c,[[-11,0],[-2,9],[15,-10]],"#ffeed1",2.6);
 line(c,[[-25,-20],[0,-30],[24,-20]],"#fff7dc",1.2);
}
function balance(c,t,col){
 const metal=lin(c,-24,-19,30,32,[[0,"#f4eaff"],[.22,"#9f91bf"],[.5,"#4d446f"],[.72,"#cfbff4"],[1,"#665780"]]);
 path(c,[[-32,25],[22,25],[34,32],[-20,32]],metal,"#ddd0ff",.8);path(c,[[-20,32],[34,32],[34,37],[-20,37]],"#3f365c","#9b86bf",.7);path(c,[[-32,25],[-20,32],[-20,37],[-32,30]],"#403850","#a996ce",.7);
 path(c,[[-5,24],[5,24],[5,-23],[-5,-23]],metal,"#e5d9ff",.8);ball(c,0,-25,6,col);
 const tilt=Math.sin(t*.75)*2.3;
 line(c,[[-31,-19+tilt],[0,-25],[31,-19-tilt]],"#3b3457",5);line(c,[[-31,-20+tilt],[0,-26],[31,-20-tilt]],"#d8c7ff",2.4);
 [-1,1].forEach(s=>{let x=s*30,y=-18-s*tilt;line(c,[[x,y],[x-12,y+28],[x+12,y+28],[x,y]],"#cab7f6",.75);ell(c,x,y+28,15,4,"#ded1ff",.8,metal);c.beginPath();c.moveTo(x-14,y+28);c.quadraticCurveTo(x,y+43,x+14,y+28);c.fillStyle="#8e79b7";c.fill();c.strokeStyle="#c7b7e9";c.stroke();});
}
function books(c,col,t){
 const covers=["#af71a9","#799ab6","#c782a9"];
 for(let i=0;i<3;i++){let x=i*4-33,y=18-i*18,w=66,dx=13,dy=-10;
 const spine=lin(c,x,y,x+w,y+8,[[0,"#432b50"],[.2,covers[i]],[.8,"#8b587f"],[1,"#4b3457"]]);
 path(c,[[x,y],[x+w,y],[x+w,y+12],[x,y+12]],spine,"#c598cb",.7);
 path(c,[[x+w,y],[x+w+dx,y+dy],[x+w+dx,y+dy+12],[x+w,y+12]],"#e1dbe9","#bca9c9",.8);
 for(let j=1;j<4;j++)line(c,[[x+w+1,y+j*2.5],[x+w+dx-1,y+dy+j*2.5]],"#8d7c9b",.55);
 path(c,[[x,y],[x+dx,y+dy],[x+w+dx,y+dy],[x+w,y]],lin(c,x,y+dy,x+w,y,[[0,"#ead0e4"],[.3,covers[i]],[1,"#65476b"]]),"#f8cae3",.85);
 line(c,[[x+9,y-1],[x+w-8,y-1]],"#f4deef88",.7);
 line(c,[[x+7,y+3],[x+7,y+9]],"#f3c3de",1.1);}
 // Floating bookmark, subtle movement only.
 const z=Math.sin(t*.9)*2;path(c,[[7,-30+z],[16,-31+z],[16,-13+z],[12,-17+z],[7,-12+z]],"#f6c0d9","#fbe3ea",.6);
}
const models=[molecule,drop,shield,balance,books];
document.querySelectorAll(".division .visual").forEach((slot,i)=>{
 if(!models[i])return;const canvas=document.createElement("canvas");canvas.setAttribute("aria-hidden","true");const ctx=canvas.getContext("2d");if(!ctx)return;
 slot.append(canvas);visuals.push({slot,canvas,ctx,index:i,visible:true});
});
function size(v){const r=v.slot.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);v.canvas.width=Math.max(1,Math.round(r.width*d));v.canvas.height=Math.max(1,Math.round(r.height*d));}
function draw(v,t){
 const c=v.ctx,cv=v.canvas,col=palette[v.index],scale=Math.min(cv.width/W,cv.height/H);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
 c.setTransform(scale,0,0,scale,(cv.width-W*scale)/2,(cv.height-H*scale)/2);
 c.translate(W/2,50);c.lineCap="round";c.lineJoin="round";
 c.save();c.scale(1,.24);circle(c,0,152,56,rad(c,0,152,56,[[0,col+"30"],[1,col+"00"]]));c.restore();
 ell(c,0,36,45,6,col+"34",.9);ell(c,0,36,34,4,col+"1b",.7);
 c.save();c.rotate(-.18);ell(c,0,-2,53,17,col+"48",.8);const a=t*.83+v.index;circle(c,Math.cos(a)*53,-2+Math.sin(a)*17,6,rad(c,Math.cos(a)*53,-2+Math.sin(a)*17,6,[[0,col+"c0"],[1,col+"00"]]));circle(c,Math.cos(a)*53,-2+Math.sin(a)*17,1.7,"#e8ffff");c.restore();
 c.save();c.translate(0,-4+Math.sin(t*1.1+v.index*.65)*3);const index=v.index;
 if(index===2)models[index](c,col);else if(index===4)models[index](c,col,t);else models[index](c,t,col);
 c.restore();
}
let raf=0,origin=0;
function tick(now){raf=0;if(document.hidden||reduce.matches||!visuals.some(v=>v.visible))return;if(!origin)origin=now;const t=(now-origin)/1000;visuals.forEach(v=>{if(v.visible)draw(v,t);});raf=requestAnimationFrame(tick);}
function start(){if(raf||document.hidden||reduce.matches||!visuals.some(v=>v.visible))return;raf=requestAnimationFrame(tick);}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
visuals.forEach(v=>{size(v);draw(v,0);});
if("ResizeObserver" in window){const ro=new ResizeObserver(entries=>{entries.forEach(e=>{const v=visuals.find(v=>v.slot===e.target);if(v){size(v);draw(v,0);}});});visuals.forEach(v=>ro.observe(v.slot));}
else window.addEventListener("resize",()=>visuals.forEach(v=>{size(v);draw(v,0);}));
if("IntersectionObserver" in window){const io=new IntersectionObserver(entries=>{entries.forEach(e=>{const v=visuals.find(v=>v.slot===e.target);if(v)v.visible=e.isIntersecting;});if(visuals.some(v=>v.visible))start();else stop();});visuals.forEach(v=>io.observe(v.slot));}
document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
if(reduce.addEventListener)reduce.addEventListener("change",()=>{stop();if(reduce.matches)visuals.forEach(v=>draw(v,0));else start();});
start();
})();