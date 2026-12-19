/* TITAN Knowledge Core — procedural 3D canvas, no media dependencies */
(function () {
  "use strict";
  var canvas = document.getElementById("knowledge-core-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  var hero = canvas.closest(".hero"), reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var W=600,H=460, TAU=Math.PI*2, mx=0,my=0,tx=0,ty=0, frame=0, visible=true, started=0;
  var colors=["#75e7ff","#709aff","#65e9bd","#ff8a85","#b5ddff"];
  function resize() {
    var r=canvas.getBoundingClientRect(), d=Math.min(window.devicePixelRatio||1,2.5);
    canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));
    if(reduced.matches || !visible) draw(0);
  }
  function poly(p,fill,stroke,w) {
    ctx.beginPath();p.forEach(function(q,i){if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);});ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w||1;ctx.stroke();}
  }
  function line(p,color,w) {
    ctx.beginPath();p.forEach(function(q,i){if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);});ctx.strokeStyle=color;ctx.lineWidth=w||1;ctx.stroke();
  }
  function circle(x,y,r,fill,stroke,w) {ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w||1;ctx.stroke();}}
  function radial(x,y,r,stops) {var g=ctx.createRadialGradient(x,y,0,x,y,r);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
  function linear(x,y,x2,y2,stops){var g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
  function ellipse(x,y,rx,ry,rotation,color,w){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
  function pathIcon(index) {
    ctx.beginPath();
    if(index===0){ctx.rect(-11,-9,22,15);ctx.moveTo(0,6);ctx.lineTo(0,11);ctx.moveTo(-6,11);ctx.lineTo(6,11);ctx.moveTo(-6,1);ctx.lineTo(-2,-3);ctx.lineTo(1,0);ctx.lineTo(6,-5);}
    if(index===1){ctx.moveTo(-8,-12);ctx.lineTo(3,-12);ctx.lineTo(9,-6);ctx.lineTo(9,12);ctx.lineTo(-8,12);ctx.closePath();ctx.moveTo(3,-12);ctx.lineTo(3,-6);ctx.lineTo(9,-6);ctx.moveTo(-4,1);ctx.lineTo(-1,4);ctx.lineTo(5,-1);}
    if(index===2){ctx.moveTo(-5,-12);ctx.lineTo(5,-12);ctx.moveTo(-3,-12);ctx.lineTo(-3,-3);ctx.lineTo(-11,10);ctx.quadraticCurveTo(-12,13,-7,13);ctx.lineTo(7,13);ctx.quadraticCurveTo(12,13,11,10);ctx.lineTo(3,-3);ctx.lineTo(3,-12);ctx.moveTo(-7,5);ctx.lineTo(7,5);}
    if(index===3){ctx.moveTo(-4,8);ctx.lineTo(-4,5);ctx.bezierCurveTo(-16,-6,-7,-15,0,-15);ctx.bezierCurveTo(7,-15,16,-6,4,5);ctx.lineTo(4,8);ctx.closePath();ctx.moveTo(-4,12);ctx.lineTo(4,12);ctx.moveTo(0,-9);ctx.lineTo(0,-3);ctx.lineTo(4,0);}
    if(index===4){ctx.moveTo(-13,-9);ctx.quadraticCurveTo(-4,-12,0,-6);ctx.quadraticCurveTo(4,-12,13,-9);ctx.lineTo(13,10);ctx.quadraticCurveTo(4,7,0,12);ctx.quadraticCurveTo(-4,7,-13,10);ctx.closePath();ctx.moveTo(0,-6);ctx.lineTo(0,12);}
    ctx.stroke();
  }
  function orbit(a,r,tilt,phase,cx,cy) {
    var x=r*Math.cos(a),y=r*Math.sin(a)*tilt,z=r*Math.sin(a);
    return [cx+x*Math.cos(phase)-y*Math.sin(phase),cy+x*Math.sin(phase)+y*Math.cos(phase),z];
  }
  function orbitLine(r,tilt,phase,cx,cy,front,color,w) {
    var a=front?0:Math.PI, p=[];for(var i=0;i<=90;i++)p.push(orbit(a+i*Math.PI/90,r,tilt,phase,cx,cy));
    line(p,color,w);
  }
  function node(index,p,t) {
    var s=.8+.19*(p[2]+180)/360,r=25*s,bob=2.5*Math.sin(t*1.4+index);
    ctx.save();ctx.translate(p[0],p[1]+bob);
    if(p[2]<0)ctx.globalAlpha=.72;
    circle(0,0,r*2.1,radial(0,0,r*2.1,[[0,colors[index]+"32"],[1,colors[index]+"00"]]));
    var g=linear(-r,-r,r,r,[[0,"#344e68"],[.35,"#162b40"],[1,"#080f20"]]);
    circle(0,3,r,"#050b16");circle(0,0,r,g,colors[index]+"99",1.15);
    ctx.beginPath();ctx.arc(0,0,r-3,3.65,5.3);ctx.strokeStyle="#d5f5ff88";ctx.lineWidth=1.2;ctx.stroke();
    ctx.scale(s,s);ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=colors[index];ctx.lineWidth=1.7;ctx.shadowColor=colors[index];ctx.shadowBlur=7;pathIcon(index);ctx.restore();
  }
  function globepoint(lat,lon,t,cx,cy,r) {
    var x=Math.cos(lat)*Math.cos(lon+t*.29),y=Math.sin(lat),z=Math.cos(lat)*Math.sin(lon+t*.29);
    var angle=.30, yy=y*Math.cos(angle)-z*Math.sin(angle), zz=y*Math.sin(angle)+z*Math.cos(angle);
    var xx=x*Math.cos(-.16)-yy*Math.sin(-.16);yy=x*Math.sin(-.16)+yy*Math.cos(-.16);
    return [cx+r*xx,cy+r*yy,zz];
  }
  function sphere(cx,cy,r,t){
    circle(cx,cy,r*1.55,radial(cx,cy,r*1.55,[[0,"#1fc7ff22"],[.64,"#18a7ff16"],[1,"#0a78ff00"]]));
    var body=ctx.createRadialGradient(cx-r*.43,cy-r*.42,4,cx,cy,r*1.12);
    [[0,"#c0f7ff"],[.18,"#529bc4"],[.45,"#1c5278"],[.7,"#0c2945"],[.90,"#071629"],[1,"#4da9d1"]].forEach(function(s){body.addColorStop(s[0],s[1]);});
    circle(cx,cy,r,body,"#93deffb0",1.4);
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-1,0,TAU);ctx.clip();
    var cells=[],nl=12,nn=24;
    for(var i=0;i<nl;i++){var a=-Math.PI/2+i*Math.PI/nl,b=a+Math.PI/nl;
      for(var j=0;j<nn;j++){var l=j*TAU/nn,k=l+TAU/nn;var p=[globepoint(a,l,t,cx,cy,r),globepoint(b,l,t,cx,cy,r),globepoint(b,k,t,cx,cy,r),globepoint(a,k,t,cx,cy,r)];
        [[p[0],p[1],p[2]],[p[0],p[2],p[3]]].forEach(function(tr){var z=(tr[0][2]+tr[1][2]+tr[2][2])/3;if(z>-.055)cells.push({p:tr,z:z});});
      }
    }
    cells.sort(function(a,b){return a.z-b.z;});
    cells.forEach(function(cell,i){var p=cell.p,z=cell.z;var lit=Math.max(0,(cy-(p[0][1]+p[1][1]+p[2][1])/3)/r);var alpha=.07+lit*.13+(i%7)*.008;
      poly(p,"rgba(103,211,246,"+alpha+")","rgba(126,214,247,"+(.09+.20*z)+")",.55);
    });
    var glow=ctx.createRadialGradient(cx-r*.34,cy-r*.43,0,cx-r*.33,cy-r*.37,r*.85);
    glow.addColorStop(0,"#e0ffff65");glow.addColorStop(.23,"#7bebff22");glow.addColorStop(1,"#ffffff00");circle(cx,cy,r,glow);
    for(var n=0;n<20;n++){var lat=Math.asin(-.92+1.84*(n+.5)/20),lon=n*2.39996,p=globepoint(lat,lon,t,cx,cy,r);if(p[2]>.1){var pulse=.6+.4*Math.sin(t*2+n);circle(p[0],p[1],2.2*pulse,"#b9f9ff");}}
    ctx.restore();
    ctx.save();ctx.shadowColor="#79d8ff";ctx.shadowBlur=14;ctx.beginPath();ctx.arc(cx,cy,r-1,3.9,5.5);ctx.strokeStyle="#c8f5ffb0";ctx.lineWidth=1.9;ctx.stroke();ctx.restore();
  }
  function book(cx,cy,t) {
    var y=cy+2*Math.sin(t*1.3),x=cx;
    ctx.save();ctx.translate(x,y);ctx.lineJoin="round";
    // Shadow and levitating silver-blue page block
    ctx.save();ctx.scale(1,.22);circle(0,135,135,radial(0,135,135,[[0,"#31cbff36"],[1,"#31cbff00"]]));ctx.restore();
    var cover=[[-102,-3],[-21,-15],[0,-4],[21,-15],[102,-3],[93,47],[0,66],[-93,47]];
    poly(cover,linear(0,-15,0,66,[[0,"#16374e"],[1,"#061523"]]),"#68c9f2a0",1.6);
    var left=[[-97,-13],[-31,-29],[0,-9],[0,53],[-88,36]],right=[[0,-9],[31,-29],[97,-13],[88,36],[0,53]];
    // Layered silver page edges
    poly([[-88,36],[0,53],[0,62],[-90,44]],"#7bb0c7","#b6dcea88",.7);
    poly([[0,53],[88,36],[90,44],[0,62]],"#477b96","#b6dcea88",.7);
    for(var i=0;i<3;i++){line([[-89,38+i*2],[0,55+i*2],[89,38+i*2]],"#102e4277",.8);}
    poly(left,linear(-97,-20,4,55,[[0,"#e1f7ff"],[.36,"#91bbd2"],[.72,"#557e98"],[1,"#d9f8fc"]]),"#b9ecf9",1);
    poly(right,linear(0,-10,96,50,[[0,"#628ba5"],[.4,"#ccebf3"],[1,"#91b3c7"]]),"#b9ecf9",1);
    line([[0,-9],[0,53]],"#153f59",2);
    for(var j=0;j<6;j++){var d=j*7;line([[-80,-7+d],[-35,-14+d],[-10,-4+d]],"#193d586e",1.2);line([[10,-4+d],[35,-14+d],[80,-7+d]],"#193d586e",1.2);}
    ctx.shadowColor="#43d6ff";ctx.shadowBlur=8;line([[-97,-13],[-31,-29],[0,-9],[31,-29],[97,-13]],"#d8f8ff",1.7);ctx.restore();
  }
  function draw(t){
    var scale=Math.min(canvas.width/W,canvas.height/H);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(scale,0,0,scale,(canvas.width-W*scale)/2,(canvas.height-H*scale)/2);
    mx+=(tx-mx)*.045;my+=(ty-my)*.045;var float=5*Math.sin(t*.85),cx=300+mx*8,cy=204+float+my*6;
    ctx.lineCap="round";ctx.lineJoin="round";
    circle(cx,cy,235,radial(cx,cy,235,[[0,"#2d9beb21"],[.52,"#1267a914"],[1,"#0c407000"]]));
    // Floating platform light traces, no visual card or backdrop.
    ellipse(cx,380,137,24,0,"#79c6e827",1);ellipse(cx,380,108,17,0,"#79c6e818",1);
    var orbits=[{r:177,tilt:.39,phase:-.23},{r:162,tilt:.53,phase:.54}];
    orbits.forEach(function(o){orbitLine(o.r,o.tilt,o.phase,cx,cy,false,"#79b9f34a",1.1);});
    var nodes=[];for(var i=0;i<5;i++){var a=t*.19+i*TAU/5-.8;nodes.push({i:i,p:orbit(a,185,.54,-.28,cx,cy+3)});}
    nodes.sort(function(a,b){return a.p[2]-b.p[2];});
    nodes.filter(function(n){return n.p[2]<0;}).forEach(function(n){node(n.i,n.p,t);});
    sphere(cx,cy,105,t);
    orbits.forEach(function(o,i){orbitLine(o.r,o.tilt,o.phase,cx,cy,true,i?"#7f9ffa8c":"#9ceeffbc",i?1.15:1.65);var p=orbit(t*(i?-.35:.48)+i*2,o.r,o.tilt,o.phase,cx,cy);circle(p[0],p[1],12,radial(p[0],p[1],12,[[0,"#dcffffc9"],[.25,"#7ae7ff80"],[1,"#70ddff00"]]));circle(p[0],p[1],2.8,"#e6ffff");});
    // Delicate data particles streaming upward from the open book.
    for(var n=0;n<17;n++){var f=((t*.13+n/17)%1),a=n*2.39996+t*.3,px=cx+Math.cos(a)*(42+f*27),py=cy+118-f*78;circle(px,py,1.1+1.4*(1-f),"rgba(146,233,255,"+(.15+.37*Math.sin(f*Math.PI))+")");}
    book(cx,cy+113,t);
    nodes.filter(function(n){return n.p[2]>=0;}).forEach(function(n){node(n.i,n.p,t);});
  }
  function loop(now){frame=0;if(!visible||reduced.matches||document.hidden)return;if(!started)started=now;draw((now-started)/1000);frame=requestAnimationFrame(loop);}
  function start(){if(!frame&&visible&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(loop);else if(reduced.matches)draw(0);}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
  hero.addEventListener("pointermove",function(e){if(reduced.matches)return;var b=hero.getBoundingClientRect();tx=(e.clientX-b.left)/b.width*2-1;ty=(e.clientY-b.top)/b.height*2-1;},{passive:true});
  hero.addEventListener("pointerleave",function(){tx=ty=0;});
  if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize);
  if("IntersectionObserver" in window)new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;if(visible)start();else stop();},{threshold:0}).observe(canvas);
  document.addEventListener("visibilitychange",function(){if(document.hidden)stop();else start();});
  if(reduced.addEventListener)reduced.addEventListener("change",function(){stop();mx=my=tx=ty=0;if(reduced.matches)draw(0);else start();});
  resize();draw(0);start();
})();