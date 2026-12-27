// app-like tabs, extra tasks, 30-day chart, badges
(()=>{
const main=document.querySelector("main"),$=id=>document.getElementById(id);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};
const titled=name=>[...main.querySelectorAll("section.box")].find(s=>s.querySelector("h2")?.textContent===name);

const extra=make("section","box",'<h2>کارهای اضافه</h2><form id="xf"><input id="xname" placeholder="کار تازه برای امروز یا بعد" aria-label="کار تازه"><button>افزودن</button></form><div id="xlist"></div>');
const chart=make("section","box",'<h2>نمودار ۳۰ روز</h2><div id="chart"></div>');
const badges=make("section","box",'<h2>نشان‌ها</h2><div id="badges"></div>');

const tabs=[["today","امروز","◉",[main.querySelector(".hero"),main.querySelector(".term"),main.querySelector(".title"),main.querySelector(".status"),main.querySelector(".stats"),$("list"),extra,titled("دیر بیدار شدی؟"),titled("آب و خواب"),$("reset")]],
 ["stats","آمار","▥",[$("stat"),chart,badges,titled("رتبه"),titled("تمرکز واقعی، ۷ روز"),titled("گزارش هفته")]],
 ["study","درس","✎",[titled("سرفصل‌ها"),titled("مرور امروز"),$("notes")]],
 ["rules","کُد","❖",[main.querySelector(".code"),$("rules")]],
 ["more","ابزار","⚙",[titled("یادآور روی گوشی"),titled("پشتیبان")]]];
const bar=make("nav","dock");
main.querySelector("nav").remove();
tabs.forEach(([id,label,icon,parts])=>{const page=make("div","page");page.id="p-"+id;parts.filter(Boolean).forEach(x=>page.append(x));main.append(page);
 const b=make("button",null,"<i>"+icon+"</i>"+label);b.type="button";b.onclick=()=>show(id);b.dataset.p=id;bar.append(b)});
document.body.append(bar);
function show(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id==="p-"+id));
 bar.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.p===id));scrollTo(0,0)}
show("today");

function xdraw(){const all=get("code-extra",[]),root=$("xlist");root.textContent="";
 all.forEach(x=>{const row=make("label","chap"),c=make("input"),s=make("span"),del=make("button",null,"حذف");
  c.type="checkbox";c.checked=x.done;s.textContent=x.n;del.type="button";
  c.onchange=()=>{x.done=c.checked;put("code-extra",all);xdraw();badge()};
  del.onclick=e=>{e.preventDefault();put("code-extra",all.filter(z=>z!==x));xdraw()};
  row.append(c,s,del);root.append(row)})}
$("xf").onsubmit=e=>{e.preventDefault();const n=$("xname").value.trim();if(!n)return;
 put("code-extra",[...get("code-extra",[]),{n,done:false}]);$("xname").value="";xdraw()};

function graph(){const r=Array.from({length:30},(_,k)=>ratio(29-k)[0]),pt=r.map((v,k)=>(k*10+5)+","+(112-v*104).toFixed(1));
 $("chart").innerHTML='<svg viewBox="0 0 300 120" width="100%" role="img" aria-label="درصد انجام کارها در ۳۰ روز"><defs><linearGradient id="g" x1="0" x2="1"><stop stop-color="#35c8ff"/><stop offset=".5" stop-color="#a46bff"/><stop offset="1" stop-color="#ff4fb0"/></linearGradient></defs>'+
 '<path d="M5,112 L'+pt.join(" L")+' L295,112Z" fill="url(#g)" opacity=".22"/><polyline points="'+pt.join(" ")+'" fill="none" stroke="url(#g)" stroke-width="3" stroke-linejoin="round"/></svg>'}

function badge(){let ticks=0,days=0,full=0;try{Object.keys(localStorage).filter(k=>k.startsWith("code:")).forEach(k=>{const o=get(k,{}),n=items.filter(i=>o[i.box.id]).length;ticks+=n;if(n)days++;if(n===items.length)full++})}catch(e){}
 const list=[["اولین تیک",ticks,1],["۵۰ تیک",ticks,50],["۳۰۰ تیک",ticks,300],["۷ روز فعال",days,7],["۳۰ روز فعال",days,30],["روز بی‌نقص",full,1],["۱۰ روز کامل",full,10],["۱۰ غلط ثبت‌شده",get("code-notes",[]).length,10],["۵ فصل مسلط",get("code-chaps",[]).filter(c=>c.st===2).length,5]];
 $("badges").innerHTML=list.map(([n,v,g])=>'<div class="'+(v>=g?"got":"")+'"><b>'+(v>=g?"✦":"◇")+'</b>'+n+'<small>'+fa(Math.min(v,g))+" / "+fa(g)+"</small></div>").join("")}

// refresh after any change in the app
const redraw=()=>setTimeout(()=>{graph();badge()});
["change","click","submit"].forEach(t=>document.addEventListener(t,redraw));
xdraw();graph();badge();
})();
