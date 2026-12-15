/* Projective texture registration. Measurements use pixels at the face of the
   tube. Recessed planes sit behind that reference, buttons sit in front.
   A short lateral camera track reveals the edges without losing the printed
   legends on the glass of the deck. */
(() => {
 'use strict';
 window.chassis237=(scene,D)=>{
   const T=THREE,depth=z=>(D-z)/D;
   const root=new T.Group();
   const texture=new T.TextureLoader().load(window.Room237,()=>{root.visible=true;document.body.classList.add('modelled')});
   root.visible=false;scene.add(root);
   const amber={value:new T.Vector3(.7,.7,.76)}, on={value:0.};
   const shell=new T.ShaderMaterial({
    uniforms:{map:{value:texture},amber,on},
    vertexShader:`
    varying vec2 st;
    varying vec3 n;
    varying vec3 w;
    void main(){
      st=uv;n=normalMatrix*normal;
      vec4 p=modelViewMatrix*vec4(position,1.);
      w=p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`
    uniform sampler2D map;
    uniform vec3 amber;
    uniform float on;
    varying vec2 st;
    varying vec3 n;
    varying vec3 w;
    void main(){
      vec3 c=texture2D(map,st).rgb;
      vec2 px=st*vec2(1672.,941.);
      vec3 v=normalize(-w);
      float lum=dot(c,vec3(.299,.587,.114));
      float rim=pow(1.-clamp(dot(v,normalize(n)),0.,1.),2.);
      vec2 dst=max(abs(px-vec2(640.,598.))-vec2(298.,227.),0.);
      float spill=on*exp(-length(dst)*.014)*(.03+.25*lum);
      c+=amber*spill;
      c+=.02*rim*vec3(.86,.7,.52);
      gl_FragColor=vec4(c,1.);
    }`
   });
   function quad(name,x0,y0,x1,y1,z,bevel=0,thick=0){
     const group=new T.Group(),k=depth(z),x=(x0+x1)/2,y=(y0+y1)/2;
     group.position.set((x-640)*k,(343-y)*k,z);group.name=name;
     let vertices=[],uv=[],indices=[];
     let rings=[[x0,y0,x1,y1,z]];
     if(bevel)rings=[[x0,y0,x1,y1,z-thick],[x0+bevel,y0+bevel,x1-bevel,y1-bevel,z]];
     for(const [x0,y0,x1,y1,d] of rings){
       for(const [a,b] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]){
         vertices.push((a-640)*depth(d)-group.position.x,(343-b)*depth(d)-group.position.y,d-z);
         uv.push(a/1672,1-b/941)
       }
     }
     if(bevel){
       for(let i=0;i<4;i++){
         const j=(i+1)%4;
         indices.push(i,i+4,j,j,i+4,j+4)
       }
     }
     const j=bevel?4:0;
     indices.push(j,j+2,j+1,j,j+3,j+2);
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     geo.setIndex(indices);geo.computeVertexNormals();
     group.add(new T.Mesh(geo,shell));root.add(group);return group
   }
   quad('Walnut enclosure',246,23,1196,662,-52,17,63);
   quad('Black glass surround',276,50,1001,629,-46,6,3);
   quad('Aluminum escutcheon',1004,55,1168,629,1,10,16);
   quad('Louvered speaker',1010,381,1156,554,6,4,3);
   quad('Videocassette deck',286,675,1159,811,-14,5,13);
   quad('Cassette door',399,698,786,771,-3,6,8);
   const controls=[];
   function key(name,x0,y0,x1,y1,z){
     const p=quad(name,x0,y0,x1,y1,z,3,5);
     controls.push([p,name,z])
   }
   key('power',1109,571,1132,594,13);
   key('eject',317,740,360,769,7);
   ['rewind','play','forward','stop','pause'].forEach((k,i)=>key(k,822+58*i,761,875+58*i,798,7));
   function dial(x,y,z){
     const group=new T.Group(),k=depth(z);
     group.position.set((x-640)*k,(343-y)*k,z);root.add(group);
     const geo=new T.CircleGeometry(35*k,80),uv=geo.attributes.uv;
     for(let i=0;i<uv.count;i++)uv.setXY(i,(x+(uv.getX(i)-.5)*70)/1672,1-(y-(uv.getY(i)-.5)*70)/941);
     const cap=new T.Mesh(geo,shell);
     const base=new T.Mesh(new T.CylinderGeometry(34.9*k,36.6*k,9,80,1,true),new T.MeshBasicMaterial({color:0x170e09}));
     base.rotation.x=Math.PI/2;base.position.z=-4.6;
     cap.position.z=.25;
     group.add(base,cap);return group
   }
   const upper=dial(1085,159,34),lower=dial(1085,301,31);
   const damp=(obj,target)=>obj.rotation.z+=Math.atan2(Math.sin(target-obj.rotation.z),Math.cos(target-obj.rotation.z))*.48;
   let targetX=0,targetY=0;
   return function update(s,camera){
     const d=Math.PI/180;
     damp(upper,-(s.channel-2)*26.6*d);
     damp(lower,-s.fine*14*d);
     for(const [p,name,z] of controls){
       const pressed=s.pressed===name||name==='pause'&&s.paused||name==='play'&&s.playing;
       p.position.z+=((z-(pressed?4.5:0))-p.position.z)*.7
     }
     on.value=s.warmth;
     if(s.color)amber.value.set(s.color[0]/255,s.color[1]/255,s.color[2]/255);
     targetX+=((s.still?0:s.mx*34)-targetX)*.105;
     targetY+=((s.still?0:-s.my*20)-targetY)*.105;
     camera.position.x=targetX;camera.position.y=targetY;
     camera.setViewOffset(660,522,-76-targetX,-70+targetY,972,828)
   }
 }
})();
