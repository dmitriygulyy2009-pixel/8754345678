const $=i=>document.getElementById(i),V=THREE.Vector3,rnd=a=>(Math.random()-.5)*a;
const S=Object.assign({sens:6,vol:7,fov:75,inv:[],cases:1,t:0,skin:-1,knife:-1},JSON.parse(localStorage.s||'{}')),save=()=>localStorage.s=JSON.stringify(S);
// name,color,rarity
const ITEMS=[['Песок',0xc2a878,0],['Олива',0x6b7c3a,0],['Графит',0x444a50,0],['Ржавчина',0x8b4a2b,0],['Океан',0x1f6fb2,1],['Лес',0x1e8f5a,1],['Кармин',0xb2263c,1],['Неон',0x19f0d0,2],['Аметист',0x8a3ffc,2],['Рассвет',0xffb000,3],['Бабочка «Жар»',0xff4d2e,4],['Керамбит «Лёд»',0x6fe8ff,4],['Штык «Изумруд»',0x18e07a,4],['Танто «Закат»',0xff8a1f,4],['Кинжал «Космос»',0xb14dff,4]];
const RAR=['обычный','редкий','эпический','легендарный','нож'];
let AC;function snd(f,d,v,tone){AC=AC||new AudioContext();const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(tone?Math.sin(6.283*f*i/AC.sampleRate):rnd(2))*(1-i/n)**3;const s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;l.frequency.value=tone?20000:f;g.gain.value=v*S.vol/10;s.connect(l).connect(g).connect(AC.destination);s.start()}
const shot=v=>{snd(3200,.22,v);snd(900,.4,v*.5);snd(75,.16,v,1)};
// menu
function ui(){$('case').textContent=`Открыть кейс (${S.cases}), новый через ${Math.ceil((300-S.t)/60)} мин`}
setInterval(()=>{if(document.hidden)return;if(++S.t>=300){S.t=0;S.cases++}save();ui()},1000);ui();
$('case').onclick=()=>{if(!S.cases)return;S.cases--;const r=Math.random()*100,q=r<60?0:r<82?1:r<93?2:r<98?3:4,p=ITEMS.map((x,i)=>i).filter(i=>ITEMS[i][2]==q),i=p[Math.random()*p.length|0];S.inv.push(i);let n=0;const roll=setInterval(()=>{snd(900,.04,.3,1);$('msg').textContent=ITEMS[Math.random()*15|0][0];if(++n>20){clearInterval(roll);$('msg').textContent=`Выпало: ${ITEMS[i][0]} (${RAR[q]})`}},90);save();ui()};
$('invb').onclick=()=>{$('list').innerHTML=[...new Set(S.inv)].map(i=>`<button data-i=${i} style="background:#${ITEMS[i][1].toString(16).padStart(6,'0')}">${ITEMS[i][0]}${S.skin==i||S.knife==i?' ✓':''}</button>`).join('')||'Пока пусто — открой кейс'};
$('list').onclick=e=>{const i=+e.target.dataset.i;if(e.target.dataset.i){S[i>9?'knife':'skin']=i;save();$('invb').onclick()}};
$('setb').onclick=()=>$('set').hidden=!$('set').hidden;
['sens','vol','fov'].forEach(k=>{$(k).value=S[k];$(k).oninput=e=>{S[k]=+e.target.value;save();if(k=='fov'){cam.fov=S.fov;cam.updateProjectionMatrix()}}});
// world
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(R.domElement);
const cam=new THREE.PerspectiveCamera(S.fov,1,.05,200);cam.rotation.order='YXZ';
(onresize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()})();
const MAPS=[[0x6da8e8,0xc9a06a,0xd9b384,[[0,0,6,6,4],[-10,8,3,3,1.4],[10,-8,3,3,1.4],[-8,-6,8,1,3],[8,6,8,1,3]]],
[0x8a9bb0,0x55606a,0x8b4b3e,[[-7,0,3,10,3],[7,0,3,10,3],[0,9,8,3,3],[0,-9,8,3,3],[0,0,2,2,1.4]]],
[0xbcd6ee,0xe8eef5,0x7f96b0,[[0,0,14,1.5,3],[-9,9,4,4,3],[9,-9,4,4,3],[-10,-8,2,6,2],[10,8,2,6,2]]]];
let scene,M,walls,bots,fx,G,me,gun,knife,conn,peer,mi=0;
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o));
function add(p,geo,c,x,y,z,o){const m=new THREE.Mesh(geo,mat(c,o));m.position.set(x,y,z);p.add(m);return m}
const box=(p,w,h,d,c,x,y,z,o)=>add(p,new THREE.BoxGeometry(w,h,d),c,x,y,z,o);
const cyl=(p,r,h,c,x,y,z)=>add(p,new THREE.CylinderGeometry(r,r*.85,h,10),c,x,y,z);
function soldier(t){const g=new THREE.Group(),c=t?0x8a4a2e:0x2e4a6b;
 g.legs=[-.17,.17].map(x=>{cyl(g,.13,.8,0x33312c,x,.45,0);return box(g,.24,.14,.38,0x111111,x,.07,-.05)});
 cyl(g,.32,.75,c,0,1.2,0);box(g,.56,.46,.46,0x23251f,0,1.24,0);box(g,.4,.45,.2,0x3a3d30,0,1.22,.3);
 add(g,new THREE.SphereGeometry(.2,12,10),0xd9a57b,0,1.76,0);add(g,new THREE.SphereGeometry(.24,12,8,0,6.3,0,1.6),0x30352a,0,1.79,0);
 [-.4,.4].forEach(x=>cyl(g,.1,.65,c,x,1.28,-.12).rotation.x=.8);box(g,.09,.13,.95,0x151515,.22,1.15,-.55);scene.add(g);return g}
function weapons(){const sk=ITEMS[S.skin],c=sk?sk[1]:0x2b2b2e,o={metalness:sk&&sk[2]>2?.7:.3,roughness:.35};
 gun=new THREE.Group();box(gun,.09,.11,.5,c,0,0,0,o);box(gun,.05,.05,.4,0x222222,0,.02,-.43);box(gun,.08,.09,.2,0x7a4a25,0,-.01,-.3);box(gun,.07,.22,.1,c,0,-.14,-.08,o).rotation.x=.35;box(gun,.02,.07,.02,0x111111,0,.09,-.58);box(gun,.1,.1,.3,0x1b1b1d,0,-.08,.2);
 knife=new THREE.Group();const k=S.knife<0?-1:S.knife-10,kc=k<0?0xbbbbbb:ITEMS[S.knife][1],b={metalness:.8,roughness:.2,emissive:k<0?0:kc,emissiveIntensity:.25};
 box(knife,.015,.05,k==4?.34:.26,kc,0,0,-.2,b);if(k==1){box(knife,.015,.05,.12,kc,0,-.04,-.33,b).rotation.x=-.7;add(knife,new THREE.TorusGeometry(.035,.009,8,16),kc,0,0,.09,b).rotation.y=1.57}
 knife.h=[-.012,.012].slice(0,k?1:2).map(x=>box(knife,.022,.045,.16,0x222222,x,0,0));knife.k=k;knife.t=1;
 gun.position.set(.22,-.2,-.5);knife.position.set(.22,-.18,-.45);knife.visible=false;cam.add(gun,knife)}
const blocked=(x,z)=>Math.abs(x)>19.6||Math.abs(z)>19.6||M[3].some(b=>Math.abs(x-b[0])<b[2]/2+.4&&Math.abs(z-b[1])<b[3]/2+.4);
function move(p,dx,dz){if(!blocked(p.x+dx,p.z))p.x+=dx;if(!blocked(p.x,p.z+dz))p.z+=dz}
const ray=new THREE.Raycaster();
function sees(a,b){const d=b.clone().sub(a),l=d.length();ray.set(a,d.normalize());ray.far=l;const L=new THREE.Line3(a,b);return !ray.intersectObjects(walls).length&&!fx.some(f=>f.smoke&&L.closestPointToPoint(f.m.position,true,new V).distanceTo(f.m.position)<2.5)}
function spawn(p,team,i){p.x=(i-(team?G.n1:G.n0)/2)*2.2+1;p.z=team?-17:17;p.hp=100;if(p.m){p.m.visible=true;p.m.position.set(p.x,0,p.z)}else{p.yaw=team?Math.PI:0;p.pitch=0;p.y=0;p.vy=0}}
function round(){bots.forEach(b=>spawn(b,b.team,b.i));spawn(me,me.team,0);G.ammo=30}
function start(mode,map){mi=map;M=MAPS[map];scene=new THREE.Scene();scene.background=new THREE.Color(M[0]);scene.fog=new THREE.Fog(M[0],35,80);
 scene.add(new THREE.HemisphereLight(0xffffff,0x665544,.9));const d=new THREE.DirectionalLight(0xfff0d0,.8);d.position.set(10,20,5);scene.add(d,cam);cam.clear();
 box(scene,40,.1,40,M[1],0,-.05,0);walls=M[3].map(b=>box(scene,b[2],b[4],b[3],M[2],b[0],b[4]/2,b[1]));
 [[40,1,0,-20],[40,1,0,20],[1,40,-20,0],[1,40,20,0]].forEach(w=>walls.push(box(scene,w[0],5,w[1],M[2],w[2],2.5,w[3])));
 const net=mode=='net',n=mode=='comp'?5:mode=='train'?0:1;
 G={mode,score:[0,0],n0:n||1,n1:mode=='train'?5:n,cd:0,nades:[2,1,2,1],knife:false,step:0,send:0};fx=[];bots=[];
 me={team:net&&!peer.host?1:0};
 const mk=(team,i)=>bots.push({team,i,m:soldier(team),cd:1,tx:0,tz:0});
 if(net)mk(1-me.team,0);else{for(let i=1;i<G.n0;i++)mk(0,i);for(let i=0;i<G.n1;i++)mk(1,i)}
 weapons();round();$('menu').hidden=true;$('set').hidden=true;$('hud').hidden=false}
function quit(t){G=null;firing=false;mx=my=0;if(peer)peer.destroy();peer=conn=null;$('hud').hidden=true;$('menu').hidden=false;$('set').hidden=true;$('msg').textContent=t||''}
const send=d=>conn&&conn.open&&conn.send(d);
function score(t){G.score[t]++;const max=G.mode=='comp'?13:10;if(G.score[t]>=max)return quit(t==me.team?'Победа!':'Поражение');round()}
function hurt(t,dmg){if(t==me){if(G.mode=='train')return;me.hp-=dmg;navigator.vibrate&&navigator.vibrate(40);if(me.hp<=0){if(G.mode=='net'){send(['d']);score(1-me.team)}else{me.hp=0}}}
 else if(G.mode!='net'&&t.hp>0){t.hp-=dmg;if(t.hp<=0){t.m.visible=false;if(G.mode=='train')setTimeout(()=>G&&spawn(t,1,t.i),1500)}}}
function attack(){if(me.hp<=0||G.cd>0)return;const k=G.knife;if(!k){if(!G.ammo)return reload();G.ammo--;shot(.7);send(['f']);gun.position.z=-.44;me.pitch+=.008}else{knife.t=.6;snd(5000,.12,.4)}
 G.cd=k?.5:.11;ray.setFromCamera({x:k?0:rnd(.025),y:k?0:rnd(.025)},cam);ray.far=k?2:100;
 const h=ray.intersectObjects(walls.concat(bots.filter(b=>b.m.visible).map(b=>b.m)),true)[0];if(!h)return;let o=h.object;while(o.parent!=scene)o=o.parent;const t=bots.find(b=>b.m==o);
 if(t&&t.team!=me.team){const dmg=k?55:h.point.y>1.58?100:28;snd(1800,.08,.5,1);G.mode=='net'?send(['h',dmg]):hurt(t,dmg)}}
function reload(){if(G.cd>0||G.ammo==30)return;G.cd=1.6;snd(1500,.1,.4);setTimeout(()=>{if(G){G.ammo=30;snd(2500,.08,.5)}},1500)}
function nade(type,p,v){const m=add(scene,new THREE.SphereGeometry(.1,8,8),[0x3c5a2a,0x888888,0xeeeeee,0xaa3311][type],...p);fx.push({m,type,v:new V(...v),t:1.6})}
function boom(f){const p=f.m.position,d=Math.hypot(me.x-p.x,me.z-p.z);f.done=1;
 if(f.type==0){shot(1);snd(200,.8,1);if(d<6)hurt(me,(6-d)*18);bots.forEach(b=>{const e=Math.hypot(b.x-p.x,b.z-p.z);if(e<6)hurt(b,(6-e)*22)})}
 if(f.type==2){snd(6000,.3,1);if(sees(cam.position,p.clone().setY(1))){$('flash').style.transition='';$('flash').style.opacity=1;setTimeout(()=>{$('flash').style.transition='opacity 2s';$('flash').style.opacity=0},600)}bots.forEach(b=>{if(Math.hypot(b.x-p.x,b.z-p.z)<10)b.cd=3})}
 if(f.type==1||f.type==3){const s=f.type==1,m=add(scene,s?new THREE.SphereGeometry(2.5,16,12):new THREE.CylinderGeometry(2.2,2.2,.3,20),s?0xaaaaaa:0xff6a00,p.x,s?1.5:.15,p.z,{transparent:true,opacity:s?.96:.75,side:2,emissive:s?0x333333:0xaa3300});snd(s?800:500,1,.6);fx.push({m,t:s?12:6,smoke:s,fire:!s})}}
function act(a){if(a=='set')return $('set').hidden=!$('set').hidden;if(a=='exit')return quit();if(me.hp<=0)return;
 if(a=='jump'&&!me.y)me.vy=4.5;if(a=='reload')reload();if(a=='knife'){G.knife=!G.knife;knife.visible=G.knife;gun.visible=!G.knife;knife.t=G.knife?0:1}if(a=='spin'&&G.knife)knife.t=0;
 if(a[0]=='g'){const t=+a[1];if(!G.nades[t])return;G.nades[t]--;const d=cam.getWorldDirection(new V),p=cam.position.toArray(),v=[d.x*12,d.y*12+3,d.z*12];nade(t,p,v);send(['g',t,p,v])}}
// input
let mx=0,my=0,firing=false;const P={},cl=(v,m=1)=>Math.max(-m,Math.min(m,v));
addEventListener('pointerdown',e=>{if(!G||e.target.closest('#set'))return;const a=e.target.dataset.a;if(a=='fire')firing=true;else if(a)act(a);if(!a||a=='fire')P[e.pointerId]={a:a||(e.clientX<innerWidth*.4?'move':'look'),x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY}});
addEventListener('pointermove',e=>{const p=P[e.pointerId];if(!p||!G)return;if(p.a=='move'){mx=cl((e.clientX-p.sx)/50);my=cl((e.clientY-p.sy)/50)}else{me.yaw-=(e.clientX-p.x)*S.sens*.001;me.pitch=cl(me.pitch-(e.clientY-p.y)*S.sens*.001,1.4)}p.x=e.clientX;p.y=e.clientY});
onpointerup=onpointercancel=e=>{const p=P[e.pointerId];if(!p)return;if(p.a=='move')mx=my=0;if(p.a=='fire')firing=false;delete P[e.pointerId]};
// network: ~15 small packets per second
function link(c){conn=c;c.on('data',d=>{if(d[0]=='m'){start('net',d[1]);return}if(!G)return;const o=bots[0];
 if(d[0]=='s'){o.nx=d[1];o.nz=d[2];o.ny=d[3];o.m.position.y=d[4]}if(d[0]=='f')shot(.3);if(d[0]=='h')hurt(me,d[1]);if(d[0]=='d')score(me.team);if(d[0]=='g')nade(d[1],d[2],d[3])});c.on('close',()=>G&&quit('Друг отключился'))}
function online(host){const code=host?String(1000+Math.random()*9000|0):$('code').value.trim();peer=host?new Peer('sandstrike10-'+code):new Peer();peer.host=host;$('msg').textContent=host?'Код комнаты: '+code+' — ждём друга':'Подключение…';
 peer.on('error',e=>$('msg').textContent='Нет связи: '+e.type+'. Проверь код и интернет');
 if(host)peer.on('connection',c=>{link(c);c.on('open',()=>{const m=+$('map').value;send(['m',m]);start('net',m)})});else peer.on('open',()=>link(peer.connect('sandstrike10-'+code,{serialization:'json'})))}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(peer){peer.destroy();peer=null}const m=b.dataset.m;m=='host'||m=='join'?online(m=='host'):start(m,+$('map').value)});
// loop
const SPIN=[k=>{k.rotation.z=k.t*12.57;k.h[0].rotation.x=Math.sin(k.t*18.85)*2.8},k=>k.rotation.x=k.t*18.85,k=>{k.rotation.y=k.t*6.28;k.rotation.z=k.t*6.28},k=>{k.position.y=-.18+Math.sin(k.t*3.14)*.25;k.rotation.x=-k.t*12.57},k=>{k.rotation.z=k.t*25;k.rotation.y=Math.sin(k.t*3.14)}];
let last=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;if(!G)return;G.cd-=dt;
 const alive=me.hp>0;
 if(alive){const s=Math.sin(me.yaw),c=Math.cos(me.yaw);move(me,(mx*c+my*s)*5*dt,(my*c-mx*s)*5*dt);me.vy-=12*dt;me.y=Math.max(0,me.y+me.vy*dt);if(!me.y)me.vy=0;
  if((mx||my)&&!me.y&&(G.step-=dt)<0){G.step=.36;snd(400,.09,.5)}if(firing)attack();if(!G)return}
 cam.position.set(me.x,1.65+me.y,me.z);cam.rotation.set(me.pitch,me.yaw,0);
 gun.position.z+=(-.5-gun.position.z)*.2;
 if(knife.t<1){knife.t=Math.min(1,knife.t+dt);knife.rotation.set(0,0,0);knife.position.y=-.18;SPIN[knife.k<0?2:knife.k](knife);if(knife.t==1){knife.rotation.set(0,0,0);knife.h[0].rotation.x=0}}
 if(G.mode=='net'){const o=bots[0];if(o.nx!=null){o.x+=(o.nx-o.x)*.25;o.z+=(o.nz-o.z)*.25;o.m.position.x=o.x;o.m.position.z=o.z;o.m.rotation.y=o.ny}
  if((G.send+=dt)>.066){G.send=0;send(['s',+me.x.toFixed(2),+me.z.toFixed(2),+me.yaw.toFixed(2),+me.y.toFixed(1)])}}
 else if(G.mode!='train')for(const b of bots){if(b.hp<=0)continue;const D=+$('diff').value;
  const foes=bots.filter(o=>o.team!=b.team&&o.hp>0);if(b.team!=me.team&&me.hp>0)foes.push(me);const eye=new V(b.x,1.6,b.z);
  const t=foes.find(o=>sees(eye,new V(o.x,1.5,o.z)));b.cd-=dt;
  if(t){b.m.rotation.y=Math.atan2(b.x-t.x,b.z-t.z);if(b.cd<0){b.cd=[1.1,.65,.35][D];shot(.2);if(Math.random()<[.2,.4,.65][D])hurt(t,18);if(!G)return}}
  else{const f=foes[0];if(Math.hypot(b.tx-b.x,b.tz-b.z)<1||Math.random()<.01){b.tx=f&&Math.random()<.5?f.x:rnd(36);b.tz=f&&Math.random()<.5?f.z:rnd(36)}
   const a=Math.atan2(b.x-b.tx,b.z-b.tz),ox=b.x,oz=b.z;move(b,-Math.sin(a)*3*dt,-Math.cos(a)*3*dt);if(Math.hypot(b.x-ox,b.z-oz)<dt){b.tx=rnd(36);b.tz=rnd(36)}b.m.rotation.y=a;b.m.position.set(b.x,0,b.z)}}
 if(G.mode=='duel'||G.mode=='comp')for(const team of[0,1]){if(!bots.some(b=>b.team==team&&b.hp>0)&&!(me.team==team&&me.hp>0)){score(1-team);if(!G)return;break}}
 for(const f of fx){f.t-=dt;if(f.v){f.v.y-=12*dt;const p=f.m.position,x=p.x,z=p.z;p.addScaledVector(f.v,dt);if(blocked(p.x,p.z)&&p.y<3){p.x=x;p.z=z;f.v.x*=-.4;f.v.z*=-.4}if(p.y<.1){p.y=.1;f.v.y*=-.4;f.v.x*=.7;f.v.z*=.7}if(f.t<0)boom(f)}
  else{if(f.fire){const p=f.m.position;if(Math.hypot(me.x-p.x,me.z-p.z)<2.2)hurt(me,25*dt);if(!G)return;bots.forEach(b=>{if(Math.hypot(b.x-p.x,b.z-p.z)<2.2)hurt(b,25*dt)})}if(f.t<0)f.done=1}
  if(f.done)scene.remove(f.m)}
 fx=fx.filter(f=>!f.done);
 $('info').textContent=`♥ ${Math.ceil(me.hp)}  ${G.knife?'Нож':G.ammo+'/30'}  Счёт ${G.score[me.team]}:${G.score[1-me.team]}  Гранаты ${G.nades.join('·')}`;
 R.render(scene,cam)}
requestAnimationFrame(loop);
