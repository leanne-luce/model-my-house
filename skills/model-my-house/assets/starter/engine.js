/* Dollhouse engine: helpers for building, plus the scroll tour, Now / Planned switch, swatches and look-around controls.
   Usually you never need to edit this file. Build the house in house.js. Units are feet; +z is the front of the house, +y is up. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};

const cv=document.getElementById('c'),msg=document.getElementById('msg');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){msg.textContent='This browser can’t show 3D graphics.';throw e}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
export const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(40,1,.2,600);S.background=new THREE.Color('#f3c6ae');

/* ---------- materials ---------- */
export const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.95,...o});
// a repeating canvas texture. draw(ctx,w,h). On walls and floors one repeat is 1 ft; set t.repeat to 1/feet for bigger patterns
export function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export const lines=(base,dark,n,vertical)=>tex(128,128,(k,w,h)=>{k.fillStyle=base;k.fillRect(0,0,w,h);k.fillStyle=dark;for(let i=0;i<n;i++)vertical?k.fillRect(i*w/n,0,4,h):k.fillRect(0,i*w/n,w,5)});
export const planks=(shades,across=6)=>{const t=tex(512,512,(k,w,h)=>{const s=h/across;for(let i=0;i<across;i++){const off=(i*.37%1)*w;for(let j=-2;j<2;j++){k.fillStyle=shades[(i*3+j+3)%shades.length];k.fillRect(off+j*w*.5,i*s,w*.5,s);k.fillStyle='rgba(60,35,15,.35)';k.fillRect(off+j*w*.5,i*s,2,s)}k.fillStyle='rgba(60,35,15,.3)';k.fillRect(0,i*s,w,2)}});t.repeat.set(1/6,1/(across*.42));return t};
export const tiles=(face,grout,n)=>tex(256,256,(k,w,h)=>{k.fillStyle=face;k.fillRect(0,0,w,h);k.fillStyle=grout;for(let i=0;i<n;i++){k.fillRect(i*w/n,0,5,h);k.fillRect(0,i*w/n,w,5)}});
// Exterior siding materials need userData.outside=true, so walls know which side gets no interior trim
export const outside=mt=>{mt.userData.outside=true;return mt};
export const base={trim:M('#fbf8f1'),glass:M('#cfe3e6',{roughness:.2,transparent:true,opacity:.5,emissive:'#ffc36b',emissiveIntensity:0}),lamp:M('#fff0cf',{emissive:'#ffc878',emissiveIntensity:.35}),brass:M('#c49a4a',{roughness:.4,metalness:.3})};

/* ---------- shapes: x,z are centers, y is the BOTTOM ---------- */
export const G=(p=S,x=0,y=0,z=0,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
export const mesh=(geo,mt,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);p.add(o);return o};
export const B=(p,mt,x,y,z,w,h,d)=>mesh(new THREE.BoxGeometry(w,h,d),mt,p,x,y+h/2,z);                       // box
export const C=(p,mt,x,y,z,w,h,d,r=.12)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),mt,p,x,y+h/2,z); // soft box
export const cyl=(p,mt,x,y,z,top,bottom,h,n=20)=>mesh(new THREE.CylinderGeometry(top,bottom,h,n),mt,p,x,y+h/2,z);
export const ball=(p,mt,x,y,z,r,squash=1)=>{const o=mesh(new THREE.SphereGeometry(r,14,10),mt,p,x,y,z);o.scale.y=squash;return o};   // y is the center here
export function prism(p,mt,pts,y,h){const s=new THREE.Shape(pts.map(a=>new THREE.Vector2(a[0],-a[1])));const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);return mesh(g,mt,p,0,y,0)} // floor-plan outline [[x,z]...] pulled up by h
export function footUV(g,ox=0,oy=0){const q=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<q.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));if(ay>.9)u.setXY(i,q.getX(i)+ox,q.getZ(i));else u.setXY(i,(ax>.9?q.getZ(i):q.getX(i))+ox,q.getY(i)+oy)}return g}
export const floor=(p,mt,x0,z0,x1,z1,y=0,h=.3)=>{const o=B(p,mt,(x0+x1)/2,y-h,(z0+z1)/2,Math.abs(x1-x0),h,Math.abs(z1-z0));footUV(o.geometry,(x0+x1)/2);return o}; // y is the walking surface
function windowIn(g,a,b,y0,y1,out){const m=base,w=b-a,h=y1-y0,cx=(a+b)/2,cy=y0+h/2;mesh(new THREE.BoxGeometry(w,h,.06),m.glass,g,cx,cy,0);
 B(g,m.trim,cx,cy-.07,0,w,.14,.18);B(g,m.trim,cx,cy+h/4,0,w,.07,.14);for(const f of[-1/6,1/6])B(g,m.trim,cx+f*w,cy,0,.07,h/2,.14);
 for(const s of[-1,1]){const z=s*.3;B(g,m.trim,a-.2,y0-.1,z,.4,h+.2,.14);B(g,m.trim,b+.2,y0-.1,z,.4,h+.2,.14);C(g,m.trim,cx,y1,z,w+1,.5,.2,.05);C(g,m.trim,cx,y0-.3,z+s*.08,w+1.1,.25,.36,.05)}}
/* Wall from (x0,z0) to (x1,z1), .5 ft thick, centered on that line. A is the material on your right as you walk from start to end, Bm on your left.
   So for a wall running +x, A faces the front (+z); for one running +z, A faces -x.
   openings: [start,end,bottom,top,kind] in feet along the wall, sorted. kind: 'w' window, 'd' doorway with trim, 'o' plain opening */
export function wall(p,x0,z0,x1,z1,h,A,Bm,op=[],baseboard=true){const m=base;
 const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),g=G(p,x0,0,z0,Math.atan2(-dz,dx));
 const put=(a,b,y,t)=>{if(b-a<.01||t-y<.01)return;for(const[mt,z]of[[A,.125],[Bm,-.125]]){const o=B(g,mt,(a+b)/2,y,z,b-a,t-y,.25);o.userData.wall=true;footUV(o.geometry,(a+b)/2,(y+t)/2)}};
 let x=0;for(const[a,b,y0,y1]of op){if(a<x||b>L+.01)console.warn(`Wall (${x0},${z0})-(${x1},${z1}) is ${L.toFixed(1)} ft: opening ${a}-${b} overlaps another or runs off the end`);put(x,a,0,h);put(a,b,0,y0);put(a,b,y1,h);x=b}put(x,L,0,h);
 for(const[a,b,y0,y1,t]of op){if(t==='w')windowIn(g,a,b,y0,y1);if(t==='d')for(const z of[-.29,.29]){B(g,m.trim,a-.2,0,z,.4,y1,.1);B(g,m.trim,b+.2,0,z,.4,y1,.1);B(g,m.trim,(a+b)/2,y1,z,b-a+1,.5,.14)}}
 if(baseboard){let q=0;const s=[A.userData.outside?0:.29,Bm.userData.outside?0:-.29].filter(Boolean);for(const[a,b]of[...op.filter(o=>o[2]<.5),[L,L]]){if(a-q>.1)for(const z of s)B(g,m.trim,(q+a)/2,0,z,a-q,.45,.08);q=b}}
 B(g,m.trim,L/2,h,0,L+.5,.12,.56);return g}

/* A door to fill a 'd' opening. x,z is the hinge; the door runs along +x from there, then turns by ry, like a wall. swing opens it, in radians.
   Start it .15 ft in from the edge of the opening and make it .3 ft narrower */
export function door(p,mt,x,z,w,h=6.8,ry=0,swing=0){const g=G(p,x,0,z,ry+swing);C(g,mt,w/2,.05,0,w,h,.16,.03);
 for(const s of[-1,1]){for(const[y,t]of[[.6,2.2],[3.4,h-4]])for(const f of[.28,.72])C(g,mt,w*f,y,s*.09,w*.32,t,.06,.02);ball(g,base.brass,w-.25,3.2,s*.17,.1)}return g}

/* ---------- a few furniture starters: change or replace freely ---------- */
export function shaker(p,mt,x,y,z,w,h,knob=1){C(p,mt,x,y,z,w,h,.1,.03);const r=.17;for(const s of[-1,1])B(p,mt,x+s*(w/2-r/2),y,z+.08,r,h,.07);for(const q of[y,y+h-r])B(p,mt,x,q,z+.08,w,r,.07);if(knob)ball(p,base.brass,x+knob*(w/2-.09),y+h*.72,z+.18,.07)}
export function plant(p,pot,leaf,x,y,z,s=1){cyl(p,pot,x,y,z,.32*s,.25*s,.55*s);for(let i=0;i<9;i++){const a=i*2.4;ball(p,leaf,x+Math.cos(a)*.32*s,y+(.8+i*.14)*s,z+Math.sin(a)*.32*s,.27*s,.6)}}
export function picture(p,frame,mat,art,x,y,z,w,h){C(p,frame,x,y,z,w,h,.12,.03);B(p,mat,x,y+.1,z+.05,w-.2,h-.2,.06);B(p,art,x,y+.28,z+.08,w-.56,h-.56,.04)}
/* Name each piece of furniture. The page then warns in the console when two pieces, or a piece and a wall, overlap.
   touch:true skips the check for things meant to touch (rugs, pillows, lamps on tables, built-ins) */
const pieces=[];
export const piece=(name,p,x,y,z,ry=0,touch=false)=>{const g=G(p,x,y,z,ry);if(!touch)pieces.push({name,g});return g};

/* ---------- fewer, bigger meshes so phones draw it quickly ---------- */
function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),gone=[];
 const go=o=>{if(o.userData.layer)return;if(o.isMesh){let g=o.geometry;g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.morphAttributes={};by.has(o.material)?by.get(o.material).push(g):by.set(o.material,[g]);gone.push(o)}o.children.forEach(go)};
 root.children.slice().forEach(go);gone.forEach(o=>{o.removeFromParent();o.geometry.dispose()});for(const[mt,gs]of by){root.add(new THREE.Mesh(mergeGeometries(gs),mt));gs.forEach(g=>g.dispose())}}
function check(projects){S.updateMatrixWorld(true);const box=g=>new THREE.Box3().setFromObject(g),inn=(g,l)=>{for(let o=g;o;o=o.parent)if(l.includes(o))return true},now=projects.flatMap(p=>p.now||[]),next=projects.flatMap(p=>p.next||[]);
 const hit=(a,b)=>['x','y','z'].every(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])>.12),walls=[];S.traverse(o=>{if(o.userData.wall)walls.push({b:box(o),g:o})});
 const l=pieces.map(q=>({...q,b:box(q.g),now:inn(q.g,now),next:inn(q.g,next)})),clash=(a,b)=>!(a.now&&b.next||a.next&&b.now);
 l.forEach((a,i)=>{for(const b of l.slice(i+1))if(clash(a,b)&&hit(a.b,b.b))console.warn(`Overlap: ${a.name} and ${b.name}`);if(walls.some(w=>clash(a,{now:inn(w.g,now),next:inn(w.g,next)})&&hit(a.b,w.b)))console.warn(`Overlap: ${a.name} and a wall`)})}

/* ---------- the tour ----------
 stops:    [{id,title,note,color,text,cam:[x,y,z],look:[x,y,z],sky,planCam,planLook,out,night}] in scroll order. The first is the title screen.
           out (0-1) = how far to pull back on tall phone screens: 1 outdoors, .3 indoors. night (0-1) = dusk.
 via:      [{at:2.5,cam,look}] extra camera points between stops, to steer around things
 layers:   [{g:group,away:[[from,to],...]}] lifts a roof or a floor out of the way while the tour is between those stop numbers (fractions welcome)
 projects: [{room:'stop id',name,label,text,now:[groups],next:[groups],swatches:[{name,color}|{name,map}],paint:material,pick(swatch){}}]
 onDraw:   ({u,plan,night}) => {}   for doors that swing and the like. Mark moving groups with g.userData.layer=true so they aren't merged */
export function start({stops,via=[],layers=[],projects=[],onDraw}){
 const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 check(projects);
 const special=[...layers.map(l=>l.g),...projects.flatMap(p=>[...(p.now||[]),...(p.next||[])])];special.forEach(g=>g.userData.layer=true);
 const roots=[];S.traverse(o=>{if(o.userData.layer)roots.push(o)});roots.forEach(bake);bake(S);
 S.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=o.material!==base.glass}});layers.forEach(l=>l.y=l.g.position.y);
 const size3=new THREE.Vector3(),mid=new THREE.Vector3(),bb=new THREE.Box3().setFromObject(S);bb.getSize(size3);bb.getCenter(mid);
 const reach=Math.min(90,Math.max(size3.x,size3.z)*.62+6),hemi=new THREE.HemisphereLight('#fff6ec','#dcc6b4',1.85),sun=new THREE.DirectionalLight('#fff0d8',2.5);
 S.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<700?2048:4096);sun.target.position.set(mid.x,0,mid.z);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sun.shadow.radius=5;
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:5,far:260});

 // sections and dots
 const main=document.querySelector('main'),nav=document.querySelector('nav');
 main.innerHTML=stops.map((s,i)=>i?`<section id="${s.id}"><div><article class="chip" style="--p:${s.color}"><i></i><b>${s.note||''}</b><h2>${s.title}</h2><p>${s.text}</p></article></div></section>`:`<section id="${s.id}"><div><header><h1>${s.title}</h1><p>${s.text}</p></header></div></section>`).join('');
 nav.innerHTML=stops.map(s=>`<a href="#${s.id}" aria-label="${s.title.replace(/<[^>]*>/g,'')}" style="--p:${s.color}"></a>`).join('');
 const secs=[...main.children],dots=[...nav.children],hold=()=>(secs[0].offsetHeight-innerHeight)/2,visit=i=>scrollTo({top:secs[i].offsetTop+hold(),behavior:calm?'auto':'smooth'});
 nav.addEventListener('click',e=>{const i=dots.indexOf(e.target.closest('a'));if(i>=0){e.preventDefault();visit(i)}});

 // a smooth camera path that never overshoots its points
 const keys=pl=>[...stops.map((s,i)=>[i,...(pl&&s.planCam||s.cam),...(pl&&s.planLook||s.look),s.out??(i===0||i===stops.length-1?1:.3),s.night||0]),...via.map(k=>[k.at,...k.cam,...k.look,k.out??.4,k.night||0])].sort((a,b)=>a[0]-b[0]);
 const path=K=>{const T=K[0].map((_,c)=>{const n=K.length,d=[],t=[];for(let i=0;i<n-1;i++)d.push((K[i+1][c]-K[i][c])/(K[i+1][0]-K[i][0]));for(let i=0;i<n;i++)t.push(i===0||i===n-1?0:d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]));return t});
  return u=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],t=clamp((u-a[0])/h,0,1),t2=t*t,t3=t2*t;return a.map((v,c)=>(2*t3-3*t2+1)*v+(t3-2*t2+t)*h*T[c][i]+(3*t2-2*t3)*b[c]+(t3-t2)*h*T[c][i+1])}};
 const atNow=path(keys(0)),atPlan=path(keys(1));let plan=0,planned=false;
 const at=u=>{const a=atNow(u);if(!plan)return a;const b=atPlan(u),e=ss(0,1,plan);return a.map((v,i)=>v+(b[i]-v)*e)};
 const SKY=stops.map(s=>new THREE.Color(s.sky||'#f3c6ae'));
 function goal(){const c=clamp((scrollY-hold())/secs[0].offsetHeight,0,stops.length-1);if(calm)return Math.round(c);const i=Math.min(stops.length-2,Math.floor(c)),f=c-i;return i+f*.12+ss(.12,.88,f)*.88}

 let W0=0,H0=0,port=0,dirty=true,cur=null,last=0,stop=-1;const col=new THREE.Color(),v=new THREE.Vector3();
 function size(){const w=innerWidth,h=cv.clientHeight;if(w===W0&&Math.abs(h-H0)<2)return;W0=w;H0=h;R.setPixelRatio(Math.min(devicePixelRatio,w<700?1.75:2));R.setSize(w,h,false);cam.aspect=w/h;port=1-ss(.55,1.25,cam.aspect);cam.fov=40+port*20;cam.setViewOffset(w,h,port<.5&&w>700?-w*.13:0,port>.4?h*.09:0,w,h);dirty=true}
 // the visitor's own turn, move and zoom on top of the tour camera
 const T={a:0,p:0,z:1,x:0,y:0},V={...T},REST={...T},off=new THREE.Vector3();let phi0=1,th=0,dist=10,far0=10,free=false;
 function look(){off.copy(cam.position).sub(v);const r=far0=off.length();phi0=Math.acos(off.y/r);th=Math.atan2(off.x,off.z)+V.a;dist=r*V.z;const ph=clamp(phi0+V.p,Math.min(phi0,.12),Math.max(phi0,1.5));v.x+=V.x;v.z+=V.y;cam.position.set(v.x+Math.sin(th)*Math.sin(ph)*dist,Math.max(1.2,v.y+Math.cos(ph)*dist),v.z+Math.cos(th)*Math.sin(ph)*dist)}
 const turn=(dx,dy)=>{T.a-=dx*.006;T.p=clamp(T.p-dy*.005,.12-phi0,1.5-phi0)},zoom=f=>{T.z=clamp(T.z*f,.3,Math.max(1.5,150/far0))};
 const move=(dx,dy)=>{const s=2*Math.tan(cam.fov*Math.PI/360)*dist/H0;T.x=clamp(T.x-(dx*Math.cos(th)+dy*Math.sin(th))*s,-40,40);T.y=clamp(T.y+(dx*Math.sin(th)-dy*Math.cos(th))*s,-40,40)};
 function draw(u){const k=at(u),n=k[8],back=1+port*.42*k[7];v.set(k[4],k[5],k[6]);cam.position.set(k[1],k[2],k[3]).sub(v).multiplyScalar(back).add(v);look();cam.lookAt(v);
  for(const l of layers){let up=0;for(const[a,b]of l.away)up=Math.max(up,Math.min(ss(a-.3,a,u),1-ss(b,b+.3,u)));l.g.position.y=l.y+up*36;l.g.visible=up<.995}
  const i=Math.min(SKY.length-2,Math.floor(u));S.background.copy(SKY[i]).lerp(SKY[i+1],ss(0,1,u-i));
  sun.position.set(mid.x+42-70*n,62-26*n,mid.z+44-70*n);sun.intensity=2.5-1.5*n;sun.color.set('#fff0d8').lerp(col.set('#ff9d78'),n);hemi.intensity=1.85-.35*n;hemi.color.set('#fff6ec').lerp(col.set('#b4b4f2'),n);hemi.groundColor.set('#dcc6b4').lerp(col.set('#6f6488'),n);
  base.glass.emissiveIntensity=n*1.15;base.glass.opacity=.5+.45*n;base.lamp.emissiveIntensity=.35+n;onDraw?.({u,plan,night:n});R.render(S,cam);
  const s=Math.round(u);if(s!==stop){dots[stop]?.removeAttribute('aria-current');dots[stop=s].setAttribute('aria-current','true');document.body.classList.toggle('hero',!s);mark()}}
 function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;size();const g=goal();if(cur===null||calm)cur=cur===g?cur:(dirty=true,g);const d=g-cur;if(Math.abs(d)>.0004){cur+=d*(1-Math.exp(-dt*5.5));dirty=true}
  if(plan!==+planned){plan=calm?+planned:planned?Math.min(1,plan+dt/1.3):Math.max(0,plan-dt/1.3);dirty=true}
  if(!free&&Math.abs(d)>.03)Object.assign(T,REST);let f=0;for(const k in T)f=Math.max(f,Math.abs(T[k]-V[k]));if(f>.0005){const e=calm?1:1-Math.exp(-dt*(free||held.size?16:6));for(const k in T)V[k]+=(T[k]-V[k])*e;dirty=true}
  if(dirty){dirty=false;draw(cur)}requestAnimationFrame(tick)}

 // Now / Planned, one button and one row of swatches per project
 const $=id=>document.getElementById(id),kit=$('kit'),list=$('projects'),sw=$('swatches');kit.hidden=!projects.length;
 projects.forEach((p,n)=>{p.stop=stops.findIndex(s=>s.id===p.room);if(p.stop<0)throw Error(`Project "${p.name}" points to a room that isn't a stop: ${p.room}`);const c=secs[p.stop].querySelector('.chip');p.b=c.querySelector('b');p.p=c.querySelector('p');p.said=[p.b.textContent,p.p.textContent];(p.next||[]).forEach(g=>g.visible=false);
  p.btn=document.createElement('button');p.btn.type='button';p.btn.textContent=p.name;p.btn.addEventListener('click',()=>visit(p.stop));list.append(p.btn);
  if(p.swatches){p.row=document.createElement('form');p.row.className='sw';p.row.autocomplete='off';p.row.setAttribute('aria-label',`Colors for the ${p.label||p.name}`);p.row.hidden=true;
   p.row.innerHTML=p.swatches.map((s,i)=>`<label title="${s.name}"><input type="radio" name="sw${n}" value="${i}" aria-label="${s.name}"${i?'':' checked'}><i style="background:${s.map?`url(${s.map.image.toDataURL('image/jpeg',.8)}) center/28px`:s.color}"></i></label>`).join('');
   const use=s=>{if(p.pick)p.pick(s);else{p.paint.color.set(s.color||'#fff');if(!!p.paint.map!==!!s.map)p.paint.needsUpdate=true;p.paint.map=s.map||null}dirty=true};p.row.addEventListener('change',e=>use(p.swatches[+e.target.value]));sw.append(p.row);use(p.swatches[0])}});
 function mark(){for(const p of projects){const here=p.stop===stop;p.btn.toggleAttribute('data-here',here);if(p.row)p.row.hidden=!planned||!here}}
 kit.addEventListener('change',()=>{planned=kit.elements.k.value==='plan';list.hidden=!planned;for(const p of projects){for(const g of p.next||[])g.visible=planned;for(const g of p.now||[])g.visible=!planned;[p.b.textContent,p.p.textContent]=planned?['Planned: '+(p.label||p.name),p.text]:p.said}mark();if(calm)plan=+planned;dirty=true;if(planned&&!projects.some(p=>p.stop===stop))visit(projects[0].stop)});

 // drag, pinch, wheel and keys
 const held=new Map(),lookBtn=$('look'),hint=$('hint'),zoomer=$('zoom');
 cv.addEventListener('pointerdown',e=>{if(e.button&&!free)return;held.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}cv.classList.add('held')});
 cv.addEventListener('pointermove',e=>{const o=held.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1],touch=e.pointerType==='touch';
  if(held.size===2&&free){const q=[...held].find(h=>h[0]!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(e.clientX-q[0],e.clientY-q[1]);if(b>10)zoom(a/b);move(dx/2,dy/2)}else if(free&&(e.buttons&2||e.shiftKey))move(dx,dy);else if(held.size===1)turn(dx,touch&&!free?0:dy);o[0]=e.clientX;o[1]=e.clientY});
 for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{held.delete(e.pointerId);if(!held.size)cv.classList.remove('held')});
 cv.addEventListener('wheel',e=>{if(!free)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0018))},{passive:false});cv.addEventListener('contextmenu',e=>{if(free)e.preventDefault()});
 hint.textContent=matchMedia('(pointer:coarse)').matches?'Drag to turn. Pinch to zoom. Two fingers to move.':'Drag to turn. Scroll to zoom. Right-drag to move.';
 function setFree(on){free=on;document.body.classList.toggle('free',on);lookBtn.textContent=on?'Done':'Look around';hint.hidden=!on;zoomer.hidden=!on;held.clear();if(on)zoom(1.3);else Object.assign(T,REST)}
 zoomer.addEventListener('click',e=>{const b=e.target.closest('button');if(b)zoom(+b.value)});lookBtn.addEventListener('click',()=>setFree(!free));
 addEventListener('keydown',e=>{if(!free)return;if(e.key==='Escape')return setFree(false);const a={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(a&&!e.target.closest('#tools')){e.preventDefault();(e.shiftKey?move:turn)(...a)}else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18)});

 // used by scripts/render.mjs
 window.dollhouse={visit,at:u=>{size();cur=u;draw(u)},shot:(u,k)=>{draw(u);cam.clearViewOffset();cam.position.set(k[0],k[1],k[2]);cam.lookAt(k[3],k[4],k[5]);R.render(S,cam);const d=cv.toDataURL('image/jpeg',.9);W0=0;return d}};
 size();draw(cur=goal());msg.remove();requestAnimationFrame(tick)}
