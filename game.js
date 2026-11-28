import * as THREE from 'three';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.setSize(innerWidth,innerHeight);

const scene=new THREE.Scene();scene.background=new THREE.Color(0x87a9c7);scene.fog=new THREE.Fog(0x87a9c7,55,150);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,300);

const hemi=new THREE.HemisphereLight(0xcfe8ff,0x6a7553,2);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff3d1,2.2);sun.position.set(-30,50,-20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;scene.add(sun);

function mat(color,rough=.85){return new THREE.MeshStandardMaterial({color,roughness:rough})}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,240),mat(0x718b55));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

// Roads and crossings
const roadH=new THREE.Mesh(new THREE.PlaneGeometry(240,18),mat(0x30343a));roadH.rotation.x=-Math.PI/2;roadH.position.set(0,0.012,0);roadH.receiveShadow=true;scene.add(roadH);
const roadV=new THREE.Mesh(new THREE.PlaneGeometry(18,240),mat(0x30343a));roadV.rotation.x=-Math.PI/2;roadV.position.set(0,0.015,0);roadV.receiveShadow=true;scene.add(roadV);
for(let i=-110;i<=110;i+=8){const d=new THREE.Mesh(new THREE.PlaneGeometry(.15,3),mat(0xe8dfbd));d.rotation.x=-Math.PI/2;d.rotation.z=Math.PI/2;d.position.set(i,.035,0);scene.add(d);const d2=d.clone();d2.rotation.z=0;d2.position.set(0,.035,i);scene.add(d2)}

function building(x,z,w,d,h,color){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));b.position.set(x,h/2,z);b.castShadow=b.receiveShadow=true;scene.add(b);const windowMat=new THREE.MeshStandardMaterial({color:0xadd0de,emissive:0x1b3040,emissiveIntensity:.15,roughness:.3});for(let y=3;y<h;y+=3.2){for(let px=-w/2+1.5;px<w/2;px+=2.8){const win=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.25),windowMat);win.position.set(x+px,y,z+d/2+.01);scene.add(win)}}}
const blocks=[[-29,-29,14,12,18,0xb99e87],[29,-29,16,12,24,0xd8c4a7],[-29,29,13,13,15,0xc6b6a4],[29,29,16,14,21,0xa7aeb2],[-55,-40,12,18,12,0xb8a58e],[55,-48,15,16,17,0x9ea7aa],[55,44,14,15,22,0xc3aa8c],[-55,48,18,13,14,0xaaa0a2]];
blocks.forEach(a=>building(...a));

// Trees
const trunkMat=mat(0x6b4b32),leafMat=mat(0x3f743e);
for(let i=-70;i<=70;i+=14){if(Math.abs(i)<20)continue;[-14,14].forEach(z=>{const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,3,7),trunkMat);trunk.position.set(i,1.5,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(2.2,5,8),leafMat);crown.position.set(i,5,z);crown.castShadow=true;scene.add(crown)})}

// Simple gas station landmark
const pumpMat=mat(0xf1f1e8),brandMat=mat(0xd84a38);
[-48,48].forEach(x=>{const post=new THREE.Mesh(new THREE.BoxGeometry(1.4,3,.9),pumpMat);post.position.set(x,1.5,-15);post.castShadow=true;scene.add(post);const screen=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.03),brandMat);screen.position.set(x,2.15,-14.54);scene.add(screen)});

// Person: a small low-poly 3D character
const player=new THREE.Group();scene.add(player);player.position.set(0,0,14);
const skin=mat(0xb98a63),jacket=mat(0x26384f),pants=mat(0x1d2530),shoe=mat(0x111111);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.52,1.15,4,8),jacket);torso.position.y=1.55;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8),skin);head.position.y=2.75;head.castShadow=true;player.add(head);
const leftArm=new THREE.Group(),rightArm=new THREE.Group();for(const [g,x] of [[leftArm,-.72],[rightArm,.72]]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.85,3,6),jacket);arm.position.y=1.55;arm.castShadow=true;g.add(arm);g.position.set(x,0,0);player.add(g)}
const leftLeg=new THREE.Group(),rightLeg=new THREE.Group();for(const [g,x] of [[leftLeg,-.28],[rightLeg,.28]]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.19,1.05,3,6),pants);leg.position.y=.75;leg.castShadow=true;g.add(leg);const foot=new THREE.Mesh(new THREE.BoxGeometry(.36,.22,.62),shoe);foot.position.set(0,.08,.12);g.add(foot);g.position.x=x;player.add(g)}

const move={x:0,y:0,running:false};let yaw=0,firstPerson=false,walkTime=0;
function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1400)}

// Touch joystick
const joystick=document.querySelector('#joystick'),stick=document.querySelector('#stick');let joyId=null;
function joyReset(){move.x=move.y=0;stick.style.transform='translate(0,0)'}
joystick.addEventListener('pointerdown',e=>{joyId=e.pointerId;joystick.setPointerCapture(e.pointerId);e.prevent());joystick.addEventListener('pointermove',e=>{if(e.pointerId!==joyId)return;const r=joystick.getBoundingRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),max=r.width*.34;if(m>max){dx=dx/m*max;dy=dy/m*max}move.x=dx/max;move.y=-dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`});
joystick.addEventListener('pointerup',e=>{if(e.pointerId===joyId){joyId=null;joyReset()}});joystick.addEventListener('pointercancel',joyReset);

const runBtn=document.querySelector('#runBtn');runBtn.addEventListener('pointerdown',e=>{move.running=true;e.currentTarget.setPointerCapture(e.pointerId)});runBtn.addEventListener('pointerup',()=>move.running=false);runBtn.addEventListener('pointercancel',()=>move.running=false);

document.querySelector('#cameraBtn').addEventListener('click',()=>{firstPerson=!firstPerson;toast(firstPerson?'Вид от первого лица':'Вид от третьего лица')});

// Keyboard fallback
const keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);

function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
const staminaEl=document.querySelector('#stamina');
let stamina=100;
function update(dt){let mx=move.x,my=move.y; if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;if(keys.KeyW||keys.ArrowUp)my+=1;if(keys.KeyS||keys.ArrowDown)my-=1;
  const len=Math.hypot(mx,my);if(len>1){mx/=len;my/=len}
  let running=move.running&&stamina>0&&len>.1;if(running)stamina=Math.max(0,stamina-dt*18);else stamina=Math.min(100,stamina-dt*12);staminaEl.style.width=stamina+'%';
  if(len>.05){const speed=(running?8.5:4.3)*dt;const forward=new THREE.Vector3(mx,0,my).normalize();const angle=Math.atan2(forward.x,forward.z)+yaw;const dx=Math.sin(angle)*speed,dz=Math.cos(angle)*speed;player.position.x=clamp(player.position.x+dx,-112,112);player.position.z=clamp(player.position.z+dz,-112,112);player.rotation.y=angle;walkTime+=dt*(running?12:7);leftLeg.rotation.x=Math.sin(walkTime)*.55;rightLeg.rotation.x=-Math.sin(walkTime)*.55;leftArm.rotation.x=-Math.sin(walkTime)*.45;rightArm.rotation.x=Math.sin(walkTime)*.45}else{leftLeg.rotation.x*=.85;rightLeg.rotation.x*=.85;leftArm.rotation.x*=.85;rightArm.rotation.x*=.85}
}

function updateCamera(dt){const target=new THREE.Vector3(player.position.x,player.position.y+(firstPerson?2.35:1.7),player.position.z);if(firstPerson){camera.position.lerp(target,.14);camera.lookAt(target.clone().add(new THREE.Vector3(Math.sin(yaw),-.05,Math.cos(yaw))))}else{const desired=new THREE.Vector3(player.position.x-Math.sin(yaw)*7,player.position.y+5.2,player.position.z-Math.cos(yaw)*7);camera.position.lerp(desired,.11);camera.lookAt(target)}}

// Camera orbit by touch on right side
let orbitId=null,lastX=0;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.clientX>innerWidth*.45){orbitId=e.pointerId;lastX=e.clientX}});canvas.addEventListener('pointermove',e=>{if(e.pointerId===orbitId){yaw+=(e.clientX-lastX)*.008;lastX=e.clientX}});canvas.addEventListener('pointerup',e=>{if(e.pointerId===orbitId)orbitId=null});

// minimap
const minimap=document.querySelector('#minimap'),ctx=minimap.getContext('2d');
function drawMap(){ctx.clearRect(0,0,150,150);ctx.fillStyle='#78956e';ctx.fillRect(0,0,150,150);ctx.fillStyle='#353941';ctx.fillRect(0,66,150,18);ctx.fillRect(66,0,18,150);ctx.strokeStyle='#e8dfbd';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(75,0);ctx.lineTo(75,150);ctx.moveTo(0,75);ctx.lineTo(150,75);ctx.stroke();ctx.setLineDash([]);const px=75+player.position.x/240*150,pz=75+player.position.z/240*150;ctx.fillStyle='#ffb62e';ctx.beginPath();ctx.arc(clamp(px,8,142),clamp(pz,8,142),4,0,Math.PI*2);ctx.fill()}

addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});

let last=performance.now();function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);updateCamera(dt);drawMap();renderer.render(scene,camera);requestAnimationFrame(loop)}

const start=document.querySelector('#startBtn');start.addEventListener('click',()=>{document.querySelector('#startScreen').classList.add('hidden');requestAnimationFrame(loop);toast('Добро пожаловать в Черкесск')});
yaw=Math.PI;
