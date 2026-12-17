
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const expo=x=>x>=1?1:1-Math.pow(2,-10*x);
const cubic=x=>1-Math.pow(1-x,3);
const back=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const spring=x=>x>=1?1:1-Math.exp(-6*x)*Math.cos(9*x);
const $=s=>[...document.querySelectorAll(s)];
const scenes=$('.scene'),caps=$('.cap'),stars=$('#stars i'),anims=$('[data-a]');
anims.forEach(el=>{const [k,a,d]=el.dataset.a.split(':');el._k=k;el._a=+a;el._d=+d;});
function hash(n){const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x)}
function render(t){
  document.querySelector('#bar i').style.width=(100*C(t/TOTAL))+'%';
  document.getElementById('floor').style.backgroundPosition=`0 ${(t*60)%240}px`;
  document.getElementById('glow').style.transform=`scale(${1+.05*Math.sin(t*.8)}) translateY(${Math.sin(t*.5)*20}px)`;
  stars.forEach((s,i)=>{const sp=+s.dataset.sp;s.style.transform=`translate(${Math.sin(t*.3+i)*10}px,${-((t*sp)%1920)}px)`;});
  scenes.forEach(sc=>{
    const s=+sc.dataset.s,e=+sc.dataset.e,on=t>=s&&t<e;sc.style.display=on?'block':'none';if(!on)return;
    const x=sc.dataset.x;sc.style.clipPath='';sc.style.filter='';
    if(x==='out'){const p=C((t-(e-.28))/.28);sc.style.opacity=1-cubic(p);sc.style.transform=`translateY(${-cubic(p)*70}px) scale(${1-.05*p})`;sc.style.filter=p>0?`blur(${p*10}px)`:''}
    else if(x==='glitch'){const p=C((t-(e-.3))/.3);sc.style.opacity=1-p*p;
      if(p>0){const f=Math.floor(t*30);const off=(hash(f)-.5)*120*p,top=hash(f+1)*70,h=8+hash(f+2)*22;
        sc.style.transform=`translateX(${off*.3}px)`;sc.style.clipPath=`polygon(0 0,100% 0,100% ${top}%,${hash(f+3)>.5?96:4}% ${top}%,${hash(f+4)>.5?96:4}% ${top+h}%,100% ${top+h}%,100% 100%,0 100%)`;
        sc.style.filter=`drop-shadow(${8*p}px 0 0 rgba(255,60,60,.7)) drop-shadow(${-8*p}px 0 0 rgba(60,200,255,.7))`;}
      else sc.style.transform='';}
    else {sc.style.opacity=1;sc.style.transform='';}
  });
  anims.forEach(el=>{
    const p=C((t-el._a)/el._d),k=el._k,lt=t-el._a;
    if(k==='pop'){const q=spring(p);el.style.transform=`scale(${.4+.6*q})`;el.style.opacity=C(p*4);}
    else if(k==='drop'){const q=spring(p);el.style.transform=`translateY(${(1-q)*-60}px) rotateY(${(1-q)*70}deg) scale(${.7+.3*q})`;el.style.opacity=C(p*3);
      if(p>=1)el.style.transform=`translateY(${Math.sin(lt*1.6)*8}px) rotate(${Math.sin(lt*1.1)*2}deg)`;}
    else if(k==='blurin'){const q=expo(p);el.style.transform=`scale(${1.35-.35*q})`;el.style.opacity=C(p*2.5);el.style.filter=q<1?`blur(${(1-q)*18}px)`:'';}
    else if(k==='up'){const q=expo(p);el.style.transform=`translateY(${(1-q)*60}px)`;el.style.opacity=cubic(p);}
    else if(k==='fade'){el.style.opacity=cubic(p);}
    else if(k==='slide'){const q=expo(p);el.style.transform=`translateX(${(1-q)*-140}px)`;el.style.opacity=C(p*2);}
    else if(k==='mask'){const q=expo(p);el.firstChild.style.transform=`translateY(${(1-q)*110}%)`;}
    else if(k==='tilt'){const q=spring(p);el.style.transform=`perspective(1600px) translateY(${(1-q)*300}px) rotateX(${(1-q)*30}deg) rotateY(${Math.sin(lt*.7)*2.5}deg)`;el.style.opacity=C(p*3);}
    else if(k==='ring'){el.style.strokeDashoffset=1696.5*(1-cubic(p));}
    else if(k==='count'){const dc=(el.dataset.count.split('.')[1]||'').length;const v=+el.dataset.count*cubic(p);const n=dc?v.toFixed(dc):Math.round(v).toLocaleString('en-IN');el.textContent=el.dataset.fmt.replace('{}',n);}
    else if(k==='coin'){const q=spring(p);el.style.transform=`scale(${q}) rotateY(${(1-q)*180}deg)`;el.style.opacity=C(p*3);if(p>=1)el.style.transform=`scale(${1+.02*Math.sin(lt*3)})`;}
    else if(k==='punch'){const q=back(p);el.style.transform=`scale(${1.6-.6*q})`;el.style.opacity=C(p*3);}
    else if(k==='flash'){el.style.opacity=p<1?(1-p)*.55:0;}
    else if(k==='stamp'){const q=back(p);el.style.transform=`scale(${2-q}) rotate(${-15*q}deg)`;el.style.opacity=C(p*3);}
  });
  caps.forEach(c=>{const on=t>=+c.dataset.s&&t<+c.dataset.e;c.style.display=on?'block':'none';if(!on)return;
    const p=C((t-+c.dataset.s)/.18);c.style.transform=`translateY(${(1-cubic(p))*24}px) scale(${.92+.08*cubic(p)})`;c.style.opacity=p;
    c.querySelectorAll('b').forEach(b=>b.classList.toggle('on',t>=+b.dataset.w));});
}
render(0);
