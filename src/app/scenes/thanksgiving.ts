import * as T from "three";
import {random, type Create} from "./stage";

// Backlit leaves carried on one long gust, from out of focus to close enough to touch.

function leaves() {
  const canvas=document.createElement("canvas"), cell=512;
  canvas.width=cell*4;canvas.height=cell;
  const ctx=canvas.getContext("2d",{willReadFrequently:true})!;
  // Red stores the vein pattern, green the distance from the stem, alpha the outline.
  const maple=[[0,-215],[26,-150],[62,-172],[58,-92],[118,-142],[126,-108],[196,-112],[168,-62],[206,-34],[128,8],[140,44],[62,36],[14,72]];
  const oak=[[0,-218],[34,-196],[40,-150],[78,-140],[82,-98],[52,-78],[96,-52],[92,-4],[50,4],[80,38],[66,82],[30,88],[12,128]];
  const veins=[
    [[0,-205],[112,-128],[190,-104],[122,24]],
    [[0,-205],[70,-128],[84,-42],[66,48]],
    [[0,-200],[66,-110],[88,-40],[70,40]],
    [[0,-200],[40,-150],[50,-80],[44,0]],
  ];
  for(let k=0;k<4;k++){
    ctx.save();
    ctx.beginPath();ctx.rect(k*cell,0,cell,cell);ctx.clip();
    ctx.translate(k*cell+cell/2,cell/2+14);
    const outline=new Path2D();
    if(k<2){
      const side=k?oak:maple, all=[...side,...side.slice(1).reverse().map(([x,y])=>[-x,y])];
      const mid=(a:number[],b:number[])=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(k){
        const first=mid(all[all.length-1],all[0]);outline.moveTo(first[0],first[1]);
        all.forEach((p,i)=>{const m=mid(p,all[(i+1)%all.length]);outline.quadraticCurveTo(p[0],p[1],m[0],m[1])});
      }else all.forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));
    }else{
      const w=k===2?168:92;
      outline.moveTo(0,-214);outline.bezierCurveTo(w,-120,w,40,0,120);outline.bezierCurveTo(-w,40,-w,-120,0,-214);
    }
    outline.closePath();
    const base=k?118:66;
    ctx.fillStyle="#5080ff";ctx.fill(outline);
    ctx.lineJoin="round";ctx.strokeStyle="#5080ff";ctx.lineWidth=7;ctx.stroke(outline);
    ctx.save();ctx.clip(outline);
    ctx.lineCap="round";
    const line=(x:number,y:number,width:number,from=base)=>{
      ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(0,from);ctx.quadraticCurveTo(x*.35,(from+y)/2+8,x,y);ctx.stroke();
    };
    ctx.strokeStyle="#e080ff";
    line(0,-210,8);
    veins[k].slice(1).forEach(([x,y],i)=>{
      const from=k===0?base:base-(veins[k].length-1-i)*62;
      line(x,y,5,from);line(-x,y,5,from);
    });
    ctx.strokeStyle="#9080ff";
    for(let i=0;i<9;i++){const y=base-24-i*26;line(150,y-72,2,y);line(-150,y-72,2,y)}
    ctx.restore();
    ctx.strokeStyle="#c080ff";ctx.lineWidth=9;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(0,base-6);ctx.quadraticCurveTo(4,base+50,18,Math.min(226,base+112));ctx.stroke();
    ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;
  map.premultiplyAlpha=false;
  return map;
}

const create:Create=kit=>{
  const {scene,view,pointer,compact}=kit;
  const count=compact?90:210, rand=random(1125);
  const sheet=new T.PlaneGeometry(1,1,6,6), geometry=new T.InstancedBufferGeometry();
  geometry.index=sheet.index;
  geometry.setAttribute("position",sheet.attributes.position);
  geometry.setAttribute("uv",sheet.attributes.uv);
  // Far to near, so blurred edges blend in the right order.
  const depth=Array.from({length:count},()=>{const r=rand();return r<.93?-8+r/.93*10.5:3.6+(r-.93)/.07*3.4}).sort((a,b)=>a-b);
  const lane=new Float32Array(count*4), trait=new Float32Array(count*4);
  depth.forEach((z,i)=>{
    lane.set([rand(),rand()+rand()-1,z,rand()],i*4);
    trait.set([Math.floor(rand()*4),rand(),rand(),rand()],i*4);
  });
  geometry.setAttribute("lane",new T.InstancedBufferAttribute(lane,4));
  geometry.setAttribute("trait",new T.InstancedBufferAttribute(trait,4));
  geometry.instanceCount=count;
  const uniforms={time:{value:0},flow:{value:0},map:{value:kit.own(leaves())},size:{value:new T.Vector2(1,1)},portrait:{value:0},pointer:{value:pointer}};
  const gust=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 lane,trait;uniform float time,flow,portrait;uniform vec2 size,pointer;
      varying vec2 vUv;varying vec3 n,world;varying float kind,tone,blur,a;
      mat3 spin(vec3 r){vec3 c=cos(r),s=sin(r);
        return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);}
      void main(){
        float near=step(3.,lane.z);
        float life=fract(lane.x+flow*(.022+.016*lane.w)*mix(1.,1.7,near));
        float reach=1.+max(0.,-lane.z)*.085;
        // The gust enters low on the right, climbs, and sweeps across the top.
        float u=life*2.-1.;
        vec2 wide=vec2(mix(.62,-.66,life)+.10*sin(life*9.+lane.w*2.),-.40+.86*smoothstep(0.,.66,life)-.16*life*life);
        vec2 tall=vec2(.34*sin(life*7.5+.4)+u*-.18,-.5+.54*life);
        vec2 path=mix(wide,tall,portrait);
        float spread=mix(.13+.10*(1.-life),.12,portrait);
        vec3 at=vec3(path*size*reach,lane.z);
        at.y+=lane.y*spread*size.y*reach*1.5;at.x+=(lane.w-.5)*.16*size.x;
        if(near>.5)at=vec3(mix(.62,-.7,life)*size.x*.75,mix(-.42,.42,trait.w)*size.y*mix(.55,.3,portrait)-portrait*size.y*.09+sin(life*6.+lane.w*9.)*.3,lane.z);
        at.xy+=pointer*vec2(-.3,-.2)*(1.+lane.z*.12);
        at.y+=.2*sin(time*1.6+lane.w*30.);
        float s=(.62+.75*trait.y*trait.y+step(.9,trait.y)*.5)*mix(1.,.62,portrait);
        vec3 p=position*s;
        float curl=(.9+trait.z*1.5)*(.8+.2*sin(time*1.4+trait.w*20.));
        p.z=(position.x*position.x*curl+position.y*position.y*.7*(trait.w-.3))*s;
        vec3 normal_=normalize(vec3(-2.*position.x*curl,-1.4*position.y*(trait.w-.3),1.));
        mat3 r=spin(vec3(flow*(.2+.42*trait.y)+trait.w*20.,flow*(.16+.36*trait.z)+lane.w*20.,flow*.2*(trait.w-.5)+trait.z*20.));
        n=r*normal_;world=at+r*p;
        vUv=uv;kind=trait.x;tone=trait.w;
        blur=lane.z>3.?1.:clamp((abs(lane.z-.4)-2.4)*.16,0.,1.);
        a=smoothstep(0.,.07,life)*smoothstep(1.,.9,life)*(lane.z>3.?.66:1.);
        // Keep the copy clear.
        a*=mix(mix(.0,1.,smoothstep(-.12,.10,max(world.x/size.x+.12,(world.y/size.y-.12)*1.4))),1.,portrait);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`uniform sampler2D map;varying vec2 vUv;varying vec3 n,world;varying float kind,tone,blur,a;
      vec4 leaf(vec2 q,float bias){return texture2D(map,vec2((kind+clamp(q.x,.012,.988))/4.,clamp(q.y,.01,.99)),bias);}
      void main(){
        // Out-of-focus leaves are spread over a disc, the way a lens does it.
        vec4 m=leaf(vUv,0.);
        float shape=smoothstep(.35,.65,m.a);
        if(blur>.05){
          m=vec4(0.);
          for(int i=0;i<20;i++){
            float k=float(i);
            m+=leaf(vUv+vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/20.)*blur*.115,blur*2.2);
          }
          m/=20.;shape=m.a*smoothstep(0.,.06,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)));
        }
        if(shape*a<.004)discard;
        vec3 rust=vec3(.70,.17,.05),amber=vec3(.95,.52,.09),wine=vec3(.47,.06,.09),gold=vec3(.98,.73,.24);
        vec3 c=tone<.33?mix(rust,amber,tone*3.):tone<.66?mix(amber,gold,tone*3.-1.):mix(wine,rust,tone*3.-2.);
        c=mix(c,c*vec3(1.12,.72,.5),smoothstep(.35,.0,length(vUv-vec2(.5,.36)))*.5);
        vec3 N=normalize(n),V=normalize(vec3(0.,0.,12.)-world),L=normalize(vec3(5.,3.4,-3.)-world*.4);
        float back=max(0.,-dot(N,L)*sign(dot(N,V))),front=max(0.,dot(N,L)*sign(dot(N,V)));
        float vein=smoothstep(.36,.85,m.r/max(m.a,.01));
        vec3 lit=c*(.46+.42*front)+c*vec3(1.35,1.02,.6)*back*1.05;
        lit=mix(lit,lit*1.25+vec3(.10,.06,.01),vein*.65);
        float edge=pow(1.-abs(dot(N,V)),3.);
        lit+=vec3(1.,.76,.4)*edge*.28;
        // Speckle and uneven ripening, then a soft shoulder so reds keep their detail.
        vec2 g=vUv*9.+tone*50.;
        float ripe=sin(g.x+sin(g.y*1.3)*1.7)*sin(g.y+sin(g.x*.9)*1.4);
        lit*=1.+ripe*.13;lit.g+=max(ripe,0.)*.05;
        lit=mix(lit,1.-exp(-lit*1.35),.75);
        lit=mix(lit,vec3(.99,.80,.52),smoothstep(-1.,-8.5,world.z)*.58);
        gl_FragColor=vec4(lit,shape*a);
      }`,
  }));
  gust.frustumCulled=false;
  scene.add(gust);
  let flow=26;
  return {
    still:6,
    resize(){
      uniforms.size.value.set(view.w,view.h);
      uniforms.portrait.value=view.portrait?1:0;
    },
    tick(time,delta){
      // Opens on a strong gust, then the wind keeps rising and dropping.
      const wind=1.7+1.5*Math.pow(.5+.5*Math.sin(time*.55-.6),3)+5*Math.exp(-time*1.1);
      flow+=delta*wind;
      uniforms.time.value=time;uniforms.flow.value=flow;
    },
  };
};
export default create;
