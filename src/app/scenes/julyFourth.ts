import * as T from "three";
import {random, screen, type Create} from "./stage";

// Shells climb, open and fall over still water that carries every colour back.

const SHELLS=11, RISE=.95, LIFE=3.4;
const palette=["#ff1430","#e6ecff","#2468ff","#ffc566","#ff4a5c","#6fa6ff"].map(c=>new T.Color().setStyle(c,T.LinearSRGBColorSpace));

const vertexShader=`
#define N ${SHELLS}
attribute vec4 dir;attribute vec3 info;
uniform vec4 shell[N];uniform vec3 tint[N];uniform vec2 kind[N];
uniform float pixels,horizon,flip,time;varying vec4 color;
void main(){
  int id=int(info.x+.5);vec4 s=shell[id];vec2 k=kind[id];
  float lag=info.y,age=s.z-lag*mix(.2,.55,smoothstep(0.,1.6,s.z))*(k.x>.5&&k.x<1.5?1.7:1.),a;vec3 p;
  if(s.z<0.){
    float up=1.+(s.z-dir.w*.16)/${RISE.toFixed(1)};up=clamp(up,0.,1.);up=1.-(1.-up)*(1.-up);
    p=vec3(s.x+.05*sin(up*14.+s.w)*(1.-up),mix(horizon,s.y,up),0.);
    a=.05*(1.-dir.w)*smoothstep(0.,.2,up)*step(lag,.01);
    color=vec4(1.,.82,.55,a);
  }else{
    age=max(age,0.);
    vec3 d=dir.xyz;
    if(k.x>1.5){float q=dir.w*6.28318;d=vec3(cos(q),sin(q)*.42,sin(q)*.9);d.xy=mat2(.93,.36,-.36,.93)*d.xy;}
    float even=step(1.5,k.x);
    float willow=step(.5,k.x)*step(k.x,1.5);
    float drag=mix(1.55,1.15,willow),speed=k.y*mix(mix(.72+.28*fract(dir.w*7.),.55+.45*fract(dir.w*7.),willow),1.,even);
    p=vec3(s.x,s.y,0.)+d*speed*(1.-exp(-age*drag))/drag*1.5;
    p.y-=mix(.13,.21,willow)*age*age;
    float fade=1.-smoothstep(mix(1.2,2.,willow),mix(3.,3.8,willow),age+fract(dir.w*13.)*.7);
    float glitter=mix(1.,.45+.55*step(.35,fract(sin(dir.w*91.+floor(time*13.))*43.)),smoothstep(.8,2.,age));
    a=fade*glitter*pow(1.-lag,1.5)*mix(.5,.36,willow);
    // Two-tone shells: a white heart inside red and blue.
    vec3 hue=mix(tint[id],vec3(1.,.93,.86),step(.8,fract(dir.w*5.))*(1.-willow)*.8);
    vec3 c=mix(vec3(1.,.97,.9),hue,smoothstep(0.,.3,age));
    color=vec4(c,a);
  }
  if(flip>.5){
    float under=horizon-p.y;
    if(under>0.)color.a=0.;
    float depth=p.y-horizon;
    p.y=horizon-depth*.62;
    p.x+=sin(p.y*17.+time*1.9)*.05*(.4+depth*.35)+sin(p.y*41.-time*2.6)*.02;
    // Opening flashes stay out of the water, where the headline sits.
    color.a*=.3*exp(-depth*.24)*smoothstep(.1,1.1,s.z);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=pixels*mix(.0060,.0030,lag)*(s.z<0.?.8:1.+.9*exp(-s.z*5.))*(flip>.5?1.25:1.);
}`;

const backdrop=`
#define N ${SHELLS}
precision highp float;varying vec2 vUv;
uniform vec4 shell[N];uniform vec3 tint[N];uniform vec2 size;uniform float horizon,time;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){
  vec2 p=(vUv-.5)*size;float y=p.y-horizon;bool water=y<0.;
  vec2 q=p;
  if(water){q.y=horizon-y*1.6;q.x+=sin(y*26.+time*1.4)*.09*min(1.,-y*2.)+sin(y*61.-time*2.1+p.x*2.)*.03;}
  float up=(q.y-horizon)/size.y;
  vec3 c=mix(vec3(.13,.17,.40),vec3(.018,.026,.095),smoothstep(0.,.55,up));
  c+=vec3(.55,.20,.24)*exp(-up*17.)*.42;
  for(int i=0;i<N;i++){
    float t=shell[i].z;if(t<0.)continue;
    float power=1.35*exp(-t*1.7)*smoothstep(0.,.06,t);
    float d=length(q-shell[i].xy);
    c+=tint[i]*power*(water?.45:1.)*(.42*exp(-d*d*.26)+.7*exp(-d*d*7.));
  }
  if(!water){
    vec2 cell=floor(p*15.),f=fract(p*15.)-.5;float r=hash(cell);
    c+=step(.965,r)*smoothstep(.12,.0,length(f))*(.3+.4*sin(time*(.6+r*2.)+r*90.))*smoothstep(.12,.5,up);
    float hill=.10+.055*sin(p.x*.9+1.)+.035*sin(p.x*2.3)+.012*sin(p.x*7.);
    c=mix(c,vec3(.016,.02,.06),smoothstep(.012,-.012,y-hill));
  }else{
    c*=.6;c+=vec3(.02,.03,.08)*(.5+.5*sin(y*70.+sin(p.x*3.+time)*2.-time*1.7))*exp(y*1.2);
    c=mix(c,vec3(.018,.024,.075),smoothstep(0.,-size.y*.36,y)*.72);
  }
  c+=(hash(gl_FragCoord.xy)-.5)/170.;
  gl_FragColor=vec4(c,1.);
}`;

const create:Create=kit=>{
  const {scene,view,pointer,compact}=kit;
  const rand=random(76), stars=compact?120:230, trail=compact?10:18, total=SHELLS*stars*trail;
  const dir=new Float32Array(total*4), info=new Float32Array(total*3), spot=new Float32Array(total*3);
  let at=0;
  for(let s=0;s<SHELLS;s++)for(let i=0;i<stars;i++){
    const y=1-2*(i+.5)/stars, r=Math.sqrt(1-y*y), a=i*2.399963+s, w=rand();
    for(let j=0;j<trail;j++,at++){
      dir.set([r*Math.cos(a),y,r*Math.sin(a),w],at*4);
      info.set([s,j/trail,0],at*3);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.BufferAttribute(spot,3));
  geometry.setAttribute("dir",new T.BufferAttribute(dir,4));
  geometry.setAttribute("info",new T.BufferAttribute(info,3));
  const shell=Array.from({length:SHELLS},()=>new T.Vector4(0,0,-9,0));
  const shared={
    shell:{value:shell},tint:{value:shell.map(()=>new T.Color())},kind:{value:shell.map(()=>new T.Vector2())},
    time:{value:0},pixels:{value:1},horizon:{value:0},size:{value:new T.Vector2(1,1)},
  };
  scene.add(screen(backdrop,shared));
  for(const flip of [1,0]){
    const points=new T.Points(geometry,new T.ShaderMaterial({
      uniforms:{...shared,flip:{value:flip}},vertexShader,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
      fragmentShader:"varying vec4 color;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(color.rgb,color.a*smoothstep(.5,.1,d));}",
    }));
    points.frustumCulled=false;
    scene.add(points);
  }
  const cycle=RISE+LIFE+.7, turns=shell.map(()=>-1);
  function launch(i:number,turn:number){
    const next=random(i*97+turn*31+4), slot=((i*4+turn)%SHELLS+.5)/SHELLS-.5;
    const type=[0,0,2,0,0,1,0,0,0][(i+turn)%SHELLS];
    shell[i].x=slot*view.w*(view.portrait?.8:.84)+(next()-.5)*.7;
    // On phones the shells open between the copy and the shoreline.
    shell[i].y=shared.horizon.value+(view.h/2-shared.horizon.value)*(view.portrait?.28+.1*next():.42+.26*next());
    shell[i].w=next()*9;
    shared.kind.value[i].set(type,(type===1?1.75:type===2?1.7:2.05)*(.72+.42*next())*(view.portrait?.5:1));
    shared.tint.value[i].copy(type===1?palette[3]:palette[[0,2,1][(i+turn)%3]]);
  }
  return {
    still:4.4,
    resize(){
      shared.size.value.set(view.w,view.h);
      shared.horizon.value=view.portrait?-view.h*.27:-view.h*.06;
      turns.fill(-1);
    },
    tick(time){
      shared.time.value=time;
      shared.pixels.value=kit.renderer.domElement.height;
      for(let i=0;i<SHELLS;i++){
        // Start with shells already open so the sky is never empty.
        const clock=time+3.1+i*cycle/SHELLS, turn=Math.floor(clock/cycle);
        if(turn!==turns[i]){turns[i]=turn;launch(i,turn)}
        shell[i].z=clock%cycle-RISE;
      }
      kit.camera.position.x=pointer.x*.6;
    },
  };
};
export default create;
