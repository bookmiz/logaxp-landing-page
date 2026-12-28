import * as T from "three";
import {random, studio, type Create} from "./stage";

// Foil number balloons spell the old year. Its last digit lets go, jets off as it
// deflates, and the new one drops in flat, inflates and shoulders the others aside.

const {clamp, lerp, smoothstep}=T.MathUtils;
type Point=[number,number];
const thick=.35;

const arc=(x:number,y:number,rx:number,ry:number,from:number,to:number):Point[]=>
  Array.from({length:33},(_,i)=>{
    const a=(from+(to-from)*i/32)*Math.PI/180;
    return [x+Math.cos(a)*rx,y+Math.sin(a)*ry];
  });
const six:Point[]=[[.36,.8],[.1,.74],[-.16,.55],[-.36,.24],[-.45,-.08],...arc(0,-.33,.47,.47,170,500)];

/** Centre lines of each numeral, about 1 wide and 1.6 tall. */
const numerals:{lines:Point[][];closed?:boolean}[]=[
  {lines:[arc(0,0,.5,.8,90,450)],closed:true},
  {lines:[[[-.34,.46],[.06,.8],[.06,-.8]]]},
  {lines:[[...arc(0,.34,.47,.46,168,-32),[-.5,-.8],[.54,-.8]]]},
  {lines:[[...arc(0,.4,.42,.4,150,-75),...arc(0,-.35,.48,.45,75,-150)]]},
  {lines:[[[.12,.8],[-.54,-.3],[.58,-.3]],[[.24,.22],[.24,-.8]]]},
  {lines:[[[.46,.8],[-.36,.8],[-.42,.06],...arc(0,-.3,.5,.5,125,-145)]]},
  {lines:[six]},
  {lines:[[[-.52,.8],[.52,.8],[-.14,-.8]]]},
  {lines:[Array.from({length:65},(_,i):Point=>{const a=i/64*Math.PI*2;return [Math.sin(a*2)*.46,Math.cos(a)*.8]})],closed:true},
  {lines:[six.map(([x,y]):Point=>[-x,-y])]},
];

/** Round the corners, run the ends on, then space the points evenly. */
function trace(line:Point[],closed:boolean,count:number){
  let path=line.map(([x,y])=>new T.Vector2(x,y));
  if(closed)path.pop();
  else{
    const last=path.length-1;
    path[0]=path[0].clone().add(path[0].clone().sub(path[1]).setLength(thick*.55));
    path[last]=path[last].clone().add(path[last].clone().sub(path[last-1]).setLength(thick*.55));
    for(let pass=0;pass<4;pass++){
      const next=[path[0]];
      for(let i=0;i<path.length-1;i++){
        const cut=pass?.25:.16;
        next.push(path[i].clone().lerp(path[i+1],cut),path[i].clone().lerp(path[i+1],1-cut));
      }
      next.push(path[path.length-1]);
      path=next;
    }
  }
  if(closed)path.push(path[0].clone());
  const reach=[0];
  for(let i=1;i<path.length;i++)reach.push(reach[i-1]+path[i].distanceTo(path[i-1]));
  const length=reach[reach.length-1];
  let k=0;
  const points=Array.from({length:count},(_,i)=>{
    const s=length*i/(closed?count:count-1);
    while(k<path.length-2 && reach[k+1]<s)k++;
    return path[k].clone().lerp(path[k+1],(s-reach[k])/Math.max(1e-6,reach[k+1]-reach[k]));
  });
  return {points,length};
}

/** Two foil sheets sealed at the edge: puckered along the seam when full, limp and creased when empty. */
function foil(digit:number,along:number,around:number){
  const {lines,closed=false}=numerals[digit];
  const full:number[]=[],limp:number[]=[],index:number[]=[];
  for(const line of lines){
    const {points,length}=trace(line,closed,along), base=full.length/3;
    for(let i=0;i<along;i++){
      const s=length*i/(closed?along:along-1);
      const p=points[i];
      const before=points[closed?(i-1+along)%along:Math.max(0,i-1)], after=points[closed?(i+1)%along:Math.min(along-1,i+1)];
      const way=after.clone().sub(before).normalize();
      const end=closed?1:Math.min(1,Math.min(s,length-s)/(thick*1.05));
      const cap=Math.max(.015,Math.sqrt(1-(1-end)**2));
      for(let j=0;j<around;j++){
        const a=j/around*Math.PI*2,c=Math.cos(a),z=Math.sin(a),edge=Math.abs(c);
        const side=c>0?0:9.7;
        const turn=s*31+Math.sin(s*5.3+side)*3.4+Math.sin(s*13+side*2)*1.7;
        const pucker=(1-Math.abs(Math.sin(turn)))*(.5+.5*Math.sin(s*8.3+side*3)*Math.sin(s*3.1+side));
        const crease=edge**3.2*(1-edge**30);
        const lip=1+.085*edge**26;
        const wide=thick*cap*c*lip*(1-.035*pucker*edge**5);
        const deep=thick*cap*z*(.98-.42*pucker*crease);
        full.push(p.x-way.y*wide,p.y+way.x*wide,deep);
        const flat=thick*cap*c*1.2;
        const fold=.075*Math.sin(s*9+c*2.4)+.05*Math.sin(s*21-c*4+side)+.035*Math.sin(p.x*13+p.y*9);
        limp.push(p.x-way.y*flat,p.y+way.x*flat,z*.045*cap+fold);
      }
    }
    for(let i=0;i<(closed?along:along-1);i++)for(let j=0;j<around;j++){
      const n=(i+1)%along,m=(j+1)%around;
      const [a,b,c,d]=[i*around+j,i*around+m,n*around+j,n*around+m].map(v=>v+base);
      index.push(a,b,c,b,d,c);
    }
  }
  const make=(spots:number[])=>{
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(spots,3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };
  const shape=make(full),empty=make(limp);
  shape.morphAttributes.position=[empty.attributes.position];
  shape.morphAttributes.normal=[empty.attributes.normal];
  empty.dispose();
  return shape;
}

const colors=["#ff1fa8","#2456ff","#ff2b1c","#00b257"];
const letGo=2.9, arrive=5, full=6.1, every=9;
/** A springy 0 to 1. */
const boing=(t:number)=>t<=0?0:1-Math.exp(-5.2*t)*Math.cos(t*11);

const create:Create=kit=>{
  const {scene,camera,renderer,view,pointer,compact,year}=kit;
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.VSMShadowMap;
  scene.environment=studio(kit,"#a9a3b4",[
    {at:[-5,9,8],size:[7,5],color:"#ffffff",power:7},
    {at:[9,3,7],size:[2.2,12],color:"#fff6df",power:6},
    {at:[-11,0,5],size:[1.4,12],color:"#ffffff",power:5},
    {at:[1,-9,6],size:[14,3],color:"#ffc93a",power:2.2},
    {at:[3,3,14],size:[1.1,8],color:"#ffffff",power:3.4},
    {at:[-3,-2,14],size:[6,3.4],color:"#2a2038",power:1},
    {at:[0,13,-3],size:[16,4],color:"#fff4dc",power:3},
  ]);

  const sun=new T.DirectionalLight("#fff4dc",2.2);
  sun.position.set(-3.6,7,9);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(compact?512:1024);
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:24});
  sun.shadow.radius=9;
  sun.shadow.blurSamples=compact?8:14;
  scene.add(sun);
  const wall=new T.Mesh(new T.PlaneGeometry(50,30),new T.ShadowMaterial({color:"#a14d00",opacity:.34}));
  wall.position.z=-1.9;
  wall.receiveShadow=true;
  scene.add(wall);

  const along=compact?240:380, around=compact?28:40;
  const stage=new T.Group();
  scene.add(stage);
  const balloon=(digit:number,color:string)=>{
    const mesh=new T.Mesh(foil(digit,along,around),new T.MeshPhysicalMaterial({
      color,metalness:1,roughness:.17,envMapIntensity:1.2,clearcoat:.6,clearcoatRoughness:.08,
    }));
    mesh.castShadow=true;
    mesh.frustumCulled=false;
    mesh.morphTargetInfluences=[0];
    stage.add(mesh);
    return mesh;
  };
  const was=String(year-1).split("").map(Number), now=String(year).split("").map(Number);
  const slots=now.map((digit,i)=>({
    old:was[i]===digit?undefined:balloon(was[i],"#d9dde6"),
    mesh:balloon(digit,colors[i%4]),
    home:new T.Vector2(), push:new T.Vector2(), speed:new T.Vector2(), tilt:0, spin:0,
  }));

  const dice=random(27), total=compact?170:340;
  const bits=new T.InstancedMesh(new T.PlaneGeometry(.13,.085),new T.MeshStandardMaterial({metalness:.55,roughness:.3,side:T.DoubleSide}),total);
  bits.frustumCulled=false;
  bits.castShadow=true;
  const tints=[...colors,"#ffffff","#ffffff"].map(c=>new T.Color(c));
  const pieces=Array.from({length:total},(_,i)=>{
    bits.setColorAt(i,tints[Math.floor(dice()*tints.length)]);
    const side=i%2?1:-1;
    return {side,wide:side*-(1.5+dice()*10),up:9+dice()*9.5,near:-1+dice()*6.5,late:dice()*.35,drift:dice()*6.3,rate:3+dice()*6,size:.7+dice()*.9};
  });
  scene.add(bits);

  let scale=1,middle=0,last=0;
  const path=new T.CatmullRomCurve3(),spot=new T.Vector3(),dummy=new T.Object3D(),wave=new T.Vector2();

  function kick(at:number,power:number){
    slots.forEach((slot,i)=>{
      if(i===at)return;
      const dx=slot.home.x-slots[at].home.x,dy=slot.home.y-slots[at].home.y,far=Math.hypot(dx,dy);
      slot.speed.x+=dx/far*power/far;
      slot.speed.y+=dy/far*power/far;
      slot.spin-=Math.sign(dx||1)*power*.5/far;
    });
  }

  return {
    still:7.05,
    sharpness:compact?2:1.75,
    resize(){
      const grid=view.portrait;
      scale=grid?Math.min(view.w/3.55,view.h*.445/4.35):Math.min(view.w/6.75,view.h*.575/2.32);
      middle=grid?-view.h*.135:view.h*.098;
      slots.forEach((slot,i)=>slot.home.set(grid?(i%2?.8:-.8):(i-1.5)*1.58,grid?(i<2?1.04:-1.04):0));
      stage.scale.setScalar(scale);
      stage.position.y=middle;
    },
    tick(time,delta){
      const reach=view.w/scale/2, tall=view.h/scale/2;
      const leaving=slots.findIndex(slot=>slot.old);
      if(leaving>=0 && last<letGo && time>=letGo)kick(leaving,5);
      if(leaving>=0 && last<arrive+.42 && time>=arrive+.42)kick(leaving,8.5);
      last=time;
      const hand=wave.set(pointer.x*reach,pointer.y*tall-middle/scale);

      slots.forEach((slot,i)=>{
        // Springs carry every bump, and the pointer nudges whatever it passes.
        if(delta){
          const dx=slot.home.x+slot.push.x-hand.x,dy=slot.home.y+slot.push.y-hand.y,far=Math.hypot(dx,dy)+.001;
          const shove=pointer.lengthSq()>.0004?Math.max(0,1.5-far)*9:0;
          slot.speed.x+=(-slot.push.x*46-slot.speed.x*4.2+dx/far*shove)*delta;
          slot.speed.y+=(-slot.push.y*46-slot.speed.y*4.2+dy/far*shove)*delta;
          slot.push.addScaledVector(slot.speed,delta);
          slot.spin+=(-slot.tilt*38-slot.spin*3.4-dx/far*shove*.5)*delta;
          slot.tilt+=slot.spin*delta;
        }
        const x=slot.home.x+slot.push.x, y=slot.home.y+slot.push.y+.045*Math.sin(time*1.5+i*1.3);
        const lean=slot.tilt+.035*Math.sin(time*1.1+i*2.1)+[-.05,.04,-.03,.06][i%4];
        const yaw=.2*Math.sin(time*.7+i*.9)+pointer.x*.22, pitch=.07*Math.sin(time*.9+i)-pointer.y*.14;

        // The first year floats up from below, one balloon after another.
        const enter=boing(time*.85-.12-i*.13);
        const rise=(1-enter)*(enter>1?-2:-(tall*1.5+1));

        const {old,mesh}=slot;
        if(old){
          const away=time-letGo;
          old.visible=away<2.7;
          if(away<0){
            const swell=smoothstep(away,-1,0),shake=swell*swell;
            old.position.set(x+Math.sin(time*61)*.022*shake,y+rise+Math.sin(time*47)*.016*shake,0);
            old.rotation.set(pitch,yaw,lean+Math.sin(time*53)*.045*shake);
            old.scale.set(1+.07*shake,1+.07*shake,1+.22*shake);
            old.morphTargetInfluences![0]=0;
          }else{
            const k=clamp(away/2.6,0,1);
            path.points=[[x,y,0],[x+.3,y+tall*.55,1.2],[reach*.2,tall*.5,2.2],[-reach*.62,-tall*.1,2.6],[-reach*.2,-tall*.5,3],[reach*.5,-tall*.05,3.1],[reach*.1,tall*.62,2.2],[-reach*.9,tall*1.9,1]]
              .map(([a,b,c])=>new T.Vector3(a,b,c));
            path.getPoint(k**.86,spot);
            old.position.copy(spot);
            old.rotation.set(pitch+Math.sin(away*13)*.5,yaw+away*5.2,lean-away*7.5+Math.sin(away*19)*.35);
            const size=lerp(1,.5,k);
            const flap=1+Math.sin(away*44)*.05;
            old.scale.set(size*flap,size/flap,size);
            old.morphTargetInfluences![0]=smoothstep(k,.05,.95)*.86;
          }
          // The replacement flops down flat, then fills with air.
          const drop=time-arrive;
          mesh.visible=drop>0;
          const land=boing(drop*1.05),fill=smoothstep(drop,.32,full-arrive);
          const pop=drop>.32?Math.exp(-(drop-.32)*3)*Math.sin((drop-.32)*17):0;
          mesh.position.set(x,y+(1-land)*tall*2.1,0);
          mesh.rotation.set(pitch+(1-fill)*.55*Math.sin(drop*9),yaw+(1-fill)*.7,lean+(1-fill)*.5*Math.sin(drop*7+1));
          mesh.scale.set(1+pop*.13,1-pop*.11,1+pop*.3);
          mesh.morphTargetInfluences![0]=1-fill;
        }else{
          mesh.position.set(x,y+rise,0);
          mesh.rotation.set(pitch,yaw,lean+(1-enter)*(i%2?.7:-.7));
          mesh.scale.setScalar(1);
        }
        // Now and then the whole year does a wave.
        const beat=time-full-every;
        if(beat>0){
          const part=(beat%every)-i*.16;
          if(part>0 && part<1.7){
            const roll=smoothstep(part,.12,1.35);
            mesh.rotation.y+=roll*Math.PI*2;
            mesh.position.y+=Math.sin(clamp(part/1.45,0,1)*Math.PI)*.34;
            mesh.position.z+=Math.sin(clamp(part/1.45,0,1)*Math.PI)*.8;
          }
        }
      });

      // Two confetti cannons fire from the lower corners when the year is complete.
      const shot=time-full+.35, age=shot<0?-1:shot%every;
      const w=view.w/2,h=view.h/2;
      pieces.forEach((piece,i)=>{
        const t=age-piece.late;
        dummy.scale.setScalar(t>0?piece.size:0);
        if(t>0){
          const spent=(1-Math.exp(-1.9*t))/1.9;
          const sway=Math.sin(t*piece.rate*.6+piece.drift);
          dummy.position.set(
            piece.side*w*1.04+piece.wide*(view.portrait?.36:1)*spent+sway*.28*Math.min(1,t),
            -h*.72+piece.up*spent-1.5*Math.max(0,t-spent),
            piece.near*spent*.5+.3);
          dummy.rotation.set(t*piece.rate+piece.drift,t*piece.rate*.7,sway+piece.drift);
        }
        dummy.updateMatrix();
        bits.setMatrixAt(i,dummy.matrix);
      });
      bits.instanceMatrix.needsUpdate=true;
      camera.position.x=pointer.x*.35;
      camera.position.y=pointer.y*.2;
      camera.lookAt(0,0,0);
    },
  };
};
export default create;
