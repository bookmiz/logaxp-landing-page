import * as T from "three";
import {apps} from "../../lib/heroApps";
import {random, studio, type Create} from "./stage";

// The LogaXP mark as a polished sculpture, with every product we run in orbit around it.

const {smoothstep}=T.MathUtils;

function rounded(w:number,h:number,r:number) {
  const s=new T.Shape(), x=w/2, y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0,false);
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2,false);
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false);
  return s;
}

/** The chevron as one outline with round ends and a round elbow. */
function chevron(reach:number,drop:number,half:number) {
  const s=new T.Shape(), a=Math.atan2(drop,reach), n=new T.Vector2(Math.sin(a)*half,Math.cos(a)*half);
  s.moveTo(-reach-n.x,-n.y);
  s.lineTo(-n.x,-drop-n.y);
  s.absarc(0,-drop,half,-Math.PI/2-a,-Math.PI/2+a,false);
  s.lineTo(reach+n.x,-n.y);
  s.absarc(reach,0,half,-Math.PI/2+a,Math.PI/2+a,false);
  s.lineTo(0,-drop+half/Math.cos(a));
  s.lineTo(-reach+n.x,n.y);
  s.absarc(-reach,0,half,Math.PI/2-a,Math.PI*1.5-a,false);
  return s;
}

const create:Create=async kit=>{
  const {scene,view,pointer,compact,renderer}=kit;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.environment=studio(kit,"#04140a",[
    {at:[-8,8,7],size:[5,11],color:"#ffffff",power:9},
    {at:[10,2,3],size:[1.3,15],color:"#e8ffc0",power:12},
    {at:[0,12,-3],size:[16,4],color:"#b8ff3a",power:5},
    {at:[0,-10,4],size:[14,3],color:"#5dff6a",power:2},
    {at:[-11,-2,-2],size:[1,10],color:"#9dff2e",power:9},
  ]);
  const key=new T.DirectionalLight("#ffffff",2.6);
  key.position.set(-4,6,9);
  key.castShadow=true;
  key.shadow.mapSize.setScalar(compact?1024:2048);
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:26});
  key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.03;
  const rim=new T.DirectionalLight("#a8ff2a",4);
  rim.position.set(5,2,-7);
  scene.add(key,rim,key.target);

  const world=new T.Group(), mark=new T.Group();
  scene.add(world);world.add(mark);
  const lime=new T.MeshPhysicalMaterial({color:"#7ddc00",metalness:.25,roughness:.16,clearcoat:1,clearcoatRoughness:.03,emissive:"#3d8a00",emissiveIntensity:.32});
  const chrome=new T.MeshPhysicalMaterial({color:"#d9ff9a",metalness:1,roughness:.1,clearcoat:1});
  const white=new T.MeshPhysicalMaterial({color:"#ffffff",roughness:.2,clearcoat:1,clearcoatRoughness:.05,emissive:"#ffffff",emissiveIntensity:.1});

  // A lens-shaped disc with a soft lip, turned on a lathe like a real medal.
  const profile=[[0,.13],[.5,.135],[1,.16],[1.3,.2],[1.44,.235],[1.53,.225],[1.58,.16],[1.6,.05],[1.59,-.07],[1.53,-.17],[1.4,-.22],[0,-.22]];
  const curve=new T.SplineCurve(profile.map(([x,y])=>new T.Vector2(x,y))).getPoints(70).map(p=>new T.Vector2(Math.max(0,p.x),p.y)).reverse();
  const disc=new T.Mesh(new T.LatheGeometry(curve,compact?96:160),lime);
  disc.rotation.x=Math.PI/2;
  const coin=new T.Group();coin.add(disc);
  const band=new T.Mesh(new T.TorusGeometry(1.7,.035,20,180),chrome);
  coin.add(band);
  const bevel={depth:.16,bevelThickness:.09,bevelSize:.07,bevelSegments:10,curveSegments:40};
  const vee=new T.Mesh(new T.ExtrudeGeometry(chevron(.82,.8,.145),bevel),white);
  const gem=new T.Mesh(new T.ExtrudeGeometry(rounded(.4,.4,.08),bevel),white);
  gem.geometry.translate(0,0,-.08);vee.geometry.translate(0,0,-.08);
  mark.add(coin,vee,gem);
  coin.traverse(o=>{o.castShadow=o.receiveShadow=true});
  vee.castShadow=gem.castShadow=vee.receiveShadow=gem.receiveShadow=true;

  // Product plates: thick glass cards in each app's own colour.
  const loader=new T.TextureLoader();
  const art=await Promise.all(apps.map(app=>loader.loadAsync(app.img).catch(()=>null)));
  const cardShape=rounded(1.3,1.3,.24);
  const slab=new T.ExtrudeGeometry(cardShape,{depth:.07,bevelThickness:.035,bevelSize:.035,bevelSegments:6,curveSegments:20});
  slab.translate(0,0,-.105);
  const face=new T.ShapeGeometry(rounded(1.24,1.24,.21),20);
  const uv=face.attributes.uv as T.BufferAttribute, fp=face.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,fp.getX(i)/1.24+.5,fp.getY(i)/1.24+.5);
  const plates=apps.map((app,i)=>{
    const map=art[i];
    if(map){kit.own(map);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8}
    const plate=new T.Group();
    const edge=new T.Mesh(slab,new T.MeshPhysicalMaterial({color:app.color,roughness:.18,metalness:.2,clearcoat:1}));
    const front=new T.Mesh(face,new T.MeshPhysicalMaterial({
      map,color:map?"#ffffff":app.color,roughness:.32,clearcoat:.8,clearcoatRoughness:.08,envMapIntensity:.6,
      emissive:"#ffffff",emissiveMap:map,emissiveIntensity:map?.42:0}));
    front.position.z=.006;
    edge.castShadow=true;
    plate.add(edge,front);
    world.add(plate);
    return plate;
  });

  // Comets of light run along the orbits.
  const uniforms={time:{value:0},surge:{value:0},pixels:{value:1}};
  const trails=[[2.85,.011,1,0],[3.12,.007,-.7,.4],[2.5,.006,1.5,.7]].map(([r,w,speed,offset],i)=>{
    const trail=new T.Mesh(new T.TorusGeometry(r,w,8,260),new T.ShaderMaterial({
      uniforms:{...uniforms,speed:{value:speed},offset:{value:offset}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`varying vec2 vUv;uniform float time,speed,offset,surge;void main(){
        float k=fract((vUv.x*2.-time*speed*.32+offset)*sign(speed));
        float tail=pow(k,5.),head=pow(k,60.);
        gl_FragColor=vec4(mix(vec3(.45,1.,.05),vec3(1.),head),.1+tail*(.75+surge)+head);}`,
    }));
    trail.rotation.x=Math.PI/2;
    const tilt=new T.Group();
    tilt.rotation.set([.25,.62,-.35][i],0,[-.16,.3,.5][i]);
    tilt.add(trail);world.add(tilt);
    return tilt;
  });

  // Energy rings leave the mark each time it opens.
  const waves=[0,1,2].map(i=>{
    const age={value:-1};
    const wave=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShaderMaterial({
      uniforms:{age},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:"varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`varying vec2 p;uniform float age;void main(){
        if(age<0.||age>1.)discard;
        float r=length(p),at=1.3+4.6*(1.-pow(1.-age,2.4)),d=r-at;
        float line=exp(-d*d*260.)+.35*exp(-abs(d)*7.)*step(d,0.);
        gl_FragColor=vec4(mix(vec3(1.),vec3(.5,1.,.08),min(1.,age*3.)),line*pow(1.-age,1.6)*.9);}`,
    }));
    wave.position.z=-.5;
    world.add(wave);
    return {age,delay:i*.17};
  });

  const count=compact?700:2000, rand=random(20), seed=new Float32Array(count*4);
  for(let i=0;i<seed.length;i++)seed[i]=rand();
  const dust=new T.BufferGeometry();
  dust.setAttribute("position",new T.BufferAttribute(new Float32Array(count*3),3));
  dust.setAttribute("seed",new T.BufferAttribute(seed,4));
  const burst={value:0}, flow={value:0};
  const sparks=new T.Points(dust,new T.ShaderMaterial({
    uniforms:{...uniforms,burst,flow},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec4 seed;uniform float time,pixels,burst,flow;varying float a;varying vec3 tint;void main(){
      float r=1.9+3.3*seed.x*seed.x+burst*(.4+seed.w*1.7),t=seed.y*6.2832+flow*(1.5/r)+seed.x*3.;
      vec3 p=vec3(cos(t)*r,(seed.z-.5)*(.35+r*.24)+.1*sin(time+seed.w*30.),sin(t)*r);
      p.xy=mat2(.97,.24,-.24,.97)*p.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      float s=pow(.5+.5*sin(time*(1.+seed.w*3.)+seed.y*50.),6.);
      gl_PointSize=pixels*(.0022+.0045*seed.w*seed.w+s*.003)*12./gl_Position.w*(1.+burst*.6);
      a=(.22+.7*s)*mix(1.,.3,smoothstep(0.,1.5,p.z));tint=mix(vec3(.5,1.,.08),vec3(1.),seed.w*seed.w);}`,
    fragmentShader:"varying float a;varying vec3 tint;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,a*smoothstep(.5,.05,d));}",
  }));
  sparks.frustumCulled=false;
  world.add(sparks);

  const cycle=8;
  let angle=.6;
  const spring=(t:number)=>t<=0?0:1-Math.exp(-t*4.2)*Math.cos(t*8.5);
  return {
    still:10.5,
    resize(){
      if(view.portrait){
        world.scale.setScalar(Math.min(view.w/6.6,view.h*.09));
        world.position.set(0,-view.h*.155,0);
      }else{
        world.scale.setScalar(Math.min(view.w/12.1,view.h/6.1));
        world.position.set(view.w*.252,view.h*.015,0);
      }
      key.target.position.copy(world.position);
    },
    tick(time,delta){
      uniforms.time.value=time;
      uniforms.pixels.value=renderer.domElement.height;
      // The mark opens like a mechanism, throws its energy out, then locks shut.
      const t=(time+1.6)%cycle, round=Math.floor((time+1.6)/cycle);
      const open=time<3?0:smoothstep(t,0,.45)*(1-spring(t-1.9));
      const surge=time<3?0:Math.exp(-Math.max(0,t-.2)*1.05)*smoothstep(t,0,.25);
      const arrive=spring(time-.15), landVee=spring(time-.75), landGem=spring(time-1.05);
      const intro=Math.exp(-time*1.1);
      const turn=time<3?0:round+smoothstep(t,.15,2.1);
      uniforms.surge.value=surge+intro;
      burst.value=surge+intro*1.4;
      const step=delta*(.42+3.6*surge+5*intro);
      angle+=step;flow.value+=step*1.6;

      mark.scale.setScalar(1.2);
      coin.scale.setScalar(Math.max(.001,arrive*(1+open*.07)));
      coin.rotation.set(0,(1-arrive)*5+turn*Math.PI*2,0);
      band.scale.setScalar(1+open*.32);
      band.rotation.set(open*1.1,open*.7,0);
      vee.position.set(0,.12-open*.42,.33+open*1.25+(1-landVee)*7);
      vee.rotation.set(-open*.4,(1-landVee)*3,0);
      gem.position.set(0,.38+open*.75,.33+open*1.7+(1-landGem)*8);
      gem.rotation.set(0,turn*Math.PI*4,Math.PI/4+turn*Math.PI);
      mark.rotation.set(-pointer.y*.32+.07*Math.sin(time*.8),pointer.x*.5+.24*Math.sin(time*.62),.03*Math.sin(time*.5));
      mark.position.y=.09*Math.sin(time*1.1);

      plates.forEach((plate,i)=>{
        const a=angle+i*Math.PI/3, born=spring(time-.5-i*.1), reach=(2.95+surge*.42)*(.35+.65*born);
        const x=Math.cos(a)*reach, z=Math.sin(a)*reach*.92;
        plate.position.set(x*.985+.0,-z*.27+x*.16+.12*Math.sin(time*1.2+i*2),z);
        // Always readable, but leaning into the turn.
        plate.rotation.set(.1+.06*Math.sin(time+i),-Math.cos(a)*.62-Math.sin(a)*.12,-.1*Math.cos(a)-surge*.35*Math.sin(a+1));
        plate.scale.setScalar(Math.max(.001,born)*(.84+.1*Math.sin(a)));
      });
      trails.forEach((trail,i)=>{trail.rotation.y=time*[.1,-.16,.2][i]});
      waves.forEach(wave=>{
        const since=time<3?time-.35:t-.2;
        wave.age.value=(since-wave.delay)/1.7;
      });
      world.rotation.set(pointer.y*-.06,pointer.x*.1,0);
    },
  };
};
export default create;
