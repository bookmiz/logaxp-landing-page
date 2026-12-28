import * as T from "three";
import {random, studio, type Create} from "./stage";

// First light over a windy meadow, with painted eggs waiting in the grass.

const rise=(x:number,z:number)=>-.1*Math.pow(x*.22,2)+.24*Math.sin(x*.42+1.2)+.14*Math.sin(z*.7+x*.2)-.012*z*z;

const air=`
uniform float time;uniform vec2 gust;
float wind(vec2 p){// Broad gusts roll across the field with a quick flutter on top.
  float roll=pow(.5+.5*sin(p.x*.55-time*1.7+p.y*.35),3.);
  return roll*1.5-.35+sin(p.x*2.1-time*3.2+p.y*1.7)*.22*(.5+roll)+gust.x*1.1;}`;

function shell(kind:number) {
  const canvas=document.createElement("canvas");
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext("2d")!, rand=random(40+kind);
  const sets=[["#ff7a59","#fff4e4","#ffc23c","#2f6b4f"],["#8f7bf0","#fdf3ff","#c9f26b","#ff9ec1"],["#fff6e6","#ff8fa8","#3aa57a","#ffb52e"],["#5cc3d6","#fffbe9","#ff8a5c","#1d5f6b"]];
  const [base,light,pop,deep]=sets[kind];
  ctx.fillStyle=base;ctx.fillRect(0,0,1024,512);
  const wave=(y:number,h:number,amp:number,turns:number,color:string)=>{
    ctx.fillStyle=color;ctx.beginPath();
    for(let x=0;x<=1024;x+=8)ctx.lineTo(x,y+amp*Math.sin(x/1024*Math.PI*2*turns));
    for(let x=1024;x>=0;x-=8)ctx.lineTo(x,y+h+amp*Math.sin(x/1024*Math.PI*2*turns));
    ctx.fill();
  };
  if(kind===0){wave(120,60,22,5,light);wave(215,22,22,5,pop);wave(270,74,22,5,deep);wave(368,18,22,5,light)}
  if(kind===1){
    for(let row=0;row<7;row++)for(let i=0;i<12;i++){
      ctx.fillStyle=[light,pop,deep][(row+i)%3];
      ctx.beginPath();ctx.ellipse((i+(row%2)/2)*1024/12,95+row*54,18,14,0,0,7);ctx.fill();
    }
  }
  if(kind===2){
    for(let i=0;i<120;i++){
      ctx.fillStyle=[light,pop,deep][i%3];ctx.save();
      ctx.translate(30+rand()*964,60+rand()*392);ctx.rotate(rand()*6);
      ctx.beginPath();ctx.ellipse(0,0,8+rand()*22,5+rand()*9,0,0,7);ctx.fill();ctx.restore();
    }
  }
  if(kind===3){for(let i=0;i<5;i++)wave(90+i*72,[34,12,40,12,30][i],0,1,[light,pop,deep,light,pop][i])}
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapS=T.RepeatWrapping;
  return map;
}

const create:Create=kit=>{
  const {scene,camera,view,pointer,compact}=kit;
  kit.renderer.toneMapping=T.NeutralToneMapping;
  scene.environment=studio(kit,"#c4d8df",[
    {at:[5,3,-11],size:[12,5],color:"#ffd08a",power:7},
    {at:[-8,8,6],size:[8,8],color:"#ffffff",power:3},
    {at:[0,-9,0],size:[30,30],color:"#6f9b3a",power:.7},
  ]);
  scene.environmentIntensity=.8;
  const sun=new T.DirectionalLight("#ffdba3",3.4);
  sun.position.set(5,4,-5);
  const fill=new T.DirectionalLight("#fff6ea",1.4);
  fill.position.set(-5,5,8);
  scene.add(sun,fill);

  const field=new T.Group();
  scene.add(field);
  const uniforms={time:{value:0},gust:{value:new T.Vector2()}};
  const fade=`
    vec3 haze(vec3 c,float z){return mix(c,vec3(1.,.86,.66),smoothstep(0.,-9.,z)*.86);}`;

  const land=new T.PlaneGeometry(34,17,90,40);
  land.rotateX(-Math.PI/2);land.translate(0,0,-3.6);
  const lp=land.attributes.position as T.BufferAttribute;
  for(let i=0;i<lp.count;i++)lp.setY(i,rise(lp.getX(i),lp.getZ(i)));
  field.add(new T.Mesh(land,new T.ShaderMaterial({
    vertexShader:"varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying float z;${fade}void main(){gl_FragColor=vec4(haze(vec3(.17,.36,.12),z),1.);}`,
  })));

  const rand=random(5), blades=compact?11000:30000;
  const blade=new T.InstancedBufferGeometry();
  const shape:number[]=[], order:number[]=[], steps=5;
  for(let i=0;i<steps;i++)shape.push(-1,i/steps,0,1,i/steps,0);
  shape.push(0,1,0);
  for(let i=0;i<steps-1;i++)order.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  order.push(steps*2-2,steps*2-1,steps*2);
  blade.setAttribute("position",new T.Float32BufferAttribute(shape,3));
  blade.setIndex(order);
  const root=new Float32Array(blades*3), trait=new Float32Array(blades*4);
  for(let i=0;i<blades;i++){
    const z=4.4-Math.pow(rand(),.8)*13, x=(rand()-.5)*(15-z*1.35);
    root.set([x,rise(x,z),z],i*3);
    trait.set([rand(),rand()*Math.PI,rand(),rand()],i*4);
  }
  blade.setAttribute("root",new T.InstancedBufferAttribute(root,3));
  blade.setAttribute("trait",new T.InstancedBufferAttribute(trait,4));
  blade.instanceCount=blades;
  const grass=new T.Mesh(blade,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`attribute vec3 root;attribute vec4 trait;varying float h,z,tone,glow;${air}
      void main(){
        h=position.y;z=root.z;tone=trait.z;
        float sprout=clamp(time*1.1-abs(root.x)*.13-.1,0.,1.);sprout=1.-pow(1.-sprout,3.);
        float tall=(.34+.42*trait.x*trait.x+.12*sin(root.x*1.3+root.z))*sprout;
        float thin=.017*(1.-h*.86)*(1.+.045*max(0.,-root.z));
        float push=wind(root.xz);
        vec3 p=vec3(cos(trait.y)*position.x*thin,h*tall,sin(trait.y)*position.x*thin);
        float bend=(.26*(trait.w-.5)+push*.22)*h*h*tall*1.7;
        p.x+=bend;p.y-=abs(bend)*.35*h;p.z+=(trait.z-.5)*.24*h*h;
        glow=clamp(.5+push*.6,0.,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(root+p,1.);
      }`,
    fragmentShader:`varying float h,z,tone,glow;${fade}
      void main(){
        vec3 low=vec3(.10,.27,.11),high=mix(vec3(.38,.62,.16),vec3(.72,.82,.28),tone);
        vec3 c=mix(low,high,smoothstep(0.,.9,h));
        c+=vec3(.42,.3,.06)*pow(h,2.)*glow*.75;
        gl_FragColor=vec4(haze(c,z),1.);
      }`,
  }));
  grass.frustumCulled=false;
  field.add(grass);

  // Meadow flowers share the grass wind so the whole field moves together.
  const petals=6, flower=new T.InstancedBufferGeometry(), fp:number[]=[], fc:number[]=[];
  for(let i=0;i<petals;i++){
    const a=i/petals*Math.PI*2, b=.42;
    const at=(r:number,o:number,y:number)=>[Math.cos(a+o)*r,y,Math.sin(a+o)*r];
    fp.push(...at(.12,0,0),...at(.72,-b,.3),...at(1,0,.36),...at(.12,0,0),...at(1,0,.36),...at(.72,b,.3));
    fc.push(0,1,1,0,1,1);
  }
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2, b=(i+1)/8*Math.PI*2;
    fp.push(0,.2,0,Math.cos(a)*.24,.1,Math.sin(a)*.24,Math.cos(b)*.24,.1,Math.sin(b)*.24);
    fc.push(-1,-1,-1);
  }
  flower.setAttribute("position",new T.Float32BufferAttribute(fp,3));
  flower.setAttribute("part",new T.Float32BufferAttribute(fc,1));
  const blooms=compact?120:300, fr=new Float32Array(blooms*3), ft=new Float32Array(blooms*4), hue=new Float32Array(blooms*3);
  const colors=["#ffffff","#ffd34d","#ff8fb0","#a992ff","#ff7d5a"].map(c=>new T.Color().setStyle(c,T.LinearSRGBColorSpace));
  for(let i=0;i<blooms;i++){
    const z=3.4-Math.pow(rand(),.75)*10.5, x=(rand()-.5)*(14-z*1.2);
    fr.set([x,rise(x,z),z],i*3);ft.set([rand(),rand(),rand(),rand()],i*4);
    colors[Math.floor(rand()*rand()*5)].toArray(hue,i*3);
  }
  flower.setAttribute("root",new T.InstancedBufferAttribute(fr,3));
  flower.setAttribute("trait",new T.InstancedBufferAttribute(ft,4));
  flower.setAttribute("hue",new T.InstancedBufferAttribute(hue,3));
  flower.instanceCount=blooms;
  const garden=new T.Mesh(flower,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`attribute vec3 root,hue;attribute vec4 trait;attribute float part;varying vec3 tint;varying float z,k;${air}
      void main(){
        float open=clamp(time*1.2-abs(root.x)*.13-.8-trait.w*.5,0.,1.);open=1.+2.7*pow(open-1.,3.)+1.7*pow(open-1.,2.);
        float tall=(.5+.36*trait.x)*open,push=wind(root.xz);
        float tilt=.55+trait.y*.45,c=cos(tilt),s=sin(tilt),r=.07+.055*trait.z;
        vec3 p=position*r*open;p.yz=mat2(c,s,-s,c)*p.yz;
        p.y+=tall;p.x+=(.2*(trait.w-.5)+push*.2)*tall*1.1;
        z=root.z;k=part;tint=hue;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(root+p,1.);
      }`,
    fragmentShader:`varying vec3 tint;varying float z,k;${fade}
      void main(){vec3 c=k<0.?vec3(1.,.72,.2):mix(tint*.82,tint,k);gl_FragColor=vec4(haze(c,z),1.);}`,
  }));
  garden.frustumCulled=false;
  field.add(garden);

  const profile=Array.from({length:49},(_,j)=>{
    const a=j*Math.PI/48;
    return new T.Vector2(Math.max(.0001,Math.sin(a)*(.74+.13*Math.cos(a))),-Math.cos(a));
  });
  const oval=new T.LatheGeometry(profile,72);
  const nests=[[0,.2,1.5,.62,-.16],[1,1.35,1.9,.48,.3],[2,-1.1,2.1,.5,.24],[3,3.5,.1,.55,-.26],[0,-3.7,.4,.52,.3],[1,-6,-1.6,.6,-.2],[2,6.3,-1.8,.6,.22]];
  const shells=[0,1,2,3].map(kind=>new T.MeshPhysicalMaterial({
    map:kit.own(shell(kind)),roughness:.34,clearcoat:.7,clearcoatRoughness:.22,sheen:.3}));
  const eggs=nests.map(([kind,x,z,r,lean],i)=>{
    const egg=new T.Mesh(oval,shells[kind]);
    egg.scale.setScalar(r);
    egg.position.set(x,rise(x,z)+r*.92,z);
    egg.rotation.set(.1,i*1.1,lean);
    field.add(egg);
    return {egg,lean,phase:i*1.4,floor:egg.position.y,r};
  });

  const motes=compact?40:110, mp=new Float32Array(motes*3), ms=new Float32Array(motes*4);
  for(let i=0;i<ms.length;i++)ms[i]=rand();
  const dust=new T.BufferGeometry();
  dust.setAttribute("position",new T.BufferAttribute(mp,3));
  dust.setAttribute("seed",new T.BufferAttribute(ms,4));
  const pixels={value:1};
  const pollen=new T.Points(dust,new T.ShaderMaterial({
    uniforms:{time:uniforms.time,pixels},transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 seed;uniform float time,pixels;varying float a;void main(){
      float life=fract(seed.x+time*(.03+.03*seed.w));
      vec3 p=vec3((seed.y-.5)*15.+life*2.4+sin(time*.7+seed.w*30.)*.25,.2+life*2.3+.2*sin(time*.9+seed.y*20.),seed.z*7.-3.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=pixels*(.004+.006*seed.w)*12./gl_Position.w;a=sin(life*3.1416)*.8;}`,
    fragmentShader:"varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.96,.76,a*smoothstep(.5,.05,d));}",
  }));
  pollen.frustumCulled=false;
  field.add(pollen);

  return {
    still:4,
    resize(){
      field.position.set(0,view.portrait?-2.45:-2.75,0);
      field.scale.setScalar(view.portrait?.82:1);
    },
    tick(time,delta){
      uniforms.time.value=time;
      uniforms.gust.value.x+=(pointer.x-uniforms.gust.value.x)*Math.min(1,delta*2);
      pixels.value=kit.renderer.domElement.height;
      camera.position.set(pointer.x*.8+Math.sin(time*.25)*.4,.9+pointer.y*.2,12);
      camera.lookAt(0,-.1,0);
      eggs.forEach(({egg,lean,phase,floor,r},i)=>{
        // Each egg pops up, then takes turns to wobble, leap, spin and land with a squash.
        const born=Math.max(0,time-.7-i*.14), pop=1-Math.exp(-born*5)*Math.cos(born*9);
        const beat=(time*.42+phase*.36)%1, wobble=T.MathUtils.smoothstep(beat,.42,.58)*(beat<.62?1:0);
        const leap=beat>.62&&beat<.84?(beat-.62)/.22:0, land=beat>=.84?(beat-.84)/.16:1;
        const squash=.17*Math.exp(-land*5)*Math.cos(land*13)*(beat>=.84?1:0);
        egg.position.y=floor+Math.sin(leap*Math.PI)*r*1.5-squash*r;
        egg.scale.set(r*pop*(1+squash),r*pop*(1-squash),r*pop*(1+squash));
        egg.rotation.y=phase+(Math.floor(time*.42+phase*.36)+T.MathUtils.smoothstep(leap||(beat>=.84?1:0),0,1))*Math.PI*2;
        egg.rotation.z=lean+Math.sin(time*26)*.085*wobble+Math.sin(time*1.3+phase)*.03;
      });
    },
  };
};
export default create;
