import * as T from "three";
import {random, studio, type Create} from "./stage";

// Oversized glass baubles on long threads, each a real pendulum.

function bauble(ribs:number, depth:number, twist:number, detail:number) {
  const geometry=new T.SphereGeometry(1,detail*2,detail);
  const p=geometry.attributes.position as T.BufferAttribute, v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const around=Math.atan2(v.z,v.x), waist=Math.sqrt(Math.max(0,1-v.y*v.y));
    const groove=1-Math.abs(Math.cos((around*ribs+v.y*twist)/2));
    const r=1-depth*Math.pow(groove,2.2)*Math.pow(waist,.7);
    p.setXYZ(i,v.x*r,v.y*.97,v.z*r);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const create:Create=kit=>{
  const {scene,view,pointer,compact}=kit;
  kit.renderer.toneMapping=T.ACESFilmicToneMapping;
  kit.renderer.toneMappingExposure=1.15;
  scene.environment=studio(kit,"#2a0208",[
    {at:[-9,7,7],size:[6,12],color:"#fff3df",power:9},
    {at:[10,3,4],size:[1.6,14],color:"#ffd9b0",power:11},
    {at:[0,12,-2],size:[14,4],color:"#ff8a70",power:4},
    {at:[3,-10,5],size:[12,3],color:"#ff2b3e",power:2.4},
    {at:[-3,1,13],size:[1.1,5],color:"#ffffff",power:6},
  ]);
  const key=new T.DirectionalLight("#ffe6c4",2);
  key.position.set(-4,6,6);
  scene.add(key);

  const d=compact?64:110;
  const ribbed=bauble(18,.17,0,d), swirl=bauble(14,.14,7,d), smooth=bauble(2,0,0,64), wide=bauble(9,.2,0,d);
  const glass=(color:string,more:T.MeshPhysicalMaterialParameters={})=>new T.MeshPhysicalMaterial({
    color,metalness:.55,roughness:.16,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.1,...more});
  const gold=glass("#f0b353",{metalness:1,roughness:.17});
  const pearl=glass("#fff1e6",{metalness:.25,roughness:.2,iridescence:1,iridescenceIOR:1.7,iridescenceThicknessRange:[180,520]});
  const satin=glass("#e9a24d",{metalness:1,roughness:.42,clearcoat:.35});
  const items:[T.BufferGeometry,T.Material,number,number,number,number][]=[
    // geometry, material, x, y, z, radius
    [ribbed,glass("#c10a22"),.55,-.75,.5,1.5],
    [swirl,gold,-1.75,.75,-.7,1.02],
    [smooth,pearl,2.35,1.25,-.6,.86],
    [wide,glass("#0b5a37",{metalness:.35}),-1.35,-1.75,1.1,.66],
    [swirl,satin,2.45,-1.5,1.3,.52],
    [ribbed,pearl,-.35,1.75,-2,.62],
    [smooth,glass("#8f0418",{roughness:.08}),1.25,2.15,-2.6,.74],
    [wide,gold,-2.4,-.72,-2.4,.42],
  ];
  const cap=new T.CylinderGeometry(.17,.2,.2,32), loop=new T.TorusGeometry(.1,.022,10,32);
  const thread=new T.MeshBasicMaterial({color:"#ffcf8e",transparent:true,opacity:.6});
  const cluster=new T.Group();
  scene.add(cluster);
  const swings=items.map(([geometry,material,x,y,z,r],i)=>{
    const length=5.6-y, pivot=new T.Group(), ball=new T.Mesh(geometry,material);
    pivot.position.set(x,5.6,z);
    ball.position.y=-length;ball.scale.setScalar(r);
    ball.rotation.y=i*1.7;
    const top=new T.Mesh(cap,gold), ring=new T.Mesh(loop,gold);
    top.position.y=1.02;ring.position.y=1.2;
    ball.add(top,ring);
    const string=new T.Mesh(new T.CylinderGeometry(.007,.007,length-r*1.28+6,6),thread);
    string.position.y=3-(length-r*1.28)/2;
    pivot.add(ball,string);
    cluster.add(pivot);
    return {pivot,ball,rate:Math.sqrt(5.2/length),phase:i*2.1,z,drop:5.6};
  });

  const rand=random(12), count=compact?160:380;
  const flakes=new Float32Array(count*4), spots=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    flakes.set([rand(),rand(),rand(),rand()],i*4);
  }
  const snow=new T.BufferGeometry();
  snow.setAttribute("position",new T.BufferAttribute(spots,3));
  snow.setAttribute("seed",new T.BufferAttribute(flakes,4));
  const uniforms={time:{value:0},size:{value:new T.Vector2(1,1)},pixels:{value:1}};
  const fall=new T.Points(snow,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 seed;uniform float time,pixels;uniform vec2 size;varying float a;
      void main(){
        float z=mix(-6.,6.,seed.z);
        float y=fract(seed.y-time*(.045+.045*seed.w));
        vec3 p=vec3((seed.x-.5)*size.x*1.5+sin(time*.8+seed.w*40.)*.45,(y-.5)*size.y*1.5,z);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        float blur=abs(z)/6.;
        gl_PointSize=pixels*mix(.0045,.026,blur*blur)*(.5+seed.w)*12./gl_Position.w;
        a=mix(.85,.16,blur)*mix(.3,1.,smoothstep(-.12,.12,seed.x-.42))*smoothstep(0.,.1,y)*smoothstep(1.,.9,y);
      }`,
    fragmentShader:`varying float a;void main(){
      float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.95,.9,a*smoothstep(.5,.18,d));}`,
  }));
  fall.frustumCulled=false;
  scene.add(fall);

  return {
    still:9,
    resize(){
      if(view.portrait){
        cluster.scale.setScalar(Math.min(.66,view.w/5.9));
        cluster.position.set(0,-view.h*.17,0);
        thread.opacity=.22;
      }else{
        thread.opacity=.6;
        cluster.scale.setScalar(Math.min(1,view.w/11.4));
        cluster.position.set(view.w*.235,0,0);
      }
      uniforms.size.value.set(view.w,view.h);
      uniforms.pixels.value=kit.renderer.domElement.height;
    },
    tick(time){
      uniforms.time.value=time;
      uniforms.pixels.value=kit.renderer.domElement.height;
      // The baubles drop in, bounce on their threads, then ride a breeze that rises and falls.
      swings.forEach(({pivot,ball,rate,phase,z,drop},i)=>{
        const t=Math.max(0,time-i*.13);
        pivot.position.y=drop+8*Math.exp(-t*2.5)*Math.cos(t*5.2);
        const settle=1+3.2*Math.exp(-t*.5), breeze=.75+.6*Math.sin(time*.37+z*.2);
        pivot.rotation.z=.03*settle*breeze*Math.sin(time*rate*1.25+phase)+pointer.x*.075*(1+z*.16);
        pivot.rotation.x=.03*Math.sin(time*rate*1.1+phase*1.6)-pointer.y*.04;
        ball.rotation.y=i*1.7+(i%2?1:-1)*(time*.34+3.4*(1-Math.exp(-t*.8)))+.4*Math.sin(time*.6+phase);
      });
      cluster.rotation.y=pointer.x*.12;
    },
  };
};
export default create;
