import * as T from "three";
import {random, type Create} from "./stage";

// The old year breaks into a cloud of light and settles as the new one.

function trace(text:string, count:number, family:string, seed:number) {
  const canvas=document.createElement("canvas");
  canvas.width=1000;canvas.height=360;
  const ctx=canvas.getContext("2d",{willReadFrequently:true})!;
  ctx.font=`640 330px ${family}`;
  ctx.textAlign="center";ctx.textBaseline="alphabetic";
  const box=ctx.measureText(text);
  const fit=Math.min(1,960/box.width);
  ctx.setTransform(fit,0,0,fit,500,180+fit*(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2);
  ctx.fillText(text,0,0);
  const {data}=ctx.getImageData(0,0,1000,360);
  const ink:number[]=[], edge:number[]=[];
  for(let y=2;y<358;y+=2)for(let x=2;x<998;x+=2){
    if(data[(y*1000+x)*4+3]<128)continue;
    ink.push(x,y);
    const at=(dx:number,dy:number)=>data[((y+dy*2)*1000+x+dx*2)*4+3];
    if(at(-1,0)<128||at(1,0)<128||at(0,-1)<128||at(0,1)<128)edge.push(x,y);
  }
  const rand=random(seed), out=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    // A brighter outline keeps the numerals crisp from a distance.
    const pool=i%5<2?edge:ink, k=Math.floor(rand()*pool.length/2)*2;
    out[i*3]=(pool[k]+rand()*2-501)/500;
    out[i*3+1]=(180-pool[k+1]+rand()*2-1)/500;
    out[i*3+2]=(rand()-.5)*.13;
  }
  return out;
}

const vertexShader=`
attribute vec3 before;attribute vec4 seed;
uniform float time,mixer,pixels,flip,wide;uniform vec2 at,turn;
varying vec3 tint;varying float a;
vec3 flow(vec3 p){
  return vec3(sin(p.y*3.1+time*.7)+cos(p.z*4.3+p.x*2.),sin(p.x*2.7-time*.6)+cos(p.y*3.7+p.z*2.),sin(p.x*3.3+p.y*2.9+time*.5));
}
void main(){
  float m=clamp(mixer*1.7-seed.x*.7,0.,1.);
  m=m*m*(3.-2.*m);
  float loose=sin(m*3.14159);
  vec3 p=mix(before,position,m);
  p+=flow(p*1.4+seed.yzw)*loose*vec3(.42,.34,.95)*(.4+seed.y);
  // A vortex carries the lights around before they land.
  float whirl=loose*loose*(1.1+seed.z*2.2);
  p.xz=mat2(cos(whirl),-sin(whirl),sin(whirl),cos(whirl))*p.xz;
  p.xy*=1.+loose*.55*seed.z;
  // Light pulses through the finished numerals.
  float wave=exp(-pow((p.x+1.6-mod(time*.9,4.6))*4.5,2.));
  p+=wave*(1.-loose)*vec3(.0,.035*sin(seed.x*40.),.09+.1*seed.y);
  p+=flow(p*5.+seed.wyz*6.)*.0028;
  // A tenth of the lights stay adrift around the numerals.
  if(seed.w>.9){
    float s=(seed.w-.9)*10.;
    p=vec3((seed.x*2.-1.)*1.55,(seed.y-.5)*.95,(seed.z-.5)*1.6)+flow(vec3(seed.xyz*9.))*.06;
    p.y+=.05*sin(time*.4+s*30.);
  }
  float c=cos(turn.x),s=sin(turn.x);
  p.xz=mat2(c,-s,s,c)*p.xz;
  float gloss=.5+.5*sin(p.x*2.4-p.y*1.5-time*1.5);
  vec3 q=p;
  if(flip>.5){q.y=-.63-p.y;q.x+=sin(q.y*42.+time*1.6)*.008*(1.+loose*4.);}
  vec4 v=viewMatrix*vec4(q*wide+vec3(at,0.),1.);
  gl_Position=projectionMatrix*v;
  float spark=pow(.5+.5*sin(time*(1.+seed.y*2.4)+seed.x*60.),14.);
  tint=mix(vec3(.95,.46,.11),vec3(1.,.83,.5),gloss*.75+seed.z*.25);
  tint=mix(tint,vec3(.72,1.,.26),step(.93,seed.y)*.85);
  tint=mix(tint,vec3(1.),spark*.8);
  a=(.24+.4*gloss*gloss+spark+wave*.5)*(1.-loose*.35);
  if(seed.w>.9)a*=.38;
  if(flip>.5)a*=.2*smoothstep(-.98,-.3,q.y);
  gl_PointSize=max(1.2,pixels*(.0022+.0017*seed.z+spark*.0052)*12./-v.z*clamp(wide/4.,.55,1.1));
}`;

const create:Create=async kit=>{
  const {scene,view,pointer,compact}=kit;
  const family=getComputedStyle(document.body).getPropertyValue("--font-geist").trim() || "Arial";
  try{await document.fonts.load(`640 100px ${family}`)}catch{/* Arial still draws the year. */}
  const count=compact?15000:44000, rand=random(27), seed=new Float32Array(count*4);
  for(let i=0;i<seed.length;i++)seed[i]=rand();
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.BufferAttribute(trace(String(kit.year),count,family,3),3));
  geometry.setAttribute("before",new T.BufferAttribute(trace(String(kit.year-1),count,family,8),3));
  geometry.setAttribute("seed",new T.BufferAttribute(seed,4));
  const shared={time:{value:0},mixer:{value:0},pixels:{value:1},wide:{value:4},at:{value:new T.Vector2()},turn:{value:new T.Vector2()}};
  for(const flip of [0,1]){
    const points=new T.Points(geometry,new T.ShaderMaterial({
      uniforms:{...shared,flip:{value:flip}},vertexShader,transparent:true,depthWrite:false,depthTest:false,
      blending:T.AdditiveBlending,
      fragmentShader:`varying vec3 tint;varying float a;void main(){
        float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,a*smoothstep(.5,.12,d));}`,
    }));
    points.frustumCulled=false;
    scene.add(points);
  }
  const ease=(x:number)=>{const k=T.MathUtils.clamp(x,0,1);return k*k*(3-2*k)};
  return {
    still:5,
    resize(){
      shared.wide.value=view.portrait?view.w*.46:Math.min(view.w*.4,view.h*.78);
      shared.at.value.set(0,view.portrait?-view.h*.13:view.h*.175);
    },
    tick(time){
      const t=time%12;
      shared.time.value=time;
      shared.pixels.value=kit.renderer.domElement.height;
      shared.mixer.value=t<9.4?ease((t-.8)/2.7):1-ease((t-9.4)/2.5);
      shared.turn.value.x=pointer.x*.38+Math.sin(time*.5)*.13;
    },
  };
};
export default create;
