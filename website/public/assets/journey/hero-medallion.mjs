// Project-owned Three r170 medallion. Authored inputs only; no internal clock.
import * as THREE from '/vendor/three/three.module.js';

export function createMedallion(canvas) {
  if (!(canvas instanceof HTMLCanvasElement)) throw new TypeError('canvas_required');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true,
    premultipliedAlpha:true, preserveDrawingBuffer:true, powerPreference:'low-power' });
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31,1,.1,20);
  camera.position.set(0,0,3.92);
  const solid = new THREE.Group(); scene.add(solid);
  const geometries=[], materials=[], textures=[];
  const geo=g=>(geometries.push(g),g), mat=m=>(materials.push(m),m);
  let disposed=false,lost=false;
  const lose=e=>{e.preventDefault();lost=true;};
  const restore=()=>{lost=false;};
  canvas.addEventListener('webglcontextlost',lose);
  canvas.addEventListener('webglcontextrestored',restore);

  // A fixed studio reflection rig, not a photograph or black backing plane.
  const panels=[];
  for(let face=0;face<6;face++){
    const c=document.createElement('canvas');c.width=c.height=128;
    const ctx=c.getContext('2d');
    const bg=ctx.createLinearGradient(0,0,128,128);
    bg.addColorStop(0,'#d8e5ef');bg.addColorStop(.48,'#647786');bg.addColorStop(1,'#e4e9ed');
    ctx.fillStyle=bg;ctx.fillRect(0,0,128,128);
    ctx.fillStyle=face%2?'#fff6df':'#f5fbff';
    ctx.fillRect(14+face*3,8,face%2?32:46,110);
    ctx.fillStyle='#ffffff';ctx.fillRect(78,12+face*5,36,12);
    panels.push(c);
  }
  const cube=new THREE.CubeTexture(panels);cube.colorSpace=THREE.SRGBColorSpace;cube.needsUpdate=true;textures.push(cube);
  const pmrem=new THREE.PMREMGenerator(renderer);
  const env=pmrem.fromCubemap(cube);scene.environment=env.texture;pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xf3f8ff,0x303040,2.2));
  for(const [x,y,z,color,power] of [[-3,4,5,0xfff4d0,8],[4,1,3,0xdceeff,6],[0,-4,2,0xffffff,3]]){
    const light=new THREE.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
  }

  // Lenticular solid, directly informed by the clear interior of the reference.
  // Faceted bevels are diamond-like; the surrounding gold jewellery rim is omitted.
  const profile=[[0,-.20],[.55,-.19],[.86,-.14],[.98,-.055],[1,0],[.98,.055],[.86,.14],[.55,.19],[0,.20]];
  const lensGeometry=geo(new THREE.LatheGeometry(profile.map(([r,d])=>new THREE.Vector2(r,d)),64));
  lensGeometry.rotateX(Math.PI/2);
  // Render the actual scene behind the front surface to a linear render target.
  // Refraction samples this scene (gold, glyphs and optional matched DOM backdrop),
  // rather than pretending that alpha transparency is refraction.
  const target=new THREE.WebGLRenderTarget(320,320,{depthBuffer:true});
  target.texture.colorSpace=THREE.LinearSRGBColorSpace;
  const crop=new THREE.Vector4(0,0,1,1);
  let backdropImage=null,backdropSource=null,backdropTexture=null;
  const backdropMaterial=mat(new THREE.ShaderMaterial({
    uniforms:{image:{value:null},crop:{value:crop}},depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`uniform sampler2D image; uniform vec4 crop; varying vec2 vUv;
      void main(){vec2 q=mix(crop.xy,crop.zw,vec2(vUv.x,1.-vUv.y));
        gl_FragColor=texture2D(image,vec2(q.x,1.-q.y));}`
  }));
  const backdrop=new THREE.Mesh(geo(new THREE.PlaneGeometry(2,2)),backdropMaterial);
  backdrop.frustumCulled=false;backdrop.renderOrder=-1000;backdrop.visible=false;scene.add(backdrop);
  const uniforms={source:{value:target.texture},resolution:{value:new THREE.Vector2(320,320)},
    environment:{value:cube},hasBackdrop:{value:0},eta:{value:1/2.42}};
  const crystal=mat(new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:true,
    vertexShader:`varying vec3 vPosition; varying vec3 vNormal;
      void main(){vec4 view=modelViewMatrix*vec4(position,1.);vPosition=view.xyz;
        vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*view;}`,
    fragmentShader:`uniform sampler2D source;uniform samplerCube environment;
      uniform vec2 resolution;uniform float hasBackdrop;uniform float eta;
      varying vec3 vPosition;varying vec3 vNormal;
      void main(){
        vec3 normal=normalize(vNormal);vec3 incident=normalize(vPosition);
        float facing=max(.001,abs(dot(-incident,normal)));
        vec3 direction=refract(incident,normal,eta);
        vec2 uv=gl_FragCoord.xy/resolution;
        // Finite optical path through the lenticular solid. RGB paths differ
        // slightly to expose dispersion only at refracting edges, not a rainbow ring.
        vec2 shift=(direction.xy-incident.xy)*(.13+.035*(1.-facing));
        vec4 central=texture2D(source,clamp(uv+shift,vec2(.001),vec2(.999)));
        vec3 transmitted=vec3(
          texture2D(source,clamp(uv+shift*.985,vec2(.001),vec2(.999))).r,
          central.g,
          texture2D(source,clamp(uv+shift*1.015,vec2(.001),vec2(.999))).b);
        vec3 reflected=textureCube(environment,reflect(incident,normal)).rgb;
        float fresnel=.018+.46*pow(1.-facing,5.);
        vec3 cutNormal=normalize(cross(dFdx(vPosition),dFdy(vPosition)));
        float glint=pow(max(0.,dot(reflect(incident,cutNormal),normalize(vec3(-.5,.8,1.)))),50.);
        vec3 color=mix(transmitted,reflected*.55,fresnel)+glint*.35;
        float alpha=hasBackdrop>.5?1.:max(central.a,fresnel*.6);
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  const lens=new THREE.Mesh(lensGeometry,crystal);lens.renderOrder=5;solid.add(lens);
  const cuts=geo(new THREE.EdgesGeometry(lensGeometry,26));
  const cutMaterial=mat(new THREE.LineBasicMaterial({color:0xe6f5ff,transparent:true,opacity:.055,depthWrite:false}));
  const cutMesh=new THREE.LineSegments(cuts,cutMaterial);cutMesh.renderOrder=6;solid.add(cutMesh);

  // Four concave arms, matching the existing project star; a real bevelled solid.
  const starShape=new THREE.Shape();
  starShape.moveTo(0,.63);
  starShape.bezierCurveTo(.035,.19,.19,.035,.63,0);
  starShape.bezierCurveTo(.19,-.035,.035,-.19,0,-.63);
  starShape.bezierCurveTo(-.035,-.19,-.19,-.035,-.63,0);
  starShape.bezierCurveTo(-.19,.035,-.035,.19,0,.63);
  const starGeometry=geo(new THREE.ExtrudeGeometry(starShape,{depth:.045,bevelEnabled:true,bevelThickness:.022,bevelSize:.018,bevelSegments:3,curveSegments:24,steps:1}));
  starGeometry.translate(0,0,-.0225);
  const positions=starGeometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const crown=Math.max(0,1-(x*x+y*y)/(.63*.63));
    positions.setZ(i,z+Math.sign(z)*.075*crown);
  }
  starGeometry.computeVertexNormals();
  const gold=mat(new THREE.MeshPhysicalMaterial({color:0xe9a927,metalness:1,roughness:.22,
    clearcoat:.25,clearcoatRoughness:.13,envMapIntensity:1.0}));
  // Weld the untextured crown positions before normals are computed. Extrude's
  // nonindexed cap triangles would otherwise leave a polygon-logo highlight.
  const crownPositions=[],crownIndices=[],crownLookup=new Map();
  for(let i=0;i<positions.count;i++){
    const xyz=[positions.getX(i),positions.getY(i),positions.getZ(i)];
    const key=xyz.map(n=>Math.round(n*1e6)).join(',');
    let index=crownLookup.get(key);
    if(index===undefined){index=crownPositions.length/3;crownLookup.set(key,index);crownPositions.push(...xyz);}
    crownIndices.push(index);
  }
  const polishedStar=geo(new THREE.BufferGeometry());
  polishedStar.setAttribute('position',new THREE.Float32BufferAttribute(crownPositions,3));
  polishedStar.setIndex(crownIndices);polishedStar.computeVertexNormals();
  const star=new THREE.Mesh(polishedStar,gold);solid.add(star);

  // Seeded, sparse glyphs physically distributed on BOTH sides of the star.
  const atlas=document.createElement('canvas');atlas.width=512;atlas.height=128;
  const context=atlas.getContext('2d');
  const alphabet='01234567ｱｲｳｴｵｶｷｸ';
  context.clearRect(0,0,512,128);context.font='bold 38px monospace';context.textAlign='center';context.textBaseline='middle';
  const glyphMeshes=[];let seed=260146;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let n=0;n<alphabet.length;n++){
    context.fillStyle='#85ffb5';context.fillText(alphabet[n],(n%8)*64+32,Math.floor(n/8)*64+32);
  }
  const atlasTexture=new THREE.CanvasTexture(atlas);atlasTexture.colorSpace=THREE.SRGBColorSpace;textures.push(atlasTexture);
  for(let i=0;i<30;i++){
    const back=i<15;const theta=random()*Math.PI*2,r=.22+Math.sqrt(random())*.59;
    const x=Math.cos(theta)*r,y=Math.sin(theta)*r,z=(back?-1:1)*(.082+random()*.06);
    const index=Math.floor(random()*alphabet.length);
    const glyphGeometry=geo(new THREE.PlaneGeometry(.082,.118));
    const uv=glyphGeometry.attributes.uv;
    for(let j=0;j<uv.count;j++){uv.setXY(j,(index%8+uv.getX(j))/8,(1-Math.floor(index/8)+uv.getY(j))/2);}
    const glyphMaterial=mat(new THREE.MeshBasicMaterial({map:atlasTexture,transparent:true,opacity:back?.48:.77,
      depthWrite:false,depthTest:true,side:THREE.DoubleSide,toneMapped:false}));
    const glyph=new THREE.Mesh(glyphGeometry,glyphMaterial);glyph.position.set(x,y,z);
    glyph.userData={x,y,z,phase:random()*Math.PI*2};glyph.renderOrder=back?1:3;solid.add(glyph);glyphMeshes.push(glyph);
  }

  function resize(cssSize,dpr=1){
    if(disposed)return;
    const size=Math.max(1,Math.min(560,Number(cssSize)||160));
    renderer.setPixelRatio(Math.max(1,Math.min(2,Number(dpr)||1,560/size)));
    renderer.setSize(size,size,false);
    const drawing=new THREE.Vector2();renderer.getDrawingBufferSize(drawing);
    target.setSize(drawing.x,drawing.y);uniforms.resolution.value.copy(drawing);
  }
  function render(angleRadians,progress=0){
    if(disposed)throw new Error('medallion_disposed');
    if(lost)throw new Error('medallion_context_lost');
    const angle=Number.isFinite(angleRadians)?angleRadians:0;
    const phase=Math.max(0,Math.min(1,Number(progress)||0));
    solid.rotation.set(0,angle,0);
    for(const glyph of glyphMeshes){
      const p=glyph.userData;glyph.position.set(p.x,p.y+Math.sin(angle+p.phase+phase*4)*.035,p.z);
    }
    // Base pass contains real internal geometry. A supplied background is only
    // rendered into this pass; it is never a rectangle drawn over the page.
    lens.visible=false;cutMesh.visible=false;backdrop.visible=Boolean(backdropTexture);
    renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
    backdrop.visible=false;lens.visible=true;cutMesh.visible=true;star.visible=false;
    glyphMeshes.forEach(g=>g.visible=false);
    renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);
    star.visible=true;glyphMeshes.forEach(g=>g.visible=true);
  }
  function setBackdrop(image,rect={u0:0,v0:0,u1:1,v1:1}){
    if(disposed)throw new Error('medallion_disposed');
    if(!image){if(backdropTexture)backdropTexture.dispose();backdropTexture=null;
      backdropImage=null;backdropSource=null;backdropMaterial.uniforms.image.value=null;uniforms.hasBackdrop.value=0;return false;}
    if(image instanceof HTMLImageElement&&(!image.complete||!image.naturalWidth))return false;
    const source=image instanceof HTMLImageElement?(image.currentSrc||image.src):image;
    if(image!==backdropImage||source!==backdropSource){
      if(backdropTexture)backdropTexture.dispose();
      let textureImage=image;
      if(image instanceof HTMLImageElement&&(image.currentSrc||image.src).startsWith('data:image/svg+xml')){
        // SVG intrinsic size defaults near300px. Rasterize vector detail once per
        // source revision, not per render, before bounded GPU texture upload.
        let ratio=image.naturalHeight/image.naturalWidth;
        try{const xml=decodeURIComponent((image.currentSrc||image.src).split(',').slice(1).join(','));
          const match=xml.match(/viewBox=["']([^"']+)["']/);
          if(match){const box=match[1].trim().split(/[ ,]+/).map(Number);
            if(box.length===4&&box.every(Number.isFinite)&&box[2]>0&&box[3]>0)ratio=box[3]/box[2];}
        }catch{}
        const raster=document.createElement('canvas');raster.width=ratio<=1?2048:Math.max(1,Math.round(2048/ratio));
        raster.height=Math.max(1,Math.round(raster.width*ratio));
        raster.getContext('2d').drawImage(image,0,0,raster.width,raster.height);textureImage=raster;
      }
      backdropTexture=new THREE.Texture(textureImage);backdropTexture.colorSpace=THREE.SRGBColorSpace;
      backdropTexture.minFilter=THREE.LinearFilter;backdropTexture.magFilter=THREE.LinearFilter;
      backdropTexture.generateMipmaps=false;backdropTexture.needsUpdate=true;
      backdropImage=image;backdropSource=source;backdropMaterial.uniforms.image.value=backdropTexture;
    }
    const values=[rect.u0,rect.v0,rect.u1,rect.v1].map(Number);
    if(!values.every(Number.isFinite))throw new TypeError('backdrop_crop_invalid');
    crop.set(...values);uniforms.hasBackdrop.value=1;return true;
  }
  function dispose(){
    if(disposed)return;disposed=true;
    canvas.removeEventListener('webglcontextlost',lose);canvas.removeEventListener('webglcontextrestored',restore);
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());env.dispose();target.dispose();if(backdropTexture)backdropTexture.dispose();
    renderer.dispose();renderer.forceContextLoss();scene.clear();
  }
  resize(160,1);
  return {render,resize,setBackdrop,dispose};
}
