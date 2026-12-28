import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {random, type Create} from "./stage";

// A kinetic wall in brand lime. Tiles flip in, raise the LogaXP mark, burst apart and lock together again.

const vertexShader=`
attribute vec2 cell;attribute vec4 seed;
uniform float time,step_,radius,burst,portrait;uniform vec2 at,size,pointer;
varying vec3 n,world,tint;varying float deep;
float segment(vec2 p,vec2 a,vec2 b){vec2 v=b-a,w=p-a;return length(w-v*clamp(dot(w,v)/dot(v,v),0.,1.));}
mat3 around(vec3 k,float a){float c=cos(a),s=sin(a);
  return mat3(c+k.x*k.x*(1.-c),k.y*k.x*(1.-c)+k.z*s,k.z*k.x*(1.-c)-k.y*s,
    k.x*k.y*(1.-c)-k.z*s,c+k.y*k.y*(1.-c),k.z*k.y*(1.-c)+k.x*s,
    k.x*k.z*(1.-c)+k.y*s,k.y*k.z*(1.-c)-k.x*s,c+k.z*k.z*(1.-c));}
void main(){
  vec2 g=cell*step_,q=(g-at)/radius;
  // The mark, in units of its own radius.
  float disc=step(length(q),.982);
  float chevron=min(segment(q,vec2(-.53,.11),vec2(0.,-.42)),segment(q,vec2(0.,-.42),vec2(.53,.11)));
  float white=max(step(chevron,.14),step(abs(q.x)+abs(q.y-.29),.26));
  float r=length(g-at);
  // Tiles behind the copy lie flat and still.
  float calm=mix(smoothstep(-.12,.10,g.x/size.x),(1.-smoothstep(-.04,.12,g.y/size.y)),portrait)*smoothstep(-.44,-.34,g.y/size.y);

  float born=clamp(time*1.15-r*.13-seed.x*.35,0.,1.);
  float arrive=1.-pow(1.-born,4.);
  float ring=sin(r*2.1-time*3.1)*.5+.5;
  float lift=pow(ring,3.)*.42*calm*(1.-disc);
  float hand=exp(-dot(g-pointer*size*.5,g-pointer*size*.5)*1.1)*.75*calm;
  vec3 p=vec3(g,lift+hand+disc*(.32+white*.42+.07*sin(time*2.2+r*2.)));

  float sweep=mod(time*2.6,22.)-r;
  float flip=smoothstep(0.,1.5,sweep)*(1.-disc)*step(.9,calm);
  float angle=flip*3.14159265*2.+(1.-arrive)*(4.+seed.y*5.);
  vec3 axis=normalize(vec3(g.y-at.y,at.x-g.x,.001));

  float blast=burst*disc;
  vec3 away=normalize(vec3(q+(seed.xy-.5)*.9,.55+seed.z*.8));
  // Fly around the copy, not across it.
  away.x*=mix(mix(1.,.42,step(away.x,0.)),1.,portrait);
  away.y*=mix(1.,mix(1.,.3,step(0.,away.y)),portrait);
  p+=away*blast*radius*(1.1+seed.w*1.5);
  p.xy=mix(p.xy,at+mat2(cos(blast*1.5),sin(blast*1.5),-sin(blast*1.5),cos(blast*1.5))*(p.xy-at),disc);
  // Hold the burst inside its side of the layout: right of the copy, or below it on phones.
  float limit=radius*1.12,hold=smoothstep(0.,.3,blast);
  vec2 off=p.xy-at,soft=sign(off)*limit*(1.-exp(-abs(off)/limit));
  p.x=mix(p.x,at.x+soft.x,step(off.x,0.)*hold*(1.-portrait));
  p.y=mix(p.y,at.y+soft.y*.86,hold*portrait);
  p.z=mix(p.z,min(p.z,1.6),portrait);
  angle+=blast*(5.+seed.y*8.);
  axis=normalize(mix(axis,normalize(seed.xyz-.5),min(1.,blast*2.+(1.-arrive))));
  p+=vec3((seed.xy-.5)*5.,3.+seed.z*7.)*(1.-arrive);

  mat3 turn=around(axis,angle);
  float fill=mix(1.012,.93,calm);
  vec3 local=position*vec3(fill,fill,1.9)*step_*mix(.25,1.,arrive);
  n=normalize(mat3(modelMatrix)*mix(vec3(0.,0.,1.),turn*normal,max(max(calm,disc),1.-arrive)*.98+.02));
  world=(modelMatrix*vec4(p+turn*local,1.)).xyz;
  deep=mix(1.,smoothstep(-.95,.5,position.z*1.9),1.-clamp(blast*3.+(1.-arrive)*3.,0.,1.));
  vec3 lime=mix(vec3(.62,.90,.08),vec3(.70,.96,.17),seed.w);
  lime=mix(vec3(.665,.935,.13),lime,calm);
  lime=mix(lime,vec3(.90,1.,.52),(pow(ring,3.)*.55+hand*.5)*calm);
  tint=mix(lime,mix(vec3(.035,.15,.075),vec3(1.),white),disc);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

const create:Create=kit=>{
  const {scene,camera,view,pointer,compact}=kit;
  const box=new RoundedBoxGeometry(1,1,1,1,.09), geometry=new T.InstancedBufferGeometry();
  geometry.index=box.index;
  geometry.setAttribute("position",box.attributes.position);
  geometry.setAttribute("normal",box.attributes.normal);
  const columns=compact?52:116, rows=compact?86:64, count=columns*rows, rand=random(20);
  const cell=new Float32Array(count*2), seed=new Float32Array(count*4);
  for(let i=0;i<count;i++)cell.set([i%columns-(columns-1)/2,Math.floor(i/columns)-(rows-1)/2],i*2);
  for(let i=0;i<seed.length;i++)seed[i]=rand();
  geometry.setAttribute("cell",new T.InstancedBufferAttribute(cell,2));
  geometry.setAttribute("seed",new T.InstancedBufferAttribute(seed,4));
  geometry.instanceCount=count;
  const uniforms={
    time:{value:0},step_:{value:.17},radius:{value:2},burst:{value:0},portrait:{value:0},
    at:{value:new T.Vector2()},size:{value:new T.Vector2(1,1)},pointer:{value:pointer},
  };
  const wall=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,vertexShader,
    fragmentShader:`varying vec3 n,world,tint;varying float deep;
      void main(){
        vec3 N=normalize(n),V=normalize(vec3(0.,0.,12.)-world),L=normalize(vec3(-.45,.75,.8));
        float d=max(dot(N,L),0.);
        vec3 H=normalize(L+V);
        vec3 c=tint*(.52+.62*d);
        c*=mix(.34,1.,deep);
        c+=vec3(1.,1.,.88)*pow(max(dot(N,H),0.),46.)*.34;
        c+=tint*pow(1.-max(dot(N,V),0.),3.)*.3;
        gl_FragColor=vec4(min(c,1.),1.);
      }`,
  }));
  wall.frustumCulled=false;
  scene.add(wall);
  return {
    still:2.7, // Show the assembled logo before the burst.
    resize(){
      uniforms.size.value.set(view.w,view.h);
      uniforms.portrait.value=view.portrait?1:0;
      uniforms.step_.value=Math.max(view.w*1.28/columns,view.h*1.3/rows);
      if(view.portrait){
        uniforms.radius.value=Math.min(view.w*.36,view.h*.18);
        uniforms.at.value.set(0,-view.h*.15);
      }else{
        uniforms.radius.value=Math.min(view.h*.315,view.w*.17);
        uniforms.at.value.set(view.w*.225,view.h*.01);
      }
      // Centre the mark on a tile so it stays symmetrical.
      const step=uniforms.step_.value, at=uniforms.at.value;
      at.set((Math.floor(at.x/step)+.5)*step,(Math.floor(at.y/step)+.5)*step);
    },
    tick(time){
      uniforms.time.value=time;
      // Every nine seconds: wind up, burst, hang in the air, snap back.
      const t=(time+2.5)%9;
      const out=1-Math.pow(1-T.MathUtils.clamp((t-6)/.7,0,1),3), back=T.MathUtils.smootherstep(t,7.1,8.5);
      const windup=-.055*Math.sin(T.MathUtils.clamp((t-5.55)/.45,0,1)*Math.PI);
      uniforms.burst.value=out*(1-back)*(1+.12*Math.sin(Math.max(0,t-6.7)*2))+windup;
      wall.rotation.set(-pointer.y*.09+.03*Math.sin(time*.5),pointer.x*.14+.05*Math.sin(time*.4),0);
      camera.position.z=12-.35*Math.sin(uniforms.burst.value*Math.PI);
    },
  };
};
export default create;
