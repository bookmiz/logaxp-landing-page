import * as T from "three";
import type {Feature} from "../../lib/heroSchedule";

export type SeasonTheme = Exclude<Feature["theme"],"Product">;

/** What every scene gets. Each scene owns its camera framing, materials, light and motion. */
export type Kit = {
  renderer:T.WebGLRenderer; scene:T.Scene; camera:T.PerspectiveCamera;
  /** Visible world size at z=0. `portrait` means the copy sits above the artwork. */
  view:{w:number;h:number;portrait:boolean};
  /** Eased pointer position, -1 to 1 on both axes. */
  pointer:T.Vector2;
  /** Phones get lighter geometry. */
  compact:boolean;
  year:number;
  /** When the countdown reaches zero, in milliseconds. */
  target:number;
  own<D extends {dispose():void}>(item:D):D;
};
export type SeasonScene = {
  tick(time:number, delta:number):void;
  resize?():void;
  /** The moment shown when motion is reduced. */
  still:number;
  /** Highest pixel ratio worth paying for. */
  sharpness?:number;
};
export type Create = (kit:Kit)=>SeasonScene|Promise<SeasonScene>;

const scenes:Record<SeasonTheme,()=>Promise<{default:Create}>> = {
  Christmas:()=>import("./christmas"),
  "New Year":()=>import("./newYear"),
  "New-Year Balloons":()=>import("./balloons"),
  Valentine:()=>import("./valentine"),
  Easter:()=>import("./easter"),
  Independence:()=>import("./nigeria"),
  "July Fourth":()=>import("./julyFourth"),
  Thanksgiving:()=>import("./thanksgiving"),
  "Loga Day":()=>import("./logaDay"),
  Countdown:()=>import("./countdown"),
};

export function random(seed:number) {
  return ()=>{
    seed=(seed+0x6d2b79f5)|0;
    let n=Math.imul(seed^(seed>>>15),1|seed);
    n=(n+Math.imul(n^(n>>>7),61|n))^n;
    return ((n^(n>>>14))>>>0)/4294967296;
  };
}

/** A quad that covers the canvas, for scenes painted entirely in a fragment shader. */
export function screen(fragmentShader:string, uniforms:Record<string,T.IUniform>, transparent=false) {
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms, fragmentShader, transparent, depthTest:false, depthWrite:false,
    premultipliedAlpha:true,
    vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
  }));
  mesh.frustumCulled=false;
  mesh.renderOrder=-10;
  return mesh;
}

type Softbox = {at:[number,number,number]; size:[number,number]; color:string; power:number};

/** Reflections from a few softboxes in a dark room, as in product photography. */
export function studio(kit:Kit, room:string, boxes:Softbox[]) {
  const set=new T.Scene();
  const plane=new T.PlaneGeometry(1,1), walls=new T.BoxGeometry(40,40,40);
  const wall=new T.MeshBasicMaterial({color:room,side:T.BackSide});
  set.add(new T.Mesh(walls,wall));
  const paints=boxes.map(box=>{
    const paint=new T.MeshBasicMaterial({color:new T.Color(box.color).multiplyScalar(box.power),side:T.DoubleSide});
    const panel=new T.Mesh(plane,paint);
    panel.position.set(...box.at);
    panel.scale.set(...box.size,1);
    panel.lookAt(0,0,0);
    set.add(panel);
    return paint;
  });
  const pmrem=new T.PMREMGenerator(kit.renderer);
  const target=kit.own(pmrem.fromScene(set,.015));
  pmrem.dispose();plane.dispose();walls.dispose();wall.dispose();
  paints.forEach(paint=>paint.dispose());
  return target.texture;
}

export async function mount(
  canvas:HTMLCanvasElement, theme:SeasonTheme, year:number, target:number,
  onPlay:(playing:boolean)=>void, cancelled:()=>boolean,
) {
  const {default:create}=await scenes[theme]();
  if(cancelled())return;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
  const owned:{dispose():void}[]=[];
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.1,80);
  camera.position.z=12;
  const compact=canvas.clientWidth<760;
  const pointer=new T.Vector2(), aim=new T.Vector2();
  const kit:Kit={
    renderer,scene,camera,pointer,compact,year,target,
    view:{w:1,h:1,portrait:false},
    own(item){owned.push(item);return item},
  };

  function measure(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    kit.view.h=2*12*Math.tan(T.MathUtils.degToRad(camera.fov/2));
    kit.view.w=kit.view.h*w/h;
    kit.view.portrait=w<=760;
    renderer.setSize(w,h,false);
    return true;
  }
  measure();

  let art:SeasonScene|undefined;
  const release=()=>{
    scene.traverse(node=>{
      if(node instanceof T.Mesh || node instanceof T.Points || node instanceof T.Line){
        node.geometry.dispose();
        (Array.isArray(node.material)?node.material:[node.material]).forEach((m:T.Material)=>m.dispose());
        if(node instanceof T.InstancedMesh)node.dispose();
      }
    });
    owned.forEach(item=>item.dispose());
    renderer.dispose();
  };
  try{art=await create(kit)}catch(error){release();throw error}
  if(cancelled()){release();return}
  const show=art;

  let ratio=Math.min(devicePixelRatio,show.sharpness ?? 2);
  renderer.setPixelRatio(ratio);
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let playing=!media.matches,visible=false,frame=0,last=0;
  let time=playing?0:show.still;
  let slow=0,counted=0;

  const draw=(delta:number)=>{
    pointer.lerp(aim,1-Math.exp(-delta*3.2));
    show.tick(time,delta);
    renderer.render(scene,camera);
  };
  function loop(now:number){
    const gap=last?(now-last)/1000:1/60;
    last=now;
    const delta=Math.min(.05,gap);
    time+=delta;
    draw(delta);
    // Trade resolution for smooth motion on slower graphics chips.
    if(gap<.25){slow+=gap;counted++}
    if(counted===45){
      if(slow/counted>.024 && ratio>.7){
        ratio=Math.max(.7,ratio*.8);
        renderer.setPixelRatio(ratio);
      }
      slow=counted=0;
    }
    frame=requestAnimationFrame(loop);
  }
  function update(){
    cancelAnimationFrame(frame);
    last=slow=counted=0;
    if(playing && visible && !document.hidden)frame=requestAnimationFrame(loop);
    onPlay(playing);
  }
  function resize(){
    if(!measure())return;
    show.resize?.();
    draw(0);
  }
  function motion(){
    playing=!media.matches;
    if(!playing)time=show.still;
    update();draw(0);
  }
  const host=canvas.parentElement ?? canvas;
  function move(event:PointerEvent){
    if(event.pointerType==="touch")return;
    const box=canvas.getBoundingClientRect();
    aim.set((event.clientX-box.left)/box.width*2-1,1-(event.clientY-box.top)/box.height*2);
  }
  function leave(){aim.set(0,0)}
  const sizes=new ResizeObserver(resize);
  const sight=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
  sizes.observe(canvas);sight.observe(canvas);
  host.addEventListener("pointermove",move);host.addEventListener("pointerleave",leave);
  document.addEventListener("visibilitychange",update);media.addEventListener("change",motion);
  resize();update();
  return {
    toggle(){playing=!playing;update()},
    dispose(){
      cancelAnimationFrame(frame);sizes.disconnect();sight.disconnect();
      host.removeEventListener("pointermove",move);host.removeEventListener("pointerleave",leave);
      document.removeEventListener("visibilitychange",update);media.removeEventListener("change",motion);
      release();
    },
  };
}
