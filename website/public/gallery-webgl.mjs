import * as THREE from './vendor/three/three.module.js';
import {floorRayTarget,teleportRigPosition,bindXRController} from './gallery-locomotion.mjs';

// A deliberately still, on-demand room: the artwork is never cropped or repainted.
export function createRoom(host, items, {en, onOpen, onExit, initialIndex=0}) {
 const chinese = document.documentElement.lang === 'zh-Hans';
 const t=(no,english,zh)=>chinese && zh ? zh : en ? english : no;
 const credit = item => (item.artistName || 'Innsatt 260146').replace(/^Innsatt /, t('Innsatt ','Inmate ','服刑人员 '));
 const wrap=document.createElement('section');wrap.className='gw-room';wrap.setAttribute('aria-label',t('Tredimensjonalt kunstrom','Three-dimensional art room','三维画廊'));
 wrap.innerHTML=`<div class="gw-top"><h2>${t('Galleri i 3D','3D gallery','三维画廊')}</h2><button type="button" class="gw-exit">${t('Forlat rommet','Exit room','退出展厅')}</button></div><div class="gw-scene" tabindex="0" role="region" aria-label="${t('Kunstrom. Venstre/høyre velger verk. Home/End velger første/siste. Enter åpner bildet; Escape går ut.','Art room. Left/right select artwork. Home/End select first/last. Enter opens it; Escape exits.','按左右方向键切换作品，按 Home 或 End 跳到第一件或最后一件作品。按 Enter 查看大图，按 Escape 退出。')}" aria-describedby="gw-status"></div><div class="gw-controls"><button type="button" class="gw-prev" aria-label="${t('Forrige kunstverk','Previous artwork','上一件作品')}">←</button><div id="gw-status" role="status" aria-live="polite"></div><button type="button" class="gw-next" aria-label="${t('Neste kunstverk','Next artwork','下一件作品')}">→</button><button type="button" class="gw-open">${t('Se hele bildet ↗','Open full artwork ↗','查看完整作品 ↗')}</button></div><details><summary>${t('Slik styrer du visningen','Controls','操作说明')}</summary><p class="gw-help">${t('Velg verk med venstre/høyre pil eller sveip. Home/End velger første/siste verk; Enter åpner bildet, og Escape går ut. I VR kan du se deg rundt og peke på et verk med kontrolleren. Valgfri teleportering i VR: slå den på før du går inn, pek på et gyldig gulvpunkt og trykk for ett hopp.','Choose artwork with left/right arrows or a swipe. Home/End select the first/last work; Enter opens it, and Escape exits. In VR, look around and point at a work with the controller. Optional VR teleportation: enable it before entering, point at a valid floor position and press for one jump.','按左右方向键或滑动屏幕切换作品。按 Home 或 End 跳到第一件或最后一件作品。按 Enter 查看大图，按 Escape 退出。在虚拟现实中，用控制器指向作品。启用移动功能后，指向地面上的可用位置，按下按钮即可移动。')}</p></details>`;
 const sceneEl=wrap.querySelector('.gw-scene'),status=wrap.querySelector('#gw-status'),prev=wrap.querySelector('.gw-prev'),next=wrap.querySelector('.gw-next');
 let renderer;
 try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});} catch {throw new Error('WebGL unavailable')}
 renderer.localClippingEnabled=true;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;sceneEl.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xddd6c8);
 const camera=new THREE.PerspectiveCamera(55,1,.1,100);camera.position.set(0,1.85,8.6);camera.lookAt(0,3.15,0);
 const rig=new THREE.Group();scene.add(rig);rig.add(camera);
 const mat=(color)=>new THREE.MeshBasicMaterial({color}),teleportSurfaces=[];
 const roomHalfWidth=10,framePitch=7.10,speakerWidth=3.20,speakerHeight=3.75;
 function plane(w,h,color,x,y,z,rotation=0){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat(color));mesh.position.set(x,y,z);mesh.rotation.y=rotation;scene.add(mesh);teleportSurfaces.push(mesh);return mesh}
 // Classical cream-and-gold architectural room, informed by the approved film.
 // The film remains the reference; geometry is a navigable interpretation, not its footage.
 plane(roomHalfWidth*2,9,0xf4efe4,0,4.5,-2);const floor=plane(roomHalfWidth*2,14,0xe4ddd0,0,0,5);floor.rotation.x=-Math.PI/2;floor.userData.teleportFloor=true;
 plane(14,9,0xeee7d9,-roomHalfWidth,4.5,5,Math.PI/2);plane(14,9,0xeee7d9,roomHalfWidth,4.5,5,-Math.PI/2);
 const gold=new THREE.MeshStandardMaterial({color:0xc49a48,metalness:.72,roughness:.27});
 const stone=new THREE.MeshStandardMaterial({color:0xf8f4e9,roughness:.7});
 function box(w,h,d,x,y,z,material=stone){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);scene.add(mesh);return mesh}
 function line(points,color=0xc6b99f){const geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));scene.add(new THREE.Line(geometry,new THREE.LineBasicMaterial({color})))}
 // Marble joints stay still; the film-inspired sculpture below is also static.
 for(let x=-roomHalfWidth;x<=roomHalfWidth;x+=2.5)line([[x,.006,-2],[x,.006,12]]);
 for(let z=-2;z<=12;z+=2)line([[-roomHalfWidth,.007,z],[roomHalfWidth,.007,z]]);
 for(const y of [.18,.34,6.6,8.4]){box(roomHalfWidth*2-.2,.07,.1,0,y,-1.91,gold);for(const x of [-roomHalfWidth+.08,roomHalfWidth-.08])box(.1,.07,13.8,x,y,5,gold)}
 for(const x of [-9.4,9.4]){box(.26,8.2,.25,x,4.1,-1.78);box(.58,.2,.45,x,.12,-1.7);box(.58,.2,.45,x,8.1,-1.7);box(.035,7.5,.035,x,4.1,-1.62,gold)}
 // Tall arched transom above the pictures, echoing the film's rear gold arch.
 function arch(cx,y,z,r){const curve=new THREE.EllipseCurve(cx,y,r,r,0,Math.PI,false,0);const path=new THREE.CatmullRomCurve3(curve.getPoints(48).map(p=>new THREE.Vector3(p.x,p.y,z)));scene.add(new THREE.Mesh(new THREE.TubeGeometry(path,48,.045,8,false),gold));for(const x of [cx-r,cx+r])box(.09,1.1,.08,x,y-.55,z,gold)}
 arch(0,6.25,-1.85,1.65);box(3.2,1.15,.025,0,6.18,-1.92,new THREE.MeshBasicMaterial({color:0xfdfaf1}));
 // Skylight and slim mullions bring the high, daylit ceiling into the room.
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(13,12),new THREE.MeshBasicMaterial({color:0xf4f8fa,side:THREE.DoubleSide}));sky.rotation.x=Math.PI/2;sky.position.set(0,8.8,4.8);scene.add(sky);
 for(let x=-6.5;x<=6.5;x+=1.3)box(.045,.045,12,x,8.75,4.8);
 for(let z=-1.2;z<=10.8;z+=1.2)box(13,.045,.045,0,8.75,z);
 // Recessed speaker panels occupy gaps between frames, never artwork surfaces.
 const grille=new THREE.MeshStandardMaterial({color:0x68645b,roughness:.95});
 // Shared pitch keeps speakers between the same frames in flat and XR views.
 for(const x of [-framePitch/2,framePitch/2]){
  // Four rails leave an actual opening; a solid box would hide the inset grille.
  for(const y of [2.48-speakerHeight/2+.03,2.48+speakerHeight/2-.03])box(speakerWidth,.06,.06,x,y,-1.96,gold);
  for(const edge of [-1,1])box(.06,speakerHeight-.12,.06,x+edge*(speakerWidth/2-.03),2.48,-1.96,gold);
  box(speakerWidth-.15,speakerHeight-.15,.01,x,2.48,-1.95,grille);
  for(let y=2.48-speakerHeight/2+.12;y<2.48+speakerHeight/2-.12;y+=.11)box(speakerWidth-.2,.012,.008,x,y,-1.94,stone);
 }
 // The approved new film includes small gold question marks on plain white plinths.
 // Keep this still interpretation inside the existing reserved floor exclusion at (2.25,.9).
 const sculpture=new THREE.Group();sculpture.name='gallery-question';sculpture.position.set(2.25,0,.9);scene.add(sculpture);
 const plinth=new THREE.Mesh(new THREE.BoxGeometry(.72,1.15,.72),stone);plinth.position.y=.575;sculpture.add(plinth);
 const plinthCap=new THREE.Mesh(new THREE.BoxGeometry(.76,.045,.76),stone);plinthCap.position.y=1.1725;sculpture.add(plinthCap);
 const questionPath=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-.22,1.68,0),new THREE.Vector3(-.16,1.83,0),new THREE.Vector3(.03,1.87,0),
  new THREE.Vector3(.21,1.78,0),new THREE.Vector3(.22,1.62,0),new THREE.Vector3(.12,1.51,0),
  new THREE.Vector3(0,1.43,0),new THREE.Vector3(0,1.35,0)
 ]);
 const question=new THREE.Mesh(new THREE.TubeGeometry(questionPath,48,.037,10,false),gold);sculpture.add(question);
 const questionDot=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),gold);questionDot.position.set(0,1.255,0);sculpture.add(questionDot);
 // Raycast one invisible box instead of the sculpture's curved triangles. The full
 // footprint fits within validFloorPoint's existing radius1.25 exclusion; it also
 // stops a controller ray from teleporting through the sculpture to floor behind it.
 const sculptureProxy=new THREE.Mesh(new THREE.BoxGeometry(.86,1.98,.86),new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));
 sculptureProxy.name='gallery-question-collision';sculptureProxy.position.set(2.25,.99,.9);sculptureProxy.userData.sculptureObstacle=true;scene.add(sculptureProxy);teleportSurfaces.push(sculptureProxy);
 scene.add(new THREE.HemisphereLight(0xfffaf0,0xb4a48a,2.5));const keyLight=new THREE.DirectionalLight(0xfff7e3,2.6);keyLight.position.set(-2,8,5);scene.add(keyLight);
 const group=new THREE.Group();scene.add(group);let index=Math.max(0,Math.min(items.length-1,initialIndex)),active=true,token=0,down=null;const loader=new THREE.TextureLoader(),ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 function disposeObject(object){object.traverse(obj=>{obj.geometry?.dispose();for(const material of (Array.isArray(obj.material)?obj.material:[obj.material]))if(material){for(const value of Object.values(material))if(value?.isTexture)value.dispose();material.dispose()}})}
 function render(){if(session&&teleportToggle.checked)updateTeleportTargets();else hideTeleportTargets();if(active&&(renderer.xr.isPresenting||!document.hidden)&&!renderer.getContext().isContextLost())renderer.render(scene,camera)}
 function resize(){if(!active)return;const rect=sceneEl.getBoundingClientRect();if(!rect.width||!rect.height)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();render()}
 function clear(){group.traverse(obj=>{obj.geometry?.dispose();if(obj.material){obj.material.map?.dispose();obj.material.dispose()}});group.clear()}
 // A physical plaque sits beneath each frame, leaving the artwork itself unobscured.
 function caption(entry,parent){const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=320;const ctx=canvas.getContext('2d');ctx.fillStyle='#f7f3e9';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#342d28';ctx.lineWidth=10;ctx.strokeRect(5,5,canvas.width-10,canvas.height-10);ctx.fillStyle='#211d19';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 112px sans-serif';ctx.fillText(en?entry.en:entry.no,768,112,1440);ctx.font='72px sans-serif';ctx.fillText(credit(entry),768,232,1440);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();const plaque=new THREE.Mesh(new THREE.PlaneGeometry(3.65,.65),new THREE.MeshBasicMaterial({map:texture}));plaque.position.set(0,.345,.22);parent.add(plaque)}
 function draw(){const current=++token;clear();const item=items[index];status.textContent=`${index+1} / ${items.length} — ${en?item.en:item.no} · ${t('KI-assistert','AI-assisted','人工智能辅助')} · ${credit(item)}`;prev.disabled=index===0;next.disabled=index===items.length-1;
  const spatial=renderer.xr.isPresenting&&items.length<=6;
  const positions=[[-framePitch,-2,0],[0,-2,0],[framePitch,-2,0],[-roomHalfWidth,0,Math.PI/2],[-roomHalfWidth,5,Math.PI/2],[roomHalfWidth,2,-Math.PI/2]];
  const visible=spatial?items.map((_,i)=>i):[-1,0,1].map(offset=>index+offset).filter(i=>items[i]);
  for(const itemIndex of visible){const entry=items[itemIndex];const [x,z,angle]=spatial?positions[itemIndex]:[(itemIndex-index)*framePitch,-2,0];const display=new THREE.Group();display.position.set(x,0,z);display.rotation.y=angle;group.add(display);const frame=new THREE.Mesh(new THREE.PlaneGeometry(3.65,4.05),mat(spatial&&itemIndex===index?0xe5c56d:0xb58a3c));frame.position.set(0,2.48,.12);display.add(frame);const mount=new THREE.Mesh(new THREE.PlaneGeometry(3.45,3.85),mat(0xfaf6ed));mount.position.set(0,2.48,.15);display.add(mount);caption(entry,display);
   loader.load(entry.src,texture=>{if(!active||current!==token){texture.dispose();return}texture.colorSpace=THREE.SRGBColorSpace;const ratio=texture.image.width/texture.image.height;let w=3.22,h=3.62;if(w/h>ratio)w=h*ratio;else h=w/ratio;const artwork=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));artwork.position.set(0,2.48,.18);artwork.userData.index=itemIndex;display.add(artwork);render()},undefined,()=>{});
  }render()}
 function step(delta){index=Math.max(0,Math.min(items.length-1,index+delta));draw()}
 function open(){onOpen(items[index]);}
 // WebXR is offered only after the browser confirms immersive VR support.
 let session=null, starting=false;
 const vrButton=document.createElement('button');vrButton.type='button';vrButton.className='gw-vr';vrButton.textContent=t('Gå inn i VR','Enter VR','进入虚拟现实');
 const vrMessage=document.createElement('p');vrMessage.className='gw-vr-message';vrMessage.setAttribute('role','status');
 const vrHelp=t('VR krever en støttet nettleser og tilkoblet VR-utstyr. Du kan også bruke rommet her uten VR.','VR requires a supported browser and connected VR equipment. You can also use the room here without VR.','请使用支持虚拟现实的浏览器并连接设备。你也可以直接浏览三维画廊。');
 wrap.append(vrMessage);
 const controllerRay=new THREE.Raycaster(),direction=new THREE.Vector3(),origin=new THREE.Vector3(),rotation=new THREE.Matrix4(),viewer=new THREE.Vector3();
 const teleportLabel=document.createElement('label');teleportLabel.className='gw-teleport-label';
 const teleportToggle=document.createElement('input');teleportToggle.type='checkbox';teleportToggle.className='gw-teleport-toggle';
 teleportLabel.append(teleportToggle,document.createTextNode(t('Valgfri teleportering i VR','Optional VR teleportation','在虚拟现实中移动')));
 const controllers=[];
 function hideTeleportTargets(){for(const entry of controllers)entry.target.visible=false;}
 function controllerHit(controller){
  rotation.identity().extractRotation(controller.matrixWorld);origin.setFromMatrixPosition(controller.matrixWorld);direction.set(0,0,-1).applyMatrix4(rotation);controllerRay.set(origin,direction);
  // Bounded room/collision geometry avoids raycasting the detailed sculpture every XR frame.
  // The nearest surface must be the floor: do not jump through a frame or sculpture proxy.
  const hit=controllerRay.intersectObjects(teleportSurfaces.concat(group.children),true).find(x=>x.object.isMesh);
  if(!hit?.object.userData.teleportFloor)return {hit,target:null};
  return {hit,target:floorRayTarget(origin,direction)};
 }
 function updateTeleportTargets(){
  scene.updateMatrixWorld(true);
  for(const entry of controllers){const target=entry.connected?controllerHit(entry.controller).target:null;entry.target.visible=Boolean(target);if(target)entry.target.position.set(target.x,.015,target.z);}
 }
 [0,1].forEach(i=>{
  const controller=renderer.xr.getController(i),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-12)]),new THREE.LineBasicMaterial({color:0xffffff}));controller.add(line);
  const target=new THREE.Mesh(new THREE.RingGeometry(.13,.2,32),new THREE.MeshBasicMaterial({color:0x287d51,side:THREE.DoubleSide}));target.rotation.x=-Math.PI/2;target.visible=false;scene.add(target);
  const entry={controller,target,connected:false};controllers.push(entry);
  entry.connectedHandler=()=>{entry.connected=true};entry.disconnectedHandler=()=>{entry.connected=false;target.visible=false};
  entry.selectHandler=()=>{
   if(!active||!session||!entry.connected)return;
   scene.updateMatrixWorld(true);const {hit,target}=controllerHit(controller);
   if(hit&&Number.isInteger(hit.object.userData.index)){if(hit.object.userData.index!==index){index=hit.object.userData.index;draw()}return;}
   if(!target||!teleportToggle.checked)return;
   renderer.xr.getCamera().getWorldPosition(viewer);
   const destination=teleportRigPosition({enabled:teleportToggle.checked,rig:rig.position,viewer,target});
   if(destination){rig.position.set(destination.x,destination.y,destination.z);hideTeleportTargets();}
  };
  entry.detach=bindXRController(controller,{onSelect:entry.selectHandler,onConnected:entry.connectedHandler,onDisconnected:entry.disconnectedHandler});rig.add(controller);
 });
 teleportToggle.addEventListener('change',()=>{hideTeleportTargets();render()});
 function restoreXR(){session=null;hideTeleportTargets();teleportToggle.checked=false;renderer.setAnimationLoop(null);rig.position.set(0,0,0);camera.position.set(0,1.85,8.6);camera.lookAt(0,3.15,0);vrButton.disabled=false;vrButton.textContent=t('Gå inn i VR','Enter VR','进入虚拟现实');vrMessage.textContent=vrHelp;queueMicrotask(()=>{if(active&&!session){draw();resize()}})}
 async function enterXR(){if(!active||starting||session)return;starting=true;vrButton.disabled=true;let requested;
  try{requested=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});if(!active){await requested.end();return}session=requested;requested.addEventListener('end',restoreXR,{once:true});renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');const gl=renderer.getContext();if(gl.makeXRCompatible)await gl.makeXRCompatible();if(!active||session!==requested){await requested.end();return}rig.position.set(0,0,6.5);camera.position.set(0,0,0);camera.rotation.set(0,0,0);await renderer.xr.setSession(requested);if(!active||session!==requested){await requested.end();return}draw();renderer.setAnimationLoop(render);vrButton.disabled=false;vrButton.textContent=t('Avslutt VR','Exit VR','退出虚拟现实');vrMessage.textContent=t('Pek og trykk for å velge et verk. Hvis teleportering er slått på: pek på gulvet til en grønn ring vises, og trykk for å hoppe dit. Avslutt VR for å åpne bildet.','Point and press to select a work. If teleportation is enabled: point at the floor until a green ring appears, then press to jump there. Exit VR to open the image.','指向作品并按下按钮即可选择。启用移动功能后，指向地面，看到绿色圆环时按下按钮即可移动。');}
  catch{if(requested){try{await requested.end()}catch{}}if(session===requested)restoreXR();if(active){vrButton.disabled=false;vrMessage.textContent=t('VR med gulvreferanse kunne ikke startes. Du kan fortsatt bruke kunstrommet her.','VR with a floor reference could not start. You can still use the art room here.','无法启动虚拟现实。你仍可浏览三维画廊。')}}finally{starting=false}
 }
 vrButton.addEventListener('click',()=>{if(session){vrButton.disabled=true;session.end().catch(()=>{if(active)vrButton.disabled=false})}else enterXR()});
 if(window.isSecureContext&&navigator.xr?.isSessionSupported){navigator.xr.isSessionSupported('immersive-vr').then(supported=>{if(active&&supported){wrap.querySelector('.gw-controls').append(teleportLabel,vrButton);vrMessage.textContent=t('Velg «Gå inn i VR» når du er klar. VR starter bare når du trykker.','Choose “Enter VR” when you are ready. VR starts only when you press the button.','准备好后，点击“进入虚拟现实”。')}}).catch(()=>{});}
 function end(){if(!active)return;active=false;token++;hideTeleportTargets();for(const entry of controllers)entry.detach();observer.disconnect();document.removeEventListener('visibilitychange',visibility);renderer.setAnimationLoop(null);if(session){session.removeEventListener('end',restoreXR);session.end().catch(()=>{});session=null}clear();disposeObject(scene);renderer.dispose();wrap.remove();onExit(items[index])}
 const visibility=()=>{if(!document.hidden)resize()};document.addEventListener('visibilitychange',visibility);
 const observer=new ResizeObserver(resize);observer.observe(sceneEl);
 wrap.querySelector('.gw-exit').addEventListener('click',end);prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));wrap.querySelector('.gw-open').addEventListener('click',open);
 sceneEl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();index=e.key==='Home'?0:items.length-1;draw()}else if(e.key==='Enter'){e.preventDefault();open()}else if(e.key==='Escape'){e.preventDefault();end()}});
 sceneEl.addEventListener('pointercancel',()=>{down=null});sceneEl.addEventListener('lostpointercapture',()=>{down=null});sceneEl.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});sceneEl.addEventListener('pointerup',e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){step(dx<0?1:-1);return}if(Math.abs(dx)>10||Math.abs(dy)>10)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(group.children).find(x=>Number.isInteger(x.object.userData.index));if(hit){if(hit.object.userData.index===index)open();else{index=hit.object.userData.index;draw()}}});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();end()});host.before(wrap);draw();resize();sceneEl.focus({preventScroll:true});return {destroy:end};
}
