// Validate addresses used by the narrow strip at the waterline on an
// isolated gradient. The centre pixel of the screen ranges from the far
// corners of the gallery to the deepest point of the water.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {resolve} from 'node:path';

const o=JSON.parse(process.argv[2]||'{}');
const soft=!!o.soft,dir=resolve(o.dir||'qa/lens-result');
const args=['--disable-dev-shm-usage','--mute-audio'];
if(soft)args.push('--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader');
else args.push('--enable-gpu','--use-angle=gl','--ignore-gpu-blocklist');
const executablePath=process.env.CHROME||'/usr/bin/google-chrome';
const source=fs.readFileSync('src/water.js','utf8');
const bounded=source.match(/lip\)\*(tanh\(.+\))\n/)[1];
assert(bounded.includes('clamp(port*430.'));
const b=await chromium.launch({executablePath,args,headless:true});
try{
 const p=await b.newPage({offline:true,viewport:{width:520,height:512}});
 const data=await p.evaluate(bounded=>{
   const canvas=document.createElement('canvas');
   canvas.width=8192;canvas.height=1;
   const gl=canvas.getContext('webgl2',{antialias:false});
   const info=gl.getExtension('WEBGL_debug_renderer_info');
   function compile(type,text){
     const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+text);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;
   }
   let out={gpu:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
   const vertex=compile(gl.VERTEX_SHADER,`
     void main(){
       gl_Position=vec4(float(gl_VertexID==2)*4.-1.,float(gl_VertexID==1)*4.-1.,0.,1.);
     }`);
   for(const method of ['original','bounded']){
     const f=compile(gl.FRAGMENT_SHADER,`
     out vec4 color;
     float peak(float x){return exp(-x*x);}
     uniform float scale;
     void main(){
       float p=(gl_FragCoord.x-4096.)/4096.;
       float port=sign(p)*p*p*scale;
       float meniscus=peak(port/.0088),lip=peak((port+.001)/.0024);
       float wave=tanh(${method==='original'?'port*430.':bounded.slice(5,-1)});
       float streak=(.081*meniscus-.061*lip)*wave;
       float site=.5+streak;
       color=vec4(float(isnan(wave)),float(isnan(site)),site*4.-1.5,1.);
     }`);
     const pg=gl.createProgram();gl.attachShader(pg,vertex);gl.attachShader(pg,f);gl.linkProgram(pg);
     if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
     const scale=32;gl.useProgram(pg);gl.uniform1f(gl.getUniformLocation(pg,'scale'),scale);
     gl.drawArrays(gl.TRIANGLES,0,3);
     const data=new Uint8Array(8192*4);gl.readPixels(0,0,8192,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
     const r=out[method]={count:8192,nan:0,site:0,errors:0,missing:0,nearest:100,max:0,code:gl.getError()};
     for(let j=0;j<8192;j++){
       const k=4*j,a=(.5+j-4096)/4096,t=a*Math.abs(a)*scale;
       const bell=q=>Math.exp(-q*q);
       const expect=(.081*bell(t/.0088)-.061*bell((t+.001)/.0024))*Math.tanh(t*430);
       const err=Math.abs(data[k+2]-(.5+4*expect)*255);
       if(!data[k+3])r.missing++;
       if(data[k]>128)r.nan++;
       if(data[k+1]>128)r.site++;
       if(err>1.2||data[k+1]>128){
          r.errors++;r.nearest=Math.min(r.nearest,Math.abs(t));
       }
       r.max=Math.max(err,r.max);
     }
   }
   return out;
 },bounded);
 data.browser=b.version();console.log(data);
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/diagnostic.json',JSON.stringify(data,null,2));
 if(soft)assert(/swiftshader/i.test(data.gpu));
 assert(!data.bounded.errors&&!data.bounded.code&&!data.bounded.missing);
}finally{await b.close()}
