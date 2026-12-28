import * as T from "three";
import {screen, type Create} from "./stage";

// The whole hero becomes green and white silk, gathered at the sides and open for the message.

const fragmentShader=`
precision highp float;
varying vec2 vUv;uniform float time,portrait;uniform vec2 size,pointer;
float fold(vec2 p){
  float t=time*.62;
  p.x+=.42*sin(p.y*.62+t)+.13*sin(p.y*1.45-t*1.3+p.x*.5);
  p.x+=pointer.x*.5*exp(-dot(p-pointer*size*.5,p-pointer*size*.5)*.12);
  float side=smoothstep(.13,.42,abs(p.x)/size.x);
  float broad=sin(p.x*1.25+t*1.2+sin(p.y*.4)*.7)*.3;
  float deep=sin(p.x*3.4-t*1.7+p.y*.55+sin(p.y*.8+t)*.6);
  float fine=sin(p.x*7.6+t*2.1-p.y*.9+sin(p.x*1.7)*1.4);
  deep=sign(deep)*pow(abs(deep),.82);
  // Wind crosses the cloth as a travelling swell.
  float swell=exp(-pow(fract(p.x/size.x*.5+p.y*.035-time*.11)*7.-3.5,2.));
  return broad*mix(.42,1.,side)+deep*mix(.05,.26,side)*(1.+swell*.5)+fine*mix(.008,.06,side)+swell*mix(.09,.42,side);
}
void main(){
  vec2 p=(vUv-.5)*size;
  float e=.012,h=fold(p);
  vec2 g=vec2(fold(p+vec2(e,0.))-h,fold(p+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-g*.8,1.));
  // On phones the curtain opens at the top, where the copy sits.
  float open=mix(.262,mix(.29,.462,smoothstep(.05,.66,vUv.y)),portrait);
  // The curtain sweeps open, overshoots and settles.
  open*=1.-.42*exp(-time*1.7)*cos(time*3.4+p.y*.35);
  float sway=.085*sin(p.y*.75+time*.8)+.032*sin(p.y*2.1-time*1.25)+g.x*.012;
  float x=abs(p.x+sway*2.2)/size.x;
  float green=smoothstep(open-.0015,open+.0015,x);
  vec3 cloth=mix(vec3(.985,.99,.97),vec3(0.,.50,.29),green);
  vec3 light=normalize(vec3(-.55,.42,.72)),half_=normalize(light+vec3(0.,0.,1.));
  float diffuse=dot(n,light)*.5+.5;
  float shade=smoothstep(.28,.98,diffuse);
  vec3 dark=mix(vec3(.70,.79,.74),vec3(0.,.155,.10),green);
  vec3 c=mix(dark,cloth,shade);
  // Satin catches light along the thread, across the fold.
  float along=dot(half_,normalize(vec3(g.x*.25,1.,0.)));
  float gleam=pow(max(0.,1.-along*along),6.)*pow(max(dot(n,half_),0.),26.);
  c+=mix(vec3(.10),vec3(.42,.86,.50)*.62,green)*gleam;
  float rim=pow(1.-n.z,1.7);
  c+=mix(vec3(-.03,.0,-.02),vec3(.10,.42,.20),green)*rim*.7;
  float weave=sin(gl_FragCoord.x*1.7+gl_FragCoord.y*.4)*sin(gl_FragCoord.y*1.9);
  c+=weave*.008;
  c*=1.-.32*green*smoothstep(open+.03,open,x);
  c*=1.-.09*(1.-green)*smoothstep(open-.035,open,x);
  gl_FragColor=vec4(c,1.);
}`;

const create:Create=({scene,view,pointer})=>{
  const uniforms={time:{value:0},portrait:{value:0},size:{value:new T.Vector2(1,1)},pointer:{value:pointer}};
  scene.add(screen(fragmentShader,uniforms));
  return {
    still:6,
    sharpness:1.5,
    resize(){
      uniforms.size.value.set(view.w,view.h);
      uniforms.portrait.value=view.portrait?1:0;
    },
    tick(time){uniforms.time.value=time},
  };
};
export default create;
