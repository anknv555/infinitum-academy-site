"use strict";
const menu=document.querySelector("#map"),detail=document.querySelector("#detail"),inner=document.querySelector("#detail-inner");
document.querySelector(".menu-toggle").onclick=()=>menu.showModal();
menu.querySelectorAll("a").forEach(a=>a.onclick=()=>menu.close());
for(const dia of [menu,detail]){
  dia.querySelector(".close").onclick=()=>dia.close();
  dia.addEventListener("click",e=>{if(e.target===dia){const r=dia.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dia.close()}});
}
detail.onclose=()=>inner.replaceChildren();
document.querySelectorAll("[data-bio]").forEach(b=>b.onclick=()=>{inner.replaceChildren(b.parentElement.querySelector("template").content.cloneNode(true));detail.showModal()});
document.querySelector("#play").onclick=()=>{inner.innerHTML='<h2>Видео об Академии</h2><iframe title="Видео об Академии ИНФИНИТУМ" allowfullscreen src="https://vk.com/video_ext.php?oid=-211640744&amp;id=456239098&amp;hash=541fc26142309518"></iframe><p><a href="https://vk.com/video-211640744_456239098">Открыть в VK Видео</a></p>';detail.showModal()};
document.querySelectorAll("[data-group]").forEach(tab=>tab.onclick=()=>{document.querySelectorAll("[data-group]").forEach(b=>{const selected=b===tab;b.setAttribute("aria-pressed",selected);document.getElementById(b.dataset.group).hidden=!selected})});
const quotes=[...document.querySelectorAll(".quotes figure")];let current=0;
function move(step){quotes[current].hidden=true;current=(current+step+quotes.length)%quotes.length;quotes[current].hidden=false;quotes[current].classList.add("enter");document.querySelector("#position").textContent=(current+1)+" / "+quotes.length}
document.querySelector("#prev").onclick=()=>move(-1);document.querySelector("#next").onclick=()=>move(1);
const sections=[...document.querySelectorAll(".documents details")],norm=t=>t.toLowerCase().replaceAll("ё","е").trim(),texts=sections.map(s=>norm(s.textContent));
document.querySelector("#query").oninput=e=>{const term=norm(e.target.value);let count=0;sections.forEach((s,i)=>{s.hidden=!texts[i].includes(term);if(!s.hidden)count++});document.querySelector("#found").textContent=term?(count?"Найдено разделов: "+count:"Совпадений нет"):""};
document.querySelector(".steps details").open=true;
if(!matchMedia("(prefers-reduced-motion:reduce)").matches){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("enter");observer.unobserve(e.target)}}));document.querySelectorAll(".chapter h2,.course,.person,.news article").forEach(e=>observer.observe(e))}
const field=document.querySelector(".field"), backdrop=document.createElement("canvas");field.append(backdrop);const ctx=backdrop.getContext("2d");
function contours(){const w=field.clientWidth,h=field.clientHeight;backdrop.width=w;backdrop.height=h;ctx.clearRect(0,0,w,h);
 for(let i=0;i<59;i++){ctx.beginPath();for(let k=0;k<=160;k++){const u=k/160,x=w*u,v=(i-29)/58;const y=h*(.63+v*.87 + .19*Math.sin(u*7+v*2) + .21*Math.sin(u*3.3-1.8)-.36*u);if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle="rgba(225,24,43,"+(.035+.13*i/58)+")";ctx.lineWidth=.7;ctx.stroke()}}
new ResizeObserver(contours).observe(field);
/* The course index shares one photographic stage on wide screens. */
const catalogue=document.querySelector(".courses");
const courses=[...catalogue.querySelectorAll(".course")];
const stage=document.createElement("div");
stage.className="course-stage";
const stageLink=document.createElement("a");
stageLink.className="stage-link";
const stageImages=courses.map((course,index)=>{
  const img=course.querySelector("img").cloneNode();
  img.alt="";img.loading="lazy";img.classList.toggle("active",index===0);stageLink.append(img);
  const trigger=document.createElement("button");
  trigger.type="button";trigger.className="course-trigger";
  trigger.textContent=course.querySelector("h3").textContent;trigger.setAttribute("aria-controls","course-info-"+index);
  const content=course.querySelector(".course-body");
  course.insertBefore(trigger,content);content.id="course-info-"+index;
  trigger.onclick=()=>selectCourse(index);
  return img;
});
stage.append(stageLink);catalogue.before(stage);
function selectCourse(index){
  const selected=courses[index];stageLink.href=selected.querySelector("h3 a").href;
  stageLink.setAttribute("aria-label","Полная программа — "+selected.querySelector("h3").textContent);
  courses.forEach((course,i)=>{
    course.classList.toggle("selected",i===index);
    course.querySelector(".course-trigger").setAttribute("aria-expanded",String(i===index));
    stageImages[i].classList.toggle("active",i===index);
  });
}
catalogue.parentElement.classList.add("catalogue-ready");selectCourse(0);
const hero=document.querySelector(".hero");
const motionPreference=matchMedia("(prefers-reduced-motion:reduce)");
let flowFrame=0,phase=0,previous=0,near=true,mx=0,my=0,dx=0,dy=0;
function animateField(now){
 flowFrame=0;
 if(!near||document.hidden||motionPreference.matches||document.documentElement.classList.contains("still"))return;
 if(now-previous<40){flowFrame=requestAnimationFrame(animateField);return}
 phase+=Math.min(60,now-previous)*.00023;previous=now;dx+=(mx-dx)*.09;dy+=(my-dy)*.09;
 const w=backdrop.width,h=backdrop.height;ctx.clearRect(0,0,w,h);
 for(let band=0;band<42;band++){
   const v=band/41;ctx.beginPath();
   for(let j=0;j<=96;j++){
     const u=j/96,x=u*w;
     const ridge=.24*Math.sin(u*6.6+phase+v*1.5+dx*.28)+.1*Math.cos(u*4-phase*.67);
     const y=h*(.45+v*.45+ridge*(.25+.75*u)+dy*.05*u+scrollY/Math.max(h,1)*.055);
     if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   ctx.strokeStyle='rgba(225,24,43,'+(.045+.13*v)+')';ctx.lineWidth=.8;ctx.stroke();
 }
 flowFrame=requestAnimationFrame(animateField);
}
function refreshFlow(){cancelAnimationFrame(flowFrame);previous=performance.now();flowFrame=requestAnimationFrame(animateField)}
hero.addEventListener("pointermove",event=>{const box=hero.getBoundingClientRect();mx=(event.clientX-box.left)/box.width*2-1;my=(event.clientY-box.top)/box.height*2-1});
new IntersectionObserver(([entry])=>{near=entry.isIntersecting;refreshFlow()}).observe(hero);
new MutationObserver(refreshFlow).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
motionPreference.addEventListener("change",refreshFlow);document.addEventListener("visibilitychange",refreshFlow);
const motionAllowed=()=>!matchMedia("(prefers-reduced-motion:reduce)").matches&&!document.documentElement.classList.contains("still");
document.querySelectorAll("#map nav a").forEach((link,i)=>link.style.setProperty("--order",i));
stageLink.addEventListener("pointermove",event=>{
 if(!motionAllowed())return;
 const b=stageLink.getBoundingClientRect();
 stageLink.style.setProperty("--lens-x",((event.clientX-b.left)/b.width-.5)*12+"px");
 stageLink.style.setProperty("--lens-y",((event.clientY-b.top)/b.height-.5)*12+"px");
});
stageLink.addEventListener("pointerleave",()=>{stageLink.style.removeProperty("--lens-x");stageLink.style.removeProperty("--lens-y")});
for(const step of document.querySelectorAll(".steps details,.documents details")){
 step.addEventListener("toggle",()=>{
   if(!step.open||!motionAllowed())return;
   const body=step.querySelector("p,.document");
   body?.animate([{opacity:.2,transform:"translateY(-8px)"},{opacity:1,transform:"none"}],{duration:340,easing:"ease-out"});
 });
}
for(const button of document.querySelectorAll("[data-group]"))button.addEventListener("click",()=>{
 if(!motionAllowed())return;
 document.getElementById(button.dataset.group).querySelectorAll(".person").forEach((card,i)=>{
 card.animate([{opacity:.25,clipPath:"inset(0 0 45%)",transform:"translateY(12px)"},{opacity:1,clipPath:"inset(0)",transform:"none"}],{duration:550,delay:i*50,easing:"cubic-bezier(.2,.72,.2,1)",fill:"backwards"});
 });
});

