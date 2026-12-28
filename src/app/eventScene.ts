import * as T from "three";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import type {Feature} from "../lib/heroSchedule";

const tau = Math.PI*2;
const gold="#f6af36", pine="#006641", lime="#98da0c", pearl="#fff9ec", rose="#ed3158";

function starPath(ctx:T.Shape|CanvasRenderingContext2D,x=0,y=0,r=1) {
  for(let i=0;i<10;i++){
    const a=i*tau/10, radius=i%2?r*.382:r;
    const px=x+radius*Math.sin(a),py=y+radius*Math.cos(a);
    if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
  }
  ctx.closePath();
}

function flagTexture(us:boolean) {
  const canvas=document.createElement("canvas");
  canvas.width=1140;canvas.height=600;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle=us?"#e5e7f1":"#d4e1da";ctx.fillRect(0,0,1140,600);
  if(us){
    ctx.fillStyle="#bf173d";
    for(let i=0;i<13;i+=2)ctx.fillRect(0,i*600/13,1140,600/13);
    ctx.fillStyle="#183574";ctx.fillRect(0,0,456,7*600/13);
    ctx.fillStyle="#fff";
    for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
      ctx.beginPath();starPath(ctx,38*(1+j%2+2*i),32.3*(j+1),-14);ctx.fill();
    }
  }else{
    ctx.fillStyle="#008751";
    ctx.fillRect(0,0,380,600);ctx.fillRect(760,0,380,600);
    ctx.fillStyle="#8b9993";
    ctx.fillRect(380,0,380,6);ctx.fillRect(380,594,380,6);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function mount(canvas:HTMLCanvasElement, theme:Feature["theme"], onPlay:(playing:boolean)=>void) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,2.5,-2.5,.1,60);
  camera.position.set(0,2.4,14);camera.lookAt(0,0,0);
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
  const env=pmrem.fromScene(room);
  scene.environment=env.texture;scene.environmentIntensity=.87;
  room.dispose();pmrem.dispose();
  const key=new T.DirectionalLight(0xfff4dd,2.1);
  key.position.set(-5,8,5);
  const rim=new T.DirectionalLight(0xffffff,2.6);
  rim.position.set(3,6,-6);
  const root=new T.Group(),model=new T.Group();
  scene.add(key,rim,root);root.add(model);
  const ticks:((t:number)=>void)[]=[];
  const materials=new Map<string,T.MeshStandardMaterial>();
  function paint(color:string){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
      color,roughness:color===gold?.22:.29,metalness:color===gold?.8:.15
    }));
    return materials.get(color)!;
  }
  function add(g:T.BufferGeometry,color:string,x=0,y=0,z=0,parent:T.Object3D=model){
    const mesh=new T.Mesh(g,paint(color));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const sphere=new T.SphereGeometry(1,32,22);
  function ball(x:number,y:number,z:number,r:number,color:string,parent:T.Object3D=model){
    const mesh=add(sphere,color,x,y,z,parent);mesh.scale.setScalar(r);return mesh;
  }
  function ring(r:number,w:number,y:number,color:string,parent:T.Object3D=model){
    const m=add(new T.TorusGeometry(r,w,12,96),color,0,y,0,parent);
    m.rotation.x=Math.PI/2;return m;
  }
  const shape=new T.Shape();starPath(shape);
  const star=new T.ExtrudeGeometry(shape,{depth:.15,bevelThickness:.09,bevelSize:.06,bevelSegments:4});
  const wide=theme==="Independence"||theme==="July Fourth";
  const radius=wide?2.07:1.76;
  // Ceramic plinth, brass rim and the LogaXP chevron.
  add(new T.CylinderGeometry(radius,radius,.26,96),pine,0,-1.71,0,root);
  add(new T.CylinderGeometry(radius,radius,.05,96),pearl,0,-1.56,0,root);
  ring(radius,.034,-1.535,gold,root);
  ring(radius-.02,.034,-1.83,lime,root);
  ball(0,-1.69,radius,.285,lime,root).scale.z=.079;
  for(const d of [-1,1]){
    const bar=add(new T.BoxGeometry(.19,.055,.04),pearl,d*.073,-1.71,radius+.08,root);
    bar.rotation.z=d*.5;
  }
  add(new T.BoxGeometry(.077,.077,.035),pearl,0,-1.61,radius+.08,root).rotation.z=.785;
  const shadeCanvas=document.createElement("canvas");
  shadeCanvas.width=shadeCanvas.height=128;
  const ctx=shadeCanvas.getContext("2d")!,shade=ctx.createRadialGradient(64,64,3,64,64,63);
  shade.addColorStop(0,"#12301770");shade.addColorStop(1,"#12301700");ctx.fillStyle=shade;ctx.fillRect(0,0,128,128);
  const shadow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false}));
  shadow.scale.set(2.95*radius,.97,1);shadow.position.set(0,-1.96,0);scene.add(shadow);

  if(theme==="Christmas"){
    for(let j=0;j<5;j++){
      const r=1.34-j*.205,y=-1.32+j*.54;
      add(new T.CylinderGeometry(.05,r,1.13,56),[pine,"#00995a",pine,"#00834c",lime][j],0,y+.55);
      ring(r-.01,.032,y,gold);
      for(let i=0;i<10;i++){
        const a=tau*i/10+j;
        ball(r*.93*Math.cos(a),y+.08,r*.93*Math.sin(a),.085,[rose,gold,pearl][(i+j)%3]);
      }
    }
    const top=add(star,gold,0,1.91);top.scale.setScalar(.37);
    ticks.push(t=>{model.rotation.y=t*.33;top.rotation.y=-t*.33+Math.sin(t*2)*.48});
  }else if(theme==="New Year"){
    const clock=new T.Group();model.add(clock);clock.rotation.x=-.16;
    add(new T.CylinderGeometry(1.47,1.47,.38,96),"#092e34",0,0,0,clock).rotation.x=Math.PI/2;
    add(new T.TorusGeometry(1.44,.096,16,100),gold,0,0,.19,clock);
    for(let i=0;i<60;i++){
      const a=tau*i/60;
      const tick=add(new T.BoxGeometry(.025,i%5?.065:.2,.03),i%5?pearl:gold,1.23*Math.sin(a),1.23*Math.cos(a),.22,clock);
      tick.rotation.z=-a;
    }
    const hands=[.79,1.08].map((h,i)=>{
      const hand=add(new T.BoxGeometry(.069,h,.047).translate(0,h/2,0),i?lime:gold,0,0,.26+.055*i,clock);
      return hand;
    });
    ball(0,0,.34,.107,gold,clock);
    for(const d of [-1,1])for(let i=0;i<20;i++){
      const a=tau*i/20;
      const spark=add(new T.BoxGeometry(.04,.25,.04),[gold,lime,pine][i%3]);
      spark.rotation.z=-a;
      ticks.push(t=>{
        const p=(t*.44+(d+1)*.25)%1,r=p*(i%2?.89:1.2);
        spark.position.set(2.06*d+r*Math.sin(a),1+r*Math.cos(a),-.4);
        spark.scale.setScalar(Math.sin(Math.PI*p));
      });
    }
    ticks.push(t=>{const p=(t%8)/8;hands[0].rotation.z=.08*(1-p);hands[1].rotation.z=1.27*(1-p);clock.rotation.y=.18*Math.sin(t)});
  }else if(theme==="Valentine"){
    const heart=new T.Shape();
    heart.moveTo(0,-1.28);heart.bezierCurveTo(-3.05,.58,-.98,2.08,0,1);
    heart.bezierCurveTo(.98,2.08,3.05,.58,0,-1.28);
    const gem=add(new T.ExtrudeGeometry(heart,{depth:.19,bevelThickness:.42,bevelSize:.16,bevelSegments:12,curveSegments:44}),"#dc1548",0,.11,-.1);
    const halo=ring(2.12,.042,0,gold);
    halo.rotation.z=.46;
    ticks.push(t=>{
      gem.scale.setScalar(.94+.06*Math.pow(Math.cos(t*2),8));
      gem.rotation.y=Math.sin(t)*.52;
      halo.rotation.y=.41+.18*Math.sin(t);
    });
  }else if(wide){
    const us=theme==="July Fourth";
    add(new T.CylinderGeometry(.044,.063,3.58,16),gold,-1.78,.24);
    ball(-1.78,2.07,0,.106,gold);
    const geo=new T.PlaneGeometry(3.62,us?1.91:1.81,64,16);
    const flag=add(geo,pearl,.03,.84);
    flag.material=new T.MeshStandardMaterial({map:flagTexture(us),envMapIntensity:.48,side:T.DoubleSide,roughness:.63});
    const pos=geo.attributes.position,uv=geo.attributes.uv;
    ticks.push(t=>{
      for(let i=0;i<pos.count;i++){
        const x=uv.getX(i),y=uv.getY(i),phase=x*9-t*2.6+.62*y;
        pos.setZ(i,x*(.37*Math.sin(phase)+.1*Math.sin(phase*2)));
        pos.setY(i,(y-.5)*(us?1.91:1.81)+x*(.14*Math.sin(phase)-.18));
      }
      pos.needsUpdate=true;geo.computeVertexNormals();
    });
    for(let i=-2;i<=2;i++){
      const token=add(star,us?["#143676",rose,gold,rose,"#143676"][i+2]:[pine,lime,gold,lime,pine][i+2],i*.62,-.99,.3);
      token.scale.setScalar(i===0?.36:.23);
      ticks.push(t=>{token.rotation.y=Math.sin(t+i)*.55;token.position.y=-.99+.12*Math.sin(t*1.8+i)});
    }
  }else if(theme==="Easter"){
    for(const i of [-1,1,0]){
      const egg=new T.Group();model.add(egg);
      egg.position.set(i*1.09,i?-.53:.06,i?.38:-.39);
      egg.scale.setScalar(i?.72:1);
      const profile=Array.from({length:51},(_,j)=>{
        const a=j*Math.PI/50;
        return new T.Vector2(Math.sin(a)*(.96+.17*Math.cos(a)),-1.44*Math.cos(a));
      });
      add(new T.LatheGeometry(profile,64),["#c69df8","#90db9a","#ff9caa"][i+1],0,0,0,egg);
      for(const j of [18,21,29,32])ring(profile[j].x,.039,profile[j].y,gold,egg);
      for(let j=0;j<12;j++){
        const a=j*tau/12;
        ball(.95*Math.sin(a),0,.95*Math.cos(a),.092,pearl,egg);
      }
      ticks.push(t=>{egg.rotation.z=-.29*i+.078*Math.sin(t*1.6+i);egg.rotation.y=t*.42});
    }
  }else{
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      const lobe=ball(.79*Math.cos(a),-.32,.79*Math.sin(a),1,i%2?"#fa7422":"#ff8a26");
      lobe.scale.set(.84,1.19,.55);lobe.rotation.y=-a;
    }
    add(new T.CylinderGeometry(.12,.23,.78,12),"#75522a",.08,1.04).rotation.z=-.32;
    for(const i of [-1,1]){
      const leaf=ball(.5*i,.97,0,.68,i===1?pine:lime);
      leaf.scale.set(.77,.27,.16);leaf.rotation.z=i*.5;
    }
    ticks.push(t=>{model.rotation.y=.54*Math.sin(t*.72)});
  }

  const colors=theme==="July Fourth"?["#184589",rose,gold]:theme==="Thanksgiving"?["#da4613",gold,"#b87724"]:
    theme==="Valentine"?[rose,"#ffaac9",gold]:[gold,lime,pine];
  for(let i=0;i<26;i++){
    const size=.025+(i%5)*.017;
    const fleck=add(i%3? sphere:star,colors[i%3],0,0,0,root);
    fleck.scale.setScalar(size);
    ticks.push(t=>{
      const p=(i*.618+t*.097)%1;
      fleck.position.set((i%2?1:-1)*(1.78+.55*(1+Math.sin(i*42+t))),p*4.3-2,Math.sin(i*13));
      fleck.rotation.z=t+i;
      fleck.scale.setScalar(size*Math.sin(p*Math.PI));
    });
  }
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let playing=!media.matches,visible=false,frame=0,time=1,last=0,target=0;
  const draw=()=>{
    for(const tick of ticks)tick(time);
    root.rotation.y+=(target-root.rotation.y)*.08;
    renderer.render(scene,camera);
  };
  function loop(now:number){
    if(now-last>=32){
      time+=Math.min(.06,(now-last)/1000);last=now;draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function update(){
    cancelAnimationFrame(frame);
    if(playing && visible && !document.hidden)frame=requestAnimationFrame(loop);
    onPlay(playing);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const v=Math.max(2.54,2.52*h/w);
    camera.top=v;camera.bottom=-v;camera.right=v*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
  }
  function motion(){playing=!media.matches;update()}
  function pointer(e:PointerEvent){target=(e.offsetX/canvas.clientWidth-.5)*.86}
  function reset(){target=0}
  const resizeObserver=new ResizeObserver(resize);
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()});
  observer.observe(canvas);resizeObserver.observe(canvas);
  canvas.addEventListener("pointermove",pointer);canvas.addEventListener("pointerleave",reset);
  document.addEventListener("visibilitychange",update);media.addEventListener("change",motion);
  resize();update();
  return {toggle(){playing=!playing;update()},dispose(){
    cancelAnimationFrame(frame);observer.disconnect();resizeObserver.disconnect();
    document.removeEventListener("visibilitychange",update);media.removeEventListener("change",motion);
    canvas.removeEventListener("pointermove",pointer);canvas.removeEventListener("pointerleave",reset);
    scene.traverse(obj=>{
      if(obj instanceof T.Mesh || obj instanceof T.Sprite){
        obj.geometry.dispose();obj.material.map?.dispose();obj.material.dispose();
      }
    });
    materials.forEach(m=>m.dispose());env.dispose();renderer.dispose();
  }};
}
