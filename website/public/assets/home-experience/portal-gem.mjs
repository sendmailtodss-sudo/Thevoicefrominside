// Brilliant cut with a flat table, two narrow girdle rings and a pointed
// pavilion. Face normals reflect the cool prison and the warm gallery walls.
export function mountGem(button, reduced) {
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const circle = (radius, height, offset = 0) => Array.from({length: 12}, (_,i) => {
    const a = (i + offset) * Math.PI / 6;
    return [radius * Math.cos(a), height, radius * Math.sin(a)];
  });
  const rings = [circle(.56,.52), circle(.83,.35,.5), circle(1,.09), circle(.99,.025), circle(.52,-.48,.5)];
  const faces = [rings[0]];
  for (let layer=0;layer<rings.length-1;layer++) {
    const a=rings[layer], b=rings[layer+1];
    for (let i=0;i<12;i++) {
      const n=(i+1)%12;
      faces.push([a[i], b[i], a[n]], [a[n], b[i], b[n]]);
    }
  }
  rings[4].forEach((p,i)=>faces.push([p,[0,-1.30,0],rings[4][(i+1)%12]]));
  function normal(points) {
    const a=points[1].map((n,i)=>n-points[0][i]);
    const b=points[2].map((n,i)=>n-points[0][i]);
    const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const h=Math.hypot(...c)||1;
    return c.map(v=>v/h);
  }
  let angle=0, count=0, frame=0;
  function paint(time=0) {
    frame=0;
    const box=button.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr=Math.min(2,devicePixelRatio || 1);
    const width=Math.round(box.width*dpr),height=Math.round(box.height*dpr);
    if (canvas.width!==width || canvas.height!==height) {canvas.width=width;canvas.height=height;}
    ctx.clearRect(0,0,width,height);
    let yaw=angle;
    if (count>=7 && !reduced.matches) yaw+=time*.00037;
    const pitch=-.33, cp=Math.cos(pitch),sp=Math.sin(pitch), cy=Math.cos(yaw),sy=Math.sin(yaw);
    const scale=Math.min(width*.43,height*.44);
    const x0=width*.5, y0=height*.43;
    const mesh=faces.map((face,index)=>{
      const pts=face.map(([x,y,z])=>{
        const u=x*cy+z*sy,v=-x*sy+z*cy;
        return [u,y*cp-v*sp,y*sp+v*cp];
      });
      return {pts,index,depth:pts.reduce((sum,p)=>sum+p[2],0)/pts.length};
    }).sort((a,b)=>a.depth-b.depth);
    for(const {pts,index} of mesh) {
      const [nx,ny,nz]=normal(pts);
      const rx=2*nz*nx, ry=2*nz*ny;
      // Large soft boxes broken up by dark interior and bright window strips.
      const windowLight=Math.max(0,Math.cos(rx*5.6+ry*4.1+.8));
      const reflectedWindow=windowLight**4;
      const darkCut=Math.max(0,Math.cos(rx*8.4-ry*5.5+index%3));
      const light=Math.max(24,Math.min(249,94+111*reflectedWindow+66*Math.abs(nz)-83*darkCut**3));
      const warm=Math.max(0,rx),cool=Math.max(0,-rx);
      const color=(offset)=>'rgb('+[light+warm*33+offset,light+7+offset,light+cool*23-warm*16+offset].map(v=>Math.round(Math.min(255,Math.max(0,v)))).join(',')+')';
      const screen=pts.map(([x,y,z])=>[x0+x*scale*3.9/(3.9-z*.22),y0-y*scale*3.9/(3.9-z*.22)]);
      const gradient=ctx.createLinearGradient(...screen[0],...screen[2]);
      gradient.addColorStop(0,color(-15));gradient.addColorStop(.82,color(6));gradient.addColorStop(1,color(18));
      ctx.beginPath();screen.forEach(([x,y],i)=>i ? ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
      ctx.fillStyle=gradient;ctx.fill();
      ctx.strokeStyle='rgba(230,239,239,.34)';ctx.lineWidth=.5*dpr;ctx.stroke();
    }
    button.querySelector('.diamond-shape').hidden=true;
    canvas.hidden=false;
    if (count>=7 && !reduced.matches && !document.hidden && onscreen) frame=requestAnimationFrame(paint);
  }
  let onscreen=true;
  const repaint=()=>{cancelAnimationFrame(frame);frame=0;if (onscreen && !document.hidden) frame=requestAnimationFrame(paint);};
  new ResizeObserver(repaint).observe(button);
  new IntersectionObserver(entries=>{onscreen=entries.some(e=>e.isIntersecting);repaint();}).observe(button);
  reduced.addEventListener('change',repaint);
  document.addEventListener('visibilitychange',repaint);
  return (nextAngle,nextCount)=>{angle=nextAngle;count=nextCount;repaint();};
}
