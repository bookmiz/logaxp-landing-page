import * as T from "three";
import {random, screen, type Create} from "./stage";

// A tunnel of sixty-segment rings. It lunges forward one ring on every real second.

const RINGS=30, GAP=1.55;

const create:Create=kit=>{
  const {scene,camera,view,pointer,compact}=kit;
  const target=kit.target;
  const shared={
    time:{value:0},travel:{value:0},pulse:{value:0},seconds:{value:0},heat:{value:0},radius:{value:3},quiet:{value:.16},loud:{value:1},
    size:{value:new T.Vector2(1,1)},look:{value:new T.Vector2()},flash:{value:0},
  };
  scene.add(screen(`
    precision highp float;varying vec2 vUv;uniform vec2 size,look;uniform float pulse,heat,time,flash;
    void main(){
      vec2 p=(vUv-.5)*vec2(size.x/size.y,1.)-look;float r=length(p);
      vec3 deep=mix(vec3(.02,.035,.36),vec3(.30,.02,.16),heat);
      vec3 mid=mix(vec3(.05,.14,.95),vec3(1.,.16,.20),heat),edge=mix(vec3(.03,.07,.60),vec3(.42,.02,.20),heat);
      vec3 c=mix(deep,mid,smoothstep(.02,.52,r));c=mix(c,edge,smoothstep(.5,1.05,r));
      float ring=.05+(1.-pulse)*1.5;
      c+=mix(vec3(.25,.45,1.),vec3(1.,.6,.3),heat)*exp(-pow((r-ring)*7.,2.))*pulse*.55;
      c=mix(c,vec3(1.),flash);
      gl_FragColor=vec4(c,1.);
    }`,shared));

  const bar=new T.BoxGeometry(1,1,1), slats=new T.InstancedBufferGeometry();
  slats.index=bar.index;
  slats.setAttribute("position",bar.attributes.position);
  slats.setAttribute("normal",bar.attributes.normal);
  const cell=new Float32Array(RINGS*60*2);
  for(let i=0;i<RINGS;i++)for(let j=0;j<60;j++)cell.set([i,j],(i*60+j)*2);
  slats.setAttribute("cell",new T.InstancedBufferAttribute(cell,2));
  slats.instanceCount=RINGS*60;
  const tunnel=new T.Mesh(slats,new T.ShaderMaterial({
    uniforms:shared,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`attribute vec2 cell;uniform float time,travel,pulse,seconds,heat,radius,quiet,loud;varying vec3 tint;varying float a;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      void main(){
        float span=${(RINGS*GAP).toFixed(2)},z=mod(cell.x*${GAP.toFixed(2)}+travel,span),depth=span-z;
        float id=cell.x-floor((cell.x*${GAP.toFixed(2)}+travel)/span)*${RINGS.toFixed(1)};
        float far=depth/span;
        // The whole tunnel swings and breathes, and each ring carries the seconds elapsed.
        float angle=1.5708-(cell.y+.5)/60.*6.28318+far*.9*sin(time*.22)+far*far*1.4;
        float kick=exp(-pow((far-(1.-pulse)*1.15)*6.,2.));
        float r=radius*(1.+.09*sin(depth*.42-time*1.3)+kick*pulse*.35);
        float on=step(cell.y+.5,seconds),head=exp(-abs(cell.y+1.-seconds)*1.1);
        float jut=hash(vec2(id,cell.y));
        vec3 p=position*vec3(.055+.10*on,r*.068,${(GAP*.62).toFixed(2)}*(.45+.55*jut));
        p.x+=r-jut*.16-head*.25;
        float c=cos(angle),s=sin(angle);
        p.xy=mat2(c,s,-s,c)*p.xy;
        p.xy+=vec2(sin(depth*.10+time*.35),cos(depth*.12+time*.28))*far*far*2.2;
        p.z-=depth-2.2;
        vec3 white=mix(vec3(.72,.86,1.),vec3(1.,.88,.72),heat),hot=mix(vec3(.66,1.,.12),vec3(1.,.95,.25),heat);
        tint=mix(mix(vec3(.18,.36,1.),vec3(1.,.25,.22),heat),white,on);
        tint=mix(tint,hot,clamp(head*1.2+kick*pulse,0.,1.));
        a=(.13+.42*on+.8*head+kick*pulse*.6)*smoothstep(1.,.62,far)*smoothstep(0.,.07,far);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        // Dim the light behind the clock so every character stays readable.
        vec2 q=gl_Position.xy/max(gl_Position.w,.01);
        a*=loud*mix(quiet,1.,smoothstep(.55,1.12,length(q/mix(vec2(.98,.80),vec2(.80,1.05),heat))))*smoothstep(-1.1,-.74,q.y+.18);
      }`,
    fragmentShader:"varying vec3 tint;varying float a;void main(){gl_FragColor=vec4(tint,a);}",
  }));
  tunnel.frustumCulled=false;
  scene.add(tunnel);

  // Streaks of light that stretch with every lunge.
  const count=compact?160:420, rand=random(60), seed=new Float32Array(count*4);
  for(let i=0;i<seed.length;i++)seed[i]=rand();
  const line=new T.InstancedBufferGeometry();
  line.index=bar.index;line.setAttribute("position",bar.attributes.position);
  line.setAttribute("seed",new T.InstancedBufferAttribute(seed,4));
  line.instanceCount=count;
  const warp=new T.Mesh(line,new T.ShaderMaterial({
    uniforms:shared,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec4 seed;uniform float travel,pulse,radius,heat,loud;varying vec3 tint;varying float a;void main(){
      float d=46.*(1.-fract(seed.z+travel*(.03+.035*seed.w)));
      float t=seed.x*6.28318,r=radius*(.42+.5*seed.y);
      vec3 p=position*vec3(.012,.012,.5+3.8*pulse*(.4+seed.w)+heat*2.);
      p+=vec3(cos(t)*r,sin(t)*r,-d+1.5);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      tint=mix(vec3(1.),mix(vec3(.66,1.,.15),vec3(1.,.8,.3),heat),step(.7,seed.w));
      a=(.3+.45*pulse)*(.35+.65*loud)*smoothstep(46.,30.,d)*smoothstep(.5,4.,d);}`,
    fragmentShader:"varying vec3 tint;varying float a;void main(){gl_FragColor=vec4(tint,a);}",
  }));
  warp.frustumCulled=false;
  scene.add(warp);
  camera.fov=68;

  let run=0;
  return {
    still:3,
    resize(){
      shared.size.value.set(view.w,view.h);
      shared.radius.value=view.portrait?2.5:3.1;
      // On phones the copy fills the frame, so the whole tunnel sits further back.
      shared.loud.value=view.portrait?.3:1;
    },
    tick(time,delta){
      const left=Math.max(0,(target-Date.now())/1000), whole=Math.ceil(left), into=whole-left;
      // The last ten seconds run hot.
      const heat=T.MathUtils.smoothstep(11-left,0,1.5)*(left>0?1:.6), hit=Math.exp(-into*4.2);
      shared.time.value=time;
      shared.heat.value=heat;
      shared.pulse.value=hit;
      shared.seconds.value=60-(whole%60||60)+(whole===0?60:0);
      run+=delta*(.55+heat*2.4+hit*(6.2+heat*7));
      shared.travel.value=run;
      shared.flash.value=left>0?0:.85*Math.exp(-Math.max(0,(Date.now()-target)/1000)*1.4);
      camera.position.set(pointer.x*.5,pointer.y*.35,0);
      camera.rotation.set(pointer.y*.07,-pointer.x*.1,.05*Math.sin(time*.3)+hit*.012*(whole%2?1:-1));
      shared.look.value.set(pointer.x*-.04,pointer.y*-.03);
    },
  };
};
export default create;
