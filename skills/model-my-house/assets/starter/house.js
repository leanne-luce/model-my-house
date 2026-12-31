/* SAMPLE HOUSE. An invented two-story cottage that shows how everything fits together. Replace all of it with the real house. */
import {THREE,S,M,lines,planks,tiles,outside,base,G,B,C,cyl,ball,prism,floor,wall,door,shaker,plant,picture,piece,start} from './engine.js';

/* 1. Sizes, in feet. Front is +z. */
const W=10,D=8,Y1=1.5,H=8,Y2=Y1+H+.6;                 // half width, half depth, first floor height, wall height, second floor height

/* 2. Materials, named for what they are */
const m={siding:outside(M('#fff',{map:lines('#dfe3dc','#b9c0b6',3)})),roof:M('#5d5f63'),grass:M('#8ba566'),path:M('#b9b2a4'),leaf:M('#6d8a55'),bark:M('#6e4d38'),
 oakFloor:M('#fff',{map:planks(['#c98f55','#bd8349','#d39a61'])}),tile:M('#fff',{map:tiles('#e9e4d8','#b9b09f',2)}),plaster:M('#eee7d8'),blue:M('#c2d5da'),wood:M('#6b4429'),cream:M('#ece2cf'),
 sofa:M('#5f7f96'),rug:M('#c98a5a'),white:M('#f6f4ee'),counter:M('#8b8783'),steel:M('#c3c7c8',{roughness:.5}),art:M('#b9583a'),linen:M('#ddd0b8'),cabinet:M('#5c7466'),frontDoor:M('#b9583a')};

/* 3. Groups. One per floor, one for the roof, and a Now / Next pair for every project */
const site=G(),F1=G(S,0,Y1,0),F2=G(S,0,Y2,0),roof=G(S,0,Y2+H,0),kitNow=G(F1),kitNext=G(F1);

/* 4. Yard */
floor(site,m.grass,-24,-20,24,24,0,1);B(site,m.path,0,.01,15.6,4,.06,14);B(site,m.siding,0,0,0,2*W+.4,Y1-.3,2*D+.4);
C(site,m.path,0,0,D+1.2,5,.75,2.2,.05);C(site,m.path,0,.75,D+.8,5,.72,1.4,.05);
for(const[x,z]of[[-17,8],[17,-4]]){cyl(site,m.bark,x,0,z,.35,.5,4,10);ball(site,m.leaf,x,7,z,3.4);ball(site,m.leaf,x+1.6,5.6,z+1,2.2)}
for(const x of[-8,-5.5,5.5,8])ball(site,m.leaf,x,1,D+1.6,1.1,.85);

/* 5. Walls. Openings: [start, end, bottom, top, 'w' window | 'd' doorway | 'o' opening], measured along the wall */
floor(F1,m.oakFloor,-W,-D,2,D);floor(F1,m.tile,2,-D,W,D);
wall(F1,-W,D,W,D,H,m.siding,m.plaster,[[3,6.5,2.4,6.9,'w'],[8.5,11.5,0,6.9,'d'],[14,17,2.4,6.9,'w']]);
door(F1,m.frontDoor,-1.35,D,2.7);
wall(F1,-W,-D,W,-D,H,m.plaster,m.siding,[[4,7.5,2.4,6.9,'w'],[14.5,17.5,3.6,6.9,'w']]);
wall(F1,-W,-D,-W,D,H,m.siding,m.plaster,[[6,10,2.4,6.9,'w']]);
wall(F1,W,-D,W,D,H,m.plaster,m.siding,[[9,12,2.4,6.9,'w']]);
wall(F1,2,-D,2,D,H,m.plaster,m.plaster,[[8,12,0,6.9,'d']]);
floor(F2,m.oakFloor,-W,-D,W,D);
wall(F2,-W,D,W,D,H,m.siding,m.blue,[[3,6,2.4,6.9,'w'],[14,17,2.4,6.9,'w']]);wall(F2,-W,-D,W,-D,H,m.blue,m.siding,[[8.5,11.5,2.4,6.9,'w']]);
wall(F2,-W,-D,-W,D,H,m.siding,m.blue);wall(F2,W,-D,W,D,H,m.blue,m.siding);
{const g=new THREE.Shape([[-W-1.2,0],[W+1.2,0],[0,8.5]].map(p=>new THREE.Vector2(...p))),o=new THREE.Mesh(new THREE.ExtrudeGeometry(g,{depth:2*D+2,bevelEnabled:false}),m.roof);o.position.set(0,.12,-D-1);roof.add(o);B(roof,m.art,5.5,2,-3,1.6,7,1.6)}

/* 6. Furniture. piece() names it, so the page can warn about overlaps */
{const g=piece('sofa',F1,-6,0,-5.9);C(g,m.sofa,0,.5,0,6.6,1,2.8,.25);C(g,m.sofa,0,1.2,-1.1,6.6,1.6,.7,.3);for(const s of[-1,1]){C(g,m.sofa,s*3.1,.5,0,.7,1.7,2.9,.25);C(g,m.linen,s*1.9,1.5,-.4,1.3,1.1,.5,.2)}}
{const g=piece('rug',F1,-5.2,0,-1.4,0,true);C(g,m.rug,0,.01,0,8,.07,5.6,.03)}
{const g=piece('coffee table',F1,-6,0,-2);cyl(g,m.wood,0,1.2,0,1.5,1.5,.16,28);cyl(g,m.wood,0,.05,0,.3,.7,1.2)}
{const g=piece('bookcase',F1,-9,0,5.6,Math.PI/2);C(g,m.white,0,0,0,3,6.4,1.1,.04);for(let i=0;i<4;i++){B(g,m.wood,0,.5+i*1.45,.5,2.6,1.2,.14);for(let k=0;k<8;k++)B(g,[m.art,m.sofa,m.cream,m.cabinet][(k+i)%4],-1.05+k*.27,.5+i*1.45,.62,.2,.95-(k%3)*.1,.12)}}
{const g=piece('plant',F1,-3.1,0,6.5);plant(g,m.cream,m.leaf,0,0,0,1.6)}
picture(F1,m.wood,m.white,m.art,-1.2,4,-D+.33,1.6,2.1);
/* the kitchen, twice: as it is, and as planned */
function kitchen(p,mt,island){const g=piece(island?'planned cabinets':'cabinets',p,5.6,0,-6.55);for(let i=0;i<3;i++)shaker(g,mt,-2.4+i*1.75,.35,.95,1.7,2.4);B(g,mt,-.65,.3,0,5.3,2.55,1.9);B(g,m.counter,-.65,2.85,.1,5.3,.16,2.2);
 C(piece(island?'planned fridge':'fridge',p,8.65,0,-6.5),m.steel,0,0,0,1.9,6,2.1,.1);
 if(island){const i=piece('island',p,6.4,0,-1.2);C(i,mt,0,0,0,4.6,2.85,2.2,.05);C(i,m.wood,0,2.85,.25,5.2,.16,2.9,.04);for(const x of[-1.3,1.3]){const s=piece('stool',p,6.4+x,0,1.6);cyl(s,m.wood,0,2,0,.6,.6,.14);cyl(s,m.steel,0,0,0,.08,.5,2)}}
 else{const t=piece('table',p,6.2,0,2);cyl(t,m.wood,0,2.35,0,1.8,1.8,.15,28);cyl(t,m.wood,0,0,0,.2,.9,2.35);for(const s of[-1,1]){const c=piece('chair',p,6.2,0,2+s*2.6);C(c,m.cream,0,1.4,0,1.4,.2,1.4,.06);C(c,m.cream,0,1.5,s*.65,1.4,1.5,.15,.06);for(const x of[-.55,.55])for(const z of[-.55,.55])cyl(c,m.wood,x,0,z,.06,.05,1.4,8)}}}
kitchen(kitNow,m.white,false);kitchen(kitNext,m.cabinet,true);
/* bedroom */
{const g=piece('bed',F2,0,0,-4.3);C(g,m.wood,0,.5,0,5.4,.7,6.7,.1);C(g,m.white,0,1.1,0,5.2,.8,6.5,.25);C(g,m.sofa,0,1.45,1.1,5.4,.6,4.3,.25);C(g,m.wood,0,.5,-3.25,5.6,3.4,.25,.08);for(const s of[-1,1])C(g,m.linen,s*1.25,1.8,-2.3,2.1,.55,1.3,.25)}
for(const s of[-1,1]){const g=piece('nightstand',F2,s*4,0,-6.7);C(g,m.wood,0,0,0,1.5,2,1.4,.05);cyl(g,base.brass,0,2,0,.08,.3,.8);cyl(g,base.lamp,0,2.8,0,.35,.55,.7)}

/* 7. The tour */
start({
 stops:[
  {id:'top',title:'A little <br>sample house',text:'Scroll to go inside.',color:'#f3c6ae',sky:'#f3c6ae',cam:[30,24,56],look:[2,8,0]},
  {id:'living',title:'The living room',note:'Warm plaster',text:'A blue sofa, a round table and a wall of books.',color:'#eee7d8',sky:'#efd9a8',cam:[-3,21,15],look:[-5.4,3.4,-1.6]},
  {id:'kitchen',title:'The kitchen',note:'White cabinets',text:'A small table by the window.',color:'#f6f4ee',sky:'#dcd6c4',cam:[8,21,15],look:[5.4,3.4,-1.6]},
  {id:'bedroom',title:'The bedroom',note:'Pale blue',text:'The whole upstairs, under the roof.',color:'#c2d5da',sky:'#e6c7a4',cam:[3,33,18],look:[0,12.4,-1.4]},
  {id:'yard',title:'The yard',note:'Dusk',text:'Lights on, from the back.',color:'#6d8a55',sky:'#35305a',night:1,cam:[-28,22,-46],look:[0,7,0]}],
 layers:[{g:roof,away:[[.55,3.3]]},{g:F2,away:[[.65,2.35]]}],
 projects:[{room:'kitchen',name:'Kitchen',label:'green kitchen with an island',text:'New cabinet color, and an island with two stools in place of the table.',now:[kitNow],next:[kitNext],paint:m.cabinet,
  swatches:[{name:'Deep sage',color:'#5c7466'},{name:'Navy',color:'#2f4d68'},{name:'Clay',color:'#a9654a'}]}]});
