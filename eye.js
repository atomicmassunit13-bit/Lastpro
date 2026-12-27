// ASCII nebula eye, rendered on the GPU
(()=>{
const cv=document.getElementById("eye"),W=cv.width,H=cv.height;
const gl=cv.getContext("webgl",{preserveDrawingBuffer:true,antialias:false});
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const vs="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const fs=`precision highp float;
uniform float t,open,beat,age,prog,dpr;
uniform vec2 look;
uniform sampler2D atlas;
const vec2 R=vec2(720.,760.), CELL=vec2(7.,11.);
const vec3 PINK=vec3(1.,.25,.66), VIOLET=vec3(.55,.24,1.), BLUE=vec3(.13,.72,1.);

float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.1;a*=.5;}return v;}
vec3 ramp(float x){x=fract(x)*3.;
  return x<1.?mix(PINK,VIOLET,x):x<2.?mix(VIOLET,BLUE,x-1.):mix(BLUE,PINK,x-2.);}

// colour of the scene at pixel q
vec3 scene(vec2 q){
  vec2 c=q-vec2(360.,380.);
  float u=c.x/325., lid=max(0.,1.-u*u);
  float top=-220.*pow(lid,.85)*open+22.*(1.-open)*lid;
  float bot=165.*lid*open+22.*(1.-open)*lid;
  float d=length(c);
  float th=atan(c.y,c.x);

  // nebula and stars
  vec3 col=ramp(fbm(c/190.+t*.05)+t*.02)*pow(fbm(c/95.-vec2(t*.09,0.)),3.)*.75;
  vec2 sc=floor(q/CELL);
  col+=vec3(.8,.85,1.)*step(.985,hash(sc))*(.5+.5*sin(t*3.+hash(sc+7.)*30.));

  // progress ring: fills as tasks are ticked
  float a01=fract(th/6.2832+.25);
  float seg=step(.12,fract(a01*16.));
  float ring=exp(-pow((d-345.)/7.,2.))*seg;
  col+=ring*(a01<prog?ramp(a01+t*.08)*1.5:vec3(.13,.09,.25));
  col+=exp(-pow((d-318.)/2.5,2.))*ramp(th/6.2832-t*.1)*smoothstep(.2,.9,sin(th*3.+t*1.4));

  bool inside=abs(u)<1.&&c.y>top&&c.y<bot;
  if(inside){
    vec3 white=mix(vec3(.86,.84,1.),vec3(.36,.2,.62),u*u+.25*smoothstep(40.,0.,c.y-top));
    float vein=smoothstep(.62,.66,fbm(vec2(c.x/34.,c.y/13.)))*smoothstep(.45,.9,abs(u));
    col=mix(white*(.62+.12*fbm(c/30.)),PINK,vein*.8);
    vec2 i=c-look; float r=length(i), a=atan(i.y,i.x);
    float pupil=52.+22.*beat+6.*sin(t*.9);
    if(r<150.){
      float swirl=a+.25*sin(r/26.-t*1.3);
      float fib=fbm(vec2(swirl*14.,r/55.-t*.35));
      float fine=fbm(vec2(a*34.+3.,r/22.));
      vec3 iris=ramp(r/190.-t*.09+fib*.55);
      iris*=.25+1.7*fib*fib+.55*pow(fine,3.);
      iris+=vec3(1.,.75,1.)*exp(-pow((r-pupil-9.)/8.,2.))*(.5+.5*beat);
      iris*=1.-.8*smoothstep(128.,150.,r);
      col=mix(iris,col,smoothstep(144.,150.,r));
      col*=smoothstep(pupil-4.,pupil+4.,r);
      col+=BLUE*exp(-pow(r/(pupil*.8),2.))*pow(fbm(i/12.+t*.6),4.)*2.; // stars deep in the pupil
    }
    col+=vec3(1.)*smoothstep(27.,15.,length(i-vec2(-48.,-52.)));
    col+=vec3(.7,.85,1.)*smoothstep(11.,5.,length(i-vec2(50.,42.)));
    col*=.55+.45*smoothstep(0.,55.,c.y-top);
  }
  if(abs(u)<1.){
    col+=ramp(u*.4+t*.1)*1.25*exp(-pow((c.y-top)/7.,2.));
    col+=mix(VIOLET,BLUE,.5+.5*u)*exp(-pow((c.y-bot)/5.,2.));
    col+=VIOLET*.55*exp(-pow((c.y-top+52.*lid+14.)/5.,2.))*lid;
  }
  // lashes
  float rise=(top-c.y)*(open>.3?1.:-1.);
  float len=42.+38.*lid;
  if(abs(u)<.97&&rise>0.&&rise<len){
    float x=u-u*rise/420.;
    float k=abs(fract(x*13.)-.5);
    col+=ramp(u*.5+.1+t*.05)*smoothstep(.2+.0,.04,k+rise/len*.13)*(1.-rise/len*.55);
  }
  // shockwave after a tap or a finished task
  float w=exp(-pow((d-age*620.)/22.,2.))*max(0.,1.-age);
  col+=w*ramp(age+th/6.2832)*2.;
  col+=PINK*exp(-d/260.)*beat*.18;
  return col;
}

void main(){
  vec2 q=vec2(gl_FragCoord.x,R.y*dpr-gl_FragCoord.y)/dpr;
  // glitch rows
  float g=step(.965,fract(t/7.))+max(0.,.35-age)*2.;
  float row=floor(q.y/24.);
  q.x+=g*(hash(vec2(row,floor(t*18.)))-.5)*70.*step(.6,hash(vec2(row,floor(t*9.))));
  q=(q-vec2(360.,380.))*(1.-.028*beat)+vec2(360.,380.);

  vec2 cell=floor(q/CELL), mid=(cell+.5)*CELL;
  vec3 col=scene(mid);
  if(g>0.){col.r=scene(mid+vec2(9.*g,0.)).r;col.b=scene(mid-vec2(9.*g,0.)).b;}
  float lum=clamp(max(col.r,max(col.g,col.b)),0.,1.);
  float idx=floor(pow(lum,.8)*9.+.5);
  vec2 f=fract(q/CELL);
  float ink=texture2D(atlas,vec2((idx+f.x)/10.,f.y)).a;
  vec3 hue=col/max(lum,.001);
  vec3 outc=hue*ink*(.35+1.05*lum)+col*.34;                // glyphs over a soft glow
  outc+=vec3(.025,.008,.07);
  outc*=.88+.12*step(1.,mod(gl_FragCoord.y/dpr,3.));
  gl_FragColor=vec4(outc,1.);
}`;

let age=9,hit=-1e5,look=[0,0],aim=null,aimUntil=0,uni={},prog=0;
const bump=(p,c,w)=>Math.exp(-(((p-c)/w)**2));
function setup(){
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));
 gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const at=document.createElement("canvas");at.width=140;at.height=22;
 const a=at.getContext("2d");a.font="bold 21px monospace";a.textAlign="center";a.textBaseline="middle";a.fillStyle="#fff";
 [..." .:-=+*#%@"].forEach((c,i)=>a.fillText(c,i*14+7,12));
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,at);
 for(const [k,v] of [["MIN_FILTER","LINEAR"],["MAG_FILTER","LINEAR"],["WRAP_S","CLAMP_TO_EDGE"],["WRAP_T","CLAMP_TO_EDGE"]])
  gl.texParameteri(gl.TEXTURE_2D,gl["TEXTURE_"+k],gl[v]);
 for(const n of ["t","open","beat","age","prog","dpr","look"])uni[n]=gl.getUniformLocation(pr,n);
}

function draw(sec){
 const p=(sec/9)%1,open=1-.97*Math.min(1,bump(p,.46,.022)+bump(p,.93,.022));
 const beat=still?0:Math.max(bump(sec%1.6,.15,.09),.6*bump(sec%1.6,.42,.08));
 const auto=[70*(bump(p,.68,.09)-bump(p,.22,.09)),0],to=aim&&sec<aimUntil?aim:auto;
 look=look.map((v,i)=>v+(to[i]-v)*.14);
 age=Math.min(9,(performance.now()-hit)/900);
 const slides=[...document.getElementById("slides").children];
 prog+=(slides.filter(s=>s.classList.contains("on")).length/(slides.length||1)-prog)*.08;
 gl.uniform1f(uni.t,sec);gl.uniform1f(uni.open,open);gl.uniform1f(uni.beat,beat);
 gl.uniform1f(uni.age,age);gl.uniform1f(uni.prog,prog);gl.uniform1f(uni.dpr,cv.width/720);
 gl.uniform2f(uni.look,look[0],look[1]);
 gl.drawArrays(gl.TRIANGLES,0,3);
 for(const c of document.querySelectorAll(".eyecopy"))if(c.getClientRects().length)c.getContext("2d").drawImage(cv,0,cv.height*.24,cv.width,cv.height*.52,0,0,c.width,c.height);
}

window.eyeBurst=()=>{hit=performance.now()};
function follow(e){const r=cv.getBoundingClientRect(),c=(v,m)=>Math.max(-m,Math.min(m,v));
 aim=[c((e.clientX-r.left-r.width/2)*.55,88),c((e.clientY-r.top-r.height/2)*.22,32)];aimUntil=performance.now()/1000+2}
addEventListener("pointermove",follow,{passive:true});
addEventListener("pointerdown",follow,{passive:true});
cv.addEventListener("click",window.eyeBurst);

document.addEventListener("change",e=>{const b=e.target;if(!b.matches(".task input,#xlist input")||!b.checked)return;
 window.eyeBurst();navigator.vibrate?.(30);
 const r=b.getBoundingClientRect();
 for(let i=0;i<26;i++){const s=document.createElement("i");s.className="spark";s.textContent="✦@#*+"[i%5];
  s.style.left=r.left+r.width/2+"px";s.style.top=r.top+r.height/2+"px";s.style.color=["#ff4fb0","#a46bff","#35c8ff"][i%3];
  s.style.setProperty("--x",Math.cos(i/26*6.283)*(50+Math.random()*80)+"px");
  s.style.setProperty("--y",Math.sin(i/26*6.283)*(50+Math.random()*80)+"px");
  document.body.append(s);setTimeout(()=>s.remove(),800)}});

// live code panel shows the shader that draws the eye
const lines=fs.split("\n"),code=document.getElementById("livecode");
let ln=0;setInterval(()=>{code.textContent=Array.from({length:7},(_,i)=>{const k=(ln+i)%lines.length;return String(k+1).padStart(3," ")+"  "+lines[k]}).join("\n");ln++},450);

if(!gl){document.getElementById("hud").textContent="WebGL در دسترس نیست";return}
setup();
cv.addEventListener("webglcontextlost",e=>e.preventDefault());
cv.addEventListener("webglcontextrestored",setup);
let last=0,slow=0,frames=0;
(function loop(ms){requestAnimationFrame(loop);
 if(ms-last<(still?500:32))return;
 // lower the resolution on phones that cannot keep up
 if(!document.hidden&&last){if(ms-last>55)slow++;if(++frames===90){if(slow>45&&cv.width>480){cv.width=480;cv.height=507;gl.viewport(0,0,480,507)}frames=slow=0}}
 last=ms;
 const shown=cv.getClientRects().length&&cv.getBoundingClientRect().bottom>0||document.getElementById("boot").getClientRects().length||document.getElementById("focus").getClientRects().length;
 if(shown){draw(ms/1000);document.getElementById("hud").textContent="t "+(ms/1000).toFixed(1)+"s · WebGL"}})(0);
})();
