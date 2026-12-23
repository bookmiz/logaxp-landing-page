// Run from the project root with Node and ffmpeg. Deterministic, silent, seamless 12 s loop.
import {spawn,spawnSync} from "node:child_process";
import {once} from "node:events";
const width=1440,height=480, frames=288;
const {sin,cos,PI,sqrt,max,min,floor}=Math;
let seed=1776;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
const dots=[];
// Read the brand artwork directly so the letters retain their original proportions.
const raster=spawnSync("ffmpeg",["-v","error","-i","public/logo-light.png","-vf","scale=1200:247","-pix_fmt","rgba","-f","rawvideo","pipe:1"],{maxBuffer:2000000});
if(raster.status!==0)throw Error(raster.stderr.toString());
const targets=[];
for(let x=0;x<1200;x++)for(let y=0;y<247;y++){
  const i=(y*1200+x)*4;
  if(raster.stdout[i+3]>140 && raster.stdout[i+2]<125)
    targets.push({x:x-600,y:y-123,ink:raster.stdout[i+1]<100});
}
// Sample the two rounded arms and diamond of the LogaXP emblem.
for(let i=0;i<49500;i++){
  let x,y;
  do {
    x=random()*420-210; y=random()*366-183;
    const a=Math.abs(x),b=Math.abs(y+95);
    const u=max(0,min(150,(a+134-y)/2));
    if((a-u)**2+(y-134+u)**2<39**2 || (a+b<66 && max(a,b)<60)) break;
  }while(true);
  const lane=random(), t=random();
  dots.push({x,y,lane,t,z:random()-.5,rad:.65+random()**3*2.3,shade:random()});
}
dots.sort((a,b)=>a.x-b.x);
const pixels=Buffer.alloc(width*height*3);
function point(x,y,r,opacity,shade,ink){
  const dx=113+shade*55+80*ink,dy=22+shade*49+155*ink,dz=230-shade*32;
  for(let j=max(0,floor(y-r));j<=min(height-1,y+r);j++){
    for(let k=max(0,floor(x-r));k<=min(width-1,x+r);k++){
      const d=(j-y)**2+(k-x)**2;
      if(d>=r*r)continue;
      const a=opacity*min(1,(r*r-d)/r),i=(j*width+k)*3;
      pixels[i]+=(255-dx-pixels[i])*a;
      pixels[i+1]+=(255-dy-pixels[i+1])*a;
      pixels[i+2]+=(255-dz-pixels[i+2])*a;
    }
  }
}
const ff=spawn("ffmpeg",["-loglevel","error","-y","-f","rawvideo","-pixel_format","rgb24","-video_size",width+"x"+height,"-framerate","24","-i","pipe:0","-an","-vcodec","libx264","-vf","gblur=sigma=0.58","-pix_fmt","yuv420p","-threads","4","-preset","medium","-crf","25","-movflags","+faststart","public/videos/logaxp-flow.mp4"],{stdio:["pipe","ignore","inherit"]});
for(let frame=0;frame<frames;frame++){
  pixels.fill(255);
  const a=2*PI*frame/frames;
  for(let i=0;i<dots.length;i++){
    const d=dots[i],s=i/dots.length, v=d.lane;
    const u=s*.86+d.t*.14;
    const target=targets[floor(s*targets.length)];
    const flow=(u-.5)*10+a, angle=flow+v*3.1;
    const z=cos(angle);
    const X=width*(.5+(u-.5)*1.32)+65*cos(angle*2);
    const Y=240+75*sin(flow-1.4)+94*sin(angle+flow)+48*(v-.5)*cos(a+flow);
    // Two timed formations with a ribbon of free particles flowing through both.
    const phase=a-.68*(s-.5)+.18*d.z;
    const word=ease((cos(phase)+.04)*1.92);
    const symbol=ease((-cos(phase)-.44)*2.7);
    const formation=i%7===0 ? 0 : word+symbol;
    const arc=formation*(1-formation);
    const x=X*(1-formation)+formation*(720+word*target.x+symbol*d.x+14*sin(a*2)+6*d.z*z)+arc*330*sin(angle);
    const y=Y*(1-formation)+formation*(240+word*target.y+symbol*d.y+8*sin(2*a+4*s)+3*d.z)+arc*270*cos(angle);
    const edge=ease(min(x,width-x)/110)*ease(min(y,height-y)/68);
    const light=.5+.5*cos(5*flow-7*v);
    const ink=target.ink?word*formation:0;
    point(x,y,d.rad*(.88+.2*z+.29*formation),edge*(.22+.22*light+.47*formation),.12+.5*d.shade+.33*(1-light),ink);
  }
  if(!ff.stdin.write(Buffer.from(pixels)))await once(ff.stdin,"drain");
}
ff.stdin.end();
const [code]=await once(ff,"close");
if(code)process.exit(code);

const poster=spawnSync("ffmpeg",["-y","-loglevel","error","-i","public/videos/logaxp-flow.mp4","-frames:v","1","public/images/logaxp-flow.webp"]);
if(poster.status!==0)throw Error(poster.stderr.toString());
