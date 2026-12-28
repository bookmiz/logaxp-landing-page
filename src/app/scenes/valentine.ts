import * as T from "three";
import {screen, type Create} from "./stage";

// One liquid heart. Droplets pull away, circle it and melt back in.

const fragmentShader=`
precision highp float;
varying vec2 vUv;
uniform float time,scale,pixel;uniform vec2 size,at,pointer;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){
  vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1./l2;
  vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 w=pa*l2-ba*y;float x2=dot(w,w),y2=y*y*l2,z2=z*z*l2;
  float k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;
  if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;
  return(sqrt(x2*a2*il)+y*rr)*il-r1;
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 drop1,drop2,drop3,drop4;float beat;
float map(vec3 p){
  vec3 q=p;
  q.xz*=rot(.62*sin(time*.8)+pointer.x*.8);q.yz*=rot(-.1+.1*sin(time*.6)-pointer.y*.4);
  q/=beat;
  q+=.03*sin(q.yzx*4.2+time*vec3(2.1,1.8,2.4));
  q.z*=1.08;
  float left=cone(q,vec3(-.47,.34,0.),vec3(-.02,-.86,0.),.565,.1);
  float right=cone(q,vec3(.47,.34,0.),vec3(.02,-.86,0.),.565,.1);
  float d=smin(left,right,.3)*beat;
  d=smin(d,length(p-drop1)-.2,.36);
  d=smin(d,length(p-drop2)-.13,.3);
  d=smin(d,length(p-drop3)-.155,.32);
  d=smin(d,length(p-drop4)-.085,.24);
  return d*.86;
}
float box(vec3 r,vec3 dir,vec2 s,float soft){
  vec3 f=normalize(dir),u=normalize(cross(vec3(0.,1.,.01),f)),v=cross(f,u);
  float k=dot(r,f);vec2 h=vec2(dot(r,u),dot(r,v))/max(k,.001);
  vec2 e=smoothstep(s+soft,s-soft,abs(h));return k>0.?e.x*e.y:0.;
}
vec3 room(vec3 r){
  vec3 c=mix(vec3(.30,.0,.07),vec3(1.,.42,.47),smoothstep(-.5,1.,r.y));
  c+=vec3(1.,.96,.93)*1.7*box(r,vec3(-.75,.8,.85),vec2(.24,.52),.05);
  c+=vec3(1.,.82,.76)*1.5*box(r,vec3(1.3,.25,.5),vec2(.10,1.),.04);
  c+=vec3(1.,.5,.33)*.9*box(r,vec3(.1,-1.,.4),vec2(.9,.25),.2);
  return c;
}
void main(){
  vec2 uv=(vUv-.5)*size-at;uv/=scale;
  if(dot(uv,uv)>6.){gl_FragColor=vec4(0.);return;}
  float t=time*.85;
  drop1=vec3(cos(t)*1.5,sin(t*1.3)*.95,sin(t)*1.05);
  drop2=vec3(cos(-t*1.24+2.)*1.7,.35+sin(t*1.1)*.85,sin(-t*1.24+2.)*.7);
  drop3=vec3(cos(t*.86+4.)*1.52,-.35+sin(t*.9+1.)*.8,sin(t*.86+4.)*.9);
  drop4=vec3(cos(-t*1.6+5.)*1.75,sin(t*1.7+3.)*1.,sin(-t*1.6+5.)*.6);
  float pulse=mod(time,1.7);
  beat=(1.-exp(-time*4.)*cos(time*9.))*(1.+.085*exp(-pulse*7.)*sin(pulse*16.)+.06*exp(-max(0.,pulse-.32)*7.)*sin(max(0.,pulse-.32)*16.));
  beat=max(beat,.05);
  vec3 eye=vec3(uv*.35,6.),ray=normalize(vec3(uv,0.)-eye*vec3(1.,1.,1.));
  float s=4.,near=9.;bool hit=false;
  for(int i=0;i<80;i++){
    float d=map(eye+ray*s);
    near=min(near,d);
    if(d<.0012){hit=true;break;}
    s+=d;if(s>8.2)break;
  }
  float cover=hit?1.:smoothstep(pixel*1.6,0.,near);
  if(cover<=0.){gl_FragColor=vec4(0.);return;}
  vec3 p=eye+ray*s;vec2 e=vec2(.0018,-.0018);
  vec3 n=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
  float facing=max(dot(n,-ray),0.),fresnel=pow(1.-facing,3.2);
  // Light travels further through the thin parts, so they glow.
  float thick=clamp(-map(p-n*.5)*2.2,0.,1.);
  vec3 body=mix(vec3(1.,.13,.22),vec3(.86,.0,.15),thick);
  body*=.60+.55*max(dot(n,normalize(vec3(-.5,.8,.7))),0.);
  vec3 inner=room(refract(ray,n,.7));
  vec3 c=body*.86+body*inner*.38;
  c=mix(c,room(reflect(ray,n)),.17+.45*fresnel);
  c+=vec3(1.,.22,.30)*fresnel*.42;
  c+=vec3(1.)*pow(max(dot(reflect(ray,n),normalize(vec3(-.5,.7,.75))),0.),190.)*.9;
  c=min(c,1.);
  gl_FragColor=vec4(c*cover,cover);
}`;

const create:Create=kit=>{
  const {scene,view,pointer}=kit;
  const uniforms={time:{value:0},scale:{value:1},pixel:{value:.01},size:{value:new T.Vector2(1,1)},at:{value:new T.Vector2()},pointer:{value:pointer}};
  const heart=screen(fragmentShader,uniforms,true);
  (heart.material as T.ShaderMaterial).blending=T.NoBlending;
  scene.add(heart);
  return {
    still:2,
    sharpness:1.5,
    resize(){
      uniforms.size.value.set(view.w,view.h);
      if(view.portrait){
        uniforms.scale.value=Math.min(view.w/3.5,view.h*.165);
        uniforms.at.value.set(0,-view.h*.17);
      }else{
        uniforms.scale.value=Math.min(view.h*.3,view.w*.16);
        uniforms.at.value.set(-view.w*.235,view.h*.045);
      }
    },
    tick(time){
      uniforms.time.value=time;
      uniforms.pixel.value=view.h/kit.renderer.domElement.height/uniforms.scale.value;
    },
  };
};
export default create;
