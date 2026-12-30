// node frames.js outdir page stage(0-7) t0 t1 fps [px] : real page, virtual clock; stage = how many of the 7 things are on
const {chromium}=require('playwright'),fs=require('fs');
const [,,out,page,stage,T0,T1,N,W0,only,C0,C1]=process.argv,W=+(W0||720),H=Math.round(W*16/9);
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{let now=0,q=[];performance.now=()=>now;Date.now=()=>1.79e12+now;let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__step=ms=>{now+=ms;const r=q;q=[];r.forEach(f=>f(now));};
const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return g.call(this,t,/webgl/.test(t)?{...o,preserveDrawingBuffer:true}:o)}});
await p.route(/^https:\/\//,r=>{const u=r.request().url();u.includes('@0.160.0/')?r.fulfill({body:fs.readFileSync(__dirname+'/t160/package/'+u.split('@0.160.0/')[1]),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort()});
await p.goto('file://'+__dirname+'/'+page);await p.waitForTimeout(1200);
if(page.startsWith('steps'))await p.evaluate(s=>{const {scene,THREE,stoneMat,darkStone,wetStone,hemi,moon,archLight,facadeSpot,reflector,roadMat,rain,splashes,ripples,bloom,bldMat,poleMat}=window.X;
 if(s<1){[stoneMat,darkStone,wetStone].forEach((m,i)=>{m.map=null;m.roughnessMap=null;m.color.set(['#c9b48f','#a08b68','#c9b48f'][i]);m.needsUpdate=true});roadMat.map=null;roadMat.roughnessMap=null;roadMat.color.set('#6f7480');roadMat.needsUpdate=true}
 const off=[];if(s<2){scene.background=new THREE.Color('#9cc9ea');hemi.color.set('#ffffff');hemi.groundColor.set('#8a8a80');hemi.intensity=1.6;moon.color.set('#fff4dd');moon.intensity=1.6;moon.position.set(-30,50,60);archLight.intensity=0;facadeSpot.intensity=0;scene.traverse(o=>{if(o.isPointLight)o.intensity=0;if(o.isSprite)off.push(o)});window.X.lampGlow.color.set('#e8e2d0')}
 if(s<3){reflector.visible=false;roadMat.opacity=1;roadMat.transparent=false;roadMat.roughness=1;roadMat.roughnessMap=null;roadMat.needsUpdate=true}
 if(s<4){off.push(rain,splashes);ripples.forEach(r=>off.push(r.m))}
 if(s<5){bloom.enabled=false;scene.traverse(o=>{if(o.isSprite)off.push(o)})}
 if(s<6)scene.fog.density=0;
 const l=reflector.onBeforeRender;off.forEach(o=>{Object.defineProperty(o,'visible',{get:()=>false,set(){}})});},+stage);
await p.addStyleTag({content:'body>div,#info{display:none!important}'});
const n=+N;let t=0;const adv=async d=>{await p.evaluate(ms=>window.__step(ms),d*1000);t+=d};
if(C0)await p.evaluate(c=>{window.CT=c},+C0);await adv(Math.max(.001,+T0-1));for(let k=0;k<4;k++)await adv(.25);
for(let i=0;i<n;i++){if(C0)await p.evaluate(c=>{window.CT=c},+C0+(+C1-+C0)*i/Math.max(1,n-1));if(i)await adv((T1-T0)/Math.max(1,n-1));if(only&&i%+only)continue;const s=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.92));fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(s.split(',')[1],'base64'))}
await b.close();})();
