"use strict";
(() => {
  const region=document.querySelector(".sculpt"),canvas=region.querySelector("canvas"),pause=document.querySelector("#motion");
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false});
  const reduce=matchMedia("(prefers-reduced-motion:reduce)");
  let paused=reduce.matches,shown=true,ready=false,raf=0,time=0,last=0,yaw=-.17,pitch=-.06,drag,offset=0;
  const vertex=`attribute vec3 a,n; uniform vec2 size,angle; varying vec3 normal;
  mat2 turn(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
  vec3 rotateModel(vec3 p){p.yz=turn(angle.y)*p.yz;p.xz=turn(angle.x)*p.xz;return p;}
  void main(){vec3 v=rotateModel(a);normal=rotateModel(n);float k=.81*min(size.x,size.y);gl_Position=vec4(v.xy*k/size,-v.z*.4,1.-v.z*.065);}`;
  const fragment=`precision highp float;varying vec3 normal;
  void main(){vec3 n=normalize(normal);
  float key=max(dot(n,normalize(vec3(-.42,.65,.84))),0.);
  float bounce=max(dot(n,normalize(vec3(.8,-.36,.42))),0.);
  float sheen=pow(max(dot(n,normalize(vec3(-.61,.72,.56))),0.),19.);
  gl_FragColor=vec4(vec3(.35,.013,.024)+key*vec3(.48,.066,.068)+bounce*vec3(.12,.027,.025)+sheen*vec3(.23,.15,.13),1.);}`;
  function shader(type,source){const obj=gl.createShader(type);gl.shaderSource(obj,source);gl.compileShader(obj);if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));return obj}
  function label(){pause.textContent=paused?"Включить движение":"Пауза анимации"}
  function schedule(){if(!raf && ready && shown && !document.hidden)raf=requestAnimationFrame(draw)}
  function draw(now){
    raf=0; if(!shown||document.hidden)return;
    if(!paused)time+=Math.min((now-(last||now))/1000,.05);
    last=now;
    const scale=Math.min(devicePixelRatio,1.65,1150/Math.max(1,canvas.clientWidth));
    const w=Math.max(1,Math.round(canvas.clientWidth*scale)),h=Math.max(1,Math.round(canvas.clientHeight*scale));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
    gl.uniform2f(size,w,h);gl.uniform2f(angle,yaw+.13*Math.sin(time*.58)+offset,pitch+.06*Math.cos(time*.63));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,count,indexType,0);
    if(!paused)schedule();
  }
  let size,angle,count,indexType;
  if(!gl){pause.hidden=true;return}
  try{
    const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error("program");gl.useProgram(prog);
    size=gl.getUniformLocation(prog,"size");angle=gl.getUniformLocation(prog,"angle");gl.enable(gl.DEPTH_TEST);
    fetch("media/infinitum.glb").then(r=>{if(!r.ok)throw Error("model");return r.arrayBuffer()}).then(binary=>{
      const view=new DataView(binary),length=view.getUint32(12,true);
      const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(binary,20,length)));
      const start=28+length;
      function buffer(i,T){const v=doc.bufferViews[i];return new T(binary,start+v.byteOffset,v.byteLength/T.BYTES_PER_ELEMENT)}
      for(const [i,name] of [[0,"a"],[1,"n"]]){
        gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buffer(i,Float32Array),gl.STATIC_DRAW);
        const attr=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
      }
      let indices=buffer(2,Uint32Array);count=indices.length;
      if(doc.accessors[0].count<=65535){indices=new Uint16Array(indices);indexType=gl.UNSIGNED_SHORT}
      else if(gl.getExtension("OES_element_index_uint"))indexType=gl.UNSIGNED_INT;
      else throw Error("indices");
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      ready=true;region.classList.add("ready");schedule();
    }).catch(()=>{pause.hidden=true});
  } catch {pause.hidden=true;return}
  function motion(){label();document.documentElement.classList.toggle("still",paused);schedule()}
  pause.onclick=()=>{paused=!paused;motion()};
  reduce.addEventListener("change",()=>{paused=reduce.matches;motion()});
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.009;pitch=Math.max(-1,Math.min(1,drag[3]+(e.clientY-drag[1])*.007));schedule()};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{if(!["ArrowLeft","ArrowRight","Home"].includes(e.key))return;e.preventDefault();yaw=e.key==="Home"?-.17:yaw+(e.key==="ArrowRight"?.16:-.16);schedule()};
  addEventListener("scroll",()=>{if(!paused){offset=Math.min(scrollY/innerHeight,1)*.8;schedule()}},{passive:true});
  new ResizeObserver(schedule).observe(region);new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(shown){last=0;schedule()}}).observe(region);
  document.addEventListener("visibilitychange",()=>{last=0;schedule()});motion();
})();
