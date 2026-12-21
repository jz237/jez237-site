(()=>{var xf=0,f0=1,vf=2;var jo=1,yf=2,Yr=3,Us=0,Ci=1,we=2,ar=0,Zr=1,d0=2,p0=3,m0=4,_f=5;var lr=100,bf=101,Mf=102,Sf=103,wf=104,Tf=200,Af=201,Ef=202,Cf=203,g0=204,x0=205,Rf=206,Pf=207,If=208,Lf=209,Df=210,Nf=211,Uf=212,Ff=213,Of=214,dl=0,pl=1,ml=2,Ps=3,gl=4,xl=5,vl=6,yl=7,v0=0,Bf=1,kf=2,Zn=0,y0=1,_0=2,b0=3,M0=4,S0=5,w0=6,T0=7;var A0=300,cr=301,Jr=302,Vl=303,Gl=304,kr=1e3,_n=1001,_l=1002,si=1003,zf=1004;var Ko=1005;var Ve=1006,Hl=1007;var on=1008;var Wi=1009,E0=1010,C0=1011,jr=1012,Wl=1013,ui=1014,wn=1015,In=1016,ql=1017,Xl=1018,hr=1020,R0=35902,P0=35899,I0=1021,L0=1022,an=1023,ls=1026,ds=1027,Jn=1028,Yl=1029,Fs=1030,Zl=1031;var Jl=1033,$o=33776,Qo=33777,ta=33778,ea=33779,jl=35840,Kl=35841,$l=35842,Ql=35843,tc=36196,ec=37492,ic=37496,nc=37488,sc=37489,ia=37490,rc=37491,oc=37808,ac=37809,lc=37810,cc=37811,hc=37812,uc=37813,fc=37814,dc=37815,pc=37816,mc=37817,gc=37818,xc=37819,vc=37820,yc=37821,_c=36492,bc=36494,Mc=36495,Sc=36283,wc=36284,na=36285,Tc=36286;var Lo=2300,bl=2301,hl=2302,r0=2303,o0=2400,a0=2401,l0=2402;var Vf=3200;var D0=0,Gf=1,Ln="",nn="srgb",Do="srgb-linear",No="linear",Ee="srgb";var ul=7680;var Hf=519,Wf=512,qf=513,Xf=514,ps=515,Yf=516,Zf=517,N0=518,U0=519,Jf=35044,ms=35048;var F0="300 es",bn=2e3,Uo=2001;function pm(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function mm(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function zr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function jf(){let s=zr("canvas");return s.style.display="block",s}var Gu={},Vr=null;function O0(...s){let t="THREE."+s.shift();Vr?Vr("log",t,...s):console.log(t,...s)}function Kf(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Kt(...s){s=Kf(s);let t="THREE."+s.shift();if(Vr)Vr("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Qt(...s){s=Kf(s);let t="THREE."+s.shift();if(Vr)Vr("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Io(...s){let t=s.join(" ");t in Gu||(Gu[t]=!0,Kt(...s))}function $f(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Qf={[dl]:dl,[ml]:vl,[gl]:gl,[Ps]:xl,[pl]:pl,[vl]:ml,[yl]:yl,[xl]:Ps},Wn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,o=n.length;r<o;r++)n[r].call(this,t);t.target=null}}},Ni=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Uh=Math.PI/180,Ml=180/Math.PI;function sa(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ni[s&255]+Ni[s>>8&255]+Ni[s>>16&255]+Ni[s>>24&255]+"-"+Ni[t&255]+Ni[t>>8&255]+"-"+Ni[t>>16&15|64]+Ni[t>>24&255]+"-"+Ni[e&63|128]+Ni[e>>8&255]+"-"+Ni[e>>16&255]+Ni[e>>24&255]+Ni[i&255]+Ni[i>>8&255]+Ni[i>>16&255]+Ni[i>>24&255]).toLowerCase()}function ue(s,t,e){return Math.max(t,Math.min(e,s))}function gm(s,t){return(s%t+t)%t}function Fh(s,t,e){return(1-e)*s+e*t}function td(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function B0(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function xm(s,t){if(t.constructor===Float32Array)return s;let e=B0(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function vm(s,t){if(t.constructor===Float32Array)return s;let e=B0(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var oe=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ue(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ue(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*n+t.x,this.y=r*n+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Oe=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,o,l){let a=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(u!==x||a!==f||c!==d||h!==p){let m=a*f+c*d+h*p+u*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-l;if(m<.9995){let y=Math.acos(m),b=Math.sin(y);g=Math.sin(g*y)/b,l=Math.sin(l*y)/b,a=a*g+f*l,c=c*g+d*l,h=h*g+p*l,u=u*g+x*l}else{a=a*g+f*l,c=c*g+d*l,h=h*g+p*l,u=u*g+x*l;let y=1/Math.sqrt(a*a+c*c+h*h+u*u);a*=y,c*=y,h*=y,u*=y}}t[e]=a,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,o){let l=i[n],a=i[n+1],c=i[n+2],h=i[n+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=l*p+h*u+a*d-c*f,t[e+1]=a*p+h*f+c*u-l*d,t[e+2]=c*p+h*d+l*f-a*u,t[e+3]=h*p-l*u-a*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,o=t._order,l=Math.cos,a=Math.sin,c=l(i/2),h=l(n/2),u=l(r/2),f=a(i/2),d=a(n/2),p=a(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Kt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],o=e[1],l=e[5],a=e[9],c=e[2],h=e[6],u=e[10],f=i+l+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-a)*d,this._y=(r-c)*d,this._z=(o-n)*d}else if(i>l&&i>u){let d=2*Math.sqrt(1+i-l-u);this._w=(h-a)/d,this._x=.25*d,this._y=(n+o)/d,this._z=(r+c)/d}else if(l>u){let d=2*Math.sqrt(1+l-i-u);this._w=(r-c)/d,this._x=(n+o)/d,this._y=.25*d,this._z=(a+h)/d}else{let d=2*Math.sqrt(1+u-i-l);this._w=(o-n)/d,this._x=(r+c)/d,this._y=(a+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ue(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,l=e._x,a=e._y,c=e._z,h=e._w;return this._x=i*h+o*l+n*c-r*a,this._y=n*h+o*a+r*l-i*c,this._z=r*h+o*c+i*a-n*l,this._w=o*h-i*l-n*a-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,l=this.dot(t);l<0&&(i=-i,n=-n,r=-r,o=-o,l=-l);let a=1-e;if(l<.9995){let c=Math.acos(l),h=Math.sin(c);a=Math.sin(a*c)/h,e=Math.sin(e*c)/h,this._x=this._x*a+i*e,this._y=this._y*a+n*e,this._z=this._z*a+r*e,this._w=this._w*a+o*e,this._onChangeCallback()}else this._x=this._x*a+i*e,this._y=this._y*a+n*e,this._z=this._z*a+r*e,this._w=this._w*a+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Hu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Hu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,o=t.y,l=t.z,a=t.w,c=2*(o*n-l*i),h=2*(l*e-r*n),u=2*(r*i-o*e);return this.x=e+a*c+o*u-l*h,this.y=i+a*h+l*c-r*u,this.z=n+a*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this.z=ue(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this.z=ue(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ue(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,o=e.x,l=e.y,a=e.z;return this.x=n*a-r*l,this.y=r*o-i*a,this.z=i*l-n*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Oh.copy(this).projectOnVector(t),this.sub(Oh)}reflect(t){return this.sub(Oh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ue(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Oh=new X,Hu=new Oe,jt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,o,l,a,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,l,a,c)}set(t,e,i,n,r,o,l,a,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=l,h[3]=e,h[4]=r,h[5]=a,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],l=i[3],a=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],x=n[0],m=n[3],g=n[6],y=n[1],b=n[4],_=n[7],w=n[2],A=n[5],v=n[8];return r[0]=o*x+l*y+a*w,r[3]=o*m+l*b+a*A,r[6]=o*g+l*_+a*v,r[1]=c*x+h*y+u*w,r[4]=c*m+h*b+u*A,r[7]=c*g+h*_+u*v,r[2]=f*x+d*y+p*w,r[5]=f*m+d*b+p*A,r[8]=f*g+d*_+p*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],l=t[5],a=t[6],c=t[7],h=t[8];return e*o*h-e*l*c-i*r*h+i*l*a+n*r*c-n*o*a}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],l=t[5],a=t[6],c=t[7],h=t[8],u=h*o-l*c,f=l*a-h*r,d=c*r-o*a,p=e*u+i*f+n*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(n*c-h*i)*x,t[2]=(l*i-n*o)*x,t[3]=f*x,t[4]=(h*e-n*a)*x,t[5]=(n*r-l*e)*x,t[6]=d*x,t[7]=(i*a-c*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,o,l){let a=Math.cos(r),c=Math.sin(r);return this.set(i*a,i*c,-i*(a*o+c*l)+o+t,-n*c,n*a,-n*(-c*o+a*l)+l+e,0,0,1),this}scale(t,e){return Io("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Bh.makeScale(t,e)),this}rotate(t){return Io("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Bh.makeRotation(-t)),this}translate(t,e){return Io("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Bh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Bh=new jt,Wu=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qu=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ym(){let s={enabled:!0,workingColorSpace:Do,spaces:{},convert:function(n,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ee&&(n.r=as(n.r),n.g=as(n.g),n.b=as(n.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ee&&(n.r=Br(n.r),n.g=Br(n.g),n.b=Br(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Ln?No:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,o){return n.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Do]:{primaries:t,whitePoint:i,transfer:No,toXYZ:Wu,fromXYZ:qu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:t,whitePoint:i,transfer:Ee,toXYZ:Wu,fromXYZ:qu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),s}var xe=ym();function as(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Br(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Sr,Sl=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Sr===void 0&&(Sr=zr("canvas")),Sr.width=t.width,Sr.height=t.height;let n=Sr.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Sr}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=zr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let o=0;o<r.length;o++)r[o]=as(r[o]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(as(e[i]/255)*255):e[i]=as(e[i]);return{data:e,width:t.width,height:t.height}}else return Kt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},_m=0,ir=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=sa(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let o=0,l=n.length;o<l;o++)n[o].isDataTexture?r.push(kh(n[o].image)):r.push(kh(n[o]))}else r=kh(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function kh(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Sl.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Kt("Texture: Unable to serialize Texture."),{})}var bm=0,zh=new X,Oi=class s extends Wn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=_n,n=_n,r=Ve,o=on,l=an,a=Wi,c=s.DEFAULT_ANISOTROPY,h=Ln){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bm++}),this.uuid=sa(),this.name="",this.source=new ir(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=a,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(zh).x}get height(){return this.source.getSize(zh).y}get depth(){return this.source.getSize(zh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Kt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Kt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==A0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case kr:t.x=t.x-Math.floor(t.x);break;case _n:t.x=t.x<0?0:1;break;case _l:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case kr:t.y=t.y-Math.floor(t.y);break;case _n:t.y=t.y<0?0:1;break;case _l:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Oi.DEFAULT_IMAGE=null;Oi.DEFAULT_MAPPING=A0;Oi.DEFAULT_ANISOTROPY=1;var fe=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*n+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*n+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*n+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*n+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,a=t.elements,c=a[0],h=a[4],u=a[8],f=a[1],d=a[5],p=a[9],x=a[2],m=a[6],g=a[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,_=(d+1)/2,w=(g+1)/2,A=(h+f)/4,v=(u+x)/4,M=(p+m)/4;return b>_&&b>w?b<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(b),n=A/i,r=v/i):_>w?_<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(_),i=A/n,r=M/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=v/r,n=M/r),this.set(i,n,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this.z=ue(this.z,t.z,e.z),this.w=ue(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this.z=ue(this.z,t,e),this.w=ue(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ue(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wl=class extends Wn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ve,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new fe(0,0,t,e),this.scissorTest=!1,this.viewport=new fe(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new Oi({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ve,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new ir(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Be=class extends wl{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Fo=class extends Oi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=si,this.minFilter=si,this.wrapR=_n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Gr=class extends Oi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=si,this.minFilter=si,this.wrapR=_n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var vt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,o,l,a,c,h,u,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,l,a,c,h,u,f,d,p,x,m)}set(t,e,i,n,r,o,l,a,c,h,u,f,d,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=o,g[9]=l,g[13]=a,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/wr.setFromMatrixColumn(t,0).length(),r=1/wr.setFromMatrixColumn(t,1).length(),o=1/wr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,o=Math.cos(i),l=Math.sin(i),a=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=l*h,x=l*u;e[0]=a*h,e[4]=-a*u,e[8]=c,e[1]=d+p*c,e[5]=f-x*c,e[9]=-l*a,e[2]=x-f*c,e[6]=p+d*c,e[10]=o*a}else if(t.order==="YXZ"){let f=a*h,d=a*u,p=c*h,x=c*u;e[0]=f+x*l,e[4]=p*l-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-l,e[2]=d*l-p,e[6]=x+f*l,e[10]=o*a}else if(t.order==="ZXY"){let f=a*h,d=a*u,p=c*h,x=c*u;e[0]=f-x*l,e[4]=-o*u,e[8]=p+d*l,e[1]=d+p*l,e[5]=o*h,e[9]=x-f*l,e[2]=-o*c,e[6]=l,e[10]=o*a}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=l*h,x=l*u;e[0]=a*h,e[4]=p*c-d,e[8]=f*c+x,e[1]=a*u,e[5]=x*c+f,e[9]=d*c-p,e[2]=-c,e[6]=l*a,e[10]=o*a}else if(t.order==="YZX"){let f=o*a,d=o*c,p=l*a,x=l*c;e[0]=a*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-l*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*a,d=o*c,p=l*a,x=l*c;e[0]=a*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=l*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Mm,t,Sm)}lookAt(t,e,i){let n=this.elements;return tn.subVectors(t,e),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),Ts.crossVectors(i,tn),Ts.lengthSq()===0&&(Math.abs(i.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),Ts.crossVectors(i,tn)),Ts.normalize(),Ha.crossVectors(tn,Ts),n[0]=Ts.x,n[4]=Ha.x,n[8]=tn.x,n[1]=Ts.y,n[5]=Ha.y,n[9]=tn.y,n[2]=Ts.z,n[6]=Ha.z,n[10]=tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],l=i[4],a=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],x=i[6],m=i[10],g=i[14],y=i[3],b=i[7],_=i[11],w=i[15],A=n[0],v=n[4],M=n[8],C=n[12],E=n[1],L=n[5],F=n[9],U=n[13],P=n[2],k=n[6],G=n[10],z=n[14],$=n[3],Y=n[7],Q=n[11],at=n[15];return r[0]=o*A+l*E+a*P+c*$,r[4]=o*v+l*L+a*k+c*Y,r[8]=o*M+l*F+a*G+c*Q,r[12]=o*C+l*U+a*z+c*at,r[1]=h*A+u*E+f*P+d*$,r[5]=h*v+u*L+f*k+d*Y,r[9]=h*M+u*F+f*G+d*Q,r[13]=h*C+u*U+f*z+d*at,r[2]=p*A+x*E+m*P+g*$,r[6]=p*v+x*L+m*k+g*Y,r[10]=p*M+x*F+m*G+g*Q,r[14]=p*C+x*U+m*z+g*at,r[3]=y*A+b*E+_*P+w*$,r[7]=y*v+b*L+_*k+w*Y,r[11]=y*M+b*F+_*G+w*Q,r[15]=y*C+b*U+_*z+w*at,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],o=t[1],l=t[5],a=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],y=a*d-c*f,b=l*d-c*u,_=l*f-a*u,w=o*d-c*h,A=o*f-a*h,v=o*u-l*h;return e*(x*y-m*b+g*_)-i*(p*y-m*w+g*A)+n*(p*b-x*w+g*v)-r*(p*_-x*A+m*v)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],o=t[5],l=t[9],a=t[2],c=t[6],h=t[10];return e*(o*h-l*c)-i*(r*h-l*a)+n*(r*c-o*a)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],l=t[5],a=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],y=e*l-i*o,b=e*a-n*o,_=e*c-r*o,w=i*a-n*l,A=i*c-r*l,v=n*c-r*a,M=h*x-u*p,C=h*m-f*p,E=h*g-d*p,L=u*m-f*x,F=u*g-d*x,U=f*g-d*m,P=y*U-b*F+_*L+w*E-A*C+v*M;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/P;return t[0]=(l*U-a*F+c*L)*k,t[1]=(n*F-i*U-r*L)*k,t[2]=(x*v-m*A+g*w)*k,t[3]=(f*A-u*v-d*w)*k,t[4]=(a*E-o*U-c*C)*k,t[5]=(e*U-n*E+r*C)*k,t[6]=(m*_-p*v-g*b)*k,t[7]=(h*v-f*_+d*b)*k,t[8]=(o*F-l*E+c*M)*k,t[9]=(i*E-e*F-r*M)*k,t[10]=(p*A-x*_+g*y)*k,t[11]=(u*_-h*A-d*y)*k,t[12]=(l*C-o*L-a*M)*k,t[13]=(e*L-i*C+n*M)*k,t[14]=(x*b-p*w-m*y)*k,t[15]=(h*w-u*b+f*y)*k,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,o=t.x,l=t.y,a=t.z,c=r*o,h=r*l;return this.set(c*o+i,c*l-n*a,c*a+n*l,0,c*l+n*a,h*l+i,h*a-n*o,0,c*a-n*l,h*a+n*o,r*a*a+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,o){return this.set(1,i,r,0,t,1,o,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,o=e._y,l=e._z,a=e._w,c=r+r,h=o+o,u=l+l,f=r*c,d=r*h,p=r*u,x=o*h,m=o*u,g=l*u,y=a*c,b=a*h,_=a*u,w=i.x,A=i.y,v=i.z;return n[0]=(1-(x+g))*w,n[1]=(d+_)*w,n[2]=(p-b)*w,n[3]=0,n[4]=(d-_)*A,n[5]=(1-(f+g))*A,n[6]=(m+y)*A,n[7]=0,n[8]=(p+b)*v,n[9]=(m-y)*v,n[10]=(1-(f+x))*v,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=wr.set(n[0],n[1],n[2]).length(),l=wr.set(n[4],n[5],n[6]).length(),a=wr.set(n[8],n[9],n[10]).length();r<0&&(o=-o),Cn.copy(this);let c=1/o,h=1/l,u=1/a;return Cn.elements[0]*=c,Cn.elements[1]*=c,Cn.elements[2]*=c,Cn.elements[4]*=h,Cn.elements[5]*=h,Cn.elements[6]*=h,Cn.elements[8]*=u,Cn.elements[9]*=u,Cn.elements[10]*=u,e.setFromRotationMatrix(Cn),i.x=o,i.y=l,i.z=a,this}makePerspective(t,e,i,n,r,o,l=bn,a=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(i-n),f=(e+t)/(e-t),d=(i+n)/(i-n),p,x;if(a)p=r/(o-r),x=o*r/(o-r);else if(l===bn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(l===Uo)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,o,l=bn,a=!1){let c=this.elements,h=2/(e-t),u=2/(i-n),f=-(e+t)/(e-t),d=-(i+n)/(i-n),p,x;if(a)p=1/(o-r),x=o/(o-r);else if(l===bn)p=-2/(o-r),x=-(o+r)/(o-r);else if(l===Uo)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},wr=new X,Cn=new vt,Mm=new X(0,0,0),Sm=new X(1,1,1),Ts=new X,Ha=new X,tn=new X,Xu=new vt,Yu=new Oe,Is=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],o=n[4],l=n[8],a=n[1],c=n[5],h=n[9],u=n[2],f=n[6],d=n[10];switch(e){case"XYZ":this._y=Math.asin(ue(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ue(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(l,d),this._z=Math.atan2(a,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ue(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(a,r));break;case"ZYX":this._y=Math.asin(-ue(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(a,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ue(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(l,d));break;case"XZY":this._z=Math.asin(-ue(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Kt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Xu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Xu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Yu.setFromEuler(this),this.setFromQuaternion(Yu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Is.DEFAULT_ORDER="XYZ";var Hr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},wm=0,Zu=new X,Tr=new Oe,is=new vt,Wa=new X,To=new X,Tm=new X,Am=new Oe,Ju=new X(1,0,0),ju=new X(0,1,0),Ku=new X(0,0,1),$u={type:"added"},Em={type:"removed"},Ar={type:"childadded",child:null},Vh={type:"childremoved",child:null},Mn=class s extends Wn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wm++}),this.uuid=sa(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new X,e=new Is,i=new Oe,n=new X(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new vt},normalMatrix:{value:new jt}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Hr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Tr.setFromAxisAngle(t,e),this.quaternion.multiply(Tr),this}rotateOnWorldAxis(t,e){return Tr.setFromAxisAngle(t,e),this.quaternion.premultiply(Tr),this}rotateX(t){return this.rotateOnAxis(Ju,t)}rotateY(t){return this.rotateOnAxis(ju,t)}rotateZ(t){return this.rotateOnAxis(Ku,t)}translateOnAxis(t,e){return Zu.copy(t).applyQuaternion(this.quaternion),this.position.add(Zu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ju,t)}translateY(t){return this.translateOnAxis(ju,t)}translateZ(t){return this.translateOnAxis(Ku,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(is.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Wa.copy(t):Wa.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),To.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?is.lookAt(To,Wa,this.up):is.lookAt(Wa,To,this.up),this.quaternion.setFromRotationMatrix(is),n&&(is.extractRotation(n.matrixWorld),Tr.setFromRotationMatrix(is),this.quaternion.premultiply(Tr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Qt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent($u),Ar.child=t,this.dispatchEvent(Ar),Ar.child=null):Qt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Em),Vh.child=t,this.dispatchEvent(Vh),Vh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),is.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),is.multiply(t.parent.matrixWorld)),t.applyMatrix4(is),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent($u),Ar.child=t,this.dispatchEvent(Ar),Ar.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(To,t,Tm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(To,Am,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,l=r.length;o<l;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(l=>({...l})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(l,a){return l[a.uuid]===void 0&&(l[a.uuid]=a.toJSON(t)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let a=l.shapes;if(Array.isArray(a))for(let c=0,h=a.length;c<h;c++){let u=a[c];r(t.shapes,u)}else r(t.shapes,a)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let a=0,c=this.material.length;a<c;a++)l.push(r(t.materials,this.material[a]));n.material=l}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let l=0;l<this.children.length;l++)n.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let l=0;l<this.animations.length;l++){let a=this.animations[l];n.animations.push(r(t.animations,a))}}if(e){let l=o(t.geometries),a=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);l.length>0&&(i.geometries=l),a.length>0&&(i.materials=a),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=n,i;function o(l){let a=[];for(let c in l){let h=l[c];delete h.metadata,a.push(h)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Mn.DEFAULT_UP=new X(0,1,0);Mn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Fi=class extends Mn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Cm={type:"move"},Wr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,o=null,l=this._targetRay,a=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,i),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else a!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,a.eventsEnabled&&a.dispatchEvent({type:"gripUpdated",data:t,target:this})));l!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(l.matrix.fromArray(n.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,n.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(n.linearVelocity)):l.hasLinearVelocity=!1,n.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(n.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(Cm)))}return l!==null&&(l.visible=n!==null),a!==null&&(a.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Fi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},ed={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},As={h:0,s:0,l:0},qa={h:0,s:0,l:0};function Gh(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Me=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,xe.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=xe.workingColorSpace){return this.r=t,this.g=e,this.b=i,xe.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=xe.workingColorSpace){if(t=gm(t,1),e=ue(e,0,1),i=ue(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=Gh(o,r,t+1/3),this.g=Gh(o,r,t),this.b=Gh(o,r,t-1/3)}return xe.colorSpaceToWorking(this,n),this}setStyle(t,e=nn){function i(r){r!==void 0&&parseFloat(r)<1&&Kt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=n[1],l=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Kt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Kt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=nn){let i=ed[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Kt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=as(t.r),this.g=as(t.g),this.b=as(t.b),this}copyLinearToSRGB(t){return this.r=Br(t.r),this.g=Br(t.g),this.b=Br(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=nn){return xe.workingToColorSpace(Ui.copy(this),t),Math.round(ue(Ui.r*255,0,255))*65536+Math.round(ue(Ui.g*255,0,255))*256+Math.round(ue(Ui.b*255,0,255))}getHexString(t=nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=xe.workingColorSpace){xe.workingToColorSpace(Ui.copy(this),e);let i=Ui.r,n=Ui.g,r=Ui.b,o=Math.max(i,n,r),l=Math.min(i,n,r),a,c,h=(l+o)/2;if(l===o)a=0,c=0;else{let u=o-l;switch(c=h<=.5?u/(o+l):u/(2-o-l),o){case i:a=(n-r)/u+(n<r?6:0);break;case n:a=(r-i)/u+2;break;case r:a=(i-n)/u+4;break}a/=6}return t.h=a,t.s=c,t.l=h,t}getRGB(t,e=xe.workingColorSpace){return xe.workingToColorSpace(Ui.copy(this),e),t.r=Ui.r,t.g=Ui.g,t.b=Ui.b,t}getStyle(t=nn){xe.workingToColorSpace(Ui.copy(this),t);let e=Ui.r,i=Ui.g,n=Ui.b;return t!==nn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(As),this.setHSL(As.h+t,As.s+e,As.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(As),t.getHSL(qa);let i=Fh(As.h,qa.h,e),n=Fh(As.s,qa.s,e),r=Fh(As.l,qa.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ui=new Me;Me.NAMES=ed;var Oo=class extends Mn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Is,this.environmentIntensity=1,this.environmentRotation=new Is,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Rn=new X,ns=new X,Hh=new X,ss=new X,Er=new X,Cr=new X,Qu=new X,Wh=new X,qh=new X,Xh=new X,Yh=new fe,Zh=new fe,Jh=new fe,Hn=class s{constructor(t=new X,e=new X,i=new X){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Rn.subVectors(t,e),n.cross(Rn);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Rn.subVectors(n,e),ns.subVectors(i,e),Hh.subVectors(t,e);let o=Rn.dot(Rn),l=Rn.dot(ns),a=Rn.dot(Hh),c=ns.dot(ns),h=ns.dot(Hh),u=o*c-l*l;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*a-l*h)*f,p=(o*h-l*a)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,ss)===null?!1:ss.x>=0&&ss.y>=0&&ss.x+ss.y<=1}static getInterpolation(t,e,i,n,r,o,l,a){return this.getBarycoord(t,e,i,n,ss)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(r,ss.x),a.addScaledVector(o,ss.y),a.addScaledVector(l,ss.z),a)}static getInterpolatedAttribute(t,e,i,n,r,o){return Yh.setScalar(0),Zh.setScalar(0),Jh.setScalar(0),Yh.fromBufferAttribute(t,e),Zh.fromBufferAttribute(t,i),Jh.fromBufferAttribute(t,n),o.setScalar(0),o.addScaledVector(Yh,r.x),o.addScaledVector(Zh,r.y),o.addScaledVector(Jh,r.z),o}static isFrontFacing(t,e,i,n){return Rn.subVectors(i,e),ns.subVectors(t,e),Rn.cross(ns).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Rn.subVectors(this.c,this.b),ns.subVectors(this.a,this.b),Rn.cross(ns).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,o,l;Er.subVectors(n,i),Cr.subVectors(r,i),Wh.subVectors(t,i);let a=Er.dot(Wh),c=Cr.dot(Wh);if(a<=0&&c<=0)return e.copy(i);qh.subVectors(t,n);let h=Er.dot(qh),u=Cr.dot(qh);if(h>=0&&u<=h)return e.copy(n);let f=a*u-h*c;if(f<=0&&a>=0&&h<=0&&a-h>0)return o=a/(a-h),e.copy(i).addScaledVector(Er,o);Xh.subVectors(t,r);let d=Er.dot(Xh),p=Cr.dot(Xh);if(p>=0&&d<=p)return e.copy(r);let x=d*c-a*p;if(x<=0&&c>=0&&p<=0)return l=c/(c-p),e.copy(i).addScaledVector(Cr,l);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return Qu.subVectors(r,n),l=(u-h)/(u-h+(d-p)),e.copy(n).addScaledVector(Qu,l);let g=1/(m+x+f);return o=x*g,l=f*g,e.copy(i).addScaledVector(Er,o).addScaledVector(Cr,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Sn=class{constructor(t=new X(1/0,1/0,1/0),e=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Pn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Pn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Pn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,l=r.count;o<l;o++)t.isMesh===!0?t.getVertexPosition(o,Pn):Pn.fromBufferAttribute(r,o),Pn.applyMatrix4(t.matrixWorld),this.expandByPoint(Pn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Xa.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Xa.copy(i.boundingBox)),Xa.applyMatrix4(t.matrixWorld),this.union(Xa)}let n=t.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Pn),Pn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ao),Ya.subVectors(this.max,Ao),Rr.subVectors(t.a,Ao),Pr.subVectors(t.b,Ao),Ir.subVectors(t.c,Ao),Es.subVectors(Pr,Rr),Cs.subVectors(Ir,Pr),$s.subVectors(Rr,Ir);let e=[0,-Es.z,Es.y,0,-Cs.z,Cs.y,0,-$s.z,$s.y,Es.z,0,-Es.x,Cs.z,0,-Cs.x,$s.z,0,-$s.x,-Es.y,Es.x,0,-Cs.y,Cs.x,0,-$s.y,$s.x,0];return!jh(e,Rr,Pr,Ir,Ya)||(e=[1,0,0,0,1,0,0,0,1],!jh(e,Rr,Pr,Ir,Ya))?!1:(Za.crossVectors(Es,Cs),e=[Za.x,Za.y,Za.z],jh(e,Rr,Pr,Ir,Ya))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Pn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Pn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(rs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),rs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),rs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),rs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),rs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),rs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),rs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),rs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(rs),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},rs=[new X,new X,new X,new X,new X,new X,new X,new X],Pn=new X,Xa=new Sn,Rr=new X,Pr=new X,Ir=new X,Es=new X,Cs=new X,$s=new X,Ao=new X,Ya=new X,Za=new X,Qs=new X;function jh(s,t,e,i,n){for(let r=0,o=s.length-3;r<=o;r+=3){Qs.fromArray(s,r);let l=n.x*Math.abs(Qs.x)+n.y*Math.abs(Qs.y)+n.z*Math.abs(Qs.z),a=t.dot(Qs),c=e.dot(Qs),h=i.dot(Qs);if(Math.max(-Math.max(a,c,h),Math.min(a,c,h))>l)return!1}return!0}var ni=new X,Ja=new oe,Rm=0,Ai=class extends Wn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Jf,this.updateRanges=[],this.gpuType=wn,this.version=0,this._normalizationScale=t!==void 0?B0(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Ja.fromBufferAttribute(this,e),Ja.applyMatrix3(t),this.setXY(e,Ja.x,Ja.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ni.fromBufferAttribute(this,e),ni.applyMatrix3(t),this.setXYZ(e,ni.x,ni.y,ni.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ni.fromBufferAttribute(this,e),ni.applyMatrix4(t),this.setXYZ(e,ni.x,ni.y,ni.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ni.fromBufferAttribute(this,e),ni.applyNormalMatrix(t),this.setXYZ(e,ni.x,ni.y,ni.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ni.fromBufferAttribute(this,e),ni.transformDirection(t),this.setXYZ(e,ni.x,ni.y,ni.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):xm(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):vm(t,this.array)}};var Bo=class extends Ai{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var ko=class extends Ai{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var ci=class extends Ai{constructor(t,e,i){super(new Float32Array(t),e,i)}},Pm=new Sn,Eo=new X,Kh=new X,qn=class{constructor(t=new X,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Pm.setFromPoints(t).getCenter(i);let n=0;for(let r=0,o=t.length;r<o;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Eo.subVectors(t,this.center);let e=Eo.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Eo,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Kh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Eo.copy(t.center).add(Kh)),this.expandByPoint(Eo.copy(t.center).sub(Kh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Im=0,yn=new vt,$h=new Mn,Lr=new X,en=new Sn,Co=new Sn,_i=new X,hi=class s extends Wn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Im++}),this.uuid=sa(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(pm(t)?ko:Bo)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new jt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return yn.makeRotationFromQuaternion(t),this.applyMatrix4(yn),this}rotateX(t){return yn.makeRotationX(t),this.applyMatrix4(yn),this}rotateY(t){return yn.makeRotationY(t),this.applyMatrix4(yn),this}rotateZ(t){return yn.makeRotationZ(t),this.applyMatrix4(yn),this}translate(t,e,i){return yn.makeTranslation(t,e,i),this.applyMatrix4(yn),this}scale(t,e,i){return yn.makeScale(t,e,i),this.applyMatrix4(yn),this}lookAt(t){return $h.lookAt(t),$h.updateMatrix(),this.applyMatrix4($h.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Lr).negate(),this.translate(Lr.x,Lr.y,Lr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let o=t[n];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ci(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Kt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Sn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Qt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];en.setFromBufferAttribute(r),this.morphTargetsRelative?(_i.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(_i),_i.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(_i)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Qt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Qt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(t){let i=this.boundingSphere.center;if(en.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let l=e[r];Co.setFromBufferAttribute(l),this.morphTargetsRelative?(_i.addVectors(en.min,Co.min),en.expandByPoint(_i),_i.addVectors(en.max,Co.max),en.expandByPoint(_i)):(en.expandByPoint(Co.min),en.expandByPoint(Co.max))}en.getCenter(i);let n=0;for(let r=0,o=t.count;r<o;r++)_i.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(_i));if(e)for(let r=0,o=e.length;r<o;r++){let l=e[r],a=this.morphTargetsRelative;for(let c=0,h=l.count;c<h;c++)_i.fromBufferAttribute(l,c),a&&(Lr.fromBufferAttribute(t,c),_i.add(Lr)),n=Math.max(n,i.distanceToSquared(_i))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Qt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Qt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Ai(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let l=[],a=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)l[C]=new X,a[C]=new X;let h=new X,u=new X,f=new X,d=new oe,p=new oe,x=new oe,m=new X,g=new X;function y(C,E,L){c[C]=c[E]=c[L]=1,h.fromBufferAttribute(i,C),u.fromBufferAttribute(i,E),f.fromBufferAttribute(i,L),d.fromBufferAttribute(r,C),p.fromBufferAttribute(r,E),x.fromBufferAttribute(r,L),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let F=1/(p.x*x.y-x.x*p.y);isFinite(F)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(F),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(F),l[C].add(m),l[E].add(m),l[L].add(m),a[C].add(g),a[E].add(g),a[L].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let C=0,E=b.length;C<E;++C){let L=b[C],F=L.start,U=L.count;for(let P=F,k=F+U;P<k;P+=3)y(t.getX(P+0),t.getX(P+1),t.getX(P+2))}let _=new X,w=new X,A=new X,v=new X;function M(C){A.fromBufferAttribute(n,C),v.copy(A);let E=l[C];_.copy(E),_.sub(A.multiplyScalar(A.dot(E))).normalize(),w.crossVectors(v,E);let F=w.dot(a[C])<0?-1:1;o.setXYZW(C,_.x,_.y,_.z,F)}for(let C=0,E=i.count;C<E;++C)c[C]&&M(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Ai(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let n=new X,r=new X,o=new X,l=new X,a=new X,c=new X,h=new X,u=new X;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);n.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(n,r),h.cross(u),l.fromBufferAttribute(i,p),a.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),l.add(h),a.add(h),c.add(h),i.setXYZ(p,l.x,l.y,l.z),i.setXYZ(x,a.x,a.y,a.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)n.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(n,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)_i.fromBufferAttribute(t,e),_i.normalize(),t.setXYZ(e,_i.x,_i.y,_i.z)}toNonIndexed(){function t(l,a){let c=l.array,h=l.itemSize,u=l.normalized,f=new c.constructor(a.length*h),d=0,p=0;for(let x=0,m=a.length;x<m;x++){l.isInterleavedBufferAttribute?d=a[x]*l.data.stride+l.offset:d=a[x]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new Ai(f,h,u)}if(this.index===null)return Kt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let l in n){let a=n[l],c=t(a,i);e.setAttribute(l,c)}let r=this.morphAttributes;for(let l in r){let a=[],c=r[l];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,i);a.push(d)}e.morphAttributes[l]=a}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let l=0,a=o.length;l<a;l++){let c=o[l];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let a=this.parameters;for(let c in a)a[c]!==void 0&&(t[c]=a[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let a in i){let c=i[a];t.data.attributes[a]=c.toJSON(t.data)}let n={},r=!1;for(let a in this.morphAttributes){let c=this.morphAttributes[a],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(n[a]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let l=this.boundingSphere;return l!==null&&(t.data.boundingSphere=l.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());let a=t.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Qh=new X,Lm=new X,Dm=new jt,sn=class{constructor(t=new X(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Qh.subVectors(i,e).cross(Lm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Qh),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Dm.getNormalMatrix(t),n=this.coplanarPoint(Qh).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Nm=0,nr=class extends Wn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Nm++}),this.uuid=sa(),this.name="",this.type="Material",this.blending=Zr,this.side=Us,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=g0,this.blendDst=x0,this.blendEquation=lr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Me(0,0,0),this.blendAlpha=0,this.depthFunc=Ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Hf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ul,this.stencilZFail=ul,this.stencilZPass=ul,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Kt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Kt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let o=[];for(let l in r){let a=r[l];delete a.metadata,o.push(a)}return o}if(e){let r=n(t.textures),o=n(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Me().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new sn().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new oe().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new oe().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var os=new X,t0=new X,ja=new X,Ka=new X,cs=class{constructor(t=new X,e=new X(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,os)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=os.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(os.copy(this.origin).addScaledVector(this.direction,e),os.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){t0.copy(t).add(e).multiplyScalar(.5),ja.copy(e).sub(t).normalize(),Ka.copy(this.origin).sub(t0);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ja),l=Ka.dot(this.direction),a=-Ka.dot(ja),c=Ka.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*a-l,f=o*l-a,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*l)+f*(o*u+f+2*a)+c}else f=r,u=Math.max(0,-(o*f+l)),d=-u*u+f*(f+2*a)+c;else f=-r,u=Math.max(0,-(o*f+l)),d=-u*u+f*(f+2*a)+c;else f<=-p?(u=Math.max(0,-(-o*r+l)),f=u>0?-r:Math.min(Math.max(-r,-a),r),d=-u*u+f*(f+2*a)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-a),r),d=f*(f+2*a)+c):(u=Math.max(0,-(o*r+l)),f=u>0?r:Math.min(Math.max(-r,-a),r),d=-u*u+f*(f+2*a)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+l)),d=-u*u+f*(f+2*a)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(t0).addScaledVector(ja,f),d}intersectSphere(t,e){if(t.radius<0)return null;os.subVectors(t.center,this.origin);let i=os.dot(this.direction),n=os.dot(os)-i*i,r=t.radius*t.radius;if(n>r)return null;let o=Math.sqrt(r-n),l=i-o,a=i+o;return a<0?null:l<0?this.at(a,e):this.at(l,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,o,l,a,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,n=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,n=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||r>n||((r>i||isNaN(i))&&(i=r),(o<n||isNaN(n))&&(n=o),u>=0?(l=(t.min.z-f.z)*u,a=(t.max.z-f.z)*u):(l=(t.max.z-f.z)*u,a=(t.min.z-f.z)*u),i>a||l>n)||((l>i||i!==i)&&(i=l),(a<n||n!==n)&&(n=a),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,os)!==null}intersectTriangle(t,e,i,n,r){let o=this.origin,l=this.direction,a=l.x,c=l.y,h=l.z,u=t.x-o.x,f=t.y-o.y,d=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=i.x-o.x,y=i.y-o.y,b=i.z-o.z,_=Math.abs(a),w=Math.abs(c),A=Math.abs(h),v,M,C,E,L,F,U,P,k,G,z,$;if(_>=w&&_>=A?(C=a,F=u,k=p,$=g,a>=0?(v=c,M=h,E=f,L=d,U=x,P=m,G=y,z=b):(v=h,M=c,E=d,L=f,U=m,P=x,G=b,z=y)):w>=A?(C=c,F=f,k=x,$=y,c>=0?(v=h,M=a,E=d,L=u,U=m,P=p,G=b,z=g):(v=a,M=h,E=u,L=d,U=p,P=m,G=g,z=b)):(C=h,F=d,k=m,$=b,h>=0?(v=a,M=c,E=u,L=f,U=p,P=x,G=g,z=y):(v=c,M=a,E=f,L=u,U=x,P=p,G=y,z=g)),C===0)return null;let Y=v/C,Q=M/C,at=1/C,Ut=E-Y*F,Yt=L-Q*F,tt=U-Y*k,It=P-Q*k,kt=G-Y*$,Zt=z-Q*$,Dt=kt*It-Zt*tt,ie=Ut*Zt-Yt*kt,ei=tt*Yt-It*Ut;if(n){if(Dt<0||ie<0||ei<0)return null}else if((Dt<0||ie<0||ei<0)&&(Dt>0||ie>0||ei>0))return null;let $t=Dt+ie+ei;if($t===0)return null;let Re=at*(Dt*F+ie*k+ei*$);return($t>0?Re<0:Re>0)?null:this.at(Re/$t,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},qr=class extends nr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Is,this.combine=v0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},tf=new vt,tr=new cs,$a=new qn,ef=new X,Qa=new X,tl=new X,el=new X,e0=new X,il=new X,nf=new X,nl=new X,Se=class extends Mn{constructor(t=new hi,e=new qr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let l=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let l=this.morphTargetInfluences;if(r&&l){il.set(0,0,0);for(let a=0,c=r.length;a<c;a++){let h=l[a],u=r[a];h!==0&&(e0.fromBufferAttribute(u,t),o?il.addScaledVector(e0,h):il.addScaledVector(e0.sub(e),h))}e.add(il)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),$a.copy(i.boundingSphere),$a.applyMatrix4(r),tr.copy(t.ray).recast(t.near),!($a.containsPoint(tr.origin)===!1&&(tr.intersectSphere($a,ef)===null||tr.origin.distanceToSquared(ef)>(t.far-t.near)**2))&&(tf.copy(r).invert(),tr.copy(t.ray).applyMatrix4(tf),!(i.boundingBox!==null&&tr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,tr)))}_computeIntersections(t,e,i){let n,r=this.geometry,o=this.material,l=r.index,a=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(l!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],y=Math.max(m.start,d.start),b=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,w=b;_<w;_+=3){let A=l.getX(_),v=l.getX(_+1),M=l.getX(_+2);n=sl(this,g,t,i,c,h,u,A,v,M),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let y=l.getX(m),b=l.getX(m+1),_=l.getX(m+2);n=sl(this,o,t,i,c,h,u,y,b,_),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(a!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],y=Math.max(m.start,d.start),b=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,w=b;_<w;_+=3){let A=_,v=_+1,M=_+2;n=sl(this,g,t,i,c,h,u,A,v,M),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let y=m,b=m+1,_=m+2;n=sl(this,o,t,i,c,h,u,y,b,_),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function Um(s,t,e,i,n,r,o,l){let a;if(t.side===Ci?a=i.intersectTriangle(o,r,n,!0,l):a=i.intersectTriangle(n,r,o,t.side===Us,l),a===null)return null;nl.copy(l),nl.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(nl);return c<e.near||c>e.far?null:{distance:c,point:nl.clone(),object:s}}function sl(s,t,e,i,n,r,o,l,a,c){s.getVertexPosition(l,Qa),s.getVertexPosition(a,tl),s.getVertexPosition(c,el);let h=Um(s,t,e,i,Qa,tl,el,nf);if(h){let u=new X;Hn.getBarycoord(nf,Qa,tl,el,u),n&&(h.uv=Hn.getInterpolatedAttribute(n,l,a,c,u,new oe)),r&&(h.uv1=Hn.getInterpolatedAttribute(r,l,a,c,u,new oe)),o&&(h.normal=Hn.getInterpolatedAttribute(o,l,a,c,u,new X),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:l,b:a,c,normal:new X,materialIndex:0};Hn.getNormal(Qa,tl,el,f.normal),h.face=f,h.barycoord=u}return h}var sr=class extends Oi{constructor(t=null,e=1,i=1,n,r,o,l,a,c=si,h=si,u,f){super(null,o,l,a,c,h,n,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zo=class extends Ai{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Dr=new vt,sf=new vt,rl=[],rf=new Sn,Fm=new vt,Ro=new Se,Po=new qn,hs=class extends Se{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new zo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,Fm)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Sn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Dr),rf.copy(t.boundingBox).applyMatrix4(Dr),this.boundingBox.union(rf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new qn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Dr),Po.copy(t.boundingSphere).applyMatrix4(Dr),this.boundingSphere.union(Po)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let l=0;l<i.length;l++)i[l]=n[o+l]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(Ro.geometry=this.geometry,Ro.material=this.material,Ro.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Po.copy(this.boundingSphere),Po.applyMatrix4(i),t.ray.intersectsSphere(Po)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Dr),sf.multiplyMatrices(i,Dr),Ro.matrixWorld=sf,Ro.raycast(t,rl);for(let o=0,l=rl.length;o<l;o++){let a=rl[o];a.instanceId=r,a.object=this,e.push(a)}rl.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new zo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new sr(new Float32Array(n*this.count),n,this.count,Jn,wn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let l=this.geometry.morphTargetsRelative?1:1-o,a=n*t;return r[a]=l,r.set(i,a+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},er=new qn,Om=new oe(.5,.5),ol=new X,rr=class{constructor(t=new sn,e=new sn,i=new sn,n=new sn,r=new sn,o=new sn){this.planes=[t,e,i,n,r,o]}set(t,e,i,n,r,o){let l=this.planes;return l[0].copy(t),l[1].copy(e),l[2].copy(i),l[3].copy(n),l[4].copy(r),l[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=bn,i=!1){let n=this.planes,r=t.elements,o=r[0],l=r[1],a=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],y=r[12],b=r[13],_=r[14],w=r[15];if(n[0].setComponents(c-o,d-h,g-p,w-y).normalize(),n[1].setComponents(c+o,d+h,g+p,w+y).normalize(),n[2].setComponents(c+l,d+u,g+x,w+b).normalize(),n[3].setComponents(c-l,d-u,g-x,w-b).normalize(),i)n[4].setComponents(a,f,m,_).normalize(),n[5].setComponents(c-a,d-f,g-m,w-_).normalize();else if(n[4].setComponents(c-a,d-f,g-m,w-_).normalize(),e===bn)n[5].setComponents(c+a,d+f,g+m,w+_).normalize();else if(e===Uo)n[5].setComponents(a,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),er.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),er.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(er)}intersectsSprite(t){er.center.set(0,0,0);let e=Om.distanceTo(t.center);return er.radius=.7071067811865476+e,er.applyMatrix4(t.matrixWorld),this.intersectsSphere(er)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(ol.x=n.normal.x>0?t.max.x:t.min.x,ol.y=n.normal.y>0?t.max.y:t.min.y,ol.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(ol)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},of=new vt,Tl=class s{constructor(){this.coordinateSystem=bn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];of.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new rr),i[n].setFromProjectionMatrix(of,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new rr),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var Vo=class extends Oi{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=si,this.minFilter=si,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new ir(Object.assign({},t.image)),this}};var Go=class extends Oi{constructor(t=[],e=cr,i,n,r,o,l,a,c,h){super(t,e,i,n,r,o,l,a,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Ei=class extends Oi{constructor(t,e,i=ui,n,r,o,l=si,a=si,c,h=ls,u=1){if(h!==ls&&h!==ds)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,n,r,o,l,a,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ir(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ho=class extends Ei{constructor(t,e=ui,i=cr,n,r,o=si,l=si,a,c=ls){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,o,l,a,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Wo=class extends Oi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Xn=class s extends hi{constructor(t=1,e=1,i=1,n=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:o};let l=this;n=Math.floor(n),r=Math.floor(r),o=Math.floor(o);let a=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,n,o,2),p("x","z","y",1,-1,t,i,-e,n,o,3),p("x","y","z",1,-1,t,e,i,n,r,4),p("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(a),this.setAttribute("position",new ci(c,3)),this.setAttribute("normal",new ci(h,3)),this.setAttribute("uv",new ci(u,2));function p(x,m,g,y,b,_,w,A,v,M,C){let E=_/v,L=w/M,F=_/2,U=w/2,P=A/2,k=v+1,G=M+1,z=0,$=0,Y=new X;for(let Q=0;Q<G;Q++){let at=Q*L-U;for(let Ut=0;Ut<k;Ut++){let Yt=Ut*E-F;Y[x]=Yt*y,Y[m]=at*b,Y[g]=P,c.push(Y.x,Y.y,Y.z),Y[x]=0,Y[m]=0,Y[g]=A>0?1:-1,h.push(Y.x,Y.y,Y.z),u.push(Ut/v),u.push(1-Q/M),z+=1}}for(let Q=0;Q<M;Q++)for(let at=0;at<v;at++){let Ut=f+at+k*Q,Yt=f+at+k*(Q+1),tt=f+(at+1)+k*(Q+1),It=f+(at+1)+k*Q;a.push(Ut,Yt,It),a.push(Yt,tt,It),$+=6}l.addGroup(d,$,C),d+=$,f+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Al=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Kt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,o;e?o=e:o=t*i[r-1];let l=0,a=r-1,c;for(;l<=a;)if(n=Math.floor(l+(a-l)/2),c=i[n]-o,c<0)l=n+1;else if(c>0)a=n-1;else{a=n;break}if(n=a,i[n]===o)return n/(r-1);let h=i[n],f=i[n+1]-h,d=(o-h)/f;return(n+d)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let o=this.getPoint(n),l=this.getPoint(r),a=e||(o.isVector2?new oe:new X);return a.copy(l).sub(o).normalize(),a}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new X,n=[],r=[],o=[],l=new X,a=new vt;for(let d=0;d<=t;d++){let p=d/t;n[d]=this.getTangentAt(p,new X)}r[0]=new X,o[0]=new X;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),f=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),l.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],l),o[0].crossVectors(n[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),l.crossVectors(n[d-1],n[d]),l.length()>Number.EPSILON){l.normalize();let p=Math.acos(ue(n[d-1].dot(n[d]),-1,1));r[d].applyMatrix4(a.makeRotationAxis(l,p))}o[d].crossVectors(n[d],r[d])}if(e===!0){let d=Math.acos(ue(r[0].dot(r[t]),-1,1));d/=t,n[0].dot(l.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(a.makeRotationAxis(n[p],d*p)),o[p].crossVectors(n[p],r[p])}return{tangents:n,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function k0(){let s=0,t=0,e=0,i=0;function n(r,o,l,a){s=r,t=l,e=-3*r+3*o-2*l-a,i=2*r-2*o+l+a}return{initCatmullRom:function(r,o,l,a,c){n(o,l,c*(l-r),c*(a-o))},initNonuniformCatmullRom:function(r,o,l,a,c,h,u){let f=(o-r)/c-(l-r)/(c+h)+(l-o)/h,d=(l-o)/h-(a-o)/(h+u)+(a-l)/u;f*=h,d*=h,n(o,l,f,d)},calc:function(r){let o=r*r,l=o*r;return s+t*r+e*o+i*l}}}var af=new X,lf=new X,i0=new k0,n0=new k0,s0=new k0,qo=class extends Al{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new X){let i=e,n=this.points,r=n.length,o=(r-(this.closed?0:1))*t,l=Math.floor(o),a=o-l;this.closed?l+=l>0?0:(Math.floor(Math.abs(l)/r)+1)*r:a===0&&l===r-1&&(l=r-2,a=1);let c,h;this.closed||l>0?c=n[(l-1)%r]:(lf.subVectors(n[0],n[1]).add(n[0]),c=lf);let u=n[l%r],f=n[(l+1)%r];if(this.closed||l+2<r?h=n[(l+2)%r]:(af.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=af),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),i0.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,m),n0.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,m),s0.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(i0.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),n0.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),s0.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(i0.calc(a),n0.calc(a),s0.calc(a)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new X().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var Yn=class s extends hi{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,o=e/2,l=Math.floor(i),a=Math.floor(n),c=l+1,h=a+1,u=t/l,f=e/a,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){let y=g*f-o;for(let b=0;b<c;b++){let _=b*u-r;p.push(_,-y,0),x.push(0,0,1),m.push(b/l),m.push(1-g/a)}}for(let g=0;g<a;g++)for(let y=0;y<l;y++){let b=y+c*g,_=y+c*(g+1),w=y+1+c*(g+1),A=y+1+c*g;d.push(b,_,A),d.push(_,w,A)}this.setIndex(d),this.setAttribute("position",new ci(p,3)),this.setAttribute("normal",new ci(x,3)),this.setAttribute("uv",new ci(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var Xo=class s extends hi{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,o=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:o,thetaLength:l},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let a=Math.min(o+l,Math.PI),c=0,h=[],u=new X,f=new X,d=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){let y=[],b=g/i,_=o+b*l,w=t*Math.cos(_),A=Math.sqrt(t*t-w*w),v=0;g===0&&o===0?v=.5/e:g===i&&a===Math.PI&&(v=-.5/e);for(let M=0;M<=e;M++){let C=M/e,E=n+C*r;u.x=-A*Math.cos(E),u.y=w,u.z=A*Math.sin(E),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(C+v,1-b),y.push(c++)}h.push(y)}for(let g=0;g<i;g++)for(let y=0;y<e;y++){let b=h[g][y+1],_=h[g][y],w=h[g+1][y],A=h[g+1][y+1];(g!==0||o>0)&&d.push(b,_,A),(g!==i-1||a<Math.PI)&&d.push(_,w,A)}this.setIndex(d),this.setAttribute("position",new ci(p,3)),this.setAttribute("normal",new ci(x,3)),this.setAttribute("uv",new ci(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function ur(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(cf(n))n.isRenderTargetTexture?(Kt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(cf(n[0])){let r=[];for(let o=0,l=n.length;o<l;o++)r[o]=n[o].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function Bi(s){let t={};for(let e=0;e<s.length;e++){let i=ur(s[e]);for(let n in i)t[n]=i[n]}return t}function cf(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Bm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function z0(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:xe.workingColorSpace}var id={clone:ur,merge:Bi},km=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,zm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,de=class extends nr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=km,this.fragmentShader=zm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ur(t.uniforms),this.uniformsGroups=Bm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let o=this.uniforms[n].value;o&&o.isTexture?e.uniforms[n]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[n]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[n]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[n]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[n]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[n]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[n]={type:"m4",value:o.toArray()}:e.uniforms[n]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Me().setHex(n.value);break;case"v2":this.uniforms[i].value=new oe().fromArray(n.value);break;case"v3":this.uniforms[i].value=new X().fromArray(n.value);break;case"v4":this.uniforms[i].value=new fe().fromArray(n.value);break;case"m3":this.uniforms[i].value=new jt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new vt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},El=class extends de{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Cl=class extends nr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Vf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Rl=class extends nr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Nr(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function al(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Ls=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];t:{e:{let o;i:{n:if(!(t<n)){for(let l=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===l)break;if(r=n,n=e[++i],t<n)break e}o=e.length;break i}if(!(t>=r)){let l=e[1];t<l&&(i=2,r=l);for(let a=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===a)break;if(n=r,r=e[--i-1],t>=r)break e}o=i,i=0;break i}break t}for(;i<o;){let l=i+o>>>1;t<e[l]?o=l:i=l+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let o=0;o!==n;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Pl=class extends Ls{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:o0,endingEnd:o0}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,o=t+1,l=n[r],a=n[o];if(l===void 0)switch(this.getSettings_().endingStart){case a0:r=t,l=2*e-i;break;case l0:r=n.length-2,l=e+n[r]-n[r+1];break;default:r=t,l=i}if(a===void 0)switch(this.getSettings_().endingEnd){case a0:o=t,a=2*i-e;break;case l0:o=1,a=i+n[1]-n[0];break;default:o=t-1,a=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-l),this._weightNext=c/(a-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=t*l,c=a-l,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-e)/(n-e),x=p*p,m=x*p,g=-f*m+2*f*x-f*p,y=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*p+1,b=(-1-d)*m+(1.5+d)*x+.5*p,_=d*m-d*x;for(let w=0;w!==l;++w)r[w]=g*o[h+w]+y*o[c+w]+b*o[a+w]+_*o[u+w];return r}},Il=class extends Ls{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=t*l,c=a-l,h=(i-e)/(n-e),u=1-h;for(let f=0;f!==l;++f)r[f]=o[c+f]*u+o[a+f]*h;return r}},Ll=class extends Ls{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Dl=class extends Ls{interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=t*l,c=a-l,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-e)/(n-e),x=1-p;for(let m=0;m!==l;++m)r[m]=o[c+m]*x+o[a+m]*p;return r}let f=l*2,d=t-1;for(let p=0;p!==l;++p){let x=o[c+p],m=o[a+p],g=d*f+p*2,y=u[g],b=u[g+1],_=t*f+p*2,w=h[_],A=h[_+1],v=Gm(i,e,y,w,n);r[p]=nd(v,x,b,A,m)}return r}};function nd(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function Vm(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function Gm(s,t,e,i,n){let r=(s-t)/(n-t);for(let o=0;o<8;o++){let l=nd(r,t,e,i,n)-s;if(Math.abs(l)<1e-10)break;let a=Vm(r,t,e,i,n);if(Math.abs(a)<1e-10)break;r=Math.max(0,Math.min(1,r-l/a))}return r}var rn=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Nr(e,this.TimeBufferType),this.values=Nr(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Nr(t.times,Array),values:Nr(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),al(t.settings)&&(i.settings={inTangents:Nr(t.settings.inTangents,Array),outTangents:Nr(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ll(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Il(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Pl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Dl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Lo:e=this.InterpolantFactoryMethodDiscrete;break;case bl:e=this.InterpolantFactoryMethodLinear;break;case hl:e=this.InterpolantFactoryMethodSmooth;break;case r0:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Kt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Lo;case this.InterpolantFactoryMethodLinear:return bl;case this.InterpolantFactoryMethodSmooth:return hl;case this.InterpolantFactoryMethodBezier:return r0}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;al(this.settings)&&(hf(this.settings.inTangents,t),hf(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;al(this.settings)&&(uf(this.settings.inTangents,t),uf(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,o=n-1;for(;r!==n&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==n){r>=o&&(o=Math.max(o,1),r=o-1);let l=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*l,o*l)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Qt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(Qt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let l=0;l!==r;l++){let a=i[l];if(typeof a=="number"&&isNaN(a)){Qt("KeyframeTrack: Time is not a valid number.",this,l,a),t=!1;break}if(o!==null&&o>a){Qt("KeyframeTrack: Out of order keys.",this,l,a,o),t=!1;break}o=a}if(n!==void 0&&mm(n))for(let l=0,a=n.length;l!==a;++l){let c=n[l];if(isNaN(c)){Qt("KeyframeTrack: Value is not a valid number.",this,l,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===hl,r=t.length-1,o=1;for(let l=1;l<r;++l){let a=!1,c=t[l],h=t[l+1];if(c!==h&&(l!==1||c!==t[0]))if(n)a=!0;else{let u=l*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let x=e[u+p];if(x!==e[f+p]||x!==e[d+p]){a=!0;break}}}if(a){if(l!==o){t[o]=t[l];let u=l*i,f=o*i;for(let d=0;d!==i;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let l=r*i,a=o*i,c=0;c!==i;++c)e[a+c]=e[l+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,al(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function hf(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function uf(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}rn.prototype.ValueTypeName="";rn.prototype.TimeBufferType=Float32Array;rn.prototype.ValueBufferType=Float32Array;rn.prototype.DefaultInterpolation=bl;var Ds=class extends rn{constructor(t,e,i){super(t,e,i)}};Ds.prototype.ValueTypeName="bool";Ds.prototype.ValueBufferType=Array;Ds.prototype.DefaultInterpolation=Lo;Ds.prototype.InterpolantFactoryMethodLinear=void 0;Ds.prototype.InterpolantFactoryMethodSmooth=void 0;var Nl=class extends rn{constructor(t,e,i,n){super(t,e,i,n)}};Nl.prototype.ValueTypeName="color";var Ul=class extends rn{constructor(t,e,i,n){super(t,e,i,n)}};Ul.prototype.ValueTypeName="number";var Fl=class extends Ls{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=(i-e)/(n-e),c=t*l;for(let h=c+l;c!==h;c+=4)Oe.slerpFlat(r,0,o,c-l,o,c,a);return r}},Yo=class extends rn{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Fl(this.times,this.values,this.getValueSize(),t)}};Yo.prototype.ValueTypeName="quaternion";Yo.prototype.InterpolantFactoryMethodSmooth=void 0;var Ns=class extends rn{constructor(t,e,i){super(t,e,i)}};Ns.prototype.ValueTypeName="string";Ns.prototype.ValueBufferType=Array;Ns.prototype.DefaultInterpolation=Lo;Ns.prototype.InterpolantFactoryMethodLinear=void 0;Ns.prototype.InterpolantFactoryMethodSmooth=void 0;var Ol=class extends rn{constructor(t,e,i,n){super(t,e,i,n)}};Ol.prototype.ValueTypeName="vector";var fl={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(ff(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!ff(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function ff(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Bl=class{constructor(t,e,i){let n=this,r=!1,o=0,l=0,a,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){l++,r===!1&&n.onStart!==void 0&&n.onStart(h,o,l),r=!0},this.itemEnd=function(h){o++,n.onProgress!==void 0&&n.onProgress(h,o,l),o===l&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),a?a(h):h},this.setURLModifier=function(h){return a=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},sd=new Bl,Xr=class{constructor(t){this.manager=t!==void 0?t:sd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Xr.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ur=new WeakMap,kl=class extends Xr{constructor(t){super(t)}load(t,e,i,n){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=fl.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let u=Ur.get(o);u===void 0&&(u=[],Ur.set(o,u)),u.push({onLoad:e,onError:n})}return o}let l=zr("img");function a(){h(),e&&e(this);let u=Ur.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}Ur.delete(this),r.manager.itemEnd(t)}function c(u){h(),n&&n(u),fl.remove(`image:${t}`);let f=Ur.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}Ur.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){l.removeEventListener("load",a,!1),l.removeEventListener("error",c,!1)}return l.addEventListener("load",a,!1),l.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(l.crossOrigin=this.crossOrigin),fl.add(`image:${t}`,l),r.manager.itemStart(t),l.fetchPriority=this.priority,l.src=t,l}};var Zo=class extends Xr{constructor(t){super(t)}load(t,e,i,n){let r=new Oi,o=new kl(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(l){r.image=l,r.needsUpdate=!0,e!==void 0&&e(r)},i,n),r}};var ll=new X,cl=new Oe,Gn=new X,or=class extends Mn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ll,cl,Gn),Gn.x===1&&Gn.y===1&&Gn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ll,cl,Gn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(ll,cl,Gn),Gn.x===1&&Gn.y===1&&Gn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ll,cl,Gn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Rs=new X,df=new oe,pf=new oe,li=class extends or{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ml*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Uh*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ml*2*Math.atan(Math.tan(Uh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Rs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Rs.x,Rs.y).multiplyScalar(-t/Rs.z),Rs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Rs.x,Rs.y).multiplyScalar(-t/Rs.z)}getViewSize(t,e){return this.getViewBounds(t,df,pf),e.subVectors(pf,df)}setViewOffset(t,e,i,n,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Uh*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,o=this.view;if(this.view!==null&&this.view.enabled){let a=o.fullWidth,c=o.fullHeight;r+=o.offsetX*n/a,e-=o.offsetY*i/c,n*=o.width/a,i*=o.height/c}let l=this.filmOffset;l!==0&&(r+=t*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var us=class extends or{constructor(t=-1,e=1,i=1,n=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,o=i+t,l=n+e,a=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,l-=h*this.view.offsetY,a=l-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,l,a,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Fr=-90,Or=1,fs=class extends Mn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new li(Fr,Or,t,e);n.layers=this.layers,this.add(n);let r=new li(Fr,Or,t,e);r.layers=this.layers,this.add(r);let o=new li(Fr,Or,t,e);o.layers=this.layers,this.add(o);let l=new li(Fr,Or,t,e);l.layers=this.layers,this.add(l);let a=new li(Fr,Or,t,e);a.layers=this.layers,this.add(a);let c=new li(Fr,Or,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,o,l,a]=e;for(let c of e)this.remove(c);if(t===bn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),a.up.set(0,1,0),a.lookAt(0,0,-1);else if(t===Uo)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),a.up.set(0,-1,0),a.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,l,a,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},zl=class extends li{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var V0="\\[\\]\\.:\\/",Hm=new RegExp("["+V0+"]","g"),G0="[^"+V0+"]",Wm="[^"+V0.replace("\\.","")+"]",qm=/((?:WC+[\/:])*)/.source.replace("WC",G0),Xm=/(WCOD+)?/.source.replace("WCOD",Wm),Ym=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",G0),Zm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",G0),Jm=new RegExp("^"+qm+Xm+Ym+Zm+"$"),jm=["material","materials","bones","map"],c0=class{constructor(t,e,i){let n=i||ze.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},ze=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Hm,"")}static parseTrackName(t){let e=Jm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);jm.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let l=r[o];if(l.name===e||l.uuid===e)return l;let a=i(l.children);if(a)return a}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Kt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Qt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Qt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Qt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Qt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Qt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Qt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Qt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[n];if(o===void 0){let c=e.nodeName;Qt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?l=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let a=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Qt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Qt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}a=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(a=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(a=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=n;this.getValue=this.GetterByBindingType[a],this.setValue=this.SetterByBindingTypeAndVersioning[a][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ze.Composite=c0;ze.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ze.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ze.prototype.GetterByBindingType=[ze.prototype._getValue_direct,ze.prototype._getValue_array,ze.prototype._getValue_arrayElement,ze.prototype._getValue_toArray];ze.prototype.SetterByBindingTypeAndVersioning=[[ze.prototype._setValue_direct,ze.prototype._setValue_direct_setNeedsUpdate,ze.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ze.prototype._setValue_array,ze.prototype._setValue_array_setNeedsUpdate,ze.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ze.prototype._setValue_arrayElement,ze.prototype._setValue_arrayElement_setNeedsUpdate,ze.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ze.prototype._setValue_fromArray,ze.prototype._setValue_fromArray_setNeedsUpdate,ze.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Oy=new Float32Array(1);var mf=new vt,Jo=class{constructor(t,e,i=0,n=1/0){this.ray=new cs(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Hr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Qt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return mf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(mf),this}intersectObject(t,e=!0,i=[]){return h0(t,this,i,e),i.sort(gf),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)h0(t[n],this,i,e);return i.sort(gf),i}};function gf(s,t){return s.distance-t.distance}function h0(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){let r=s.children;for(let o=0,l=r.length;o<l;o++)h0(r[o],t,e,!0)}}var u0=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};function H0(s,t,e,i){let n=Km(i);switch(e){case I0:return s*t;case Jn:return s*t/n.components*n.byteLength;case Yl:return s*t/n.components*n.byteLength;case Fs:return s*t*2/n.components*n.byteLength;case Zl:return s*t*2/n.components*n.byteLength;case L0:return s*t*3/n.components*n.byteLength;case an:return s*t*4/n.components*n.byteLength;case Jl:return s*t*4/n.components*n.byteLength;case $o:case Qo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ta:case ea:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Kl:case Ql:return Math.max(s,16)*Math.max(t,8)/4;case jl:case $l:return Math.max(s,8)*Math.max(t,8)/2;case tc:case ec:case nc:case sc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ic:case ia:case rc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case oc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ac:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case lc:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case cc:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case hc:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case uc:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case fc:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case dc:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case pc:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case mc:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case gc:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case xc:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case vc:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case yc:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case _c:case bc:case Mc:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Sc:case wc:return Math.ceil(s/4)*Math.ceil(t/4)*8;case na:case Tc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Km(s){switch(s){case Wi:case E0:return{byteLength:1,components:1};case jr:case C0:case In:return{byteLength:2,components:1};case ql:case Xl:return{byteLength:2,components:4};case ui:case Wl:case wn:return{byteLength:4,components:1};case R0:case P0:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Kt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Ad(){let s=null,t=!1,e=null,i=null;function n(r,o){i=s.requestAnimationFrame(n),e(r,o)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Qm(s){let t=new WeakMap;function e(l,a){let c=l.array,h=l.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(a,f),s.bufferData(a,c,h),l.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)l.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:l.version,size:u}}function i(l,a,c){let h=a.array,u=a.updateRanges;if(s.bindBuffer(c,l),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let x=u[d];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}a.clearUpdateRanges()}a.onUploadCallback()}function n(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function r(l){l.isInterleavedBufferAttribute&&(l=l.data);let a=t.get(l);a&&(s.deleteBuffer(a.buffer),t.delete(l))}function o(l,a){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let h=t.get(l);(!h||h.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let c=t.get(l);if(c===void 0)t.set(l,e(l,a));else if(c.version<l.version){if(c.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,l,a),c.version=l.version}}return{get:n,remove:r,update:o}}var t1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,e1=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,i1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,n1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,s1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,r1=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,o1=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,a1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,l1=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,c1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,h1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,u1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,f1=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,d1=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,p1=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,m1=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,g1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,x1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,v1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,y1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,b1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,M1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,S1=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,w1=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,T1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,A1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,E1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,C1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,R1="gl_FragColor = linearToOutputTexel( gl_FragColor );",P1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,I1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,L1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,D1=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,N1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,U1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,F1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,O1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,B1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,k1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,z1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,V1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,G1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,H1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,W1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,q1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,X1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Y1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Z1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,J1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,j1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,K1=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,$1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Q1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,tg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,eg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ig=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ng=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,og=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ag=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,lg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,cg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,hg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ug=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,fg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,pg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,gg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,vg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,yg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_g=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Mg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Sg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,wg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Tg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ag=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Eg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Rg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Pg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ig=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Dg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ng=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ug=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Fg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Og=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Bg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,kg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Vg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Hg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Wg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,qg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Xg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Yg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Zg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$g=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Qg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,tx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ex=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ix=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,sx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ox=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ax=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,lx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,cx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,hx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ux=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,fx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,dx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,px=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,vx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,_x=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,bx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Mx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,wx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ax=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ex=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Cx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Rx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Px=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ix=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Lx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,le={alphahash_fragment:t1,alphahash_pars_fragment:e1,alphamap_fragment:i1,alphamap_pars_fragment:n1,alphatest_fragment:s1,alphatest_pars_fragment:r1,aomap_fragment:o1,aomap_pars_fragment:a1,batching_pars_vertex:l1,batching_vertex:c1,begin_vertex:h1,beginnormal_vertex:u1,bsdfs:f1,iridescence_fragment:d1,bumpmap_pars_fragment:p1,clipping_planes_fragment:m1,clipping_planes_pars_fragment:g1,clipping_planes_pars_vertex:x1,clipping_planes_vertex:v1,color_fragment:y1,color_pars_fragment:_1,color_pars_vertex:b1,color_vertex:M1,common:S1,defaultnormal_vertex:w1,displacementmap_pars_vertex:T1,displacementmap_vertex:A1,emissivemap_fragment:E1,emissivemap_pars_fragment:C1,colorspace_fragment:R1,colorspace_pars_fragment:P1,envmap_fragment:I1,envmap_common_pars_fragment:L1,envmap_pars_fragment:D1,envmap_pars_vertex:N1,envmap_physical_pars_fragment:q1,envmap_vertex:U1,fog_vertex:F1,fog_pars_vertex:O1,fog_fragment:B1,fog_pars_fragment:k1,gradientmap_pars_fragment:z1,lightmap_pars_fragment:V1,lights_lambert_fragment:G1,lights_lambert_pars_fragment:H1,lights_pars_begin:W1,lights_toon_fragment:X1,lights_toon_pars_fragment:Y1,lights_phong_fragment:Z1,lights_phong_pars_fragment:J1,lights_physical_fragment:j1,lights_physical_pars_fragment:K1,lights_fragment_begin:$1,lights_fragment_maps:Q1,lights_fragment_end:tg,lightprobes_pars_fragment:eg,logdepthbuf_fragment:ig,logdepthbuf_pars_fragment:ng,logdepthbuf_pars_vertex:sg,logdepthbuf_vertex:rg,map_fragment:og,map_pars_fragment:ag,map_particle_fragment:lg,map_particle_pars_fragment:cg,metalnessmap_fragment:hg,metalnessmap_pars_fragment:ug,morphinstance_vertex:fg,morphcolor_vertex:dg,morphnormal_vertex:pg,morphtarget_pars_vertex:mg,morphtarget_vertex:gg,normal_fragment_begin:xg,normal_fragment_maps:vg,normal_pars_fragment:yg,normal_pars_vertex:_g,normal_vertex:bg,normalmap_pars_fragment:Mg,clearcoat_normal_fragment_begin:Sg,clearcoat_normal_fragment_maps:wg,clearcoat_pars_fragment:Tg,iridescence_pars_fragment:Ag,opaque_fragment:Eg,packing:Cg,premultiplied_alpha_fragment:Rg,project_vertex:Pg,dithering_fragment:Ig,dithering_pars_fragment:Lg,roughnessmap_fragment:Dg,roughnessmap_pars_fragment:Ng,shadowmap_pars_fragment:Ug,shadowmap_pars_vertex:Fg,shadowmap_vertex:Og,shadowmask_pars_fragment:Bg,skinbase_vertex:kg,skinning_pars_vertex:zg,skinning_vertex:Vg,skinnormal_vertex:Gg,specularmap_fragment:Hg,specularmap_pars_fragment:Wg,tonemapping_fragment:qg,tonemapping_pars_fragment:Xg,transmission_fragment:Yg,transmission_pars_fragment:Zg,uv_pars_fragment:Jg,uv_pars_vertex:jg,uv_vertex:Kg,worldpos_vertex:$g,background_vert:Qg,background_frag:tx,backgroundCube_vert:ex,backgroundCube_frag:ix,cube_vert:nx,cube_frag:sx,depth_vert:rx,depth_frag:ox,distance_vert:ax,distance_frag:lx,equirect_vert:cx,equirect_frag:hx,linedashed_vert:ux,linedashed_frag:fx,meshbasic_vert:dx,meshbasic_frag:px,meshlambert_vert:mx,meshlambert_frag:gx,meshmatcap_vert:xx,meshmatcap_frag:vx,meshnormal_vert:yx,meshnormal_frag:_x,meshphong_vert:bx,meshphong_frag:Mx,meshphysical_vert:Sx,meshphysical_frag:wx,meshtoon_vert:Tx,meshtoon_frag:Ax,points_vert:Ex,points_frag:Cx,shadow_vert:Rx,shadow_frag:Px,sprite_vert:Ix,sprite_frag:Lx},Pt={common:{diffuse:{value:new Me(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Me(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Me(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new Me(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},Kn={basic:{uniforms:Bi([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.fog]),vertexShader:le.meshbasic_vert,fragmentShader:le.meshbasic_frag},lambert:{uniforms:Bi([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new Me(0)},envMapIntensity:{value:1}}]),vertexShader:le.meshlambert_vert,fragmentShader:le.meshlambert_frag},phong:{uniforms:Bi([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new Me(0)},specular:{value:new Me(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:le.meshphong_vert,fragmentShader:le.meshphong_frag},standard:{uniforms:Bi([Pt.common,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.roughnessmap,Pt.metalnessmap,Pt.fog,Pt.lights,{emissive:{value:new Me(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:le.meshphysical_vert,fragmentShader:le.meshphysical_frag},toon:{uniforms:Bi([Pt.common,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.gradientmap,Pt.fog,Pt.lights,{emissive:{value:new Me(0)}}]),vertexShader:le.meshtoon_vert,fragmentShader:le.meshtoon_frag},matcap:{uniforms:Bi([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,{matcap:{value:null}}]),vertexShader:le.meshmatcap_vert,fragmentShader:le.meshmatcap_frag},points:{uniforms:Bi([Pt.points,Pt.fog]),vertexShader:le.points_vert,fragmentShader:le.points_frag},dashed:{uniforms:Bi([Pt.common,Pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:le.linedashed_vert,fragmentShader:le.linedashed_frag},depth:{uniforms:Bi([Pt.common,Pt.displacementmap]),vertexShader:le.depth_vert,fragmentShader:le.depth_frag},normal:{uniforms:Bi([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,{opacity:{value:1}}]),vertexShader:le.meshnormal_vert,fragmentShader:le.meshnormal_frag},sprite:{uniforms:Bi([Pt.sprite,Pt.fog]),vertexShader:le.sprite_vert,fragmentShader:le.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:le.background_vert,fragmentShader:le.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:le.backgroundCube_vert,fragmentShader:le.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:le.cube_vert,fragmentShader:le.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:le.equirect_vert,fragmentShader:le.equirect_frag},distance:{uniforms:Bi([Pt.common,Pt.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:le.distance_vert,fragmentShader:le.distance_frag},shadow:{uniforms:Bi([Pt.lights,Pt.fog,{color:{value:new Me(0)},opacity:{value:1}}]),vertexShader:le.shadow_vert,fragmentShader:le.shadow_frag}};Kn.physical={uniforms:Bi([Kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new jt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new Me(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new Me(0)},specularColor:{value:new Me(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:le.meshphysical_vert,fragmentShader:le.meshphysical_frag};var Ac={r:0,b:0,g:0},Dx=new vt,Ed=new jt;Ed.set(-1,0,0,0,1,0,0,0,1);function Nx(s,t,e,i,n,r){let o=new Me(0),l=n===!0?0:1,a,c,h=null,u=0,f=null;function d(y){let b=y.isScene===!0?y.background:null;if(b&&b.isTexture){let _=y.backgroundBlurriness>0;b=t.get(b,_)}return b}function p(y){let b=!1,_=d(y);_===null?m(o,l):_&&_.isColor&&(m(_,1),b=!0);let w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,b){let _=d(b);_&&_.isCubeTexture?(c===void 0&&(c=new Se(new Xn(1,1,1),new de({name:"BackgroundCubeMaterial",uniforms:ur(Kn.backgroundCube.uniforms),vertexShader:Kn.backgroundCube.vertexShader,fragmentShader:Kn.backgroundCube.fragmentShader,side:Ci,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,A,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Dx.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ed),c.material.toneMapped=xe.getTransfer(_.colorSpace)!==Ee,(h!==_||u!==_.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(a===void 0&&(a=new Se(new Yn(2,2),new de({name:"BackgroundMaterial",uniforms:ur(Kn.background.uniforms),vertexShader:Kn.background.vertexShader,fragmentShader:Kn.background.fragmentShader,side:Us,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),a.geometry.deleteAttribute("normal"),Object.defineProperty(a.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(a)),a.material.uniforms.t2D.value=_,a.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,a.material.toneMapped=xe.getTransfer(_.colorSpace)!==Ee,_.matrixAutoUpdate===!0&&_.updateMatrix(),a.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==s.toneMapping)&&(a.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),a.layers.enableAll(),y.unshift(a,a.geometry,a.material,0,0,null))}function m(y,b){y.getRGB(Ac,z0(s)),e.buffers.color.setClear(Ac.r,Ac.g,Ac.b,b,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),a!==void 0&&(a.geometry.dispose(),a.material.dispose(),a=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,b=1){o.set(y),l=b,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(o,l)},render:p,addToRenderList:x,dispose:g}}function Ux(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=f(null),r=n,o=!1;function l(L,F,U,P,k){let G=!1,z=u(L,P,U,F);r!==z&&(r=z,c(r.object)),G=d(L,P,U,k),G&&p(L,P,U,k),k!==null&&t.update(k,s.ELEMENT_ARRAY_BUFFER),(G||o)&&(o=!1,_(L,F,U,P),k!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function a(){return s.createVertexArray()}function c(L){return s.bindVertexArray(L)}function h(L){return s.deleteVertexArray(L)}function u(L,F,U,P){let k=P.wireframe===!0,G=i[F.id];G===void 0&&(G={},i[F.id]=G);let z=L.isInstancedMesh===!0?L.id:0,$=G[z];$===void 0&&($={},G[z]=$);let Y=$[U.id];Y===void 0&&(Y={},$[U.id]=Y);let Q=Y[k];return Q===void 0&&(Q=f(a()),Y[k]=Q),Q}function f(L){let F=[],U=[],P=[];for(let k=0;k<e;k++)F[k]=0,U[k]=0,P[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:U,attributeDivisors:P,object:L,attributes:{},index:null}}function d(L,F,U,P){let k=r.attributes,G=F.attributes,z=0,$=U.getAttributes();for(let Y in $)if($[Y].location>=0){let at=k[Y],Ut=G[Y];if(Ut===void 0&&(Y==="instanceMatrix"&&L.instanceMatrix&&(Ut=L.instanceMatrix),Y==="instanceColor"&&L.instanceColor&&(Ut=L.instanceColor)),at===void 0||at.attribute!==Ut||Ut&&at.data!==Ut.data)return!0;z++}return r.attributesNum!==z||r.index!==P}function p(L,F,U,P){let k={},G=F.attributes,z=0,$=U.getAttributes();for(let Y in $)if($[Y].location>=0){let at=G[Y];at===void 0&&(Y==="instanceMatrix"&&L.instanceMatrix&&(at=L.instanceMatrix),Y==="instanceColor"&&L.instanceColor&&(at=L.instanceColor));let Ut={};Ut.attribute=at,at&&at.data&&(Ut.data=at.data),k[Y]=Ut,z++}r.attributes=k,r.attributesNum=z,r.index=P}function x(){let L=r.newAttributes;for(let F=0,U=L.length;F<U;F++)L[F]=0}function m(L){g(L,0)}function g(L,F){let U=r.newAttributes,P=r.enabledAttributes,k=r.attributeDivisors;U[L]=1,P[L]===0&&(s.enableVertexAttribArray(L),P[L]=1),k[L]!==F&&(s.vertexAttribDivisor(L,F),k[L]=F)}function y(){let L=r.newAttributes,F=r.enabledAttributes;for(let U=0,P=F.length;U<P;U++)F[U]!==L[U]&&(s.disableVertexAttribArray(U),F[U]=0)}function b(L,F,U,P,k,G,z){z===!0?s.vertexAttribIPointer(L,F,U,k,G):s.vertexAttribPointer(L,F,U,P,k,G)}function _(L,F,U,P){x();let k=P.attributes,G=U.getAttributes(),z=F.defaultAttributeValues;for(let $ in G){let Y=G[$];if(Y.location>=0){let Q=k[$];if(Q===void 0&&($==="instanceMatrix"&&L.instanceMatrix&&(Q=L.instanceMatrix),$==="instanceColor"&&L.instanceColor&&(Q=L.instanceColor)),Q!==void 0){let at=Q.normalized,Ut=Q.itemSize,Yt=t.get(Q);if(Yt===void 0)continue;let tt=Yt.buffer,It=Yt.type,kt=Yt.bytesPerElement,Zt=It===s.INT||It===s.UNSIGNED_INT||Q.gpuType===Wl;if(Q.isInterleavedBufferAttribute){let Dt=Q.data,ie=Dt.isInterleavedBuffer===!0?Dt.stride:Dt.itemSize,ei=Q.offset;if(Dt.isInstancedInterleavedBuffer||Dt.isInstancedBufferAttribute){for(let $t=0;$t<Y.locationSize;$t++)g(Y.location+$t,Dt.meshPerAttribute);L.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Dt.meshPerAttribute*Dt.count)}else for(let $t=0;$t<Y.locationSize;$t++)m(Y.location+$t);s.bindBuffer(s.ARRAY_BUFFER,tt);for(let $t=0;$t<Y.locationSize;$t++)b(Y.location+$t,Ut/Y.locationSize,It,at,ie*kt,(ei+Ut/Y.locationSize*$t)*kt,Zt)}else{if(Q.isInstancedBufferAttribute){for(let Dt=0;Dt<Y.locationSize;Dt++)g(Y.location+Dt,Q.meshPerAttribute);L.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let Dt=0;Dt<Y.locationSize;Dt++)m(Y.location+Dt);s.bindBuffer(s.ARRAY_BUFFER,tt);for(let Dt=0;Dt<Y.locationSize;Dt++)b(Y.location+Dt,Ut/Y.locationSize,It,at,Ut*kt,Ut/Y.locationSize*Dt*kt,Zt)}}else if(z!==void 0){let at=z[$];if(at!==void 0)switch(at.length){case 2:s.vertexAttrib2fv(Y.location,at);break;case 3:s.vertexAttrib3fv(Y.location,at);break;case 4:s.vertexAttrib4fv(Y.location,at);break;default:s.vertexAttrib1fv(Y.location,at)}}}}y()}function w(){C();for(let L in i){let F=i[L];for(let U in F){let P=F[U];for(let k in P){let G=P[k];for(let z in G)h(G[z].object),delete G[z];delete P[k]}}delete i[L]}}function A(L){if(i[L.id]===void 0)return;let F=i[L.id];for(let U in F){let P=F[U];for(let k in P){let G=P[k];for(let z in G)h(G[z].object),delete G[z];delete P[k]}}delete i[L.id]}function v(L){for(let F in i){let U=i[F];for(let P in U){let k=U[P];if(k[L.id]===void 0)continue;let G=k[L.id];for(let z in G)h(G[z].object),delete G[z];delete k[L.id]}}}function M(L){for(let F in i){let U=i[F],P=L.isInstancedMesh===!0?L.id:0,k=U[P];if(k!==void 0){for(let G in k){let z=k[G];for(let $ in z)h(z[$].object),delete z[$];delete k[G]}delete U[P],Object.keys(U).length===0&&delete i[F]}}}function C(){E(),o=!0,r!==n&&(r=n,c(r.object))}function E(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:l,reset:C,resetDefaultState:E,dispose:w,releaseStatesOfGeometry:A,releaseStatesOfObject:M,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function Fx(s,t,e){let i;function n(a){i=a}function r(a,c){s.drawArrays(i,a,c),e.update(c,i,1)}function o(a,c,h){h!==0&&(s.drawArraysInstanced(i,a,c,h),e.update(c,i,h))}function l(a,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,a,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,i,1)}this.setMode=n,this.render=r,this.renderInstances=o,this.renderMultiDraw=l}function Ox(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(v){return!(v!==an&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(v){let M=v===In&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==Wi&&v!==wn&&!M&&i.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function a(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=a(c);h!==c&&(Kt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Kt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Kt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),A=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:a,textureFormatReadable:o,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:_,maxSamples:w,samples:A}}function Bx(s){let t=this,e=null,i=0,n=!1,r=!1,o=new sn,l=new jt,a={value:null,needsUpdate:!1};this.uniform=a,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||n;return n=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=s.get(u);if(!n||p===null||p.length===0||r&&!m)r?h(null):c();else{let y=r?0:i,b=y*4,_=g.clippingState||null;a.value=_,_=h(p,f,b,d);for(let w=0;w!==b;++w)_[w]=e[w];g.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){a.value!==e&&(a.value=e,a.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=a.value,p!==!0||m===null){let g=d+x*4,y=f.matrixWorldInverse;l.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let b=0,_=d;b!==x;++b,_+=4)o.copy(u[b]).applyMatrix4(y,l),o.normal.toArray(m,_),m[_+3]=o.constant}a.value=m,a.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var Os=class extends Be{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Go(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new Xn(5,5,5),r=new de({name:"CubemapFromEquirect",uniforms:ur(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ci,blending:ar});r.uniforms.tEquirect.value=e;let o=new Se(n,r),l=e.minFilter;return e.minFilter===on&&(e.minFilter=Ve),new fs(1,10,this).update(t,o),e.minFilter=l,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,n);t.setRenderTarget(r)}},rd=256,kx=3,zx=20,Cd=256,Rd=16,Vx=3,Gx=new X,Hx=new Me,Cc=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new fs(1,10,null),this._boxMesh=new Se(new Xn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:o=256,position:l=Gx}=r,a=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=a.autoClear,f=a.autoClearColor,d=a.autoClearDepth,p=a.autoClearStencil,x=t.background;a.autoClear=!0,a.autoClearColor=!0,a.autoClearDepth=!0,a.autoClearStencil=!0,x===null&&(t.background=a.getClearColor(Hx));let m=new fs(i,n,h);return m.position.copy(l),m.update(a,t),a.autoClear=u,a.autoClearColor=f,a.autoClearDepth=d,a.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ld(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ad(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(rd,td(t))}_fromTexture(t,e){t.mapping===cr||t.mapping===Jr?this._setSize(t.image.length===0?rd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=od(t,!1,!1),i=Math.log2(t)-kx;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=od(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===cr||t.mapping===Jr?(this._cubemapMaterial===null&&(this._cubemapMaterial=ld()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ad()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Wx(),this._integrationMaterial=qx());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Rd);for(let o=0;o<=i;o++){let l=s.lodToRoughness(o,i);if(o>i-Vx)r.roughness.value=l,this._renderCube(t,o,this._integrationMaterial);else{let a=l>0?Math.log2(e)+.5*Math.log2(6/(Cd*Math.pow(l,4)))+.5:0;n.roughness.value=l,n.lodBias.value=a,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Xx());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}};function od(s,t,e){return new Os(s,{minFilter:on,generateMipmaps:t,type:In,colorSpace:Do,depthBuffer:e})}function aa(s,t,e){return new de({name:s,uniforms:t,vertexShader:le.cube_vert,fragmentShader:e,side:Ci,blending:ar,depthTest:!1,depthWrite:!1})}function Wx(){return aa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Cd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function qx(){return aa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Rd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Xx(){return aa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${zx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function ad(){return aa("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ld(){return aa("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Yx(s){let t=new WeakMap,e=new WeakMap,i=null;function n(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Vl||d===Gl)if(t.has(f)){let p=t.get(f).texture;return l(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new Os(p.height);return x.fromEquirectangularTexture(s,f),t.set(f,x),f.addEventListener("dispose",c),l(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Vl||d===Gl,x=d===cr||d===Jr;if(p||x){let m=e.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new Cc(s)),m=p?i.fromEquirectangular(f,m):i.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{let y=f.image;return p&&y&&y.height>0||x&&y&&a(y)?(i===null&&(i=new Cc(s)),m=p?i.fromEquirectangular(f):i.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function l(f,d){return d===Vl?f.mapping=cr:d===Gl&&(f.mapping=Jr),f}function a(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function Zx(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&Io("WebGLRenderer: "+i+" extension not supported."),n}}}function Jx(s,t,e,i){let n={},r=new WeakMap,o=new FinalizationRegistry(p=>delete n[p]);function l(p){a(p.target)}function a(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",l),delete n[p.id],o.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return n[x.id]!==void 0||(x.addEventListener("dispose",l),n[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let m in x)t.update(x[m],s.ARRAY_BUFFER)}function u(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=x!==null?x.array.length:m.array.length/3-1,b=m.count>=65535?ko:Bo,_=new b(Math.ceil(y/3)*6,1),w=_.array;if(x!==null){let v=x.array;g=x.version;for(let M=0,C=0;M<y;M+=3){let E=v[M+0],L=v[M+1],F=v[M+2];w[C++]=E,w[C++]=L,w[C++]=L,w[C++]=F,w[C++]=F,w[C++]=E}}else{g=m.version;for(let v=0,M=0;v<y;v+=3){let C=v+0,E=v+1,L=v+2;w[M++]=C,w[M++]=E,w[M++]=E,w[M++]=L,w[M++]=L,w[M++]=C}}_.version=g;let A=r.get(p);A&&t.remove(A),r.set(p,_)}function f(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in n){let x=n[p].deref();x!==void 0&&a(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function jx(s,t,e){let i;function n(u){i=u}let r,o;function l(u){r=u.type,o=u.bytesPerElement}function a(u,f){s.drawElements(i,f,r,u*o),e.update(f,i,1)}function c(u,f,d){d!==0&&(s.drawElementsInstanced(i,f,r,u*o,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];e.update(x,i,1)}this.setMode=n,this.setIndex=l,this.render=a,this.renderInstances=c,this.renderMultiDraw=h}function Kx(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,l){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=l*(r/3);break;case s.LINES:e.lines+=l*(r/2);break;case s.LINE_STRIP:e.lines+=l*(r-1);break;case s.LINE_LOOP:e.lines+=l*r;break;case s.POINTS:e.points+=l*r;break;default:Qt("WebGLInfo: Unknown draw mode:",o);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function $x(s,t,e){let i=new WeakMap,n=new fe;function r(o,l,a){let c=o.morphTargetInfluences,h=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(l);if(f===void 0||f.count!==u){let C=function(){v.dispose(),i.delete(l),l.removeEventListener("dispose",C)};f!==void 0&&f.texture.dispose();let d=l.morphAttributes.position!==void 0,p=l.morphAttributes.normal!==void 0,x=l.morphAttributes.color!==void 0,m=l.morphAttributes.position||[],g=l.morphAttributes.normal||[],y=l.morphAttributes.color||[],b=0;d===!0&&(b=1),p===!0&&(b=2),x===!0&&(b=3);let _=l.attributes.position.count*b,w=1;_>t.maxTextureSize&&(w=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let A=new Float32Array(_*w*4*u),v=new Fo(A,_,w,u);v.type=wn,v.needsUpdate=!0;let M=b*4;for(let E=0;E<u;E++){let L=m[E],F=g[E],U=y[E],P=_*w*4*E;for(let k=0;k<L.count;k++){let G=k*M;d===!0&&(n.fromBufferAttribute(L,k),A[P+G+0]=n.x,A[P+G+1]=n.y,A[P+G+2]=n.z,A[P+G+3]=0),p===!0&&(n.fromBufferAttribute(F,k),A[P+G+4]=n.x,A[P+G+5]=n.y,A[P+G+6]=n.z,A[P+G+7]=0),x===!0&&(n.fromBufferAttribute(U,k),A[P+G+8]=n.x,A[P+G+9]=n.y,A[P+G+10]=n.z,A[P+G+11]=U.itemSize===4?n.w:1)}}f={count:u,texture:v,size:new oe(_,w)},i.set(l,f),l.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)a.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=l.morphTargetsRelative?1:1-d;a.getUniforms().setValue(s,"morphTargetBaseInfluence",p),a.getUniforms().setValue(s,"morphTargetInfluences",c)}a.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),a.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function Qx(s,t,e,i,n){let r=new WeakMap;function o(c){let h=n.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function l(){r=new WeakMap}function a(c){let h=c.target;h.removeEventListener("dispose",a),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:l}}var tv={[y0]:"LINEAR_TONE_MAPPING",[_0]:"REINHARD_TONE_MAPPING",[b0]:"CINEON_TONE_MAPPING",[M0]:"ACES_FILMIC_TONE_MAPPING",[w0]:"AGX_TONE_MAPPING",[T0]:"NEUTRAL_TONE_MAPPING",[S0]:"CUSTOM_TONE_MAPPING"};function ev(s,t,e,i,n,r){let o=new Be(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),l=null,a=null,c=null,h=new hi;h.setAttribute("position",new ci([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ci([0,2,0,0,2,0],2));let u=new El({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Se(h,u),d=new us(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,y=null,b=[],_=!1;this.setSize=function(w,A){o.setSize(w,A),l!==null&&l.setSize(w,A),a!==null&&a.setSize(w,A);for(let v=0;v<b.length;v++){let M=b[v];M.setSize&&M.setSize(w,A)}},this.setEffects=function(w){b=w,_=b.length>0&&b[0].isRenderPass===!0;let A=o.width,v=o.height;b.length>0&&l===null&&(l=new Be(A,v,{type:In,depthBuffer:!1,stencilBuffer:!1}),a=new Be(A,v,{type:In,depthBuffer:!1,stencilBuffer:!1}));let M=n===!0&&b.some(C=>C.needsDepthTexture===!0);M!==(o.depthTexture!==null)&&(M===!0&&c===null&&(c=new Ei(A,v),r===!0&&(c.format=ds,c.type=hr)),o.dispose(),o.depthTexture=M?c:null,o.resolveDepthBuffer=M,o.storeMultisampledDepthBuffer=M);for(let C=0;C<b.length;C++){let E=b[C];E.setSize&&E.setSize(A,v),M&&E.needsDepthTexture===!0&&E.setDepthTexture&&E.setDepthTexture(c)}},this.begin=function(w,A){if(m||w.toneMapping===Zn&&b.length===0)return!1;if(y=A,A!==null){let v=A.width,M=A.height;(o.width!==v||o.height!==M)&&this.setSize(v,M)}return _===!1&&w.setRenderTarget(o),g=w.toneMapping,w.toneMapping=Zn,!0},this.hasRenderPass=function(){return _},this.end=function(w,A){w.toneMapping=g,m=!0;let v=o,M=l;for(let C=0;C<b.length;C++){let E=b[C];E.enabled!==!1&&(E.render(w,M,v,A),E.needsSwap!==!1&&(v=M,M=M===l?a:l))}if(p!==w.outputColorSpace||x!==w.toneMapping){p=w.outputColorSpace,x=w.toneMapping,u.defines={},xe.getTransfer(p)===Ee&&(u.defines.SRGB_TRANSFER="");let C=tv[x];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=v.texture,w.setRenderTarget(y),w.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),l!==null&&l.dispose(),a!==null&&a.dispose(),h.dispose(),u.dispose()}}var Pd=new Oi,Id=new Ei(1,1),Ld=new Ho(1),Dd=new Fo,Nd=new Gr,Ud=new Go,cd=[],hd=[],ud=new Float32Array(16),fd=new Float32Array(9),dd=new Float32Array(4);function $r(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=cd[n];if(r===void 0&&(r=new Float32Array(n),cd[n]=r),t!==0){i.toArray(r,0);for(let o=1,l=0;o!==t;++o)l+=e,s[o].toArray(r,l)}return r}function fi(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function di(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function Pc(s,t){let e=hd[t];e===void 0&&(e=new Int32Array(t),hd[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function iv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function nv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fi(e,t))return;s.uniform2fv(this.addr,t),di(e,t)}}function sv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(fi(e,t))return;s.uniform3fv(this.addr,t),di(e,t)}}function rv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fi(e,t))return;s.uniform4fv(this.addr,t),di(e,t)}}function ov(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(fi(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),di(e,t)}else{if(fi(e,i))return;dd.set(i),s.uniformMatrix2fv(this.addr,!1,dd),di(e,i)}}function av(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(fi(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),di(e,t)}else{if(fi(e,i))return;fd.set(i),s.uniformMatrix3fv(this.addr,!1,fd),di(e,i)}}function lv(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(fi(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),di(e,t)}else{if(fi(e,i))return;ud.set(i),s.uniformMatrix4fv(this.addr,!1,ud),di(e,i)}}function cv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function hv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fi(e,t))return;s.uniform2iv(this.addr,t),di(e,t)}}function uv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fi(e,t))return;s.uniform3iv(this.addr,t),di(e,t)}}function fv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fi(e,t))return;s.uniform4iv(this.addr,t),di(e,t)}}function dv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function pv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fi(e,t))return;s.uniform2uiv(this.addr,t),di(e,t)}}function mv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fi(e,t))return;s.uniform3uiv(this.addr,t),di(e,t)}}function gv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fi(e,t))return;s.uniform4uiv(this.addr,t),di(e,t)}}function Ic(s){return s.version===0&&(s.compareFunction=U0,s.needsUpdate=!0),s}function xv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=Ic(Id):r=Pd,e.setTexture2D(t||r,n)}function vv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Nd,n)}function yv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Ic(Ld):r=Ud,e.setTextureCube(t||r,n)}function _v(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Dd,n)}function bv(s){switch(s){case 5126:return iv;case 35664:return nv;case 35665:return sv;case 35666:return rv;case 35674:return ov;case 35675:return av;case 35676:return lv;case 5124:case 35670:return cv;case 35667:case 35671:return hv;case 35668:case 35672:return uv;case 35669:case 35673:return fv;case 5125:return dv;case 36294:return pv;case 36295:return mv;case 36296:return gv;case 35678:case 36198:case 36298:case 36306:case 35682:return xv;case 35679:case 36299:case 36307:return vv;case 35680:case 36300:case 36308:case 36293:return yv;case 36289:case 36303:case 36311:case 36292:return _v}}function Mv(s,t){s.uniform1fv(this.addr,t)}function Sv(s,t){let e=$r(t,this.size,2);s.uniform2fv(this.addr,e)}function wv(s,t){let e=$r(t,this.size,3);s.uniform3fv(this.addr,e)}function Tv(s,t){let e=$r(t,this.size,4);s.uniform4fv(this.addr,e)}function Av(s,t){let e=$r(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Ev(s,t){let e=$r(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Cv(s,t){let e=$r(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Rv(s,t){s.uniform1iv(this.addr,t)}function Pv(s,t){s.uniform2iv(this.addr,t)}function Iv(s,t){s.uniform3iv(this.addr,t)}function Lv(s,t){s.uniform4iv(this.addr,t)}function Dv(s,t){s.uniform1uiv(this.addr,t)}function Nv(s,t){s.uniform2uiv(this.addr,t)}function Uv(s,t){s.uniform3uiv(this.addr,t)}function Fv(s,t){s.uniform4uiv(this.addr,t)}function Ov(s,t,e){let i=this.cache,n=t.length,r=Pc(e,n);fi(i,r)||(s.uniform1iv(this.addr,r),di(i,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=Ic(Id):o=Pd;for(let l=0;l!==n;++l)e.setTexture2D(t[l]||o,r[l])}function Bv(s,t,e){let i=this.cache,n=t.length,r=Pc(e,n);fi(i,r)||(s.uniform1iv(this.addr,r),di(i,r));for(let o=0;o!==n;++o)e.setTexture3D(t[o]||Nd,r[o])}function kv(s,t,e){let i=this.cache,n=t.length,r=Pc(e,n);fi(i,r)||(s.uniform1iv(this.addr,r),di(i,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=Ic(Ld):o=Ud;for(let l=0;l!==n;++l)e.setTextureCube(t[l]||o,r[l])}function zv(s,t,e){let i=this.cache,n=t.length,r=Pc(e,n);fi(i,r)||(s.uniform1iv(this.addr,r),di(i,r));for(let o=0;o!==n;++o)e.setTexture2DArray(t[o]||Dd,r[o])}function Vv(s){switch(s){case 5126:return Mv;case 35664:return Sv;case 35665:return wv;case 35666:return Tv;case 35674:return Av;case 35675:return Ev;case 35676:return Cv;case 5124:case 35670:return Rv;case 35667:case 35671:return Pv;case 35668:case 35672:return Iv;case 35669:case 35673:return Lv;case 5125:return Dv;case 36294:return Nv;case 36295:return Uv;case 36296:return Fv;case 35678:case 36198:case 36298:case 36306:case 35682:return Ov;case 35679:case 36299:case 36307:return Bv;case 35680:case 36300:case 36308:case 36293:return kv;case 36289:case 36303:case 36311:case 36292:return zv}}var X0=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=bv(e.type)}},Y0=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Vv(e.type)}},Z0=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,o=n.length;r!==o;++r){let l=n[r];l.setValue(t,e[l.id],i)}}},W0=/(\w+)(\])?(\[|\.)?/g;function pd(s,t){s.seq.push(t),s.map[t.id]=t}function Gv(s,t,e){let i=s.name,n=i.length;for(W0.lastIndex=0;;){let r=W0.exec(i),o=W0.lastIndex,l=r[1],a=r[2]==="]",c=r[3];if(a&&(l=l|0),c===void 0||c==="["&&o+2===n){pd(e,c===void 0?new X0(l,s,t):new Y0(l,s,t));break}else{let u=e.map[l];u===void 0&&(u=new Z0(l),pd(e,u)),e=u}}}var Kr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let l=t.getActiveUniform(e,o),a=t.getUniformLocation(e,l.name);Gv(l,a,this)}let n=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(o):r.push(o);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,o=e.length;r!==o;++r){let l=e[r],a=i[l.id];a.needsUpdate!==!1&&l.setValue(t,a.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let o=t[n];o.id in e&&i.push(o)}return i}};function md(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var Hv=37297,Wv=0;function qv(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=n;o<r;o++){let l=o+1;i.push(`${l===t?">":" "} ${l}: ${e[o]}`)}return i.join(`
`)}var gd=new jt;function Xv(s){xe._getMatrix(gd,xe.workingColorSpace,s);let t=`mat3( ${gd.elements.map(e=>e.toFixed(4))} )`;switch(xe.getTransfer(s)){case No:return[t,"LinearTransferOETF"];case Ee:return[t,"sRGBTransferOETF"];default:return Kt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function xd(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let l=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+qv(s.getShaderSource(t),l)}else return r}function Yv(s,t){let e=Xv(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Zv={[y0]:"Linear",[_0]:"Reinhard",[b0]:"Cineon",[M0]:"ACESFilmic",[w0]:"AgX",[T0]:"Neutral",[S0]:"Custom"};function Jv(s,t){let e=Zv[t];return e===void 0?(Kt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ec=new X;function jv(){xe.getLuminanceCoefficients(Ec);let s=Ec.x.toFixed(4),t=Ec.y.toFixed(4),e=Ec.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Kv(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(oa).join(`
`)}function $v(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Qv(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),o=r.name,l=1;r.type===s.FLOAT_MAT2&&(l=2),r.type===s.FLOAT_MAT3&&(l=3),r.type===s.FLOAT_MAT4&&(l=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:l}}return e}function oa(s){return s!==""}function vd(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function yd(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var t2=/^[ \t]*#include +<([\w\d./]+)>/gm;function J0(s){return s.replace(t2,e2)}function e2(s,t){let e=le[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return J0(e)}var i2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _d(s){return s.replace(i2,n2)}function n2(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function bd(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var s2={[jo]:"SHADOWMAP_TYPE_PCF",[Yr]:"SHADOWMAP_TYPE_VSM"};function r2(s){return s2[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var o2={[Jr]:"ENVMAP_MODE_REFRACTION"};function a2(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":o2[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var l2={[v0]:"ENVMAP_BLENDING_MULTIPLY",[Bf]:"ENVMAP_BLENDING_MIX",[kf]:"ENVMAP_BLENDING_ADD"};function c2(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":l2[s.combine]||"ENVMAP_BLENDING_NONE"}function h2(s,t,e,i){let n=s.getContext(),r=e.defines,o=e.vertexShader,l=e.fragmentShader,a=r2(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=a2(e),u=c2(e),f=Kv(e),d=$v(r),p=n.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(oa).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(oa).join(`
`),m.length>0&&(m+=`
`)):(x=[bd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+a:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(oa).join(`
`),m=[bd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+a:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Zn?"#define TONE_MAPPING":"",e.toneMapping!==Zn?le.tonemapping_pars_fragment:"",e.toneMapping!==Zn?Jv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",le.colorspace_pars_fragment,Yv("linearToOutputTexel",e.outputColorSpace),jv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(oa).join(`
`)),o=J0(o),o=vd(o,e),o=yd(o,e),l=J0(l),l=vd(l,e),l=yd(l,e),o=_d(o),l=_d(l),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===F0?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===F0?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+x+o,b=g+m+l,_=md(n,n.VERTEX_SHADER,y),w=md(n,n.FRAGMENT_SHADER,b);n.attachShader(p,_),n.attachShader(p,w),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function A(E){if(s.debug.checkShaderErrors){let L=n.getProgramInfoLog(p)||"",F=n.getShaderInfoLog(_)||"",U=n.getShaderInfoLog(w)||"",P=L.trim(),k=F.trim(),G=U.trim(),z=!0,$=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,_,w);else{let Y=xd(n,_,"vertex"),Q=xd(n,w,"fragment");Qt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+P+`
`+Y+`
`+Q)}else P!==""?Kt("WebGLProgram: Program Info Log:",P):(k===""||G==="")&&($=!1);$&&(E.diagnostics={runnable:z,programLog:P,vertexShader:{log:k,prefix:x},fragmentShader:{log:G,prefix:m}})}n.deleteShader(_),n.deleteShader(w),v=new Kr(n,p),M=Qv(n,p)}let v;this.getUniforms=function(){return v===void 0&&A(this),v};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=n.getProgramParameter(p,Hv)),C},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Wv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=w,this}var u2=0,j0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new K0(t),e.set(t,i)),i}},K0=class{constructor(t){this.id=u2++,this.code=t,this.usedTimes=0}};function f2(s){return s===Fs||s===ia||s===na}function d2(s,t,e,i,n,r){let o=new Hr,l=new j0,a=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return a.add(v),v===0?"uv":`uv${v}`}function p(v,M,C,E,L,F){let U=E.fog,P=L.geometry,k=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?E.environment:null,G=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,z=t.get(v.envMap||k,G),$=f[v.type],Y=i.precision;v.precision!==null&&(Y=i.getMaxPrecision(v.precision),Y!==v.precision&&Kt("WebGLProgram.getParameters:",v.precision,"not supported, using",Y,"instead."));let Q=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,at=Q!==void 0?Q.length:0,Ut=0;P.morphAttributes.position!==void 0&&(Ut=1),P.morphAttributes.normal!==void 0&&(Ut=2),P.morphAttributes.color!==void 0&&(Ut=3);let Yt,tt,It,kt;if($){let Rt=Kn[$];Yt=Rt.vertexShader,tt=Rt.fragmentShader}else{Yt=v.vertexShader,tt=v.fragmentShader;let Rt=l.getVertexShaderStage(v),Pe=l.getFragmentShaderStage(v);l.update(v,Rt,Pe),It=Rt.id,kt=Pe.id}let Zt=s.getRenderTarget(),Dt=s.state.buffers.depth.getReversed(),ie=L.isInstancedMesh===!0,ei=L.isBatchedMesh===!0,$t=!!v.map,Re=!!v.matcap,De=!!z,pe=De&&z.isPMREMTexture===!0,wi=!!v.aoMap,oi=!!v.lightMap,Ki=!!v.bumpMap&&v.wireframe===!1,Je=!!v.normalMap,Vn=!!v.displacementMap,xi=!!v.emissiveMap,mn=!!v.metalnessMap,gn=!!v.roughnessMap,xn=v.anisotropy>0,B=v.clearcoat>0,vn=v.diffuseRoughness>0,qe=v.dispersion>0,Xe=v.retroreflectivity>0,Et=v.iridescence>0,ai=v.sheen>0,Jt=v.transmission>0,te=xn&&!!v.anisotropyMap,I=B&&!!v.clearcoatMap,S=B&&!!v.clearcoatNormalMap,W=B&&!!v.clearcoatRoughnessMap,pt=vn&&!!v.diffuseRoughnessMap,st=Et&&!!v.iridescenceMap,yt=Et&&!!v.iridescenceThicknessMap,Tt=ai&&!!v.sheenColorMap,et=ai&&!!v.sheenRoughnessMap,it=!!v.specularMap,bt=!!v.specularColorMap,N=!!v.specularIntensityMap,nt=Jt&&!!v.transmissionMap,K=Jt&&!!v.thicknessMap,Mt=!!v.gradientMap,xt=!!v.alphaMap,_t=v.alphaTest>0,Wt=!!v.alphaHash,ae=!!v.extensions,gt=Zn;v.toneMapped&&(Zt===null||Zt.isXRRenderTarget===!0)&&(gt=s.toneMapping);let qt=pe?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,re={shaderID:$,shaderType:v.type,shaderName:v.name,vertexShader:Yt,fragmentShader:tt,defines:v.defines,customVertexShaderID:It,customFragmentShaderID:kt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:Y,batching:ei,batchingColor:ei&&L._colorsTexture!==null,instancing:ie,instancingColor:ie&&L.instanceColor!==null,instancingMorph:ie&&L.morphTexture!==null,outputColorSpace:Zt===null?s.outputColorSpace:Zt.isXRRenderTarget===!0?Zt.texture.colorSpace:xe.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:$t,matcap:Re,envMap:De,envMapMode:De&&z.mapping,envMapPMREM:pe,envMapMaxLod:pe?qt.length-1:null,envMapSize:pe?qt[0].width:null,aoMap:wi,lightMap:oi,bumpMap:Ki,normalMap:Je,displacementMap:Vn,emissiveMap:xi,normalMapObjectSpace:Je&&v.normalMapType===Gf,normalMapTangentSpace:Je&&v.normalMapType===D0,packedNormalMap:Je&&v.normalMapType===D0&&f2(v.normalMap.format),metalnessMap:mn,roughnessMap:gn,anisotropy:xn,anisotropyMap:te,clearcoat:B,clearcoatMap:I,clearcoatNormalMap:S,clearcoatRoughnessMap:W,diffuseRoughness:vn,diffuseRoughnessMap:pt,dispersion:qe,retroreflection:Xe,iridescence:Et,iridescenceMap:st,iridescenceThicknessMap:yt,sheen:ai,sheenColorMap:Tt,sheenRoughnessMap:et,specularMap:it,specularColorMap:bt,specularIntensityMap:N,transmission:Jt,transmissionMap:nt,thicknessMap:K,gradientMap:Mt,opaque:v.transparent===!1&&v.blending===Zr&&v.alphaToCoverage===!1,alphaMap:xt,alphaTest:_t,alphaHash:Wt,combine:v.combine,mapUv:$t&&d(v.map.channel),aoMapUv:wi&&d(v.aoMap.channel),lightMapUv:oi&&d(v.lightMap.channel),bumpMapUv:Ki&&d(v.bumpMap.channel),normalMapUv:Je&&d(v.normalMap.channel),displacementMapUv:Vn&&d(v.displacementMap.channel),emissiveMapUv:xi&&d(v.emissiveMap.channel),metalnessMapUv:mn&&d(v.metalnessMap.channel),roughnessMapUv:gn&&d(v.roughnessMap.channel),anisotropyMapUv:te&&d(v.anisotropyMap.channel),clearcoatMapUv:I&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:S&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:pt&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:st&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:yt&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:Tt&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:et&&d(v.sheenRoughnessMap.channel),specularMapUv:it&&d(v.specularMap.channel),specularColorMapUv:bt&&d(v.specularColorMap.channel),specularIntensityMapUv:N&&d(v.specularIntensityMap.channel),transmissionMapUv:nt&&d(v.transmissionMap.channel),thicknessMapUv:K&&d(v.thicknessMap.channel),alphaMapUv:xt&&d(v.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(Je||xn),vertexNormals:!!P.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!P.attributes.uv&&($t||xt),fog:!!U,useFog:v.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||P.attributes.normal===void 0&&Je===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Dt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:at,morphTextureStride:Ut,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:F.filter(Rt=>Rt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:gt,decodeVideoTexture:$t&&v.map.isVideoTexture===!0&&xe.getTransfer(v.map.colorSpace)===Ee,decodeVideoTextureEmissive:xi&&v.emissiveMap.isVideoTexture===!0&&xe.getTransfer(v.emissiveMap.colorSpace)===Ee,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===we,flipSided:v.side===Ci,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:ae&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&v.extensions.multiDraw===!0||ei)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return re.vertexUv1s=a.has(1),re.vertexUv2s=a.has(2),re.vertexUv3s=a.has(3),a.clear(),re}function x(v){let M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(let C in v.defines)M.push(C),M.push(v.defines[C]);return v.isRawShaderMaterial===!1&&(m(M,v),g(M,v),M.push(s.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function m(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapPMREM),v.push(M.envMapMaxLod),v.push(M.envMapSize),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.diffuseRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.numSunLights),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numSunLightShadows),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.numLightProbeGrids),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function g(v,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.retroreflection&&o.enable(24),M.diffuseRoughness&&o.enable(25),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),M.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function y(v){let M=f[v.type],C;if(M){let E=Kn[M];C=id.clone(E.uniforms)}else C=v.uniforms;return C}function b(v,M){let C=h.get(M);return C!==void 0?++C.usedTimes:(C=new h2(s,M,v,n),c.push(C),h.set(M,C)),C}function _(v){if(--v.usedTimes===0){let M=c.indexOf(v);c[M]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function w(v){l.remove(v)}function A(){l.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:b,releaseProgram:_,releaseShaderCache:w,programs:c,dispose:A}}function p2(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let l=s.get(o);return l===void 0&&(l={},s.set(o,l)),l}function i(o){s.delete(o)}function n(o,l,a){s.get(o)[l]=a}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function m2(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Md(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Sd(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function l(f,d,p,x,m,g){let y=s[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},s[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=o(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=m,y.group=g),t++,y}function a(f,d,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);let b=l(f,d,p,x,m,g);p.transmission>0?i.push(b):p.transparent===!0?n.push(b):e.push(b)}function c(f,d,p,x,m,g){let y=l(f,d,p,x,m,g);p.transmission>0?i.unshift(y):p.transparent===!0?n.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||m2),i.length>1&&i.sort(d||Md),n.length>1&&n.sort(d||Md)}function u(){for(let f=t,d=s.length;f<d;f++){let p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:a,unshift:c,finish:u,sort:h}}function g2(){let s=new WeakMap;function t(i,n){let r=s.get(i),o;return r===void 0?(o=new Sd,s.set(i,[o])):n>=r.length?(o=new Sd,r.push(o)):o=r[n],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function x2(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new X,color:new Me};break;case"SpotLight":e={position:new X,direction:new X,color:new Me,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new X,color:new Me,distance:0,decay:0};break;case"HemisphereLight":e={direction:new X,skyColor:new Me,groundColor:new Me};break;case"RectAreaLight":e={color:new Me,position:new X,halfWidth:new X,halfHeight:new X};break}return s[t.id]=e,e}}}function v2(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var y2=0;function _2(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function b2(s){let t=new x2,e=v2(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new X);let n=new X,r=new vt,o=new vt;function l(c){let h=0,u=0,f=0;for(let F=0;F<9;F++)i.probe[F].set(0,0,0);let d=0,p=0,x=0,m=0,g=0,y=0,b=0,_=0,w=0,A=0,v=0,M=0,C=0,E=0;c.sort(_2);for(let F=0,U=c.length;F<U;F++){let P=c[F],k=P.color,G=P.intensity,z=P.distance,$=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Fs?$=P.shadow.map.texture:$=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=k.r*G,u+=k.g*G,f+=k.b*G;else if(P.isLightProbe){for(let Y=0;Y<9;Y++)i.probe[Y].addScaledVector(P.sh.coefficients[Y],G);E++}else if(P.isSunLight){let Y=t.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Q=P.shadow,at=e.get(P);at.shadowIntensity=Q.intensity,at.shadowBias=Q.bias,at.shadowNormalBias=Q.normalBias,at.shadowRadius=Q.radius,at.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),i.sunShadow[p]=at,i.sunShadowMap[p]=$;let Ut=Q.getViewportCount();for(let Yt=0;Yt<Ut;Yt++)i.sunShadowMatrix[x+Yt]=Q.getMatrix(Yt),i.sunShadowCascade[x+Yt]=Q._cascadeData[Yt];x+=Ut,p++}i.sun[d]=Y,d++}else if(P.isDirectionalLight){let Y=t.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Q=P.shadow,at=e.get(P);at.shadowIntensity=Q.intensity,at.shadowBias=Q.bias,at.shadowNormalBias=Q.normalBias,at.shadowRadius=Q.radius,at.shadowMapSize=Q.mapSize,i.directionalShadow[m]=at,i.directionalShadowMap[m]=$,i.directionalShadowMatrix[m]=P.shadow.matrix,w++}i.directional[m]=Y,m++}else if(P.isSpotLight){let Y=t.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(k).multiplyScalar(G),Y.distance=z,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,i.spot[y]=Y;let Q=P.shadow;if(P.map&&(i.spotLightMap[M]=P.map,M++,Q.updateMatrices(P),P.castShadow&&C++),i.spotLightMatrix[y]=Q.matrix,P.castShadow){let at=e.get(P);at.shadowIntensity=Q.intensity,at.shadowBias=Q.bias,at.shadowNormalBias=Q.normalBias,at.shadowRadius=Q.radius,at.shadowMapSize=Q.mapSize,i.spotShadow[y]=at,i.spotShadowMap[y]=$,v++}y++}else if(P.isRectAreaLight){let Y=t.get(P);Y.color.copy(k).multiplyScalar(G),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),i.rectArea[b]=Y,b++}else if(P.isPointLight){let Y=t.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){let Q=P.shadow,at=e.get(P);at.shadowIntensity=Q.intensity,at.shadowBias=Q.bias,at.shadowNormalBias=Q.normalBias,at.shadowRadius=Q.radius,at.shadowMapSize=Q.mapSize,at.shadowCameraNear=Q.camera.near,at.shadowCameraFar=Q.camera.far,i.pointShadow[g]=at,i.pointShadowMap[g]=$,i.pointShadowMatrix[g]=P.shadow.matrix,A++}i.point[g]=Y,g++}else if(P.isHemisphereLight){let Y=t.get(P);Y.skyColor.copy(P.color).multiplyScalar(G),Y.groundColor.copy(P.groundColor).multiplyScalar(G),i.hemi[_]=Y,_++}}b>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Pt.LTC_FLOAT_1,i.rectAreaLTC2=Pt.LTC_FLOAT_2):(i.rectAreaLTC1=Pt.LTC_HALF_1,i.rectAreaLTC2=Pt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let L=i.hash;(L.sunLength!==d||L.directionalLength!==m||L.pointLength!==g||L.spotLength!==y||L.rectAreaLength!==b||L.hemiLength!==_||L.numSunShadows!==p||L.numDirectionalShadows!==w||L.numPointShadows!==A||L.numSpotShadows!==v||L.numSpotMaps!==M||L.numLightProbes!==E)&&(i.sun.length=d,i.directional.length=m,i.spot.length=y,i.rectArea.length=b,i.point.length=g,i.hemi.length=_,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=A,i.pointShadowMap.length=A,i.pointShadowMatrix.length=A,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+M-C,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=E,L.sunLength=d,L.directionalLength=m,L.pointLength=g,L.spotLength=y,L.rectAreaLength=b,L.hemiLength=_,L.numSunShadows=p,L.numDirectionalShadows=w,L.numPointShadows=A,L.numSpotShadows=v,L.numSpotMaps=M,L.numLightProbes=E,i.version=y2++)}function a(c,h){let u=0,f=0,d=0,p=0,x=0,m=0,g=h.matrixWorldInverse;for(let y=0,b=c.length;y<b;y++){let _=c[y];if(_.isSunLight){let w=i.sun[u];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(g),u++}else if(_.isDirectionalLight){let w=i.directional[f];w.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),f++}else if(_.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),p++}else if(_.isRectAreaLight){let w=i.rectArea[x];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(g),o.identity(),r.copy(_.matrixWorld),r.premultiply(g),o.extractRotation(r),w.halfWidth.set(_.width*.5,0,0),w.halfHeight.set(0,_.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),x++}else if(_.isPointLight){let w=i.point[d];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(g),d++}else if(_.isHemisphereLight){let w=i.hemi[m];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:l,setupView:a,state:i}}function wd(s){let t=new b2(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function o(u){u.isLightProbeGrid?n.push(u):e.push(u)}function l(u){i.push(u)}function a(){t.setup(e),n.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:a,setupLightsView:c,pushLight:o,pushShadow:l}}function M2(s){let t=new WeakMap;function e(n,r=0){let o=t.get(n),l;return o===void 0?(l=new wd(s),t.set(n,[l])):r>=o.length?(l=new wd(s),o.push(l)):l=o[r],l}function i(){t=new WeakMap}return{get:e,dispose:i}}var S2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,w2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,T2=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],A2=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],Td=new vt,ra=new X,q0=new X;function E2(s,t,e){let i=new rr,n=new oe,r=new oe,o=new fe,l=new Cl,a=new Rl,c={},h=e.maxTextureSize,u={[Us]:Ci,[Ci]:Us,[we]:we},f=new de({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:S2,fragmentShader:w2}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new hi;p.setAttribute("position",new Ai(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Se(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=jo;let g=this.type;this.render=function(A,v,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===yf&&(Kt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=jo);let C=s.getRenderTarget(),E=s.getActiveCubeFace(),L=s.getActiveMipmapLevel(),F=s.state;F.setBlending(ar),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let U=g!==this.type;U&&v.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(k=>k.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,k=A.length;P<k;P++){let G=A[P],z=G.shadow;if(z===void 0){Kt("WebGLShadowMap:",G,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);let $=z.getFrameExtents();n.multiply($),r.copy(z.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/$.x),n.x=r.x*$.x,z.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/$.y),n.y=r.y*$.y,z.mapSize.y=r.y));let Y=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=Y,z.map===null||U===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Yr){if(G.isPointLight){Kt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Be(n.x,n.y,{format:Fs,type:In,minFilter:Ve,magFilter:Ve,generateMipmaps:!1}),z.map.texture.name=G.name+".shadowMap",z.map.depthTexture=new Ei(n.x,n.y,wn),z.map.depthTexture.name=G.name+".shadowMapDepth",z.map.depthTexture.format=ls,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=si,z.map.depthTexture.magFilter=si}else G.isPointLight?(z.map=new Os(n.x),z.map.depthTexture=new Ho(n.x,ui)):(z.map=new Be(n.x,n.y),z.map.depthTexture=new Ei(n.x,n.y,ui)),z.map.depthTexture.name=G.name+".shadowMap",z.map.depthTexture.format=ls,this.type===jo?(z.map.depthTexture.compareFunction=Y?N0:ps,z.map.depthTexture.minFilter=Ve,z.map.depthTexture.magFilter=Ve):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=si,z.map.depthTexture.magFilter=si);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);let Q=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();G.isPointLight!==!0&&z.updateMatrices(G,M);let at=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:M.layers;for(let Ut=0;Ut<Q;Ut++){let Yt=z.getCamera(Ut);if(G.isPointLight){let tt=z.camera,It=z.matrix,kt=G.distance||tt.far;kt!==tt.far&&(tt.far=kt,tt.updateProjectionMatrix()),ra.setFromMatrixPosition(G.matrixWorld),tt.position.copy(ra),q0.copy(tt.position),q0.add(T2[Ut]),tt.up.copy(A2[Ut]),tt.lookAt(q0),tt.updateMatrixWorld(),It.makeTranslation(-ra.x,-ra.y,-ra.z),Td.multiplyMatrices(tt.projectionMatrix,tt.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Td,tt.coordinateSystem,tt.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,Ut),s.clear();else{Ut===0&&(s.setRenderTarget(z.map),s.clear());let tt=z.getViewport(Ut);o.set(r.x*tt.x,r.y*tt.y,r.x*tt.z,r.y*tt.w),F.viewport(o)}i=z.getFrustum(Ut),_(v,M,Yt,G,at,this.type)}z.isPointLightShadow!==!0&&this.type===Yr&&y(z,M),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(C,E,L)};function y(A,v){let M=t.update(x);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null?A.mapPass=new Be(n.x,n.y,{format:Fs,type:In}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),f.uniforms.shadow_pass.value=A.map.depthTexture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,s.setRenderTarget(A.mapPass),s.clear(),s.renderBufferDirect(v,null,M,f,x,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value.set(A.map.width,A.map.height),d.uniforms.radius.value=A.radius,s.setRenderTarget(A.map),s.clear(),s.renderBufferDirect(v,null,M,d,x,null)}function b(A,v,M,C){let E=null,L=M.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(L!==void 0)E=L;else if(E=M.isPointLight===!0?a:l,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let F=E.uuid,U=v.uuid,P=c[F];P===void 0&&(P={},c[F]=P);let k=P[U];k===void 0&&(k=E.clone(),P[U]=k,v.addEventListener("dispose",w)),E=k}if(E.visible=v.visible,E.wireframe=v.wireframe,C===Yr?E.side=v.shadowSide!==null?v.shadowSide:v.side:E.side=v.shadowSide!==null?v.shadowSide:u[v.side],E.alphaMap=v.alphaMap,E.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,E.map=v.map,E.clipShadows=v.clipShadows,E.clippingPlanes=v.clippingPlanes,E.clipIntersection=v.clipIntersection,E.displacementMap=v.displacementMap,E.displacementScale=v.displacementScale,E.displacementBias=v.displacementBias,E.wireframeLinewidth=v.wireframeLinewidth,E.linewidth=v.linewidth,M.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let F=s.properties.get(E);F.light=M}return E}function _(A,v,M,C,E,L){if(A.visible===!1)return;if(A.layers.test(E)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&L===Yr)&&(!A.frustumCulled||A.intersectsFrustum(i))){A.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,A.matrixWorld);let P=t.update(A),k=A.material;if(Array.isArray(k)){let G=P.groups;for(let z=0,$=G.length;z<$;z++){let Y=G[z],Q=k[Y.materialIndex];if(Q&&Q.visible){let at=b(A,Q,C,L);A.onBeforeShadow(s,A,v,M,P,at,Y),s.renderBufferDirect(M,null,P,at,A,Y),A.onAfterShadow(s,A,v,M,P,at,Y)}}}else if(k.visible){let G=b(A,k,C,L);A.onBeforeShadow(s,A,v,M,P,G,null),s.renderBufferDirect(M,null,P,G,A,null),A.onAfterShadow(s,A,v,M,P,G,null)}}let U=A.children;for(let P=0,k=U.length;P<k;P++)_(U[P],v,M,C,E,L)}function w(A){A.target.removeEventListener("dispose",w);for(let M in c){let C=c[M],E=A.target.uuid;E in C&&(C[E].dispose(),delete C[E])}}}function C2(s,t){function e(){let N=!1,nt=new fe,K=null,Mt=new fe(0,0,0,0);return{setMask:function(xt){K!==xt&&!N&&(s.colorMask(xt,xt,xt,xt),K=xt)},setLocked:function(xt){N=xt},setClear:function(xt,_t,Wt,ae,gt){gt===!0&&(xt*=ae,_t*=ae,Wt*=ae),nt.set(xt,_t,Wt,ae),Mt.equals(nt)===!1&&(s.clearColor(xt,_t,Wt,ae),Mt.copy(nt))},reset:function(){N=!1,K=null,Mt.set(-1,0,0,0)}}}function i(){let N=!1,nt=!1,K=null,Mt=null,xt=null;return{setReversed:function(_t){if(nt!==_t){let Wt=t.get("EXT_clip_control");_t?Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.ZERO_TO_ONE_EXT):Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.NEGATIVE_ONE_TO_ONE_EXT),nt=_t;let ae=xt;xt=null,this.setClear(ae)}},getReversed:function(){return nt},setTest:function(_t){_t?Dt(s.DEPTH_TEST):ie(s.DEPTH_TEST)},setMask:function(_t){K!==_t&&!N&&(s.depthMask(_t),K=_t)},setFunc:function(_t){if(nt&&(_t=Qf[_t]),Mt!==_t){switch(_t){case dl:s.depthFunc(s.NEVER);break;case pl:s.depthFunc(s.ALWAYS);break;case ml:s.depthFunc(s.LESS);break;case Ps:s.depthFunc(s.LEQUAL);break;case gl:s.depthFunc(s.EQUAL);break;case xl:s.depthFunc(s.GEQUAL);break;case vl:s.depthFunc(s.GREATER);break;case yl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Mt=_t}},setLocked:function(_t){N=_t},setClear:function(_t){xt!==_t&&(xt=_t,nt&&(_t=1-_t),s.clearDepth(_t))},reset:function(){N=!1,K=null,Mt=null,xt=null,nt=!1}}}function n(){let N=!1,nt=null,K=null,Mt=null,xt=null,_t=null,Wt=null,ae=null,gt=null;return{setTest:function(qt){N||(qt?Dt(s.STENCIL_TEST):ie(s.STENCIL_TEST))},setMask:function(qt){nt!==qt&&!N&&(s.stencilMask(qt),nt=qt)},setFunc:function(qt,re,Rt){(K!==qt||Mt!==re||xt!==Rt)&&(s.stencilFunc(qt,re,Rt),K=qt,Mt=re,xt=Rt)},setOp:function(qt,re,Rt){(_t!==qt||Wt!==re||ae!==Rt)&&(s.stencilOp(qt,re,Rt),_t=qt,Wt=re,ae=Rt)},setLocked:function(qt){N=qt},setClear:function(qt){gt!==qt&&(s.clearStencil(qt),gt=qt)},reset:function(){N=!1,nt=null,K=null,Mt=null,xt=null,_t=null,Wt=null,ae=null,gt=null}}}let r=new e,o=new i,l=new n,a={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,b=null,_=null,w=null,A=null,v=null,M=new Me(0,0,0),C=0,E=!1,L=null,F=null,U=null,P=null,k=null,G=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,$=0,Y=s.getParameter(s.VERSION);Y.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(Y)[1]),z=$>=1):Y.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),z=$>=2);let Q=null,at={},Ut=s.getParameter(s.SCISSOR_BOX),Yt=s.getParameter(s.VIEWPORT),tt=new fe().fromArray(Ut),It=new fe().fromArray(Yt);function kt(N,nt,K,Mt){let xt=new Uint8Array(4),_t=s.createTexture();s.bindTexture(N,_t),s.texParameteri(N,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(N,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Wt=0;Wt<K;Wt++)N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY?s.texImage3D(nt,0,s.RGBA,1,1,Mt,0,s.RGBA,s.UNSIGNED_BYTE,xt):s.texImage2D(nt+Wt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,xt);return _t}let Zt={};Zt[s.TEXTURE_2D]=kt(s.TEXTURE_2D,s.TEXTURE_2D,1),Zt[s.TEXTURE_CUBE_MAP]=kt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Zt[s.TEXTURE_2D_ARRAY]=kt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Zt[s.TEXTURE_3D]=kt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),l.setClear(0),Dt(s.DEPTH_TEST),o.setFunc(Ps),Ki(!1),Je(f0),Dt(s.CULL_FACE),wi(ar);function Dt(N){h[N]!==!0&&(s.enable(N),h[N]=!0)}function ie(N){h[N]!==!1&&(s.disable(N),h[N]=!1)}function ei(N,nt){return f[N]!==nt?(s.bindFramebuffer(N,nt),f[N]=nt,N===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=nt),N===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=nt),!0):!1}function $t(N,nt){let K=p,Mt=!1;if(N){K=d.get(nt),K===void 0&&(K=[],d.set(nt,K));let xt=N.textures;if(K.length!==xt.length||K[0]!==s.COLOR_ATTACHMENT0){for(let _t=0,Wt=xt.length;_t<Wt;_t++)K[_t]=s.COLOR_ATTACHMENT0+_t;K.length=xt.length,Mt=!0}}else K[0]!==s.BACK&&(K[0]=s.BACK,Mt=!0);Mt&&s.drawBuffers(K)}function Re(N){return x!==N?(s.useProgram(N),x=N,!0):!1}let De={[lr]:s.FUNC_ADD,[bf]:s.FUNC_SUBTRACT,[Mf]:s.FUNC_REVERSE_SUBTRACT};De[Sf]=s.MIN,De[wf]=s.MAX;let pe={[Tf]:s.ZERO,[Af]:s.ONE,[Ef]:s.SRC_COLOR,[g0]:s.SRC_ALPHA,[Df]:s.SRC_ALPHA_SATURATE,[If]:s.DST_COLOR,[Rf]:s.DST_ALPHA,[Cf]:s.ONE_MINUS_SRC_COLOR,[x0]:s.ONE_MINUS_SRC_ALPHA,[Lf]:s.ONE_MINUS_DST_COLOR,[Pf]:s.ONE_MINUS_DST_ALPHA,[Nf]:s.CONSTANT_COLOR,[Uf]:s.ONE_MINUS_CONSTANT_COLOR,[Ff]:s.CONSTANT_ALPHA,[Of]:s.ONE_MINUS_CONSTANT_ALPHA};function wi(N,nt,K,Mt,xt,_t,Wt,ae,gt,qt){if(N===ar){m===!0&&(ie(s.BLEND),m=!1);return}if(m===!1&&(Dt(s.BLEND),m=!0),N!==_f){if(N!==g||qt!==E){if((y!==lr||w!==lr)&&(s.blendEquation(s.FUNC_ADD),y=lr,w=lr),qt)switch(N){case Zr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case d0:s.blendFunc(s.ONE,s.ONE);break;case p0:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case m0:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Qt("WebGLState: Invalid blending: ",N);break}else switch(N){case Zr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case d0:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case p0:Qt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case m0:Qt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qt("WebGLState: Invalid blending: ",N);break}b=null,_=null,A=null,v=null,M.set(0,0,0),C=0,g=N,E=qt}return}xt=xt||nt,_t=_t||K,Wt=Wt||Mt,(nt!==y||xt!==w)&&(s.blendEquationSeparate(De[nt],De[xt]),y=nt,w=xt),(K!==b||Mt!==_||_t!==A||Wt!==v)&&(s.blendFuncSeparate(pe[K],pe[Mt],pe[_t],pe[Wt]),b=K,_=Mt,A=_t,v=Wt),(ae.equals(M)===!1||gt!==C)&&(s.blendColor(ae.r,ae.g,ae.b,gt),M.copy(ae),C=gt),g=N,E=!1}function oi(N,nt){N.side===we?ie(s.CULL_FACE):Dt(s.CULL_FACE);let K=N.side===Ci;nt&&(K=!K),Ki(K),N.blending===Zr&&N.transparent===!1?wi(ar):wi(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let Mt=N.stencilWrite;l.setTest(Mt),Mt&&(l.setMask(N.stencilWriteMask),l.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),l.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),xi(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Dt(s.SAMPLE_ALPHA_TO_COVERAGE):ie(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ki(N){L!==N&&(N?s.frontFace(s.CW):s.frontFace(s.CCW),L=N)}function Je(N){N!==xf?(Dt(s.CULL_FACE),N!==F&&(N===f0?s.cullFace(s.BACK):N===vf?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):ie(s.CULL_FACE),F=N}function Vn(N){N!==U&&(z&&s.lineWidth(N),U=N)}function xi(N,nt,K){N?(Dt(s.POLYGON_OFFSET_FILL),(P!==nt||k!==K)&&(P=nt,k=K,o.getReversed()&&(nt=-nt,K=-K),s.polygonOffset(nt,K))):ie(s.POLYGON_OFFSET_FILL)}function mn(N){N?Dt(s.SCISSOR_TEST):ie(s.SCISSOR_TEST)}function gn(N){N===void 0&&(N=s.TEXTURE0+G-1),Q!==N&&(s.activeTexture(N),Q=N)}function xn(N,nt,K){K===void 0&&(Q===null?K=s.TEXTURE0+G-1:K=Q);let Mt=at[K];Mt===void 0&&(Mt={type:void 0,texture:void 0},at[K]=Mt),(Mt.type!==N||Mt.texture!==nt)&&(Q!==K&&(s.activeTexture(K),Q=K),s.bindTexture(N,nt||Zt[N]),Mt.type=N,Mt.texture=nt)}function B(){let N=at[Q];N!==void 0&&N.type!==void 0&&(s.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function vn(){try{s.compressedTexImage2D(...arguments)}catch(N){Qt("WebGLState:",N)}}function qe(){try{s.compressedTexImage3D(...arguments)}catch(N){Qt("WebGLState:",N)}}function Xe(){try{s.texSubImage2D(...arguments)}catch(N){Qt("WebGLState:",N)}}function Et(){try{s.texSubImage3D(...arguments)}catch(N){Qt("WebGLState:",N)}}function ai(){try{s.compressedTexSubImage2D(...arguments)}catch(N){Qt("WebGLState:",N)}}function Jt(){try{s.compressedTexSubImage3D(...arguments)}catch(N){Qt("WebGLState:",N)}}function te(){try{s.texStorage2D(...arguments)}catch(N){Qt("WebGLState:",N)}}function I(){try{s.texStorage3D(...arguments)}catch(N){Qt("WebGLState:",N)}}function S(){try{s.texImage2D(...arguments)}catch(N){Qt("WebGLState:",N)}}function W(){try{s.texImage3D(...arguments)}catch(N){Qt("WebGLState:",N)}}function pt(N){return u[N]!==void 0?u[N]:s.getParameter(N)}function st(N,nt){u[N]!==nt&&(s.pixelStorei(N,nt),u[N]=nt)}function yt(N){tt.equals(N)===!1&&(s.scissor(N.x,N.y,N.z,N.w),tt.copy(N))}function Tt(N){It.equals(N)===!1&&(s.viewport(N.x,N.y,N.z,N.w),It.copy(N))}function et(N,nt){let K=c.get(nt);K===void 0&&(K=new WeakMap,c.set(nt,K));let Mt=K.get(N);Mt===void 0&&(Mt=s.getUniformBlockIndex(nt,N.name),s.uniformBlockBinding(nt,Mt,Mt),K.set(N,Mt))}function it(N,nt,K){let xt=c.get(nt).get(N);a[xt]!==K&&(s.bindBufferBase(s.UNIFORM_BUFFER,xt,K),a[xt]=K)}function bt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},Q=null,at={},f={},a={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,b=null,_=null,w=null,A=null,v=null,M=new Me(0,0,0),C=0,E=!1,L=null,F=null,U=null,P=null,k=null,tt.set(0,0,s.canvas.width,s.canvas.height),It.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),l.reset()}return{buffers:{color:r,depth:o,stencil:l},enable:Dt,disable:ie,bindFramebuffer:ei,drawBuffers:$t,useProgram:Re,setBlending:wi,setMaterial:oi,setFlipSided:Ki,setCullFace:Je,setLineWidth:Vn,setPolygonOffset:xi,setScissorTest:mn,activeTexture:gn,bindTexture:xn,unbindTexture:B,compressedTexImage2D:vn,compressedTexImage3D:qe,texImage2D:S,texImage3D:W,pixelStorei:st,getParameter:pt,updateUBOMapping:et,uniformBlockBinding:it,texStorage2D:te,texStorage3D:I,texSubImage2D:Xe,texSubImage3D:Et,compressedTexSubImage2D:ai,compressedTexSubImage3D:Jt,scissor:yt,viewport:Tt,reset:bt}}function R2(s,t,e,i,n,r,o){let l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,a=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new oe,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(I=>p.delete(I)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,S){return m?new OffscreenCanvas(I,S):zr("canvas")}function y(I,S,W){let pt=1,st=te(I);if((st.width>W||st.height>W)&&(pt=W/Math.max(st.width,st.height)),pt<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let yt=Math.floor(pt*st.width),Tt=Math.floor(pt*st.height);f===void 0&&(f=g(yt,Tt));let et=S?g(yt,Tt):f;return et.width=yt,et.height=Tt,et.getContext("2d").drawImage(I,0,0,yt,Tt),Kt("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+yt+"x"+Tt+")."),et}else return"data"in I&&Kt("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),I;return I}function b(I){return I.generateMipmaps}function _(I){s.generateMipmap(I)}function w(I){return I.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?s.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function A(I,S,W,pt,st,yt=!1){if(I!==null){if(s[I]!==void 0)return s[I];Kt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Tt;pt&&(Tt=t.get("EXT_texture_norm16"),Tt||Kt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let et=S;if(S===s.RED&&(W===s.FLOAT&&(et=s.R32F),W===s.HALF_FLOAT&&(et=s.R16F),W===s.UNSIGNED_BYTE&&(et=s.R8),W===s.UNSIGNED_SHORT&&Tt&&(et=Tt.R16_EXT),W===s.SHORT&&Tt&&(et=Tt.R16_SNORM_EXT)),S===s.RED_INTEGER&&(W===s.UNSIGNED_BYTE&&(et=s.R8UI),W===s.UNSIGNED_SHORT&&(et=s.R16UI),W===s.UNSIGNED_INT&&(et=s.R32UI),W===s.BYTE&&(et=s.R8I),W===s.SHORT&&(et=s.R16I),W===s.INT&&(et=s.R32I)),S===s.RG&&(W===s.FLOAT&&(et=s.RG32F),W===s.HALF_FLOAT&&(et=s.RG16F),W===s.UNSIGNED_BYTE&&(et=s.RG8),W===s.UNSIGNED_SHORT&&Tt&&(et=Tt.RG16_EXT),W===s.SHORT&&Tt&&(et=Tt.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(W===s.UNSIGNED_BYTE&&(et=s.RG8UI),W===s.UNSIGNED_SHORT&&(et=s.RG16UI),W===s.UNSIGNED_INT&&(et=s.RG32UI),W===s.BYTE&&(et=s.RG8I),W===s.SHORT&&(et=s.RG16I),W===s.INT&&(et=s.RG32I)),S===s.RGB_INTEGER&&(W===s.UNSIGNED_BYTE&&(et=s.RGB8UI),W===s.UNSIGNED_SHORT&&(et=s.RGB16UI),W===s.UNSIGNED_INT&&(et=s.RGB32UI),W===s.BYTE&&(et=s.RGB8I),W===s.SHORT&&(et=s.RGB16I),W===s.INT&&(et=s.RGB32I)),S===s.RGBA_INTEGER&&(W===s.UNSIGNED_BYTE&&(et=s.RGBA8UI),W===s.UNSIGNED_SHORT&&(et=s.RGBA16UI),W===s.UNSIGNED_INT&&(et=s.RGBA32UI),W===s.BYTE&&(et=s.RGBA8I),W===s.SHORT&&(et=s.RGBA16I),W===s.INT&&(et=s.RGBA32I)),S===s.RGB&&(W===s.UNSIGNED_SHORT&&Tt&&(et=Tt.RGB16_EXT),W===s.SHORT&&Tt&&(et=Tt.RGB16_SNORM_EXT),W===s.UNSIGNED_INT_5_9_9_9_REV&&(et=s.RGB9_E5),W===s.UNSIGNED_INT_10F_11F_11F_REV&&(et=s.R11F_G11F_B10F)),S===s.RGBA){let it=yt?No:xe.getTransfer(st);W===s.FLOAT&&(et=s.RGBA32F),W===s.HALF_FLOAT&&(et=s.RGBA16F),W===s.UNSIGNED_BYTE&&(et=it===Ee?s.SRGB8_ALPHA8:s.RGBA8),W===s.UNSIGNED_SHORT&&Tt&&(et=Tt.RGBA16_EXT),W===s.SHORT&&Tt&&(et=Tt.RGBA16_SNORM_EXT),W===s.UNSIGNED_SHORT_4_4_4_4&&(et=s.RGBA4),W===s.UNSIGNED_SHORT_5_5_5_1&&(et=s.RGB5_A1)}return(et===s.R16F||et===s.R32F||et===s.RG16F||et===s.RG32F||et===s.RGBA16F||et===s.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function v(I,S){let W;return I?S===null||S===ui||S===hr?W=s.DEPTH24_STENCIL8:S===wn?W=s.DEPTH32F_STENCIL8:S===jr&&(W=s.DEPTH24_STENCIL8,Kt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===ui||S===hr?W=s.DEPTH_COMPONENT24:S===wn?W=s.DEPTH_COMPONENT32F:S===jr&&(W=s.DEPTH_COMPONENT16),W}function M(I,S){return b(I)===!0||I.isFramebufferTexture&&I.minFilter!==si&&I.minFilter!==Ve?Math.log2(Math.max(S.width,S.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?S.mipmaps.length:1}function C(I){let S=new WeakRef(I);i.get(I).__ref=S,p.add(S),x.register(I,S,S)}function E(I){let S=i.get(I).__ref;S!==void 0&&(p.delete(S),x.unregister(S))}function L(I){U(I.target)}function F(I){P(I.target)}function U(I){I.removeEventListener("dispose",L),E(I),G(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function P(I){I.removeEventListener("dispose",F),E(I),$(I)}function k(){for(let I of p){let S=I.deref();S!==void 0&&(S.isRenderTarget===!0?P(S):U(S))}p.clear(),u.clear()}function G(I){let S=i.get(I);if(S.__webglInit===void 0)return;let W=I.source,pt=d.get(W);if(pt){let st=pt[S.__cacheKey];st.usedTimes--,st.usedTimes===0&&z(I),Object.keys(pt).length===0&&d.delete(W)}i.remove(I)}function z(I){let S=i.get(I);s.deleteTexture(S.__webglTexture);let W=I.source,pt=d.get(W);delete pt[S.__cacheKey],o.memory.textures--}function $(I){let S=i.get(I);S.__depthDisposeCallback&&S.__depthDisposeCallback();let W=I.depthTexture;if(W&&W.renderTarget===I&&U(W),I.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(S.__webglFramebuffer[st]))for(let yt=0;yt<S.__webglFramebuffer[st].length;yt++)s.deleteFramebuffer(S.__webglFramebuffer[st][yt]);else s.deleteFramebuffer(S.__webglFramebuffer[st]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[st])}else{if(Array.isArray(S.__webglFramebuffer))for(let st=0;st<S.__webglFramebuffer.length;st++)s.deleteFramebuffer(S.__webglFramebuffer[st]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let st=0;st<S.__webglColorRenderbuffer.length;st++)S.__webglColorRenderbuffer[st]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[st]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let pt=I.textures;for(let st=0,yt=pt.length;st<yt;st++){let Tt=i.get(pt[st]);Tt.__webglTexture&&(s.deleteTexture(Tt.__webglTexture),o.memory.textures--),i.remove(pt[st])}i.remove(I)}let Y=0;function Q(){Y=0}function at(){return Y}function Ut(I){Y=I}function Yt(){let I=Y;return I>=n.maxTextures&&Kt("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+n.maxTextures),Y+=1,I}function tt(I){let S=[];return S.push(I.wrapS),S.push(I.wrapT),S.push(I.wrapR||0),S.push(I.magFilter),S.push(I.minFilter),S.push(I.anisotropy),S.push(I.internalFormat),S.push(I.format),S.push(I.type),S.push(I.generateMipmaps),S.push(I.mipmapsAutoUpdate),S.push(I.premultiplyAlpha),S.push(I.flipY),S.push(I.unpackAlignment),S.push(I.colorSpace),S.join()}function It(I,S){let W=i.get(I);if(I.isVideoTexture&&ai(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&W.__version!==I.version){let pt=I.image;if(pt===null)Kt("WebGLRenderer: Texture marked for update but no image data found.");else if(pt.complete===!1)Kt("WebGLRenderer: Texture marked for update but image is incomplete");else{oi(W,I,S);return}}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,W.__webglTexture,s.TEXTURE0+S)}function kt(I,S){let W=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){oi(W,I,S);return}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,W.__webglTexture,s.TEXTURE0+S)}function Zt(I,S){let W=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){oi(W,I,S);return}e.bindTexture(s.TEXTURE_3D,W.__webglTexture,s.TEXTURE0+S)}function Dt(I,S){let W=i.get(I);if(I.version>0&&W.__version!==I.version){Ki(W,I,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,W.__webglTexture,s.TEXTURE0+S)}let ie={[kr]:s.REPEAT,[_n]:s.CLAMP_TO_EDGE,[_l]:s.MIRRORED_REPEAT},ei={[si]:s.NEAREST,[zf]:s.NEAREST_MIPMAP_NEAREST,[Ko]:s.NEAREST_MIPMAP_LINEAR,[Ve]:s.LINEAR,[Hl]:s.LINEAR_MIPMAP_NEAREST,[on]:s.LINEAR_MIPMAP_LINEAR},$t={[Wf]:s.NEVER,[U0]:s.ALWAYS,[qf]:s.LESS,[ps]:s.LEQUAL,[Xf]:s.EQUAL,[N0]:s.GEQUAL,[Yf]:s.GREATER,[Zf]:s.NOTEQUAL};function Re(I,S){if(S.type===wn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Ve||S.magFilter===Hl||S.magFilter===Ko||S.magFilter===on||S.minFilter===Ve||S.minFilter===Hl||S.minFilter===Ko||S.minFilter===on)&&Kt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(I,s.TEXTURE_WRAP_S,ie[S.wrapS]),s.texParameteri(I,s.TEXTURE_WRAP_T,ie[S.wrapT]),(I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY)&&s.texParameteri(I,s.TEXTURE_WRAP_R,ie[S.wrapR]),s.texParameteri(I,s.TEXTURE_MAG_FILTER,ei[S.magFilter]),s.texParameteri(I,s.TEXTURE_MIN_FILTER,ei[S.minFilter]),S.compareFunction&&(s.texParameteri(I,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(I,s.TEXTURE_COMPARE_FUNC,$t[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===si||S.minFilter!==Ko&&S.minFilter!==on||S.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let W=t.get("EXT_texture_filter_anisotropic");s.texParameterf(I,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function De(I,S){let W=!1;I.__webglInit===void 0&&(I.__webglInit=!0,S.addEventListener("dispose",L),C(S));let pt=S.source,st=d.get(pt);st===void 0&&(st={},d.set(pt,st));let yt=tt(S);if(yt!==I.__cacheKey){st[yt]===void 0&&(st[yt]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,W=!0),st[yt].usedTimes++;let Tt=st[I.__cacheKey];Tt!==void 0&&(st[I.__cacheKey].usedTimes--,Tt.usedTimes===0&&z(S)),I.__cacheKey=yt,I.__webglTexture=st[yt].texture}return W}function pe(I,S,W){return Math.floor(Math.floor(I/W)/S)}function wi(I,S,W,pt){let yt=I.updateRanges;if(yt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,W,pt,S.data);else{yt.sort((N,nt)=>N.start-nt.start);let Tt=0;for(let N=1;N<yt.length;N++){let nt=yt[Tt],K=yt[N],Mt=nt.start+nt.count,xt=pe(K.start,S.width,4),_t=pe(nt.start,S.width,4);K.start<=Mt+1&&xt===_t&&pe(K.start+K.count-1,S.width,4)===xt?nt.count=Math.max(nt.count,K.start+K.count-nt.start):(++Tt,yt[Tt]=K)}yt.length=Tt+1;let et=e.getParameter(s.UNPACK_ROW_LENGTH),it=e.getParameter(s.UNPACK_SKIP_PIXELS),bt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let N=0,nt=yt.length;N<nt;N++){let K=yt[N],Mt=Math.floor(K.start/4),xt=Math.ceil(K.count/4),_t=Mt%S.width,Wt=Math.floor(Mt/S.width),ae=xt,gt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,_t),e.pixelStorei(s.UNPACK_SKIP_ROWS,Wt),e.texSubImage2D(s.TEXTURE_2D,0,_t,Wt,ae,gt,W,pt,S.data)}I.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,et),e.pixelStorei(s.UNPACK_SKIP_PIXELS,it),e.pixelStorei(s.UNPACK_SKIP_ROWS,bt)}}function oi(I,S,W){let pt=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(pt=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(pt=s.TEXTURE_3D);let st=De(I,S),yt=S.source;e.bindTexture(pt,I.__webglTexture,s.TEXTURE0+W);let Tt=i.get(yt);if(yt.version!==Tt.__version||st===!0){if(e.activeTexture(s.TEXTURE0+W),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let gt=xe.getPrimaries(xe.workingColorSpace),qt=S.colorSpace===Ln?null:xe.getPrimaries(S.colorSpace),re=S.colorSpace===Ln||gt===qt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,re)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let it=y(S.image,!1,n.maxTextureSize);it=Jt(S,it);let bt=r.convert(S.format,S.colorSpace),N=r.convert(S.type),nt=A(S.internalFormat,bt,N,S.normalized,S.colorSpace,S.isVideoTexture);Re(pt,S);let K,Mt=S.mipmaps,xt=S.isVideoTexture!==!0,_t=Tt.__version===void 0||st===!0,Wt=yt.dataReady,ae=M(S,it);if(S.isDepthTexture)nt=v(S.format===ds,S.type),_t&&(xt?e.texStorage2D(s.TEXTURE_2D,1,nt,it.width,it.height):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,bt,N,null));else if(S.isDataTexture)if(Mt.length>0){xt&&_t&&e.texStorage2D(s.TEXTURE_2D,ae,nt,Mt[0].width,Mt[0].height);for(let gt=0,qt=Mt.length;gt<qt;gt++)K=Mt[gt],xt?Wt&&e.texSubImage2D(s.TEXTURE_2D,gt,0,0,K.width,K.height,bt,N,K.data):e.texImage2D(s.TEXTURE_2D,gt,nt,K.width,K.height,0,bt,N,K.data);S.generateMipmaps=!1}else xt?(_t&&e.texStorage2D(s.TEXTURE_2D,ae,nt,it.width,it.height),Wt&&wi(S,it,bt,N)):e.texImage2D(s.TEXTURE_2D,0,nt,it.width,it.height,0,bt,N,it.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){xt&&_t&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ae,nt,Mt[0].width,Mt[0].height,it.depth);for(let gt=0,qt=Mt.length;gt<qt;gt++)if(K=Mt[gt],S.format!==an)if(bt!==null)if(xt){if(Wt)if(S.layerUpdates.size>0){let re=H0(K.width,K.height,S.format,S.type);for(let Rt of S.layerUpdates){let Pe=K.data.subarray(Rt*re/K.data.BYTES_PER_ELEMENT,(Rt+1)*re/K.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,gt,0,0,Rt,K.width,K.height,1,bt,Pe)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,gt,0,0,0,K.width,K.height,it.depth,bt,K.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,gt,nt,K.width,K.height,it.depth,0,K.data,0,0);else Kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else xt?Wt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,gt,0,0,0,K.width,K.height,it.depth,bt,N,K.data):e.texImage3D(s.TEXTURE_2D_ARRAY,gt,nt,K.width,K.height,it.depth,0,bt,N,K.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{xt&&_t&&e.texStorage2D(s.TEXTURE_2D,ae,nt,Mt[0].width,Mt[0].height);for(let gt=0,qt=Mt.length;gt<qt;gt++)K=Mt[gt],S.format!==an?bt!==null?xt?Wt&&e.compressedTexSubImage2D(s.TEXTURE_2D,gt,0,0,K.width,K.height,bt,K.data):e.compressedTexImage2D(s.TEXTURE_2D,gt,nt,K.width,K.height,0,K.data):Kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):xt?Wt&&e.texSubImage2D(s.TEXTURE_2D,gt,0,0,K.width,K.height,bt,N,K.data):e.texImage2D(s.TEXTURE_2D,gt,nt,K.width,K.height,0,bt,N,K.data)}else if(S.isDataArrayTexture)if(xt){if(_t&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ae,nt,it.width,it.height,it.depth),Wt)if(S.layerUpdates.size>0){let gt=H0(it.width,it.height,S.format,S.type);for(let qt of S.layerUpdates){let re=it.data.subarray(qt*gt/it.data.BYTES_PER_ELEMENT,(qt+1)*gt/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,qt,it.width,it.height,1,bt,N,re)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,bt,N,it.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,nt,it.width,it.height,it.depth,0,bt,N,it.data);else if(S.isData3DTexture)xt?(_t&&e.texStorage3D(s.TEXTURE_3D,ae,nt,it.width,it.height,it.depth),Wt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,bt,N,it.data)):e.texImage3D(s.TEXTURE_3D,0,nt,it.width,it.height,it.depth,0,bt,N,it.data);else if(S.isFramebufferTexture){if(_t)if(xt)e.texStorage2D(s.TEXTURE_2D,ae,nt,it.width,it.height);else{let gt=it.width,qt=it.height;for(let re=0;re<ae;re++)e.texImage2D(s.TEXTURE_2D,re,nt,gt,qt,0,bt,N,null),gt>>=1,qt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in s){let gt=s.canvas;if(gt.hasAttribute("layoutsubtree")||gt.setAttribute("layoutsubtree","true"),it.parentNode!==gt){gt.appendChild(it),u.add(S),gt.onpaint=qt=>{let re=qt.changedElements;for(let Rt of u)re.includes(Rt.image)&&(Rt.needsUpdate=!0)},gt.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,it);else{let re=s.RGBA,Rt=s.RGBA,Pe=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,re,Rt,Pe,it)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(Mt.length>0){if(xt&&_t){let gt=te(Mt[0]);e.texStorage2D(s.TEXTURE_2D,ae,nt,gt.width,gt.height)}for(let gt=0,qt=Mt.length;gt<qt;gt++)K=Mt[gt],xt?Wt&&e.texSubImage2D(s.TEXTURE_2D,gt,0,0,bt,N,K):e.texImage2D(s.TEXTURE_2D,gt,nt,bt,N,K);S.generateMipmaps=!1}else if(xt){if(_t){let gt=te(it);e.texStorage2D(s.TEXTURE_2D,ae,nt,gt.width,gt.height)}Wt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,bt,N,it)}else e.texImage2D(s.TEXTURE_2D,0,nt,bt,N,it);b(S)&&S.mipmapsAutoUpdate===!0&&_(pt),Tt.__version=yt.version,S.onUpdate&&S.onUpdate(S)}I.__version=S.version}function Ki(I,S,W){if(S.image.length!==6)return;let pt=De(I,S),st=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,I.__webglTexture,s.TEXTURE0+W);let yt=i.get(st);if(st.version!==yt.__version||pt===!0){e.activeTexture(s.TEXTURE0+W);let Tt=xe.getPrimaries(xe.workingColorSpace),et=S.colorSpace===Ln?null:xe.getPrimaries(S.colorSpace),it=S.colorSpace===Ln||Tt===et?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);let bt=S.isCompressedTexture||S.image[0].isCompressedTexture,N=S.image[0]&&S.image[0].isDataTexture,nt=[];for(let Rt=0;Rt<6;Rt++)!bt&&!N?nt[Rt]=y(S.image[Rt],!0,n.maxCubemapSize):nt[Rt]=N?S.image[Rt].image:S.image[Rt],nt[Rt]=Jt(S,nt[Rt]);let K=nt[0],Mt=r.convert(S.format,S.colorSpace),xt=r.convert(S.type),_t=A(S.internalFormat,Mt,xt,S.normalized,S.colorSpace),Wt=S.isVideoTexture!==!0,ae=yt.__version===void 0||pt===!0,gt=st.dataReady,qt=M(S,K);Re(s.TEXTURE_CUBE_MAP,S);let re;if(S.isDepthTexture){if(_t=v(S.format===ds,S.type),ae)if(Wt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,_t,K.width,K.height);else for(let Rt=0;Rt<6;Rt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,_t,K.width,K.height,0,Mt,xt,null)}else if(bt){Wt&&ae&&e.texStorage2D(s.TEXTURE_CUBE_MAP,qt,_t,K.width,K.height);for(let Rt=0;Rt<6;Rt++){re=nt[Rt].mipmaps;for(let Pe=0;Pe<re.length;Pe++){let vi=re[Pe];S.format!==an?Mt!==null?Wt?gt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe,0,0,vi.width,vi.height,Mt,vi.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe,_t,vi.width,vi.height,0,vi.data):Kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?gt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe,0,0,vi.width,vi.height,Mt,xt,vi.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe,_t,vi.width,vi.height,0,Mt,xt,vi.data)}}}else{if(re=S.mipmaps,Wt&&ae){re.length>0&&qt++;let Rt=te(nt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,qt,_t,Rt.width,Rt.height)}for(let Rt=0;Rt<6;Rt++)if(N){Wt?gt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,0,0,nt[Rt].width,nt[Rt].height,Mt,xt,nt[Rt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,_t,nt[Rt].width,nt[Rt].height,0,Mt,xt,nt[Rt].data);for(let Pe=0;Pe<re.length;Pe++){let Ss=re[Pe].image[Rt].image;Wt?gt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe+1,0,0,Ss.width,Ss.height,Mt,xt,Ss.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe+1,_t,Ss.width,Ss.height,0,Mt,xt,Ss.data)}}else{Wt?gt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,0,0,Mt,xt,nt[Rt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,_t,Mt,xt,nt[Rt]);for(let Pe=0;Pe<re.length;Pe++){let vi=re[Pe];Wt?gt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe+1,0,0,Mt,xt,vi.image[Rt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,Pe+1,_t,Mt,xt,vi.image[Rt])}}}b(S)&&S.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),yt.__version=st.version,S.onUpdate&&S.onUpdate(S)}I.__version=S.version}function Je(I,S,W,pt,st,yt){let Tt=r.convert(W.format,W.colorSpace),et=r.convert(W.type),it=A(W.internalFormat,Tt,et,W.normalized,W.colorSpace),bt=i.get(S),N=i.get(W);if(N.__renderTarget=S,!bt.__hasExternalTextures){let nt=Math.max(1,S.width>>yt),K=Math.max(1,S.height>>yt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,yt,it,nt,K,S.depth,0,Tt,et,null):e.texImage2D(st,yt,it,nt,K,0,Tt,et,null)}e.bindFramebuffer(s.FRAMEBUFFER,I),Et(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,pt,st,N.__webglTexture,0,Xe(S)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,pt,st,N.__webglTexture,yt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Vn(I,S,W){if(s.bindRenderbuffer(s.RENDERBUFFER,I),S.depthBuffer){let pt=S.depthTexture,st=pt&&pt.isDepthTexture?pt.type:null,yt=v(S.stencilBuffer,st),Tt=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Et(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Xe(S),yt,S.width,S.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,Xe(S),yt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,yt,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Tt,s.RENDERBUFFER,I)}else{let pt=S.textures;for(let st=0;st<pt.length;st++){let yt=pt[st],Tt=r.convert(yt.format,yt.colorSpace),et=r.convert(yt.type),it=A(yt.internalFormat,Tt,et,yt.normalized,yt.colorSpace);Et(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Xe(S),it,S.width,S.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,Xe(S),it,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,it,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function xi(I,S,W){let pt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,I),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let st=i.get(S.depthTexture);st.__renderTarget=S;let yt=pt?S.depthTexture.image[0]:S.depthTexture.image;(!st.__webglTexture||yt.width!==S.width||yt.height!==S.height)&&(yt.width=S.width,yt.height=S.height,S.depthTexture.needsUpdate=!0),pt?Dt(S.depthTexture,0):It(S.depthTexture,0);let Tt=st.__webglTexture,et=Xe(S),it=pt?s.TEXTURE_CUBE_MAP_POSITIVE_X+W:s.TEXTURE_2D,bt=S.depthTexture.format===ds?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===ls)Et(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,bt,it,Tt,0,et):s.framebufferTexture2D(s.FRAMEBUFFER,bt,it,Tt,0);else if(S.depthTexture.format===ds)Et(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,bt,it,Tt,0,et):s.framebufferTexture2D(s.FRAMEBUFFER,bt,it,Tt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function mn(I){let S=i.get(I),W=I.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==I.depthTexture){let pt=I.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),pt){let st=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,pt.removeEventListener("dispose",st)};pt.addEventListener("dispose",st),S.__depthDisposeCallback=st}S.__boundDepthTexture=pt}if(I.depthTexture&&!S.__autoAllocateDepthBuffer)if(W)for(let pt=0;pt<6;pt++)xi(S.__webglFramebuffer[pt],I,pt);else I.texture.mipmaps.length>0?xi(S.__webglFramebuffer[0],I,0):xi(S.__webglFramebuffer,I,0);else if(W){S.__webglDepthbuffer=[];for(let pt=0;pt<6;pt++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[pt]),S.__webglDepthbuffer[pt]===void 0)S.__webglDepthbuffer[pt]=s.createRenderbuffer(),Vn(S.__webglDepthbuffer[pt],I,!1);else{let st=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,yt=S.__webglDepthbuffer[pt];s.bindRenderbuffer(s.RENDERBUFFER,yt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,yt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),Vn(S.__webglDepthbuffer,I,!1);else{let st=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,yt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,yt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,yt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function gn(I,S,W){let pt=i.get(I);S!==void 0&&Je(pt.__webglFramebuffer,I,I.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),W!==void 0&&mn(I)}function xn(I){let S=I.texture,W=i.get(I),pt=i.get(S);I.addEventListener("dispose",F),C(I);let st=I.textures,yt=I.isWebGLCubeRenderTarget===!0,Tt=st.length>1;if(Tt||(pt.__webglTexture===void 0&&(pt.__webglTexture=s.createTexture()),pt.__version=S.version,o.memory.textures++),yt){W.__webglFramebuffer=[];for(let et=0;et<6;et++)if(S.mipmaps.length>0){W.__webglFramebuffer[et]=[];for(let it=0;it<S.mipmaps.length;it++)W.__webglFramebuffer[et][it]=s.createFramebuffer()}else W.__webglFramebuffer[et]=s.createFramebuffer()}else{if(S.mipmaps.length>0){W.__webglFramebuffer=[];for(let et=0;et<S.mipmaps.length;et++)W.__webglFramebuffer[et]=s.createFramebuffer()}else W.__webglFramebuffer=s.createFramebuffer();if(Tt)for(let et=0,it=st.length;et<it;et++){let bt=i.get(st[et]);bt.__webglTexture===void 0&&(bt.__webglTexture=s.createTexture(),o.memory.textures++)}if(I.samples>0&&Et(I)===!1){W.__webglMultisampledFramebuffer=s.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let et=0;et<st.length;et++){let it=st[et];W.__webglColorRenderbuffer[et]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,W.__webglColorRenderbuffer[et]);let bt=r.convert(it.format,it.colorSpace),N=r.convert(it.type),nt=A(it.internalFormat,bt,N,it.normalized,it.colorSpace,I.isXRRenderTarget===!0),K=Xe(I);s.renderbufferStorageMultisample(s.RENDERBUFFER,K,nt,I.width,I.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+et,s.RENDERBUFFER,W.__webglColorRenderbuffer[et])}s.bindRenderbuffer(s.RENDERBUFFER,null),I.depthBuffer&&(W.__webglDepthRenderbuffer=s.createRenderbuffer(),Vn(W.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(yt){e.bindTexture(s.TEXTURE_CUBE_MAP,pt.__webglTexture),Re(s.TEXTURE_CUBE_MAP,S);for(let et=0;et<6;et++)if(S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)Je(W.__webglFramebuffer[et][it],I,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+et,it);else Je(W.__webglFramebuffer[et],I,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0);b(S)?_(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(Tt){for(let et=0,it=st.length;et<it;et++){let bt=st[et],N=i.get(bt),nt=s.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(nt=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(nt,N.__webglTexture),Re(nt,bt),Je(W.__webglFramebuffer,I,bt,s.COLOR_ATTACHMENT0+et,nt,0),b(bt)&&_(nt)}e.unbindTexture()}else{let et=s.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(et=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(et,pt.__webglTexture),Re(et,S),S.mipmaps.length>0)for(let it=0;it<S.mipmaps.length;it++)Je(W.__webglFramebuffer[it],I,S,s.COLOR_ATTACHMENT0,et,it);else Je(W.__webglFramebuffer,I,S,s.COLOR_ATTACHMENT0,et,0);b(S)?_(et):S.mipmaps.length>0&&s.texParameteri(et,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&mn(I)}function B(I){let S=I.textures;for(let W=0,pt=S.length;W<pt;W++){let st=S[W];if(b(st)&&st.mipmapsAutoUpdate===!0){let yt=w(I),Tt=i.get(st).__webglTexture;e.bindTexture(yt,Tt),_(yt),e.unbindTexture()}}}let vn=[];function qe(I){if(I.samples>0){if(Et(I)===!1){let S=I.textures,W=I.width,pt=I.height,st=s.COLOR_BUFFER_BIT,yt=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Tt=i.get(I),et=S.length>1;if(et)for(let bt=0;bt<S.length;bt++)e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+bt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+bt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let bt=0;bt<S.length;bt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),et){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Tt.__webglColorRenderbuffer[bt]);let N=i.get(S[bt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,N,0)}s.blitFramebuffer(0,0,W,pt,0,0,W,pt,st,s.NEAREST),a===!0&&(vn.length=0,vn.push(s.COLOR_ATTACHMENT0+bt),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&vn.push(yt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,vn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),et)for(let bt=0;bt<S.length;bt++){e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+bt,s.RENDERBUFFER,Tt.__webglColorRenderbuffer[bt]);let N=i.get(S[bt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+bt,s.TEXTURE_2D,N,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&a){let S=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Xe(I){return Math.min(n.maxSamples,I.samples)}function Et(I){let S=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function ai(I){let S=o.render.frame;h.get(I)!==S&&(h.set(I,S),I.update())}function Jt(I,S){let W=I.colorSpace,pt=I.format,st=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||W!==Do&&W!==Ln&&(xe.getTransfer(W)===Ee?(pt!==an||st!==Wi)&&Kt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qt("WebGLTextures: Unsupported texture color space:",W)),S}function te(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=Yt,this.resetTextureUnits=Q,this.getTextureUnits=at,this.setTextureUnits=Ut,this.setTexture2D=It,this.setTexture2DArray=kt,this.setTexture3D=Zt,this.setTextureCube=Dt,this.rebindTextures=gn,this.setupRenderTarget=xn,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=qe,this.setupDepthRenderbuffer=mn,this.setupFrameBufferTexture=Je,this.useMultisampledRTT=Et,this.dispose=k}function P2(s,t){function e(i,n=Ln){let r,o=xe.getTransfer(n);if(i===Wi)return s.UNSIGNED_BYTE;if(i===ql)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Xl)return s.UNSIGNED_SHORT_5_5_5_1;if(i===R0)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===P0)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===E0)return s.BYTE;if(i===C0)return s.SHORT;if(i===jr)return s.UNSIGNED_SHORT;if(i===Wl)return s.INT;if(i===ui)return s.UNSIGNED_INT;if(i===wn)return s.FLOAT;if(i===In)return s.HALF_FLOAT;if(i===I0)return s.ALPHA;if(i===L0)return s.RGB;if(i===an)return s.RGBA;if(i===ls)return s.DEPTH_COMPONENT;if(i===ds)return s.DEPTH_STENCIL;if(i===Jn)return s.RED;if(i===Yl)return s.RED_INTEGER;if(i===Fs)return s.RG;if(i===Zl)return s.RG_INTEGER;if(i===Jl)return s.RGBA_INTEGER;if(i===$o||i===Qo||i===ta||i===ea)if(o===Ee)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===$o)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===$o)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Qo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ta)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ea)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===jl||i===Kl||i===$l||i===Ql)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===jl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Kl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===$l)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ql)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===tc||i===ec||i===ic||i===nc||i===sc||i===ia||i===rc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===tc||i===ec)return o===Ee?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ic)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===nc)return r.COMPRESSED_R11_EAC;if(i===sc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ia)return r.COMPRESSED_RG11_EAC;if(i===rc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===oc||i===ac||i===lc||i===cc||i===hc||i===uc||i===fc||i===dc||i===pc||i===mc||i===gc||i===xc||i===vc||i===yc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===oc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ac)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===lc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===cc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===hc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===uc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===fc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===dc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===pc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===mc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===gc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===xc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===vc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===yc)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===_c||i===bc||i===Mc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===_c)return o===Ee?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===bc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Mc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Sc||i===wc||i===na||i===Tc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Sc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===wc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===na)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Tc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===hr?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var I2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,L2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,$0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Wo(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new de({vertexShader:I2,fragmentShader:L2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Se(new Yn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Q0=class extends Wn{constructor(t,e){super();let i=this,n=null,r=1,o=null,l="local-floor",a=1,c=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new $0,g={},y=e.getContextAttributes(),b=null,_=null,w=[],A=[],v=new oe,M=null,C=null,E=new li;E.viewport=new fe;let L=new li;L.viewport=new fe;let F=[E,L],U=new zl,P=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(tt){let It=w[tt];return It===void 0&&(It=new Wr,w[tt]=It),It.getTargetRaySpace()},this.getControllerGrip=function(tt){let It=w[tt];return It===void 0&&(It=new Wr,w[tt]=It),It.getGripSpace()},this.getHand=function(tt){let It=w[tt];return It===void 0&&(It=new Wr,w[tt]=It),It.getHandSpace()};function G(tt){let It=A.indexOf(tt.inputSource);if(It===-1)return;let kt=w[It];kt!==void 0&&(kt.update(tt.inputSource,tt.frame,c||o),kt.dispatchEvent({type:tt.type,data:tt.inputSource}))}function z(){n.removeEventListener("select",G),n.removeEventListener("selectstart",G),n.removeEventListener("selectend",G),n.removeEventListener("squeeze",G),n.removeEventListener("squeezestart",G),n.removeEventListener("squeezeend",G),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",$);for(let tt=0;tt<w.length;tt++){let It=A[tt];It!==null&&(A[tt]=null,w[tt].disconnect(It))}P=null,k=null,m.reset();for(let tt in g)delete g[tt];if(t.setRenderTarget(b),d=null,f=null,u=null,n=null,_=null,Yt.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(v.width,v.height,!1),C!==null){let tt=C.camera;tt.fov=C.fov,tt.zoom=C.zoom,tt.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(tt){r=tt,i.isPresenting===!0&&Kt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(tt){l=tt,i.isPresenting===!0&&Kt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(tt){c=tt},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(tt){if(n=tt,n!==null){if(b=t.getRenderTarget(),n.addEventListener("select",G),n.addEventListener("selectstart",G),n.addEventListener("selectend",G),n.addEventListener("squeeze",G),n.addEventListener("squeezestart",G),n.addEventListener("squeezeend",G),n.addEventListener("end",z),n.addEventListener("inputsourceschange",$),y.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let kt=null,Zt=null,Dt=null;y.depth&&(Dt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,kt=y.stencil?ds:ls,Zt=y.stencil?hr:ui);let ie={colorFormat:e.RGBA8,depthFormat:Dt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ie),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new Be(f.textureWidth,f.textureHeight,{format:an,type:Wi,depthTexture:new Ei(f.textureWidth,f.textureHeight,Zt,void 0,void 0,void 0,void 0,void 0,void 0,kt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let kt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(n,e,kt),n.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Be(d.framebufferWidth,d.framebufferHeight,{format:an,type:Wi,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(a),c=null,o=await n.requestReferenceSpace(l),Yt.setContext(n),Yt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function $(tt){for(let It=0;It<tt.removed.length;It++){let kt=tt.removed[It],Zt=A.indexOf(kt);Zt>=0&&(A[Zt]=null,w[Zt].disconnect(kt))}for(let It=0;It<tt.added.length;It++){let kt=tt.added[It],Zt=A.indexOf(kt);if(Zt===-1){for(let ie=0;ie<w.length;ie++)if(ie>=A.length){A.push(kt),Zt=ie;break}else if(A[ie]===null){A[ie]=kt,Zt=ie;break}if(Zt===-1)break}let Dt=w[Zt];Dt&&Dt.connect(kt)}}function Y(tt,It){It===null?tt.matrixWorld.copy(tt.matrix):tt.matrixWorld.multiplyMatrices(It.matrixWorld,tt.matrix),tt.matrixWorldInverse.copy(tt.matrixWorld).invert()}this.updateCamera=function(tt){if(n===null)return;let It=tt.near,kt=tt.far;m.texture!==null&&(m.depthNear>0&&(It=m.depthNear),m.depthFar>0&&(kt=m.depthFar)),U.near=L.near=E.near=It,U.far=L.far=E.far=kt,(P!==U.near||k!==U.far)&&(n.updateRenderState({depthNear:U.near,depthFar:U.far}),P=U.near,k=U.far),U.layers.mask=tt.layers.mask|6,E.layers.mask=U.layers.mask&-5,L.layers.mask=U.layers.mask&-3;let Zt=tt.parent,Dt=U.cameras;Y(U,Zt);for(let ie=0;ie<Dt.length;ie++)Y(Dt[ie],Zt);U.projectionMatrix.copy(E.projectionMatrix),U.projectionMatrixInverse.copy(E.projectionMatrixInverse),C===null&&tt.isPerspectiveCamera&&(C={camera:tt,fov:tt.fov,zoom:tt.zoom}),Q(tt,U,Zt)};function Q(tt,It,kt){kt===null?tt.matrix.copy(It.matrixWorld):(tt.matrix.copy(kt.matrixWorld),tt.matrix.invert(),tt.matrix.multiply(It.matrixWorld)),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.updateMatrixWorld(!0),tt.projectionMatrix.copy(It.projectionMatrix),tt.projectionMatrixInverse.copy(It.projectionMatrixInverse),tt.isPerspectiveCamera&&(tt.fov=Ml*2*Math.atan(1/tt.projectionMatrix.elements[5]),tt.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(f===null&&d===null))return a},this.setFoveation=function(tt){a=tt,f!==null&&(f.fixedFoveation=tt),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=tt)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(tt){return g[tt]};let at=null;function Ut(tt,It){if(h=It.getViewerPose(c||o),p=It,h!==null){let kt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let Zt=!1;kt.length!==U.cameras.length&&(U.cameras.length=0,Zt=!0);for(let $t=0;$t<kt.length;$t++){let Re=kt[$t],De=null;if(d!==null)De=d.getViewport(Re);else{let wi=u.getViewSubImage(f,Re);De=wi.viewport,$t===0&&(t.setRenderTargetTextures(_,wi.colorTexture,wi.depthStencilTexture),t.setRenderTarget(_))}let pe=F[$t];pe===void 0&&(pe=new li,pe.layers.enable($t),pe.viewport=new fe,F[$t]=pe),pe.matrix.fromArray(Re.transform.matrix),pe.matrix.decompose(pe.position,pe.quaternion,pe.scale),pe.projectionMatrix.fromArray(Re.projectionMatrix),pe.projectionMatrixInverse.copy(pe.projectionMatrix).invert(),pe.viewport.set(De.x,De.y,De.width,De.height),$t===0&&(U.matrix.copy(pe.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Zt===!0&&U.cameras.push(pe)}let Dt=n.enabledFeatures;if(Dt&&Dt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let $t=u.getDepthInformation(kt[0]);$t&&$t.isValid&&$t.texture&&m.init($t,n.renderState)}if(Dt&&Dt.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let $t=0;$t<kt.length;$t++){let Re=kt[$t].camera;if(Re){let De=g[Re];De||(De=new Wo,g[Re]=De);let pe=u.getCameraImage(Re);De.sourceTexture=pe}}}}for(let kt=0;kt<w.length;kt++){let Zt=A[kt],Dt=w[kt];Zt!==null&&Dt!==void 0&&Dt.update(Zt,It,c||o)}at&&at(tt,It),It.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:It}),p=null}let Yt=new Ad;Yt.setAnimationLoop(Ut),this.setAnimationLoop=function(tt){at=tt},this.dispose=function(){}}},D2=new vt,Fd=new jt;Fd.set(-1,0,0,0,1,0,0,0,1);function N2(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,z0(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,y,b,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&l(m,g)):g.isPointsMaterial?a(m,g,y,b):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Ci&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Ci&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=t.get(g),b=y.envMap,_=y.envMapRotation;b&&(m.envMap.value=b,m.envMapRotation.value.setFromMatrix4(D2.makeRotationFromEuler(_)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Fd),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function l(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function a(m,g,y,b){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=b*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Ci&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function U2(s,t,e,i){let n={},r={};function o(y,b){let _=b.program;i.uniformBlockBinding(y,_,n[y.id])}function l(y,b){let _=n[y.id];_===void 0&&(p(y),_=a(y),n[y.id]=_,y.addEventListener("dispose",m));let w=b.program;i.updateUBOMapping(y,w);let A=t.render.frame;r[y.id]!==A&&(c(y),r[y.id]=A)}function a(y){let b=s.createBuffer(),_=y.__size,w=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,_,w),s.bindBuffer(s.UNIFORM_BUFFER,null),b}function c(y){let b=n[y.id],_=y.uniforms,w=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let A=0,v=_.length;A<v;A++){let M=_[A];if(Array.isArray(M))for(let C=0,E=M.length;C<E;C++)h(M[C],A,C,w);else h(M,A,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,b,_,w){if(f(y,b,_,w)===!0){let A=y.__offset,v=y.value;if(Array.isArray(v)){let M=0;for(let C=0;C<v.length;C++){let E=v[C],L=x(E,!0);u(E,y.__data,M),M+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else u(v,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,A,y.__data)}}function u(y,b,_){typeof y=="number"||typeof y=="boolean"?b[_]=y:y.isMatrix3?(b[_]=y.elements[0],b[_+1]=y.elements[1],b[_+2]=y.elements[2],b[_+3]=0,b[_+4]=y.elements[3],b[_+5]=y.elements[4],b[_+6]=y.elements[5],b[_+7]=0,b[_+8]=y.elements[6],b[_+9]=y.elements[7],b[_+10]=y.elements[8],b[_+11]=0):ArrayBuffer.isView(y)?b.set(y.subarray(0,b.length-_),_):y.toArray(b,_)}function f(y,b,_,w){let A=y.value,v=b+"_"+_;if(Array.isArray(A)){w[v]===void 0&&(w[v]=[]);let M=w[v],C=!1;for(let E=0;E<A.length;E++)d(A[E],M,E)===!0&&(C=!0);return C}return d(A,w,v)}function d(y,b,_){if(b[_]===void 0)return typeof y=="number"||typeof y=="boolean"?b[_]=y:ArrayBuffer.isView(y)?b[_]=y.slice():b[_]=y.clone(),!0;{let w=b[_];if(typeof y=="number"||typeof y=="boolean"){if(w!==y)return b[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(w.equals(y)===!1)return w.copy(y),!0}}return!1}function p(y){let b=y.uniforms,_=0,w=16;for(let v=0,M=b.length;v<M;v++){let C=Array.isArray(b[v])?b[v]:[b[v]];for(let E=0,L=C.length;E<L;E++){let F=C[E],U=Array.isArray(F.value)?F.value:[F.value],P=Array.isArray(b[v])||Array.isArray(F.value),k=_;for(let z=0,$=U.length;z<$;z++){let Y=U[z],Q=x(Y,P),at=_%w,Ut=at%Q.boundary,Yt=at+Ut;_+=Ut,Yt!==0&&w-Yt<Q.storage&&(_+=w-Yt),z===0&&(k=_),_+=Q.storage}let G=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new G((_-k)/Float32Array.BYTES_PER_ELEMENT),F.__offset=k}}let A=_%w;return A>0&&(_+=w-A),y.__size=_,y.__cache={},this}function x(y,b){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?Kt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):Kt("WebGLRenderer: Unsupported uniform value type.",y),b===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(y){let b=y.target;b.removeEventListener("dispose",m),s.deleteBuffer(n[b.id]),delete n[b.id],delete r[b.id]}function g(){for(let y in n)s.deleteBuffer(n[y]);n={},r={}}return{bind:o,update:l,dispose:g}}var F2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),jn=null;function O2(){return jn===null&&(jn=new sr(F2,16,16,Fs,In),jn.name="DFG_LUT",jn.minFilter=Ve,jn.magFilter=Ve,jn.wrapS=_n,jn.wrapT=_n,jn.generateMipmaps=!1,jn.needsUpdate=!0),jn}var Rc=class{constructor(t={}){let{canvas:e=jf(),context:i=null,depth:n=!0,stencil:r=!1,alpha:o=!1,antialias:l=!1,premultipliedAlpha:a=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Wi}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let x=d,m=new Set([Jl,Zl,Yl]),g=new Set([Wi,ui,jr,hr,ql,Xl]),y=new Uint32Array(4),b=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]},w=null,A=null,v=[],M=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Zn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,L=!1,F=null,U=null,P=null,k=null;this._outputColorSpace=nn;let G=0,z=0,$=null,Y=-1,Q=null,at=new fe,Ut=new fe,Yt=null,tt=new Me(0),It=0,kt=e.width,Zt=e.height,Dt=1,ie=null,ei=null,$t=new fe(0,0,kt,Zt),Re=new fe(0,0,kt,Zt),De=!1,pe=new rr,wi=new Tl,oi=!1,Ki=!1,Je=new vt,Vn=new X,xi=new fe,mn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},gn=!1;function xn(){return $===null?Dt:1}let B=i;function vn(T,O){return e.getContext(T,O)}let qe,Xe,Et,ai,Jt,te,I,S,W,pt,st,yt,Tt,et,it,bt,N,nt,K,Mt,xt,_t,Wt;try{let T={alpha:!0,depth:n,stencil:r,antialias:l,premultipliedAlpha:a,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",qt,!1),e.addEventListener("webglcontextrestored",re,!1),e.addEventListener("webglcontextcreationerror",Rt,!1),B===null){let O="webgl2";if(B=vn(O,T),B===null)throw vn(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(T){throw e.removeEventListener("webglcontextlost",qt,!1),e.removeEventListener("webglcontextrestored",re,!1),e.removeEventListener("webglcontextcreationerror",Rt,!1),Qt("WebGLRenderer: "+T.message),T}function ae(){qe=new Zx(B),qe.init(),xt=new P2(B,qe),Xe=new Ox(B,qe,t,xt),Et=new C2(B,qe),Xe.reversedDepthBuffer&&f&&Et.buffers.depth.setReversed(!0),U=B.createFramebuffer(),P=B.createFramebuffer(),k=B.createFramebuffer(),ai=new Kx(B),Jt=new p2,te=new R2(B,qe,Et,Jt,Xe,xt,ai),I=new Yx(E),S=new Qm(B),_t=new Ux(B,S),W=new Jx(B,S,ai,_t),pt=new Qx(B,W,S,_t,ai),nt=new $x(B,Xe,te),it=new Bx(Jt),st=new d2(E,I,qe,Xe,_t,it),yt=new N2(E,Jt),Tt=new g2,et=new M2(qe),N=new Nx(E,I,Et,pt,p,a),bt=new E2(E,pt,Xe),Wt=new U2(B,ai,Xe,Et),K=new Fx(B,qe,ai),Mt=new jx(B,qe,ai),ai.programs=st.programs,E.capabilities=Xe,E.extensions=qe,E.properties=Jt,E.renderLists=Tt,E.shadowMap=bt,E.state=Et,E.info=ai}x!==Wi&&(C=new ev(x,e.width,e.height,l,n,r));let gt=new Q0(E,B);this.xr=gt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let T=qe.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=qe.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return Dt},this.setPixelRatio=function(T){T!==void 0&&(Dt=T,this.setSize(kt,Zt,!1))},this.getSize=function(T){return T.set(kt,Zt)},this.setSize=function(T,O,J=!0){if(gt.isPresenting){Kt("WebGLRenderer: Can't change size while VR device is presenting.");return}kt=T,Zt=O,e.width=Math.floor(T*Dt),e.height=Math.floor(O*Dt),J===!0&&(e.style.width=T+"px",e.style.height=O+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(kt*Dt,Zt*Dt).floor()},this.setDrawingBufferSize=function(T,O,J){kt=T,Zt=O,Dt=J,e.width=Math.floor(T*J),e.height=Math.floor(O*J),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(x===Wi){Qt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Kt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(at)},this.getViewport=function(T){return T.copy($t)},this.setViewport=function(T,O,J,H){T.isVector4?$t.set(T.x,T.y,T.z,T.w):$t.set(T,O,J,H),Et.viewport(at.copy($t).multiplyScalar(xn()).round())},this.getScissor=function(T){return T.copy(Re)},this.setScissor=function(T,O,J,H){T.isVector4?Re.set(T.x,T.y,T.z,T.w):Re.set(T,O,J,H),Et.scissor(Ut.copy(Re).multiplyScalar(xn()).round())},this.getScissorTest=function(){return De},this.setScissorTest=function(T){Et.setScissorTest(De=T)},this.setOpaqueSort=function(T){ie=T},this.setTransparentSort=function(T){ei=T},this.getClearColor=function(T){return T.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,J=!0){let H=0;if(T){let q=!1;if($!==null){let At=$.texture.format;q=m.has(At)}if(q){let At=$.texture.type,Bt=g.has(At),St=N.getClearColor(),Nt=N.getClearAlpha(),Ht=St.r,ee=St.g,me=St.b;Bt?(y[0]=Ht,y[1]=ee,y[2]=me,y[3]=Nt,B.clearBufferuiv(B.COLOR,0,y)):(b[0]=Ht,b[1]=ee,b[2]=me,b[3]=Nt,B.clearBufferiv(B.COLOR,0,b))}else H|=B.COLOR_BUFFER_BIT}O&&(H|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(H|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&B.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),F=T},this.dispose=function(){e.removeEventListener("webglcontextlost",qt,!1),e.removeEventListener("webglcontextrestored",re,!1),e.removeEventListener("webglcontextcreationerror",Rt,!1),N.dispose(),Tt.dispose(),et.dispose(),te.dispose(),Jt.dispose(),I.dispose(),pt.dispose(),W.dispose(),_t.dispose(),Wt.dispose(),st.dispose(),gt.dispose(),gt.removeEventListener("sessionstart",Lu),gt.removeEventListener("sessionend",Du),Js.stop()};function qt(T){T.preventDefault(),O0("WebGLRenderer: Context Lost."),L=!0}function re(){O0("WebGLRenderer: Context Restored."),L=!1;let T=ai.autoReset,O=bt.enabled,J=bt.autoUpdate,H=bt.needsUpdate,q=bt.type;ae(),ai.autoReset=T,bt.enabled=O,bt.autoUpdate=J,bt.needsUpdate=H,bt.type=q}function Rt(T){Qt("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Pe(T){let O=T.target;O.removeEventListener("dispose",Pe),vi(O)}function vi(T){Ss(T),Jt.remove(T)}function Ss(T){let O=Jt.get(T).programs;O!==void 0&&(O.forEach(function(J){st.releaseProgram(J)}),T.isShaderMaterial&&st.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,J,H,q,At){O===null&&(O=mn);let Bt=q.isMesh&&q.matrixWorld.determinantAffine()<0,St=um(T,O,J,H,q);Et.setMaterial(H,Bt);let Nt=J.index,Ht=1;if(H.wireframe===!0){if(Nt=W.getWireframeAttribute(J),Nt===void 0)return;Ht=2}let ee=J.drawRange,me=J.attributes.position,zt=ee.start*Ht,ge=(ee.start+ee.count)*Ht;At!==null&&(zt=Math.max(zt,At.start*Ht),ge=Math.min(ge,(At.start+At.count)*Ht)),Nt!==null?(zt=Math.max(zt,0),ge=Math.min(ge,Nt.count)):me!=null&&(zt=Math.max(zt,0),ge=Math.min(ge,me.count));let ii=ge-zt;if(ii<0||ii===1/0)return;_t.setup(q,H,St,J,Nt);let Fe,Ne=K;if(Nt!==null&&(Fe=S.get(Nt),Ne=Mt,Ne.setIndex(Fe)),q.isMesh)H.wireframe===!0?(Et.setLineWidth(H.wireframeLinewidth*xn()),Ne.setMode(B.LINES)):Ne.setMode(B.TRIANGLES);else if(q.isLine){let Li=H.linewidth;Li===void 0&&(Li=1),Et.setLineWidth(Li*xn()),q.isLineSegments?Ne.setMode(B.LINES):q.isLineLoop?Ne.setMode(B.LINE_LOOP):Ne.setMode(B.LINE_STRIP)}else q.isPoints?Ne.setMode(B.POINTS):q.isSprite&&Ne.setMode(B.TRIANGLES);if(q.isBatchedMesh)if(qe.get("WEBGL_multi_draw"))Ne.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let Li=q._multiDrawStarts,Vt=q._multiDrawCounts,Hi=q._multiDrawCount,Ae=Nt?S.get(Nt).bytesPerElement:1,js=Jt.get(H).currentProgram.getUniforms();for(let Di=0;Di<Hi;Di++)js.setValue(B,"_gl_DrawID",Di),Ne.render(Li[Di]/Ae,Vt[Di])}else if(q.isInstancedMesh)Ne.renderInstances(zt,ii,q.count);else if(J.isInstancedBufferGeometry){let Li=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Vt=Math.min(J.instanceCount,Li);Ne.renderInstances(zt,ii,Vt)}else Ne.render(zt,ii)};function Iu(T,O,J,H){F!==null&&T.isNodeMaterial&&F.setObject(H,T),oi===!0&&it.setState(T,J,!1),T.transparent===!0&&T.side===we&&T.forceSinglePass===!1?(T.side=Ci,T.needsUpdate=!0,wo(T,O,H),T.side=Us,T.needsUpdate=!0,wo(T,O,H),T.side=we):wo(T,O,H)}this.compile=function(T,O,J=null){J===null&&(J=T),F!==null&&F.renderStart(T,O,J),A=et.get(J),A.init(O),M.push(A),J.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(A.pushLight(q),q.castShadow&&A.pushShadow(q))}),T!==J&&T.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(A.pushLight(q),q.castShadow&&A.pushShadow(q))}),A.setupLights(),F!==null&&F.updateLights(A.state.lightsArray),Ki=this.localClippingEnabled,oi=it.init(this.clippingPlanes,Ki),oi===!0&&it.setGlobalState(this.clippingPlanes,O),F!==null&&bt.render(A.state.shadowsArray,J,O);let H=new Set;return T.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let At=q.material;if(At)if(Array.isArray(At))for(let Bt=0;Bt<At.length;Bt++){let St=At[Bt];Iu(St,J,O,q),H.add(St)}else Iu(At,J,O,q),H.add(At)}),A=M.pop(),F!==null&&F.renderEnd(),H},this.compileAsync=function(T,O,J=null){let H=this.compile(T,O,J);return new Promise(q=>{function At(){if(H.forEach(function(Bt){let Nt=Jt.get(Bt).currentProgram;(Nt===void 0||Nt.isReady())&&H.delete(Bt)}),H.size===0){q(T);return}setTimeout(At,10)}qe.get("KHR_parallel_shader_compile")!==null?At():setTimeout(At,10)})};let Dh=null;function cm(T){Dh&&Dh(T)}function Lu(){Js.stop()}function Du(){Js.start()}let Js=new Ad;Js.setAnimationLoop(cm),typeof self<"u"&&Js.setContext(self),this.setAnimationLoop=function(T){Dh=T,gt.setAnimationLoop(T),T===null?Js.stop():Js.start()},gt.addEventListener("sessionstart",Lu),gt.addEventListener("sessionend",Du),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){Qt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;F!==null&&F.renderStart(T,O);let J=gt.enabled===!0&&gt.isPresenting===!0,H=C!==null&&($===null||J)&&C.begin(E,$);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),gt.enabled===!0&&gt.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(gt.cameraAutoUpdate===!0&&gt.updateCamera(O),O=gt.getCamera()),T.isScene===!0&&T.onBeforeRender(E,T,O,$),A=et.get(T,M.length),A.init(O),A.state.textureUnits=te.getTextureUnits(),M.push(A),Je.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?wi.setFromArrayCamera(O):pe.setFromProjectionMatrix(Je,bn,O.reversedDepth),Ki=this.localClippingEnabled,oi=it.init(this.clippingPlanes,Ki),w=Tt.get(T,v.length),w.init(),v.push(w),this.info.render.frame++,gt.enabled===!0&&gt.isPresenting===!0){let Bt=E.xr.getDepthSensingMesh();Bt!==null&&Nh(Bt,O,-1/0,E.sortObjects)}Nh(T,O,0,E.sortObjects),w.finish(),F!==null&&F.updateLights(A.state.lightsArray),E.sortObjects===!0&&w.sort(ie,ei),gn=gt.enabled===!1||gt.isPresenting===!1||gt.hasDepthSensing()===!1,gn&&N.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),oi===!0&&it.beginShadows();let q=A.state.shadowsArray;if(bt.render(q,T,O),oi===!0&&it.endShadows(),(H&&C.hasRenderPass())===!1){let Bt=w.opaque,St=w.transmissive;if(A.setupLights(),O.isArrayCamera){let Nt=O.cameras;if(St.length>0)for(let Ht=0,ee=Nt.length;Ht<ee;Ht++){let me=Nt[Ht];Uu(Bt,St,T,me)}gn&&N.render(T);for(let Ht=0,ee=Nt.length;Ht<ee;Ht++){let me=Nt[Ht];Nu(w,T,me,me.viewport)}}else St.length>0&&Uu(Bt,St,T,O),gn&&N.render(T),Nu(w,T,O)}$!==null&&z===0&&(te.updateMultisampleRenderTarget($),te.updateRenderTargetMipmap($)),H&&C.end(E),T.isScene===!0&&T.onAfterRender(E,T,O),_t.resetDefaultState(),Y=-1,Q=null,M.pop(),M.length>0?(A=M[M.length-1],te.setTextureUnits(A.state.textureUnits),oi===!0&&it.setGlobalState(E.clippingPlanes,A.state.camera)):A=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,F!==null&&F.renderEnd()};function Nh(T,O,J,H){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)J=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)A.pushLight(T),T.castShadow&&A.pushShadow(T);else if(T.isSprite){let Bt=O.isArrayCamera?wi:pe;if(!T.frustumCulled||T.intersectsFrustum(Bt)){H&&xi.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Je);let St=pt.update(T),Nt=T.material;Nt.visible&&w.push(T,St,Nt,J,xi.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let Bt=O.isArrayCamera?wi:pe;if(!T.frustumCulled||T.intersectsFrustum(Bt)){let St=pt.update(T),Nt=T.material;if(H&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),xi.copy(T.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),xi.copy(St.boundingSphere.center)),xi.applyMatrix4(T.matrixWorld).applyMatrix4(Je)),Array.isArray(Nt)){let Ht=St.groups;for(let ee=0,me=Ht.length;ee<me;ee++){let zt=Ht[ee],ge=Nt[zt.materialIndex];ge&&ge.visible&&w.push(T,St,ge,J,xi.z,zt,O)}}else Nt.visible&&w.push(T,St,Nt,J,xi.z,null,O)}}}let At=T.children;for(let Bt=0,St=At.length;Bt<St;Bt++)Nh(At[Bt],O,J,H)}function Nu(T,O,J,H){let{opaque:q,transmissive:At,transparent:Bt}=T;A.setupLightsView(J),oi===!0&&it.setGlobalState(E.clippingPlanes,J),H&&Et.viewport(at.copy(H)),q.length>0&&Va(q,O,J),At.length>0&&Va(At,O,J),Bt.length>0&&Va(Bt,O,J),Et.buffers.depth.setTest(!0),Et.buffers.depth.setMask(!0),Et.buffers.color.setMask(!0),Et.setPolygonOffset(!1)}function Uu(T,O,J,H){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[H.id]===void 0){let zt=qe.has("EXT_color_buffer_half_float")||qe.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[H.id]=new Be(1,1,{generateMipmaps:!0,type:zt?In:Wi,minFilter:on,samples:Math.max(4,Xe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:xe.workingColorSpace})}let At=A.state.transmissionRenderTarget[H.id],Bt=H.viewport||at;At.setSize(Bt.z*E.transmissionResolutionScale,Bt.w*E.transmissionResolutionScale);let St=E.getRenderTarget(),Nt=E.getActiveCubeFace(),Ht=E.getActiveMipmapLevel();E.setRenderTarget(At),E.getClearColor(tt),It=E.getClearAlpha(),It<1&&E.setClearColor(16777215,.5),E.clear(),gn&&N.render(J);let ee=E.toneMapping;E.toneMapping=Zn;let me=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),A.setupLightsView(H),oi===!0&&it.setGlobalState(E.clippingPlanes,H),Va(T,J,H),te.updateMultisampleRenderTarget(At),te.updateRenderTargetMipmap(At),qe.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let ge=0,ii=O.length;ge<ii;ge++){let Fe=O[ge],{object:Ne,geometry:Li,material:Vt,group:Hi}=Fe;if(Vt.side===we&&Ne.layers.test(H.layers)){let Ae=Vt.side;Vt.side=Ci,Vt.needsUpdate=!0,Fu(Ne,J,H,Li,Vt,Hi),Vt.side=Ae,Vt.needsUpdate=!0,zt=!0}}zt===!0&&(te.updateMultisampleRenderTarget(At),te.updateRenderTargetMipmap(At))}E.setRenderTarget(St,Nt,Ht),E.setClearColor(tt,It),me!==void 0&&(H.viewport=me),E.toneMapping=ee}function Va(T,O,J){let H=O.isScene===!0?O.overrideMaterial:null;for(let q=0,At=T.length;q<At;q++){let Bt=T[q],{object:St,geometry:Nt,group:Ht}=Bt,ee=Bt.material;ee.allowOverride===!0&&H!==null&&(ee=H),St.layers.test(J.layers)&&Fu(St,O,J,Nt,ee,Ht)}}function Fu(T,O,J,H,q,At){F!==null&&q.isNodeMaterial&&F.setObject(T,q),T.onBeforeRender(E,O,J,H,q,At),T.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(E,O,J,H,T,At),q.transparent===!0&&q.side===we&&q.forceSinglePass===!1?(q.side=Ci,q.needsUpdate=!0,E.renderBufferDirect(J,O,H,q,T,At),q.side=Us,q.needsUpdate=!0,E.renderBufferDirect(J,O,H,q,T,At),q.side=we):E.renderBufferDirect(J,O,H,q,T,At),T.onAfterRender(E,O,J,H,q,At)}function Ou(T){let O=0;for(let J of T)J.texture!==null&&O++;return O}function wo(T,O,J){O.isScene!==!0&&(O=mn);let H=Jt.get(T),q=A.state.lights,At=A.state.shadowsArray,Bt=q.state.version,St=st.getParameters(T,q.state,At,O,J,A.state.lightProbeGridArray),Nt=st.getProgramCacheKey(St),Ht=H.programs;H.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,H.fog=O.fog;let ee=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;H.envMap=I.get(T.envMap||H.environment,ee),H.envMapRotation=H.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,Ht===void 0&&(T.addEventListener("dispose",Pe),Ht=new Map,H.programs=Ht,H.programVariants=new Map);let me=Ht.get(Nt);if(me!==void 0){if(H.currentProgram===me&&H.lightsStateVersion===Bt)return ku(T,St),me}else St.uniforms=st.getUniforms(T),F!==null&&T.isNodeMaterial&&F.build(T,J,St),T.onBeforeCompile(St,E),me=st.acquireProgram(St,Nt),Ht.set(Nt,me),H.uniforms=St.uniforms;let zt=H.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(zt.clippingPlanes=it.uniform),ku(T,St),H.needsLights=dm(T),H.lightsStateVersion=Bt,H.needsLights&&(zt.ambientLightColor.value=q.state.ambient,zt.lightProbe.value=q.state.probe,zt.sunLights.value=q.state.sun,zt.sunLightShadows.value=q.state.sunShadow,zt.directionalLights.value=q.state.directional,zt.directionalLightShadows.value=q.state.directionalShadow,zt.spotLights.value=q.state.spot,zt.spotLightShadows.value=q.state.spotShadow,zt.rectAreaLights.value=q.state.rectArea,zt.ltc_1.value=q.state.rectAreaLTC1,zt.ltc_2.value=q.state.rectAreaLTC2,zt.pointLights.value=q.state.point,zt.pointLightShadows.value=q.state.pointShadow,zt.hemisphereLights.value=q.state.hemi,zt.sunShadowMatrix.value=q.state.sunShadowMatrix,zt.sunShadowCascade.value=q.state.sunShadowCascade,zt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,zt.spotLightMatrix.value=q.state.spotLightMatrix,zt.spotLightMap.value=q.state.spotLightMap,zt.pointShadowMatrix.value=q.state.pointShadowMatrix),H.numLightProbeGrids=Ou(A.state.lightProbeGridArray),H.currentProgram=me,H.uniformsList=null,me}function hm(T,O,J,H,q){let At=Jt.get(T),Bt=At.currentProgram.id+","+H+","+q,St=At.programVariants.get(Bt);return St===void 0?(St=wo(T,O,J),At.programVariants.set(Bt,St)):(At.currentProgram=St,At.uniformsList=null,At.outputColorSpace=H,At.toneMapping=q),St}function Bu(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=Kr.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function ku(T,O){let J=Jt.get(T);J.outputColorSpace=O.outputColorSpace,J.batching=O.batching,J.batchingColor=O.batchingColor,J.instancing=O.instancing,J.instancingColor=O.instancingColor,J.instancingMorph=O.instancingMorph,J.skinning=O.skinning,J.morphTargets=O.morphTargets,J.morphNormals=O.morphNormals,J.morphColors=O.morphColors,J.morphTargetsCount=O.morphTargetsCount,J.numClippingPlanes=O.numClippingPlanes,J.numIntersection=O.numClipIntersection,J.vertexAlphas=O.vertexAlphas,J.vertexTangents=O.vertexTangents,J.toneMapping=O.toneMapping}function um(T,O,J,H,q){O.isScene!==!0&&(O=mn),te.resetTextureUnits();let At=O.fog,Bt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?O.environment:null,St=$===null?E.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:xe.workingColorSpace,Nt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ht=I.get(H.envMap||Bt,Nt),ee=H.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,me=!!J.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),zt=!!J.morphAttributes.position,ge=!!J.morphAttributes.normal,ii=!!J.morphAttributes.color,Fe=Zn;H.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(Fe=E.toneMapping);let Ne=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,Li=Ne!==void 0?Ne.length:0,Vt=Jt.get(H),Hi=A.state.lights;if(oi===!0&&(Ki===!0||T!==Q)){let je=T===Q&&H.id===Y;it.setState(H,T,je)}let Ae=!1,js=!1;H.version===Vt.__version?Vt.needsLights&&Vt.lightsStateVersion!==Hi.state.version||q.isBatchedMesh&&Vt.batching===!1||!q.isBatchedMesh&&Vt.batching===!0||q.isBatchedMesh&&Vt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Vt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Vt.instancing===!1||!q.isInstancedMesh&&Vt.instancing===!0||q.isSkinnedMesh&&Vt.skinning===!1||!q.isSkinnedMesh&&Vt.skinning===!0||q.isInstancedMesh&&Vt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Vt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Vt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Vt.instancingMorph===!1&&q.morphTexture!==null||Vt.envMap!==Ht||H.fog===!0&&Vt.fog!==At||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==it.numPlanes||Vt.numIntersection!==it.numIntersection)||Vt.vertexAlphas!==ee||Vt.vertexTangents!==me||Vt.morphTargets!==zt||Vt.morphNormals!==ge||Vt.morphColors!==ii||Vt.morphTargetsCount!==Li||Vt.numLightProbeGrids!==Ou(A.state.lightProbeGridArray)?Ae=!0:(Vt.outputColorSpace!==St||Vt.toneMapping!==Fe)&&(js=!0):(Ae=!0,Vt.__version=H.version);let Di=Vt.currentProgram;(Ae===!0||js===!0)&&(Di=js===!0?hm(H,O,q,St,Fe):wo(H,O,q),F&&H.isNodeMaterial&&F.onUpdateProgram(H,Di,Vt));let Ga=!1,ws=!1,Ks=!1,be=Di.getUniforms(),Ti=Vt.uniforms;if(Et.useProgram(Di.program)&&(Ga=!0,ws=!0,Ks=!0),H.id!==Y&&(Y=H.id,ws=!0),Ga||Q!==T){Et.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),be.setValue(B,"projectionMatrix",T.projectionMatrix),be.setValue(B,"viewMatrix",T.matrixWorldInverse);let yi=be.map.cameraPosition;yi!==void 0&&yi.setValue(B,Vn.setFromMatrixPosition(T.matrixWorld)),Xe.logarithmicDepthBuffer&&be.setValue(B,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&be.setValue(B,"isOrthographic",T.isOrthographicCamera===!0),Q!==T&&(Q=T,ws=!0,Ks=!0)}if(Vt.needsLights&&(Hi.state.sunShadowMap.length>0&&be.setValue(B,"sunShadowMap",Hi.state.sunShadowMap,te),Hi.state.directionalShadowMap.length>0&&be.setValue(B,"directionalShadowMap",Hi.state.directionalShadowMap,te),Hi.state.spotShadowMap.length>0&&be.setValue(B,"spotShadowMap",Hi.state.spotShadowMap,te),Hi.state.pointShadowMap.length>0&&be.setValue(B,"pointShadowMap",Hi.state.pointShadowMap,te)),q.isSkinnedMesh){be.setOptional(B,q,"bindMatrix"),be.setOptional(B,q,"bindMatrixInverse");let je=q.skeleton;je&&(je.boneTexture===null&&je.computeBoneTexture(),be.setValue(B,"boneTexture",je.boneTexture,te))}q.isBatchedMesh&&(be.setOptional(B,q,"batchingTexture"),be.setValue(B,"batchingTexture",q._matricesTexture,te),be.setOptional(B,q,"batchingIdTexture"),be.setValue(B,"batchingIdTexture",q._indirectTexture,te),be.setOptional(B,q,"batchingColorTexture"),q._colorsTexture!==null&&be.setValue(B,"batchingColorTexture",q._colorsTexture,te));let En=J.morphAttributes;if((En.position!==void 0||En.normal!==void 0||En.color!==void 0)&&nt.update(q,J,Di),(ws||Vt.receiveShadow!==q.receiveShadow)&&(Vt.receiveShadow=q.receiveShadow,be.setValue(B,"receiveShadow",q.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&O.environment!==null&&(Ti.envMapIntensity.value=O.environmentIntensity),Ti.dfgLUT!==void 0&&(Ti.dfgLUT.value=O2()),ws){if(be.setValue(B,"toneMappingExposure",E.toneMappingExposure),Vt.needsLights&&fm(Ti,Ks),At&&H.fog===!0&&yt.refreshFogUniforms(Ti,At),yt.refreshMaterialUniforms(Ti,H,Dt,Zt,A.state.transmissionRenderTarget[T.id]),Vt.needsLights&&Vt.numLightProbeGrids>0){let je=_,yi=0;for(let es of A.state.lightProbeGridArray)es.texture!==null&&(je.textures[yi]=es.texture,je.min[yi]=es.boundingBox.min,je.max[yi]=es.boundingBox.max,je.resolution[yi]=es.resolution,yi++);for(let es in je)je[es].length=yi;Ti.probesSH.value=je.textures,Ti.probesMin.value=je.min,Ti.probesMax.value=je.max,Ti.probesResolution.value=je.resolution}Kr.upload(B,Bu(Vt),Ti,te)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Kr.upload(B,Bu(Vt),Ti,te),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&be.setValue(B,"center",q.center),be.setValue(B,"modelViewMatrix",q.modelViewMatrix),be.setValue(B,"normalMatrix",q.normalMatrix),be.setValue(B,"modelMatrix",q.matrixWorld),H.uniformsGroups!==void 0){let je=H.uniformsGroups;for(let yi=0,es=je.length;yi<es;yi++){let Vu=je[yi];Wt.update(Vu,Di),Wt.bind(Vu,Di)}}return Di}function fm(T,O){T.ambientLightColor.needsUpdate=O,T.lightProbe.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function dm(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(T,O,J){let H=Jt.get(T);H.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Jt.get(T.texture).__webglTexture=O,Jt.get(T.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:J,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let J=Jt.get(T);J.__webglFramebuffer=O,J.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,J=0){$=T,G=O,z=J;let H=null,q=!1,At=!1;if(T){let St=Jt.get(T);if(St.__useDefaultFramebuffer!==void 0){Et.bindFramebuffer(B.FRAMEBUFFER,St.__webglFramebuffer),at.copy(T.viewport),Ut.copy(T.scissor),Yt=T.scissorTest,Et.viewport(at),Et.scissor(Ut),Et.setScissorTest(Yt),Y=-1;return}else if(St.__webglFramebuffer===void 0)te.setupRenderTarget(T);else if(St.__hasExternalTextures)te.rebindTextures(T,Jt.get(T.texture).__webglTexture,Jt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let ee=T.depthTexture;if(St.__boundDepthTexture!==ee){if(ee!==null&&Jt.has(ee)&&(T.width!==ee.image.width||T.height!==ee.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");te.setupDepthRenderbuffer(T)}}let Nt=T.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(At=!0);let Ht=Jt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ht[O])?H=Ht[O][J]:H=Ht[O],q=!0):T.samples>0&&te.useMultisampledRTT(T)===!1?H=Jt.get(T).__webglMultisampledFramebuffer:Array.isArray(Ht)?H=Ht[J]:H=Ht,at.copy(T.viewport),Ut.copy(T.scissor),Yt=T.scissorTest}else at.copy($t).multiplyScalar(Dt).floor(),Ut.copy(Re).multiplyScalar(Dt).floor(),Yt=De;if(J!==0&&(H=U),Et.bindFramebuffer(B.FRAMEBUFFER,H)&&Et.drawBuffers(T,H),Et.viewport(at),Et.scissor(Ut),Et.setScissorTest(Yt),q){let St=Jt.get(T.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+O,St.__webglTexture,J)}else if(At){let St=O;for(let Nt=0;Nt<T.textures.length;Nt++){let Ht=Jt.get(T.textures[Nt]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Nt,Ht.__webglTexture,J,St)}}else if(T!==null&&J!==0){let St=Jt.get(T.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,St.__webglTexture,J)}Y=-1};function zu(T){let O=Jt.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=Xe.textureFormatReadable(T.format),O.__typeReadable=Xe.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,J,H,q,At,Bt,St=0){if(!(T&&T.isWebGLRenderTarget)){Qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Nt=Jt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Bt!==void 0&&(Nt=Nt[Bt],Array.isArray(Nt)&&(Nt=Nt[0])),Nt){Et.bindFramebuffer(B.FRAMEBUFFER,Nt);try{let Ht=T.textures[St],ee=Ht.format,me=Ht.type;T.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+St);let zt=zu(Ht);if(zt.__formatReadable===!1){Qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(zt.__typeReadable===!1){Qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-H&&J>=0&&J<=T.height-q&&B.readPixels(O,J,H,q,xt.convert(ee),xt.convert(me),At)}finally{let Ht=$!==null?Jt.get($).__webglFramebuffer:null;Et.bindFramebuffer(B.FRAMEBUFFER,Ht)}}},this.readRenderTargetPixelsAsync=async function(T,O,J,H,q,At,Bt,St=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Nt=Jt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Bt!==void 0&&(Nt=Nt[Bt],Array.isArray(Nt)&&(Nt=Nt[0])),Nt)if(O>=0&&O<=T.width-H&&J>=0&&J<=T.height-q){Et.bindFramebuffer(B.FRAMEBUFFER,Nt);let Ht=T.textures[St],ee=Ht.format,me=Ht.type;T.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+St);let zt=zu(Ht);if(zt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(zt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ge=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,ge),B.bufferData(B.PIXEL_PACK_BUFFER,At.byteLength,B.STREAM_READ),B.readPixels(O,J,H,q,xt.convert(ee),xt.convert(me),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);let ii=$!==null?Jt.get($).__webglFramebuffer:null;Et.bindFramebuffer(B.FRAMEBUFFER,ii);let Fe=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await $f(B,Fe,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,ge),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,At),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(ge),B.deleteSync(Fe),At}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,J=0){let H=Math.pow(2,-J),q=Math.floor(T.image.width*H),At=Math.floor(T.image.height*H),Bt=O!==null?O.x:0,St=O!==null?O.y:0;te.setTexture2D(T,0),B.copyTexSubImage2D(B.TEXTURE_2D,J,0,0,Bt,St,q,At),Et.unbindTexture()},this.copyTextureToTexture=function(T,O,J=null,H=null,q=0,At=0){let Bt,St,Nt,Ht,ee,me,zt,ge,ii,Fe=T.isCompressedTexture?T.mipmaps[At]:T.image;if(J!==null)Bt=J.max.x-J.min.x,St=J.max.y-J.min.y,Nt=J.isBox3?J.max.z-J.min.z:1,Ht=J.min.x,ee=J.min.y,me=J.isBox3?J.min.z:0;else{let be=Math.pow(2,-q);Bt=Math.floor(Fe.width*be),St=Math.floor(Fe.height*be),T.isDataArrayTexture?Nt=Fe.depth:T.isData3DTexture?Nt=Math.floor(Fe.depth*be):Nt=1,Ht=0,ee=0,me=0}H!==null?(zt=H.x,ge=H.y,ii=H.z):(zt=0,ge=0,ii=0);let Ne=xt.convert(O.format),Li=xt.convert(O.type),Vt;O.isData3DTexture?(te.setTexture3D(O,0),Vt=B.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(te.setTexture2DArray(O,0),Vt=B.TEXTURE_2D_ARRAY):(te.setTexture2D(O,0),Vt=B.TEXTURE_2D),Et.activeTexture(B.TEXTURE0),Et.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,O.flipY),Et.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),Et.pixelStorei(B.UNPACK_ALIGNMENT,O.unpackAlignment);let Hi=Et.getParameter(B.UNPACK_ROW_LENGTH),Ae=Et.getParameter(B.UNPACK_IMAGE_HEIGHT),js=Et.getParameter(B.UNPACK_SKIP_PIXELS),Di=Et.getParameter(B.UNPACK_SKIP_ROWS),Ga=Et.getParameter(B.UNPACK_SKIP_IMAGES);Et.pixelStorei(B.UNPACK_ROW_LENGTH,Fe.width),Et.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Fe.height),Et.pixelStorei(B.UNPACK_SKIP_PIXELS,Ht),Et.pixelStorei(B.UNPACK_SKIP_ROWS,ee),Et.pixelStorei(B.UNPACK_SKIP_IMAGES,me);let ws=T.isDataArrayTexture||T.isData3DTexture,Ks=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let be=Jt.get(T),Ti=Jt.get(O),En=Jt.get(be.__renderTarget),je=Jt.get(Ti.__renderTarget);Et.bindFramebuffer(B.READ_FRAMEBUFFER,En.__webglFramebuffer),Et.bindFramebuffer(B.DRAW_FRAMEBUFFER,je.__webglFramebuffer);for(let yi=0;yi<Nt;yi++)ws&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Jt.get(T).__webglTexture,q,me+yi),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Jt.get(O).__webglTexture,At,ii+yi)),B.blitFramebuffer(Ht,ee,Ht+Bt,ee+St,zt,ge,zt+Bt,ge+St,B.DEPTH_BUFFER_BIT,B.NEAREST);Et.bindFramebuffer(B.READ_FRAMEBUFFER,null),Et.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(q!==0||T.isRenderTargetTexture||Jt.has(T)){let be=Jt.get(T),Ti=Jt.get(O);Et.bindFramebuffer(B.READ_FRAMEBUFFER,P),Et.bindFramebuffer(B.DRAW_FRAMEBUFFER,k);for(let En=0;En<Nt;En++)ws?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,be.__webglTexture,q,me+En):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,be.__webglTexture,q),Ks?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Ti.__webglTexture,At,ii+En):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Ti.__webglTexture,At),q!==0?B.blitFramebuffer(Ht,ee,Ht+Bt,ee+St,zt,ge,zt+Bt,ge+St,B.COLOR_BUFFER_BIT,B.NEAREST):Ks?B.copyTexSubImage3D(Vt,At,zt,ge,ii+En,Ht,ee,Bt,St):B.copyTexSubImage2D(Vt,At,zt,ge,Ht,ee,Bt,St);Et.bindFramebuffer(B.READ_FRAMEBUFFER,null),Et.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Ks?T.isDataTexture||T.isData3DTexture?B.texSubImage3D(Vt,At,zt,ge,ii,Bt,St,Nt,Ne,Li,Fe.data):O.isCompressedArrayTexture?B.compressedTexSubImage3D(Vt,At,zt,ge,ii,Bt,St,Nt,Ne,Fe.data):B.texSubImage3D(Vt,At,zt,ge,ii,Bt,St,Nt,Ne,Li,Fe):T.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,At,zt,ge,Bt,St,Ne,Li,Fe.data):T.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,At,zt,ge,Fe.width,Fe.height,Ne,Fe.data):B.texSubImage2D(B.TEXTURE_2D,At,zt,ge,Bt,St,Ne,Li,Fe);Et.pixelStorei(B.UNPACK_ROW_LENGTH,Hi),Et.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ae),Et.pixelStorei(B.UNPACK_SKIP_PIXELS,js),Et.pixelStorei(B.UNPACK_SKIP_ROWS,Di),Et.pixelStorei(B.UNPACK_SKIP_IMAGES,Ga),At===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&B.generateMipmap(Vt),Et.unbindTexture()},this.initRenderTarget=function(T){Jt.get(T).__webglFramebuffer===void 0&&te.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?te.setTextureCube(T,0):T.isData3DTexture?te.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?te.setTexture2DArray(T,0):te.setTexture2D(T,0),Et.unbindTexture()},this.resetState=function(){G=0,z=0,$=null,Et.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=xe._getDrawingBufferColorSpace(t),e.unpackColorSpace=xe._getUnpackColorSpace()}};var{PI:j,sin:Z,cos:ct,atan2:Od,sqrt:gS,pow:xS,abs:vS,min:yS,max:_S,floor:bS,exp:MS,hypot:tu}=Math,Lt=2*j,rt=j/2,SS=j/180,ot=(s,t=0,e=1)=>Math.max(t,Math.min(e,s)),Ct=(s,t,e)=>s+(t-s)*e,Dn=(s,t,e)=>ot((e-s)/(t-s)),B2=s=>s*s*(3-2*s),wt=(s,t,e)=>B2(Dn(s,t,e)),Te=(s,t,e,i,n)=>wt(t,e,s)*(1-wt(i,n,s)),$i=(s,t)=>(s%t+t)%t,la=s=>$i(s+j,Lt)-j,R=(s=0,t=0,e=0)=>new X(s,t,e),Ft=R(1),Gt=R(0,1),Ce=R(0,0,1),dt=(s=Gt,t=0)=>new Oe().setFromAxisAngle(s,t),ki=s=>Array.isArray(s)?R(...s):s.clone(),Nn=(s,t,e,i=0)=>new vt().makeRotationY(i).setPosition(s,t,e),Lc=(s,t)=>new vt().makeRotationFromQuaternion(t).setPosition(s),zi=(s,t,e=Gt)=>new Oe().setFromRotationMatrix(new vt().lookAt(ki(s),ki(t),e));function Ye(s=73628){return()=>(s=Math.imul(1664525,s)+1013904223>>>0,s/4294967296)}function Bd(s,t=!1){let e=new qo(s.map(ki),t,"centripetal");return e.arcLengthDivisions=1400,e}var Bs=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"),ks=[[0,"The Plumb Line"],[60,"The Other Side"],[130,"One More Pillar"],[200,"The Cabinet"],[280,"The Stair That Returns"],[360,"The Missing Direction"],[445,"The Fold"],[535,"The Drop"]],ca=s=>ks.findLastIndex(([t])=>t<=s),kd=["I","II","III","IV","V","VI","VII","VIII"],ri=-.115,ye=R(.48,ri,-3.87),ve=R(4.45,0,-5.4),Un=R(-1.5,0,-4.13),zd=R(0,0,-7.6),Vd=R(0,5.65,8.24),gs=R(12.19,0,2.1),Qi=15.24;var k2=globalThis.__collection||{},Dc=s=>k2[s]||"assets/"+s;async function Gd(s){let t=Dc(s);if(!t.startsWith("data:"))return(await fetch(t)).arrayBuffer();let e=atob(t.slice(t.indexOf(",")+1)),i=new Uint8Array(e.length);for(let n=0;n<e.length;n++)i[n]=e.charCodeAt(n);return i.buffer}async function Hd(){let s=new Zo,t=async r=>{let o=await s.loadAsync(Dc(r+".jpg"));return o.colorSpace=Ln,o.anisotropy=4,o.wrapS=o.wrapT=kr,o},[e,i,n]=await Promise.all([t("strata"),t("grit"),t("cirrus")]);return n.wrapT=_n,{strata:e,grit:i,cirrus:n}}var ua=24,fa=18,Tn=Number.POSITIVE_INFINITY,ha=R(),Nc=R(),xs=R(),eu=R(),z2=R(),fr=new Hn,Qr=R(),iu=new vt,dr={normal:R(),depth:0,label:""};function V2(s,t){let e=Math.ceil(t.length/(3*ua)),i=Math.ceil(e/fa),n=new Float32Array(6*e),r=new Float32Array(6*i);for(let o=0;o<i;o++){let l=Tn,a=Tn,c=Tn,h=-Tn,u=-Tn,f=-Tn,d=Math.min((o+1)*fa,e);for(let x=o*fa;x<d;x++){let m=Tn,g=Tn,y=Tn,b=-Tn,_=-Tn,w=-Tn,A=Math.min((x+1)*3*ua,t.length);for(let M=x*3*ua;M<A;M++){let C=t[M]*3,E=s[C],L=s[C+1],F=s[C+2];m=Math.min(m,E),g=Math.min(g,L),y=Math.min(y,F),b=Math.max(b,E),_=Math.max(_,L),w=Math.max(w,F)}let v=x*6;n[v]=m,n[v+1]=g,n[v+2]=y,n[v+3]=b,n[v+4]=_,n[v+5]=w,l=Math.min(l,m),a=Math.min(a,g),c=Math.min(c,y),h=Math.max(h,b),u=Math.max(u,_),f=Math.max(f,w)}let p=o*6;r[p]=l,r[p+1]=a,r[p+2]=c,r[p+3]=h,r[p+4]=u,r[p+5]=f}return{fine:n,coarse:r,index:t,positions:s}}var Wd=new WeakMap;function eo(s){if(s.shell)return s.shell;let t=s.shell=[];return s.scene.traverse(e=>{if(!e.isMesh||!e.userData.stonework)return;let i=e.geometry;if(!i.index||!i.attributes.position)return;let n=Wd.get(i);(!n||n.index!==i.index.array||n.positions!==i.attributes.position.array)&&(n=V2(i.userData.opening||i.attributes.position.array,i.index.array),i.userData.opening&&(n.positions=i.attributes.position.array),Wd.set(i,n)),i.boundingBox||i.computeBoundingBox();let r=e.matrixAutoUpdate&&e.parent===s.scene&&!e.userData.moving;t.push({...n,m:e,rigid:r})}),t}var qd=(s,t,e,i,n,r)=>e+r<s[t]||e-r>s[t+3]||i+r<s[t+1]||i-r>s[t+4]||n+r<s[t+2]||n-r>s[t+5];function to(s,t,e,i,n=!0){let r=eo(s);dr.depth=0;let l=i*i;for(let a of r){let{m:c,index:h,positions:u,fine:f,coarse:d,rigid:p}=a;if(!c.visible&&!c.userData.range)continue;let x=c.userData.interval;if(x&&(t.x<x.x-i||t.x>=x.y+i))continue;let m=i;if(ha.copy(t),!p){c.updateWorldMatrix(!0,!1),iu.copy(c.matrixWorld).invert(),ha.applyMatrix4(iu),m=0;for(let _=0;_<8;_++)Nc.set(_&1?i:-i,_&2?i:-i,_&4?i:-i).add(t).applyMatrix4(iu).sub(ha),m=Math.max(m,Math.abs(Nc.x),Math.abs(Nc.y),Math.abs(Nc.z))}if(c.geometry.boundingBox.distanceToPoint(ha)>m*1.734)continue;let{x:g,y,z:b}=ha;for(let _=0;_<d.length;_+=6){if(qd(d,_,g,y,b,m))continue;let w=Math.min((_+6)*fa,f.length);for(let A=_*fa;A<w;A+=6){if(qd(f,A,g,y,b,m))continue;let v=Math.min((A+6)*ua/2,h.length);for(let M=A*ua/2;M<v;M+=3){if(fr.a.fromArray(u,h[M]*3),fr.b.fromArray(u,h[M+1]*3),fr.c.fromArray(u,h[M+2]*3),p||(fr.a.applyMatrix4(c.matrixWorld),fr.b.applyMatrix4(c.matrixWorld),fr.c.applyMatrix4(c.matrixWorld)),fr.closestPointToPoint(t,Qr),c.half&&c.half.side(Qr)<-12e-6||x&&(Qr.x<x.x||Qr.x>=x.y))continue;xs.subVectors(t,Qr);let C=xs.lengthSq();if(!(C<l)||(eu.subVectors(e,Qr),C<1e-16&&xs.copy(eu),xs.lengthSq()<1e-16))continue;xs.normalize(),xs.dot(eu)<0&&xs.negate();let E=z2.subVectors(e,t).dot(xs),L=i-Math.sqrt(C);if(n&&E<=1e-7)continue;let F=n?Math.min(L,E):L;F<=dr.depth+1e-7||(dr.normal.copy(xs),dr.depth=F,dr.label=c.name,n||(l=C))}}}}return dr.depth>1e-6?dr:null}var G2=R(),H2=R();function Uc(s,t,e,i,n=null,r=null){let o=0;for(let l=0;l<3;l++){let a=to(s,t,e,i,!n);if(!a)break;if(t.addScaledVector(a.normal,a.depth),n){let c=n.dot(a.normal);c<0&&(o=Math.max(o,-c),n.addScaledVector(a.normal,-c*(c<-.49?1.38:1)))}}if(r){let l=to(s,G2.copy(t).sub(r),H2.copy(e).sub(r),.115,!0);l&&t.addScaledVector(l.normal,l.depth)}return o}var W2={vernier:{far:[8.1,3.878,-1.899],near:[.319,.738,.743],eye:[.039,.067,.07],look:[.129,1.115,.189],d:0,wide:48,mid:53,macro:42},winch:{far:[-7.327,4.068,-4.584],near:[.677,.471,.763],eye:[.057,.044,.126],look:[-.134,1.145,.237],d:.2,wide:49,mid:51,macro:43},fossil:{far:[6.448,3.32,4.433],near:[.223,.675,.699],eye:[.026,.061,.144],look:[.166,1.139,.04],d:0,wide:48,mid:52,macro:44}};function Xd(s,t){if(s.id!=="C")return null;let e=R(0,0,-1).applyQuaternion(t.q);for(let i of s.studies){let n=R(...i.p).addScaledVector(Gt,1.15).sub(t.p),r=n.length();if(r<1.08||r<2.712&&n.dot(e)>.45*r)return i}return null}function nu(s,t,e){if(s.gates.some(r=>r.hit(t,e,-.044)||r.hit(e,t,-.044)))return!1;let i=Math.max(1,Math.ceil(t.distanceTo(e)/.023)),n=R();for(let r=1;r<=i;r++)if(n.lerpVectors(t,e,r/i),to(s,n,n,.044,!1))return!1;return!0}function q2(s,t,e,i){let n=t.p.clone(),r=R(...e.p).addScaledVector(Gt,1.965),o=n.clone().setY(Math.max(1.962,n.y)),l=[[n,i],[n,r,i],[n,o,i],[n,o,r,i]];for(let a of[1,-1]){let c=n.clone().sub(r).setY(0).normalize(),h=r.clone().addScaledVector(c.applyAxisAngle(Gt,a*.745),.866);l.push([n,h,i],[n,h,r,i])}return l.find(a=>a.every((c,h)=>!h||nu(s,a[h-1],c)))}function Yd(s,t,e){let i=s.pose,n=s.rooms.O,r=i.p.clone(),o=i.q.clone(),l=i.fov,a=i.focus||4,c=r.clone().setY(0);c.lengthSq()<.017&&c.set(0,0,1);let h=R(0,4.92,0),u=c.normalize().multiplyScalar(8.41).setY(4.36);if(!nu(n,r,u))return null;let f=zi(u,h).multiply(dt(Gt,-.83*e)),d=Math.max(1.25,o.angleTo(f)*1.05,Math.sqrt(r.distanceTo(u))*1.25),p=t.plan||0,x=t.scale;s.walking=!1,s.lifted=!0,s.snap=!1,s.vel.setScalar(0);let m=0;return{frame(g,y,b){m+=y*(b?.64:1);let _=wt(0,d,m);return i.p.lerpVectors(r,u,_),i.q.copy(o).slerp(f,_),i.fov=Ct(l,63,_),i.focus=Ct(a,u.distanceTo(h),_),p&&t.plan>0&&(t.plan=p*(1-_),t.scale=Ct(x,1.51,_)),g.record(),m>=d&&(g.inspect=null),i}}}var Fc=class s{static start(t,e){let{pose:i,rooms:n}=t,r=n[i.room],o=W2[e.id],l=R(...e.p),a=l.clone().addScaledVector(Gt,1.079+o.d),c=l.clone().add(R(...o.look)),h=a.clone().add(R(...o.near)),u=c.clone().add(R(...o.eye)),f=q2(r,i,e,h);if(!f||!nu(r,h,u))return null;let d=new s;Object.assign(d,{study:e,mid:a,reach:h,eye:u,macro:c,v:o,path:f,at:0,dir:1,base:i.q.clone(),lens:i.fov,floor:t.walking,lifted:t.lifted,y:t.y,focus:i.focus,begin:0});for(let p=1;p<f.length;p++){let x=f[p-1],m=f[p];d.begin+=.226+x.distanceTo(m)*.703}return d.arrive=Math.max(d.begin,1.42,d.base.angleTo(zi(h,a))*.91),d.end=d.arrive+.24+1.94,t.walking=!1,t.snap=!1,t.vel.setScalar(0),t.lifted=!0,d}frame(t,e,i){let{pose:n}=t,{path:r,mid:o,macro:l,reach:a,eye:c,v:h}=this;this.at=ot(this.at+this.dir*e*(i?.629:1),0,this.end);let u=this.at/this.arrive;if(this.at<=this.arrive){let f=u*this.begin;for(let p=1;p<r.length;p++){let x=r[p-1],m=r[p],g=.226+x.distanceTo(m)*.703;if(f<g||p===r.length-1){n.p.lerpVectors(x,m,wt(0,g,f));break}f-=g}let d=wt(0,1,u);n.q.copy(this.base).slerp(zi(a,o),d),n.fov=Ct(this.lens,h.mid,d),n.focus=Ct(this.focus||4,a.distanceTo(o),d)}else{let f=wt(this.arrive+.24,this.end,this.at),d=(1-Math.pow(.09,f))/.91,p=o.clone().lerp(l,d);n.p.lerpVectors(a,c,d),n.q.copy(zi(n.p,p)),n.fov=Ct(h.mid,h.macro,f),n.focus=n.p.distanceTo(p)}return t.record(),this.at===0&&this.dir<0&&(t.inspect=null,t.walking=this.floor,t.lifted=this.lifted,t.y=this.y,n.focus=this.focus),n}};var io=class{constructor(t,e,i,n,r,o=0){this.room=t,this.id=e,this.width=n,this.height=r,this.base=ki(i),this.q=typeof o=="number"?dt(Gt,o):o.clone(),this.m=Lc(this.base,this.q),this.inv=this.m.clone().invert(),this.n=Ce.clone().applyQuaternion(this.q),this.up=Gt.clone().applyQuaternion(this.q),this.center=this.base.clone().addScaledVector(this.up,r*.5),this.plane=new sn().setFromNormalAndCoplanarPoint(this.n,this.base),this.flip=e==="oculus"?1:0,this.open=!0,this.enabled=!0,this.corners=[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([l,a])=>R(l*n,a*r,0).applyMatrix4(this.m)),t.gates.push(this)}side(t){return this.plane.distanceToPoint(t)}contains(t,e=0){let i=t.clone().applyMatrix4(this.inv);return Math.abs(i.x)<=this.width*.5-e&&i.y>=e&&i.y<=this.height-e}point(t){return ki(t).applyMatrix4(this.map)}direction(t){return ki(t).applyQuaternion(this.rot)}orientation(t){return this.rot.clone().multiply(t)}hit(t,e,i=0){if(!this.enabled||!this.open||this.passable===!1)return null;let n=this.side(t),r=this.side(e);if(n<-1e-6||r>0||n-r<1e-9)return null;let o=ot(n/(n-r)),l=t.clone().lerp(e,o);return this.contains(l,i)?{gate:this,t:o,p:l}:null}};function ln(s,t){for(let[e,i]of[[s,t],[t,s]])e.out=i,e.map=i.m.clone().multiply(new vt().makeRotationY(j)).multiply(e.inv),e.rot=new Oe().setFromRotationMatrix(e.map)}var qi=2.04,zs=4*qi,pi=-18,Oc=s=>new vt().makeRotationY(-rt*s).setPosition(0,s*qi,pi),su=(s,t,e,i)=>R(t,e,i).applyMatrix4(Oc(s)),LS=R(11,2.2,-18);function Zd(s){let{C:t,N:e,O:i,F:n,R1:r,R2:o,R3:l}=s,a=(h,...u)=>new io(h,...u);ln(a(t,"threshold",zd,4.24,5.46),a(t,"balcony",Vd,4.24,5.46,j));let c=a(t,"oculus",R(ye.x,Qi,ye.z-2.44),4.88,4.88,dt(Ft,rt));return ln(c,c),ln(a(t,"cabinet",gs,1.94,2.68,-rt),a(e,"keyhole",[0,0,37.54],1.94,2.68,j-.746)),ln(a(t,"register",[6.37,0,.25],2.54,3.5,j),a(r,"one-in",[0,0,2.75],2.54,3.5,j)),ln(a(r,"one-out",[0,0,-2.75],2.54,3.5),a(o,"two-in",[0,0,2.75],2.54,3.5,j)),ln(a(o,"two-out",[0,0,-2.75],2.54,3.5),a(l,"three-in",[0,0,2.75],2.54,3.5,j)),ln(a(l,"three-out",[0,0,-2.75],2.54,3.5),a(t,"return",[6.37,0,5.6],2.54,3.5)),ln(a(e,"crown",[-2.6,zs,pi+3.6],2.25,3.25,rt),a(e,"foot",[-2.6,0,pi+3.6],2.25,3.25,-rt)),ln(a(e,"hinge",[11,2.2,pi-2.2],4.4,4.4,dt(Gt,-rt).multiply(dt(Ce,-rt))),a(i,"plinth",[0,0,11],4.4,4.4,j)),ln(a(i,"iris",[0,0,-9],5.7,6.5),a(n,"unfold",[0,0,13],5.7,6.5,j)),ln(a(n,"latch",[-8.94,0,-12],4,5.46),a(t,"home",[-5.6,0,10.85],4,5.46,j)),Object.fromEntries(Object.values(s).flatMap(h=>h.gates.map(u=>[u.id,u])))}function da(s,t,e,i=0){let n=null;for(let r of s.gates){let o=r.hit(t,e,i);o&&(!n||o.t<n.t)&&(n=o)}return n}function Jd(s,t,e=1,i=1){let n=s.corners.map(u=>new fe(u.x,u.y,u.z,1).applyMatrix4(t));for(let[u,f]of[["w",0],["x",1],["x",-1],["y",1],["y",-1]]){let d=x=>f?x.w+f*x[u]:x.w-1e-6,p=[];for(let x=0;x<n.length;x++){let m=n[x],g=n[(x+1)%n.length],y=d(m),b=d(g);y>=0&&p.push(m),y>=0!=b>=0&&p.push(m.clone().lerp(g,y/(y-b)))}if(!p.length)return null;n=p}let r=n.map(u=>u.x/u.w),o=n.map(u=>u.y/u.w),l=Math.max(-1,Math.min(...r)-2/e),a=Math.min(1,Math.max(...r)+2/e),c=Math.max(-1,Math.min(...o)-2/i),h=Math.min(1,Math.max(...o)+2/i);return{x0:l,x1:a,y0:c,y1:h,sx:(a-l)/2,sy:(h-c)/2,cx:(l+a)/2,cy:(c+h)/2}}function Bc(s,t,e){let i=new li;i.position.copy(t.point(s.position)),i.quaternion.copy(t.orientation(s.quaternion)),i.near=s.near,i.far=s.far,i.fov=s.fov,i.aspect=s.aspect;let n=new vt().set(1/e.sx,0,0,-e.cx/e.sx,0,1/e.sy,0,-e.cy/e.sy,0,0,1,0,0,0,0,1);return i.projectionMatrix.multiplyMatrices(n,s.projectionMatrix),i.projectionMatrixInverse.copy(i.projectionMatrix).invert(),i.updateMatrixWorld(),i}var kc=`
attribute vec4 aStyle;
varying vec4 vStyle;
varying vec3 vP, vN,vAnchor,vAxis;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 vP=p.xyz/p.w;
 vec3 dw=vec3(m[0].w,m[1].w,m[2].w);
 mat3 J=mat3(m)-outerProduct(vP,dw);
 vN=transpose(inverse(J))*normal;
 vAnchor=position;vAxis=normal;vStyle=aStyle;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`,pa=`
uniform vec4 uCut,uCut2;
uniform vec3 uSun,uBall;
uniform mat3 uBallInv;
uniform float uTime,uWorld,uQuality,uReach,uExposure,uDust,uDoor;
#ifdef WING
uniform vec4 uWing;
uniform mat4 uToCase;
#endif
uniform sampler2D uStrata,uGrit,uMirror;
uniform samplerCube uEnv,uLens;
uniform mat4 uMirrorVP,uShadowVP;
uniform highp sampler2DShadow uSunDepth;
uniform float uTexel,uHasShadow,uHasEnv,uHasMirror;
uniform vec4 uDrop[4];
uniform float uTrace;
uniform vec3 uSource;
const float PI=3.14159265;
const vec3 sunColor=vec3(1.,.806,.56);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
vec2 hash2(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);
}
vec3 display(vec3 col){
 col=max(col*uExposure,0.);
 // Soft roll-off on the alabaster, without clamping metal highlights.
 col=col*(1.885*col+.125)/(col*(1.87*col+.55)+.149);
 return pow(clamp(col,0.,1.),vec3(.465));
}
vec3 daylight(vec3 ray){
 float sky=smoothstep(-.21,.42,ray.y);
 vec3 base=mix(vec3(.54,.424,.298),vec3(.39,.63,.86),sky);
 float s=max(0.,dot(uSun,ray));
 return base*(.56+1.45*pow(max(0.,1.-abs(ray.y)),4.))+sunColor*(1.74*pow(s,8.)+22.*pow(s,320.));
}
float sunShadow(vec3 p,vec3 n){
 if(uHasShadow<.5)return 1.;
 vec4 q=uShadowVP*vec4(p+n*max(.006,min(.018,uTexel*26.)),1.);
 vec3 s=q.xyz/q.w*.5+.5;
 if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 s.z-=.000068+uTexel*.18*(1.-sat(dot(n,uSun)));
 float sum=0.;
 vec2 d=vec2(.802,.597);
 float rad=uTexel*(uQuality>1.5?2.9:1.94);
 for(int i=0;i<8;i++){
  sum+=texture(uSunDepth,vec3(s.xy+d*rad*sqrt((float(i)+.5)/8.),s.z));
  d=mat2(-.737,.675,-.675,-.737)*d;
 }
 return sum*.125;
}
vec3 atmosphere(vec3 color,vec3 ray,float dist){
 vec3 air=mix(vec3(.271,.30,.341),vec3(.754,.57,.392),pow(sat(dot(ray,uSun)),4.));
 float f=1.-exp(-dist*uDust);
 return mix(color,air,f);
}
vec3 reflected(vec3 p,vec3 R,float rough){
 vec3 c=daylight(R)*(.12+.12*max(R.y,0.));
 if(uHasEnv>.5){
  vec3 e=textureLod(uEnv,R,rough*5.5).rgb;
  c=e*e*(.19+1.4*e*e*e)+c*.105;
 }
 // A family of bright clerestory panels reflected at grazing angles.
 float slit=1.-smoothstep(.36,.49,abs(fract((R.z+.01*p.z)/(abs(R.x)+.16)*3.)-.5));
 c+=vec3(.94,.851,.657)*.203*slit*smoothstep(.33,.47,R.y)*(1.-smoothstep(.7,.8,R.y));
 return c;
}
bool outside(vec3 p){return dot(uCut,vec4(p,1.))<-.0005||dot(uCut2,vec4(p,1.))<-.0005;}
vec2 ripples(vec2 p){
 vec2 g=vec2(0.);
 for(int j=0;j<4;j++){
  vec4 w=uDrop[j];
  float age=w.z;
  if(age<0.||age>8.)continue;
  vec2 off=p-w.xy;
  float r=length(off)+.0001,x=r-age*1.24;
  float a=exp(-age*.38)*smoothstep(0.,.033,age)*(1.-smoothstep(6.,8.,age));
  float train=exp(-sq((x+.112)/(.15+age*.084)))*sin(x*32.-age*3.8)
   +.51*exp(-sq((x+.43)/(.18+age*.092)))*sin(x*43.+.7);
  g+=off/r*(w.w*a*.082*train/(.82+r*.62));
 }
 return g;
}
`,zc=`
varying vec3 vP,vN,vAnchor,vAxis;
varying vec4 vStyle;
`+pa+`
uniform float uLod;
uniform float uLamp;
uniform vec3 uRake,uTarget;
uniform mat4 uRakingVP;
uniform highp sampler2DShadow uRakingDepth;
uniform highp sampler2DShadow uGnomon;
uniform mat4 uGnomonVP;
uniform highp sampler3D uField;
uniform vec3 uMapMin,uMapSize,uCell;
uniform float uBaked;
vec3 radiance(vec3 p,vec3 n){
 vec3 cell=uMapSize*uCell;
 vec3 coords=clamp((p+n*cell*.592-uMapMin)/uMapSize,0.,1.)*(1.-uCell)+.5*uCell;
 vec3 pos=texture(uField,vec3(coords.xy,coords.z*.5)).rgb;
 vec3 neg=texture(uField,vec3(coords.xy,coords.z*.5+.5)).rgb;
 vec3 weight=n*n;vec3 l=mix(neg,pos,step(vec3(0.),n));
 float energy=dot(weight,l*l)*1.497;
 float sky=dot(vec3(.17,.67,.16),pos*pos);
 vec3 hue=mix(vec3(1.06,.82,.624),vec3(.81,.952,1.09),smoothstep(.06,.56,sky));
 return hue*(.018+energy*.815);
}
vec3 relief(vec3 n,vec3 P,float height){
 vec3 dpdx=dFdx(P),dpdy=dFdy(P);
 vec3 a=cross(dpdy,n),b=cross(n,dpdx);
 float d=dot(dpdx,a);
 vec3 perturb=sign(d)*(dFdx(height)*a+dFdy(height)*b)/max(abs(d),1.e-11);
 return normalize(n-clamp(perturb,-.29,.29));
}
vec3 ambient(vec3 p,vec3 n){
 float top=.5+.5*n.y;
 float height=.58+.42*smoothstep(0.,7.5,p.y);
 vec3 cool=vec3(.32,.375,.422),warm=vec3(.38,.282,.19);
 float sky=.2+.52*top;
 float bounce=.52-.2*n.y;
 if(uWorld==0.){
  float inner=1.-smoothstep(4.8,13.6,length(p.xz*vec2(1.,.73)));
  sky*=.56+.67*inner+.18*abs(n.x);
  float glow=exp(-sq(length((p.xz-vec2(.48,-3.87))*vec2(.13,.15))));
  sky+=glow*(.46+.32*top);
  bounce+=.23*inner+.18*max(0.,n.x);
  float west=smoothstep(6.,11.5,p.y)*max(0.,-n.x);
  sky+=.74*west;
 }else if(uWorld==1.){
  sky*=.69+.76*exp(-sq(.13*p.x))+.12*cos(p.z*.61);
  bounce+=.23*(1.-smoothstep(0.,25.,p.z));
 }else if(uWorld==2.){
  sky*=1.02-.5*smoothstep(3.,10.,length(p.xz));
 }else if(uWorld==3.){sky*=1.03;bounce+=.04;cool=vec3(.14,.22,.275);warm=vec3(.274,.176,.105);}
 else sky*=1.17;
 vec3 base=height*(cool*sky+warm*bounce);
 if(uBaked>.5)return .037*base+radiance(p,n);
 return base*.55;
}
void main(){
 if(outside(vP))discard;
 #ifdef WING
 if(dot(vec4(vP,1.),uWing)<-.000012)discard;
 #endif
 vec3 v=vP-cameraPosition;
 float dist=max(length(v),.0001);
 v/=dist;
 vec3 N=normalize(vN);
 if(dot(N,v)>.001)N=-N;
 // A skin follows its lathe or panel, not the walls behind it.
 vec3 P=vAnchor;
 #ifdef WING
 P.x=abs(P.x)+.324;P.y+=.283;
 #endif
 vec3 an=abs(vAxis),T=an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.);
 vec2 uv=an.y>max(an.x,an.z)?P.xz:vec2(dot(P,T),P.y);
 float k=floor(vStyle.x+.5),seed=vStyle.y;
 float rock=k==1.||k==7.||k==10.||k==12.?1.:0.;
 // +32 is a silversmith's batch. Quietly retire details between
 // sixteen and a few screen samples, separately for every virtual eye.
 if(k>31.5){
  k-=32.;
  float d=dist/uLod;
  if(d>.59){
   float rank=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(smoothstep(.59,1.,d)>rank)discard;
  }
 }
 bool metal=k==21.||k==2.||k==3.||k==6.||k==11.||k==17.||k==18.;
 vec2 u=uv*(rock>.5?.273:.396)+vec2(.38,.61)*seed;
 vec3 stone=texture2D(uStrata,u).rgb;
 if(rock>.5&&an.x>.006&&an.z>.006){
  vec3 m=pow(an,vec3(4.));m/=dot(m,vec3(1.));
  vec2 off=vec2(.38,.61)*seed;
  stone=texture2D(uStrata,P.zy*.273+off).rgb*m.x+texture2D(uStrata,P.xy*.273+off).rgb*m.z+texture2D(uStrata,P.xz*.273+off).rgb*m.y;
 }
 vec3 grain=texture2D(uGrit,uv*2.3+seed*.26).rgb;
 float modulate=stone.b-.5,voids=sat((.73-grain.r)*1.8);
 float close=1.-smoothstep(.5,2.5,dist);
 vec3 micro=texture2D(uGrit,uv*14.+vec2(.31,.29)).rgb;
 float grit=(grain.g-.5)+(micro.b-.5)*close*.48;
 float h=(stone.r*.00135+grit*.00012-voids*.00047);
 vec3 albedo=vec3(.659,.558,.424);
 float r=.665,metallic=0.,spec=.035;
 vec3 emission=vec3(0.);
 if(k==5.)albedo=vec3(.858,.79,.652);
 if(k==0.||k==5.){
  albedo*=.935+(stone.r-.5)*.382+modulate*.17+.094*grit-.4*voids+seed*.101;
  albedo+=vec3(.04,.017,-.02)*(stone.b-.5);
  r+=modulate*.23;
 }else if(rock>.5){
  vec3 base=k==10.?vec3(.131,.143,.143):k==12.?vec3(.017,.134,.14):k==7.?vec3(.016,.019,.02):vec3(.029,.039,.043);
  float veining=stone.g;
  float vein=pow(max(0.,(veining-.225)*1.4),1.57);
  albedo=base*(.81+veining*1.06+modulate*.91+grit*.28)+vec3(.43,.44,.398)*vein*(k==7.?.94:.69);
  h=(grit*.000026+veining*.000173);
  if(k==7.&&dist<3.1){
   vec2 layer=vec2(P.x+.728*P.z,P.y-.53*P.x);
   vec3 fineVein=texture2D(uStrata,layer*1.35+seed*.2).rgb;
   float chill=1.-smoothstep(.683,3.,dist);
   float seam=pow(sat((fineVein.g-.263)*1.72),2.18);
   float glint=smoothstep(.813,.976,grain.b+.226*(micro.b-.42));
   float w=(.1+veining*1.32)*chill;
   albedo+=w*(vec3(.21,.202,.179)*seam+vec3(.266,.201,.08)*glint+vec3(.012,.014,.019)*sat((fineVein.b-.39)*1.57));
   h+=w*(.000038*seam+.000023*glint);
  }
  r=k==10.?.59:k==7.?.247:.297;
  spec=k==10.?.032:.060;
 }else if(metal){
  metallic=1.;r=k==6.?.39:k==2.?.26:.19;
  albedo=k==6.?vec3(.412,.215,.079):k==2.?vec3(.782,.425,.127):vec3(1.,.65,.192);
  float patina=stone.b*grain.r;
  albedo*=.74+.28*patina+.14*grit;
  float line=(vStyle.w>0.&&k!=11.?vStyle.w:length(uv*vec2(.95,1.4)+vec2(seed*.31,.65)))*16104.;
  if(dist<.6){
   float h0=fract(uv.x*67.32+uv.y*24.31);
   float scratch=(1.-smoothstep(.013,.05,min(h0,1.-h0)))*smoothstep(.25,.76,grain.b+stone.b-.39);
   albedo*=1.-scratch*.154*close;
  }
  float turning=sin(line)*(1.-smoothstep(.4,3.,fwidth(line)));
  r+=.13*(.48-patina)+.026*turning+.083*grit;
  h=grit*.000021+stone.r*.000123+turning*.0000018;
  if(k==3.)emission=vec3(.169,.053,.004);
  if(k==11.){
   float tip=exp(-sq((vStyle.w-uTrace)*58.));
   emission=vec3(1.,.509,.099)*(.22+tip*3.81);
  }
 }else if(k==4.){albedo=vec3(.049,.039,.03);r=.83;h=0.;}
 else if(k==8.){albedo=vec3(.62,.49,.22);emission=vec3(3.69,2.53,1.35);h=0.;}
 else if(k==9.){
  albedo=vec3(.032,.186,.204);r=.147;spec=.24;h=0.;
  float mu=sat(dot(-v,N));
  vec3 through=reflected(vP,refract(v,N,.662),.073);
  emission=(.183+through*.936)*vec3(.067,.521,.548)*(.54+mu);
 }
 if(k==16.){
  // Fractured calcite has rough grains under the honed pale rind.
  float q=micro.b+.46*grit-.54;
  albedo=mix(vec3(.551,.438,.298),vec3(.94,.881,.784),sat(.74+q*1.72+modulate*.88));
  albedo*=1.-.49*voids-.093*sat((.51-grain.g)*8.);
  h=stone.r*.00096+grit*.00039-voids*.00081;
  r=.662+.252*grit;
 }
 if(k==17.){
  // Gold leaf set over a dark bole.  The pinholes thin out on a
  // burnished crest and gather in the recesses at either cut edge.
  float side=abs(vStyle.w),lip=smoothstep(.63,.955,side);
  vec2 au=vec2(P.x-.74*P.z,P.y+.184*P.x);
  vec3 foil=texture2D(uStrata,au*13.385+vec2(.44,.119)).rgb;
  float dents=texture2D(uGrit,au*.86+seed).r;
  float flake=smoothstep(.32,.67,foil.b+.26*grit);
  float pinhole=sat((.633-dents)*2.49)*(.312+.539*lip+.157*flake);
  albedo=mix(vec3(.785,.334,.076),vec3(.994,.751,.29),sat(.38+grit*1.15+.484*flake));
  albedo=mix(albedo,vec3(.14,.056,.013),pinhole);
  float inner=smoothstep(.02,.29,1.-side);
  float highlight=pow(sat((foil.g-.194)*1.5),2.);
  emission=vec3(.156,.052,.007)*(.494+.847*grit+.241*flake+.27*inner)*(1.-pinhole);
  emission+=vec3(.22,.145,.056)*highlight;
  r=.205+.12*grit+.05*lip+.13*pinhole;
  h=foil.b*.000123+grit*.000091-pinhole*.000173+highlight*.000067;
 }
 if(k==14.){
  float rim=smoothstep(.19,.95,vStyle.w+.14*grit);
  albedo=mix(vec3(.133,.074,.044),vec3(.566,.414,.263),rim);
  float fleck=pow(sat((grain.b-.413)*1.71),3.);
  albedo*=.844+grit*.57+fleck*.77+grain.g*.241;
  albedo+=vec3(.24,.204,.171)*pow(sat((stone.b-.398)*2.4),2.);
  h=grit*.000211+stone.r*.00134-voids*.00027;
  r=.434+grit*.193;
 }
 if(k==18.){
  // Lathe feed and burnishing. Suppress the high frequencies before
  // they alias; the wide, slightly irregular bands survive at arm's length.
  float phase=vStyle.w*11984.+.74*stone.b+.117*sin(vAnchor.y*637.);
  float y=vAnchor.y;
  float visibility=1.-smoothstep(.81,3.95,fwidth(phase));
  float ridges=visibility*sin(phase);
  float feed=sin(phase*.26)*(1.-smoothstep(.81,3.3,fwidth(phase*.26)));
  vec2 uv2=vec2(atan(vAnchor.x,vAnchor.z)*.065,y);
  vec3 swarf=texture2D(uGrit,uv2*vec2(1.19,9.38)).rgb;
  float pin=pow(sat((.685-swarf.r)*2.54),1.47);
  float temper=texture2D(uStrata,uv2*vec2(2.19,1.61)).r;
  float wear=1.-smoothstep(.0005,.0112,min(abs(y-.039),min(abs(y+.025),abs(y+.068))));
  albedo=vec3(.805,.493,.182)*(.792+.157*temper+.16*grit+.04*feed+.041*ridges);
  albedo=mix(albedo,vec3(.061,.129,.104),sat(pin*.55+wear*(.28+grit*.267)));
  h=stone.r*.000086+grit*.000029+feed*.0000139+ridges*.0000062;
  r=.242+grit*.091+.041*feed+.032*ridges+.18*wear+.074*pin;
 }
 if(k==19.){
  vec3 R=reflect(v,N),tr=refract(v,N,.668);
  vec3 env=reflected(vP,R,.02);
  float depth=pow(sat(-dot(v,N)),1.67);
  float flow=texture2D(uStrata,vAnchor.xy*14.76+tr.xy*.204).g;
  float glint=pow(sat(dot(R,normalize(vec3(-.47,.751,.574)))),164.);
  float fleck=smoothstep(.714,.833,micro.g+.37*grit);
  vec3 body=mix(vec3(.002,.021,.035),vec3(.019,.249,.299),depth*(.555+flow));
  body+=vec3(.72,.355,.071)*fleck*.46;
  vec3 col=body+.41*env+vec3(4.14,3.79,3.08)*glint;
  gl_FragColor=vec4(display(col),1.);return;
 }
 if(k==15.){
  // Refract into the same two nested cuts used by the mesh in mark().
  // Trace in die coordinates: there is no screen texture here that can
  // fall off the edge of the screen or feed back through a reflection.
  vec3 R=reflect(v,N),tr=refract(v,N,.75019);
  vec3 reflectedRoom=reflected(vP,R,.023);
  vec2 drift=mat2(.82364,.56712,-.56712,.82364)*tr.xz/max(.085,-tr.y);
  vec2 p=vStyle.yw;float h=vStyle.z;
  vec2 hit=p+drift*h;
  float y=0.;
  for(int i=0;i<6;i++){
   float a=dot(abs(hit),vec2(1.));
   y=min(0.,max(-1.76,max((a-19.6)*.598,(14.1-a)*.658)));
   if(a<14.1)y=-.424+.39*smoothstep(10.8,11.9,a)-.7*exp(-sq((a-11.51)*2.6));
   hit=mix(hit,p+drift*(h-y),.49);
  }
  float diamond=dot(abs(hit),vec2(1.));
  float black=1.-smoothstep(10.55,10.82,diamond);
  float groove=smoothstep(13.94,14.46,diamond)*(1.-smoothstep(18.51,19.47,diamond));
  float glint=exp(-sq((diamond-11.07)*2.13))+exp(-sq((diamond-19.2)*2.52));
  vec3 warm=mix(vec3(.286,.134,.039),vec3(.008,.009,.009),black);
  warm*=1.-.751*groove;warm+=vec3(.665,.358,.061)*glint;
  float outOfCone=smoothstep(-.454,-.112,tr.y);
  vec3 light=mix(warm,vec3(.017,.04,.054),outOfCone);
  float rim=1.-sat(-dot(v,N)),F=.023+.976*pow(rim,4.67);
  float bottom=1.-smoothstep(.02,1.68,h);
  vec3 col=mix(light*vec3(.72,.884,.952),reflectedRoom*2.2,.108+.846*F);
  col+=vec3(.098,.164,.191)*pow(rim,1.72)+vec3(.014,.049,.068)*bottom;
  col+=vec3(.92,.97,1.)*pow(sat(dot(R,normalize(vec3(-.42,.846,.213)))),163.)*4.7;
  col+=vec3(1.,.967,.897)*pow(sat(dot(R,normalize(vec3(.49,.53,.75)))),327.)*1.32;
  col+=vec3(.78,.882,.968)*(.52*pow(1.-abs(R.y-.117)*.778,41.));
  gl_FragColor=vec4(display(col),1.);return;
 }
 if(k==21.){
  // Concentric cutter marks are in the screw's frame, not the room's.
  float line=length(vStyle.yw)*41178.+.34*micro.g;
  float ring=sin(line)*(1.-smoothstep(.5,3.,fwidth(line)));
  float wear=smoothstep(.21,.773,micro.r-.44*grit);
  metallic=1.;albedo=vec3(.861,.484,.164)*(.719+.156*wear+.056*ring+.143*grit);
  h=ring*.00000287+grit*.0000187;
  r=.316+.104*grit+.044*ring;
 }
 if(k==22.){
  // Honey-coloured inclusions are separate geometry. These are the
  // smoky, split crystals between them, with internal cleavage bands.
  float band=dot(P,vec3(2761.,3538.,1361.))+.152*grain.b;
  float layers=sin(band)*(1.-smoothstep(.57,3.,fwidth(band)));
  float sh=pow(sat(.63+seed*.36),4.);
  vec3 reflectance=reflected(vP,reflect(v,N),.115);
  albedo=mix(vec3(.062,.118,.136),vec3(.419,.456,.41),sh)*(.96+.258*layers+.23*grit);
  emission=vec3(.027,.052,.071)*(.32+.631*sh)+reflectance*vec3(.2,.283,.35);
  h=grit*.0000034+layers*.000016;
  r=.183+.086*seed;spec=.158;
 }
 if(k==23.){
  // Growth bands and conchoidal drift inside the broken shell.
  float a=vStyle.y,x=vStyle.w;
  vec2 polar=vec2(cos(a),sin(a))*x;
  vec3 strata=texture2D(uStrata,.143*polar+vec2(.31,.46)).rgb;
  vec3 mineral=texture2D(uGrit,.49*polar).rgb;
  float rad=x+.039*(strata.b-.461)+.0026*sin(a*15.)+.0033*(mineral.g-.5);
  float rind=smoothstep(.82,.946,rad);
  float seam=exp(-sq((rad-.825)*87.))+.71*exp(-sq((rad-.762)*216.))
             +.45*exp(-sq((rad-.783)*144.))+.53*exp(-sq((rad-.957)*330.));
  float lines=sin(rad*169.+1.78*strata.b)*.31+.69*cos(rad*67.+1.2*sin(29.*rad));
  vec3 warm=mix(vec3(.038,.022,.019),vec3(.584,.415,.243),smoothstep(.48,.68,rad));
  vec3 interior=mix(warm,vec3(.103,.051,.029),rind);
  albedo=interior*(.74+.31*strata.b+.152*lines+.241*grit)+vec3(.497,.491,.387)*seam;
  albedo+=vec3(.078,.113,.113)*smoothstep(.58,.832,rad)*(.5+.5*sin(82.*rad+seed));
  h=.00027*strata.b+.000031*lines+.000083*seam+.000122*grit;
  r=.343+.083*grit;spec=.042;
 }
 if(k==20.){
  // Trace both dielectric interfaces. In air a ray through a spherical
  // drop meets the far surface at n - 2 dot(n,t) t in radius units.
  vec3 I=v,R=reflect(v,N),T=refract(I,N,.75019);
  vec3 n2=normalize(N-2.*dot(N,T)*T);
  vec3 ray=refract(T,-n2,1.333);
  float incidence=sat(dot(-I,N)),edge=1.-incidence;
  float F=.021+.95*pow(edge,4.61);
  float source=1.-smoothstep(.72,5.15,abs(vP.y));
  vec3 C=textureLod(uEnv,ray,.29).rgb;
  vec3 specular=textureLod(uEnv,R,.3).rgb;
  if(uWorld==0.&&source>0.){
   vec3 l=textureLod(uLens,ray,.22).rgb;
   vec3 shift=.0042*edge*N;
   l.r=textureLod(uLens,ray+shift,.24).r;
   l.b=textureLod(uLens,ray-shift,.24).b;
   C=mix(C,l,source);
   specular=mix(specular,textureLod(uLens,R,.34).rgb,source);
  }
  float inner=pow(sat(dot(n2,normalize(uSun+vec3(.53,-.146,.035)))),18.);
  float line=pow(1.-abs(dot(R,normalize(vec3(-.509,.195,.732)))),84.);
  vec3 Tbody=C*C*vec3(.69,.91,.945)+vec3(.004,.019,.022);
  vec3 c=mix(Tbody,specular*specular*1.59+vec3(.049,.074,.086),sat(.045+1.53*F));
  c+=vec3(.058,.104,.123)*pow(edge,2.31);
  c+=vec3(.835,.929,.965)*(.427*line+.131*inner);
  c+=vec3(2.5,2.2,1.69)*pow(sat(dot(R,normalize(vec3(-.47,.818,.49)))),70.);
  c+=sunColor*(pow(sat(dot(uSun,R)),205.)*11.+pow(sat(dot(ray,uSun)),97.)*.885);
  gl_FragColor=vec4(display(c),1.);return;
 }
 if(k==13.&&uWorld==3.){
  vec2 anchor=vAnchor.xz+vec2(12.32,0.);
  vec2 x=anchor-vec2(.48,-3.87);float d=length(x);
  float t=uTime-501.7,ring=exp(-sq((d-t*1.22+.125)/.415))*sin((d-1.32*t)*24.);
  vec2 wave=.051*ring*x/(.01+d)+(texture2D(uStrata,anchor*.224).rg-.5)*.022;
  vec3 n=normalize(N+vec3(wave.x,0.,wave.y));
  vec3 R=reflect(v,n);
  vec3 c=reflected(vP,R,.041);
  float f=pow(1.-sat(dot(-v,n)),3.);
  vec3 p=vec3(.013,.142,.17)+.071*vec3(.13,.42,.571)*sat(N.y);
  p+=vec3(.024,.085,.09)*abs(ring);
  gl_FragColor=vec4(display(mix(p,c,.37+.58*f)),1.);return;
 }
 if(k==13.){
  vec3 R=reflect(v,N);
  float f=pow(1.-sat(dot(-v,N)),3.);
  vec3 env=reflected(vP,R,.03),refr=reflected(vP,-normalize(refract(v,N,.741)),.065);
  vec3 caustic=vec3(1.,.96,.84)*pow(max(0.,dot(-N,normalize(uSun-v))),10.)*1.6;
  vec3 c=mix(refr*.72+vec3(.04,.1,.118),env*2.2,f*.86+.14)+caustic;
  c+=sunColor*(pow(sat(dot(uSun,R)),178.)*6.+pow(sat(dot(uSun,R)),8.)*.48);
  gl_FragColor=vec4(display(c),1.);return;
 }
 vec3 n=relief(N,vP,h*(1.-smoothstep(6.,28.,dist)));
 #ifdef WING
 // A single local light field for these split solids. The soft blue
 // clerestory changes continuously to a warm transom as the doors turn.
 vec3 cp=(uToCase*vec4(vP,1.)).xyz;
 vec3 I=mat3(uToCase)*v,cn=normalize(mat3(uToCase)*n);
 vec3 r0=reflect(I,cn);
 float face=sat(dot(cn,-I));
 float brass=metal?.92:.012;
 float upper=smoothstep(.016,.68,r0.y+.083);
 float skylight=(1.-smoothstep(.155,.42,abs(r0.y-.347)))*(.34+.66*smoothstep(.14,.35,abs(fract(r0.x*4.34)-.55)));
 float inside=1.-smoothstep(-.81,.218,cp.z);
 float glint=pow(sat(dot(r0,normalize(vec3(-.86,.683,-.11)))),94.);
 float soft=pow(sat(dot(r0,normalize(vec3(.71,.469,.32)))),22.);
 vec3 illum=mix(vec3(.227,.228,.228),vec3(.512,.464,.387),inside);
 vec3 env=mix(vec3(.025,.024,.023),vec3(.154,.196,.257),upper);
 env+=vec3(.971,.884,.721)*(.54*skylight+5.*glint+1.8*soft);
 env+=vec3(.645,.412,.233)*(.167+.6*inside)*(1.-smoothstep(.03,.071,abs(r0.y+.213)));
 vec3 fr=mix(vec3(.061),albedo,brass);
 fr+=(1.-fr)*pow(1.-face,5.);
 vec3 raw=albedo*illum*(metal?.741:1.09)+fr*env*(.789+.279*inside);
 float contact=(.69+.31*smoothstep(0.,.183,.921-abs(cp.x)))*(.72+.28*smoothstep(0.,.225,min(cp.y,2.68-cp.y)));
 gl_FragColor=vec4(display(raw*contact),1.);return;
 #endif
 vec3 R=reflect(v,n);
 float mu=sat(dot(n,-v)),ns=sat(dot(n,uSun));
 float occ=vStyle.z;
 float shade=ns>.0?sunShadow(vP,N):0.;
 vec3 indirect=ambient(vP,n);
 // Fine contact and bounce immediately above the water line.
 if(uWorld==0.){
  float nearPool=(1.-smoothstep(3.39,4.46,abs(vP.x)))*(1.-smoothstep(5.02,6.09,abs(vP.z)));
  float x=dot(vP,vec3(1.1,.39,-.57)),z=dot(vP,vec3(.45,.59,1.11));
  float wave=sin(x*9.+sin(z*8.+uTime*.6073745797)+uTime*.4921828491)+sin(z*7.5+sin(x*11.-uTime*.3665191429));
  indirect+=vec3(.079,.139,.146)*nearPool*(1.-smoothstep(.51,2.6,vP.y))*(1.-abs(n.y))*(.38+1.08*pow(1.-abs(wave)*.5,6.));
 }
 if(uWorld==1.){
  // The brass slit behind the cabinet projects a long rhomboid onto the nave.
  float z=36.96-vP.z;
  float line=(1.-smoothstep(.014,.047+z*.00086,abs(vP.x-(.032+.085*smoothstep(241.,271.,uTime))*z+.66)-.012*z))*smoothstep(.2,1.,z)*(1.-smoothstep(69.,87.,z));
  indirect+=sunColor*(line*2.46*sat(n.y)*uDoor);
 }
 if(uWorld==3.){
  float falloff=length(vP-uSource);
  indirect+=vec3(1.,.546,.21)*.138/(.072+falloff*falloff*3.7)*smoothstep(.001,.04,uTrace)*(1.-smoothstep(.96,.999,uTrace));
 }
 vec3 color=albedo*indirect*(metal?.44:1.);
 if(metal||rock>.5||r<.38){
  vec3 env=reflected(vP,R,r);
  if(uHasMirror>.5&&abs(vP.y)<.018&&n.y>.979){
   vec4 q=uMirrorVP*vec4(vP,1.);
   vec2 s=q.xy/q.w*.5+.5;
   vec3 m=textureLod(uMirror,s+n.xz*.055,2.3+r*3.).rgb;
   env=m*m*(.38+.93*m*m);
  }
  vec3 f=mix(vec3(spec),albedo,metallic);
  f+= (1.-f)*pow(1.-mu,5.);
  color+=env*f*(1.-r*.54)*(metal?1.14:.65);
 }
 if(k==17.){
  // Long bright clerestory and its pale floor return in the convex metal.
  float band=1.-smoothstep(.048,.168,abs(R.y+.19-.171*R.x));
  float lights=smoothstep(.046,.18,abs(fract(R.x*2.6+.08*R.z)-.5));
  float rim=1.-smoothstep(.015,.049,abs(R.y-.257));
  color+=albedo*(.608*lights*band+.245*band+.63*rim)*(.68+.55*grit);
 }
 vec3 hn=normalize(uSun-v);
 float ndh=sat(dot(hn,n)),alpha=max(.023,r*r);
 float lobe=sq(alpha)/(3.14159*sq(1.+(sq(alpha)-1.)*ndh*ndh));
 vec3 f0=mix(vec3(spec),albedo,metallic);
 float geometry=1./(4.*max(.073,mix(mu,1.,alpha*.5))*max(.076,mix(ns,1.,alpha*.5)));
 vec3 direct=albedo*(1.-metallic)*ns+f0*min(13.,lobe*geometry*ns);
 color+=direct*sunColor*shade*2.33;
 if(uLamp>.5){
  float d=length(vP-uTarget);
  if(d<1.14){
   vec3 L=uRake;
   vec3 q=(uRakingVP*vec4(vP+N*.0013,1.)).xyz*.5+.5;
   float vis=0.;
   for(int j=-1;j<=1;++j)for(int i=-1;i<=1;++i)vis+=texture(uRakingDepth,q+vec3(float(i)*.00045,float(j)*.00045,-.00032));
   float incidence=sat(dot(n,L)),m=sat(dot(normalize(L-v),n));
   float lobe=sq(alpha)/(PI*sq(1.+(sq(alpha)-1.)*m*m));
   vec3 glint=f0*min(7.,lobe/(4.*max(mu,.07)*max(incidence,.06)));
   float light=2.84*(1.-smoothstep(.41,1.14,d));
   color+=vec3(1.,.902,.734)*(light*vis/9.)*incidence*(glint+albedo*mix(1.,.25,metallic));
  }
 }
 float bd=length(vP-uBall);
 occ*=1.-.62*(1.-smoothstep(.069,.299,bd));
 if(uWorld==2.&&vP.y<1.04){
  vec3 q=(uGnomonVP*vec4(vP,1.)).xyz*.5+.5;
  if(all(lessThan(abs(q.xy-.5),vec2(.5)))){
   float a=0.;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=texture(uGnomon,q+vec3(float(i),float(j),0.)*.00069);
   float window=1.-smoothstep(5.03,6.18,length(vP.xz));
   color=(color+albedo*window*.69)*(.092+.908*a/9.);
  }
 }
 color*=occ;
 color+=emission;
 gl_FragColor=vec4(display(atmosphere(color,v,dist)),1.);
}
`,Vc=`
uniform vec4 uDrop[4];
varying vec3 vP,vN;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 float delta=0.;
 for(int i=0;i<4;i++){
  vec4 w=uDrop[i];float age=w.z;
  if(age<0.||age>8.)continue;
  float r=length(p.xz-w.xy)+.0001,x=r-1.24*age;
  float a=exp(-age*.38)*smoothstep(0.,.033,age)*(1.-smoothstep(6.,8.,age));
  float m=(x+.112)/(.15+age*.084),n=(x+.43)/(.18+age*.092);
  delta+=w.w*a*.082*(exp(-m*m)*cos(x*32.-age*3.8)/32.
    +.51*exp(-n*n)*cos(x*43.+.7)/43.)/(.82+r*.62);
 }
 vec2 edge=vec2(3.352,5.064)-abs(p.xz);
 p.y+=delta+.0027*exp(-max(0.,min(edge.x,edge.y))*92.);
 vP=p;vN=vec3(0.,1.,0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`,ma=`
varying vec3 vP,vN;
`+pa+`
void main(){
 if(outside(vP))discard;
 vec3 v=vP-cameraPosition;float d=length(v);v/=d;
 vec2 p=vP.xz;
 vec3 map=texture2D(uStrata,p*.141+vec2(4.,-7.)*(uTime/600.)).rgb;
 vec2 g=ripples(p);
 vec2 edge=vec2(3.352,5.064)-abs(p);
 vec2 rim=sign(p)*exp(-max(vec2(0.),edge)*141.);
 g+=rim*.21;
 g+=(map.rg-vec2(.54,.24))*.026+
    .00163*vec2(sin(p.x*14.+uTime*1.4032447186+cos(p.y*9.)),cos(p.y*17.+uTime*.5235987756+sin(p.x*16.)));
 vec3 N=normalize(vec3(g.x,1.,g.y));
 vec3 R=reflect(v,N);
 float f=.072+.91*pow(1.-sat(dot(-v,N)),3.4);
 vec3 env=reflected(vP,R,.03);
 vec4 q=uMirrorVP*vec4(vP,1.);
 vec2 uv=q.xy/q.w*.5+.5;
 vec2 off=g*min(.59,.26+1./(d+.01));
 vec3 mirrored=texture2D(uMirror,clamp(uv+off,vec2(.002),vec2(.998))).rgb;
 float shadow=sunShadow(vP,N);
 // Refract through the moving surface, then intersect the same four
 // submerged treads and wall returns as in the model. The near and far
 // lips separate as a visitor lowers the eye.
 vec3 down=refract(v,N,.7502);
 float travel=(-.545-vP.y)/min(-.018,down.y);
 vec2 limits=(sign(down.xz)*vec2(3.362,5.075)-p)/(down.xz+vec2(.000001));
 float toSide=min(limits.x,limits.y);
 bool wall=toSide>0.&&toSide<travel;
 if(wall)travel=toSide;
 vec3 mineral=vec3(.013,.083,.092);
 if(wall)mineral=vec3(.022,.046,.058);
 float cut=0.;
 for(int j=0;j<4;j++){
  float top=-.144-.086*float(j),z=-4.974+float(j)*.175;
  vec3 c=vec3(0.,top-.054,z),r=vec3(1.37,.054,.182);
  vec3 a=(c-r-vP)/(down+vec3(1.e-6)),b=(c+r-vP)/(down+vec3(1.e-6));
  vec3 lo=min(a,b),hi=max(a,b);
  float near=max(lo.x,max(lo.y,lo.z)),far=min(hi.x,min(hi.y,hi.z));
  if(near>=0.&&near<travel&&far>=near){
   travel=near;wall=false;
   mineral=j==0?vec3(.42,.445,.39):vec3(.112,.181,.185);
   if(near!=lo.y)mineral*=.537;
   cut=1.;
  }
 }
 vec3 bed=vP+down*travel;
 vec2 floorUV=bed.xz;
 vec3 grit=texture2D(uStrata,floorUV*.317).rgb;
 vec2 seams=abs(fract(floorUV/vec2(1.694,1.281)+.5)-.5);
 float joint=1.-smoothstep(.001,.005,min(seams.x,seams.y));
 mineral*=.825+.361*grit.r+.279*grit.g;
 if(cut<.5&&!wall)mineral*=1.-.339*joint;
 float facet=sin(14.*floorUV.x+2.3*sin(6.*floorUV.y+uTime*.7749261879))+cos(12.*floorUV.y+2.8*sin(floorUV.x*4.-uTime*.4607669225));
 float vein=pow(1.-abs(facet)*.5,6.);
 float brine=sin(21.*floorUV.y+sin(floorUV.x*9.+uTime*.7330382858)*3.03)+cos(17.*floorUV.x+floorUV.y*3.1+sin(floorUV.y*8.-uTime*.858701992)*2.4);
 vein+=.47*pow(1.-abs(brine)*.5,9.);
 vec3 scatter=vec3(.01,.058,.073);
 vec3 transmission=exp(-travel*vec3(1.31,.572,.532));
 vec3 bottom=mix(scatter,mineral*(.307+shadow*1.46),transmission);
 bottom+=vec3(.035,.086,.082)*max(.04,shadow)*vein;
 // The brass body sinks, it does not float on the reflecting surface.
 // Intersect the refracted ray with the very same world-space sphere
 // and transform the hit normal back into its marked local frame.
 if(uBall.y<-.002&&abs(uBall.x)<3.52){
  vec3 ray=refract(v,N,.7502),d=vP-uBall;
  float b=dot(ray,d),h=b*b-dot(d,d)+.013225;
  bottom*=1.-.73*exp(-dot(floorUV-uBall.xz,floorUV-uBall.xz)*53.);
  if(h>0.&&b<0.){
   float t=-b-sqrt(h);
   if(t>=0.){
    vec3 normal=normalize(d+t*ray),q=uBallInv*normal;
    float l=abs(q.y),rings=1.-smoothstep(.016,.037,min(abs(l-.27),abs(l-.20)));
    vec3 brass=mix(vec3(.762,.419,.108),vec3(.024,.027,.022),rings);
    float az=atan(q.x,q.z),ax=abs(fract(az*(3./PI)+.5)-.5)*1.047;
    float r=length(vec2(q.y,ax));
    brass=mix(brass,vec3(.031,.061,.07),1.-smoothstep(.113,.167,r));
    brass=mix(brass,abs(az)<.43?vec3(.812,.834,.713):vec3(.04,.292,.321),1.-smoothstep(.056,.084,r));
    float glint=pow(sat(dot(normal,normalize(uSun-ray))),49.);
    vec3 col=brass*(.129+sat(dot(normal,uSun))*.986+max(.0,normal.y)*.195)+glint*sunColor*2.4;
    bottom=mix(col,vec3(.015,.107,.119),1.-exp(-t*.516));
   }
  }
 }
 vec3 mirrorColor=uHasMirror>.5?mirrored:display(env*1.4);
 vec3 refraction=display(bottom);
 float h=pow(sat(dot(uSun,R)),750.)*shadow;
 vec3 outColor=mix(refraction,mirrorColor,.21+.775*f)+vec3(.94,.8,.58)*h;
 outColor+=vec3(.045,.092,.103)*min(1.,length(g)*6.);
 outColor+=vec3(.22,.189,.136)*max(abs(rim.x),abs(rim.y));
 gl_FragColor=vec4(outColor,1.);
}
`,jd=`
uniform vec4 uBox;
uniform mat3 uRay;
varying vec3 vRay;
varying vec2 vST;
void main(){
 vec2 uv=position.xy*uBox.zw+uBox.xy;
 vRay=uRay*vec3(uv,1.);
 vST=position.xy*.5+.5;
 gl_Position=vec4(uv,0.,1.);
}
`,Kd=`
uniform sampler2D uView;
uniform vec4 uClipA,uClipB,uSize,uStorage;
uniform float uPrepared;
uniform vec3 uEye;
varying vec3 vRay;
varying vec2 vST;
void main(){
 if(vRay.z>=-.0000002)discard;
 float dist=-max(.0000001,uEye.z)/vRay.z;
 vec2 p=uEye.xy+dist*vRay.xy;
 if(abs(p.x)>uSize.x||p.y<0.||p.y>uSize.y)discard;
 vec4 loc=vec4(p,0.,1.);
 if(dot(uClipA,loc)<-.0005||dot(uClipB,loc)<-.0005)discard;
 gl_FragDepth=clamp(uSize.z+uSize.w/dist,0.000012,1.);
 // A pooled target can be larger than this frame's image. The half-
 // texel guard is essential at glancing angles (stale pixels beyond UV).
 vec2 uv=clamp(vST*uStorage.xy,uStorage.zw,uStorage.xy-uStorage.zw);
 gl_FragColor=vec4(texture2D(uView,uv).rgb,uPrepared*.48);
}
`,$d=`
varying vec3 dir;
void main(){
 dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=p.xyww;
}
`,Qd=`
varying vec3 dir;
uniform sampler2D uCirrus;
`+pa+`
void main(){
 vec3 ray=normalize(dir);
 vec2 skyUv=vec2(.5+atan(ray.x,-ray.z)*.159154943,.5+asin(clamp(ray.y,-1.,1.))*.318309886);
 vec3 dome=texture2D(uCirrus,skyUv).rgb;
 if(uWorld==6.){
  vec3 blue=mix(vec3(.873,.79,.642),vec3(.319,.612,.762),smoothstep(.019,.82,ray.y));
  float cloud=smoothstep(.44,.93,dome.r)*.51;
  vec3 field=mix(blue,vec3(.966,.911,.777),cloud);
  float s=sat(dot(ray,uSun));
  gl_FragColor=vec4(field+vec3(.335,.231,.143)*pow(s,19.),1.);return;
 }
 if(uWorld==3.){
  vec3 c=clamp((dome-.434)*1.195+.449,0.,1.);
  c*=vec3(1.007,.991,.982);
  float s=sat(dot(ray,normalize(vec3(-.286,.165,-1.))));
  c+=vec3(.38,.192,.071)*pow(s,126.)+vec3(.16,.205,.29)*pow(s,1901.);
  gl_FragColor=vec4(c,1.);return;
 }
 vec3 col=daylight(ray);
 col*=.55+.64*(dome*dome);
 col+=max(dome-.65,0.)*mix(.7,2.,pow(1.-abs(ray.y),5.));
 gl_FragColor=vec4(display(col),1.);
}
`;var X2=[[1,-3],[-1,3],[5,1],[-3,-5],[-5,5],[-7,-1],[3,7],[7,-7]],Y2=[[1,1],[-1,-3],[-3,2],[4,-1],[-5,-2],[2,5],[5,3],[3,-5],[-2,6],[0,-7],[-4,-6],[-6,4],[-8,0],[7,-4],[6,7],[-7,-8]],tp=`
uniform mat4 oldClip;
uniform sampler2D previous;
uniform float contribution,refine;
float encodeZ(float z){return log2(max(.011,z))*.0625+.426;}
// Catmull-Rom reconstruction. Combine the four inner taps using hardware
// filtering. Drop the four tiny corner lobes, then renormalise.
vec4 history(vec2 p){
 vec2 f=fract(p/px-.5),a=1.-f;
 vec2 m=-.5*f*a*a,n=-.5*a*f*f;
 vec2 core=1.-m-n,offset=f*(.5+f*(2.-1.5*f))/core;
 vec2 mid=p-px*f,uv=mid+offset*px;
 vec4 h=texture2D(previous,uv)*core.x*core.y;
 h+=texture2D(previous,vec2(mid.x-px.x,uv.y))*m.x*core.y;
 h+=texture2D(previous,vec2(mid.x+2.*px.x,uv.y))*n.x*core.y;
 h+=texture2D(previous,vec2(uv.x,mid.y-px.y))*core.x*m.y;
 h+=texture2D(previous,vec2(uv.x,mid.y+2.*px.y))*core.x*n.y;
 return h/(core.x+core.y-core.x*core.y);
}
vec3 stabilise(vec3 now,vec3 raw,float mask,float z){
 if(contribution<.001)return now;
 if(refine>.5)return mix(now,texture2D(previous,vUV).rgb,contribution);
 if(mask<.5)return now;
 float d=texture2D(depth,vUV).x;
 vec4 prev=oldClip*vec4(vUV*2.-1.,d*2.-1.,1.);
 if(prev.w<=.0)return now;
 vec2 coord=prev.xy/prev.w*.5+.5;
 if(any(greaterThan(abs(coord-.5),vec2(.4999))))return now;
 vec4 prior=history(coord);
 float speed=length((coord-vUV)/px);
 float error=abs(encodeZ(z*prev.w)-prior.a);
 // Clip history against the current neighbourhood. The motion path
 // resets on a disocclusion; no trails behind a column or a moving ball.
 vec3 u=fc(vUV+vec2(0.,px.y)),v=fc(vUV-vec2(0.,px.y));
 vec3 a=fc(vUV+vec2(px.x,0.)),b=fc(vUV-vec2(px.x,0.));
 vec3 lo=min(raw,min(min(u,v),min(a,b))),hi=max(raw,max(max(u,v),max(a,b)));
 vec3 span=(hi-lo)*.534+.011;
 vec3 centre=now+(.5*(lo+hi)-raw);
 vec3 relative=prior.rgb-centre;
 vec3 unit=abs(relative)/span;
 vec3 safe=centre+relative/max(1.,max(unit.x,max(unit.y,unit.z)));
 float change=abs(luma(now)-luma(prior.rgb));
 float w=contribution*(1.-smoothstep(.0028,.019,error));
 w*=1.-.61*smoothstep(.06,.43,change);
 w*=1.-.48*smoothstep(1.2,17.,speed);
 return mix(now,clamp(safe,0.,1.),w);
}
`,Gc=class{constructor(t,e){this.uniforms=e,e.contribution={value:0},e.refine={value:0},e.previous={value:null},e.oldClip={value:new vt},this.prev=new vt,this.current=new vt,this.lastQ=new Oe,this.lastP=R(),this.targets=[0,1].map(()=>new Be(1,1,{depthBuffer:!1,stencilBuffer:!1})),this.source={value:null},this.present=new de({vertexShader:t,uniforms:{source:this.source},depthTest:!1,depthWrite:!1,fragmentShader:"varying vec2 vUV; uniform sampler2D source; void main(){gl_FragColor=vec4(texture2D(source,vUV).rgb,1.);}"}),this.forget()}forget(){this.steps=0,this.kind="centre",this.chart=null,this.jx=0,this.jy=0}jitter(t,e,i,n="centre"){if((this.kind!==n||n==="centre")&&this.forget(),this.kind=n,n==="centre")return;let r=n==="still",o=r?Y2:X2,[l,a]=o[this.steps%o.length];this.jx=(l+(r?.5:0))/(8*e),this.jy=(a+(r?.5:0))/(8*i),t.projectionMatrix.elements[8]+=this.jx,t.projectionMatrix.elements[9]+=this.jy,t.projectionMatrixInverse.copy(t.projectionMatrix).invert()}accumulate(t,e,i){let n=this.uniforms;if(n.contribution.value=0,n.refine.value=0,n.previous.value=i.texture,this.kind==="centre")return null;let r=this.steps%2,o=this.targets[r],l=this.targets[1-r];o.setSize(i.width,i.height);let a=this.current.copy(t.projectionMatrix);a.elements[8]-=this.jx,a.elements[9]-=this.jy,a.multiply(t.matrixWorldInverse);let c=this.kind==="still";return n.refine.value=+c,this.steps&&e===this.chart&&l.width===i.width&&l.height===i.height&&t.position.distanceToSquared(this.lastP)<1.6&&t.quaternion.angleTo(this.lastQ)<.27&&(n.oldClip.value.copy(this.prev).multiply(new vt().copy(a).invert()),n.contribution.value=c?this.steps/(1+this.steps):Math.min(.847,this.steps/(1+this.steps)),n.previous.value=l.texture),this.prev.copy(a),this.lastP.copy(t.position),this.lastQ.copy(t.quaternion),this.chart=e,this.steps++,this.source.value=o.texture,o}};var ep=`varying vec2 vUV;
void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,ip=`
varying vec2 vUV;
uniform vec2 px;
uniform sampler2D image,depth;
uniform float nearZ,farZ;
uniform vec4 lens;
float viewZ(vec2 uv){
 float d=texture2D(depth,uv).x;
 return nearZ*farZ/(farZ-d*(farZ-nearZ));
}
vec3 point(vec2 uv){return vec3(uv*lens.xy+lens.zw,-1.)*viewZ(uv);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
`,Z2=ip+`
uniform mat4 toSun;
uniform highp sampler2DShadow sunDepth;
uniform vec3 sun;
uniform float volume,glow;
void main(){
 vec3 end=point(vUV);
 vec3 dir=normalize(end);
 float dist=min(48.,length(end));
 vec3 p=(toSun*vec4(0.,0.,0.,1.)).xyz*.5+.5;
 vec3 dp=mat3(toSun)*dir*(dist/40.);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 p+=dp*jitter;
 float sum=0.;
 for(int i=0;i<20;i++){
  sum+=texture(sunDepth,p);p+=dp;
 }
 float halo=pow(max(dot(dir,sun),0.),4.);
 float shaft=sum*dist*.0016*(.23+.84*halo)*volume;
 vec3 bloom=vec3(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec3 q=texture2D(image,vUV+px*vec2(float(i),float(j))*2.35).rgb;
  bloom+=q*smoothstep(.72,1.,luma(q));
 }
 gl_FragColor=vec4(bloom*(glow/9.),shaft);
}
`,J2=ip+`
uniform sampler2D mist;
uniform float uGrade,ao,blur,focus,high,hasMist,pre,historyTarget;
vec3 fc(vec2 uv){return texture2D(image,uv).rgb;}
float sat(float x){return clamp(x,0.,1.);}
${tp}
vec3 fAA(vec2 p,vec3 c){
 vec3 tl=fc(p+px*vec2(-1.,1.)),tr=fc(p+px),bl=fc(p-px),br=fc(p+px*vec2(1.,-1.));
 float a=luma(tl),b=luma(tr),d=luma(bl),e=luma(br),m=luma(c);
 float mn=min(min(a,b),min(m,min(d,e))),mx=max(max(a,b),max(m,max(d,e)));
 if(mx-mn<max(.05,.09*mx))return c;
 vec2 dir=vec2(d+e-a-b,a+d-b-e);
 dir=px*clamp(dir/(min(abs(dir.x),abs(dir.y))+.032*(a+b+d+e)+.006),vec2(-6.),vec2(6.));
 vec3 r=.5*(fc(p-dir*.16666)+fc(p+dir*.16666));
 vec3 s=.5*r+.25*(fc(p-dir*.5)+fc(p+dir*.5));
 return mix(c,luma(s)<mn||luma(s)>mx?r:s,.859);
}
float obscurance(vec2 uv,vec3 P,float z){
 vec2 rx=vec2(px.x,0.),ry=vec2(0.,px.y);
 vec3 l=P-point(uv-rx),r=point(uv+rx)-P;
 vec3 d=P-point(uv-ry),t=point(uv+ry)-P;
 vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(t.z)?d:t));
 vec2 a=vec2(.517,.856);
 float acc=0.;
 float range=clamp(.56/(z*lens.y),px.y*5.,px.y*58.);
 for(int i=0;i<12;i++){
  float q=(float(i)+1.)/12.;
  vec2 delta=a*(px.y*1.44+range*q*q)*vec2(px.x/px.y,1.);
  vec3 v=point(uv+delta)-P;
  float m=dot(v,v);
  acc+=max(0.,dot(n,v)*inversesqrt(max(m,1.e-9))-.091)*clamp(1.-m*3.8,0.,1.);
  a=mat2(-.73737,.67549,-.67549,-.73737)*a;
 }
 return min(.48,acc*.159);
}
void main(){
 vec2 p=vUV;
 vec3 P=point(p);float z=-P.z;
 vec4 color=texture2D(image,p);
 vec3 c=color.rgb;
 if(high>.5&&refine<.5)c=mix(color.rgb,fAA(p,color.rgb),contribution>.05&&color.a>.5?.31:1.);
 if(blur>.01){
  float r=sat(abs(z-focus)/max(.002,z)*blur)*4.*(color.a>.5?1.:1.-color.a/.48);
  vec2 d=vec2(.915,.402);
  vec3 q=c;float cnt=1.;
  for(int i=0;i<8;i++){
   vec2 t=p+px*d*r*sqrt((float(i)+1.)*.125);
   float w=smoothstep(z*.67,z*.91,viewZ(t));
   q+=fc(t)*w;cnt+=w;d=mat2(-.73737,.67549,-.67549,-.73737)*d;
  }
  c=q/cnt;
 }
 if(ao>.0&&color.a>.5&&z<76.)c*=1.-ao*obscurance(p,P,z);
 if(hasMist>.5){
  vec4 s=texture2D(mist,p)*4.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(mist,p+vec2(float(i),float(j))*px*4.6);
  s/=13.;
  c+=s.rgb*.149*(1.-c*.52)+s.a*vec3(.79,.625,.416)*(1.-.58*c)*(color.a>.5?1.:1.-sat(color.a/.48));
 }
 if(pre>.5){gl_FragColor=vec4(c,1.);return;}
 // A very slight print curve, never a replacement for scene lighting.
 vec3 printColor=c*(1.052-.048*c)-.012+vec3(.012,.013,.012)*(1.-c);
 float vig=dot(p-.5,p-.5);
 printColor*=1.-.425*vig*vig-.124*vig;
 c=mix(c,printColor,uGrade);
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 c=stabilise(c,color.rgb,color.a,z);
 // Only history textures carry log depth in alpha. Three requests an
 // alpha-capable context even for an opaque renderer; premultiplied output
 // must not let z brighten a PNG or expose the page under a non-TAA frame.
 gl_FragColor=vec4(c+(noise-.5)/255.,historyTarget>.5?encodeZ(z):1.);
}
`,ga=class{constructor(){this.hd=new Be(1,1,{depthTexture:new Ei(1,1,ui)}),this.low=new Be(1,1,{depthBuffer:!1});let t=this.u={};for(let[i,n]of Object.entries({image:this.hd.texture,depth:this.hd.depthTexture,mist:this.low.texture,px:new oe,lens:new fe,toSun:new vt,sun:R(),sunDepth:null,nearZ:.02,farZ:220,pre:0,historyTarget:0,hasMist:1,volume:1,glow:1,uGrade:1,ao:1,blur:0,focus:4,high:1}))t[i]={value:n};this.temporal=new Gc(ep,t);let e=i=>new de({uniforms:t,vertexShader:ep,fragmentShader:i,depthWrite:!1,depthTest:!1});this.mist=e(Z2),this.beauty=e(J2),this.tri=new Se(new Yn(2,2),this.beauty),this.tri.frustumCulled=!1,this.cam=new or}resize(t,e){(t!==this.hd.width||e!==this.hd.height)&&this.temporal.forget(),this.hd.setSize(t,e),this.low.setSize(Math.ceil(t/4),Math.ceil(e/4)),this.u.px.value.set(1/t,1/e)}run(t,e,i,n,r=null,o=1){let l=this.u,a=i.projectionMatrix.elements;l.lens.value.set(2/a[0],2/a[5],(a[8]-1)/a[0],(a[9]-1)/a[5]),l.nearZ.value=i.near,l.farZ.value=i.far,l.pre.value=+!!r,l.uGrade.value=+n.grade,l.blur.value=n.dof?.49*o:0,l.focus.value=n.focus||4,l.ao.value=n.level>0?.817*o:0,l.high.value=+(n.level>0&&!r),l.hasMist.value=+(!!e.shadow&&(n.bloom&&!r||n.beams)),l.hasMist.value&&(l.sunDepth.value=e.shadow.depthTexture,l.volume.value=n.beams?o*(e.id==="F"?.18:1):0,l.glow.value=n.bloom&&!r?1:0,l.sun.value.copy(e.sun).transformDirection(i.matrixWorldInverse),l.toSun.value.multiplyMatrices(e.u.uShadowVP.value,i.matrixWorld),this.tri.material=this.mist,t.setRenderTarget(this.low),t.render(this.tri,this.cam));let c=this.temporal.accumulate(i,e.id,this.hd);l.historyTarget.value=+!!c,this.tri.material=this.beauty,t.setRenderTarget(c||r),t.render(this.tri,this.cam),c&&(this.tri.material=this.temporal.present,t.setRenderTarget(r),t.render(this.tri,this.cam))}};var Fn=1e-7,j2=(s,t)=>s.reduce((e,i,n)=>e+i*t[n],0),ru=Array.from({length:4},(s,t)=>[0,1,2,3].map(e=>+(t===e))),np=Array.from({length:16},(s,t)=>ru.map((e,i)=>t&1<<i?1:-1)),sp=[];for(let s=0;s<4;s++)for(let t=s+1;t<4;t++)for(let e of[-1,1])for(let i of[-1,1])sp.push(ru.map((n,r)=>Math.SQRT2*(r===s?e:r===t?i:0)));var rp=ru.flatMap(s=>[s,s.map(t=>-t)]);function op(s,t,e){let i=[],n=[],r=[];for(let o=0;o<t.length;o++)for(let l=0;l<o;l++){let a=t[l].reduce((c,h,u)=>c+(h-t[o][u])**2,0);Math.abs(a-4)<Fn&&i.push([l,o])}for(let o of e){let l=t.map(c=>j2(o,c)),a=Math.max(...l);n.push(l.flatMap((c,h)=>Math.abs(c-a)<Fn?[h]:[]))}for(let o=0;o<n.length;o++)for(let l=0;l<o;l++){let a=n[l].filter(h=>n[o].includes(h));if(a.length<3)continue;let c=[a[0]];for(;c.length<a.length;){let h=c.at(-1);c.push(a.find(u=>!c.includes(u)&&i.some(([f,d])=>f===h&&d===u||d===h&&f===u)))}r.push(c)}return{name:s,points:t,edges:i,cells:n,faces:r}}var K2=op("Tesseract",np,rp),$2=op("24-cell",sp,[...rp,...np.map(s=>s.map(t=>t*.5))]);function Q2(s,t,e,i){let n=s.slice(),r=ct(i),o=Z(i);return n[t]=r*s[t]-o*s[e],n[e]=o*s[t]+r*s[e],n}function xa(s,t){let e=s;for(let i=0;i<3;i++)e=Q2(e,i,3,t[i]);return e}function t3(s,t=3){if(t<=2)throw Error("The eye must be outside the circumsphere.");return R(...s.slice(0,3)).multiplyScalar(t/(t-s[3]))}function e3(s,t,e){let i={p:[],e:[],faces:[]},n=[];function r(c,h){let u=i.p.findIndex(f=>f.distanceToSquared(c)<Fn*Fn);return u<0&&(u=i.p.length,i.p.push(c),n.push(new Set)),n[u].add(h),u}for(let[c,h]of s.edges){let u=t[c],f=t[h],d=u[3]-e,p=f[3]-e;if(Math.abs(d)<Fn&&r(R(...u.slice(0,3)),c),Math.abs(p)<Fn&&r(R(...f.slice(0,3)),h),d*p<0&&Math.abs(d)>Fn&&Math.abs(p)>Fn){let x=-d/(p-d);r(R(Ct(u[0],f[0],x),Ct(u[1],f[1],x),Ct(u[2],f[2],x)),[c,h])}}let o=new Set,l=new Set,a=i.p.reduce((c,h)=>c.add(h),R()).divideScalar(i.p.length||1);for(let c of s.cells){if(c.every(m=>Math.abs(t[m][3]-e)<Fn))continue;let h=n.flatMap((m,g)=>[...m].some(y=>Array.isArray(y)?y.every(b=>c.includes(b)):c.includes(y))?[g]:[]);if(h.length<3||o.has(h.join()))continue;o.add(h.join());let u=h.reduce((m,g)=>m.add(i.p[g]),R()).divideScalar(h.length),f=i.p[h[0]].clone().sub(u).normalize(),d=R();for(let m of h)if(d.crossVectors(f,i.p[m].clone().sub(u)),d.lengthSq()>Fn)break;if(d.lengthSq()<=Fn)continue;d.normalize(),d.dot(u.clone().sub(a))<0&&d.negate();let p=R().crossVectors(d,f),x=m=>{let g=i.p[m].clone().sub(u);return Math.atan2(g.dot(p),g.dot(f))};h.sort((m,g)=>x(m)-x(g)),i.faces.push(h),h.forEach((m,g)=>{let y=h[(g+1)%h.length],b=Math.min(m,y)*1e3+Math.max(m,y);l.has(b)||(l.add(b),i.e.push([m,y]))})}return i}function ap(s){let t=s.solid===24?$2:K2,e=t.points.map(o=>xa(o,s.angle)),i=s.slice*Math.max(...e.map(o=>Math.abs(o[3]))),n={p:e.map(o=>t3(o)),e:t.edges,faces:t.faces},r=e3(t,e,i);return{poly:t,projected:n,sliced:r,pts:e,height:i}}function va(s){let t=Te(s,374.5,381,387.35,392.4),e=1-Te(s,397.5,399.87,400.03,402.5),i=s>=400?24:8,n=s-360,r=i===8?[.47+.095*n,-.3+.058*n,.39+.054*n].map(l=>l*(1-t)):[.32+(n-40)*.102,.94+(n-40)*.067,-.64+(n-40)*.057],o=i===8?Te(s,388.5,390.5,396.8,398):Te(s,411,414,431,434);return{solid:i,angle:r,plan:t,mode:o>.998?"section":"projection",section:o,slice:i===8?.76*Z((s-390)*.84):.71*Z((s-412)*.365),scale:(1.51+.73*t)*Math.max(1e-5,e),spin:!1,labels:!1}}var lt=0,ut=1,D=2,ft=3,Ze=4,ht=5,V=6,mt=7;var no=9,mi=10,_a=11,He=12,ba=13,ou=14,vs=15,Vs=16,Xi=17,ce=18,On=19,hp=20,Ma=21,ys=22,Wc=23;var Hc=s=>{let t=tu(...s)||1;return s.map(e=>e/t)},lp=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],cp=(s,t,e)=>{let[i,n,r]=lp(t,s),[o,l,a]=lp(e,s);return Hc([n*a-r*l,r*o-i*a,i*l-n*o])},i3=[[1,0,0],[0,1,0],[0,0,1]],ya=[-1,1],cn=class{constructor(t=179){this.v=[],this.n=[],this.style=[],this.idx=[],this.matrix=new vt,this.rng=Ye(t),this.id=.5,this.shade=1,this.station=0}turn(t,e){let i=this.matrix;return this.matrix=i.clone().multiply(t),e(this),this.matrix=i,this}local(t,e,i,n,r){return this.turn(Nn(t,e,i,n),r)}orient(t,e,i){return this.turn(Lc(ki(t),e),i)}zone(t,e){let i=this.shade;return this.shade*=t,e(this),this.shade=i,this}vert(t,e,i,n=1,r=this.station){let o=this.matrix.elements,[l,a,c]=t,[h,u,f]=e,d=this.v.length/3;return this.v.push(o[0]*l+o[4]*a+o[8]*c+o[12],o[1]*l+o[5]*a+o[9]*c+o[13],o[2]*l+o[6]*a+o[10]*c+o[14]),this.n.push(o[0]*h+o[4]*u+o[8]*f,o[1]*h+o[5]*u+o[9]*f,o[2]*h+o[6]*u+o[10]*f),this.style.push(i,this.id,this.shade*n,r),d}quad(t,e,i,n,r,o=null,l=null){o=o||cp(t,e,i);let a=this.vert(t,o,r,l?l[0]:1);return this.vert(e,o,r,l?l[1]:1),this.vert(i,o,r,l?l[2]:1),this.vert(n,o,r,l?l[3]:1),this.idx.push(a,a+1,a+2,a,a+2,a+3),this}tri(t,e,i,n,r=null){return r=r||cp(t,e,i),this.idx.push(this.vert(t,r,n),this.vert(e,r,n),this.vert(i,r,n)),this}box(t,e,i,n,r,o,l=lt,a=0,c=null){this.id=this.rng();let h=[t,e,i],u=[n*.5,r*.5,o*.5];a=Math.min(a,Math.min(...u)*.94);let f=u.map(d=>d-a);for(let d=0;d<3;d++){let p=(d+1)%3,x=(d+2)%3;for(let m of ya){let g=i3[d].map(b=>b*m),y=(b,_)=>{let w=h.slice();return w[d]+=m*u[d],w[p]+=m*b*f[p],w[x]+=_*f[x],w};if(d===1&&m>0&&c?.covered){let b=[[-1,-1],[1,-1],[1,1],[-1,1]],_=b.map(([A,v])=>y(A,v)),w=b.map(([A,v])=>y(A*c.covered/f[p],v*c.covered/f[x]));for(let A=0;A<4;A++){let v=(A+1)%4;this.quad(_[A],_[v],w[v],w[A],l,g)}}else d===1&&m<0&&c?.bedded||this.quad(y(-1,-1),y(1,-1),y(1,1),y(-1,1),l,g);if(a)for(let b of ya){let _=(E,L)=>{let F=h.slice();return F[d]+=m*(L?u[d]:f[d]),F[p]+=b*(L?f[p]:u[p]),F[x]+=E*f[x],F},w=[0,0,0];w[d]=m*.707107,w[p]=b*.707107;let A=_(-1,1),v=_(-1,0),M=_(1,0),C=_(1,1);m*b>0?this.quad(A,v,M,C,l,w):this.quad(C,M,v,A,l,w)}}}if(a)for(let d of ya)for(let p of ya)for(let x of ya){let m=[d,p,x],g=m.map((b,_)=>b*f[_]+h[_]),y=b=>{let _=g.slice();return _[b]+=a*m[b],_};this.tri(y(0),y(d*p*x>0?1:2),y(d*p*x>0?2:1),l,Hc(m))}return this}lathe(t,e,i,n,r=D,o=40,l=0,a=Lt,c=0){this.id=this.rng();for(let h=1;h<n.length;h++){let u=n[h-1],f=n[h],d=u[0],p=u[1],x=u[2]??r,m=u[3]??1,g=f[0],y=f[1],b=f[3]??1;if(d===g&&p===y)continue;let _=tu(g-d,y-p),w=(d-g)/_,A=(y-p)/_;for(let v=0;v<=o;v++){let M=l+(a-l)*v/o,C=ct(M),E=Z(M),L=c*(ct(M*24)-1),F=c*24*Z(M*24)/Math.max(.1,d),U=Hc([A*(E+F*C),w,A*(C-F*E)]),P=this.vert([t+(d+L)*E,e+p,i+(d+L)*C],U,x,m,d+.27*p);this.vert([t+(g+L)*E,e+y,i+(g+L)*C],U,x,b,g+.27*y),v&&this.idx.push(P-2,P,P+1,P-2,P+1,P-1)}}return this}drum(t,e,i,n,r,o=lt,l=.006,a=40){let c=Math.min(r*.4,n*.4,l);return this.lathe(t,e,i,[[0,0],[n-c,0],[n,c],[n,r-c],[n-c,r],[0,r]],o,a)}line(t,e,i=D,n=8,r=!0){if(t.length<2)return this;this.id=this.rng();let o=R(),l=R(),a=R(),c=R(),h=R(),u=R(),f=R(),d=R(),p=t.map(ki),x=0,m=0;if(i===_a)for(let g=1;g<p.length;g++)x+=p[g].distanceTo(p[g-1]);for(let g=0;g<p.length;g++){i===_a&&g&&(m+=p[g].distanceTo(p[g-1])),u.copy(p[g]),l.copy(p[Math.max(0,g-1)]),a.copy(p[Math.min(g+1,p.length-1)]),c.subVectors(a,l).normalize(),(!g||Math.abs(o.dot(c))>.995)&&o.copy(Math.abs(c.y)<.87?Gt:Ft),h.crossVectors(c,o).normalize(),o.crossVectors(h,c).normalize();let y=typeof e=="function"?e(g,p.length):e,b=this.v.length/3;for(let _=0;_<n;_++){let w=Lt*_/n;d.copy(o).multiplyScalar(ct(w)).addScaledVector(h,Z(w)),f.copy(u).addScaledVector(d,y);let A=this.vert(f.toArray(),d.toArray(),i,1,i===_a?m/x:this.station);if(g){let v=b+(_+1)%n;this.idx.push(A-n,v-n,v,A-n,v,A)}}if(r&&(!g||g===p.length-1))for(let _=1;_<n-1;_++)this.idx.push(b,b+(g?_:_+1),b+(g?_+1:_))}return this}rod(t,e,i,n=D,r=10){return this.line([t,e],i,n,r)}ball(t,e,i,n,r=n,o=n,l=D,a=24,c=Math.round(a*.6)){this.id=this.rng();for(let h=0;h<=c;h++){let u=j*h/c,f=-ct(u),d=Z(u);for(let p=0;p<a;p++){let x=Lt*p/a,m=Z(x)*d,g=ct(x)*d,y=this.vert([t+n*m,e+r*f,i+o*g],Hc([m/n,f/r,g/o]),l);if(h){let b=p===a-1?y+1-a:y+1;this.idx.push(y-a,b-a,b,y-a,b,y)}}}return this}arch(t,e,i,n,r,o,l=0,a=j,c=lt,h=24){this.id=this.rng();let u=(f,d,p)=>[t+ct(d)*f,e+Z(d)*f,i+p*o*.5];for(let f=0;f<h;f++){let d=l+(a-l)*f/h,p=l+(a-l)*(f+1)/h,x=u(n,d,1),m=u(n,p,1),g=u(r,p,1),y=u(r,d,1),b=u(n,d,-1),_=u(r,d,-1),w=u(n,p,-1),A=u(r,p,-1);this.quad(x,y,g,m,c),this.quad(b,w,A,_,c),this.quad(b,x,m,w,c),this.quad(y,_,A,g,c),f===0&&this.quad(b,_,y,x,c),f===h-1&&this.quad(m,g,A,w,c)}return this}ring(t,e,i,n,r,o=D,l=64,a=6,c=0,h=Lt){return this.line(Array.from({length:l+1},(u,f)=>[t+n*Z(c+(h-c)*f/l),e,i+n*ct(c+(h-c)*f/l)]),r,o,a,!1)}geometry(){let t=new hi;return t.setIndex(this.idx),t.setAttribute("position",new ci(this.v,3)),t.setAttribute("normal",new ci(this.n,3)),t.setAttribute("aStyle",new ci(this.style,4)),t.computeBoundingSphere(),t}mesh(t){return new Se(this.geometry(),t)}};function se(s,t,e,{range:i=0,cast:n=!0,group:r=s.scene,material:o=s.mat,order:l=0}={}){let a=new cn(t.split("").reduce((h,u)=>h*31+u.charCodeAt(0)|0,0));if(e(a),!a.idx.length)return;let c=a.mesh(o);return c.name=t,c.renderOrder=l,c.userData.range=i,c.userData.cast=n,c.userData.stonework=n||/^(Bookmatched door|Occluded order|Weighing spindle)/.test(t),r.add(c),i&&s.small.push(c),c}var Sa=24,Hs=25,Qe=26,bs=27,au=28,pr=29,ro=30,up=31,Ws=R(-4.384,0,-1.923),oo=R(0,0,15.57),qc=1.826,Xc=3.31,so=.0448;function n3(s,t){return[(s-.5-t)/so,(s+.5-t)/so]}function Yc(s,t){return Math.floor(t+s*so+.5)}function mr(s,t=14,e=0){let i=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,e]].map((n,r)=>{let o=xa(n,s);return[o[0],o[1],o[2],(r===3?1:0)-o[3]/t]});return new vt().fromArray(i.flat())}var We=(s,t,e)=>new vt().makeTranslation(s,t,e),wa=s=>new vt().makeScale(s,s,s);function Ta(s,t,e=s.width,i=s.height){s.base.copy(t),s.m.makeRotationFromQuaternion(s.q).setPosition(t),s.inv.copy(s.m).invert(),s.plane.setFromNormalAndCoplanarPoint(s.n,t),s.center.copy(t).addScaledVector(s.up,i*.5),s.width=e,s.height=i;for(let n=0;n<4;n++)s.corners[n].set((n===1||n===2?.5:-.5)*e,n>1?i:0,0).applyMatrix4(s.m);s.plate&&(s.plate.position.copy(s.center),s.plate.material.uniforms.uSize.value.x=.5*e,s.plate.material.uniforms.uSize.value.y=i)}function Gs(s,t){ln(s,t);for(let e of[s,t]){if(e.ratio=e.out.width/e.width,Math.abs(e.ratio-1)<1e-9){e.ratio=1;continue}e.map.copy(e.out.m).multiply(wa(e.ratio)).multiply(new vt().makeRotationY(j)).multiply(e.inv)}}function fp(s){let{C:t,E:e,G:i}=s,n={};function r(u,f,d,p,x,m=0){let g=n[f]=new io(u,f,d,p,x,m);return g.enabled=!1,g.addition=!0,g}Gs(r(t,"meridian",Ws,qc,Xc),r(e,"dialReturn",oo,qc,Xc,j)),Gs(r(e,"folio",[2.72,.01,2.18],2.14,3.16),r(e,"frontispiece",[2.72,.03,-13.64],6.42,9.48)),Gs(r(e,"chord",[3.54,0,-13.88],5.52,7.32),r(i,"echo",[0,0,11.38],5.52,7.32,j));let o=.234,l=.313,a=62,c=r(t,"inclusion",[-7.254,1.238,-8.62+l/2],o,l,dt(Ft,-rt)),h=new io(t,"sectionEye",[0,6.18,l*a/2],o*a,l*a,dt(Ft,rt).multiply(dt(Ce,j)));return t.gates.pop(),c.optical=!0,c.passable=!1,c.maxDistance=3.82,Gs(c,h),n}function gr(s,t=!0){return s.userData.moving=!0,s.userData.stonework=t,s.matrixAutoUpdate=!1,s.frustumCulled=!1,s}function ke(s,t){s.matrix.copy(t),s.matrixWorldNeedsUpdate=!0}function bi(s,t,e,i){return s+ot(t-s,-e*i,e*i)}var dp=`uniform vec2 uInterval;
`,s3="if(vP.x<uInterval.x||vP.x>=uInterval.y)discard;",r3=dp+zc.replace("if(outside(vP))discard;","if(outside(vP))discard;"+s3).replace("if(k==16.){",`
 if(k>=24.&&k<=31.){
   float margin=sat(vStyle.w);
   if(k==24.||k==25.||k==31.){
     vec3 dye=k==24.?vec3(.236,.043,.019):k==25.?vec3(.016,.103,.113):vec3(.047,.048,.086);
     float rubbed=pow(sat(.37+.33*stone.b+grit*.42+.24*grain.g),3.);
     albedo=dye*(.63+seed*.62+grit*.31)+vec3(.154,.075,.018)*rubbed;
     h=.000082*grit+.000077*stone.r-.00009*voids;
     r=.461+grit*.089;spec=.064;
   }
   if(k==26.){
     vec2 st=vec2(uv.x*2.3,uv.y*.43);
     float knot=texture2D(uStrata,st).g;
     float curl=sin(123.*uv.x+21.*knot+7.*stone.r);
     albedo=mix(vec3(.043,.014,.006),vec3(.282,.087,.024),.36+.23*curl+.54*knot)*(.86+.25*grain.r);
     h=curl*.00017+grit*.00008;r=.362;
   }
   if(k==27.){
     float t=fract(seed*4.17);
     albedo=mix(vec3(.025,.080,.025),vec3(.202,.297,.056),sat(t*.82+.09*stone.r));
     emission=albedo*(.09+.49*max(.0,dot(uSun,-N)));
     albedo*=.83+.19*grain.g;
     r=.564;h=.000068*grit;
   }
   if(k==28.){
     albedo=vec3(.918,.243,.006)*(.754+.4*grain.g);
     emission=vec3(.197,.054,.006);
     h=(grain.b-.5)*.00014;r=.437;
   }
   if(k==29.){
     float fr=pow(1.-sat(dot(-v,N)),2.);
     vec3 outsideLight=reflected(vP,reflect(v,N),.022);
     vec3 insideLight=reflected(vP,refract(v,N,.66),.04);
     albedo=vec3(.044,.158,.139);r=.095;spec=.342;
     emission=vec3(.024,.09,.092)+(.57*outsideLight+.26*insideLight)*vec3(.39,.877,.983)+fr*vec3(.117,.266,.303);
     h=.000007*grit;
    if(uWorld==6.&&vP.y<.5){
       vec2 p=vP.xz;
       vec2 slope=vec2(0.);float glitter=0.;
       for(int i=0;i<4;i++){
         float a=1.57079633*float(i);
         vec2 q=p-vec2(sin(a),cos(a))*1.968;
         float d=length(q);
         float w=sin(d*47.-uTime*(4.691445+float(i)*.09424778))*exp(-d*2.82);
         slope+=q*w/(d+.002)*.146;
         glitter+=abs(w);
       }
       vec3 n=normalize(vec3(slope.x+.021*(grain.r-.5),1.,slope.y+.012*(grain.g-.5)));
       vec3 R=reflect(v,n);
       float fr=.104+.813*pow(1.-sat(dot(-v,n)),3.);
       vec3 green=vec3(.023,.137,.132)*(.781+.486*stone.g);
       float lit=sunShadow(vP,n);
       float line=pow(sat(.5+.5*sin(p.x*27.+sin(10.*p.y+uTime*.879646)*3.+sin(p.y*14.+uTime*.921534))),11.);
       vec3 b=green*(.4+.85*lit)+vec3(.121,.217,.159)*lit*(line*.39+glitter);
       vec3 z=mix(b,reflected(vP,R,.056),fr);
       gl_FragColor=vec4(display(z+vec3(.144,.111,.068)*glitter),1.);return;
    }
   }
   if(k==30.){
     float phase=uv.y*809.+11.*grain.g+1.3*sin(24.*uv.x);
     float leaves=sin(phase)*(1.-smoothstep(.37,3.5,fwidth(phase)));
     albedo=vec3(.759,.53,.262)*(.923+.096*stone.g+.14*grit+.095*leaves);
     h=.00012*(micro.r+grit)+.00012*leaves;r=.617;
   }
 }
 if(k==16.){
`).replace("vec3 color=albedo*indirect",`
 if(uWorld==5.){
  float rib=.5+.5*cos(1.064*vP.z+.12*vP.y);
  float light=exp(-.097*max(vP.y,0.));
  indirect+=vec3(.124,.095,.068)*light*(1.+.61*rib)+vec3(.053,.079,.099)*(.67+.33*max(n.y,0.));
  float pool=1.-smoothstep(1.1,5.8,length(vP.xz-uSource.xz));
  indirect+=vec3(.322,.197,.098)*pool*(.37+.36*sat(n.y+.36));
 }
 if(uWorld==6.)indirect+=vec3(.133,.163,.131)*(.52+.48*sat(n.y+.29));
 vec3 color=albedo*indirect`),o3=`
varying float xCoord;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 xCoord=p.x/p.w;
 gl_Position=projectionMatrix*viewMatrix*p;
}`,a3=dp+"varying float xCoord; void main(){if(xCoord<uInterval.x||xCoord>=uInterval.y)discard;gl_FragColor=vec4(0.);}";function l3(s,t=-500,e=500){let i=new oe(t,e),n={...s.u,uInterval:{value:i}},r=new de({uniforms:n,vertexShader:kc,fragmentShader:r3,side:we}),o=new de({uniforms:n,vertexShader:o3,fragmentShader:a3,side:we,colorWrite:!1});return{mat:r,depth:o,half:i}}var _s=class{constructor(t,e){this.r=t,this.index=e,this.members=[],this.active=!0;let i=l3(t);Object.assign(this,i)}add(t,e){return t.userData.interval=this.half,t.userData.section=this.index,t.userData.depth=this.depth,t.userData.part=!0,e&&(t.userData.xRange=e),this.members.push(t),t}make(t,e,i={}){let n=se(this.r,t,e,{...i,material:this.mat});if(!n)throw Error(t+": empty masonry");let r=null;if(i.motion)gr(n,i.contact!==!1);else{n.geometry.boundingBox||n.geometry.computeBoundingBox();let o=n.geometry.boundingBox;r=[o.min.x,o.max.x]}return i.contact===!1&&(n.userData.stonework=!1),this.add(n,r)}window(t){let[e,i]=this.index?n3(this.index,t):[-500,500];this.half.set(e,i),this.active=e<10.8&&i>-10.8}contains(t,e=0){return t-e>=this.half.x&&t+e<this.half.y}sync(){let{x:t,y:e}=this.half;for(let i of this.members){let n=i.userData.xRange;i.visible=this.active&&i.userData.part&&(!n||n[0]<e&&n[1]>=t)}}};function lu(s,t,e,i){if(!t.sectionDepth){t.scene.overrideMaterial=i,s.render(t.scene,e),t.scene.overrideMaterial=null;return}let n=[];t.scene.traverseVisible(r=>{r.isMesh&&(n.push([r,r.material]),r.material=r.userData.depth||i)}),s.render(t.scene,e);for(let[r,o]of n)r.material=o}var Yi=new fe(0,0,0,1),Bn=(s,t,e,i)=>new fe(s,t,e,i),Zc={cx:0,cy:0,sx:1,sy:1},cu=s=>Bn(s.normal.x,s.normal.y,s.normal.z,s.constant),pp={C:0,N:1,O:2,F:3,R1:4,R2:4,R3:4,E:5,G:6},hu=class{constructor(t,e){this.id=t,this.dormant=t==="E"||t==="G",this.scene=new Oo,this.scene.name=t,this.gates=[],this.solids=[],this.small=[],this.partial=[];let i={C:[-1.085,1,-.43],N:[-.889,1,.353],O:[-.36,1,.22],F:[-.73,1,-.46],E:[-.341,1,.314],G:[.552,1,-.273]};this.sun=R(...i[t]||[.22,1,.1]).normalize(),this.u={};let n={uDoor:0,uGnomon:e.dummyDepth,uGnomonVP:new vt,uBaked:0,uField:null,uMapMin:R(),uMapSize:R(1,1,1),uCell:R(),uTime:0,uWorld:pp[t],uCut:Yi.clone(),uCut2:Yi.clone(),uSun:this.sun,uQuality:2,uBall:R(1e4,0,0),uBallInv:new jt,uReach:100,uStrata:e.strata,uGrit:e.grit,uCirrus:e.cirrus,uExposure:t==="F"?.98:t==="E"?.835:t==="G"?.811:1,uDust:t==="N"?.0043:.0027,uMirror:e.dummy,uMirrorVP:new vt,uHasMirror:0,uEnv:null,uHasEnv:0,uLens:null,uSunDepth:e.dummyDepth,uShadowVP:new vt,uTexel:1/2048,uHasShadow:0,uDrop:[Bn(0,0,-1,0),Bn(0,0,-1,0),Bn(0,0,-1,0),Bn(0,0,-1,0)],uTrace:-1,uSource:R(),uLod:1,uLamp:0,uRake:R(),uTarget:R(),uRakingDepth:e.dummyDepth,uRakingVP:new vt};for(let[o,l]of Object.entries(n))this.u[o]={value:l};this.mat=new de({uniforms:this.u,vertexShader:kc,fragmentShader:zc,side:we});let r=this.sky=new Se(new Xn(1,1,1),new de({uniforms:this.u,vertexShader:$d,fragmentShader:Qd,side:Ci,depthWrite:!1,depthFunc:Ps}));r.name="Atrium light",r.frustumCulled=!1,r.renderOrder=2e4,r.userData.cast=!1,this.scene.add(r),this.flat=t==="C"?ri:0}apertures(){for(let t of this.gates){let e=new Yn(2,2),i=new de({vertexShader:jd,fragmentShader:Kd,uniforms:{uPrepared:{value:0},uStorage:{value:Bn(1,1,0,0)},uClipA:{value:Yi.clone()},uClipB:{value:Yi.clone()},uEye:{value:R()},uRay:{value:new jt},uSize:{value:Bn(t.width/2,t.height,1,0)},uView:{value:null},uBox:{value:Bn(0,0,1,1)}},side:we,depthWrite:!0,depthTest:!0}),n=t.plate=new Se(e,i);n.position.copy(t.center),n.quaternion.copy(t.q),n.userData.cast=!1,n.frustumCulled=!1,n.name=t.id,n.visible=!1,n.renderOrder=-500,this.scene.add(n)}}pool(){let t=new Yn(6.76,10.18,156,234);t.rotateX(-rt);let e=this.lake=new Se(t,new de({vertexShader:Vc,fragmentShader:ma,uniforms:this.u,side:we}));return e.position.y=ri,e.userData.cast=!1,e.name="The pool",this.scene.add(e),e}},Jc=class{constructor(t,e){let i=this.gl=new Rc({canvas:t,alpha:!1,antialias:!1,powerPreference:"high-performance",stencil:!1,preserveDrawingBuffer:!1});i.setPixelRatio(1),i.info.autoReset=!1,i.setClearColor(10457985,1),this.post=new ga,this.bridge=new ga,this.bridgeColor=new Be(1,1,{depthBuffer:!1}),this.cam=new li(54,1,.014,260),this.assets=e,this.assets.dummyDepth=new Ei(1,1,ui),this.assets.dummyDepth.compareFunction=ps,this.depthFallback=new Be(1,1,{depthTexture:this.assets.dummyDepth}),i.setRenderTarget(this.depthFallback),i.clear(),i.setRenderTarget(null),this.assets.dummy=new sr(new Uint8Array([32,27,22,255]),1,1),this.assets.dummy.needsUpdate=!0,this.targets=[],this.mirrors=[],this.rooms={};for(let n in pp)this.rooms[n]=new hu(n,this.assets);this.shadowMat=new qr({side:we,colorWrite:!1}),this.options={level:2,grade:!0,beams:!0,bloom:!0,dof:!1,focus:4,lamp:!1},this.size={w:1,h:1},this.pass=0}async prepareOptics(){await this.gl.compileAsync(this.rooms.E.scene,this.cam)}resize(t,e){let i=this.options.level<this.lastLevel,n=t<.851*(this.allocatedW||0)||e<.851*(this.allocatedH||0);if(i||n){this.rooms.E.prism?.free();for(let r of[...this.targets,...this.mirrors])r?.dispose();this.targets.length=this.mirrors.length=0,this.bridge.resize(1,1),this.bridgeColor.setSize(1,1);for(let r of this.post.temporal.targets)r.setSize(1,1);this.post.temporal.forget(),this.allocatedW=this.allocatedH=0}this.allocatedW=Math.max(this.allocatedW||0,t),this.allocatedH=Math.max(this.allocatedH||0,e),this.lastLevel=this.options.level,(t!==this.size.w||e!==this.size.h)&&this.gl.setSize(t,e,!1),this.size={w:t,h:e},this.post.resize(t,e)}shade(t,e=!1){let i={C:[3072,40,38,R(0,5,0)],N:[3072,68,99,R(0,7,-2)],O:[2048,32,32,R(0,4,0)],F:[1536,83,83,R(0,4,0)],E:[2560,41,43,R(0,4.74,0)],G:[2048,33,36,R(0,3.45,0)]}[t.id];if(!i||t.dormant)return;let[n,r,o,l]=i,a=Math.min(n,this.gl.capabilities.maxTextureSize,this.smallScreen?2048:4096);if(!t.shadow){let h=new Ei(a,a,ui);h.compareFunction=ps,h.minFilter=Ve,h.magFilter=Ve,t.shadow=new Be(a,a,{depthTexture:h,format:Jn}),t.sunCam=new us(-r/2,r/2,o/2,-o/2,.1,194),t.sunCam.position.copy(l).addScaledVector(t.sun,89),t.sunCam.lookAt(l),t.sunCam.updateMatrixWorld(),t.u.uShadowVP.value.multiplyMatrices(t.sunCam.projectionMatrix,t.sunCam.matrixWorldInverse),t.u.uTexel.value=1/a,t.u.uSunDepth.value=h}let c=[];t.scene.traverse(h=>{h.visible&&(h.userData.cast===!1||h.userData.range)&&(c.push(h),h.visible=!1)}),this.gl.setRenderTarget(t.shadow),lu(this.gl,t,t.sunCam,this.shadowMat),t.u.uHasShadow.value=1;for(let h of c)h.visible=!0;this.gl.setRenderTarget(null)}surroundings(t){if(t.env||t.dormant)return;let e={C:[0,2.45,-1],N:[0,3,-6],O:[0,4.91,0],F:[1,3,1]}[t.id]||[0,1.74,0],i=new Os(t.id.startsWith("R")?64:128,{generateMipmaps:!0,minFilter:on}),n=new fs(.09,202,i);n.position.set(...e);for(let o of t.gates)o.plate.visible=!1;t.u.uCut.value.copy(Yi),t.u.uCut2.value.copy(Yi),t.u.uHasMirror.value=0,t.u.uMirror.value=this.assets.dummy;let r=(t.activeGlass||[]).filter(o=>o.visible);for(let o of r)o.visible=!1;n.update(this.gl,t.scene);for(let o of r)o.visible=!0;if(t.env=i,t.u.uEnv.value=i.texture,t.u.uHasEnv.value=1,t.id==="C"){let o=new Os(this.smallScreen?192:384,{generateMipmaps:!0,minFilter:on}),l=new fs(.036,190,o);l.position.copy(ye),l.position.y+=.121,l.update(this.gl,t.scene),t.lens=o,t.u.uLens.value=o.texture}}init(){for(let t of Object.values(this.rooms))t.apertures();this.rooms.C.pool()}target(t,e,i=!1){let n=i?this.mirrors:this.targets,r=i?this.stat.mirrors++:this.stat.views++,o=h=>Math.max(64,Math.ceil(h/128)*128),l=o(t),a=o(e),c=n[r];return c?(c.width<l||c.height<a)&&c.setSize(Math.max(c.width,l),Math.max(c.height,a)):c=n[r]=new Be(l,a,i?{generateMipmaps:!0,minFilter:on}:{}),i||(c.usedW=Math.max(32,Math.ceil(t)),c.usedH=Math.max(32,Math.ceil(e)),c.viewport.set(0,0,c.usedW,c.usedH),c.scissor.copy(c.viewport),c.scissorTest=!0),c}allocations(){let t=[this.depthFallback,this.post.hd,this.post.low,...this.post.temporal.targets,this.bridge.hd,this.bridge.low,this.bridgeColor,this.conservation,...this.mirrors,...this.targets];for(let e of Object.values(this.rooms))t.push(e.shadow,e.env,e.lens);return t.push(this.instrumentShadow),t.filter(Boolean)}contextLost(){this.rooms.E.prism?.free();for(let t of this.allocations())t.dispose();this.post.temporal.forget(),this.bridge.temporal.forget(),this.targets.length=this.mirrors.length=0;for(let t of Object.values(this.rooms))t.env=t.lens=null,t.u.uHasEnv.value=0,t.u.uEnv.value=t.u.uLens.value=null,t.u.uHasMirror.value=0,t.u.uMirror.value=this.assets.dummy}contextReady(){this.gl.setClearColor(10457985,1),this.gl.setRenderTarget(this.depthFallback),this.gl.clear(),this.gl.setRenderTarget(null);for(let t of Object.values(this.rooms))this.shade(t);for(let t of Object.values(this.rooms))this.surroundings(t)}framebufferMiB(){let t=this.allocations(),e=this.rooms.E.prism?.buffer?.image,i=e?e.width*e.height*4:0;for(let n of t){if(!n)continue;let r=n.width*n.height,o=n.texture.format===Jn?1:4;i+=r*(n.isWebGLCubeRenderTarget?6:1)*(o*(n.texture.generateMipmaps?4/3:1)+(n.depthBuffer?4:0))}return+(i/1048576).toFixed(1)}filled(t,e){let i=new vt().multiplyMatrices(e.inv,t.matrixWorld),n=R().setFromMatrixPosition(i),r=t.projectionMatrix.elements;for(let o of[-1,1])for(let l of[-1,1]){let a=R((o+r[8])/r[0],(l+r[9])/r[5],-1).transformDirection(i);if(a.z>-1e-5)return!1;let c=Math.max(0,-n.z/a.z),h=n.x+a.x*c,u=n.y+a.y*c;if(Math.abs(h)>e.width*.5-.049||u<.062||u>e.height-.047)return!1}return!0}frame(t,e,i,n=0,r=null,o=!1,l=Yi,a=Yi,c=0){let h=this.options,u=h.level;this.stat.depth=Math.max(this.stat.depth,n),(!t.shadow||t.redrawSun)&&!t.id.startsWith("R")&&(this.shade(t),t.redrawSun=!1),(t.id==="E"||t.id==="G")&&!t.env&&this.surroundings(t);let f=t.u,d=new vt().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p=[],x=i.usedW||i.width,m=i.usedH||i.height;this.stat.pixels+=x*m;let g=o?1:u>=1?4:2,y=u===3?15:u>0?10:6;if(n<g&&this.stat.views<y){for(let C of t.gates){if(!C.enabled||C===r||C.side(e.position)<-1e-8||!C.open||C.maxDistance&&(o||n>0||C.center.distanceTo(e.position)>C.maxDistance)||r&&C.corners.every(L=>r.side(L)<-.001))continue;let E=C.side(e.position)<12e-5&&C.contains(e.position,-1e-4)?Zc:Jd(C,d,x,m);!E||E.sx*E.sy*x*m<20||p.push({g:C,b:E,area:E.sx*E.sy*x*m})}p.sort((C,E)=>E.area-C.area)}for(let C of p){if(this.stat.views>=y)break;let{g:E,b:L}=C,F=E.side(e.position);if(n===0&&!o&&!r&&!E.optical&&C===p[0]&&u>0&&F<1.87&&L.sx*L.sy>.17){let z=(1-wt(.33,1.87,F))*wt(.17,.69,L.sx*L.sy),$=Bc(e,E,Zc);this.bridge.resize(x,m),this.bridgeColor.setSize(x,m),this.frame(E.out.room,$,this.bridge.hd,0,E.out,!1,cu(E.out.plane),Yi,c^E.flip),this.bridge.run(this.gl,E.out.room,$,this.options,this.bridgeColor,z),C.texture=this.bridgeColor.texture,C.b=Zc,C.lit=z,this.stat.bridge=!0,this.stat.views++,this.stat.depth=Math.max(this.stat.depth,1);continue}let P=n?.72:u===0?.71:u===1?.9:1,k=Bc(e,E,L),G=this.target(Math.min(x,this.size.w)*L.sx*P,Math.min(m,this.size.h)*L.sy*P);this.frame(E.out.room,k,G,n+1,E.out,o,cu(E.out.plane),Yi,c^E.flip),C.texture=G.texture,C.storage=Bn(G.usedW/G.width,G.usedH/G.height,.5/G.width,.5/G.height)}let b=null,_=null,w=!o&&e.position.y>t.flat+.01&&(n===0&&(t.id==="C"||u>=2&&t.id==="O")||t.id==="C"&&n===1&&x*m>(u===3?58e3:178e3)&&u>=1&&this.stat.mirrors<2),A=w&&e.position.y>.036&&p.some(({g:C,texture:E})=>!!E&&C.up.y>.999999&&C.base.y>=0&&this.filled(e,C));if(w&&!A){let C=t.flat,E=e.position.clone();E.y=2*C-E.y;let L=e.getWorldDirection(R());L.y*=-1;let F=Gt.clone().applyQuaternion(e.quaternion);F.y*=-1;let U=new li;U.position.copy(E),U.up.copy(F),U.lookAt(E.clone().add(L)),U.near=e.near,U.far=e.far,U.aspect=e.aspect,U.projectionMatrix.copy(e.projectionMatrix),U.projectionMatrix.elements[8]*=-1,U.projectionMatrixInverse.copy(U.projectionMatrix).invert(),U.updateMatrixWorld();let P=n===0?[.34,.46,.65,.9][u]:.48;b=this.target(x*P,m*P,!0),this.frame(t,U,b,n,null,!0,Yi,Bn(0,1,0,-C-.001),c),f.uMirrorVP.value.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse)}if(t.inverted&&!o&&!n&&e.position.y<t.upper.position.y-.01){let C=t.upper.position.y,E=e.position.clone(),L=e.getWorldDirection(R()),F=Gt.clone().applyQuaternion(e.quaternion);E.y=2*C-E.y,L.y*=-1,F.y*=-1;let U=new li;U.position.copy(E),U.up.copy(F),U.lookAt(E.clone().add(L)),U.near=e.near,U.far=e.far,U.aspect=e.aspect,U.projectionMatrix.copy(e.projectionMatrix),U.projectionMatrix.elements[8]*=-1,U.projectionMatrixInverse.copy(U.projectionMatrix).invert(),U.updateMatrixWorld();let P=[.316,.404,.574,.823][u];_=this.target(x*P,m*P,!0),this.frame(t,U,_,n,null,!0,Yi,Bn(0,-1,0,C-.001),c),t.upper.material.uniforms.uMirrorVP.value.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse)}for(let C of t.gates)C.plate.visible=!1;for(let{g:C,b:E,texture:L,lit:F=0,storage:U}of p){if(!L)continue;C.plate.visible=!0;let P=C.plate.material.uniforms;U?P.uStorage.value.copy(U):P.uStorage.value.set(1,1,0,0),P.uPrepared.value=F,P.uView.value=L,P.uBox.value.set(E.cx,E.cy,E.sx,E.sy);let k=new vt().multiplyMatrices(C.inv,e.matrixWorld),G=e.projectionMatrix.elements,z=new jt().set(1/G[0],0,G[8]/G[0],0,1/G[5],G[9]/G[5],0,0,-1);P.uEye.value.setFromMatrixPosition(k),P.uRay.value.setFromMatrix4(k).multiply(z);let $=C.m.clone().transpose();P.uClipA.value.copy(l).applyMatrix4($),P.uClipB.value.copy(a).applyMatrix4($),P.uSize.value.z=.5-.5*G[10],P.uSize.value.w=.5*G[14]}if(t.lake&&(t.lake.visible=!o),t.upper){t.upper.visible=t.inverted&&!o;let C=t.upper.material.uniforms;C.uMirror.value=_?_.texture:this.assets.dummy,C.uHasMirror.value=_?1:0}f.uCut.value.copy(l),f.uCut2.value.copy(a),f.uMirror.value=b?b.texture:this.assets.dummy,f.uHasMirror.value=b?1:0,f.uQuality.value=u;let v=ot(Math.sqrt(m*Math.abs(e.projectionMatrix.elements[5])/2160),.4,1.67)*[.62,.87,1,1.07][u];f.uLod.value=13.4*v;for(let C of t.small){let E=C.geometry.boundingSphere,L=E.center.distanceTo(e.position)-E.radius;C.visible=L<C.userData.range*v}for(let C of t.partial)C.onEye?.(e,o,n);e.layers.mask=1|2<<c,this.gl.setRenderTarget(i);let M=t.prism;M&&n===0&&!o&&t.instruments&&M.prepare(x,m,e,u),this.gl.render(t.scene,e),M&&M.stop(),this.stat.passes++}lamp(t,e){for(let d of Object.values(this.rooms))d.u.uLamp.value=0;if(!this.options.lamp)return;let i=t.u,n=e.position,r=e.getWorldDirection(R()),o=n.clone().addScaledVector(r,1.39),l=.856,a=!1;for(let d of t.studies||[]){let p=R(...d.p).add(R(0,d.id==="winch"?1.2:1.104,.04)),x=R().subVectors(p,n),m=x.length(),g=x.normalize().dot(r),y=m<.82?1.5-m*.1:g-.002*m;y>l&&(l=y,o.copy(p),a=d.id==="fossil")}let c=R().copy(r).setY(0);c.lengthSq()<1e-6&&c.set(-1,0,.2),c.normalize().applyAxisAngle(Gt,a?2.149:-.681).setY(a?.37:.291).normalize();let h=this.smallScreen?768:1536;if(!this.conservation){let d=new Ei(h,h,ui);d.compareFunction=ps,d.minFilter=d.magFilter=Ve,this.conservation=new Be(h,h,{depthTexture:d,format:Jn}),this.lowSun=new us(-1.21,1.21,1.21,-1.21,.018,4.13)}let u=this.lowSun;u.position.copy(o).addScaledVector(c,2.05),u.lookAt(o),u.updateMatrixWorld(),i.uRakingVP.value.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse),i.uRake.value.copy(c),i.uTarget.value.copy(o),i.uRakingDepth.value=this.conservation.depthTexture;let f=[];t.scene.traverseVisible(d=>{d.isMesh&&(d.userData.cast===!1&&!d.userData.range||d===t.sky||d.name==="The pool")&&(f.push(d),d.visible=!1)});for(let d of t.small)d.visible=!0;this.gl.setRenderTarget(this.conservation),lu(this.gl,t,u,this.shadowMat),this.gl.setRenderTarget(null);for(let d of f)d.visible=!0;i.uLamp.value=1}draw(t,e="centre"){let i=this.cam,n=this.rooms[t.room],{w:r,h:o}=this.size;i.position.copy(t.p),i.quaternion.copy(t.q),i.aspect=r/o;let l=(t.fov||54)*Math.PI/360;i.fov=360/Math.PI*Math.atan(Math.tan(l)*ot(Math.pow(1.68/i.aspect,.59),.95,1.84)),i.near=t.near||.012,i.updateProjectionMatrix(),i.updateMatrixWorld(),this.post.temporal.jitter(i,r,o,e);let a=this.gl;a.info.reset(),this.pass++,this.stat={views:0,depth:0,passes:0,mirrors:0,pixels:0,filter:e},this.lamp(n,i);let c=this.rooms.F;(n.id==="F"||n.id==="O"||n.id==="N")&&c.shadowKey!==c.fourthKey&&(this.pass%2===0||n.id!=="F"||e==="still"||!c.shadowAngles||c.fourthAngles.some((f,d)=>Math.abs(f-c.shadowAngles[d])>.006))&&(this.shade(c,!0),c.shadowKey=c.fourthKey,c.shadowAngles=c.fourthAngles),this.options.focus=t.focus||4;let h=n.gates.find(f=>f.open&&f.enabled&&f.side(i.position)>=-1e-8&&!f.optical&&f.side(i.position)<.192&&f.contains(i.position,.046)&&i.position.distanceToSquared(n.u.uBall.value)>.21&&this.filled(i,f));if(h){let f=Bc(i,h,Zc),d=h.out.room;this.frame(d,f,this.post.hd,0,h.out,!1,cu(h.out.plane),Yi,t.sheet^h.flip),this.post.run(a,d,f,this.options),this.stat.promoted=h.id,this.stat.views++,this.stat.depth=Math.max(this.stat.depth,1)}else this.frame(n,i,this.post.hd,0,null,!1,Yi,Yi,t.sheet||0),this.post.run(a,n,i,this.options);let u=a.info;return Object.assign(this.stat,{mp:Math.round(this.stat.pixels*1e-4)*.01,calls:u.render.calls,triangles:u.render.triangles,tex:u.memory.textures,geo:u.memory.geometries,programs:u.programs.length}),this.stat}};var c3={C:[[-13.45,-.14,-15.6],[13.45,18.75,15.6],[62,44,72]],N:[[-16.5,0,-45],[16.5,26,41],[48,40,128]],O:[[-12,0,-12],[12,18,12],[40,32,40]]};async function mp(s){let t=c3[s.id];if(!t)return;let[e,i,n]=t,[r,o,l]=n,a=new Image;a.src=Dc(s.id+"-light.jpg");try{await a.decode()}catch{return}let c=document.createElement("canvas");c.width=a.width,c.height=a.height;let h=c.getContext("2d",{willReadFrequently:!0});h.drawImage(a,0,0);let u=h.getImageData(0,0,a.width,a.height).data,f=new Uint8Array(r*o*l*8);for(let p=0;p<2*l;p++){let x=p%8*r,m=(p>>3)*o;for(let g=0;g<o;g++){let y=((g+m)*a.width+x)*4;f.set(u.subarray(y,y+r*4),(p*o+g)*r*4)}}let d=new Gr(f,r,o,l*2);d.format=an,d.type=Wi,d.minFilter=d.magFilter=Ve,d.generateMipmaps=!1,d.needsUpdate=!0,s.u.uField.value=d,s.u.uMapMin.value.fromArray(e),s.u.uMapSize.value.fromArray(i).sub(s.u.uMapMin.value),s.u.uCell.value.set(1/r,1/o,1/l),s.u.uBaked.value=1}var Ot=[-1,1];function hn(s,t,e){s.turn(t.m,()=>e(s,t.width,t.height))}function gp(s,t,e,i,n=.08){s.drum(t,e,i,n,.009,V,.002,24),s.drum(t,e+.008,i,n*.85,.005,D,.001,24);for(let r=0;r<4;r++)s.local(t,e,i,rt*r+.48,()=>{s.drum(n*.66,.013,0,n*.105,.0034,V,7e-4,12),s.local(n*.66,.0164,0,s.rng()*j,()=>s.box(0,0,0,n*.17,5e-4,.002,Ze))})}function Ke(s,t,e,i,n,r=60,o=.09,l=D,a=0,c=Lt){for(let h=0;h<r;h++)s.local(t,e,i,a+(c-a)*h/r,()=>{let u=n*o*(h%5?.45:1);s.box(0,0,n-u*.5,h%5?.0028:.005,.0017,u,l)})}function uu(s,t,e,i,n=.91){s.lathe(t,e,i,[[.072,0],[.072,.025],[.053,.044],[.053,.077],[.039,.09],[.032,.18],[.023,n-.162],[.039,n-.14],[.039,n-.1],[.024,n-.08],[.028,n-.04],[.048,n-.026],[.04,n]],V,14),s.drum(t,e+.089,i,.043,.012,D,.002,16),s.drum(t,e+n-.14,i,.044,.014,D,.002,16)}function Ms(s,t,e,i=4,n=.91){let r=ki(t),o=ki(e);for(let l=0;l<=i;l++){let a=r.clone().lerp(o,l/i);uu(s,a.x,a.y,a.z,n)}for(let[l,a,c]of[[n,.044,D],[n-.105,.013,V],[n*.27,.011,V]])s.rod(r.clone().addScaledVector(Gt,l),o.clone().addScaledVector(Gt,l),a,c,12)}function Vi(s,t,e=mt,i=!0){hn(s,t,(n,r,o)=>{let l=r/2;for(let a of Ot)if(n.box(a*(l+.31),o/2,0,.62,o,.76,e,.032),n.box(a*(l+.089),o/2,0,.17,o,.854,e===mt?ut:ht,.011),n.box(a*(l+.016),o/2,0,.032,o,.883,D,.004),n.box(a*(l+.225),o/2,.395,.019,o,.033,D,.003),i){for(let c=0;c<5;c++)n.box(a*(l+.309+c*.052),o/2,.382,.014,o-.42,.026,V);for(let c of[0,o-.21])n.box(a*(l+.398),c+.105,0,.49,.21,.878,e,.017);for(let c=0;c<3;c++)n.box(a*(l+.448),.21+.023*c,.424,.32,.01,.13,D,.003)}n.box(0,o+.285,0,r+1.27,.57,.82,e,.024),n.box(0,o+.637,0,r+1.47,.13,.94,e,.012),n.box(0,o+.02,0,r+.076,.04,.89,D,.005),n.box(0,o+.502,.412,r+1.25,.017,.012,D),n.box(0,.003,0,r,.008,.4,V,.002);for(let a of Ot)n.box(0,.008,a*.184,r,.005,.012,D);i&&n.orient([0,o+.29,.424],dt(Ft,rt),()=>{n.drum(0,0,0,.213,.026,V,.008,32),n.ring(0,.026,0,.185,.008,D,44);for(let a=0;a<4;a++)n.local(0,.027,0,a*j/4,()=>n.box(0,0,0,.207,.007,.207,a%2?D:ut,.003));n.ball(0,.04,0,.047,.022,.047,ft,16)})})}function Ue(s,t,e,i,n,r,o=lt,l=36,a=1){let c=n*1.3;s.box(t,e+.13*n,i,c*2,.26*n,c*2,ut,.026),s.box(t,e+.358*n,i,c*1.86,.196*n,c*1.86,o,.019);let h=[[1.22,.45],[1.22,.54],[1.15,.61],[1.11,.64],[1.055,.7],[1.028,.76],[1.028,.84],[1,.88]];s.lathe(t,e,i,h.map(([p,x])=>[p*n,x*n]),o,l),s.drum(t,e+n*.81,i,1.047*n,n*.034,D,.002,l);let u=e+.88*n,f=e+r-1.36*n,d=Math.max(1,Math.floor((f-u)/2.1));for(let p=0;p<d;p++){let x=p/d,m=(p+1)/d,g=(f-u)/d,y=a===0?0:.004,b=n*(1-x*.095),_=n*(1-m*.095);s.lathe(t,u+g*p,i,[[b-y,0],[b,y],[_,g-y],[_-y,g]],o,l),p&&s.lathe(t,u+g*p,i,[[b-y,-.003],[b-y,.003]],Ze,l)}s.lathe(t,f,i,[[.905,0],[.95,.038],[.95,.123],[.92,.145],[.92,.33],[1.01,.365],[1.095,.53],[1.29,.76],[1.31,.8],[1.31,.91]].map(([p,x])=>[p*n,x*n]),o,l),s.drum(t,f+.259*n,i,.93*n,.049*n,V,.003,l),s.box(t,e+r-.345*n,i,2.69*n,.24*n,2.69*n,o,.018),s.box(t,e+r-.105*n,i,2.86*n,.21*n,2.86*n,o,.018)}function Mi(s,t,e,i,n,r=.9,o=.53,l=lt,a=19){s.arch(t,e,i,n+.036,n+o-.016,r-.056,0,j,Ze,32);for(let c=0;c<a;c++){let h=c===(a-1)/2;s.arch(t,e,i,n-(h?.04:0),n+o+(h?.12:0),r+(h?.12:0),j*c/a+.002,j*(c+1)/a-.002,h?ht:l,Math.max(2,Math.ceil(42/a)))}for(let c of Ot)s.arch(t,e,i+c*r*.48,n+o+.006,n+o+.111,.155,0,j,l,48)}function gi(s,t,e,i,n,r,o,l,a=lt,c=.012,h=!0){let u=Math.max(1,Math.round((e-t)/o)),f=Math.max(1,Math.round((n-i)/l)),d=(e-t)/u,p=(n-i)/f;h&&s.box((t+e)*.5,r-.135,(i+n)*.5,e-t,.224,n-i,Ze);for(let x=0;x<u;x++)for(let m=0;m<f;m++)s.box(t+d*(x+.5),r-.068,i+p*(m+.5),d-.005,.136,p-.005,typeof a=="function"?a(x,m):a,c)}function Ri(s,t,e,i,n,r=D){for(let[o,l]of[[1,.012],[.968,.004],[.846,.008],[.32,.012]])s.ring(t,e,i,n*o,l,r,80,5);Ke(s,t,e,i,n*.95,96,.09,r);for(let o=0;o<16;o++)s.local(t,e+.003,i,o*j/8,()=>{let l=n*(o%2?.46:.814);s.tri([0,0,0],[-n*.052,0,n*.2],[0,0,l],V,[0,1,0]),s.tri([0,0,0],[0,0,l],[n*.052,0,n*.2],r,[0,1,0])})}var Aa=[[0,-.48],[.51,-.51],[.74,-.35],[.95,-.42],[1.16,-.28],[1.25,-.19],[1.52,-.23],[1.68,-.13],[1.87,-.16],[2.08,.04],[2.4,.1],[2.54,.31],[2.94,.34],[3.21,.21],[3.98,.37],[4.67,.65],[5.1,.53],[5.39,.58],[5.75,.27],[6.2,.2],[6.53,.37],[6.77,.09],[7.36,.25],[8.3,.68],[8.76,.62],[9.12,.39],[9.53,.49],[10,.22]];function jc(s=Aa,t=188,e=.022,i=28,n=.815){let r=Ye(i),o=[];for(let c=1;c<s.length;c++){let[h,u]=s[c-1],[f,d]=s[c],p=Math.max(2,Math.round(t*Math.hypot(f-h,d-u)/(s.at(-1)[0]-s[0][0]+1)));for(let x=0;x<p;x++){let m=x/p,g=Ct(h,f,m),y=Ct(u,d,m)+(x?(r()-.5)*e:0);o.push(R(n*Z(y),g,n*ct(y)))}}let[l,a]=s.at(-1);return o.push(R(n*Z(a),l,n*ct(a))),o}function $c(s,t,e,i,n=10,r=.815){let o=n/10;s.local(t,e,i,0,()=>{s.box(0,.035,0,2.2,.07,2.2,ut,.014),s.drum(0,.07,0,r+.15,.096,ut,.011,80),s.drum(0,.166,0,r+.096,.026,D,.0024,80),s.drum(0,.192,0,r+.062,.075,ut,.009,80);for(let a=0;a<6;a++){let c=.267+a*(n-.267)/6,h=.267+(a+1)*(n-.267)/6;s.lathe(0,c,0,[[r-.004,0],[r,.006],[r,h-c-.006],[r-.004,h-c-.001]],mt,96),a&&s.lathe(0,c-.008,0,[[r-.004,0],[r-.004,.015]],V,96)}let l=[[Aa,.029,31],[[[1.52,-.23],[1.71,-.44],[1.745,-.59],[1.88,-.89],[1.85,-1.17],[2.02,-1.36],[2.2,-1.84],[2.32,-1.91],[2.38,-2.07],[2.46,-2.45],[2.7,-2.69],[2.82,-2.94],[2.73,-3.3],[2.79,-3.7],[3.04,-4]],.019,44],[[[1.74,-.59],[1.93,-.64],[2.016,-.81],[2.247,-.75],[2.308,-.79]],.008,5],[[[2.46,-2.45],[2.69,-2.4],[2.81,-2.53],[2.99,-2.42]],.009,19],[[[2.54,.31],[2.64,.58],[2.8,.64],[3.24,.98],[3.44,1.37],[3.51,1.4],[3.91,2.5],[4.25,2.73]],.013,26],[[[6.77,.09],[6.97,-.38],[7.3,-.49],[7.68,-1.02],[7.93,-1.16],[8.44,-2.22]],.019,24],[[[1.16,-.28],[1.18,-.12],[1.24,-.1],[1.26,.018],[1.31,.05]],.004,1]];for(let[a,c,h]of l){let u=jc(a,a===Aa?437:159,a===Aa?.014:.009,h,r).map(w=>R(w.x,w.y*o,w.z)),f=Ye(h+31),d=[],p=[];for(let w=1;w<u.length;w++){let A=u[w-1],v=u[w],M=Math.max(1,Math.ceil(A.distanceTo(v)/.0069));for(let C=0;C<M;C++){let E=A.clone().lerp(v,C/M);C&&E.applyAxisAngle(Gt,(f()-.5)*.0025),p.push(E)}}p.push(u.at(-1));let x=[-1.137,-1.028,-.943,-.852,-.692,-.468,-.182,.173,.386,.659,.848,.955,1.024,1.142],m=[.09,.156,.331,.586,.771,.884,.959,1,.936,.781,.538,.316,.169,.077],g=1;for(let w=0;w<p.length;w++){let A=p[w],v=R(A.x,0,A.z).normalize(),M=p[Math.min(p.length-1,w+3)].clone().sub(p[Math.max(0,w-3)]).normalize(),C=R().crossVectors(M,v).normalize(),E=w/(p.length-1),L=a===Aa?1:1-.864*E;g=Ct(g,.66+.6*f(),.169);let F=c*(.793+.077*ct(w*.207)+.071*ct(w*.084)+.07*f())*L*g,U=.0012+F*(.134+.021*f()),P=x.map((k,G)=>{let z=r+32e-5+m[G]*U*(.911+.132*f()),$=A.clone().addScaledVector(C,(k+.052*(f()-.5))*F),Y=R($.x,0,$.z).normalize().multiplyScalar(z);return Y.y=$.y,Y});d.push(P)}let y=(w,A)=>d[ot(w,0,d.length-1)][ot(A,0,x.length-1)],b=(w,A)=>{let v=y(w+1,A).clone().sub(y(w-1,A));return y(w,A+1).clone().sub(y(w,A-1)).cross(v).normalize().toArray()};s.id=f();let _=null;for(let w=0;w<p.length;w++){let A=d[w].map((v,M)=>[v.toArray(),b(w,M),{}]);if(_)for(let v=0;v<x.length-1;v++){let M=v===0||v===12?Ze:v===1||v===11?V:Xi,C=(P,k)=>P[k][2][M]??=s.vert(P[k][0],P[k][1],M,k<2||k>11?.71:1,x[k]),E=C(_,v),L=C(A,v),F=C(_,v+1),U=C(A,v+1);s.idx.push(E,F,L,L,F,U)}_=A}}for(let[a,c]of[[1,[[1.17,-.298],[1.209,-.42],[1.27,-.485],[1.241,-.59],[1.319,-.682],[1.311,-.707]]],[2,[[1.69,-.441],[1.63,-.461],[1.59,-.517],[1.55,-.509],[1.47,-.58]]],[3,[[2.69,-2.403],[2.718,-2.314],[2.666,-2.281],[2.703,-2.17]]],[4,[[1.365,-.217],[1.397,-.111],[1.438,-.073],[1.442,.036],[1.483,.052],[1.498,.097]]]]){let h=jc(c,182,.009,82+a,r+3e-4).map(u=>R(u.x,u.y*o,u.z));s.line(h,(u,f)=>.00237-.00212*u/f,a===1||a===4?ft:V,5)}})}function Qc(s,t,e,i,n=1.94,r=.48,o=.21,l=!0){let a=Ye(294);s.local(t,e,i,0,()=>{let c=l?258:46,h=n*.5,u=r*.5,f=l?23:4,d=[],p=[],x=[[-1,0],[-.522,0],[-.463,.023],[-.438,.063],[-.389,.061],[-.348,.084],[-.308,.088],[-.228,.071],[-.167,.035],[-.114,.046],[-.059,.029],[.012,.017],[.063,0],[1,0]];function m(v){let M=Math.max(1,x.findIndex(U=>U[0]>=v)),[C,E]=x[M-1],[L,F]=x[M];return Ct(E,F,ot((v-C)/(L-C)))}let g=(v,M,C)=>{let E=Math.imul(v,374761393)+Math.imul(M,668265263)+Math.imul(C,982451653);return E=Math.imul(E^E>>>13,1274126177),((E^E>>>16)>>>0)/4294967296},y=(v,M,C)=>{let E=1e6,L=1e6,F=0,U=Math.floor(v),P=Math.floor(M);for(let G=U-1;G<=U+1;G++)for(let z=P-1;z<=P+1;z++){let $=v-G-.075-.85*g(G,z,C),Y=M-z-.075-.85*g(G,z,C+9),Q=$*$+Y*Y;Q<E?(L=E,E=Q,F=$*(g(G,z,C+3)-.5)+Y*(g(G,z,C+17)-.5)):L=Math.min(L,Q)}return Math.min(1,Math.sqrt(L)-Math.sqrt(E))*(.741+F)-.217},b=v=>l?v<29?Ct(-1,-.587,v/29):v<211?Ct(-.587,.081,(v-29)/182):Ct(.081,1,(v-211)/(c-211)):Ct(-1,1,v/c);for(let v=0;v<=c;v++){let M=b(v),C=M*h,E=-.0122*Math.cos(M*1.57)**4,L=d[v]=[];for(let F=0;F<=f;F++){let U=F/f,P=Z(j*U),k=m(M+.017*U+.026*U*U),G=wt(.001,.048,k),z=.0087+k;U+=P*G*(a()-.5)*.022;let $=U*(.074+.629*k),Y=M+.011*Z($*61+M*15)+.0012*Z(M*124+14*$),Q=.0143*y(Y*19+28,$*20+M*6,42)-.0077*y(M*48-7,$*49,1),at=.00453*y((.924*M+.369*$)*93,(.924*$-.369*M)*101,27),Ut=z+G*(Q+at+.00152*(a()-.5)),Yt=G*P*((a()-.5)*.0036+.0058*y(M*36-$*10,$*44,103)),tt=[C+P*G*(a()-.5)*.00245,E-Ut*(1-U)**1.172+Yt,u-.917*Ut*U**1.291+Yt*.49];L.push(tt)}}let _=(v,M)=>R(...d[ot(v,0,c)][ot(M,0,f)]),w=d.map((v,M)=>v.map((C,E)=>{let L=_(M+1,E).sub(_(M-1,E)),F=_(M,E+1).sub(_(M,E-1));return L.cross(F).normalize()})),A=(v,M,C,E,L,F,U)=>{let P=R(...M).sub(R(...v)).cross(R(...C).sub(R(...v))).normalize(),k=U===ht?.77:.31+.387*a(),G=(z,$)=>{let Y=P.clone().lerp($,k).normalize(),Q=U===Vs?.866+.117*a():1;return s.vert(z,Y.toArray(),U,Q)};if(s.idx.push(G(v,E),G(M,L),G(C,F)),l&&U===Vs&&a()>.901){let z=.072+.783*a(),$=(1-z)*a();p.push(v.map((Y,Q)=>Y*z+M[Q]*$+C[Q]*(1-z-$)))}};for(let v=1;v<=c;v++){let M=d[v],C=d[v-1],E=C[f][0],L=M[f][0],F=w[v-1],U=w[v];for(let P=1;P<=f;P++){let k=C[P-1],G=M[P-1],z=M[P],$=C[P],Y=F[P-1],Q=U[P-1],at=U[P],Ut=F[P],Yt=P/f,tt=m(b(v)+.017*Yt+.026*Yt*Yt)>.008?Vs:ht;a()>.5?(A(k,G,$,Y,Q,Ut,tt),A(G,z,$,Q,at,Ut,tt)):(A(k,G,z,Y,Q,at,tt),A(k,z,$,Y,at,Ut,tt))}s.quad(C[f],M[f],[L,0,-u],[E,0,-u],ht),s.quad([E,-o,u],[L,-o,u],M[0],C[0],lt)}for(let v of Ot)s.box(v*(h-.002),-o/2-.004,0,.004,o-.012,r-.018,lt);if(s.box(0,-o/2,-u+.002,n,o,.004,lt),s.box(0,-o+.01,0,n,.02,r,lt),l){s.box(.35,-.064,u+.001,.196,.004,.004,V);for(let E=0;E<=20;E++)s.box(.252+.0098*E,-.071-(E%5?.001:.006),u+.001,.0015,E%5?.013:.023,.003,D);for(let E of p){let L=98e-6+a()**3.03*.00121;s.ball(E[0],E[1]+23e-5,E[2]+23e-5,L*1.37,L*.87,L,a()>.127?ht:mi,5,3)}let v=Ye(8457),M=(E,L)=>{let F=ot(d.findIndex(z=>z[f][0]>=E),1,c),U=d[F-1][f],P=d[F][f],k=ot((E-U[0])/(P[0]-U[0])),G=Ct(U[2],P[2],k);return Ct(U[1],P[1],k)*ot((L+u)/(G+u))},C=(E,L,F,U,P,k,G)=>{let z=[],$=E,Y=L,Q=0;for(let at=0;at<k;at++)at&&(Q=.59*Q+(v()-.5)*2.04,$+=F/k+Math.abs(U)*(.29*Q+(v()-.5)*.59)/k,Y+=U/k*(.47+1.06*v())),z.push([$,M($,Y)+P*.17,Y]),G&&(at===5||at===17)&&C($,Y,F*(at===5?-.767:.482),U*.229,P*.472,11,!1);s.line(z,(at,Ut)=>P*Math.pow(1-.962*at/Ut,1.41),mi,5)};for(let[E,L,F,U]of[[92,-.048,-.137,74e-5],[152,.036,-.112,56e-5],[132,.021,-.039,34e-5],[61,-.084,-.045,61e-5]]){let P=d[E][f];C(P[0],P[2],L,F,U,31,E===92||E===152)}}})}function Ea(s,t=!1){let e=t?128:56,i=[[5e-4,-.49],[.0082,-.455],[.0136,-.383],[.0142,-.379],[.0154,-.371],[.0185,-.357],[.0266,-.334],[.045,-.298]];for(let r=1;r<14;r++){let o=r/13;i.push([Ct(.045,.136,o)-.00393*Z(j*o),Ct(-.298,-.132,o)])}let n=[...i,[.154,-.094],[.168,-.063],[.171,-.056],[.175,-.036],[.178,-.018],[.18,.012],[.18,.071],[.17,.087],[.151,.098],[.14,.118],[.105,.151],[.087,.183],[.074,.198],[.074,.21],[.051,.219],[.045,.295],[.032,.302],[.024,.327],[0,.33]];s.lathe(0,0,0,n,ce,e);for(let[r,o,l,a]of[[-.374,.016,.008,ut],[-.081,.164,.012,V],[-.025,.181,.011,V],[.004,.184,.005,ft],[.039,.182,.018,V],[.072,.18,.005,ut],[.162,.107,.013,ft],[.22,.056,.017,V],[.268,.052,.009,ft]])s.drum(0,r,0,o,l,a,.0012,e);for(let r=0;r<60;r++)s.local(0,.021,0,r*Lt/60,()=>{r&&(s.box(0,0,.18,r%5?.00226:.0057,r%5?.015:.028,.00241,r%5?V:ut,t?37e-5:0),t&&r%5===0&&(s.ball(0,.045,.18,.0028,.0028,.00146,ut,12),s.ball(0,.045,.1811,.00172,.00172,.0011,ft,10)))});if(t){for(let[o,l]of[[-.376,.0149],[-.089,.15686],[-.069,.16318],[-.059,.1703],[-.0442,.1736],[-.042,.1739],[-.04,.1744],[-.0362,.1751],[-.031,.176],[-.027,.1766],[-.0102,.1787],[-.008,.179],[-.0053,.1791],[.0021,.1795],[.059,.18],[.063,.1801],[.069,.18],[.081,.174],[.0905,.1648],[.145,.1116],[.183,.0873],[.1976,.0747]])s.ring(0,o,0,l,79e-5,o<-.07?V:o<-.01?ce:ft,112,5);for(let o=0;o<84;o++){let l=Lt*(o+.5)/84,a=(d,p,x=.1825)=>[x*Z(l+d),p,x*ct(l+d)],c=a(-.0296,.0478),h=a(0,.0545),u=a(.0296,.0478),f=a(0,.0411);s.quad(c,h,u,f,D),s.quad(a(-.021,.0478,.1828),a(0,.052,.1828),a(.021,.0478,.1828),a(0,.0436,.1828),V),o%7||s.ball(...a(0,.0478,.1831),.0017,.0023,.0014,ut,8)}for(let o=0;o<96;o++){let l=o*Lt/96,a=(c,h,u)=>[(.048+u)*Z(l+c),h,(.048+u)*ct(l+c)];for(let c of Ot)s.line([a(-c*.037,.238,.00256),a(c*.037,.266,38e-5)],64e-5,ce,4)}let r=(o,l,a=0)=>{let c=(l+.298)/.166,h=-.434+o,u=Ct(.045,.136,c)-.00393*Z(j*c)+14e-5+a;return[u*Z(h),l,u*ct(h)]};for(let o of[[[.018,-.218],[.011,-.209],[.037,-.202],[.031,-.19],[.07,-.186],[.056,-.176],[.119,-.172]],[[.037,-.202],[-.014,-.198],[-.068,-.195],[-.054,-.187],[-.122,-.182]]])s.line(o.map(l=>r(...l)),95e-5,V,5),s.line(o.map(l=>r(...l,75e-5)),42e-5,ft,6);for(let o=0;o<4;o++)s.ball(...r(-.088+o*.071,-.221),.0011,94e-5,96e-5,ut,9)}for(let[r,o]of[[.359,Ft],[.41,Ce]])s.orient([0,r,0],dt(o,rt),()=>s.ring(0,0,0,.036,.0087,V,t?48:24));s.orient([0,.042,.177],dt(Ft,rt),()=>{if(s.drum(0,0,0,.034,.007,V,.002,t?64:24),t){s.drum(0,.005,0,.03,.0028,mt,.0011,56);for(let r of[.0219,.0241,.0291,.033])s.ring(0,.0073,0,r,78e-5,D,52,5);for(let r=0;r<24;r++){let o=r*Lt/24;s.ball(.02641*ct(o),.00779,.02641*Z(o),97e-5,68e-5,97e-5,r%6?ft:He,7)}}s.ball(0,.007,0,.021,.013,.021,On,t?48:20)})}function du(s,t=Un,e=0){let i=new Fi;s.scene.add(i),i.position.copy(t),i.position.y=.78,se(s,"Weighing spindle",o=>Ea(o,s.id==="C"),{group:i,cast:!1});let n=se(s,"Suspension",o=>o.rod([0,0,0],[0,1,0],.005,V,7),{cast:!1}),r=se(s,"Reflected filament",o=>o.rod([0,0,0],[0,1,0],.0018,D,6),{cast:!1});s.bob={rig:i,p:t,twist:e,line:n,silk:r}}function xp(s){let t=Te(s,516,533,578,591),e=Te(s,123,143,222,238)*.37*Z(s*1.37);return{invert:t,swing:e}}function vp(s,t,e=0){let{rig:i,p:n,twist:r,line:o,silk:l}=s.bob,{invert:a}=xp(t),c=e>0?.37*Z((t+e)*1.37)*Ct(Te(t,123,143,222,238),s.id==="C"?.18:1,wt(0,3,e)):xp(t).swing;i.rotation.set(.072*c,r+.44*c,j*a-c*.09,"YXZ"),i.position.set(n.x+c*ct(r),.78+c*c*.12,n.z-c*Z(r));let h=R(0,.44,0).applyQuaternion(i.quaternion).add(i.position),u=s.id==="C"?Qi+.24:4.5,d=R(n.x,Ct(u,ri,a),n.z).clone().sub(h);for(let p of[o,l])p.position.copy(h),p.quaternion.setFromUnitVectors(Gt,d.clone().normalize()),p.scale.y=Math.max(1e-4,d.length());l.position.x+=.005}function yp(s,t=.115){s.ball(0,0,0,t,t,t,D,44);for(let e of[-.27,-.2,.2,.27])s.ring(0,t*e,0,t*Math.sqrt(1-e*e),e===.27||e===-.27?.0016:.0035,mt,56,7);for(let e=0;e<6;e++)s.local(0,0,0,e*Lt/6,()=>{s.orient([0,0,t-.002],dt(Ft,rt),()=>{s.drum(0,0,0,.018,.003,ut,.001,16),s.ring(0,.003,0,.016,.0016,ft,18,5),s.ball(0,.003,0,.009,.004,.009,e?He:ht,12)})})}var qs=[{id:"vernier",name:"The meridian dial",p:[-4.46,0,2.21],detail:[.126,1.114,.184],dir:[.29,.62,.73]},{id:"winch",name:"The tide winch",p:[3.99,0,4.34],detail:[-.135,1.138,.241],dir:[-.62,.33,.74]},{id:"fossil",name:"The quarry sample",p:[-7.52,0,-8.62],detail:[-.092,1.118,.141],dir:[.31,.76,.57]}];function h3(s){s.box(0,.06,0,1.17,.12,1.02,ut,.018),s.box(0,.154,0,1.01,.072,.88,lt,.006),s.box(0,.56,0,.828,.77,.71,mt,.02);for(let t of Ot)s.box(t*.341,.557,.354,.009,.711,.006,D);s.box(0,.918,0,.924,.045,.794,V,.008),s.box(0,.987,0,1.1,.112,.96,lt,.012)}function Kc(s,t,e,i,n,r=0){s.local(t,e,i,r,()=>{s.drum(0,-n*.072,0,n*1.078,n*.098,Ze,1e-4,32),s.drum(0,0,0,n,n*.161,D,n*.043,36),s.ring(0,n*.169,0,n*.945,n*.024,V,42);let o=.083,l=s.id;s.box(0,n*.162,0,1.867*n,.054*n,2*o*n,Ze);for(let a of Ot){let c=[[.084,.314],[.22,.313],[.48,.308],[.71,.297],[.86,.283],[.899,.276],[.922,.251],[.927,.162]],h=[];for(let[u,f]of c){let d=Math.asin(o/u),p=[];for(let x=0;x<=40;x++){let m=Ct(d,j-d,x/40),g=u*ct(m),y=a*u*Z(m),b=[g*n,f*n,y*n],_=R(g*(u>.908?1.5:.093),u>.9225?.067:u>.908?.828:1,y*(u>.908?1.5:.093)).normalize();s.id=g*n;let w=s.vert(b,_.toArray(),Ma,1,y*n);x&&h.length&&s.idx.push(h[x-1].i,w-1,w,h[x-1].i,w,h[x].i),p.push({i:w,pt:b})}if(s.id=l,h.length)for(let x of[0,40]){let[m,g]=[h[x].pt,p[x].pt];s.quad(m,g,[g[0],n*.172,g[2]],[m[0],n*.172,m[2]],V)}else s.quad(p[0].pt,p.at(-1).pt,[p.at(-1).pt[0],n*.172,a*n*o],[p[0].pt[0],n*.172,a*n*o],V);h=p}}})}function fu(s,t,e,i,n){let r=n>.003?64:32,o=n>.003?25:14,l=s.id;for(let a=0;a<=o;a++){let c=2.226*(1-a/o),h=Z(c),u=ct(c);for(let f=0;f<r;f++){let d=Lt*f/r,p=Z(d),x=ct(d),m=1+.013*Z(3*d+.58)*h+.022*ct(2*d)*h,g=t+n*.849*m*h*p,y=i+n*.849*m*h*x,b=e+n*(.269+.715*u),_=R(h*p/.849,u/.715,h*x/.849).normalize();s.id=g*1e3;let w=s.vert([g,b,y],_.toArray(),vs,(b-.00212)*1e3,y*1e3);if(a){let A=f+1===r?w+1-r:w+1;s.idx.push(w-r,A-r,A,w-r,A,w)}}}s.id=l}function u3(s,t,e,i){s.local(t,e,i,.603,()=>{s.box(0,-.002,0,.077,.0044,.054,V,89e-5);let n=.00212;for(let r=0;r<4;r++){let o=(h,u,f)=>[u*Z(h*rt),f,u*ct(h*rt)],l=(h,u)=>[.0378*Math.sign(Z((h+.5)*rt)),u,.0264*Math.sign(ct((h+.5)*rt))],a=(h,u)=>o(h,h%2?.0378:.0264,u);s.tri(a(r,n),l(r,n),o(r,.0196,n),V),s.tri(o(r,.0196,n),l(r,n),o(r+1,.0196,n),V),s.tri(o(r+1,.0196,n),l(r,n),a(r+1,n),V);let c=(h,u,f,d,p)=>s.quad(o(r,h,f),o(r+1,h,f),o(r+1,u,d),o(r,u,d),p);c(.0196,.0187,n,n-45e-5,D),c(.0187,.01675,n-45e-5,36e-5,Ze),c(.01675,.0141,36e-5,n,D),c(.0141,.0123,n,n,V),c(.0123,.0115,n,.00101,Ze),c(.0115,.0108,.00101,n-4e-4,ft),s.tri([0,n-41e-5,0],o(r,.0108,n-41e-5),o(r+1,.0108,n-41e-5),mt,[0,1,0]),s.quad(a(r,n),l(r,n),l(r,4e-5),a(r,4e-5),V),s.quad(l(r,n),a(r+1,n),a(r+1,4e-5),l(r,4e-5),V)}for(let r of Ot){Kc(s,r*.0296,n,0,.00422,r*.987+.051);for(let o=-8;o<=8;o++)s.box(o*.00406,n+23e-6,r*.02257,31e-5,106e-6,o%4===0?.00313:.00129,Ze)}s.orient([0,n-23e-5,0],dt(Gt,.36),()=>s.box(0,0,0,.0042,47e-5,.0042,D)),fu(s,.0091,.00146,.0082,.0078),fu(s,.0151,.00204,.0151,.00184),fu(s,.0187,.0021,.0148,86e-5)})}function f3(s,t){if(t){Ke(s,0,1.097,0,.419,360,.076,Ze);for(let e=0;e<48;e++)s.local(0,1.097,0,e*Lt/48,()=>{s.drum(0,0,.376,e%4?.002:.005,.001,V,2e-4,10),e%4===0&&gp(s,0,0,.377,.009)});u3(s,.126,1.113,.184);for(let e=0;e<5;e++)s.ring(0,1.11,0,.25+.0025*e,48e-5,D,160,4,.35,1.47)}else{s.drum(0,1.043,0,.435,.036,V,.005,80),s.drum(0,1.079,0,.424,.017,D,.002,80),s.drum(0,1.096,0,.364,.013,mt,.003,80),s.ring(0,1.107,0,.357,.006,ft,96),Ri(s,0,1.111,0,.334),s.orient([0,1.11,0],dt(Ce,.98),()=>s.ring(0,0,0,.276,.009,D,80)),s.orient([0,1.11,0],dt(Ft,.73),()=>s.ring(0,0,0,.294,.006,V,80)),s.lathe(0,1.11,0,[[.054,0],[.052,.015],[.033,.023],[.026,.033],[.02,.058],[.008,.193],[.001,.298]],ft,42);let e=s.idx.length;s.local(0,1.118,0,-.4,()=>{s.box(0,0,0,.015,.011,.653,D,.003),s.ball(0,.009,.283,.016,.013,.016,He,20)}),s.drive=[e,s.idx.length]}}function d3(s,t){if(t){for(let l of Ot)Kc(s,l*.199,1.105,.255,.013,-.42*l),Kc(s,l*.152,1.112,.255,.011,l*.819);for(let l=0;l<33;l++)s.box(-.083+l*.0053,1.10557,.253,84e-5,2e-4,l%4===0?.029:.012,V);for(let l=0;l<31;l++)s.orient([-.38+l*84e-5,1.438,0],dt(Ce,rt),()=>s.ring(0,0,0,.068,56e-5,V,32,4));s.ring(-.134,1.1198,.251,.0187,55e-5,V,64);for(let l=0;l<5;l++)s.ring(-.134,1.1214+l*.00275,.251,.0129,69e-5,D,48);let e=R(-.134,1.127,.245),i=R(-.169,1.438,.149),n=i.clone().sub(e).normalize(),r=R().crossVectors(n,Ft).normalize(),o=R().crossVectors(r,n);for(let l=0;l<4;l++){let a=h=>Lt*9.3*h+l*j/2,c=(h,u,f)=>e.clone().lerp(i,h).addScaledVector(r,f*ct(u)).addScaledVector(o,f*Z(u));s.line(Array.from({length:177},(h,u)=>c(u/176,a(u/176),.00576)),.00393,l%2?V:D,8);for(let h=0;h<5;h++){let u=[];for(let f=0;f<=155;f++){let d=f/155*.327,p=a(d),x=Lt*(d*35+h/5);u.push(c(d,p,.00576).addScaledVector(r,.00334*ct(x)).addScaledVector(o,.00334*Z(x)))}s.line(u,.00104,l%2?D:V,5)}}s.local(-.134,1.116,.251,0,()=>Ke(s,0,.0043,0,.0184,48,.108,Ze))}else{for(let i of Ot)s.box(i*.308,1.242,0,.059,.4,.238,V,.017),s.orient([i*.308,1.453,0],dt(Ce,rt),()=>s.drum(0,-.047,0,.141,.094,D,.008,44)),s.orient([i*.233,1.438,0],dt(Ce,rt),()=>s.drum(0,-.013,0,.219,.026,V,.005,56));let e=s.idx.length;s.rod([-.418,1.438,0],[.473,1.438,0],.065,D,32),s.rod([-.226,1.438,0],[.226,1.438,0],.141,ut,48),s.line([[.438,1.438,0],[.438,1.34,.237],[.63,1.34,.237]],.023,D,16),s.rod([.477,1.34,.237],[.643,1.34,.237],.041,mt,24),s.line(Array.from({length:799},(i,n)=>{let r=n/798;return[Ct(-.216,.216,r),1.438+.151*Z(r*Lt*23),.151*ct(r*Lt*23)]}),.00879,D,7),s.drive=[e,s.idx.length],s.box(0,1.07,.255,.481,.054,.134,V,.009),s.box(0,1.101,.255,.438,.009,.105,D,.003),s.rod([-.169,1.438,.149],[-.134,1.104,.251],.0031,V,8),s.drum(-.134,1.105,.251,.028,.008,V,.002,32),s.drum(-.134,1.113,.251,.021,.007,D,.001,32),s.drum(-.134,1.12,.251,.013,.014,V,9e-4,28);for(let i of Ot)s.drum(.152*i,1.106,.255,.017,.006,V,.001,26)}}function p3(s,t){let e=Ye(2873),i=Lt*3.165,n=.135,r=1.1046,o=Math.tanh(n*j),l=R(-.103,r,.018),a=(c,h)=>{let u=.01784*Math.exp(n*c),f=u*o,d=c-1.276,p=19.34*c+.371*c*c+.203*Z(c*1.63)+.223*Z(6*c)+2.15*ct(h)+.417*Z(3*h),x=Math.pow(.5+.5*ct(p),3.91),m=Math.pow(.5+.5*ct(p*4.27+.416*Z(14*h)),6.11),g=.013*Z(67.4*c+3*h)+.009*ct(h*41+c*8.6),y=.968+.111*x+.026*m+g,b=u+f*ct(h)*y;return{p:l.clone().add(R(b*ct(d),f*.84*Z(h)*y-99e-5,b*Z(d))),r:u,b:f,t:d,ridge:x,lamella:m}};if(t){for(let f=0;f<3;f++)s.local(.33,1.1082,.227-f*.229,.17-f*.19,()=>{for(let d of Ot)Kc(s,d*.052,0,0,.0063,f*1.69+d*.718)});for(let f=0;f<289;f++){let d=e()*i,p=(e()>.5?j:0)+.24*(e()-.5),{p:x}=a(d,p),m=65e-5+e()**3*.00361;s.ball(x.x+m*(e()-.5),r-19e-5,x.z+m*(e()-.5),m,m*.87,m*1.29,e()>.5?mi:lt,6,4)}let{b:c,t:h}=a(i,j*.5),u=.01784*Math.exp(n*i);s.local(l.x+u*ct(h),r,l.z+u*Z(h),-h,()=>{for(let f=0;f<356;f++){let d=e()*j,p=(.521+.039*ct(d*6.4)+.043*Z(d*11.7))*e()**.54,x=c*p,m=dt(Ft,1.18+.73*e()).multiply(dt(Ce,(e()-.5)*.69)),g=53e-5+e()**2*.00387,y=.0055+e()**1.5*.0121,b=e()>.902?ft:e()>.619?ys:e()>.742?ht:mi;s.orient([x*ct(d),x*Z(d)*.808,-.0054],m,()=>{let _=b===ys?4:6,w=(v,M,C=1)=>{let E=Lt*v/_;return[g*C*ct(E),M+g*(.457*ct(E)-.334*Z(E)),g*C*.819*Z(E+.22)]},A=w(2,y+g*.788,.14);for(let v=0;v<_;v++){s.id=.51+.362*Z(f*.489+v*.933);let M=w(v,y),C=w(v+1,y);s.quad(w(v,-g),w(v+1,-g),C,M,b,null,[.59,.59,1,1]),s.tri(M,C,A,b)}})}});for(let f=0;f<16;f++){let d=-.349+.084*e(),p=.135+.169*e(),x=.0021+e()*.00474;s.ring(d,r+3e-4,p,x,.001,mi,16,4),s.drum(d,r,p,x*.51,5e-4,V,1e-4,13)}}else{s.box(0,1.074,0,.922,.06,.75,ht,.012);for(let p=0;p<3;p++)s.local(.33,1.1057,.227-p*.229,.17-p*.19,()=>{for(let x of Ot){let m=(g,y)=>[x*g,.0021,y];s.quad(m(0,.012),m(.065,.033),m(.065,-.033),m(0,-.012),V),s.box(x*.053,0,0,.023,.005,.061,V,.0016)}});s.line([[.35,1.1041,.368],[.324,1.1041,.152],[.352,1.1041,.047],[.292,1.1041,-.097],[.354,1.1041,-.37]],.0021,Ze);let c=1100,h=29;for(let p=0;p<=c;p++){let x=i*(1-(1-p/c)**1.168);for(let m=0;m<=h;m++){let g=j*m/h,{p:y,ridge:b,lamella:_,t:w}=a(x,g),A=a(x+.001,g).p.sub(a(x-.001,g).p),v=a(x,g+.003).p.sub(a(x,g-.003).p),M=R().crossVectors(A,v).normalize(),C=s.vert(y.toArray(),M.toArray(),ou,.62+.38*Z(g)**.47,.164+b*.69+_*.148);if(p&&m){let E=C-h-1;s.idx.push(C,E,E-1,C,E-1,C-1)}}}let{b:u,t:f,r:d}=a(i,j*.5);s.local(l.x+d*ct(f),r-99e-5,l.z+d*Z(f),-f,()=>{function m(g,y){let b=ot(y),_=a(i,g).p,w=(Math.hypot(_.x-l.x,_.z-l.z)-d)*ct(g)+(_.y-r+99e-5)*Z(g)/.84,A=Z(g*5.1+.63*Z(13*g))+.43*ct(g*23.4+.4),v=b*Ct(u,w,wt(.64,1,b))+.00193*b*(1-b)*A,M=-.00275+.00223*b+76e-5*Z(8.6*b+A*.6)*b-.00146*wt(.63,.81,b)+68e-5*Z(g*2+b*10)+53e-5*Z(g*7.1+5.8*b)*b+29e-5*ct(g*33.18)*b**2;return R(v*ct(g),.84*v*Z(g),M*(1-wt(.94,1,b)))}for(let g=0;g<=116;g++)for(let y=0;y<=24;y++){let b=j*g/116,_=y/24,w=m(b,_),A=m(b+28e-5,_).sub(m(b-28e-5,_)),v=m(b,_+.001).sub(m(b,_-.001)),M=A.cross(v).normalize();y||M.set(0,0,-1),s.id=b;let C=s.vert(w.toArray(),M.toArray(),Wc,.53+.47*wt(.06,.93,_),_);if(g&&y){let E=C-24-1;s.idx.push(C,E,E-1,C,E-1,C-1)}}for(let g=0;g<116;g++){let y=m(j*g/116,1),b=m(j*(g+1)/116,1),_=w=>[w.x*.971,w.y*.971,-.006];s.quad(y.toArray(),b.toArray(),_(b),_(y),ou)}})}}function _p(s){s.studies=qs;for(let[t,e]of[f3,d3,p3].entries()){let{name:i,p:n}=qs[t];for(let r of[!1,!0]){let o,l=se(s,i+(r?" • tools":""),a=>a.local(...n,0,()=>{if(r||h3(a),e(a,r),o=a.drive,r)for(let c=0;c<a.style.length;c+=4)a.style[c]+=32}),{range:r?13.4:0});o&&(l.userData.drive=o)}s.solids.push({x:n[0],z:n[2],w:1.08,d:.92,h:1.041})}}function m3(s){for(let t of Ot){let e=(i,n)=>t===1?[i,n]:[-n,-i];gi(s,...e(4,13.4),-15.7,15.7,0,1.564,1.56,lt,.009),gi(s,-4,4,...e(5.7,15.7),0,1.6,1.43,ut,.009),gi(s,...e(3.4,4),-5.7,5.7,0,.61,1.425,ht,.011),t>0?gi(s,-3.4,3.4,5.1,5.7,0,1.36,.6,ht):(gi(s,-3.4,-.97,-5.7,-5.1,0,1.22,.6,ht),gi(s,.97,3.4,-5.7,-5.1,0,1.22,.6,ht),Qc(s,0,0,-5.4,1.934,.596,.32)),s.box(t*4.068,.001,0,.116,.004,11.44,ut),s.box(t*4.069,.004,0,.015,.003,11.49,D),s.box(t*3.565,.002,0,.018,.003,11.04,D),s.box(0,.002,t*5.49,7.14,.004,.018,D);for(let i=-7;i<=7;i++)s.box(t*7.132,.003,i*1.58,.023,.004,1.576,V);if(s.box(t*3.399,-.28,0,.075,.55,10.2,ut),t>0)s.box(0,-.28,5.111,6.8,.55,.075,ut);else{for(let i of Ot)s.box(i*2.184,-.28,-5.111,2.432,.55,.075,ut);s.box(0,-.433,-5.152,1.935,.244,.075,ut)}s.box(t*3.354,-.127,0,.018,.026,10.176,D),s.box(0,-.127,t*5.069,6.715,.026,.018,D);for(let i of Ot)s.local(t*3.73,.006,i*5.43,j*.25,()=>{s.box(0,0,0,.262,.007,.262,mt,.002),s.box(0,.004,0,.218,.004,.218,D,.001),s.box(0,.006,0,.189,.004,.189,ut),s.box(0,.009,0,.078,.004,.078,D)})}s.box(0,-.596,0,6.98,.102,10.44,ut);for(let t=0;t<4;t++)s.box(0,-.198-t*.086,-4.974+t*.175,2.74,.108,.364,t===0?lt:mi,.012)}function bp(s,t,e,i){s.box(t,e+3.6,i,1.39,7.21,1.46,lt,.025),s.box(t,e+.29,i,1.79,.58,1.83,ut,.021),s.box(t,e+.622,i,1.647,.076,1.75,V,.01),s.box(t,e+7.167,i,1.68,.26,1.76,ht,.014)}function g3(s){for(let t of Ot)se(s,"East / west gallery "+t,e=>{e.local(t*13.58,0,0,-t*rt,()=>{e.box(0,4.22,-.53,32.5,8.44,1.46,mi);for(let i=-5;i<=5;i++){let n=i*2.88;e.box(n,1.03,.286,2.87,2.06,.186,ut,.011),e.box(n,2.13,.312,2.872,.125,.21,V,.01);for(let r=0;r<4;r++)e.box(n,2.97+1.557*r,.268,2.871,1.55,.147,lt,.009)}for(let i=-2;i<=2;i++){let n=6*i;if(i!==0||t<0){e.box(n,3.66,.362,3.79,5.93,.09,ut,.02),e.box(n,3.67,.409,3.58,5.73,.04,mt);for(let r=-3;r<=3;r++)e.box(n+.409*r,3.58,.441,.016,5.29,.026,V);e.arch(n,5.51,.401,1.79,1.92,.19,0,j,ht,30)}}for(let i=-3;i<=2;i++){e.box(3+i*6,8.65,-.17,.65,17.3,1.45,lt,.018);for(let n=1;n<6;n++)e.box(3+i*6+n,11.76,-.48,.086,6.7,.342,V)}e.box(0,8.41,.11,32.5,.21,.89,ht,.014),e.box(0,15.92,-.15,32.5,1.82,1.5,lt)});for(let i=-2;i<=2;i++){let n=6*i;Ue(e,t*8.68,0,n,.691,7.39,lt,28),e.box(t*8.68,12.88,n,1.04,10.98,1.25,lt,.018),e.box(t*8.68,11.41,n,1.51,.267,1.69,ht,.014),i<2&&e.local(t*8.68,7.39,n+3,rt,()=>Mi(e,0,0,0,2.425,1.116,.488,lt,13)),s.solids.push({x:t*8.68,z:n,r:.716,h:18})}e.box(t*8.68,10.786,0,1.317,.81,31.4,lt,.012),e.box(t*8.68,11.222,0,1.498,.06,31.4,V),e.box(t*8.68,11.348,0,1.689,.19,31.4,lt,.013);for(let i=-5;i<=5;i++)e.box(t*11,13.78,i*2.98,4.86,.7,1.89,lt,.018)}),se(s,"End wall "+t,e=>e.local(0,0,t*15.85,t>0?j:0,()=>{e.box(0,6.25,-.3,28.33,12.5,.882,lt);for(let i=-4;i<=4;i++){e.box(2.995*i,1.14,.202,2.987,2.28,.178,ut,.01);for(let n=0;n<5;n++)e.box(2.995*i,3.291+1.972*n,.17,2.988,1.965,.076,n===0&&i%2===0?ht:lt,.009)}for(let i of Ot){bp(e,i*6.41,0,.755),bp(e,i*11.3,0,.755),e.box(i*7,12.12,.275,14,.37,.69,ut,.02),e.box(i*8.1,15.1,-.29,9,6.3,.97,lt);for(let n=0;n<5;n++)e.box(i*(.44+n*.74),15.78,-.47,.082,6.98,.291,V)}e.box(0,18.55,-.38,27,1.6,1.18,ht);for(let i of[-5.16,5.16])e.box(i,5.25,.245,1.58,10.5,.2,mt,.017),e.box(i,5.68,.359,.036,9.68,.041,D),e.orient([i,9.13,.43],dt(Ft,rt),()=>Ri(e,0,0,0,.65))}))}function x3(s){se(s,"The lifted vault",t=>{for(let e=-5;e<=4;e++){let i=e*3+1.5;for(let n=0;n<20;n++){let r=j*n/20,o=j*(n+1)/20,l=e===-2||e===-1||e===-3;if(l&&n>=7&&n<=12)continue;let a=(c,h,u)=>[8.67*ct(c),11.46+6.77*Z(c)+u,i+h];if(t.quad(a(r,-1.5,.23),a(r,1.5,.23),a(o,1.5,.23),a(o,-1.5,.23),lt),n%2===0&&t.line([a(r,-1.5,.12),a(r,1.5,.12)],.146,ht,8),l&&(n===6||n===13)){let c=n===6?o:r;t.quad(a(c,-1.5,-.1),a(c,1.5,-.1),a(c,1.5,.49),a(c,-1.5,.49),ht)}}}for(let e=-2;e<=2;e++){let i=e*6;for(let n of Ot){let r=(l,a,c)=>[n*(8.66-c)*ct(l),11.43+(6.77-c)*Z(l),i+a],o=e===-1||e===0?10:16;for(let l=0;l<o;l++){let a=l*rt/16,c=(l+1)*rt/16;for(let h of Ot)t.quad(r(a,h*.32,.5),r(c,h*.32,.5),r(c,h*.32,-.24),r(a,h*.32,-.24),ht,[0,0,h]);t.quad(r(a,-.32,.5),r(c,-.32,.5),r(c,.32,.5),r(a,.32,.5),lt,[-n*ct(a),-Z(a),0])}}}})}function v3(s,t){se(s,"The umbilicus",e=>{hn(e,t,(i,n,r)=>{for(let o of Ot)i.box(o*(n*.5+.211),r*.5,0,.422,r+.82,.57,mt,.019),i.box(0,r*.5+o*(r*.5+.203),0,n,.406,.57,mt,.019),i.box(o*(n*.5+.023),r*.5,.279,.046,r,.085,D,.005),i.box(0,r*.5+o*(r*.5+.023),.279,n,.046,.085,D,.005)});for(let i of Ot)for(let n of Ot)e.rod([ye.x+i*2.62,Qi,ye.z+2.62*n],[i*8.65,11.57,n>0?0:-6],.093,V),e.rod([ye.x+i*2.64,Qi+.24,ye.z+2.62*n],[i*5.04,17,n>0?0:-6],.051,D);e.drum(Un.x,Qi-.08,Un.z,.109,.251,D,.006,28),e.rod([Un.x,Qi,Un.z],[ye.x-2.59,Qi,Un.z],.047,D)})}function y3(s){se(s,"South loggia",t=>{gi(t,-7.98,6.9,7.27,12.65,5.65,1.25,1.34,lt),t.box(-.53,5.34,9.96,14.9,.342,5.38,lt,.016),t.box(-.53,5.08,9.96,15.14,.174,5.61,ut,.009);for(let e=0;e<2;e++){let i=7.71+e*4.38;for(let n of[-6.74,-2.7,2.7,6.16])Ue(t,n,0,i,.44,2.78,ut,28),s.solids.push({x:n,z:i,r:.47,h:5.65});Mi(t,0,2.78,i,2.045,.77,.438,ht,13);for(let[n,r]of[[-4.72,2.02],[4.43,1.73]]){let o=r-.465;Mi(t,n,2.78,i,o,.694,.384,ht,15);for(let a of Ot)t.arch(n,2.78,i+a*.342,o-.012,o+.017,.067,0,j,V,42),t.arch(n,2.78,i+a*.341,o+.374,o+.413,.091,0,j,D,42);let l=2.78+o+.481;l<5.06&&t.box(n,(l+5.06)*.5,i,r*2,5.06-l,.69,lt,.012);for(let a of Ot){let c=n+a*r;t.box(c,2.841,i,1.13,.124,1.05,ht,.009),t.box(c,2.922,i,1.06,.047,.917,V,.004)}}}for(let e of Ot)Ms(t,[e*1.89,5.65,7.47],[e*6.08,5.65,7.47],4),Ms(t,[e*6.24,5.65,10.14],[e*6.24,5.65,12.31],3);t.box(0,5.656,7.38,3.78,.009,.054,V);for(let e=0;e<34;e++){let i=7.27-(e+.5)*.349,n=5.65*(1-e/34);t.box(-6.576,n-.154,i,2.205,.308,.351,ht,.012),t.box(-6.576,n-.029,i-.182,2.15,.012,.015,D,.003)}for(let e of Ot){let i=-6.576+e*1.045;Ms(t,[i,5.65,7.16],[i,.167,-4.481],11),t.rod([i,5.228,7.27],[i,-.26,-4.62],.137,ut,8)}})}function _3(s,t){se(s,"Cabinet carcass",e=>hn(e,t,(i,n,r)=>{for(let o of Ot){i.box(o*(n/2+.092),r/2,-.239,.184,r,.641,ht,.014),i.box(o*(n/2+.02),r/2,.032,.04,r,.154,D,.004),i.box(o*(n/2-.029),r/2,-.014,.062,r,.091,V,.006);for(let l of[.228,1.278,2.338])i.drum(o*.91,l,0,.057,.123,V,.004,28),i.drum(o*.91,l+.016,0,.058,.017,D,.002,24),i.drum(o*.91,l+.092,0,.058,.017,D,.002,24),i.rod([o*.911,l+.061,0],[o*1.046,l+.061,.107],.028,V,14);i.orient([o*(n/2+.1843),1.34,-.231],dt(Gt,o*rt),()=>{i.box(0,0,0,.123,2.381,.009,V,.003),i.box(0,0,.004,.096,2.337,.004,mt),i.box(0,0,.006,.008,2.323,.002,D);for(let l=-14;l<=14;l++){let a=l%7===0?.089:l%2?.027:.049;i.box(0,l*.079,.007,a,l%7===0?.006:.0026,.002,D,5e-4)}for(let l of Ot)i.orient([0,l*1.142,.006],dt(Ft,rt),()=>{i.drum(0,0,0,.032,.006,D,.0016,24),i.drum(0,.006,0,.022,.002,ut,.001,24),i.ball(0,.008,0,.014,.005,.014,ft,12)})});for(let l=0;l<3;l++){i.box(o*(n/2+.178),.306+.985*l,-.245,.021,.026,.64,V,.003),i.drum(o*(n/2+.076),.262+.985*l,.108,.041,.16,D,.005,24);for(let a=0;a<5;a++)i.drum(o*(n/2+.076),.276+.985*l+.029*a,.108,.043,.004,a%2?ut:V,6e-4,24)}}i.box(0,r+.086,-.243,n+.43,.172,.715,ht,.016),i.box(0,r+.189,-.243,n+.47,.032,.729,V,.004),i.box(0,r/2,-.547,n+.002,r,.055,mt,.009),i.box(0,.013,-.222,n,.026,.632,D,.004);for(let o=-4;o<=4;o++){let l=o*.201;i.box(l,1.35,-.575,.011,2.47,.006,V);for(let a of[.213,1.046,1.874,2.479])i.orient([l,a,-.579],dt(Ft,-rt),()=>{i.drum(0,0,0,.017,.005,D,.0011,16),i.local(0,.005,0,o*.717+a,()=>i.box(0,0,0,.022,7e-4,.002,Ze))})}i.orient([-.298,1.613,-.58],dt(Ft,-rt),()=>{i.drum(0,0,0,.136,.013,ut,.0021,64),i.drum(0,.013,0,.126,.006,V,.002,56);for(let o of[.093,.118])i.ring(0,.019,0,o,.0024,D,60);Ke(i,0,.019,0,.114,48,.114,Ze);for(let o=0;o<4;o++)i.local(0,.018,0,o*rt+.437,()=>{i.box(.033,.001,.033,.007,.006,.125,mt,.0014),i.box(.032,.005,.032,.00161,.004,.119,ft,4e-4),i.drum(.033,.005,.089,.009,.006,D,.001,14),i.drum(.033,.011,.089,.004,.002,ut,5e-4,12)});i.drum(0,.02,0,.031,.02,D,.004,24),i.ball(0,.04,0,.019,.008,.019,He,22)})})),s.leaves=Ot.map(e=>{let i=new Fi;i.position.copy(t.base),i.quaternion.copy(t.q),s.scene.add(i);let n=new Fi;i.add(n),n.position.set(e*.91,0,0);let r=se(s,"Bookmatched door "+e,u=>{let d=-e*.91*.5;u.box(d,1.343,0,.91-.003,2.624,.092,mt,.009);for(let p of Ot)u.box(d+p*(.91*.5-.063),1.34,.049,.011,2.521,.008,D),u.box(d,1.34+p*1.26,.049,.91-.117,.011,.008,D),u.box(d+p*(.91*.5-.094),1.34,-.049,.013,2.44,.009,D);for(let p=0;p<3;p++)u.arch(-e*(.91-.003),1.32,.049,.44+p*.064,.452+p*.064,.009,e>0?-rt:rt,e>0?rt:rt+j,D,48);u.rod([-e*.771,1.067,.121],[-e*.771,1.573,.121],.019,D,14);for(let p of[1.106,1.537])u.rod([-e*.771,p,.061],[-e*.771,p,.121],.022,V,12)},{group:n,cast:!1}),o=(u,f)=>{let d=f.room.mat;if(u.half=f,!d.isShaderMaterial)return;let p=f.n,x=new fe(p.x,p.y,p.z,f.plane.constant);u.material=new de({uniforms:{...f.room.u,uWing:{value:x}},vertexShader:d.vertexShader,defines:{WING:1},fragmentShader:d.fragmentShader,side:we}),u.material.uniforms.uToCase={value:f===t?t.inv:t.inv.clone().multiply(l.map)}},l=t.out,a=new Fi,c=new Fi;a.position.copy(l.base),a.quaternion.copy(l.q).multiply(dt(Gt,j)),l.room.scene.add(a),c.position.copy(n.position),a.add(c);let h=r.clone();return c.add(h),o(r,t),o(h,l),n.other=c,n}),s.solids.push({x:12.49,z:2.1,w:.61,d:2.28,h:2.83,gate:t})}var Mp=s=>wt(0,1,s)*1.597;function pu(s,t,e,i,n){let r=t?.room==="C"?s.cabinet:t?.room==="N"?s.keyhole:null;if(!r||r.center.distanceToSquared(t.p)>5.8)return!1;let o=t.p.clone().applyMatrix4(r.inv);if(r===s.keyhole&&(o.x=-o.x,o.z=-o.z),o.y>2.68+e||o.y<-e||o.z>.19+e)return!1;let l=c=>{let h=Mp(c),u=ct(h),f=Z(h),d=10;for(let p of Ot){let x=.91-p*o.x,m=x*u-o.z*f,g=x*f+o.z*u;d=Math.min(d,Math.hypot(m-ot(m,0,.91),Math.max(0,Math.abs(g)-.047))),o.y>1-e&&o.y<1.64+e&&(d=Math.min(d,Math.hypot(m-.771,g-.117)-.022))}return d},a=l(n);return a<e&&a<l(i)-1e-7}function Sp(s,t){let e=Mp(t);s.leaves.forEach((i,n)=>i.other.rotation.y=i.rotation.y=-Ot[n]*e)}function b3(s){s.rows=[];for(let t=0;t<11;t++){let e=-2.53+.304*t,i=se(s,"Occluded order "+t,n=>{for(let r=0;r<2;r++){let o=4.01+r*1.987,l=e+(r?.025:0),a=ve.x-o*Z(l),c=ve.z-o*ct(l);a>12.7||c<-14.5||a<2.38&&c>-8.21||(Ue(n,a,0,c,r?.339:.255,r?5.1:3.62,r?ut:ht,20),n.local(a,r?5.29:3.8,c,l,()=>n.box(0,0,0,o*.306,.368,r?.93:.72,lt,.022)))}},{cast:!1});i&&(i.visible=!1,s.rows.push({theta:e,part:i}))}}function xr(s){let t=s.x-ve.x,e=s.z-ve.z;return Od(t,e)}function wp(s,t){se(s,"Water garden",m3),g3(s),x3(s),v3(s,t.oculus),y3(s),se(s,"Lintels",e=>{for(let i of["threshold","balcony","register","return","home"]){let n=t[i];Vi(e,n,i==="home"?lt:mt),hn(e,n,(r,o,l)=>{r.box(0,l/2,-.405,o+.05,l,.035,mt,.005);for(let a of Ot){let c=R(a*(o/2+.31),0,0).applyMatrix4(n.m);s.solids.push({x:c.x,z:c.z,w:.636,d:.796,lo:c.y,h:c.y+l})}})}Mi(e,0,6.75,-7.6,2.77,.974,.58,lt,19);for(let i of Ot)Ue(e,i*3.318,0,-7.6,.435,6.75,lt),s.solids.push({x:i*3.318,z:-7.6,r:.49,h:7.5})}),se(s,"The gold repair",e=>{$c(e,ve.x,0,ve.z),e.drum(ve.x,9.94,ve.z,.91,.14,D,.006,64),e.drum(ve.x,10.08,ve.z,1.13,.33,mt,.03,68),e.box(ve.x,10.555,ve.z,2.39,.29,2.39,lt,.018),e.box(ve.x,10.841,ve.z,8.84,.305,1.41,lt,.013),Ue(e,-ve.x,0,ve.z,.793,10.42,lt,54),e.box(-ve.x,10.66,ve.z,8.84,.5,1.41,lt,.013)}),s.solids.push({x:ve.x,z:ve.z,r:.831,h:11},{x:-ve.x,z:ve.z,r:.816,h:11}),b3(s),_3(s,t.cabinet),du(s),_p(s)}function Tp(s,t){se(s,"Measurement "+t,i=>{gi(i,-3.05,3.05,-3.2,3.2,0,1,1.08,ut,.007);for(let r of s.gates)Vi(i,r,ht,!1),hn(i,r,()=>{for(let o of Ot)i.box(o*2.26,2.5,0,1.53,5,.42,ut);i.box(0,4.51,0,3.14,1.3,.507,lt)});for(let r of Ot){i.box(r*3.05,2.75,0,.29,5.5,6.5,lt);for(let o=0;o<5;o++)Ue(i,r*2.47,0,-2.38+o*1.19,.159,4.63,mt,18);i.box(r*1.92,4.72,0,2.43,.29,6.41,ht),i.box(0,4.64,r*2.51,6,.29,.96,lt)}let n=t===2?.698:-.689;i.drum(n,0,0,.561,.08,ht,.011,48),i.drum(n,.08,0,.47,.024,V,.003,48),Ri(i,n,.113,0,.395)}),du(s,R(t===2?.698:-.689,0,0),t*rt)}var ao=qi/12;function th(s,t=0){let e=0;for(let i=0;i<4;i++){let n=s.clone().applyMatrix4(Oc(i).invert());if(n.x<-4.82||n.x>-2.38||Math.abs(n.z)>4.82)continue;let r=i*qi+ot(Math.ceil((2.4-n.z)/.4),0,12)*ao;r>t+.51||r>e&&(e=r)}return e}function M3(s,t,e,i){let n=a=>-.0127*Math.exp(-((a/.46)**2))-.003*Math.cos(17*a+i*4)*Math.exp(-a*a*2.45),o=t+.204,l=t-.201;for(let a=0;a<18;a++){let c=-4.8+2.4*a/18,h=c+2.4/18,u=n(c+3.6)+e,f=n(h+3.6)+e;s.quad([c,u,o-.017],[h,f,o-.017],[h,e,l],[c,e,l],ht),s.quad([c,u-.019,o],[h,f-.019,o],[h,f,o-.017],[c,u,o-.017],ht),s.quad([c,e-.112,o],[h,e-.112,o],[h,f-.019,o],[c,u-.019,o],lt)}s.box(-3.6,e-.145,t,2.398,.098,.403,ut,.006);for(let a of Ot)s.box(-3.6+1.192*a,e-.064,t,.016,.114,.405,lt),s.box(-3.6+.99*a,e+.001,t,.018,.004,.396,D);s.box(-3.6,e-.127,t+.202,2.286,.011,.005,D)}function mu(s,t=!0){for(let e=0;e<4;e++)s.turn(Oc(e),()=>{e!==0&&(s.box(-3.6,-.119,3.6,2.401,.234,2.403,ht,.015),s.box(-3.6,-.276,3.6,2.416,.092,2.416,ut,.009),s.box(-3.6,-.348,3.6,2.342,.058,2.342,D,.004));for(let i=0;i<12;i++){let n=2.2-.4*i,r=(i+1)*ao;i===0&&e===0?Qc(s,-3.6,r,n,2.39,.406,.221,t):t?M3(s,n,r,i+e*33):s.box(-3.6,r-.105,n,2.393,.21,.401,ht,.014)}for(let i of Ot){let n=-3.6+i*1.111;Ms(s,[n,.151,2.327],[n,2.039,-2.225],5,.839),s.rod([n,-.116,2.369],[n,1.777,-2.229],.109,ut,9),s.rod([n,-.187,2.376],[n,1.708,-2.219],.072,D,8)}s.rod([-4.72,2.877,-2.221],[-4.72,2.877,-4.719],.043,D),s.rod([-4.72,2.877,-4.719],[-2.272,2.877,-4.719],.043,D),uu(s,-4.72,2.038,-4.719,.839);for(let i=0;i<4;i++)s.box(-4.71,2.012,-2.62-.596*i,.225,.106,.064,V,.009)});for(let e=1;e<12;e++){let i=-2.4+e*.4,n=zs-e*ao,r=-13.066;for(let o of[-.05,.05])s.rod([i,n-.018,r+o],[i+.4,n-.018,r+o],.0094,D,8),s.rod([i+.398,n-.018,r+o],[i+.398,n-ao-.018,r+o],.0094,D,8);s.rod([i+.18,n-.031,r+.07],[i+.18,n-.031,r-.264],.014,V,8),s.rod([i+.18,n-.031,r+.023],[i+.18,n-.147,r-.24],.009,V,7)}for(let e of Ot)s.line([[2.382,6.1,-13.066+.05*e],[2.571,6.1,-13.1+.05*e],[3.042,6.1,-13.408+.05*e]],.012,D,8);for(let e of Ot)s.rod([-3.227+e*.163,qi,-21.112],[-3.227+e*.163,qi+.395,-21.112],.03,V,14),s.ball(-3.227+e*.163,qi+.449,-21.112,.058,.058,.058,D,16),s.drum(-3.227+e*.163,qi,-21.112,.072,.027,D,.004,20);s.box(-3.227,qi+.013,-20.858,.493,.026,.646,V,.007),s.box(-3.227,qi+.021,-20.871,.36,.019,.57,ut,.006),s.box(-3.6,zs-.133,pi+3.6,2.4,.266,2.4,ht,.015),s.box(-3.6,zs-.325,pi+3.6,2.449,.12,2.477,ut,.017)}var un=s=>rt*wt(4.75,10.6,s);function $e(s,t=1.57,e=0){let i=un(s);return R(s,2.2+(t-2.2)*ct(i)-e*Z(i),pi+(t-2.2)*Z(i)+e*ct(i))}function lo(s,t){return s==="N"&&t.x>4.7&&t.x<11.65&&Math.abs(t.z-pi)<2.87&&t.y<5.05?R(0,ct(un(t.x)),Z(un(t.x))):Gt.clone()}function S3(s,t){se(s,"The return bearing",e=>{for(let i=0;i<38;i++){let n=4.712+i*6.288/38,r=4.712+(i+1)*(11-4.712)/38;for(let[o,l,a]of[[-2.2,-1.85,mt],[-1.85,-1.793,D],[-1.793,0,lt],[0,1.793,ht],[1.793,1.85,D],[1.85,2.2,mt]]){let c=$e(n,.016,o).toArray(),h=$e(n,.016,l).toArray(),u=$e(r,.016,l).toArray(),f=$e(r,.016,o).toArray();e.tri(c,h,f,a),e.tri(h,u,f,a)}i%3===0&&e.rod($e(n,.016,-1.85),$e(n,.016,1.85),.007,V,6)}for(let i of Ot){for(let n=0;n<9;n++){let r=4.8+n*.72;e.rod($e(r,0,i*2.11),$e(r,.789,i*2.11),.018,V,9)}for(let n of[.1,.795])e.line(Array.from({length:52},(r,o)=>$e(4.71+o*6.31/51,n,i*2.11)),n>.12?.034:.046,D,11)}for(let i of[5.08,7.73,10.49])e.orient($e(i,0),dt(Ft,un(i)),()=>{e.local(0,0,0,-rt,()=>{for(let n of Ot)Ue(e,n*2.2,0,0,.142,3.965,ut,24);e.box(0,4,0,4.67,.178,.31,mt,.018),e.box(0,3.897,0,4.425,.024,.332,D,.005),e.rod([1.6,3.949,0],[1.6,1.57,0],.006,V),e.local(1.6,1.239,0,0,()=>Ea(e)),e.drum(-1.58,.012,0,.323,.122,mt,.02,40),e.ring(-1.58,.135,0,.287,.019,D,48),e.drum(-1.58,.126,0,.266,.012,ba,.001,32),e.drum(-1.58,3.796,0,.062,.161,D,.006,18)})});Vi(e,t.hinge,mt),hn(e,t.hinge,()=>e.box(0,2.2,-.42,4.48,4.482,.04,ut))}),s.plummets=[5.08,7.73,10.49].map((e,i)=>{let n=se(s,"Local falling water "+i,r=>r.ball(0,0,0,.04,.058,.04,ba,18),{cast:!1});return n.quaternion.copy(dt(Ft,un(e))),{x:e,m:n}})}function Ap(s,t){s.plummets.forEach(({x:e,m:i},n)=>{let r=$i(t*.6+n/3,1);i.position.copy($e(e,3.77-r*r*3.596,-1.58)),i.scale.setScalar(.46+.52*wt(0,.21,r))})}function Ep(s,t){se(s,"Processional floor",e=>{for(let i of Ot){let n=(r,o)=>i===1?[r,o]:[-o,-r];gi(e,...n(0,5.16),-45,40,0,1.72,2.13,lt,.01),gi(e,...n(5.16,6.81),-45,40,0,1.65,1.882,ut,.009),gi(e,...n(6.81,16.3),-45,40,0,2.39,2.45,lt,.009);for(let r of[5.12,5.35,6.62,6.83])e.box(i*r,.002,-2.5,.024,.005,85,D);e.box(i*.146,.002,-2.5,.023,.005,85,V)}for(let i=-40;i<37;i+=8)e.box(0,.004,i,.484,.009,.035,V);Ri(e,0,.013,15.6,3.57),e.drum(0,.005,pi,2.289,.097,mt,.021,88),Ri(e,0,.113,pi,2.198)});for(let e of Ot)se(s,"Rhythm "+e,i=>{for(let n=0;n<11;n++){let r=-38+n*8,o=e*8.84;Ue(i,o,0,r,1.03,12.04,n%3===1?ut:lt,32),s.solids.push({x:o,z:r,r:1.035,h:13}),i.box(o,15.11,r,1.758,6.16,1.81,ht,.039),i.box(o,18.43,r,2.171,.452,2.34,lt,.019),n<10&&i.local(o,12.04,r+4,rt,()=>Mi(i,0,0,0,3.12,1.713,.781,lt,11)),n<10&&(i.arch(0,18.61,r,8.19,8.853,.847,e===1?0:rt,e===1?rt:j,ht,18),i.arch(0,18.61,r,8.913,9.44,7.26,e===1?0:rt*1.14,e===1?rt*.86:j,lt,18));for(let l=0;l<3;l++)i.box(e*16.1,3.54+l*6.997,r,1.27,6.999,2.416,lt,.034);if(i.box(e*16.013,2.294,r,1.36,4.59,8.005,ut,.012),i.box(e*16,4.78,r,1.42,.395,8.03,D,.016),n<10)for(let l=0;l<3;l++)i.box(e*16.14,11.62,r+2.52+l*1.491,.38,13.49,.126,V);if(i.box(e*12.18,17.93,r,8.5,.72,1.157,lt,.046),n<10&&i.box(e*12.283,18.47,r,7.9,.45,5.98,lt,.024),n%2===0){for(let l=0;l<4;l++)i.box(e*13.09,(l+.5)*.23,r,3.895-l*.406,.23,5.4-l*.406,ht,.013);i.drum(e*13.12,.915,r,1.09,.355,ut,.03,32),Ue(i,e*13.12,1.27,r,.484,7.56,mt,32)}}i.box(e*8.84,17.109,-2.54,2.05,2.98,85,ht,.035),i.box(e*8.84,15.796,-2.54,2.192,.204,85,V),i.box(e*8.84,17.96,-2.54,2.361,.438,85,lt,.027),i.box(e*2.033,27.311,-.18,.425,1.221,81.245,lt,.019);for(let n of[-40.53,40.03])i.arch(0,18.61,n,8.16,9.526,.76,e===1?0:rt,e===1?rt:j,ht,20),i.arch(0,18.61,n+(n<0?.393:-.393),8.441,8.512,.055,e===1?0:rt,e===1?rt:j,V,20),i.box(e*8.84,12.597,n,1.71,12.03,1.32,lt,.019),i.box(e*8.84,3.327,n,1.964,6.654,1.49,ut,.013);i.box(e*16.07,20.31,-2.5,1.73,5.6,85,lt,.019)});se(s,"Nave apse",e=>{Vi(e,t.keyhole,mt),hn(e,t.keyhole,(i,n,r)=>{i.box(0,1.508,-.534,3.078,3.016,.259,ut,.017);for(let o of Ot)i.box(o*1.586,1.62,-.076,.249,3.24,1.17,ht,.016),i.box(o*1.59,1.62,.517,.018,3.221,.021,D,.003),i.box(o*1.573,.17,-.062,.405,.34,1.321,ut,.013);i.box(0,3.341,-.078,3.64,.225,1.329,ht,.012),i.box(0,3.471,-.078,3.496,.036,1.24,D,.002)}),e.box(0,1.627,39.712,2.729,3.254,1.3,ut);for(let i of Ot)e.box(i*8.75,12.3,39.729,15.28,24.6,1.31,lt),e.box(i*10.31,10.649,-44.14,12.37,21.3,1.66,ut),Ue(e,i*4.334,0,-42,.93,15,lt,28),e.box(i*3.553,10.987,39.026,1.31,21.98,1.39,mt,.02);e.box(0,13.961,39.712,3.22,21.37,1.3,lt),e.box(0,3.93,-44.23,8.45,7.86,1.293,lt),Mi(e,0,15,-42,3.69,1.8,.98,ht,17),e.orient([0,11.54,-42.3],dt(Ft,rt),()=>{e.ring(0,0,0,2.704,.044,D,100),e.ring(0,0,0,2.544,.024,D,100),Ke(e,0,.002,0,2.667,84,.14,D)})}),se(s,"The stair",e=>{mu(e),Vi(e,t.foot,ut,!1),Vi(e,t.crown,ut,!1);for(let[i,n,r]of[[-4.34,-4.34,2.04],[4.34,-4.34,4.08],[4.34,4.34,6.12],[-4.34,4.34,8.16]])Ue(e,i,0,n+pi,.34,r-.27,mt,28)}),S3(s,t)}var w3=R(0,4.92,0),Ca=(s,t)=>.14*ot(Math.floor((6.42-Math.max(Math.abs(s),Math.abs(t)))/.386)+1,0,6);function T3(s){for(let t=0;t<6;t++){let e=6.42-.386*t,i=.14*(1+t);s.box(0,i-.094,0,e*2,.188,e*2,t===5?ht:t%3===0?ut:lt,.012,{bedded:!0,covered:t<5?e-.428:0});for(let n=0;n<4;n++)s.local(0,i,0,n*rt,()=>{if(s.box(0,0,e-.063,e*2-.118,.006,.014,D),t<5)for(let r=-4;r<=4;r++)s.box(r*1.08,.001,e-.196,.006,.003,.35,V)})}for(let t=0;t<4;t++)s.local(0,.846,0,t*rt,()=>{for(let e of[3.36,1.68])s.box(0,0,e,2*e+.027,.009,.036,D,.002);s.rod([1.68,0,1.68],[3.36,0,3.36],.018,D,8);for(let e=-6;e<=6;e++)s.box(e*.28,.002,2.52,.012,.003,1.648,V);s.box(0,0,3.211,3.287,.006,.008,V),s.box(0,0,1.829,3.287,.006,.008,V),s.drum(3.36,0,3.36,.068,.008,V,.002,24),s.drum(3.36,.008,3.36,.037,.004,D,.001,24)});Ri(s,0,.858,0,1.192,V),s.ring(0,.853,0,4.225,.008,V,128),s.ring(0,.853,0,4.463,.008,V,128),Ke(s,0,.853,0,4.39,192,.029,V)}function Pp(s,t){se(s,"Chart of four flights",e=>{gi(e,-13.25,13.25,-13.25,13.25,0,2.1,2.1,ut),T3(e);for(let i of[t.iris,t.plinth])Vi(e,i,i===t.plinth?ht:mt),hn(e,i,()=>e.box(0,i.height*.5,-.399,i.width,i.height,.027,ut))}),se(s,"The twenty-four meridians",e=>{for(let i=0;i<24;i++){let n=(i+.5)*Lt/24;e.local(0,0,0,n,()=>{let r=i===0||i===23||i===11||i===12;e.box(0,3.04,12.519,3.371,6.08,.608,mt,.031),e.box(0,1.532,12.101,3.297,3.064,.421,ut,.019),e.box(0,3.11,12.101,3.312,.076,.45,V,.009),e.box(0,5.98,12.101,3.312,.363,.45,ht,.014),r||(Ue(e,0,0,10.163,.311,8.2,i%3?lt:ut,24),s.solids.push({x:10.16*Z(n),z:10.16*ct(n),r:.36,h:8}),e.rod([0,3.178,11.85],[0,5.79,11.85],.023,D),e.orient([0,4.568,11.87],dt(Ft,-rt),()=>{e.ring(0,0,0,.659,.016,D,28),e.ring(0,.006,0,.587,.009,D,28),e.rod([-.639,0,0],[.639,0,0],.011,D)})),e.box(0,8.495,10.183,2.749,.656,.995,lt,.038),e.box(0,8.858,10.183,2.786,.083,1.21,D,.008),e.box(0,10.682,10.183,.46,3.648,.71,ht,.037),e.box(0,12.634,10.183,2.749,.363,1.086,mt,.023),e.rod([0,6.1,12.365],[0,12.78,12.365],.091,V);for(let o=0;o<9;o++){let l=o/9,a=(o+1)/9,c=(f,d)=>{let p=f*1.27,x=3.07+7.14*ct(p);return[d*x*.1321,12.79+6.232*Z(p),x]};e.quad(c(l,-1),c(a,-1),c(a,1),c(l,1),i%3?lt:mi);let h=c(l,-1),u=c(a,-1);e.rod(h,u,.096,V,7),o%2===0&&e.rod(h,c(l,1),.054,D,7)}})}e.ring(0,18.703,0,5.21,.189,D,96);for(let[i,n,r]of[[6.91,8.81,.036],[7.39,9.04,.067],[7.584,9.34,.028]])e.ring(0,i,0,n,r,D,120);for(let i=0;i<24;i++)e.local(0,0,0,i*Lt/24,()=>{e.rod([0,7,8.81],[0,8.21,10.051],.019,D),e.rod([0,7,8.81],[0,11.78,9.36],.005,V,5)})})}function Cp(s,t,e){let i=new hs(t,s.mat,e);return i.frustumCulled=!1,i.instanceMatrix.setUsage(ms),i.userData.cast=!1,s.scene.add(i),i}function Rp(s,t){let e=new cn,i=new cn,n=t?no:D;e.lathe(0,0,0,[[.89,0],[.89,.059],[1.22,.061,V],[1.22,.073,ft],[1.29,.079,D],[1.29,.106,V],[1.17,.109,mt],[1.17,.117,ft],[1.21,.12,D],[1.21,.13,D],[.87,.134,n],[.87,.866,D],[1.21,.87,D],[1.21,.88,ft],[1.17,.883,mt],[1.17,.891,V],[1.29,.894,D],[1.29,.921,ft],[1.22,.927,V],[1.22,.939],[.89,.941],[.89,1]],n,14),i.ball(0,0,0,1,1,1,t?D:mt,24,16),i.ring(0,0,0,.986,.062,t?mt:D,28,6);for(let g of Ot)i.ring(0,g*.693,0,.71,.046,ft,24,6),i.ball(0,g*.944,0,.315,.122,.315,t?On:ft,14,8);let r=Cp(s,e.geometry(),120),o=Cp(s,i.geometry(),66),l=new hi,a=new Float32Array(360*9),c=new Ai(a,3);c.setUsage(ms),l.setAttribute("position",c);let h=new de({uniforms:{uClip:s.u.uCut,uClip2:s.u.uCut2,uEnv:s.u.uEnv,uReady:s.u.uHasEnv,uSun:s.u.uSun,opacity:{value:1},uGlass:{value:+t}},vertexShader:`varying vec3 vP;
   void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`
   uniform vec4 uClip,uClip2;uniform float opacity,uGlass,uReady;
   uniform vec3 uSun;uniform samplerCube uEnv;
   varying vec3 vP;
   float sat(float x){return clamp(x,0.,1.);}
   void main(){
    if(dot(uClip,vec4(vP,1.))<0.||dot(uClip2,vec4(vP,1.))<0.)discard;
    vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));
    vec3 I=normalize(vP-cameraPosition);
    if(dot(N,I)>0.)N=-N;
    vec3 R=reflect(I,N),ray=refract(I,N,.703);
    float rim=pow(1.-sat(dot(-I,N)),3.72);
    vec3 env=vec3(.75,.789,.87),back=vec3(.43,.5,.53);
    if(uReady>.5){
     env=textureLod(uEnv,R,.41).rgb;
     back=textureLod(uEnv,ray,1.14).rgb;
    }
    float pole=.5+.5*dot(N,normalize(vec3(.681,.71,.326)));
    vec3 deep=mix(vec3(.028,.164,.224),vec3(.041,.213,.202),uGlass);
    vec3 light=mix(vec3(.254,.672,.722),vec3(.443,.812,.716),uGlass);
    vec3 tint=mix(deep,light,pole*pole*.857);
    tint*=.77+.491*back;
    float band=(smoothstep(.05,.19,R.y)-smoothstep(.422,.61,R.y));
    float flutes=smoothstep(.046,.184,abs(fract(atan(R.x,R.z)*3.81971863)-.5));
    vec3 col=mix(tint,env*vec3(.91,1.015,1.115),.093+.635*rim);
    float gleam=pow(sat(dot(R,uSun)),112.);
    col+=vec3(1.,.899,.766)*(.59*band*flutes+gleam*1.28);
    col+=vec3(.077,.227,.245)*rim;
    float a=mix(.096,.359,uGlass)+.415*rim+.121*band*flutes+.45*gleam;
    gl_FragColor=vec4(col,opacity*min(.943,a));}`,transparent:!0,depthWrite:!1,side:we,forceSinglePass:!0}),u=new Se(l,h);u.renderOrder=71,u.frustumCulled=!1,u.userData.cast=!1,s.scene.add(u);let f=new vt,d=new Oe,p=R(),x=R();function m(g,y,b,_){let w=_>.004&&b>.002;if(r.visible=o.visible=u.visible=w,!w)return;let A=g.p.map(C=>C.multiplyScalar(b).add(y));o.count=A.length,r.count=g.e.length;let v=(t?.034:.024)*_;A.forEach((C,E)=>{f.makeScale(v*2.95,v*2.95,v*2.95).setPosition(C),o.setMatrixAt(E,f)}),g.e.forEach(([C,E],L)=>{p.subVectors(A[E],A[C]);let F=p.length();d.setFromUnitVectors(Gt,p.normalize()),r.setMatrixAt(L,f.compose(A[C],d,x.set(v,F,v)))});let M=0;for(let C of g.faces)for(let E=2;E<C.length;E++)for(let L of[C[0],C[E-1],C[E]])A[L].toArray(a,M),M+=3;h.uniforms.opacity.value=_*(g.faces.length>32?.45:1),l.setDrawRange(0,M/3),c.needsUpdate=r.instanceMatrix.needsUpdate=o.instanceMatrix.needsUpdate=!0}return{set:m,rods:r,beads:o,faces:u}}var eh=class{constructor(t){this.r=t,this.whole=Rp(t,!1),this.cut=Rp(t,!0),this.last="",this.body=[this.whole.rods,this.whole.beads,this.cut.rods,this.cut.beads];for(let i of this.body)i.layers.enable(7);t.activeGlass=[...this.body,this.whole.faces,this.cut.faces],this.lamp=new us(-7,7,7,-7,.01,25),this.lamp.layers.set(7),this.lamp.position.set(0,19,0),this.lamp.up.set(0,0,-1),this.lamp.lookAt(0,0,0),this.lamp.updateMatrixWorld();let e=new Ei(1280,1280,ui);e.compareFunction=ps,e.minFilter=e.magFilter=Ve,this.target=new Be(1280,1280,{depthTexture:e,format:Jn}),t.u.uGnomon.value=e,t.u.uGnomonVP.value.multiplyMatrices(this.lamp.projectionMatrix,this.lamp.matrixWorldInverse)}update(t,e,i=null){let n=i||va(e),r=JSON.stringify(n);if(this.last===r)return;this.last=r;let o=ap(n),l=w3.clone().addScaledVector(Gt,(n.plan||0)*8.72),a=n.section??+(n.mode==="section");this.whole.set(o.projected,l,n.scale,1-a),this.cut.set(o.sliced,l,n.scale*1.19,a),this.info={name:o.poly.name,mode:n.mode,angle:n.angle.slice(),slice:n.slice,height:o.height,vertices:o.poly.points.length,edges:o.poly.edges.length,section:[o.sliced.p.length,o.sliced.e.length,o.sliced.faces.length],alignment:n.plan||0};let c=this.r;c.scene.overrideMaterial=t.shadowMat,t.gl.setRenderTarget(this.target),t.gl.render(c.scene,this.lamp),t.gl.setRenderTarget(null),c.scene.overrideMaterial=null}};var A3=R(0,5,0),E3=67;function ih(s,t){let e=E3,i=1-s/e,n=[[i,0,0,0],[0,i,0,0],[0,0,i,0],[0,0,0,s]].map((o,l)=>{let a=xa(o,t);return a[3]=(l===3?1:0)-a[3]/e,a}),r=A3;return new vt().makeTranslation(r.x,r.y,r.z).multiply(new vt().fromArray(n.flat())).multiply(new vt().makeTranslation(-r.x,-r.y,-r.z))}function vr(s){let t=1-wt(444,464,s),e=Te(s,501.07,515,519.4,533);return[-.75*t+.532*e,.484*t+.188*e,.288*t-.243*e]}var ne=4.27,_e=8.48,Ra=.661;function Ip(){let s=jc(void 0,185,.02,31,.827),t=[R(-ne-.409,.089,1.265),R(-ne-.418,.089,1.046),R(-ne-.418,.105,.936),R(-ne-.413,.204,.891),R(-ne-.403,.286,.819)];for(let e of s)e.y*_e/10>.286&&e.y*_e/10<_e-.31&&t.push(R(-ne+e.x,e.y*_e/10,e.z+.009));t.push(R(-ne+.199,_e-.274,.839),R(-ne+.15,_e-.261,1.024),R(-ne+.134,_e-.113,1.031),R(-ne+.063,_e-.088,1.034),R(-ne+.018,_e+.037,1.035),R(-ne,_e+.037,.688));for(let e=0;e<=112;e++){let i=j*(1-e/112);t.push(R((ne+.024)*ct(i),_e+(ne+.024)*Z(i),Ra+.483*wt(.4,.13,i)))}for(let e=0;e<18;e++){let i=Ra+(6.01-Ra)*(e+1)/18+.031;if(e===0){t.push(R(ne,_e+.04,1.177),R(ne,_e-_e/36+.05,1.177));continue}t.push(R(ne,_e-e*_e/36+.036,i),R(ne,_e-(e+1)*_e/36+.036,i))}t.push(R(ne,_e/2+.036,6.42));for(let e=0;e<24;e++){let i=ne-2*ne*(e+1)/24-.034;t.push(R(i,_e/2-e*_e/48+.036,6.42),R(i,_e/2-(e+1)*_e/48+.036,6.42))}return t.push(R(-ne-.156,.034,6.42),R(-ne-.354,.039,6.25),R(-ne-.378,.037,5.45),R(-ne-.39,.037,2.071),R(-ne-.409,.046,1.456),t[0].clone()),t}var nh=Bd(Ip()),Pa=s=>wt(461,501,s);function xu(s){return nh.getPointAt(Pa(s)).applyMatrix4(ih(0,vr(s)))}function C3(s){$c(s,-ne,0,0,_e),Ue(s,ne,0,0,.788,_e,lt,54),Mi(s,0,_e,0,ne-.293,1.037,.793,ht,23);for(let t of Ot)s.box(t*ne,_e-.078,0,1.91,.169,1.98,ut,.009),s.box(t*ne,_e-.184,0,1.79,.053,1.84,D,.007),s.box(t*ne,-.277,3.35,2.293,.55,8.899,mt,.028),s.box(t*ne,-.39,-2,2.203,.739,2.61,ht,.014);for(let t=0;t<18;t++){let e=(6.01-Ra)/18,i=Ra+e*(t+.5),n=_e-t*_e/36;s.box(ne,n-.193,i,2.071,.386,e+.012,t%3?lt:ht,.013),s.box(ne,n-.22,i,2.072,.024,e+.016,V)}for(let t=0;t<24;t++){let e=2*ne/24,i=ne-e*(t+.5),n=_e/2-t*_e/48;s.box(i,n-.157,6.42,e+.016,.314,1.91,ht,.014),s.box(i,n-.157,6.42,e+.017,.025,1.915,V)}s.box(ne+.533,4.08,6.663,1.048,.308,1.334,lt,.017),s.box(-ne-.493,-.066,6.42,.964,.127,1.91,ut,.01),s.box(0,-.42,6.42,10.61,.719,2.113,ut,.022);for(let t of[ne,1.31,-1.634]){let e=(t+ne)*_e/(4*ne);Ue(s,t,0,6.49,.289,Math.max(.92,e-.166),ut,24)}s.line(Ip(),.041,_a,11),s.orient([0,_e+ne+.273,.604],dt(Ft,rt),()=>{s.drum(0,0,0,.241,.06,V,.008,32),s.ring(0,.061,0,.194,.008,ft),s.ball(0,.075,0,.143,.098,.143,no,24)})}function co(s){for(let t=-2;t<=2;t++){let e=6*t;Ue(s,e,0,0,.765,9.02,t%2?ht:mt,26),s.box(e,9.36,0,1.988,.658,1.871,lt,.03),t<2&&Mi(s,e+3,9.517,0,2.542,1.37,.501,lt,11)}s.box(0,-.373,0,26.1,.741,3.671,lt,.033),s.box(0,-.816,0,26.4,.146,3.799,mt,.009),s.box(0,12.865,0,26,.771,1.76,lt,.019),s.box(0,13.316,0,26.3,.134,1.827,D,.009);for(let t of Ot){s.box(0,12.591,.896*t,26.095,.052,.157,ut,.006),s.box(0,13.197,.896*t,26.095,.072,.157,V,.009);for(let e=-12;e<=12;e++)s.box(e*1.018,12.901,.891*t,1.005,.443,.103,e%6?lt:ut,.008),e%6===0&&s.orient([e*1.018,12.901,.947*t],dt(Ft,t*rt),()=>{s.drum(0,0,0,.172,.022,V,.004,16),s.drum(0,.022,0,.128,.027,ft,.006,16)})}}function R3(s){s.box(-12.295,-.48,0,13.204,.805,13.77,ut,.038);for(let t of Ot)s.box(-12.32+t*3.66,-.016,0,.57,.19,10.997,ht,.014),s.box(-12.32,-.016,5.25*t,6.876,.19,.488,ht,.014),s.box(-12.32+t*3.56,.083,0,.027,.011,10.46,D);s.box(-12.32,-.079,0,6.816,.015,10.064,ba),s.local(-14.958,.075,5.938,-.326,()=>gu(s)),s.box(-14.95,.008,5.938,3.1,.126,1.439,ht,.011),s.local(-13.82,.79,-4.13,0,()=>Ea(s)),s.rod([-13.82,1.17,-4.13],[-13.82,8.92,-4.13],.008,D),s.box(-13.82,9.064,-4.13,8.24,.29,.641,ht,.016),s.local(-17.7,0,0,rt,()=>co(s))}function gu(s){s.box(0,1.341,0,2.308,2.682,.641,ht,.014),s.box(0,1.336,-.326,2.048,2.611,.052,mt,.008),s.box(0,2.771,0,2.378,.182,.707,ht,.016),s.box(0,2.879,0,2.418,.041,.724,D,.006);for(let t of Ot){s.box(t*.472,1.341,.34,.936,2.618,.094,mt,.011),s.box(t*.987,1.34,.351,.067,2.681,.095,V,.004);for(let e=0;e<3;e++)s.arch(0,1.34,.391,.44+e*.064,.455+e*.064,.012,t>0?-rt:rt,t>0?rt:rt+j,D,27),s.drum(t*.971,.262+.985*e,.413,.052,.189,D,.007,18),s.box(t*1.155,.306+.985*e,0,.025,.027,.611,V,.003);for(let e of Ot)s.box(t*.472+e*.392,1.341,.391,.016,2.48,.012,D),s.box(t*.472,1.341+e*1.237,.391,.799,.016,.012,D);s.box(t*1.158,1.34,0,.02,2.372,.138,ut,.002),s.box(t*1.171,1.34,0,.012,2.357,.012,ft),s.rod([t*.128,1.111,.534],[t*.128,1.587,.534],.033,D,12);for(let e of[1.136,1.566])s.rod([t*.128,e,.377],[t*.128,e,.538],.032,V,12)}}function P3(s){s.local(0,13.32,-9.167,rt,()=>{for(let t of Ot)s.box(t*2.649,.158,0,.981,.368,26.06,ut,.03),s.box(t*2.649,.387,0,1.119,.109,26.152,ht,.013),s.box(t*2.649,.449,0,1.148,.042,26.206,D,.004),s.box(t*.644,3.03,0,.111,.169,26.197,V,.016),s.box(t*.644,3.136,0,.079,.053,26.259,ft,.011);for(let t=-4;t<=4;t++){let e=t*3.183;s.arch(0,.382,e,2.256,2.816,.352,0,j,ht,28);for(let i of Ot)s.arch(0,.382,e+i*.188,2.638,2.687,.052,0,j,D,30);if(Math.abs(t)===4){s.arch(0,.382,e,2.736,2.954,.45,0,j,lt,29),s.arch(0,1.37,e,.749,.886,.231,0,Lt,V,40),s.arch(0,1.37,e,.769,.809,.25,0,Lt,ft,40);for(let i=0;i<20;i++){let n=i*Lt/20;s.rod([.87*Z(n),1.37+.87*ct(n),e],[1.05*Z(n),1.37+1.05*ct(n),e],.029,D,6)}}if(t===4)break;for(let i=0;i<6;i++){let n=.005+i*.222;s.arch(0,.382,e+1.592,2.438,2.692,2.957,n,n+.218,lt,4),s.arch(0,.382,e+1.592,2.438,2.692,2.957,j-n-.218,j-n,lt,4)}}})}function I3(s){for(let t of Ot)s.orient([16.276+t*.32,7.71,0],dt(Ce,-t*rt),()=>{for(let[i,n]of[[1,D],[.985,V],[.864,D],[.833,D]])s.ring(0,0,0,4.676*i,.031,n,98,6);Ke(s,0,0,0,4.676*.962,96,.079,D);for(let i=0;i<4;i++)s.local(0,.009,0,rt*i,()=>{for(let n of[1.37,2.74])s.box(0,0,n,2*n,.061,.051,D);s.rod([1.37,0,1.37],[2.74,0,2.74],.039,ft,8);for(let n=-5;n<=5;n++)s.box(n*.228,0,2.051,.016,.022,1.315,V)});Ri(s,0,.03,0,.982)})}function L3(s){let t=dt(Gt,-.476).multiply(dt(Ft,-.327));s.orient([8.915,-8.044,-17.113],t,()=>{s.arch(0,0,0,26.442,26.787,.29,0,Lt,V,256),s.arch(0,0,.121,26.469,26.736,.07,0,Lt,D,256),s.arch(0,0,-.019,27.446,27.51,.122,0,Lt,ft,256),s.arch(0,0,-.122,25.675,25.742,.109,0,Lt,D,256);for(let e=0;e<144;e++)s.orient([0,0,0],dt(Ce,e*Lt/144),()=>{let i=e%6===0?1.724:e%3===0?.809:.227;s.box(0,26.478-i*.486,.004,e%6?.047:.106,i,.083,D),e%6===0&&(s.box(0,27.093,0,.113,.838,.26,V),s.orient([0,26.595,.039],dt(Ft,rt),()=>{s.drum(0,-.213,0,.369,.388,ut,.008,20),s.ring(0,.184,0,.323,.026,D,24),s.ball(0,.219,0,.149,.071,.149,e%36?D:no,16)}))})})}function D3(s,t){hn(s,t,()=>{let e=t.width*.5,i=t.height*.5;s.box(0,i,-.441,2*e,2*i,.069,mt,.017);for(let n of Ot)s.box(n*(e-.114),i,-.479,.034,2*i-.226,.02,D,.005),s.box(0,i+n*(i-.114),-.479,2*e-.226,.032,.02,D,.005);s.orient([0,i,-.48],dt(Ft,-rt),()=>{s.drum(0,0,0,e*.797,.074,ut,.01,64);for(let n of[.813,.777,.618,.386,.36])s.ring(0,.078,0,e*n,.024,D,96);Ke(s,0,.082,0,e*.753,96,.093,D);for(let n=0;n<8;n++)s.local(0,.101,0,n*j/4,()=>{let r=e*.256,o=e*.418;s.rod([r,0,r],[o,0,o],.022,D,7);for(let l of[r,o])s.rod([-l,0,l],[l,0,l],.017,D,7)});s.ball(0,.118,0,e*.125,.17,e*.125,no,22)})})}function Lp(s,t){s.leaves4=[];let e=(i,n,r)=>{let o=se(s,n,r);return o.matrixAutoUpdate=!1,o.frustumCulled=!1,s.leaves4.push({w:i,m:o}),o};e(0,"The knot",C3),e(-8.9,"The pool remembered",R3),e(11.31,"Up became west",i=>{i.orient([15.96,7.71,0],dt(Ce,rt),()=>i.local(0,0,18,0,()=>mu(i,!1))),i.box(16.266,7.71,0,.572,11.92,10.31,ut,.065),i.box(16.532,7.71,0,.102,12.36,10.77,ht,.016),I3(i);for(let n of Ot)Ue(i,16.18,0,n*4.68,.47,13.66,lt,26)}),e(-14.8,"Long transept",i=>{i.local(0,.033,-6.52,0,()=>co(i)),i.local(0,.033,-11.815,0,()=>co(i)),P3(i)}),e(17.8,"The other elevation",i=>{i.orient([.3,15.94,-15.211],dt(Ce,j),()=>i.local(0,0,0,rt,()=>co(i))),i.local(-.2,15.835,-14.202,rt,()=>{i.box(0,.031,0,19.77,.31,3.51,ht,.023),Ms(i,[-8,.193,-1.52],[8,.193,-1.52],9)}),i.local(3.2,15.74,-16.42,-.23,()=>gu(i))}),e(-3.4,"Chapel of the cabinet",i=>{i.local(8.94,0,4.84,-.47,()=>gu(i)),i.box(9.45,-.36,2.48,8.94,.719,9.84,lt,.04),i.box(9.45,-.837,2.48,9.19,.229,10.021,ut,.022);for(let n of[6.23,12.91])Ue(i,n,-7.19,4.864,.52,6.3,lt,24)}),e(5.17,"Suspended cloister",i=>{i.orient([0,-.986,-3.11],dt(Ce,j),()=>co(i));for(let n of Ot)i.local(8.93*n,-14.62,.39,rt,()=>co(i));i.box(0,-15.35,0,25.031,.92,16.4,ut,.076);for(let n of Ot)i.box(n*12.544,-15.22,0,.069,.103,16.404,D,.016),i.box(0,-15.22,n*8.233,25.063,.103,.069,D,.016);i.box(0,-16,0,25.368,.36,16.647,ht,.04),i.orient([0,-15.919,0],dt(Ft,j),()=>Ri(i,0,.276,0,6.33))}),se(s,"The graduated circle",L3,{cast:!1}),se(s,"The fixed axes",i=>{for(let n of Ot)i.box(5.927*n,-.384,6.893,4.447,.725,2.118,ut,.031),i.box(5.927*n,-.793,6.893,4.522,.093,2.224,D,.014),i.box(4.31*n,-.369,-4.661,2.063,.704,4.042,ht,.032),i.box(4.31*n,-.799,-4.661,2.161,.153,4.184,ut,.011);i.box(0,-.478,7.996,10.012,.881,.924,ut,.034);for(let n of s.gates)Vi(i,n,ut,!1),D3(i,n);i.box(0,-.481,10.78,6.82,.927,6.832,lt,.038),i.box(0,-1.032,10.78,7.21,.197,6.981,mt,.036),i.box(-8.94,-.442,-6.79,4.97,.859,11.971,lt,.023),i.box(-8.94,-.963,-6.79,5.12,.169,12.172,ut,.013);for(let n of Ot)Ms(i,[n*3.287,0,7.51],[n*3.287,0,12.097],4),i.box(-8.94+n*2.38,.005,-6.62,.026,.019,10.496,V)})}function Dp(s,t,e=vr(t)){let i=e.join(",");if(s.fourthKey!==i){for(let{w:n,m:r}of s.leaves4)r.matrix.copy(ih(n,e)),r.matrixWorldNeedsUpdate=!0;s.fourthKey=i,s.fourthAngles=e}s.u.uTrace.value=Pa(t),s.u.uSource&&s.u.uSource.value.copy(nh.getPointAt(Pa(t))).applyMatrix4(s.leaves4[0].m.matrix)}var Np=`
varying vec3 point,normalIn;
varying float crest;
attribute float edge;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 point=p.xyz;normalIn=mat3(modelMatrix)*normal;
 crest=edge;gl_Position=projectionMatrix*viewMatrix*p;
}`,Up=`
uniform vec4 uCut,uCut2;
uniform vec3 uSun;
uniform samplerCube uLens;
varying vec3 point,normalIn;
varying float crest;
float sat(float v){return clamp(v,0.,1.);}
void main(){
 if(min(dot(uCut,vec4(point,1.)),dot(uCut2,vec4(point,1.)))<-.0005)discard;
 vec3 v=normalize(point-cameraPosition),N=normalize(normalIn);
 if(dot(N,v)>0.)N=-N;
 vec3 R=reflect(v,N);
 float cosI=sat(dot(-v,N));
 float f=.046+.954*pow(1.-cosI,3.33);
 vec3 room=textureLod(uLens,R,.48).rgb;
 float blue=smoothstep(-.51,.6,R.y);
 vec3 wet=mix(vec3(.104,.237,.278),vec3(.604,.739,.769),blue);
 float win=smoothstep(.247,.315,R.y)*(1.-smoothstep(.67,.748,R.y));
 win*=smoothstep(.015,.137,abs(fract(3.12*R.z/(abs(R.x)+.23))-.5));
 float glint=pow(sat(dot(R,normalize(vec3(-.281,.779,.691)))),81.);
 glint+=pow(sat(dot(R,uSun)),38.)+.488*win;
 vec3 c=room*(.88+f*.47)+wet*.225;
 c+=vec3(1.,.958,.887)*(glint+.294*crest);
 float a=.167+.65*f+.36*crest+glint*.55;
 float foot=smoothstep(-.119,-.103,point.y);
 gl_FragColor=vec4(c,sat(a+.063)*foot);
}`;function vu(s,t,e,i,n,r){let o=new hi,l=new Float32Array(s*t*3),a=new Float32Array(s*t),c=[],h=new Ai(l,3).setUsage(ms);o.setAttribute("position",h),o.setAttribute("edge",new Ai(a,1));for(let d=0;d<t;d++)for(let p=0;p<s;p++){let x=s*d+p,m=s*d+(p+1)%s;a[x]=wt(.69,.975,d/(t-1)),d+1<t&&c.push(x,m,x+s,x+s,m,m+s)}o.setIndex(c);let u=new Se(o,e);return u.userData.cast=!1,u.name=n,u.frustumCulled=!1,u.renderOrder=r,i.add(u),{mesh:u,around:s,rings:t,attr:h,update:()=>{h.needsUpdate=!0,o.computeVertexNormals()}}}var ho=class{constructor(t,e){this.group=new Fi,t.scene.add(this.group),this.group.visible=!1,this.y=e;let i=new de({uniforms:t.u,vertexShader:Np,fragmentShader:Up,transparent:!0,side:we,depthWrite:!1,forceSinglePass:!0});this.mantle=vu(212,19,i,this.group,"Leading sheet",93),this.spout=vu(47,24,i,this.group,"Rebound",94),this.stem=vu(50,23,i,this.group,"Meniscus",95),this.sites=Array.from({length:212},(o,l)=>{let a=l*Lt/212;return{x:Z(a),z:ct(a),a,rough:.005*Z(7*a+.35)+.003*Z(13*a+1.12)+.002*ct(22*a)}});let n=Ye(7847);this.arcs=Array.from({length:42},(o,l)=>({q:Lt*(l+.41*n())/42,r:.00151+.0044*n(),delay:.055+n()*.081,life:.131+n()*.341,h:.016+n()**1.45*.143,travel:n()*.166+.051,veer:(n()-.5)*.94}));let r=new Xo(1,12,8);r.setAttribute("edge",new Ai(new Float32Array(r.attributes.position.count).fill(.36),1)),this.spray=new hs(r,new de({vertexShader:Np.replace("vec4 p=modelMatrix","vec4 p=modelMatrix*instanceMatrix"),fragmentShader:Up,uniforms:t.u,transparent:!0,depthWrite:!1}),44),this.spray.name="Aerosol",this.spray.frustumCulled=!1,this.spray.userData.cast=!1,this.spray.instanceMatrix.setUsage(ms),this.spray.renderOrder=96,this.group.add(this.spray),this.matrix=new vt}column(t,e,i,n,r){let{around:o,rings:l,attr:a}=t;for(let c=0;c<l;c++){let h=c/(l-1),u=h*h*(3-2*h),f=n*(.0096+.043*Math.exp(-8*h)+.018*Math.exp(-12*(1-h)));r||(f*=Math.sqrt(1-h*h)),f*=1+.026*Z(h*16+e*40);for(let d=0;d<o;d++){let p=Lt*d/o;a.setXYZ(c*o+d,f*Z(p)+i*u,-.005+(e+.005)*u,f*ct(p)+i*h*.23)}}t.update()}step(t,e,i,n){let r=this.group,o=this.mantle,l=this.stem,a=this.spout,c=t?.age??1,h=!!t&&c>=0&&c<.74;if(r.visible=h||!!n,!r.visible)return;if(r.position.copy(h?t.p:i),r.position.y=this.y,l.mesh.visible=!!n,o.mesh.visible=h&&c<.376,a.mesh.visible=h&&c>.08&&c<.562,this.spray.visible=h,n){let x=wt(556.19,556.678,n)*(1-wt(556.85,557.103,n));this.column(l,Math.max(.004,e-this.y-.025)*(1-wt(556.923,557.161,n)),0,x+.001,!0)}if(!h)return;let u=ot(t.strength*.78,.42,1.32);if(o.mesh.visible){let x=ot(c/.376),m=.031+.159*(1-(1-x)**1.64),g=Z(j*x)**.885*(1-.6*x);for(let y=0;y<o.around;y++){let{x:b,z:_,a:w,rough:A}=this.sites[y],M=(.5+.5*Z(11*w+.92*Z(4*w)+1.13*x))**3.31*(.53+.29*Z(5*w)+.13*Z(8*w-.34)+.17*ct(2*w)),C=(.042+.014*ct(7*w-.85*x)+.009*Z(19*w-2*x)+.077*M)*g*u;for(let E=0;E<o.rings;E++){let L=E/(o.rings-1),F=L*L,U=wt(.78,1,L),P=.036*Math.exp(-7*L)-.008*Z(j*L)+(.018+.042*x)*F+.008*U,k=m+A+P*(.89+.23*M)+F*.003*Z(w*18-L*3),G=-.007+(C+.007)*(F*(2-L)+.115*Z(j*L))-.007*U*U-.017*wt(.76,1,x);o.attr.setXYZ(E*o.around+y,k*b,G,k*_)}}o.update()}if(a.mesh.visible){let x=.123*Te(c,.098,.296,.31,.562)*u;this.column(a,x,.008*Z(c*9),.151+.811*Te(c,.08,.19,.28,.562),!1)}let f=0,d=(x,m,g,y,b)=>{this.matrix.makeScale(y,y*b,y).setPosition(x,m,g),this.spray.setMatrixAt(f++,this.matrix)};for(let x of this.arcs){let m=(c-x.delay)/x.life;if(m<0||m>=1)continue;let g=(.018+.031*Z(5*x.q)**2)*(1-m)+4*m*(1-m)*x.h*u,y=.071+x.delay*.48+x.travel*m,b=x.q+x.veer*m;d(y*Z(b),g,y*ct(b),x.r*Te(m,0,.069,.83,1),1.02+.71*Math.abs(m-.5))}let p=(c-.261)/.467;p>0&&p<1&&d(.006-.015*p,u*((1-p)*.109+.488*p*(1-p)),.004*p,.0131*Te(p,0,.12,.864,1),1.081),this.spray.count=f,this.spray.instanceMatrix.needsUpdate=!0}};var fn=.32,dn=73.24,fo=576.8,Xs=324.15,po=357.76,Pi=.115,N3=s=>$i(s-fn,600);function kn(s){if(s>=554&&s<fo){let t=Dn(556.25,fo,s);return ri+.039*wt(554.5,556.95,s)+(Qi-ri-.039)*Math.pow(t,1.56)}if(s>=fo||s<fn){let t=Dn(fo,600+fn,s<fn?s+600:s);return ri+(Qi-ri)*(1-t)*(1-.816*t+.41*t*t)+.047*wt(.896,1,t)}return s<fn+.124?ri+.047-1.04*(s-fn):s>dn-3.1&&s<dn?Ct(Qi,ri,((s-dn+3.1)/3.1)**2):ri-.9}function yu(s,t){for(let e=1;e<s.length;e++)if(t<=s[e][0]){let i=s[e-1],n=s[e],r=ot((t-i[0])/(n[0]-i[0])),o=s[Math.max(e-2,0)],l=s[Math.min(e+1,s.length-1)],a=n[0]-i[0];return R(...i.slice(1).map((c,h)=>{let u=h+1,f=(n[u]-o[u])/(n[0]-o[0]),d=(l[u]-i[u])/(l[0]-i[0]);return c+(n[u]-c)*r*r*(3-2*r)+a*r*(1-r)*(f*(1-r)-d*r)}))}return R(...s.at(-1).slice(1))}var Fp=[[317,322.51],[324.38,329.98],[331.85,337.62]],_u=(s,t)=>{let e=ot(s)*12,i=Math.floor(e),n=e-i;return t*qi+qi-ao*(i+n*n)+Pi+.024*Z(n*j)};function bu(s){let t,e="N";if(s<246||s>366)return null;if(s<317){let i=Dn(315.05,316.27,s),n=Dn(316.27,317,s);t=R(-3.227,qi+Pi+.344*(1-i*i)+.051*Math.abs(Z(j*n*2))*(1-n),pi-3.11+.71*n*n)}else if(s<322.51){let i=Dn(317,322.51,s);t=R(-3.227,_u(i,0),pi-2.4+i*4.8)}else if(s<Xs)t=yu([[322.51,-3.227,Pi,-15.6],[323.28,-3.264,Pi,-14.387],[323.84,-2.968,Pi,-13.727],[Xs,-2.6,Pi,-13.58]],s);else if(s<324.38)t=R(Ct(-2.6,-2.4,Dn(Xs,324.38,s)),zs+Pi,-13.58);else if(s<329.98){let i=Dn(324.38,329.98,s);t=R(-2.4+4.8*i,_u(i,3),Ct(-13.58,-13.066,wt(.077,.153,i)))}else if(s<331.85)t=yu([[329.98,2.4,6.12+Pi,-13.066],[330.43,2.912,6.12+Pi,-13.339],[331,3.33,6.12+Pi,-14.306],[331.85,3.45,6.12+Pi,-15.6]],s);else if(s<337.62){let i=Dn(331.85,337.62,s);t=R(3.45,_u(i,2),-15.6-4.8*i)}else if(s<343)t=yu([[337.62,3.45,4.08+Pi,-20.4],[338.36,3.77,4.08+Pi,-21.06],[339.55,4.84,4.17,-21.46],[340.48,5.26,3.176,-20.58],[341.8,5.38,.175,-18.78],[342.23,5.46,.363,-18.51],[342.75,5.53,.136,-18.31],[343,...$e(5.598,.148,-.1).toArray()]],s);else if(s<po){let i=Dn(343,po,s),n=5.598+5.402*i;t=$e(n,.148,-.1)}else{e="O";let i=s-po;t=R(-.1,.148,11-1.686*(1-Math.exp(-i*.286)))}return{p:t,room:e}}var uo,mo=120,yr=315,sh=dt(Ce,rt).multiply(dt(Gt,rt));function U3(){let s=[dt()],t=bu(yr),e=dt();for(let i=1;i<=(366-yr)*mo;i++){let n=yr+i/mo,r=bu(n);i===Math.round((Xs-yr)*mo)&&(t.p.y+=zs),r.room!==t.room&&(t.p.sub(R(11,2.2,pi-2.2)).applyQuaternion(sh).add(R(0,0,11)),e.premultiply(sh));let o=r.p.clone().sub(t.p),l=n<343?Gt:lo(r.room,r.p),a=R().crossVectors(l,o),c=n>339.47&&n<341.87?.107:1;if(a.lengthSq()>1e-13){let h=a.length()*c/Pi;e.premultiply(dt(a.normalize(),h)).normalize()}s.push(e.clone()),t=r}return s}function go(s){let t=bu(s);if(!t)return null;uo??=U3();let e=ot((s-yr)*mo,0,uo.length-1),i=Math.floor(e),n=uo[i].clone();if(i<uo.length-1){let r=yr+i/mo,o=yr+(i+1)/mo;r<po&&o>=po?(n.slerp(uo[i+1].clone().premultiply(sh.clone().invert()),e-i),s>=po&&n.premultiply(sh)):n.slerp(uo[i+1],e-i)}return{id:"lapis-6",p:t.p,q:n,room:t.room,scale:Te(s,246,249,364,366)}}var rh=class{constructor(t,e,i){this.meshes=[],this.rooms=t;for(let n of Object.values(t)){let r=new de({uniforms:{...n.u,uBodyClip:{value:new fe(0,0,0,1)}},vertexShader:n.mat.vertexShader,fragmentShader:n.mat.fragmentShader.replace("uniform float uLod;","uniform vec4 uBodyClip;uniform float uLod;").replace("if(outside(vP))discard;","if(outside(vP)||dot(vec4(vP,1.),uBodyClip)<-.00001)discard;"),side:we});for(let o=0;o<2;o++){let l=new Se(e,r);o&&(l.material=new de({uniforms:{...r.uniforms,uBodyClip:{value:new fe(0,0,0,1)}},vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:we})),l.visible=!1,l.userData.cast=!1,l.name=i,n.scene.add(l),this.meshes.push({r:n,i:o,o:l})}}}show(t,e,i=R(1,1,1)){for(let{o:c}of this.meshes)c.visible=!1;if(!t||t.scale<.001)return;let n=this.rooms[t.room],r=t.p,o=n.gates.find(c=>(c===t.gem||c===t.afterGem||!c.optical&&c.passable!==!1)&&c.open&&c.enabled&&c.side(r)>=-1e-4&&c.side(r)<e&&c.contains(r,-e)),l=(c,h,u,f,d)=>{let{o:p}=this.meshes.find(m=>m.r===c&&m.i===h);p.layers.set(t.sheet==null?0:1+(t.sheet^(h&&o?.flip||0))),p.visible=!0,p.position.copy(u),p.quaternion.copy(f),p.scale.copy(i).multiplyScalar((t.scale??1)*(h&&o?.ratio||1));let x=p.material.uniforms.uBodyClip.value;d?x.set(d.normal.x,d.normal.y,d.normal.z,d.constant):x.set(0,0,0,1)},a=o||(t.afterGem&&t.afterGem.side(r)<e?t.afterGem:null);if(l(n,0,r,t.q,a?.plane),a){let c=this.meshes.find(h=>h.r===a.out.room&&h.i===1).o;l(a.out.room,1,a.point(r),a.orientation(t.q),a.out.plane),c.scale.copy(i).multiplyScalar((t.scale??1)*(a.ratio||1))}}},oh=class{constructor(t){let e=t.C,i=new cn;i.ball(0,0,0,.048,.048,.048,hp,64,40),this.drop=new rh(t,i.geometry(),"Drop"),this.splash=new ho(e,ri),this.r=e,this.rings=[],this.count=0}strike(t,e,i=.9){this.rings.unshift({p:t.clone(),t:e,strength:i}),this.rings.length=Math.min(4,this.rings.length),this.count++}update(t,e,i){let n=$i(t,600),r=+(t>=fo),o=kn(n),l=!i&&(n<fn+.124||n>554||n>dn-3.1&&n<dn),a=l?n>=554&&n<fo?wt(554.2,556.9,n):1:0,c=1+.045*Z((n>300?n-600:n)*4)+.186*Te(n,556.12,556.97,557.016,557.61);this.drop.show({p:R(ye.x,o,ye.z),room:"C",q:dt(),sheet:r,scale:a},.062,R(.997/c**.5,c,.997/c**.5));let h=[];if(!i){let f=N3(n);f<9&&h.push({p:ye,age:f,strength:1.32});let d=n-dn;d>=0&&d<9&&h.push({p:ye,age:d,strength:2.17}),n>554&&n<567&&h.push({p:ye,age:n-555.6,strength:.41})}for(let f of this.rings)e-f.t<8&&h.push({...f,age:e-f.t});this.r.u.uDrop.value.forEach((f,d)=>{let p=h[d];p?f.set(p.p.x,p.p.z,p.age,p.strength):f.set(0,0,-1,0)});let u=h.find(f=>f.age>=0&&f.age<.74&&f.strength>.52);this.splash.y=this.r.flat,this.splash.step(u,o,ye,l&&n>556.17&&n<557.236?n:0),this.counter&&this.r.upper?.visible?(this.counter.y=this.r.upper.position.y,this.counter.step(u,o,ye,0)):this.counter&&(this.counter.group.visible=!1)}};function F3(s,t,e,i){let n=R(1,0,0).applyQuaternion(t.q),r=e.clone().lerp(R(0,1,0).applyQuaternion(t.q),Math.min(1,Math.max(0,(Math.abs(i.dot(e))-.38)/.42))).normalize(),o=[[.196,-.282,.146],[.146,-.251,-.137],[.036,-.304,0],[.274,.178,.199],[.274,.178,-.199],[.021,.317,.031]];t:for(let[l,a,c]of o){let h=t.p.clone().addScaledVector(i,l).addScaledVector(r,a).addScaledVector(n,c);for(let f of s.gates){if(!f.enabled||f.optical)continue;let d=f.side(t.p),p=f.side(h);if(d*p>0||Math.abs(d)>1||!f.contains(h,-.5))continue;let x=d>=0?1:-1;h.addScaledVector(f.n,x*Math.min(.016,Math.abs(d))-p)}if(h.distanceTo(t.p)<.226||s.id==="C"&&Math.abs(h.x)<3.4&&Math.abs(h.z)<5.1&&h.y<ri+.036)continue;let u=t.p.clone();for(let f=1;f<=8;f++){let d=t.p.clone().lerp(h,f/8);if(to(s,d,u,.028+(.118-.028)*f/8,!1))continue t;u.copy(d)}return h}return null}var ah=class{constructor(t,e,i){let n=new cn;yp(n,Pi),this.visual=new rh(t,n.geometry(),"Lapis • VI"),this.rooms=t,this.water=e,this.audio=i,this.body=null,this.crossings=[],this.elapsed=0}film(t){this.present(go(t))}present(t){for(let e of Object.values(this.rooms))e.u.uBall.value.set(1e4,0,0);if(t){let e=this.rooms[t.room].u;e.uBall.value.copy(t.p),e.uBallInv.value.setFromMatrix4(new vt().makeRotationFromQuaternion(t.q)).transpose()}this.visual.show(t,Pi*(t?.scale||1))}fallAt(t,e,i="C",n=0){this.body={id:"lapis-6",room:i,sheet:n,p:t.clone(),v:e.clone(),q:dt(),scale:1,wet:!1,rests:!1},this.crossings=[],this.elapsed=0,this.present(this.body)}launch(t){let e=this.rooms[t.room],i=lo(e.id,t.p),n=R(0,0,-1).applyQuaternion(t.q),r=F3(e,t,i,n);if(!r)return null;let o=n.dot(i);o<-.34&&n.addScaledVector(i,-.34-o).normalize();let l=this.body={id:"lapis-6",room:e.id,sheet:t.sheet||0,p:r,q:dt(),v:n.multiplyScalar(3.66),scale:1,wet:!1,rests:!1};return this.crossings=[],this.elapsed=0,this.present(l),l}reset(){this.body=null,this.crossings=[],this.present(null)}step(t,e){if(!this.body||this.body.rests)return;this.elapsed+=t;let i=Math.max(1,Math.ceil(t*144)),n=t/i;for(let r=0;r<i;r++)this.move(n,e);this.present(this.body)}move(t,e){let i=this.body,n=this.rooms[i.room],r=lo(n.id,i.p);if(i.gem){let x=i.gem;i.v.y-=.224*t;let m=i.p.clone().addScaledVector(i.v,t);if(i.q.premultiply(dt(Ft,t*3.73)),x.side(m)>0){i.p.copy(m);return}i.p=x.point(m),i.q=x.orientation(i.q),i.v=x.direction(i.v).multiplyScalar(x.ratio),i.scale=1,i.afterGem=x.out,i.gem=null,this.crossings.push(x.id);return}i.v.addScaledVector(r,-7.6*t);let o=i.p.clone().addScaledVector(i.v,t),l=da(n,i.p,o,.016);if(l){let x=l.gate;o=x.point(o).addScaledVector(x.out.n,1e-4),i.p=x.point(i.p),i.v=x.direction(i.v),i.q=x.orientation(i.q),i.room=x.out.room.id,i.sheet^=x.flip,x.ratio&&x.ratio!==1&&(i.v.multiplyScalar(x.ratio),i.scale=ot(i.scale*x.ratio,.11,6),i.paper=x.out),r=x.direction(r),n=x.out.room,this.crossings.push(x.id)}i.paper&&i.paper.side(o)>.126*Math.max(1,i.scale)&&(i.scale=Ct(i.scale,1,1-Math.exp(-3.54*t)),Math.abs(1-i.scale)<.002&&(i.scale=1,i.paper=null));let a=Pi*i.scale,c=0;if(n.id==="C"){let x=Math.abs(o.x)<3.303&&Math.abs(o.z)<5.033;if(c=x?-.541:0,x&&o.z<-4.135&&Math.abs(o.x)<1.367&&(c=-.405+.086*ot(Math.floor((-o.z-4.271)/.176),0,3)),o.z>7.245&&o.z<12.68&&o.x>-7.99&&o.x<6.9&&i.p.y>5.61&&(c=5.65),o.x>-7.7&&o.x<-5.46&&o.z>=-4.6&&o.z<7.27){let m=Math.ceil((o.z+4.6)/.349)*5.65/34;m<i.p.y+.15&&(c=m)}x&&n.upper?.visible&&o.y+a>=n.upper.position.y&&i.p.y<=n.upper.position.y&&i.v.y>0&&(o.y=n.upper.position.y-a,i.v.y*=-.271,this.water.strike(o,e,2.44),this.audio?.fx("water",n.id,o,.81,{aloft:!0,rate:.789})),x&&o.y<n.flat+a&&!i.wet&&(i.wet=!0,this.water.strike(o,e,1.71),this.audio?.fx("water",n.id,o,.79,i.afterGem?{binaural:!0}:void 0),i.v.multiplyScalar(i.afterGem?.17:.57))}else n.id==="N"?c=th(o,i.p.y):n.id==="O"&&(c=Ca(o.x,o.z));let u=r.z>.001?o.clone().sub($e(o.x,.016)).dot(r):o.y-c,f=i.v.dot(r);if(i.contact=u<a+.021,u<a){o.addScaledVector(r,a-u),f<-.61&&!i.wet&&this.audio?.fx("strike",n.id,o,Math.min(.9,-f*.126)),f<0&&i.v.addScaledVector(r,-f*(Math.abs(f)<.39?1:i.wet&&i.afterGem?1.073:1.43));let x=r.clone().multiplyScalar(i.v.dot(r));i.v.sub(x).multiplyScalar(Math.exp(-(i.wet?2.8:.981)*t)).add(x),i.v.length()<.047&&this.elapsed>.7&&(i.rests=!0,i.v.set(0,0,0))}for(let x of n.gates){if(!x.enabled||x.optical)continue;let m=x.side(i.p),g=x.side(o);if(x.contains(o,-a)&&(m<=-.055||!x.open||x.passable===!1)&&Math.abs(g)<a){let y=m<0?-1:1;o.addScaledVector(x.n,a*y-g),i.v.addScaledVector(x.n,-1.52*i.v.dot(x.n))}}let d=Uc(n,o,i.p,a,i.v);d>0&&(i.contact=!0),d>0&&f<0&&u>=a&&i.v.dot(r)>=-1e-5&&d<.4&&(i.v.multiplyScalar(Math.exp(-.981*t)),this.elapsed>.7&&i.v.length()<.046&&(i.rests=!0,i.v.set(0,0,0))),d>.84&&!i.wet&&e-(i.lastStrike??-1/0)>.057&&(this.audio?.fx("strike",n.id,o,Math.min(.65,d*.121)),i.lastStrike=e);let p=R().crossVectors(r,i.v);p.lengthSq()>1e-6&&i.q.premultiply(dt(p.clone().normalize(),p.length()*t/a)),i.p.copy(o)}};var xo=R(1.054,.139,-2.218),vo=R(.182,.21,-3.969),yo=46.3,hh={room:"C",p:R(-3.02,1.286,4.575),q:zi([-3.02,1.286,4.575],[.52,2.462,-4.77]),fov:58,focus:9};var lh=s=>new Oe().setFromRotationMatrix(s);function O3(s,t,e){let i=t.t-s.t,n=ot((e-s.t)/i),r=n*n*(3-2*n);return s.v.map((o,l)=>Ct(o,t.v[l],r)+n*(1-n)*i*(s.d[l]*(1-n)-t.d[l]*n))}function B3(s){s.forEach((t,e)=>{let i=s[Math.max(0,e-1)],n=s[Math.min(s.length-1,e+1)];t.d=t.v.map((r,o)=>{if(i===t||n===t||t.still)return 0;let l=(r-i.v[o])/(t.t-i.t),a=(n.v[o]-r)/(n.t-t.t);return l*a<=0?0:2*l*a/(l+a)})})}var ch=class{constructor(t){this.g=t;let e={time:0,room:"C",m:new vt,back:new vt,rot:dt(),id:"pool"};this.charts=[e],this.keys=[];let i=this.keys,n=(c,h,u,f=52,d=Gt,p=!1)=>{let x=ki(h),m=ki(u),g=x.distanceTo(m),y=lh(e.m).multiply(zi(x,m,d)),b=i.at(-1);if(b&&b.t>=c)throw Error("Nonmonotone camera key "+c);b&&y.dot(b.q)<0&&y.set(-y.x,-y.y,-y.z,-y.w),i.push({t:c,q:y,still:p,v:[...x.applyMatrix4(e.m).toArray(),...y.toArray(),f,g]})},r=(c,h,u,f,d,p,x=Gt)=>{let m=t[h];if(e.room!==m.room.id)throw Error("Incorrect chart "+h);n(c,R(u,f,0).applyMatrix4(m.m),d,p,x);let g=e.m.clone().multiply(m.out.map),y=g.clone().invert();e={time:c,m:g,back:y,rot:lh(y),room:m.out.room.id,id:h},this.charts.push(e)};n(0,xo,vo,yo,Gt,!0),n(1.6,xo,vo,yo,Gt,!0),n(4.98,[.724,.166,-2.846],[.18,-.067,-4.525],43),n(8.77,[-.021,.237,-3.963],[-.247,-.024,-5.059],39),n(12.36,[-.428,.145,-4.681],[-.205,-.038,-5.114],36),n(15.61,[-.733,.105,-4.447],[-.124,-.017,-5.086],36),n(21.53,[-1.852,.337,-2.882],[-1.44,.404,-4.18],44),n(25.6,[-2.021,.8,-3.46],[-1.5,.781,-4.13],43),n(29.21,[-1.143,.939,-3.272],[-1.5,.794,-4.12],39),n(34.12,[-.325,1.027,-2.338],[-.769,.833,-4.666],47),n(38.6,[.781,1.16,-2.676],[3.913,1.69,-5.19],49),n(43.6,[2.931,1.39,-3.234],[4.199,1.36,-4.682],46),n(47.32,[3.86,1.579,-4.231],[4.221,1.514,-4.634],40),n(51.43,[3.534,1.919,-3.676],[4.172,1.978,-4.568],45),n(56.2,[2.836,1.985,-.764],[3.092,2.323,-5.38],54),n(60,[1.536,1.531,2.13],[.448,2.181,-6.921],56),n(65,[.716,2.103,2.559],[-.441,2.432,-7.57],55),n(70.93,[-.44,5.388,-.58],[.03,1.016,-6.73],58),n(73.96,[-.27,5.779,-.908],[.162,1.204,-6.024],58),n(77.9,[.66,5.65,-1.19],[.27,1.516,-6.54],59),n(83.55,[-1.851,4.349,-2.44],[.396,1.73,-7.8],56),n(89.5,[-1.418,3.044,-4.862],[.07,1.07,-8.38],54),n(94.1,[.578,2.197,-5.945],[.37,.347,-10.12],55),n(98,[.648,1.76,-6.882],[.174,-.477,-11.5],54),r(101,"threshold",.326,1.636,[-.167,-1.395,-13.51],55),n(103.4,[.138,7.254,7.585],[.05,.962,-4.549],56),n(107.26,[-.636,7.543,6.557],[-.294,.424,-7.5],61),n(111.37,[-1.187,7.346,6.179],[-4.511,6.33,6.73],59),n(114.92,[-.289,7.386,6.254],[-.022,7.815,8.323],56),n(117.46,[.873,7.674,6.332],[1.827,7.941,8.301],56),n(120.52,[2.139,7.269,5.622],[4.129,6.059,5.524],58),n(122.66,[2.96,6.283,3.448],[4.445,5.77,-4.59],58),n(126.53,[5.973,3.978,-3.415],[4.425,3.22,-5],55),n(129.9,[4.63,1.853,-6.837],[4.478,1.656,-5.91],56);let o=(c,h,u,f=1.896,d=.28,p=60)=>{let x=R(ve.x+f*Z(h),u,ve.z+f*ct(h)),m=R(ve.x+ct(h)*d,u+.17,ve.z-Z(h)*d);n(c,x,m,p)};o(132.22,-2.85,1.732,1.466,.16),o(137.51,-2.19,1.701,1.36,.479,65),o(141.87,-1.604,1.393,1.733,.724,66),o(146.25,-1.03,1.601,1.741,.79,66),o(150.87,-.3,1.719,1.396,.28,57),o(154.86,.388,1.856,1.844,.686,63),o(159.02,1.145,2.238,2.462,.529,67),o(162.61,1.273,2.719,2.727,.086,67),o(167.98,.427,2.042,2.071,-.537,63),o(172.21,-.446,1.533,1.659,-.669,63),o(176.85,-1.491,1.48,1.612,-.54,61),o(181.59,-2.527,2.084,1.333,-.243,57),o(183.82,-2.868,2.5,1.44,-.097,57),n(187.38,[5.954,2.291,-6.342],[6.08,1.758,.78],52),n(192.88,[6.37,1.343,-3.529],[6.37,1.453,1.9],40),n(196.28,[6.365,1.212,-2.28],[6.366,1.514,2.41],38),n(200,[6.566,1.451,-1.977],[6.368,1.485,1.442],42),n(204.44,[7.522,1.766,-1.573],[11.79,1.365,1.994],55),n(206.78,[9.398,1.637,-1.463],[12.277,1.515,2.057],59),n(209.57,[9.872,1.43,1.331],[12.162,1.497,2.091],57),n(214.41,[10.488,1.29,3.935],[12.19,1.454,2.1],59),n(218.67,[12.231,1.652,4.071],[12.436,1.434,2.83],57),n(221.72,[12.95,1.794,3.693],[12.67,1.69,2.803],61),n(225,[12.972,1.653,2.128],[12.612,1.58,1.809],67),n(228.12,[12.968,1.397,.414],[12.648,1.482,1.382],64),n(231.22,[11.924,1.135,.089],[12.442,1.24,1.253],60),n(235.5,[9.808,1.635,.477],[12.215,1.462,2.28],62),n(239.93,[9.69,1.742,2.437],[12.15,1.469,2.159],61),n(243.46,[9.652,1.712,4.37],[12.256,1.46,2.231],55),n(246.7,[10.515,1.61,3.687],[13.13,1.537,1.411],61),r(250,"cabinet",.249,1.467,[18.92,1.85,-3.71],58),n(253.37,[.275,1.483,34.766],[-.194,2.937,10.49],63),n(257.41,[1.778,2.183,31.7],[-.862,12.69,5.727],68),n(263.84,[3.478,5.063,19.81],[-3.331,7.628,1.049],64),n(269.86,[-1.14,4.88,6.79],[-.881,1.139,-9.339],58),n(275.46,[-5.734,3.268,-6.711],[-2.14,2.58,-17.87],59),n(278.16,[-4.262,1.51,-12.316],[-3.596,.396,-15.985],56);let l=(c,h,u,f,d,p,x,m,g=57)=>n(c,su(h,u,f,d),su(h,p,x,m),g);for(let c=0;c<4;c++){let h=280+c*8;l(h,c,-3.613,1.548,3.38,-3.569,c?2.198:.77,-1.555,58),l(h+2.368,c,-3.526,2.119,1.072,-3.58,2.711,-2.6,59),l(h+5.02,c,-3.525,3.294,-1.763,-3.434,3.366,-4.859,58),c<3?l(h+6.812,c,-3.626,3.582,-3.232,-2.177,3.353,-4.725,59):l(h+6.77,c,-3.554,3.587,-2.106,-3.56,3.398,-3.68,59)}r(311.43,"crown",-.041,1.548,[-5.643,9.193,-15.55],59),n(312.63,[-3.465,1.557,-14.406],[-4.125,.95,-15.457],55),n(314.08,[-3.874,1.036,-14.715],[-3.611,.216,-15.967],49),n(316.24,[-3.943,1.573,-15.141],[-3.227,2.464,-20.818],44),n(317.59,[-3.937,1.22,-15.274],[-3.22,2.08,-19.64],45),n(320.54,[-3.966,1.299,-16.538],[-3.24,1.151,-17.141],48),n(322.36,[-4.18,.979,-16.12],[-3.248,.298,-15.803],55),n(324.146,[-3.655,.628,-14.182],[-2.531,.155,-13.636],56),n(325.74,[-3.636,1.237,-12.125],[-1.259,.746,-13.583],64),n(327.22,[-2.528,2.275,-10.836],[.048,6.539,-13.027],45),n(328.55,[-.857,3.671,-10.871],[1.254,6.801,-13.165],34),n(329.79,[.975,5.296,-10.628],[2.393,6.48,-13.06],43),n(331.91,[4.464,7.665,-11.723],[3.35,6,-15.39],59),n(333.48,[5.865,7.883,-13.536],[3.465,5.697,-16.644],54),n(336.96,[5.085,6.358,-16.771],[3.45,4.645,-20.237],51),n(340.054,[6.528,5.459,-18.792],[4.979,3.72,-20.957],54),n(342.58,[5.736,2.456,-16.752],[5.52,.405,-18.4],61),n(345.68,[4.969,1.094,-17.716],[6.725,.416,-18.533],58);for(let[c,h,u,f,d]of[[348,5.69,1.331,.102,.581],[351.5,7.123,1.54,-.08,.751],[354.73,8.59,1.386,-.148,.719],[357,9.768,1.523,.156,.566]])n(c,$e(h,u,f),$e(h+2.32,d),60,R(0,ct(un(h)),Z(un(h))));r(359.41,"hinge",.07,1.514,$e(14,1.403),59,Ce),n(361,[.131,1.721,9.858],[0,3.978,0],59),n(365.42,[-2.239,2.915,7.919],[.04,4.739,0],63),n(371.08,[-5.95,4.999,5.427],[0,4.653,0],61),n(375.96,[-6.288,9.551,4.667],[0,3.971,0],61),n(381.2,[-.554,10.828,4.099],[0,.707,0],55),n(386.16,[.126,10.898,3.871],[0,.587,0],54),n(391.74,[5.014,8.096,6.84],[.092,4.883,0],56),n(396.26,[5.53,4.141,2.657],[0,4.858,0],61),n(399.93,[6.612,3.807,1.037],[0,4.92,0],55),n(404.87,[6.72,4.098,-3.831],[0,4.98,0],61),n(410.84,[3.123,6.375,-6.113],[0,4.61,0],62),n(416.57,[-1.556,4.394,-6.994],[0,4.617,0],59),n(423.39,[-4.889,2.631,-3.219],[0,4.657,0],63),n(428.65,[-5.891,1.788,.72],[0,3.78,0],66),n(433.41,[-6.332,2.698,1.621],[.416,4.033,-.096],61),n(438.32,[-5.7,3.145,-3.879],[-.427,3.56,-8.984],60),n(442.24,[-1.766,2.779,-6.767],[.027,3.18,-9.683],57),r(445,"iris",.006,2.273,[.227,4.307,-14],61),n(449,[-1.66,3.371,11.29],[-2.063,7.219,-.821],67),n(453.2,[-6.51,4.279,9.028],[-5.651,4.629,-.47],67),n(457.18,[-7.168,2.848,4.853],[-5.177,1.986,.416],57),n(461,[-4.885,1.308,2.811],xu(461),49);let a=[[.03,-5.162,1.551,2.548],[.1,-5.452,4.12,2.948],[.18,-5.28,8.437,4.837],[.258,-3.363,11.193,4.676],[.332,.214,12.635,5.988],[.42,2.982,10.973,4.189],[.506,2.077,9.648,5.498],[.6,1.867,7.643,8.645],[.659,1.082,6.231,8.868],[.729,.017,5.507,8.936],[.82,-2.817,3.911,8.791],[.899,-5.539,2.024,7.991],[.955,-5.533,1.641,5.622],[1,-4.909,1.468,3.758]];for(let[c,h,u,f]of a){let d=.5-Z(Math.asin(1-2*c)/3),p=461+40*d;n(p,[h,u,f],xu(p),c<.15?48:53)}n(505.25,[-8.614,5.21,12.314],[-3.19,4.68,.66],58),n(511.6,[-25.573,16.081,35.755],[-.482,.052,-1.75],59),n(516.22,[-30.311,24.962,38.444],[1.15,.608,-1.55],54),n(520.48,[-25.44,18.533,34.815],[.688,.941,-1.774],58),n(525.5,[-9.654,6.179,9.004],[-9.063,2.407,-7.377],56),n(529.6,[-9.011,2.344,-3.38],[-8.927,2.021,-12.162],53),n(532.4,[-8.887,1.638,-9.337],[-8.94,1.367,-14.981],52),r(534.5,"latch",.006,1.57,[-8.812,1.364,-16.963],55),n(537.3,[-4.514,1.368,8.566],[-1.208,1.141,-2.657],57),n(541.86,[-1.518,1.307,4.373],[-.544,.753,-4.185],51),n(546.62,[.831,.424,-.225],[-1.355,.776,-4.07],44),n(550.29,xo,vo,yo,Gt,!0),n(553.63,xo,vo,yo,Gt,!0),n(555.81,[.858,.093,-2.771],[.482,-.056,-3.867],39),n(558.01,[.771,.19,-3.164],[.48,kn(558.01),-3.87],43),n(561.53,[.113,1.222,-2.537],[.48,kn(561.53),-3.87],52),n(566.86,[-.827,4.122,-2.597],[.48,kn(566.86),-3.87],56),n(572.08,[.126,8.591,-2.517],[.48,kn(572.08),-3.87],53),n(575.69,[.491,11.92,-3.541],[.48,kn(575.69),-3.87],54),r(578.37,"oculus",0,2.44,[.48,17.23,-3.87],54,Ce),n(581.03,[.484,12.923,-4.326],[.48,kn(581.03),-3.87],53),n(586.9,[1.783,7.973,-4.092],[.48,kn(586.9),-3.87],55),n(591.22,[2.119,4.639,-2.692],[.48,kn(591.22),-3.87],49),n(595.72,[1.353,1.347,-2.18],[.48,kn(595.72),-3.87],45),n(598.76,xo,vo,yo,Gt,!0),n(600,xo,vo,yo,Gt,!0),B3(i)}gentlePose(t){let e=this.pose(t),i=this.charts.findLast(d=>d.time<=t),n=lh(i.m).multiply(e.q),r=[0,0,0,0],o=2.22+.67*Te(t,211,216,232,239)+.85*Te(t,312,319,340,345);for(let d=-6;d<=6;d++){let p=d/7,x=ot(t+o*p,0,600),m=d?this.pose(x):e,g=this.charts.findLast(_=>_.time<=x),y=lh(g.m).multiply(m.q),b=(1+Math.cos(j*p))*(n.dot(y)<0?-1:1);r[0]+=b*y.x,r[1]+=b*y.y,r[2]+=b*y.z,r[3]+=b*y.w}let l=new Oe().fromArray(r).normalize().premultiply(i.rot),a=t<359.41?un(e.p.x)*wt(343.25,347.52,t):0,c=R(0,ct(a),Z(a)).applyQuaternion(l.clone().invert()),h=Math.atan2(c.x,c.y),u=(1-wt(.84,.973,Math.abs(c.z)))*(1-wt(1.39,2.21,Math.abs(h)));l.multiply(dt(Ce,-h*u));let f=wt(1.4,4.2,t)*(1-Te(t,547,550,554,556))*(1-wt(596,598.58,t));return e.q.slerp(l,f),e.fov+=ot(7.5-.188*(e.fov-39),2.21,7.5),e}pose(t){t=ot(t,0,600);let e=ot(this.keys.findLastIndex(h=>h.t<=t),0,this.keys.length-2),i=this.charts.findLast(h=>h.time<=t),n=O3(this.keys[e],this.keys[e+1],t),r=R(...n.slice(0,3)).applyMatrix4(i.back),o=new Oe().fromArray(n,3).normalize().premultiply(i.rot),l=(h,u=1,f=Gt)=>{o.slerp(zi(r,h,f),u),n[8]=Ct(n[8],r.distanceTo(h),u)},a=()=>{let h=R(),u=0;for(let f=-6;f<=6;f++){let d=t+f*.055,p=1+ct(j*f/7),x=go(d),m=x.p;d>=Xs&&t<Xs&&(m=this.g.crown.point(m)),x.room==="O"&&i.room==="N"&&(m=this.g.plinth.point(m)),h.addScaledVector(m,p),u+=p}return h.multiplyScalar(1/u)};if(t>314.73&&t<Xs&&l(a(),Te(t,314.73,316.34,323.35,324.15)*.84),t>325.56&&t<344.54&&l(a(),Te(t,325.56,327.69,342.3,344.54)*.8),t>346&&t<357.76){let h=un(r.x);l(a(),Te(t,346,348.9,356.12,357.76)*.59,R(0,ct(h),Z(h)))}if(t>460.42&&t<501.5){let h=Pa(t),u=R();for(let f=-4;f<=4;f++)u.add(nh.getPointAt(ot(h+.00296*f)));u.multiplyScalar(1/9).applyMatrix4(ih(0,vr(t))),l(u,Te(t,460.42,462.86,499.32,501.5)*.842)}let c=t<132||t>184?-j:xr(r);return{room:i.room,p:r,q:o,fov:n[7],focus:n[8],bearing:c,t,chart:i.id,sheet:+(i.id==="oculus")}}};var Zs=s=>({...s,p:s.p.clone(),q:s.q.clone()}),Ys=s=>lo(s.room,s.p),_o=(s,t)=>s==="N"&&t.x>4.706&&t.x<=11.37&&Math.abs(t.z-pi)<2.937&&t.y<5.18;function uh(s,t,e=0){if(s==="C"){if(t.z>=7.245&&t.z<12.702&&t.x>-7.99&&t.x<6.917&&e>3.57)return 5.65;if(t.x>=-7.689&&t.x<=-5.452&&t.z>=-4.598&&t.z<7.363){let i=ot((t.z+4.598)/11.835)*5.65;if(i<=e+.62)return i}}else{if(s==="N")return th(t,e);if(s==="O")return Ca(t.x,t.z)}return 0}function k3(s,t,e,i=.104){let n=s.id;if(n==="C")t.x=ot(t.x,-12.963,13.077),t.z=ot(t.z,-15.237,15.235),t.y=ot(t.y,Math.abs(t.x)<3.32&&Math.abs(t.z)<5.052?ri+.048:.047,18.17);else if(n==="N")t.x=ot(t.x,-15.076,15.076),t.z=ot(t.z,-43.131,39.299),t.y=ot(t.y,.044,26.3);else if(n==="O"){let r=Math.hypot(t.x,t.z),o=11.84;r>o&&(t.x*=o/r,t.z*=o/r),t.y=ot(t.y,Ca(t.x,t.z)+.045,18.43)}else n==="F"?(t.x=ot(t.x,-41,41),t.z=ot(t.z,-36,46),t.y=ot(t.y,-24.6,37.95)):n==="E"?(t.x=ot(t.x,-10.56,10.56),t.z=ot(t.z,-15.77,15.86),t.y=ot(t.y,.055,16.22)):n==="G"?(t.x=ot(t.x,-12.12,12.12),t.z=ot(t.z,-12.14,11.79),t.y=ot(t.y,.048,21.2)):(t.x=ot(t.x,-2.732,2.732),t.z=ot(t.z,-2.96,2.96),t.y=ot(t.y,.044,4.375));for(let r of s.gates){if(!r.enabled||r.optical)continue;let o=r.side(e),l=r.side(t);if(r.swing&&o>=1.149999&&l<1.15&&r.contains(t,-.08)){t.addScaledVector(r.n,1.15-l);continue}Math.abs(l)>i+.001||!r.contains(t,-.017)||(o>=-1e-6?(!r.open||r.passable===!1||!r.contains(t,.035))&&l<o&&t.addScaledVector(r.n,Math.min(i,o)-l):l>o&&t.addScaledVector(r.n,Math.max(-i,o)-l))}return t}function Op(s){let{p:t,room:e}=s;if(_o(e,t))return ot(t.clone().sub($e(t.x,0)).dot(Ys(s)),.065,3.96);let i=uh(e,t,t.y-1.44);return ot(t.y-i,.065,24)}function z3(s,t,e,i){if(s!=="C"&&s!=="N"||s==="N"&&(_o(s,t)||_o(s,e)))return;let n=t.y-i,r=uh(s,t,n+.124);if(r<.61||Math.abs(n-r)>.66)return;let o=a=>r-uh(s,a,r+.124)<.61;if(o(e))return;let l=e.z;e.z=t.z,!o(e)&&(e.z=l,e.x=t.x,o(e)||(e.z=t.z))}function V3(s,t,e,i,n={}){let r=e[s.room],o=s.p.clone(),l=Ys(s),a=o.clone().add(t);if(_o(r.id,a)&&_o(r.id,o)){let f=dt(Ft,un(a.x)-un(o.x)),d=R(a.x,2.2,pi);a.sub(d).applyQuaternion(f).add(d),s.q.premultiply(f),i.applyQuaternion(f)}let c=da(r,o,a,.031);if(c){let f=c.gate;return s.p.copy(f.point(a)).addScaledVector(f.out.n,2e-5),s.q.premultiply(f.rot),s.room=f.out.room.id,s.sheet^=f.flip,i.applyQuaternion(f.rot),f.ratio&&f.ratio!==1&&i.multiplyScalar(f.ratio),f}let h=n.radius||.061;k3(r,a,o,h);let u=n.walking?l.clone().multiplyScalar(.693):null;return Uc(r,a,o,h,null,u),n.walking&&z3(r.id,o,a,n.stand||1.575),s.p.copy(a),null}var bo=class{constructor(t,e,i){this.rooms=t,this.pose=Zs(e),this.place=Zs(e),this.listener=i,this.vel=R(),this.up=Ys(e),this.pace=0,this.y=Op(e),this.lifted=!1,this.wheel=0,this.pointer=[0,0],this.gates=[],this.data=[],this.atlas=new vt,this.record(!0),this.order=e.bearing??-j,this.bearing=xr(e.p),this.pose.rowBits=e.rowBits??t.C.rows.reduce((n,r,o)=>n|(this.order>r.theta?1<<o:0),0),this.walking=Math.abs(this.y-1.54)<.4}record(t=!1){let{p:e,q:i,room:n,fov:r}=this.pose,o=this.data.at(-1),l=this.listener?.hinge?.()??0,a=this.listener?.mechanisms?.(),c=p=>!!a!=!!p.mechanisms||!!a&&a.some((x,m)=>Math.abs(x-p.mechanisms[m])>.023);if(!t&&o&&o.room===n&&!c(o)&&o.p.distanceTo(e)<(this.inspect?.015:.123)&&o.q.angleTo(i)<(this.inspect?.037:.109)&&Math.abs(o.fov-r)<2.4&&Math.abs(o.hinge-l)<.023)return;if(!t&&!this.inspect&&o&&o.length>(this.repeated?3.2:38)){let p=this.data.findIndex(x=>x.room===n&&!c(x)&&x.length<o.length-(this.repeated?2.65:19)&&x.p.distanceToSquared(e)<.006084&&x.rowBits===this.pose.rowBits&&(x.sheet??0)===(this.pose.sheet??0)&&Math.abs(x.fov-r)<4&&Math.abs(x.hinge-l)<.012&&x.q.angleTo(i)<.128&&!this.rooms[n].gates.some(m=>m.side(e)*m.side(x.p)<0&&m.contains(e,-.2)));p>=0&&(this.repeated=!0,this.data.length=p+1,o=this.data[p],this.atlas=o.atlas)}let h=o?o.length:0,u=this.atlas,f=e.clone().applyMatrix4(u),d=new Oe().setFromRotationMatrix(u).multiply(i);o&&(h+=f.distanceTo(o.eye)+d.angleTo(o.look)*.72+Math.abs(r-o.fov)*.009+Math.abs(o.hinge-l)*5.8+(a&&o.mechanisms?Math.min(5.4,Math.max(...a.map((p,x)=>Math.abs(p-o.mechanisms[x])))*3.6):0)),this.data.push({...Zs(this.pose),eye:f,look:d,length:h,atlas:u,hinge:l,mechanisms:a,gateN:this.gates.length}),this.data.length>(this.simplifyAt||5600)&&(this.data=this.data.filter((p,x,m)=>{if(x%2===0||x===m.length-1)return!0;let g=m[x-1],y=m[x+1];if(p.atlas!==g.atlas||p.atlas!==y.atlas||p.rowBits!==g.rowBits||p.rowBits!==y.rowBits)return!0;let b=(p.length-g.length)/Math.max(1e-6,y.length-g.length);return g.p.clone().lerp(y.p,b).distanceToSquared(p.p)>.013**2||Math.abs(Ct(g.hinge,y.hinge,b)-p.hinge)>.022||p.mechanisms&&(!g.mechanisms||!y.mechanisms||p.mechanisms.some((_,w)=>Math.abs(Ct(g.mechanisms[w],y.mechanisms[w],b)-_)>.021))||Math.abs(Ct(g.fov,y.fov,b)-p.fov)>.55||g.q.clone().slerp(y.q,b).angleTo(p.q)>.032}),this.simplifyAt=Math.max(5600,this.data.length+1350))}look(t,e){this.pointer[0]+=t,this.pointer[1]+=e}zoom(t){this.inspect=null,this.pose.fov=ot(this.pose.fov+t,19,86)}floor(){this.inspect=null,this.walking=!0,this.y=1.575,this.lifted=!1,this.snap=!0}frame(t,e,i=!1){if(this.inspect)if(e.lift||e.forward||e.side||e.pan||e.tilt||this.pointer[0]||this.pointer[1])this.inspect=null;else return this.inspect.frame(this,t,i);let n=this.pose,r=n.p,o=n.q;e.lift||(this.liftSign=1);let l=Ys(n),a=(i?.00174:.00246)*n.fov/55,c=-this.pointer[0]*a+(e.pan||0)*t*(i?.71:1.22),h=-this.pointer[1]*a+(e.tilt||0)*t*(i?.54:1.02);if(this.pointer=[0,0],c&&o.premultiply(dt(l,c)),h){let _=Math.asin(ot(R(0,0,-1).applyQuaternion(o).dot(l),-1,1));o.multiply(dt(Ft,ot(_+h,-1.558,1.558)-_))}let u=R(0,0,-1).applyQuaternion(o),f=R().crossVectors(u,l);f.lengthSq()<1e-6&&(f=Ft.clone().applyQuaternion(o)),f.normalize();let d=R().crossVectors(l,f).normalize(),x=(e.slow?.413:i?1.34:e.fast?5.33:2.36)*(.23+.77*wt(20,43,n.fov))*(this.metric||1);this.metric&&(this.metric=Ct(this.metric,1,1-Math.exp(-t*3.1)));let m=R().addScaledVector(d,e.forward||0).addScaledVector(f,e.side||0).addScaledVector(l,(e.lift||0)*(this.liftSign||1));!this.walking&&n.room==="F"&&m.addScaledVector(l,(e.forward||0)*u.dot(l));let g=m.lengthSq()>1e-5;e.lift&&(this.walking=!1,this.lifted=!0,this.snap=!1),m.clampLength(0,1).multiplyScalar(x);let y=Math.ceil(Math.max(.009,t)*102),b=t/y;for(let _=0;_<y;_++){this.vel.lerp(m,1-Math.exp(-b*(i?7:15.6)));let w=this.vel.length()*b;if(w<2e-6&&!this.snap)continue;let A=this.vel.clone().multiplyScalar(b);if(this.walking&&n.room!=="F"){let L=Ys(n),U=_o(n.room,r)?r.clone().sub($e(r.x,0)).dot(L):r.y-(this.rooms[n.room].movingFloor?.(r)??uh(n.room,r,r.y-this.y+.124)),P=ot(this.y-U,-1.86*b,1.86*b);A.addScaledVector(L,P),Math.abs(U-this.y)<.008&&(this.snap=!1)}if(A.lengthSq()<1e-13)continue;let v=r.x,M=r.y,C=r.z,E=V3(n,A,this.rooms,this.vel,{walking:this.walking&&this.y>1.18&&this.y<1.96,stand:this.y});if(E){if(m.applyQuaternion(E.rot),this.gates.push(E.id),E.ratio&&E.ratio!==1){let L=R(v,M,C),F=E.out.point(r),U=E.hit(L,F,0)?.p||L,P=new vt().makeRotationFromQuaternion(E.out.rot);P.setPosition(U.clone().sub(E.point(U).applyQuaternion(E.out.rot))),this.atlas=this.atlas.clone().multiply(P),m.multiplyScalar(E.ratio),this.metric=E.ratio,this.snap=this.walking}else this.atlas=this.atlas.clone().multiply(E.out.map);this.record(!0),this.listener?.cross?.(E),E.id==="oculus"&&(this.walking=!1,this.lifted=!0,this.liftSign=-(this.liftSign||1))}if(n.room==="C"&&n.p.distanceTo(ve)<5.16){let L=xr(n.p),F=la(L-this.bearing);if(Math.abs(F)<.3){for(let[U,P]of this.rooms.C.rows.entries()){let k=la(P.theta-this.bearing);k>=0&&k<F&&(n.rowBits|=1<<U),k<0&&k>=F&&(n.rowBits&=~(1<<U))}this.order=ot(this.order+F,-j,j),n.bearing=this.order}this.bearing=L}else this.bearing=xr(n.p);this.pace+=E?w:Math.hypot(r.x-v,r.y-M,r.z-C),this.pace>.848&&this.walking&&(this.pace-=.848,this.listener?.step?.(n))}if(g&&Math.abs(u.dot(Ys(n)))<.983){u=R(0,0,-1).applyQuaternion(o);let _=zi(r,r.clone().add(u),Ys(n));o.slerp(_,1-Math.exp(-t*(i?3.9:2.36)))}return this.record(),n}branch(t){let{eye:e,look:i,length:n,atlas:r,gateN:o,hinge:l,...a}=t;return this.pose=Zs(a),this.atlas=r,this.gates.length=o,this.data.length=this.unwoundIndex+1,this.inspect=null,this.vel.set(0,0,0),this.pointer=[0,0],this.up=Ys(this.pose),this.y=Op(this.pose),this.walking=Math.abs(this.y-1.54)<.4,this.snap=!1,this.lifted=!1,this.liftSign=1,this.order=a.bearing??-j,this.bearing=xr(a.p),this.record(!0),this.pose}returnToFilm(t=!1,e=0){return this.record(!0),this.clock=0,this.length=this.data.at(-1).length,this.duration=Math.max(e,this.length<.02?0:ot(this.length/(t?2.86:5.42),.59,t?31:17.5)),this.duration}unwind(t){if(this.clock+=t,!this.duration||this.clock>=this.duration)return null;let e=this.length*(1-wt(0,this.duration,this.clock)),i=ot(this.data.findLastIndex(u=>u.length<=e),0,this.data.length-2);this.unwoundIndex=i;let n=this.data[i],r=this.data[i+1],o=ot((e-n.length)/Math.max(1e-6,r.length-n.length)),l=n.eye.clone().lerp(r.eye,o),a=n.look.clone().slerp(r.look,o),c=n;if(n.atlas!==r.atlas){let u=l.clone().applyMatrix4(n.atlas.clone().invert());da(this.rooms[n.room],n.p,u,0)&&(c=r)}let h=c.atlas.clone().invert();return{...c,p:l.applyMatrix4(h),q:a.premultiply(new Oe().setFromRotationMatrix(h)),hinge:Ct(n.hinge,r.hinge,o),mechanisms:n.mechanisms&&r.mechanisms?n.mechanisms.map((u,f)=>Ct(u,r.mechanisms[f],o)):c.mechanisms,fov:Ct(n.fov,r.fov,o),bearing:Ct(n.bearing||0,r.bearing||0,o),focus:Ct(n.focus||4,r.focus||4,o)}}};var Ia=[["register",119.6,.64],["nave",224.75,.69],["section",355.6,.85],["atlas",446,.61]],Bp=["water","heel","strike","pivot","roll","leaf","string","masonry","air",...Ia.map(s=>s[0])],kp={water:.36,heel:.084,strike:.06,pivot:.034,masonry:.182,leaf:1.27,roll:.287},$n=[50,57,64,71];function zp(){let s=[],t=(a,c,h=1,u={})=>s.push({t:a,name:c,gain:h,...u}),e=(a,c,h=.081,u="felt",f=5,d={})=>t(a,u,h,{n:c,dur:f,music:!0,...d}),i=(a,c,h,u,f=1,d={})=>t(a,c,f,{room:h,p:u,...d}),n=Ye(8784);for(let[a,c,h]of Ia)t(c,a,h,{music:!0,bed:!0});for(let a of[fn,dn])i(a,"water","C",ye,1.04,{direct:!0});i(dn+.031,"water","C",ye,.58,{via:"threshold",filter:4050,duplicate:!0}),i(24.47,"pivot","C",Un.clone().setY(1.16),.87),i(33.153,"string","C",ve,.237,{music:!0,rate:.71}),e(7.4,50,.142,"felt",9.6),e(18.07,57,.106,"felt",8.4),e(29.76,64,.106,"glass",9.8),e(38.6,38,.073,"bow",16),e(43.4,50,.074,"felt",12.6),e(48.4,57,.061,"glass",11),e(54.4,64,.069,"felt",11.3),e(58.6,45,.054,"bow",15);let r={room:"C",p:R(.21,7.18,7.71),via:"threshold",filter:2770,wet:.69};e(65.6,71,.094,"glass",7.02,r),e(77.14,50,.073,"felt",8),e(81.1,57,.088,"felt",7.51),e(84.48,64,.057,"glass",8),e(88.42,71,.114,"glass",6.8,r),e(92.03,38,.08,"bow",18.3),e(96.99,71,.113,"glass",4.1,r),$n.forEach((a,c)=>e(101+c*.034,a,.079,c>1?"glass":"felt",10.6)),e(102.12,26,.093,"bow",19),[113,116.39,121.36,126.31].forEach((a,c)=>e(a,[69,64,57,50][c],.046,"felt",6));for(let a of[101.32,115.59,153.4,178.81,193.4,305.44,396.89,550.74])i(a,"pivot",a>280&&a<400?null:"C",Un.clone().setY(1.02),.439+.06*n(),{rate:.72+.52*n()});for(let[a,c]of[132.48,140.26,148.7,166.718,176.25].entries())i(c,"masonry","C",R(4.51,2.6,-5.91),.565,{rate:.72+a*.102,wet:.328});for(let a=0;a<4;a++)e(183.25+a*3.726,$n[3-a],.039,"glass",8.111,{room:"R1",p:R(-.61,1.14,0),wet:.55});e(198.32,38,.062,"bow",19.47),e(202.25,57,.067,"felt",6.07),e(211.748,62,.05,"felt",9.2),i(219.3,"string","C",gs,.37,{rate:.683,music:!0}),i(233.51,"heel","C",R(11.993,.067,2.1),1.29,{wet:.93,cat:!0}),i(236.3,"leaf","C",gs.clone().setY(1.42),1.079,{rate:.866,wet:.53,cat:!0}),i(248.84,"pivot","C",gs.clone().setY(1.49),.492,{rate:.771}),e(251.12,38,.063,"bow",13.02),e(265.94,64,.047,"glass",8.14);let o=[38,45,50,57,52,47,40,45];for(let a=0;a<4;a++)for(let c=0;c<8-a;c++){let h=280+a*8+c;e(h,o[c]+(a===2?5:0),.061+(c?0:.014),"pulse",1.68),(c===0||c===3)&&e(h+.063,62+a*2,.042,"felt",4.5)}e(311.413,35,.089,"bow",8.87),e(314.24,50,.073,"glass",6.8),i(316.27,"strike","N",R(-3.2,2.2,-21),.76);for(let[a,c]of Fp){t(a,"roll",.394,{follow:"ball",duration:c-a,rate:.936});for(let h=0;h<12;h++)t(a+(h+1)*(c-a)/12,"strike",(.058+.132*n())*(h%4===3?1.24:1),{follow:"ball",rate:.75+n()*.536})}i(323.364,"roll","N",R(-2.04,8.327,-13.2),.364,{duration:3.75,filter:7800,wet:.212,aloft:!0,direct:!0}),i(341.8,"strike","N",R(5.38,.13,-18.74),.86),i(342.75,"strike","N",R(5.53,.14,-18.33),.436);for(let a of[343,348.3,353.6])t(a,"roll",.135,{follow:"ball",duration:5.41,rate:.789});i(341.74,"string","N",R(8.67,2.085,-18),.47,{rate:.619,music:!0});for(let a=0;a<4;a++)e(346.39+2.21*a,$n[a],.052,"glass",7.3,{room:"N",p:R(6.19+a*1.2,2,-19)});e(362.777,38,.054,"bow",18);for(let[a,c]of[374.1,379.46,383.21,388.68,395.046,402.88,411.2].entries())e(c,[57,64,71,69,57,52,62][a],.045,"glass",5.2,{room:"O",p:R(Math.sin(a)*3,4.74,Math.cos(a)*3)});i(399.72,"string","O",R(0,5.5,0),.37,{rate:1.12,music:!0});for(let a=0;a<4;a++)e(423.38+a*3.8,$n[(a+2)%4]-12,.066,a%2?"felt":"bow",9.7);i(435.74,"masonry","O",R(0,5,-7.64),.41,{rate:.74});for(let a of[447.11,455.18,495.3,508.436])i(a,"masonry","F",R(-2,7,-2.23),.61,{rate:.68,wet:.563});for(let[a,c]of[450.69,465.01,473.37,485.63,494.72].entries())e(c,[38,50,57,64,71][a],.033,"glass",9.3);e(519,38,.056,"bow",14.28),e(531.63,50,.066,"felt",9.25),e(538.9,57,.059,"felt",7.05),e(545.013,64,.068,"glass",8.526),e(554.43,71,.067,"glass",8.06),i(556.147,"water","C",ye,.47,{rate:.49,wet:.521});for(let[a,c]of[558.3,563.51,570.08,576.37].entries())e(c,[50,57,64,71][a],.037,"bow",12.4);let l=[[36.29,39.419,.914],[44.37,48.11,1.123],[90.42,103.98,.95],[111.49,118.71,1.36],[132.313,159.31,1.352],[166.53,183.14,1.144],[187.34,196.61,1.394],[203.776,220.7,1.014],[222.19,232.79,1.127],[235.749,237.061,1.058],[243.984,254.543,1.071],[277.9,279.3,.71],[313.6,315.061,.72],[348.94,360.579,.938],[442.39,447.62,.979],[533.42,537.714,1.062]];for(let[a,c,h]of l)for(let u=a;u<c;u+=h*(.883+.233*n()))t(u,"heel",.181+n()*.117,{follow:"step",rate:.853+n()*.223});for(let a=0;a<4;a++)for(let c=0;c<12;c++)t(281.024+a*8+c*.383,"heel",.152+.074*n(),{follow:"step",rate:.77+n()*.36});return s.sort((a,c)=>a.t-c.t)}function Zi(s,t=1){let e=s.createGain();return e.gain.value=t,e}function _r(s,t,e,i=.035){if(Number.isFinite(t)){if(s.cancelAndHoldAtTime)s.cancelAndHoldAtTime(e);else{let n=s.value;s.cancelScheduledValues(e),s.setValueAtTime(n,e)}s.linearRampToValueAtTime(t,e+i)}}function G3(s,t,e){let i=Ye(164+e),n=s.sampleRate,r=s.createBuffer(2,Math.floor(n*t),n);for(let o=0;o<2;o++){let l=r.getChannelData(o),a=0;for(let c=0;c<l.length;c++){let h=c/n;a=.63*a+(i()-.5)*.71,l[c]=a*Math.min(1,h*21)*Math.exp(-7.8*h/t)}for(let c=0;c<9;c++){let h=(e?26:11)+(e?27:9)*c+3*i(),u=Math.floor(n*h*.001);l[u]+=(1-2*(c%2))*3.2*Math.exp(-c*.215)}}return r}function fh(s,t,e,i){let n=s.createConvolver();n.buffer=G3(s,e,i);let r=s.createBiquadFilter();r.type="highpass",r.frequency.value=103;let o=s.createBiquadFilter();return o.type="lowpass",o.frequency.value=i?4850:6520,n.connect(r).connect(o).connect(t),n}function La(s,t,e,i,n,r,o=1){let l=s.ctx;for(let[a,c,h,u=.002]of r){let f=l.createOscillator(),d=Zi(l,0);f.frequency.setValueAtTime(a*o,i),f.frequency.exponentialRampToValueAtTime(a*o*.994,i+h),d.gain.setValueAtTime(1e-5,i),d.gain.linearRampToValueAtTime(Math.max(2e-5,c*n),i+u),d.gain.exponentialRampToValueAtTime(1e-5,i+h),s.register(f,d,t,e),f.start(i),f.stop(i+h+.012)}}var H3=[[187,.112,.158],[632,.089,.36],[1034,.045,.493],[1762,.036,.62],[2920,.019,.331]],W3=[[473,.021,.494,.027],[1403,.018,.78,.018],[2098,.008,.887,.024]],q3=[[91,.075,.27,.008],[275,.035,.104,.004],[1246,.018,.061]],X3=[[1,.37,.422,.006],[.5,.19,.19,.012],[3.99,.083,.164,.004],[7.082,.039,.077]];function Mu(s,t,e,i){let n=i.p||e.p;if(i.via){let l=t[i.via];if(l&&l.room.id===e.room){let a=l.out.point(n),c=l.side(e.p),h=l.side(a),u=c/(c-h),f=u>0&&u<1&&l.contains(e.p.clone().lerp(a,u));return{p:f?a:l.center,passes:1,amount:f?1:.54,open:l.open}}}if(!i.room||e.room===i.room){let l=n.distanceToSquared(e.p),a=null;if(i.room&&!i.direct)for(let c of s[e.room].gates){if(!c.enabled||c.optical||!c.open||c.out.room!==c.room||c===c.out||c.side(e.p)<=0||c.out.side(n)<=0)continue;let h=c.out.point(n),u=h.distanceToSquared(e.p);u<l*.91&&c.hit(e.p,h,.018)&&(a=h,l=u)}return a?{p:a,passes:1,amount:.92,open:!0}:{p:n,passes:0,amount:1,open:!0}}let r=[{r:s[e.room],path:[]}],o=new Set([e.room]);for(;r.length;){let{r:l,path:a}=r.shift();for(let c of l.gates){if(!c.enabled||c.optical)continue;let h=c.out.room,u=h.id;if(o.has(u))continue;let f=a.concat(c);if(u===i.room){let d=n.clone();for(let x=f.length-1;x>=0;x--)d=f[x].out.point(d);let p=f.every(x=>x.open);return{p:d.lerp(f[0].center,.39),passes:f.length,amount:p?.71:.34,open:p}}f.length<3&&(o.add(u),r.push({r:h,path:f}))}}return{p:e.p,passes:4,amount:.013,open:!1}}var Su={felt:[[1,.944],[2.001,.38],[3.006,.143],[4.011,.11],[5.024,.046],[7.06,.019]],glass:[[1,1],[2.662,.176],[4.151,.076],[5.403,.052],[6.52,.03]],bow:[[1,.66],[1.003,.443],[1.998,.17],[3.009,.082]],pulse:[[1,.84],[2,.31],[3,.113],[4,.047]]},dh=class{constructor(){this.volume=.74,this.muted=!0,this.music=!0,this.bank={},this.failed=[],this.active=new Set,this.cues=zp(),this.played={},this.voices=0,this.state="off",this.offset=0,this.lastT=-1,this.nextFree=0,this.freeIndex=0}async prepare(){try{let t=new OfflineAudioContext(2,1,44100),e=Bp.filter(n=>!Ia.some(r=>r[0]===n)),i=async n=>{try{let r=await t.decodeAudioData(await Gd("audio/"+n+".mp3"));if(r.duration<.2)throw Error("Truncated "+n);this.bank[n]=r}catch{this.failed.push(n)}};await Promise.all(e.map(i)),this.effectsReady=!0;for(let[n]of Ia)await i(n)}catch{this.failed.push("Web Audio decoder")}this.ready=!0}init(){if(this.ctx){this.ctx.resume().catch(()=>{});return}let t=this.ctx=new AudioContext({latencyHint:"interactive"}),e=this.master=Zi(t,0),i=t.createDynamicsCompressor();i.threshold.value=-8,i.knee.value=5,i.ratio.value=4.5,i.attack.value=.003,i.release.value=.23,this.an=t.createAnalyser(),this.an.fftSize=1024,this.metrics=new Float32Array(1024),this.line=Zi(t,0),this.line.connect(e).connect(i).connect(this.an).connect(t.destination),this.musicBus=Zi(t,this.music?1:0),this.musicBus.connect(this.line),this.filmBus=Zi(t,1),this.filmBus.connect(this.musicBus),this.liveBus=Zi(t,0),this.liveBus.connect(this.musicBus),this.dry=Zi(t,.912),this.dry.connect(this.line),this.room=Zi(t,.982),this.room.connect(this.line),this.short=fh(t,this.room,1.87,0),this.long=fh(t,this.room,5.73,1),this.musicShort=fh(t,this.musicBus,1.87,0),this.musicLong=fh(t,this.musicBus,5.73,1),this.airBus=Zi(t,0),this.airBus.connect(this.line),this.lastAir=0,this.nextAir=t.currentTime,this.volumeTo(this.volume),t.resume().catch(()=>{})}volumeTo(t){this.volume=t,this.ctx&&_r(this.master.gain,this.muted?0:t,this.ctx.currentTime)}setMute(t){this.muted=t,t||this.init(),this.volumeTo(this.volume)}setMusic(t){this.music=t,this.ctx&&_r(this.musicBus.gain,t?1:0,this.ctx.currentTime,.2)}register(t,e,i,n="film"){let r={src:t,level:e,scope:n};return this.active.add(r),t.onended=()=>{t.disconnect(),this.active.delete(r)},t.connect(e).connect(i),r}stop(t,e=.037){if(!this.ctx)return;let i=this.ctx.currentTime;for(let n of this.active)if(!t||n.scope===t){_r(n.level.gain,1e-5,i,e);try{n.src.stop(i+e+.017)}catch{}n.scope="tail"}}bus(t,e,i){let n=this.ctx,r=t.music?e==="free"?this.liveBus:this.filmBus:this.dry,o=t.p||t.follow,l=Zi(n),a=l;if(o){let c=Mu(this.rooms,this.gates,this.pose,t),h=n.createPanner(),u=n.createBiquadFilter();h.panningModel=t.aloft||t.binaural||t.follow==="ball"&&t.name==="roll"?"HRTF":"equalpower",h.distanceModel="inverse",h.refDistance=2.36,h.rolloffFactor=.447,u.type="lowpass",u.frequency.value=t.filter||(c.open?c.passes?4240:16400:918),u.Q.value=.39,l.gain.value=c.amount,((d,p)=>{h.positionX.setValueAtTime(d.x,p),h.positionY.setValueAtTime(d.y,p),h.positionZ.setValueAtTime(d.z,p)})(c.p,n.currentTime),t.follow==="ball"&&(l.follow=h),this.onSpatial?.({name:t.name,passes:c.passes,amount:c.amount,room:t.room,from:this.pose.room,p:c.p.toArray(),listener:this.pose.p.toArray(),hz:u.frequency.value,model:h.panningModel,cat:!!t.cat}),l.connect(u).connect(h),a=h}if(a.connect(r),!t.bed){let c=t.cat||t.room==="N"||this.pose.room==="N",h=Zi(n,t.wet??(t.music?.263:c?.49:.284));a.connect(h).connect(t.music?c?this.musicLong:this.musicShort:c?this.long:this.short)}return l}note(t,e,i=0,n="film"){let r=this.ctx,o=t.name,l=Su[o],a=t.dur;if(i>=a-.05)return;let c=440*2**((t.n-69)/12),h=this.bus(t,n,e);o==="felt"&&i<.05&&(La(this,h,n,e,t.gain,X3,c*.9994),La(this,h,n,e+.005,t.gain,[[c,.229,Math.min(a,4.96),.015]],1.0058));for(let[u,[f,d]]of l.entries()){let p=r.createOscillator();p.frequency.value=f*c;let x=Math.max(2e-5,d*t.gain),m=Zi(r,0),g=o==="bow"?Math.min(a*.38,2.87):o==="pulse"?.04:o==="felt"?.007:.044,y=a*(u?ot(1-u*.103,.29,1):1);if(y<i+.04)continue;let b=e,_=i;if(o==="bow"){let w=A=>Math.max(1e-6,x*Math.sin(Math.PI*ot(A/y))**1.46);m.gain.setValueAtTime(0,b);for(let A=0;A<=18;A++){let v=_+(y-_)*A/18;m.gain.linearRampToValueAtTime(w(v),b+.02+v-_)}}else{let w=Math.max(.04,y-_),A=Math.min(g,w*.13);m.gain.setValueAtTime(0,b),m.gain.linearRampToValueAtTime(x*Math.exp(-_/y*5.6),b+A),m.gain.exponentialRampToValueAtTime(9e-6,b+w),o==="pulse"&&(p.frequency.setValueAtTime(f*c*1.036,b),p.frequency.exponentialRampToValueAtTime(f*c,b+.23))}this.register(p,m,h,n),p.start(e),p.stop(b+y-_+.035)}}play(t,e,i=0,n="film"){let r=this.ctx;if(!r)return;if(this.played[t.name]=(this.played[t.name]||0)+1,this.onCue?.({name:t.name,t:t.t,at:e,offset:i,scope:n,now:r.currentTime,location:t.room,via:t.via,n:t.n,bed:!!t.bed,cat:!!t.cat}),Su[t.name]){this.note(t,e,i,n);return}let o=this.bank[t.name];if(!o)return;let l=t.rate||1,a=(kp[t.name]||0)+i*l,c=Math.min((o.duration-a)/l,(t.duration||o.duration/l)-i);if(c<.022)return;let h=r.createBufferSource();h.buffer=o,h.playbackRate.value=l;let u=Zi(r,0),f=this.bus(t,n,e);if(i<.04){let m=(l-1)*.27+1;t.name==="strike"&&La(this,f,n,e+.013,t.gain,H3,m),t.name==="pivot"&&La(this,f,n,e+.014,t.gain,W3,m),t.name==="heel"&&La(this,f,n,e+.004,t.gain,q3,m)}let d=Math.min(c*.23,t.bed?1.18:i?.155:t.name==="roll"?.229:.005),p=Math.min(c*.4,t.bed?3.7:t.name==="roll"?.34:.062);if(u.gain.setValueAtTime(0,e),u.gain.linearRampToValueAtTime(t.gain,e+d),t.name==="heel"){let m=t.t??e,g=.58+.41*ct(9.341*m);u.gain.setValueAtTime(t.gain,e+.059/l),u.gain.linearRampToValueAtTime(t.gain*g,e+.147/l),u.gain.linearRampToValueAtTime(0,e+.42/l)}else t.name==="pivot"?(u.gain.setValueAtTime(t.gain*.72,e+.239/l),u.gain.exponentialRampToValueAtTime(1e-5,e+1.157/l)):(u.gain.setValueAtTime(t.gain,e+c-p),u.gain.linearRampToValueAtTime(0,e+c));let x=this.register(h,u,f,n);x.panner=f.follow,x.name=t.name,x.time=t.t,h.start(e,a),h.stop(e+c+.01)}fx(t,e,i,n=1,r={}){!this.ctx||this.muted||!this.pose||(this.play({name:t,room:e,p:Vp(i),gain:n,...r},this.ctx.currentTime+.006,0,"interaction"),t==="water"&&e==="C"&&this.pose.room==="C"&&this.gates.threshold.side(this.pose.p)>0&&this.play({name:t,room:e,p:Vp(i),gain:n*.386,via:"threshold",filter:3270},this.ctx.currentTime+.041,0,"interaction"))}carriage(t){if(!this.ctx)return;let e=this.ctx,i=e.currentTime,n=this.bank.roll;if(!n)return;let r=t&&!t.wet&&!t.rests&&this.state==="free"&&t.contact,o=this.carrier;if(!r){if(o&&(!t||t.wet||t.rests||i-o.last>.11||this.state!=="free")){_r(o.level.gain,0,i,.08);try{o.src.stop(i+.115)}catch{}this.carrier=null}return}let l=t.v.length();if(!o&&l>.119){let h=e.createBufferSource(),u=Zi(e,0);if(!this.rollCycle){let d=n.sampleRate,p=Math.round(d*4.153),x=Math.round(d*.24),m=Math.round(d*.516),g=this.rollCycle=e.createBuffer(n.numberOfChannels,p,d);for(let y=0;y<n.numberOfChannels;y++){let b=n.getChannelData(y),_=g.getChannelData(y);_.set(b.subarray(m,m+p));for(let w=0;w<x;w++){let A=Math.PI*.5*w/x;_[w]=_[w]*Z(A)+b[m+p+w]*ct(A)}}}h.buffer=this.rollCycle,h.loop=!0;let f=this.bus({name:"roll",room:t.room,p:t.p,follow:"ball"},"interaction",i);o=this.carrier=this.register(h,u,f,"interaction"),o.pan=f.follow,h.start(i,.394)}if(!o)return;let a=Mu(this.rooms,this.gates,this.pose,t),c=o.pan;for(let h of["X","Y","Z"])c["position"+h].setTargetAtTime(a.p[h.toLowerCase()],i,.017);o.level.gain.setTargetAtTime(Math.min(.513,l*.221)*a.amount,i,.065),o.src.playbackRate.setTargetAtTime(.59+.71*ot(l*.32),i,.047),o.last=i}listen(t){let e=this.ctx,i=e.listener,n=t.p,r=R(0,0,-1).applyQuaternion(t.q),o=Gt.clone().applyQuaternion(t.q);if(i.positionX)for(let[l,a]of[["position",n],["forward",r],["up",o]])for(let c of["X","Y","Z"])i[l+c].value=a[c.toLowerCase()];else i.setPosition(n.x,n.y,n.z),i.setOrientation(r.x,r.y,r.z,o.x,o.y,o.z)}air(t){let e=this.ctx,i=this.bank.air,n=e.currentTime;if(!i)return;if(n>=this.nextAir-.11){let o=e.createBufferSource();o.buffer=i;let l=Math.max(n,this.nextAir),a=Zi(e,0);o.playbackRate.value=this.lastAir%2?.929:1.043,this.lastAir++;let c=l+(i.duration-1.55)/o.playbackRate.value;a.gain.setValueAtTime(0,l),a.gain.linearRampToValueAtTime(1,l+3.48),a.gain.setValueAtTime(1,c-3.48),a.gain.linearRampToValueAtTime(0,c),this.register(o,a,this.airBus,"air"),o.start(l,.24),o.stop(c+.01),this.nextAir=c-3.48,this.played.air=(this.played.air||0)+1}let r=this.state==="film"?t<3.4?.094+.906*wt(0,3.4,t):1-wt(582.5,595,t)+wt(598.6,600,t)*.094:1;this.airBus.gain.setTargetAtTime((this.pose.room==="N"?.37:.255)*r,n,.13)}cue(t){let e={...t};if(t.follow==="step"){let i=this.director.pose(t.t),n=Gt.clone().applyQuaternion(i.q);e.room=i.room,e.p=i.p.clone().addScaledVector(n,-1.34).addScaledVector(Ft,(t.t%1-.5)*.27),t.t>230&&t.t<250&&(e.cat=!0)}else if(t.follow==="ball"){let i=go(t.t);i&&(e.p=i.p,e.room=i.room)}return e}locate(t){let e=this.ctx,i=go(t);if(i){for(let n of this.active)if(n.panner){let r=Mu(this.rooms,this.gates,this.pose,i).p,o=n.panner;o.positionX.setTargetAtTime(r.x,e.currentTime,.014),o.positionY.setTargetAtTime(r.y,e.currentTime,.014),o.positionZ.setTargetAtTime(r.z,e.currentTime,.014)}}}arm(t){let e=this.ctx.currentTime;this.stop("film",.059),this.index=this.cues.findIndex(i=>i.t>=t-.025),this.index<0&&(this.index=this.cues.length);for(let i of this.cues){if(i.t>=t-.025)break;let n=i.dur||i.duration||this.bank[i.name]?.duration||0;t<i.t+n-.05&&(i.bed||Su[i.name]||i.name==="roll"||i.name==="masonry")&&this.play(this.cue(i),e+.009,t-i.t)}}sync(t,e,i,n=!1){if(this.pose=t,!this.ctx)return;let r=this.ctx,o=r.currentTime;this.listen(t);let l=this.state!==i;if(l&&(_r(this.line.gain,i==="paused"||i==="off"?0:1,o,i==="paused"?.036:.123),_r(this.filmBus.gain,i==="film"?1:0,o,.61),_r(this.liveBus.gain,i==="free"?1:0,o,.82),i!=="film"&&this.stop("film",i==="free"?.91:.052),i!=="free"&&this.stop("free",.68),this.state=i,i==="free"&&(this.nextFree=o)),!(i==="paused"||i==="off")){if(this.air(e),i==="film"){let a=e<this.lastT-500;for(l||n||!a&&(e<this.lastT-.023||e-this.lastT>.64)?this.arm(e):a&&(this.index=0);this.index<this.cues.length&&this.cues[this.index].t<=e+.16;){let c=this.cues[this.index++],h=this.cue(c);this.play(h,o+Math.max(.001,c.t-e),Math.max(0,e-c.t))}this.locate(e)}else if(i==="free"&&o>=this.nextFree){let a=this.freeIndex++,c=t.room==="O"||t.room==="F",h=[38,45,50,52,57,64,50,47][a%8];if(this.play({name:"bow",n:h+(c?7:0),dur:12.42,music:!0,gain:.054},o+.022,0,"free"),a%2===1){let u=t.room==="C"&&t.p.distanceTo(this.gates.threshold.center)<6.25;this.play({name:"glass",n:u?71:$n[a%3]+12,dur:5.5,music:!0,gain:.034,...u?{via:"threshold",room:"C",p:R(0,7.13,7.67)}:{}},o+.87,0,"free")}this.nextFree=o+(c?4.882:6.174)+.71*Z(a*1.37)}this.lastT=e}}meter(){if(!this.ctx)return 0;this.an.getFloatTimeDomainData(this.metrics);let t=0;for(let e of this.metrics)t+=e*e;return Math.sqrt(t/this.metrics.length)}status(){return{state:this.ctx?.state||"silent",decoded:Object.keys(this.bank),failed:this.failed.slice(),playing:{...this.played},muted:this.muted,volume:this.volume,music:this.music,rms:this.meter(),active:this.active.size}}},Vp=s=>s?.clone?.()||null;var Y3=s=>.0045*Z(s*55+.6)+.00181*Z(109*s)+.00213*Z(77*s-1.88)+.0011*ct(s*271),Z3=[0,.0032,.0044,.0068,.0081,.0093,.0138,.01454,.0176,.0231,.02342,.0249,.0286,.0404,.0527,.0623,.0918,.1],J3=[ut,ys,mi,ht,mt,mi,ft,ut,ys,ht,mi,Vs,lt,Vs,lt,Vs,mi],j3=[.0025,.0045,.0067,.00679,.0071,.0074,.0076,.0077,.0085,.00819,.0089,.0093,.0101,.0109,.0115,.0121,.01,.005];function Gp(s,t,e){let i=Ye(7651+(t+1)*492+(e?83:0)),n=e?70:89,r=e?.12:.1557,o=(c,h,u)=>e?[u,h,c*t]:[c*t,h,u],l=[];for(let c=0;c<=n;c++){let h=r*(c/n*2-1),u=(i()-.5)*.00281,f=e?.12836-.04731*(h/.12)**4+.0079*Z(h*66+t)+.00273*ct(h*188)+u:.00493+.00936*(1-(h/.157)**2)+t*Y3(h)+u,d=e?.1596:.1194,p=Z(48*h+.633*t)+.45*Z(104.9*h+.83*t),x=Z3.map((m,g)=>{let y=m/.1,b=61e-5*p+43e-5*Z(157*h+g*.13)+31e-5*u/.00281,_=Ct(f,d,y)+Z(y*j)*.00537*p,w=j3[g]+b+(e?.0091:0);return o(_,w,h)});if(l.push(x),c>1&&c<n-1){let m=i()<.28?3:1;for(let g=0;g<m;g++){let y=o(f+8e-4+i()*.0011,.0034+(e?.0091:0),h+(i()-.5)*.0027),b=.39+.869*i(),_=68e-5+.00141*i(),w=.0013+i()**2*.00641,A=dt(e?Ft:Ce,t*(e?-b:b)).multiply(dt(e?Ce:Ft,(i()-.5)*.573)),v=i()<.071?Xi:i()<.274?ht:ys;s.orient(y,A,()=>{let M=_*.863;s.lathe(0,0,0,[[_,0],[M,w*.722],[M*.948,w],[4e-5,w+_*.91]],v,5)})}if(i()>.29){let g=x[8+Math.floor(i()*6)],y=21e-5+i()**3*.00156;s.orient(g,dt(Ft,i()).multiply(dt(Ce,i())),()=>s.box(0,12e-5,0,y,y,y,i()<.56?Xi:mi))}if(i()<.09){let[g,y,b]=x[11];s.ball(g,y+25e-5,b,72e-5,54e-5,84e-5,vs,8,5)}}}for(let c=1;c<l.length;c++){let h=l[c-1],u=l[c];for(let d=1;d<h.length;d++){s.id=d%3*.16+.297;let p=J3[d-1],x=.64+.356*Math.min(1,d/7);s.zone(x,()=>s.quad(h[d-1],u[d-1],u[d],h[d],p))}let f=d=>[d[0],11e-5,d[2]];for(let d of[0,h.length-1])s.quad(h[d],u[d],f(u[d]),f(h[d]),d?mi:mt);for(let d of c===1?[h]:c===n?[u]:[])for(let p=1;p<d.length;p++)s.quad(d[p-1],d[p],f(d[p]),f(d[p-1]),mi)}let a=(c,h,u=19e-5)=>{let f=l[c][h].slice();return f[1]+=u,f};if(!e){let c=t===1?38:59,h=[[c-14,17],[c-11,16],[c-10,15],[c-4,14],[c-2,13],[c,12],[c+2,10],[c+4,9],[c+7,7]];s.line(h.map(([u,f])=>a(u,f)),63e-5,ft,6),s.line([[c-4,14],[c+4,14],[c+6,15],[c+13,15],[c+14,16],[c+21,17]].map(([u,f])=>a(u,f)),38e-5,ft,5)}}function Hp(s,t){let e=[-1,1].map(n=>{let r=gr(se(s,"Chalcedony · "+(n<0?"dawn":"dusk"),a=>Gp(a,n,!1),{cast:!1}),!1),o=We(...t.toArray()).multiply(We(.1194*n,0,0)),l=We(-.1194*n,0,0);return{m:r,s:n,centre:o,local:l}}),i=se(s,"Terminal veins",n=>n.local(...t.toArray(),0,()=>{for(let r of[-1,1])Gp(n,r,!0)}),{cast:!1});return(n,r)=>{i.visible=n;for(let{m:o,s:l,centre:a,local:c}of e)o.visible=n,n&&ke(o,a.clone().multiply(mr([l*r*1.437,0,0],3.83)).multiply(c))}}var Si=R(-7.254,1.238,-8.62);function K3(s){let t=Ye(47111);s.box(0,-.084,0,.274,.151,.343,ut,.012);for(let i=0;i<9;i++){let n=.279+.006*ct(i*1.54);s.box(0,-.045-i*.011,0,n,.009,.356+.009*Z(i*1.07),i===1||i===6?Xi:i%3===0?lt:mt,.0013)}s.box(0,-.024,0,.286,.047,.364,mt,.01),s.box(0,-.033,0,.309,.009,.383,ce,.003),s.box(0,-.003,0,.242,.004,.318,ut,.001);for(let i of[-1,1]){s.box(i*.13,-.007,0,.026,.017,.339,lt,.0017);for(let n of[.1178,.1214,.138])s.box(i*n,.001,0,9e-4,.0016,.338,D,2e-4);s.box(0,-.007,i*.168,.282,.017,.023,lt,.0016);for(let n of[.1568,.16,.174])s.box(0,.001,i*n,.283,.0017,.001,ft,23e-5);s.local(i*.134,0,0,i*rt,()=>{for(let n=-5;n<=5;n++){let r=n*.0294,o=.0292+.003*t();s.box(r,.0027,0,.0118,.004,.0124,V,55e-5),s.drum(r,.004,0,.0041,o-.003,n%4?ht:mt,8e-4,12),s.box(r,o+5e-4,0,.0106,.0028,.011,lt,3e-4),n<5&&(s.arch(r+.0147,.0313,0,.0108,.01437,.007,0,j,ht,9),s.arch(r+.0147,.0313,i*.0035,.011,.0116,72e-5,0,j,D,12))}s.box(0,.0467,0,.319,.002,.0103,mt,47e-5);for(let n=-5;n<=5;n++)s.box(n*.0294,.0481,0,.0291,.0014,.0117,n%4?ht:mt,24e-5),s.box(n*.0294,.0489,.0044,.0292,62e-5,.00132,ft,23e-5),s.ball(n*.0294,.0491,0,.00164,69e-5,.0018,D,8,4)});for(let n=0;n<63;n++){let r=-.172+n*.00551,o=i*(.144+t()*.008),l=.002+t()**2*.026;s.orient([o,-.017,r],dt(Ce,i*(t()-.47)*.33),()=>{s.lathe(0,0,0,[[.0041,0],[.00371,l],[61e-6,l+.004]],n%8===0?Xi:n%6===0?Wc:ys,5)})}for(let n=0;n<9;n++){let r=(n-4)*.0267;s.box(r,.002,i*.167,.012,.002,.011,mt,42e-5),s.drum(r,.0027,i*.167,.003,.004,ce,3e-4,12)}for(let n of[-.135,.135])s.drum(n,.002,i*.171,.009,.004,D,3e-4,16),s.drum(n,.005,i*.171,.0067,.0038,He,3e-4,16),s.ball(n,.008,i*.171,.004,.0026,.004,On,14,7);for(let n=0;n<12;n++){let r=(t()-.5)*.237;s.line([[r,.003,i*.161],[r-.003,.004,i*.174],[r-.016,-.009,i*.183],[r-.02,-.04,i*.188],[r+.016,-.045,i*.211]],61e-5,ft,5)}}let e=[[-.192,-.039,.229],[-.166,-.038,.213],[-.103,-.037,.209],[-.052,-.035,.193],[-.047,-.003,.18],[-.036,.004,.169]];s.line(e,.00149,ft,6),s.line([e[2],[-.139,-.029,.176],[-.134,.002,.17]],.00109,ft,6),s.ball(-.059,-.034,.197,.0033,.0054,.0048,vs,15,8)}var ph=class{constructor(t){this.host=t;let e=t.app.rooms.C;this.lens=t.ports.inclusion,this.mount=se(e,"The cut within the stone",i=>i.local(...Si.toArray(),0,()=>K3(i))),this.valves=Hp(e,Si),e.shell=null,this.power(!1)}power(t){let e=t&&!this.on;this.on=t,(e||!t)&&(this.birth=this.host.app.clock,this.hold=0,this.paint(this.host.app.gentle?.777:0)),this.mount.visible=this.lens.enabled=t,this.host.app.rooms.C.redrawSun=!0}paint(t){this.open=t,this.valves(this.on,t)}tick(t){if(!this.on)return;let e=this.host.app,n=e.pose.room==="C"&&e.pose.p.distanceToSquared(Si)<3.18?(74-e.pose.fov)/55:.353,r=.76*wt(.01,.335,n)+.24*wt(.33,.94,n),o=e.gentle?1:wt(.266,2.257,e.clock-this.birth),l=e.clock<this.hold?1:r*o;l!==this.open&&this.paint(bi(this.open,l,e.clock<this.hold?3.61:1.616,t))}drop(t=Si){let e=this.host.app,i=this.lens;this.hold=e.clock+3.1;let n=R(Si.x+ot(t.x-Si.x,-.048,.048),Si.y+.089,Si.z+ot(t.z-Si.z,-.071,.06));e.ball.fallAt(n,R(0,-.036,0),"C",e.pose.sheet||0);let r=e.ball.body;r.gem=i,r.scale=1/i.ratio,e.ball.present(r),e.resetExperiment=!1,e.lastRipple=e.clock,this.host.fx("pivot",n,.107,{rate:1.38},"C")}pick(t){if(!this.on||t.direction.y>=0)return;let e=(Si.y-t.origin.y)/t.direction.y;if(e<0||e>4.3)return;let i=t.at(e,R());if(Math.abs(i.x-Si.x)<.149&&Math.abs(i.z-Si.z)<.181)return{d:e,action:()=>this.drop(i)}}};var $3=`
uniform vec4 uHarvest;
uniform sampler2D uUnderGlass;
uniform float uWindow,uFocalPx;
uniform float uRing[7];
`,Q3=`
 if(k==29.&&uWindow>.5){
   // A hollow, flared instrument transmits most light straight through
   // two thin walls. The thicker lip and foot have substantially more power.
   vec3 eyeN=normalize(mat3(viewMatrix)*N);
   float angle=1.-sat(dot(-v,N));
   float rim=pow(angle,2.8);
   float wall=.9+1.36*rim+1.1*sat(abs(vAxis.y))+.57*(1.-smoothstep(.14,.37,vAnchor.y));
   vec2 local=gl_FragCoord.xy-uHarvest.xy;
   float span=clamp(.047*uFocalPx/max(.26,dist),1.,67.);
   vec2 bend=-eyeN.xy*span*wall;
   vec2 edge=min(local,uHarvest.zw-local);
   bend*=smoothstep(.5,43.,min(edge.x,edge.y));
   vec2 uv1=clamp((local+bend)/uHarvest.zw,.001,.999);
   vec3 behind=texture2D(uUnderGlass,uv1).rgb;
   if(uQuality>1.){
     vec2 ca=bend/uHarvest.zw*.043;
     behind.r=texture2D(uUnderGlass,uv1+ca).r;
     behind.b=texture2D(uUnderGlass,uv1-ca).b;
   }
   vec3 optics=display(atmosphere(color,v,dist));
   vec3 transmission=behind*mix(vec3(.909,.981,.979),vec3(.397,.731,.711),sat(.15*wall+.4*rim));
   vec3 result=mix(transmission,optics,.176+.584*rim);
   vec3 R1=reflect(v,N);
   float wallFire=pow(sat(dot(R1,normalize(vec3(-.64,.76,-.13)))),94.);
   float lip=abs(vAxis.y);
   result+=vec3(1.,.934,.679)*(.32*wallFire+.031*lip);
   result+=vec3(.082,.119,.137)*rim;
   int key=int(clamp(floor((vP.x-3.54)/.443+3.5),0.,6.));
   float ring=uRing[key];
   float wave=pow(.5+.5*sin(36.*vAnchor.y+ring*24.),12.);
   result+=vec3(.697,.408,.098)*ring*(wave+.183+rim*.53);
   gl_FragColor=vec4(result,1.);return;
 }
`,mh=class{constructor(t,e,i,n){let r=e.mat,o=this.u={...r.uniforms,uHarvest:{value:new fe(0,0,1,1)},uUnderGlass:{value:null},uWindow:{value:0},uFocalPx:{value:1},uRing:{value:n}};this.mat=new de({uniforms:o,vertexShader:r.vertexShader,fragmentShader:$3+r.fragmentShader.replace(" color+=emission;"," color+=emission;"+Q3),side:we,transparent:!0,depthWrite:!0,forceSinglePass:!0}),this.corner=new oe;for(let l of i)l.material=this.mat,l.renderOrder=81,l.onBeforeRender=(a,c,h,u,f)=>{f===this.mat&&this.take&&(this.take=!1,a.copyFramebufferToTexture(this.buffer,this.corner),o.uWindow.value=1)};t.prism=this}free(){this.buffer?.dispose(),this.buffer=null,this.u.uUnderGlass.value=null,this.stop()}stop(){this.take=!1,this.u.uWindow.value=0}prepare(t,e,i,n){if(this.stop(),!n)return;let r=1,o=-1,l=1,a=-1,c=R();for(let y=0;y<8;y++){if(c.set(y&1?5.153:1.934,y&2?2.124:1.087,y&4?2.48:1.991).applyMatrix4(i.matrixWorldInverse),c.z>=-.021){r=l=-1,o=a=1;break}c.applyMatrix4(i.projectionMatrix),r=Math.min(r,c.x),o=Math.max(o,c.x),l=Math.min(l,c.y),a=Math.max(a,c.y)}if(r>=1||o<=-1||l>=1||a<=-1)return;let h=ot((r+1)*.5)*t,u=ot((o+1)*.5)*t,f=ot((l+1)*.5)*e,d=ot((a+1)*.5)*e,p=this.buffer?.image,x=y=>Math.ceil((y+146)/256)*256,m=Math.min(t,Math.max(p?.width||0,x(u-h))),g=Math.min(e,Math.max(p?.height||0,x(d-f)));if(m!==p?.width||g!==p?.height){this.free();let y=this.buffer=new Vo(m,g);y.minFilter=y.magFilter=Ve,this.u.uUnderGlass.value=y}this.corner.set(Math.floor(ot((h+u-m)*.5,0,t-m)),Math.floor(ot((f+d-g)*.5,0,e-g))),this.u.uHarvest.value.set(this.corner.x,this.corner.y,m,g),this.u.uFocalPx.value=i.projectionMatrix.elements[5]*e,this.take=!0}};var An=R(3.54,0,2.24),vh=[50,53,57,60,64,67,71],Na=["D","F","A","C","E","G","B"],gh=s=>$n.indexOf(vh[s]),Tu=s=>(s-3)*.443,ty=s=>R(An.x+Tu(s),1.11,An.z+.053),Da=-13.361,xh=5.52/4,wu=.78;function ey(s){for(let t of[-1,1])for(let e=0;e<4;e++){let i=(e-1.5)*6.143;s.local(9.326*t,0,i,-t*rt,()=>{s.box(0,3.405,-.33,5.872,6.811,.677,Hs,.018);for(let n of[-2.77,2.77])Ue(s,n,0,.354,.276,6.93,mt,20,0),s.drum(n,6.91,.354,.277,.851,D,.019,20);s.box(0,.557,0,5.29,1.115,.838,mt,.023),s.box(0,1.163,0,5.43,.107,.994,D,.011);for(let n=0;n<15;n++){let r=(n-7)*.327,o=7.68-3.859*Math.abs((n-7)/7)+.341*Z(n*j*.5),l=n%3?D:pr;s.lathe(r,1.219,.311,[[.029,0],[.131,.323],[.144,.342],[.144,.409],[.128,.437],[.128,o],[.146,o+.016],[.146,o+.082],[.118,o+.082],[.114,o-.518],[.001,o-.519]],l,12),s.box(r,1.927,.443,.151,.098,.022,Ze),s.box(r,1.983,.449,.155,.031,.036,ft)}for(let n=0;n<2;n++)s.box(0,3.312+n*1.398,.492,5.529,.049,.08,V)})}}function iy(s){s.box(0,.08,0,3.553,.157,1.116,mt,.031),s.box(0,.17,0,3.332,.071,.982,ce,.011);for(let t of[-1.437,1.437])s.drum(t,.188,0,.191,.721,Qe,.02,32),s.drum(t,.21,0,.212,.082,D,.009),s.drum(t,.787,0,.219,.098,D,.009);s.box(0,.559,-.199,2.812,.426,.113,Hs,.022),s.box(0,.922,0,3.523,.149,.884,Qe,.024);for(let t of[.883,.961])s.box(0,t,.429,3.503,.012,.053,ft,.004);for(let t=0;t<4;t++){let e=(t-1.5)*.741;s.orient([e,.548,-.132],dt(Ft,rt),()=>{s.ring(0,0,0,.125,.007,ft,32,6),s.ring(0,0,0,.097,.004,D,32,5);for(let i=0;i<=t;i++)s.ball(.044*(i-t*.5),.005,0,.016,.014,.016,ft,10,6)}),t<3&&s.box(e+.37,.548,-.135,.489,.006,.011,D)}for(let t=0;t<7;t++){let e=Tu(t);s.drum(e,.981,0,.179,.064,V,.014),s.drum(e,1.022,0,.138,.042,ce,.007),s.drum(e,1.048,0,.031,.214,D,.006,16),s.box(e,1.015,.316,.277,.046,.197,gh(t)<0?mt:ce,.016),s.box(e,1.039,.32,.22,.008,.15,He,.011);for(let i=0;i<=gh(t);i++)s.ball(e+(i-gh(t)/2)*.042,1.048,.32,.012,.006,.012,ft,9,5);s.rod([e,.998,-.235],[e,1.256,-.235],.019,D,10),s.drum(e,1.182,-.235,.041,.044,ce,.006,16)}}function ny(s,t){let e=.293+.577*2**((50-vh[t])/12),i=.197-.0056*t;s.lathe(0,0,0,[[.012,0],[.071,0],[.076,.019],[.063,.044],[.034,.058],[.037,.121],[.092,.139],[i*.802,.222],[i,.347],[i*.963,e-.039],[i,e-.023],[i,e],[i-.009,e+.005],[i-.017,e-.003],[i-.017,e-.036],[i-.022,.341],[i*.69,.235],[.081,.164],[.01,.134]],pr,48);for(let n of[e-.039,e-.028,e-.011])s.ring(0,n,0,i-.002,.0035,ce,56,5);for(let n=0;n<12;n++){let r=Lt*n/12;s.local(0,0,0,r,()=>s.line([[0,.15,.096],[0,.224,i*.811],[0,.283,i*.912],[0,.333,i*.99]],.0039,D,5))}s.ring(0,.047,0,.053,.008,ft,24,6)}function sy(s){s.rod([0,0,0],[0,.211,.024],.009,ce,12),s.ball(0,.227,.034,.032,.047,.032,ht,16,10)}function ry(s,t){for(let e=0;e<9;e++){let i=(e+.5)*.818-3.681;s.box(0,i,0,xh-.006,.813,.58,t%2?mt:ut,.016),s.box(0,i,.295,1.116,.596,.07,Hs,.021);for(let n of[-.54,.54])s.box(n,i,.334,.014,.616,.016,D,.003);for(let n of[-.299,.299])s.box(0,i+n,.335,1.093,.012,.016,D,.003);for(let n of[-.624,.624])s.box(n,i,.298,.034,.81,.044,ce,.008)}s.orient([0,-.143,.389],dt(Ft,rt),()=>{s.drum(0,-.064,0,.535,.093,V,.025,48),s.drum(0,.022,0,.461,.041,He,.013,48),Ke(s,0,.068,0,.426,32,.107,ft),s.ring(0,.066,0,.338,.008,ce);for(let e=0;e<=t;e++)s.ball(.131*(e-t*.5),.072,0,.044,.028,.044,ft,20,11)});for(let e=0;e<7;e++){let i=(e-3)*.117,n=.98+.177*(3-Math.abs(e-3));s.drum(i,-2.76,.371,.027,n,D,.006,10),s.drum(i,.89,.371,.027,n,D,.006,10)}}var yh=class{constructor(t,e){this.host=t,this.c=e;let{chord:i}=t.ports;e.make("The sounding board",n=>{ey(n),Vi(n,i,ht),Mi(n,3.54,8.04,-13.898,2.78,.92,.59,mt);for(let r=0;r<13;r++){let o=3.54+(r-6)*.377,l=2.341*Math.sqrt(1-((r-6)*.132)**2);n.drum(o,8.057,-13.865,.064,l,D,.005,12)}n.local(...An.toArray(),0,()=>iy(n))}),this.wall=[],this.cups=[],this.strikers=[];for(let n=0;n<4;n++)this.wall.push(e.make("Stone stop "+n,r=>ry(r,n),{motion:!0}));for(let n=0;n<7;n++)this.cups.push(e.make("Resonator "+Na[n],r=>ny(r,n),{motion:!0})),this.strikers.push(e.make("Pivot "+Na[n],sy,{motion:!0,contact:!1}));this.keys=Array(7).fill(0),new mh(e.r,e,this.cups,this.keys),this.reset()}reset(){this.keys.fill(0),this.turn=Array(4).fill(0),this.targets=Array(4).fill(0),this.register=0,this.request=0,this.hint=-1,this.demo=-1,this.echo=-1,this.open=!1,this.notice="",this.paint()}sound(t,e=!1){this.host.fx("glass",ty(t),e?.114:.19,{n:vh[t],dur:6.11,cat:!0}),this.keys[t]=1,this.host.dirty()}listen(){this.demo=0,this.timer=0,this.hint=-1}press(t){if(t<0||t>6||(this.demo=-1,this.hint=-1,this.sound(t),this.register===15))return;let e=gh(t);e<0?(this.register=0,this.targets.fill(0),this.notice="The pipes settle. Listen for the four gold keys.",this.host.fx("masonry",R(3.54,2,Da),.19,{rate:.787,duration:1.49})):(this.notice="",this.register&1<<e||(this.register|=1<<e,this.targets[e]=1,this.host.fx("masonry",R(wu+(e+.5)*xh,2,Da),.23,{rate:.842+e*.098,duration:1.614}),this.register===15&&(this.echo=.652)))}release(){if(this.host.atGate([this.host.ports.chord,this.host.ports.echo],2.05)||this.host.app.pose.room==="G")return this.host.say("Come back and clear the doorway first.");this.register=0,this.targets.fill(0),this.echo=-1,this.notice="",this.host.fx("masonry",R(3.54,2,Da),.126,{rate:.855,duration:1.85})}tick(t){let e=!1;if(this.demo>=0&&(this.timer-=t)<=0&&(this.demo<4?(this.hint=vh.indexOf($n[this.demo++]),this.timer=.814,this.sound(this.hint,!0)):this.hint=this.demo=-1),this.echo>=0&&(this.echo-=t)<0)for(let i=0;i<4;i++)this.host.fx("glass",R(wu+(i+.5)*xh,3.5,Da),.123,{dur:8.21,n:$n[i]+12,cat:!0});for(let i=0;i<4;i++)this.turn[i]!==this.targets[i]&&(this.turn[i]=bi(this.turn[i],this.targets[i],.582,t),e=!0);for(let i=0;i<7;i++)this.keys[i]>0&&(this.keys[i]=Math.max(0,this.keys[i]-t*1.53),e=!0);e?this.paint():this.aperture()}aperture(){let{chord:t,echo:e}=this.host.ports,i=this.c.contains(t.base.x,2.763),n=this.turn.some(r=>r>.014)&&i;n&&this.host.orchard(),this.open=i&&this.register===15&&this.turn.every(r=>r>=.999),t.enabled=e.enabled=n,t.passable=e.passable=this.open}paint(){for(let t=0;t<7;t++){let e=An.x+Tu(t),i=this.keys[t],n=(1-i)*Lt,r=.057*Z(6*n)*i**2;ke(this.cups[t],Nn(e,1.184,An.z,0).multiply(new vt().makeRotationZ(r)));let o=-.35+.587*wt(1,.899,i)*(1-wt(.874,.398,i));ke(this.strikers[t],We(e,1.218,An.z-.235).multiply(new vt().makeRotationX(o)))}for(let t=0;t<4;t++){let e=wt(0,1,this.turn[t]),i=t%2?1:-1,n=wu+(t+.5)*xh,r=We(n,3.68,Da).multiply(mr([i*e*rt,0,0],11.8));ke(this.wall[t],r),this.wall[t].userData.part=e<.99994}this.aperture(),this.host.dirty()}get state(){return{mask:this.register,turn:this.turn,open:this.open,hint:this.hint}}};var he=s=>document.getElementById(s),Wp=["I","II","III","IV","V","VI"],Mh=[["stone","The museum inside the stone","Release a speck of brass into a dark vein of limestone."],["lift","The fourth-dimensional elevator","Turn a meridian dial. Stop between three rooms."],["tide","The inverted ocean","Wind the pool toward its reflection and walk between them."],["screw","The impossible screw","Try two sockets with a single, unchanging thread."],["library","The infinite library","Take a volume from the shelves. Step into the page."],["music","The architecture of sound","Find the four notes that open a hidden court."],["garden","Court of four waters","Tap the four crystal springs to play the chord again."]],oy=["M10 19 32 7l21 10 4 27-25 13L8 44Z M10 19l22 11 21-13M32 30v27M16 22l15-8 15 7M14 39l14 8M19 31l9 5v8l-9-5ZM37 32l14-8v9L37 41ZM37 46l14-8","M8 43l24 13 24-13-24-13ZM8 32l24 13 24-13-24-13ZM8 21l24 13 24-13L32 8ZM32 34v22M8 21v22M56 21v22M20 15l24 13M44 15 20 28","M5 19q9-5 18 0t18 0 18 0M5 25q9-5 18 0t18 0 18 0M5 39q9 5 18 0t18 0 18 0M5 45q9 5 18 0t18 0 18 0M31 7v8m0 34v8M31 28a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z","M21 19a12 4 0 1 0 22 0 12 4 0 1 0-22 0ZM21 19v26q10 9 22 0V19M21 26q12 2 22-5M21 32q12 2 22-5M21 38q12 2 22-5M21 44q12 2 22-5M12 36a23 23 0 0 1 35-24l-6 1m6-1-1-6M52 28a23 23 0 0 1-35 24l6-1m-6 1 1 6","M5 14q14-2 27 6 13-8 27-6v35q-14-2-27 5-13-7-27-5ZM32 20v34M10 20q9-1 17 4M10 25q9-1 17 4M10 30q9-1 17 4M10 35q9-1 17 4M38 44V25l15-4v19ZM42 38v-9l7-2v9Z","M6 51h52M10 51V26a4 4 0 0 1 8 0v25m4 0V17a4 4 0 0 1 8 0v34m4 0V31a4 4 0 0 1 8 0v20m4 0V21a4 4 0 0 1 8 0v30M6 41h52M8 55h48"],qp=s=>Mh.find(t=>t[0]===s),Au=s=>Mh.findIndex(t=>s===t[0]),Ie=(s,t,e="")=>'<button type="button" id="'+s+'" '+e+">"+t+"</button>",_h=(s,t,e,i)=>'<label class="drive"><span>'+t+'</span><input id="'+s+'" aria-label="'+t+'" type="range" min="0" max="'+e+'" step="'+i+'"><output id="'+s+'Read"></output></label>',br=()=>'<div class="clue" id="tip"></div>',Qn=(...s)=>'<div class="toolRow">'+s.join("")+"</div>",pn=(s,t)=>{let e=he(s);e&&e.textContent!==t&&(e.textContent=t)},ay=(s,t)=>{he(s)&&(he(s).hidden=!t)};function bh(s,t,e){let i=he(s);i.matches(":active")||(i.value=String(t)),i.setAttribute("aria-valuetext",e),pn(s+"Read",e)}function ly(s){switch(s){case"stone":return _h("glassPower","Lens",1,.001)+Qn(Ie("seed","Drop in stone"),Ie("poolView","See the pool"))+br();case"lift":return _h("sectionW","W",3,.001)+Qn(Ie("turn1","Machine"),Ie("turn2","Library"),Ie("turn3","Organ"))+Qn(Ie("passLift","Walk in"),Ie("centreLift","Centre"),Ie("atDial","Dial"))+br();case"tide":return _h("tideTurn","Tide",1,.001)+Qn(Ie("wind","Wind up"),Ie("under","Between"),Ie("disturb","Ripple"))+br();case"screw":return _h("xw","XW",180,.1)+Qn(Ie("flip","Turn 180°"),Ie("leftTap","Try L"),Ie("rightTap","Try R"))+Qn(Ie("unscrew","Withdraw"),Ie("resetTap","Reset"),Ie("elevator","Lift"))+br();case"library":return Qn(Ie("openPage","Open"),Ie("walkPage","Enlarge"),Ie("pullBook","Next book"))+Qn(Ie("reader","Read"),Ie("elevator","Lift"))+br();case"music":return'<div id="glassKeys">'+Na.map((t,e)=>Ie("pipe"+e,"<b>"+t+"</b><span>"+(e%2?"·":"◆")+"</span>",'aria-label="Play '+t+'"')).join("")+"</div>"+Qn(Ie("listen","Listen"),Ie("silence","Reset"),Ie("walkChord","Cross"),Ie("elevator","Lift"))+br();case"garden":return Qn(Ie("reprise","Play the springs"),Ie("walkEcho","Walk back"))+br()}}var Sh=class{constructor(t,e){this.ui=t,this.a=t.a,this.action=e,this.folded=!1,this.current="",he("visits").innerHTML=Mh.slice(0,6).map(([r,o,l],a)=>'<button id="to-'+r+'" data-visit="'+r+'"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+oy[a]+'"/></svg><i>'+Wp[a]+"</i><strong>"+o+"</strong><small>"+l+"</small></button>").join("");for(let r of he("visits").children)e(r,()=>this.choose(r.dataset.visit));for(let r of["discover","discoverToggle","nextRoom"])e(he(r),()=>this.index());e(he("indexClose"),()=>this.close());let i=null,n=he("discoveries");n.addEventListener("pointerdown",r=>{i=r.target===n?r.pointerId:null}),n.addEventListener("pointerup",r=>{r.target===n&&r.pointerId===i&&this.close(),i=null}),n.addEventListener("pointercancel",()=>{i=null}),e(he("foldTools"),()=>this.expand(this.folded)),e(he("operate"),()=>this.a.wing.operate(this.a.wing.nearest))}ready(){he("discover").disabled=!1;let t=new URLSearchParams(location.search).get("discover");(t==="all"||Au(t)>=0&&Au(t)<6)&&this.index(t)}index(t=""){if(this.ui.panelId==="discoveries"){this.close();return}let e=this.a;if(!e.ready)return;this.backTo=document.activeElement,this.wasPlaying=e.mode==="film",this.wasPlaying&&e.pause(),e.ui.setHidden(!1),e.ui.release(),e.wing.stop(),this.ui.panel("discoveries"),e.wing.prepareWing();let i=e.mode==="cover";he("soundChoice").hidden=!i,he("indexHelp").textContent=i?"Choose an exhibit to enter.":"Return to the film at "+Bs(e.t)+" with V.";let n=t&&t!=="all"?t:e.wing.place||"stone";for(let o of he("visits").children)o.classList.toggle("selected",o.dataset.visit===n&&!!(e.wing.on||t&&t!=="all"));let r=he("to-"+n)||he("to-stone");r.focus({preventScroll:!0}),r.scrollIntoView({block:"nearest"})}close(){this.ui.panel(),this.wasPlaying&&this.a.mode==="paused"&&this.a.play(),this.wasPlaying=!1,this.backTo?.focus?.({preventScroll:!0})}choose(t){let e=this.wasPlaying;this.wasPlaying=!1,this.a.wing.visit(t,he("entrySound").checked),e&&(this.a.resumePlaying=!0)}expand(t){this.folded=!t,he("foldTools").setAttribute("aria-expanded",String(t)),he("foldTools").querySelector("b").textContent=t?"−":"+",he("tools").hidden=!t,he("workbench").classList.toggle("small",!t)}key(t){let e=this.ui.panelId==="discoveries",i=t.code;if(i==="KeyJ"&&!t.repeat)return t.preventDefault(),this.index(),!0;if(e){if(i==="Escape")this.close(),t.preventDefault();else if(/^Digit[1-6]$/.test(i)&&!t.repeat)this.choose(Mh[+i.at(-1)-1][0]);else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(i)){let n=[...he("visits").children],r=Math.max(0,n.indexOf(document.activeElement)),o=n.filter(a=>a.offsetTop===n[0].offsetTop).length,l=i==="ArrowRight"?1:i==="ArrowLeft"?-1:i==="ArrowUp"?-o:o;n[(r+l+6)%6].focus(),t.preventDefault()}else if(i==="Tab"){let n=Array.from(he("discoveries").querySelectorAll("button,input")).filter(o=>o.offsetWidth),r=n.indexOf(document.activeElement);n[(r+(t.shiftKey?-1:1)+n.length)%n.length].focus(),t.preventDefault()}return!0}return this.a.mode==="free"&&this.a.wing?.place==="music"&&/^Digit[1-7]$/.test(i)?(t.repeat||this.a.wing.organ.press(+i.at(-1)-1),t.preventDefault(),!0):!1}controls(t){let e=this.a,i=e.wing,n=()=>e.pose.room;he("tools").innerHTML=ly(t);let r=(a,c)=>this.action(he(a),()=>{c(),this.ui.wake(),this.ui.sync(!0)}),o=(a,c)=>{he(a).oninput=h=>{c(+h.target.value),this.ui.wake(),this.ui.sync(!0)},he(a).onpointerup=h=>h.target.blur()};if(t==="stone"&&(o("glassPower",a=>{e.pose.fov=74-55*a,e.walk.wheel=0}),r("seed",()=>i.quarry.drop()),r("poolView",()=>i.position(e.pose.p.distanceTo(Si)<2.811?"pool":"stone"))),t==="tide"&&(o("tideTurn",a=>i.tide.set(a)),r("wind",()=>i.tide.set(i.tide.want>.5?0:1)),r("under",()=>{i.atSea?i.stroll("tide"):(i.tide.set(1),i.stroll("surface"))}),r("disturb",()=>i.tide.strike(R(.331,0,.596),this.top=!this.top))),t==="lift"){o("sectionW",a=>i.lift.set(a));for(let a=1;a<=3;a++)r("turn"+a,()=>i.lift.set(a));r("passLift",()=>{if(n()==="C")i.walk("meridian");else{let a=["","screw","library","music"][Yc(e.pose.p.x,i.lift.h)];a&&(i.name=a,e.pose.p.z>8.11&&i.stroll(a))}}),r("centreLift",()=>n()==="E"?i.position("chamber"):i.lift.set(1.5)),r("atDial",()=>{n()==="E"?i.walk("dialReturn"):i.lift.set(0)})}if(t==="screw"){let a=i.tap;o("xw",c=>a.angleTo(c*j/180)),r("leftTap",()=>a.try(-1)),r("rightTap",()=>a.try(1)),r("flip",()=>a.flip()),r("unscrew",()=>a.angleTo(a.want)),r("resetTap",()=>a.reset())}if(t==="library"){let a=i.books;r("openPage",()=>a.toggle()),r("walkPage",()=>{a.width<1?a.unfold():e.pose.p.z<0&&i.ports.frontispiece.side(e.pose.p)>0?i.walk("frontispiece"):i.walk("folio")}),r("pullBook",()=>a.next()),r("reader",()=>i.position(a.wantWidth>0||i.lastPlace==="reader"?"library":"reader"))}if(t==="music"){for(let a=0;a<7;a++)r("pipe"+a,()=>i.organ.press(a));r("listen",()=>i.organ.listen()),r("silence",()=>i.organ.release()),r("walkChord",()=>i.walk("chord"))}t==="garden"&&(r("walkEcho",()=>i.walk("echo")),r("reprise",()=>{for(let a=0;a<4;a++)i.fx("glass",R(Math.sin(a*j/2)*1.341,2-.23*a,Math.cos(a*j/2)*1.341),.097,{n:50+a*7,dur:8,cat:!0},"G")})),he("elevator")&&r("elevator",()=>{i.name="lift",this.sync()});let l=he("foldTools");l.querySelector("span").textContent=t==="lift"?"The 4D elevator":qp(t)[1],l.querySelector("i").textContent=Wp[Au(t)]||"◆",this.current=t}sync(){let t=this.a,e=t.wing,i=e?.place,n=t.mode==="free"&&!this.ui.panelId,r=n&&e?.nearest,o=!!r&&r!==i;if(he("operate").hidden=!o,o&&pn("operate",r==="stone"?"Examine stone":r==="tide"?"Turn winch":"Turn dial"),he("workbench").hidden=!n||!i||!!o,!i||!n||(i!==this.current&&this.controls(i),this.folded))return;let l=t.pose.room==="E",a="";if(i==="stone"){let c=t.pose.p.distanceTo(Si)<2.811;bh("glassPower",(74-t.pose.fov)/55,(Math.tan(74*j/360)/Math.tan(t.pose.fov*j/360)).toFixed(2)+"×"),pn("poolView",c?"See the pool":"Back to lens"),a=c?e.quarry.open<.484?"Magnify the vein to part the stone.":"Tap the dark water. Listen behind you.":"The same ball, in the full-size court."}else if(i==="lift"){let{h:c,want:h}=e.lift;bh("sectionW",h,c.toFixed(2));for(let u=1;u<=3;u++)he("turn"+u).classList.toggle("hot",Math.abs(h-u)<.01);he("sectionW").min=l?.57:0,he("passLift").disabled=!e.ports.meridian.passable||!e.ports.meridian.enabled||Math.abs(c-h)>.002,pn("passLift",l?"Use room":"Walk in"),pn("centreLift",l?"Wide view":"Halfway"),pn("atDial",l?"Walk out":"Shut"),a=l?"Stop at 1.50 or 2.50. Walk across the brass cut.":"Drag the dial or choose a room. Then walk in."}else if(i==="tide")bh("tideTurn",e.tide.want,Math.round(e.tide.h*100)+"%"),pn("wind",e.tide.want>.5?"Unwind":"Wind up"),pn("under",e.atSea?"Winch":"Walk in"),a=e.atSea?"Tap either surface. One ripple travels across both.":"Drag the winch, then walk between the pools.";else if(i==="screw"){let c=e.tap;bh("xw",c.want*180/j,Math.round(c.angle*180/j)+"°"),pn("flip",c.want>j*.5?"Turn back":"Turn 180°"),he("leftTap").classList.toggle("hot",!!(c.won&2)),he("rightTap").classList.toggle("hot",!!(c.won&1)),a=c.last||(Math.abs(c.angle-j/2)<.012?"Edge on. The fourth axis has taken the width.":c.phase==="turn"?"Watch the cutaway as the crests mesh.":"Try a socket. Drag the screw through XW. Try again.")}else if(i==="library"){let c=e.books,h=t.pose.p.z<0&&e.ports.frontispiece.side(t.pose.p)>0;pn("openPage",c.wantWidth?"Reduce":c.wantOpen?"Close":"Open"),pn("walkPage",c.wantWidth?h?"Walk back":"Walk in":"Enlarge"),pn("reader",c.wantWidth?"Reframe":e.lastPlace==="reader"?"Pull back":"Read"),he("walkPage").disabled=!!c.wantWidth&&c.width!==1;let u="Tap a spine, or open this volume.";c.wantWidth?c.width<1?u="The page is widening.":h?u=c.depth?"Depth "+c.depth+" · Look back at the binding.":"Walk back through the giant page.":u="Step into the right-hand page.":c.wantOpen&&(u="Enlarge the page to step inside."),a="Vol. "+String(c.book.id).padStart(4,"0")+" / "+c.volumes.length+" · "+u}else if(i==="music"){let c=e.organ;for(let h=0;h<7;h++){let u=he("pipe"+h);u.classList.toggle("hot",h%2===0&&!!(c.register&1<<h/2)),u.classList.toggle("sounding",c.keys[h]>.29||c.hint===h)}ay("walkChord",c.open),a=c.open?"The garden is open. Walk past the instrument.":c.notice||(c.hint>=0?"Listen · "+Na[c.hint]:"Play the four gold notes on the glass or keys 1–7.")}else i==="garden"&&(a=qp(i)[2]);pn("tip",a)}};var Xt=s=>document.getElementById(s);function Fa(s,t){let e=null,i=-1/0,n=r=>{s.blur(),t(r)};s.addEventListener("pointerdown",r=>{e=r.isPrimary&&r.pointerType==="touch"?[r.pointerId,r.clientX,r.clientY]:null}),s.addEventListener("pointercancel",()=>e=null),s.addEventListener("pointerup",r=>{let o=e;e=null,!(!o||o[0]!==r.pointerId||Math.hypot(r.clientX-o[1],r.clientY-o[2])>11||s.disabled)&&(i=performance.now(),n(r))}),s.addEventListener("click",r=>{r.detail>0&&performance.now()-i<560||n(r)})}var ti=(s,t)=>Fa(Xt(s),t),Ua=(s,t)=>Xt(s).querySelector("use").setAttribute("href","#"+t),Le=(s,t,e,i)=>s.addEventListener(t,e,i),wh=()=>performance.now(),Th=class{constructor(t){this.a=t,this.last=0,this.syncAt=0,this.keys=new Set,this.stick=[0,0],this.lift=0,this.tracking=new Map,this.wake(),this.timeText=Bs,document.body.classList.toggle("tactile",t.touch),Xt("gentle").checked=t.gentle,Xt("list").innerHTML=ks.map(([n,r],o)=>'<button data-idx="'+o+'"><i>'+kd[o]+"</i><span>"+r+"</span><small>"+Bs(n)+"</small></button>").join(""),Xt("ticks").innerHTML=ks.slice(1).map(([n])=>'<i style="left:'+n/6+'%"></i>').join("");for(let n of document.querySelectorAll("#list button"))Fa(n,()=>this.go(+n.dataset.idx));for(let n of document.querySelectorAll(".dismiss"))Fa(n,()=>this.panel());ti("start",()=>t.start(!0)),ti("mutedStart",()=>t.start(!1)),ti("homeButton",()=>t.home()),ti("playButton",()=>t.toggle()),ti("paused",()=>t.play()),ti("restart",()=>{this.panel(),t.play(0)}),ti("fs",()=>this.fullscreen()),ti("chapterToggle",()=>this.panel("chapters")),ti("settingsToggle",()=>this.panel("preferences")),ti("helpToggle",()=>this.panel("guide")),ti("shot",()=>t.capture()),ti("explore",()=>t.mode==="free"?t.resume():t.explore()),ti("throw",()=>t.release()),ti("clearBall",()=>t.resetBall()),ti("context",()=>t.interact()),ti("labToggle",()=>this.panel("lab")),ti("mute",()=>this.mute());for(let n of["volume","prefVolume"])Le(Xt(n),"input",r=>{let o=+r.target.value/100;t.audio.setMute(!o),t.audio.volumeTo(o),this.sync(!0)});Le(Xt("quality"),"change",n=>t.setQuality(n.target.value));for(let n of["grade","beams","bloom","dof","lamp","music","gentle"])Le(Xt(n),"change",r=>{let o=r.target.checked;n==="music"?t.audio.setMusic(o):n==="gentle"?t.setGentle(o):t.view&&(t.view.options[n]=o),t.dirty=!0});Le(window,"resize",()=>t.resize()),Le(document,"visibilitychange",()=>t.visibilityChange());for(let n of["fullscreenchange","webkitfullscreenchange"])Le(document,n,()=>{Ua("fs",document.fullscreenElement||document.webkitFullscreenElement?"shrink":"full"),t.resize(),this.wake()});Le(window,"blur",()=>this.release()),Le(window,"pointermove",n=>{n.pointerType!=="touch"&&this.wake()}),Le(window,"keydown",n=>this.key(n)),Le(window,"keyup",n=>this.keys.delete(n.code)),Le(window,"pointerdown",n=>{this.wake(),n.pointerType==="touch"&&(t.touch=!0,document.body.classList.add("tactile")),this.panelId&&!n.target.closest(".panel,.furniture")&&this.panelId!=="lab"&&this.panel()},!0);let e=Xt("scrub");Le(e,"pointerdown",n=>{this.panel(),this.scrubbing=!0,this.wasPlaying=t.mode==="film",t.pause(),document.body.classList.add("scrubbing"),e.setPointerCapture(n.pointerId),this.peek(n)}),Le(e,"input",()=>{t.seek(+e.value,!1),this.sync(!0)});let i=()=>{this.scrubbing&&(this.scrubbing=!1,document.body.classList.remove("scrubbing"),this.wasPlaying&&t.play(+e.value),e.blur(),this.wake())};for(let n of["pointerup","pointercancel","lostpointercapture"])Le(e,n,i);Le(e,"pointermove",n=>this.peek(n)),this.pointing(t),this.lab(t),this.field=new Sh(this,Fa)}ready(){Xt("start").disabled=Xt("mutedStart").disabled=!1,this.field.ready(),this.sync(!0)}release(){this.keys.clear(),this.stick=[0,0],this.lift=0,this.tracking.clear(),this.drag=null,Xt("pad").firstElementChild.style.transform=""}wake(){this.last=wh(),document.body.classList.remove("idle")}mode(){let t=this.a,e=t.mode==="free";document.body.dataset.mode=t.mode,Ua("playButton",t.mode==="film"?"pause":"play"),Ua("explore",e?"back":"compass"),Xt("explore").querySelector("span").textContent=e?"Return to film":"Explore",t.mode==="return"?(this.setHidden(!0),this.inReturn=!0):this.inReturn&&(this.inReturn=!1,this.setHidden(!1)),!e&&this.panelId==="lab"&&this.panel(),this.sync(!0)}panel(t){t&&this.panelId===t&&(t=null);for(let i of document.querySelectorAll(".panel"))i.hidden=i.id!==t;let e=t==="lab"!=(this.panelId==="lab");this.panelId=t,document.body.classList.toggle("panelOpen",!!t),document.body.classList.toggle("indexOpen",t==="discoveries"),this.wake(),document.body.classList.toggle("labOpen",t==="lab"),e&&this.a.resize(),t==="lab"&&(this.labSync(),Xt("toast").classList.remove("show")),this.sync(!0)}go(t){this.panel(),this.setHidden(!1);let e=ks[t][0];this.a.seek(e,this.a.mode!=="paused")}setHidden(t){document.body.classList.toggle("clean",t),t||this.wake()}notify(t,e=2150){let i=Xt("toast");i.textContent=t,i.classList.add("show"),clearTimeout(this.announcement),this.announcement=setTimeout(()=>i.classList.remove("show"),e)}mute(){let t=this.a.audio;try{t.setMute(!t.muted),!t.muted&&!t.volume&&t.volumeTo(.63)}catch{this.notify("Audio is unavailable in this browser")}this.sync(!0)}fullscreen(){let t=document,e=t.documentElement;try{(t.fullscreenElement||t.webkitFullscreenElement?(t.exitFullscreen||t.webkitExitFullscreen).call(t):(e.requestFullscreen||e.webkitRequestFullscreen).call(e))?.catch(()=>this.notify("Use the browser fullscreen command"))}catch{this.notify("Use the browser fullscreen command")}}peek(t){let e=Xt("scrubline").getBoundingClientRect(),i=ot(t.clientX-e.left,0,e.width),n=i/e.width*600,r=Xt("peek");r.textContent=Bs(n)+"  ·  "+ks[ca(n)][1];let o=Xt("scrubline").clientWidth;r.style.left=ot(i*o/Math.max(1,e.width)-r.offsetWidth/2,0,Math.max(o-r.offsetWidth,0))+"px"}key(t){if(t.ctrlKey||t.metaKey)return;let e=this.a,i=t.code;if(!(e.ready&&this.field.key(t))){if(i==="Escape"){this.panelId?this.panel():document.body.classList.contains("clean")?this.setHidden(!1):e.mode==="free"?e.resume():e.mode==="film"&&e.pause(),this.wake();return}if(!(t.target.closest?.("select,input,[role=slider]")&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter","Space","Home","End"].includes(i))&&!(t.target.closest?.("button")&&["Enter","Space"].includes(i))&&e.ready){if(t.key==="?"||i==="Slash"){this.panel("guide");return}if(i==="KeyF"){this.fullscreen();return}if(i==="Backquote"||i==="F3"){t.preventDefault(),Xt("stats").hidden=!Xt("stats").hidden,e.dirty=!0,this.sync(!0);return}if(e.mode==="cover"){(i==="Space"||i==="Enter")&&(t.preventDefault(),e.start(!0));return}if(/^Digit[1-8]$/.test(i)){this.go(Number(i.at(-1))-1);return}if(i==="KeyH"){this.setHidden(!document.body.classList.contains("clean"));return}if(i==="KeyM"){this.mute();return}if(i==="KeyP"){e.capture();return}if(i==="KeyL"&&!t.repeat){let n=e.view.options.lamp=!e.view.options.lamp;Xt("lamp").checked=n,e.dirty=!0,this.notify(n?"Grazing light on":"Grazing light off",1180);return}if(i==="KeyC"){this.panel("chapters");return}if(i==="KeyB"&&!t.repeat){e.release();return}if(i==="KeyR"&&!t.repeat&&e.mode==="free"){e.resetBall();return}if(i==="KeyX"&&!t.repeat){e.interact();return}if(i==="KeyG"&&e.mode==="free"){e.walk.floor();return}if(i==="KeyT"&&!t.repeat&&e.mode==="free"){e.frameLab();return}if(i==="KeyV"&&!t.repeat){e.mode==="free"?e.resume():e.explore();return}if(i==="Space"||i==="Enter"){t.preventDefault(),t.repeat||e.toggle();return}if(i==="Home"){e.play(0);return}if(e.mode!=="free"&&i.startsWith("Arrow")){t.preventDefault(),i==="ArrowUp"||i==="ArrowDown"?(e.audio.setMute(!1),e.audio.volumeTo(ot(e.audio.volume+(i==="ArrowUp"?.05:-.05))),this.sync(!0)):e.seek($i(e.t+(i==="ArrowRight"?5:-5),600));return}/^Key[WASDQE]$/.test(i)&&e.mode!=="free"&&e.explore(),e.mode==="free"&&((i.startsWith("Arrow")||i==="AltLeft")&&t.preventDefault(),this.keys.add(i))}}}input(){let t=e=>+this.keys.has(e);return{forward:ot(t("KeyW")-t("KeyS")+this.stick[1],-1,1),side:ot(t("KeyD")-t("KeyA")+this.stick[0],-1,1),lift:t("KeyE")-t("KeyQ")+this.lift,pan:t("ArrowLeft")-t("ArrowRight"),tilt:t("ArrowUp")-t("ArrowDown"),fast:t("ShiftLeft")||t("ShiftRight"),slow:t("AltLeft")||t("AltRight")}}pointing(t){let e=t.canvas,i=a=>({x:a.clientX,y:a.clientY}),n=()=>{let[a,c]=Array.from(this.tracking.values());return Math.hypot(a.x-c.x,a.y-c.y)};Le(e,"pointerdown",a=>{!t.ready||t.mode==="cover"||a.button>0||(document.body.classList.contains("clean")&&this.setHidden(!1),e.setPointerCapture(a.pointerId),this.tracking.set(a.pointerId,i(a)),this.drag={x:a.clientX,y:a.clientY,turned:!1,t:wh(),drive:t.wing.grab(a)},this.tracking.size===2&&(this.pinch=n()))}),Le(e,"pointermove",a=>{let c=this.tracking.get(a.pointerId);if(!c||!this.drag)return;if(this.tracking.set(a.pointerId,i(a)),this.tracking.size===2){t.mode!=="free"&&t.explore(),this.drag.drive=null;let f=n();t.walk?.zoom((this.pinch-f)*.156),this.pinch=f,this.drag.turned=!0;return}let h=Math.hypot(a.clientX-this.drag.x,a.clientY-this.drag.y);if(!this.drag.turned&&h<4||(t.mode!=="free"&&t.explore(),!this.drag))return;if(this.drag.turned=!0,this.drag.drive){t.wing.stop(),this.drag.drive(a.clientX-this.drag.x,a.clientY-this.drag.y),this.wake();return}let u=a.pointerType==="touch"?2.38:1.27;t.walk?.look((a.clientX-c.x)*u,(a.clientY-c.y)*u)});let r=a=>{this.tracking.delete(a.pointerId)&&a.type==="pointerup"&&this.drag&&!this.drag.turned&&wh()-this.drag.t<340&&(t.mode==="free"?t.wing?.tapAt(a)?this.wake():t.byCase(4.2)?t.toggleCabinet():t.pose.room==="O"&&this.panelId!=="lab"?this.panel("lab"):this.wake():a.pointerType!=="touch"&&t.toggle()),this.tracking.size||(this.drag=null)};for(let a of["pointerup","pointercancel","lostpointercapture"])Le(e,a,r);Le(e,"wheel",a=>{t.mode==="free"&&(a.preventDefault(),t.walk.zoom(a.deltaY*.026))},{passive:!1});let o=Xt("pad"),l=a=>{let c=o.getBoundingClientRect(),h=a.clientX-(c.x+c.width/2),u=a.clientY-(c.y+c.height/2),f=c.width*.357,d=Math.max(f,Math.hypot(h,u));this.stick=[h/d,-u/d],o.firstElementChild.style.transform="translate("+h*f/d+"px,"+u*f/d+"px)"};Le(o,"pointerdown",a=>{o.setPointerCapture(a.pointerId),l(a)}),Le(o,"pointermove",a=>{o.hasPointerCapture(a.pointerId)&&l(a)}),Le(o,"lostpointercapture",()=>{this.stick=[0,0],o.firstElementChild.style.transform=""});for(let[a,c]of[["rise",1],["sink",-1]])Le(Xt(a),"pointerdown",h=>{this.lift=c,Xt(a).setPointerCapture(h.pointerId)}),Le(Xt(a),"lostpointercapture",()=>this.lift=0)}lab(t){let e=(r,o,l)=>{for(let a of Xt(r).children)Fa(a,()=>{l(a.dataset[o]),this.labSync()})};e("objects","solid",r=>{t.manual.solid=Number(r),t.manual.scale=1.51,t.manual.plan=0}),e("display","style",r=>{t.manual.mode=r,t.manual.section=+(r==="section")}),e("axis","axis",r=>t.manual.axis=+r),ti("labels",()=>{t.manual.labels=!t.manual.labels,this.labSync()}),ti("spin",()=>{t.manual.spin=!t.manual.spin,this.labSync()}),ti("resetLab",()=>t.labReset()),ti("frameLab",()=>t.frameLab()),Le(Xt("slice"),"pointerup",r=>r.target.blur()),Le(Xt("slice"),"input",r=>{Object.assign(t.manual,{slice:+r.target.value,section:1,mode:"section"}),this.labSync()});let i=Xt("rotate"),n=r=>{t.manual.spin=!1,t.manual.angle[t.manual.axis]+=r,this.labSync()};Le(i,"pointerdown",r=>{this.turn=r.clientX,i.setPointerCapture(r.pointerId)}),Le(i,"pointermove",r=>{i.hasPointerCapture(r.pointerId)&&(n((r.clientX-this.turn)*.013),this.turn=r.clientX)}),Le(i,"keydown",r=>{(r.key==="ArrowRight"||r.key==="ArrowLeft")&&(r.preventDefault(),n(r.key==="ArrowRight"?.047:-.047))})}labSync(){let t=this.a,e=t.manual;if(e){for(let[i,n,r]of[["objects","solid","solid"],["display","style","mode"],["axis","axis","axis"]])for(let o of Xt(i).children){let l=o.dataset[n]===String(e[r]);o.classList.toggle("on",l),o.setAttribute("aria-pressed",l)}Xt("slice").value=e.slice,Xt("sliceValue").textContent=e.slice.toFixed(2),Xt("spin").textContent=e.spin?"Pause":"Animate",Xt("labels").classList.toggle("on",e.labels),Xt("counts").hidden=!e.labels,Xt("rotate").setAttribute("aria-valuenow",Math.round($i(e.angle[e.axis],Lt)*180/j))}}sync(t=!1){let e=this.a;if(!e.ready)return;let i=wh();if(!t&&i<this.syncAt)return;this.syncAt=i+81,this.field?.sync();let n=e.t,r=ca(n);if(this.scrubbing||(Xt("scrub").value=n),Xt("rail").style.setProperty("--time",n/6+"%"),t||this.act!==r){Xt("current").textContent=ks[r][1],this.act=r;for(let o of Xt("list").children)o.classList.toggle("selected",+o.dataset.idx===r)}if(Xt("elapsed").textContent=Bs(n),Xt("scrub").setAttribute("aria-valuetext",Bs(n)+" · "+ks[r][1]),e.mode==="free"){let o=e.pose.room==="C",l=e.pose.room==="O",a=e.pose.room==="F",c=e.byStudy(),h=e.byCase(5.9),u=o&&e.pose.p.distanceTo(ye)<7;if(Xt("labToggle").hidden=!l,Xt("context").hidden=!!e.wing?.place||!(c||h||u||a),c||h||u||a){let f=c?e.walk.inspect?.dir>0?"Pull back":"Inspect":h?e.shutter>.5?"Close cabinet":"Open cabinet":u?"Make ripple":e.freeFold?"Hold fold":"Fold";Xt("context").querySelector("span").textContent=f,Xt("context").ariaLabel=f,Ua("context",c?"loupe":h?"door":u?"ball":"cube")}if(l&&this.panelId==="lab"&&e.manual?.labels){let f=e.instrument.info;Xt("counts").textContent=f.mode==="section"?f.section[0]+" vertices · "+f.section[1]+" edges · "+f.section[2]+" faces":f.vertices+" vertices · "+f.edges+" edges · perspective"}else!l&&this.panelId==="lab"&&this.panel()}if(t&&(Ua("mute",e.audio.muted||!e.audio.volume?"silent":"sound"),Xt("volume").value=Xt("prefVolume").value=e.audio.volume*100,Xt("quality").value=e.quality,Xt("res").textContent=e.view.size.w+" × "+e.view.size.h+" · "+(e.quality==="auto"?"Adaptive":"Fixed")+" · WebGL 2"),!Xt("stats").hidden){let o=e.state(),l=performance.memory?.usedJSHeapSize,a=e.frametimes.slice().sort((h,u)=>h-u),c=h=>a.length?(a[Math.floor(h*a.length)]*1e3).toFixed(1):"—";Xt("stats").textContent=[o.mode.toUpperCase()+"    "+o.time.toFixed(2)+" / 600    "+o.room+"   "+o.chart,o.w+"×"+o.h+" "+o.display+"    "+o.fps.toFixed(1)+" fps    "+(1e3/(o.fps||60)).toFixed(1)+" ms","p50 / p95 "+c(.5)+" / "+c(.95)+" ms     CPU "+(o.cpuMs||0).toFixed(1)+" ms",o.calls+" draws    "+Math.round(o.triangles*.001)+"k triangles    "+o.views+" portals / "+o.depth+" deep",o.geo+" meshes    "+o.tex+" textures    "+(l?Math.round(l/1048576)+" MiB JS":"JS heap n/a"),(o.mp||0).toFixed(2)+" MP views     ~"+o.framebufferMiB+" MiB targets","sound "+o.audio.decoded.length+" sources · "+o.audio.state+" · rms "+o.audio.rms.toFixed(4)].join(`
`)}!this.panelId&&!this.scrubbing&&i-this.last>(e.mode==="free"?4050:2700)&&(e.mode==="film"||e.mode==="free"&&!e.touch)&&document.body.classList.add("idle")}};var Ah=class{constructor(){this.hz=60,this.last=0,this.free=!1,this.quick=0,this.quiet=[]}tick(t,e,i){let n=t-this.last;if(this.last=t,!e||n<4||n>63){this.quiet.length=0,this.free=!1,this.quick=0;return}if(n<.91*1e3/this.hz?(this.quick++,this.quick>=5&&(this.hz=60,this.quiet.length=0,this.quick=0)):this.quick=0,!i){this.quiet.length=0;return}if(!this.free||(this.quiet.push(n),this.quiet.length<12))return;let r=this.quiet.sort((l,a)=>l-a),o=(r[5]+r[6])/2;if(r[1]>o*.96&&r[9]<o*1.04){let l=Math.round(1e3/o);l>=23&&(this.hz=Math.min(60,l))}this.quiet.length=0}limits(t=!1){let e=t?30:this.hz;return{low:t?21:e*(e<=32?.9:5/6),high:t?27.6:e*(e<=32?.97:58.4/60)}}};var Ba=class{constructor(t,e,i,n){this.r=t,this.p=R(...qs[e].p),this.p.y=n,this.axis=i;let r=t.scene.getObjectByName(qs[e].name),o=r.geometry;this.source=r;let[l,a]=r.userData.drive,c=(u,f)=>{let d=new hi;for(let[x,m]of Object.entries(o.attributes))d.setAttribute(x,m);d.setIndex(f);let p=new Se(d,r.material);return p.name=u,p.visible=!1,p.userData={cast:!0,stonework:!0},t.scene.add(p),p},h=Array.from(o.index.array);this.rotor=gr(c("Rotor "+e,h.splice(l,a-l))),this.frame=c("Stator "+e,h),t.shell=null}set(t,e){if(this.frame.visible=this.rotor.visible=t,this.source.visible=!t,t){let i=this.p;ke(this.rotor,We(i.x,i.y,i.z).multiply(new vt().makeRotationAxis(this.axis,e)).multiply(We(-i.x,-i.y,-i.z)))}}},cy=Vc.replace("p.y+=delta+.0027","p.y-=delta+.0027"),hy=ma.slice(0,ma.indexOf(" // Refract through")).replace("vec3(g.x,1.,g.y)","vec3(g.x,-1.,g.y)").replace("g+=rim*.21;","g+=rim*.21; g+=.19*ripples(p);")+`
 vec3 mirrorColor=uHasMirror>.5?mirrored:display(env*1.3);
 vec3 ray=refract(v,N,.7502);
 vec2 st=p+ray.xz*(.626/max(.15,abs(ray.y)));
 float glint=.5+.5*sin(7.039*st.x+3.*sin(3.46*st.y+uTime*.23)+1.41*sin(uTime*.37+st.y*1.83));
 float fire=.61*pow(glint,12.)+.28*pow(1.-glint,7.);
 vec3 cool=vec3(.023,.131,.149)+vec3(.055,.15,.16)*fire;
 vec3 under=display(cool*(.57+.84*map.b)+.33*reflected(vP,ray,.089));
 vec3 col=mix(under,mirrorColor,.308+.619*f);
 col+=vec3(.092,.136,.139)*min(1.,length(g)*11.);
 col+=vec3(.18,.192,.146)*max(abs(rim.x),abs(rim.y));
 gl_FragColor=vec4(col,1.);
}`,uy=pa+`
varying vec3 point;
void main(){
 if(outside(point))discard;
 vec3 N=normalize(abs(point.x)>3.376?vec3(sign(point.x),0.,0.):vec3(0.,0.,sign(point.z)));
 vec3 ray=normalize(point-cameraPosition);if(dot(ray,N)>0.)N=-N;
 vec2 uv=vec2(dot(point.xz,abs(N.zx)),point.y);
 vec3 M=texture2D(uStrata,uv*.125+vec2(.134,.017)*uTime*.09).rgb;
 float edge=.5+.5*sin(17.*uv.x+4.*sin(uv.x*4.23+uv.y*2.25+uTime*.235)+uv.y*3.);
 vec3 c=vec3(.025,.13,.142)*(.59+.764*M.r)+vec3(.129,.332,.328)*pow(edge,10.);
 vec3 n=normalize(N+.029*vec3(M.y,FLOAT,M.x));
 vec3 env=reflected(point,reflect(ray,n),.146);
 gl_FragColor=vec4(display(mix(c,env,.196+.47*pow(1.-sat(abs(dot(ray,n))),3.))),.69);
}`.replace("FLOAT","M.g"),fy="varying vec3 point;void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}";function Xp(s){let t=new de({vertexShader:fy,fragmentShader:uy,uniforms:s.u,side:we,transparent:!0,depthWrite:!1,forceSinglePass:!0}),e=new Xn(6.76,1,10.18),i=e.index.array;e.setIndex([...i.slice(0,12),...i.slice(24)]),e.clearGroups();let n=new Se(e,t);return n.name="Hanging water · edge",s.scene.add(n),n.userData.cast=!1,n}var Oa=s=>Math.abs(s.x)<3.352&&Math.abs(s.z)<5.04,Eh=class{constructor(t){this.host=t;let e=this.r=t.app.rooms.C,i={...e.u,uHasMirror:{value:0},uMirror:{value:e.u.uMirror.value},uMirrorVP:{value:new vt}},n=new de({uniforms:i,vertexShader:cy,fragmentShader:hy,side:we}),r=e.upper=new Se(e.lake.geometry,n);e.scene.add(r),r.userData.cast=!1,r.name="Back of the sea",this.line1=Xp(e),this.line2=Xp(e),this.drive=new Ba(e,1,Ft,1.438);let o=this.host.app.water;o.counter=new ho(e,15),o.counter.group.scale.y=-1,this.power(!1)}power(t){this.on=t,this.h=this.want=0,this.r.movingFloor=t?e=>Oa(e)?this.r.flat:void 0:null,this.paint()}set(t){Math.abs(this.want-t)>.009&&this.host.app.clock-(this.tock??-10)>.528&&(this.tock=this.host.app.clock,this.host.fx("pivot",R(3.99,1.438,4.34),.184,{rate:.744},"C")),this.want=ot(t)}paint(){let t=this.r,e=this.h;t.lake.position.y=t.flat=ri+.646*e,this.drive.set(this.on,-e*Lt*2.73),t.upper.position.y=Ct(14.495,3.092,wt(0,1,e)),t.upper.visible=t.inverted=e>.001,this.line2.visible=t.inverted,this.line2.position.y=t.upper.position.y+.217,this.line2.scale.y=.434,this.line1.visible=t.flat>.001,this.line1.position.y=t.flat*.5,this.line1.scale.y=Math.max(.001,t.flat),t.inverted||(this.host.app.water.counter.group.visible=!1)}tick(t){let e=this.host.app,i=e.walk;if(!this.on)return;let n=e.pose.p,r=e.pose.room==="C"&&Oa(n);if(this.h!==this.want){let o=this.r.flat;this.h=bi(this.h,this.want,.309,t),this.paint(),r&&i?.walking&&(n.y+=this.r.flat-o)}r&&this.r.inverted&&(n.y=ot(n.y,this.r.flat+.054,this.r.upper.position.y-.056))}strike(t,e=!1){let i=this.r,n=this.host.app,r=R(ot(t.x,-3.246,3.246),e&&i.inverted?i.upper.position.y:i.flat,ot(t.z,-4.966,4.966));if(n.water.strike(r,n.clock,2.764),this.host.fx("water",r,.676,{rate:e?.847:1.032,aloft:e},"C"),i.inverted){let o=r.clone();o.y=e?i.flat:i.upper.position.y,this.host.fx("water",o,.419,{rate:e?1.168:.714,aloft:!e},"C")}n.lastRipple=n.clock}pick(t){let e=this.r;if(!this.on||!t.direction.y)return;let i=t.direction.y>0;if(i&&!e.inverted)return;let n=((i?e.upper.position.y:e.flat)-t.origin.y)/t.direction.y;if(n<=0||n>32)return;let r=t.at(n,R());if(Oa(r))return{d:n,action:()=>this.strike(r,i)}}};var Ii=R(-3.52,1.31,1.36),Mr=.166,Cu=.217,Zp=.327,Jp=.009,dy=5*Mr,Ch=1.02,Eu=.383;function Ru(s,t,e){let i=Math.abs($i(s/Mr-e*t/Lt+.5,1)-.5);i=ot((.397-i)/.279);let n=.093,r=1/(1-n);return i=i<n?r*i*i/(2*n):i>1-n?1-r*(1-i)*(1-i)/(2*n):r*(i-n*.5),Ct(Cu,Zp,i)}function Yp(s,t,e,i){let n=Ru(s,t,e);return i?n+Jp+.019*wt(-.023,0,s):Ct(.184,n,wt(0,.093,s)*(1-wt(1.008,1.069,s)))}function jp(s,t=!1,e=1){let i=t?-Mr*6:0,n=t?0:1.076,r=t?.61:0,o=Lt-r,l=t?66:88,a=t?186:217,c=t?-1:1,h=(d,p,x=Yp(d,p,e,t))=>[Z(p)*x,d,ct(p)*x],u=(d,p)=>Yp(d,p,e,t),f=new Int32Array((a+1)*(l+1));for(let d=0;d<=a;d++){let p=Ct(i,n,d/a);for(let x=0;x<=l;x++){let m=Ct(r,o,x/l),g=u(p,m),y=(u(p,m+.001)-u(p,m-.001))/(.002*g),b=(u(p+18e-5,m)-u(p-18e-5,m))/36e-5,_=R(Z(m)-y*ct(m),-b,ct(m)+y*Z(m)).normalize().multiplyScalar(c),w=s.vert(h(p,m,g),_.toArray(),t?V:ce,.7+.3*ot((g-Cu)/(Zp-Cu))),A=d*(l+1)+x;if(f[A]=w,x&&d){let v=f[A-l-2],M=f[A-l-1],C=f[A-1];t?s.idx.push(v,C,w,w,M,v):s.idx.push(v,M,w,w,C,v)}if(t&&d&&(x===0||x===l)){let v=Ct(i,n,(d-1)/a);s.quad(h(v,m),h(p,m),h(p,m,.477),h(v,m,.477),Xi,[x?ct(m):-ct(m),0,x?-Z(m):Z(m)])}if(t&&x&&(d===0||d===a)){let v=Ct(r,o,(x-1)/l);s.quad(h(p,v),h(p,m),h(p,m,.477),h(p,v,.477),ce,[0,d?1:-1,0])}}}}function py(s,t){let e=mr([s,0,0],3.45),i=100,n=0;for(let r=0;r<48;r++){let o=r*Lt/48;for(let l=0;l<14;l++){let a=(2+l/14)*Mr,c=Ru(a,o,1),h=R(Z(o)*c,a-.599,ct(o)*c).applyMatrix4(e),u=Math.hypot(h.x,h.z),f=Ru(h.y+.599,Math.atan2(h.x,h.z),t)+Jp;i=Math.min(i,f-u),n=Math.max(n,Math.abs(c-u))}}return{spare:i,runout:n,fits:i>0&&n<.003&&Math.abs(Z(s))<1e-5}}function my(s){jp(s),s.drum(0,0,0,.185,1.094,D,.019,48),s.lathe(0,1.057,0,[[.17,0],[.243,.031],[.25,.044],[.25,.064],[.39,.064],[.412,.088],[.412,.127],[.406,.129],[.406,.147],[.412,.15],[.412,.188],[.391,.207],[.327,.207],[.321,.214],[.314,.217],[.302,.217],[.293,.213],[.276,.213],[.259,.222],[.001,.222]],ce,96);for(let t=0;t<96;t++)s.local(0,1.196,0,t*Lt/96,()=>{s.box(0,0,.411,.009,.083,.009,t%12?D:ft,.001)});for(let t=0;t<8;t++)s.local(0,1.195,0,t*Lt/8,()=>{s.box(0,0,.417,.064,.078,.016,V,.005),s.ball(0,0,.429,.022,.022,.012,t?Ma:On,12,7)});s.ring(0,1.281,0,.221,.004,ft),s.ring(0,1.282,0,.113,.008,V),s.drum(0,1.271,0,.107,.015,He,.003,48),s.box(-.039,1.287,0,.015,.008,.114,ft,.002),s.box(-.007,1.287,-.05,.061,.008,.014,ft,.002),s.ball(.049,1.286,.04,.019,.009,.019,On,16,8)}function gy(s,t){jp(s,!0,t);let e=.61;s.lathe(0,0,0,[[.477,-.996],[.477,-.882],[.444,-.85],[.444,-.255],[.478,-.206],[.478,-.196],[.47,-.192],[.47,-.184],[.478,-.181],[.478,-.024],[.47,0]],D,80,e,Lt-e);for(let i of[-.978,-.966,-.842,-.271,-.146,-.064,-.012])s.ring(0,i,0,i>-.24||i<-.86?.476:.444,.005,ft,60,6,e,Lt-e);for(let i=0;i<3;i++){let n=[];for(let r=0;r<=80;r++){let o=Ct(e,Lt-e,r/80);n.push([Z(o)*.444,-.719+i*Mr+t*(o-j)*Mr/Lt,ct(o)*.444])}s.line(n,.006,ft,5)}for(let i of[-1,1])s.box(.503*i,-.636,0,.14,.744,.262,mt,.018),s.drum(.51*i,-.297,0,.065,.068,ce,.01,24);s.drum(0,-1.185,0,.659,.187,mt,.024,64),s.ring(0,-1.038,0,.661,.009,ft),s.drum(0,-1.29,0,.711,.113,V,.017,48),s.drum(0,-1.312,0,.754,.055,ut,.008,48),s.orient([0,-1.101,.661],dt(Ft,-.24),()=>{s.box(0,0,0,.352,.176,.042,D,.01),s.box(0,0,.022,.334,.154,.014,He,.006);for(let n of[-1,1])s.ball(n*.139,0,.033,.009,.009,.006,Ma,9,5);let i=t<0?[[[-.038,.052],[-.038,-.052],[.043,-.052]]]:[[[-.036,-.052],[-.036,.052],[.021,.052],[.04,.036],[.04,.017],[.02,.002],[-.036,.002]],[[.006,.002],[.045,-.052]]];for(let n of i)s.line(n.map(([r,o])=>[r,o,.031]),.008,ft,6)})}function xy(s){for(let t of[-1,1]){s.local(t*Ch,0,0,0,()=>gy(s,t)),s.drum(t*1.87,-1.31,-.49,.213,3.61,mt,.02);for(let e of[-1.25,-1.08,-.05,1.94,2.18])s.drum(t*1.87,e,-.49,.23,.065,D,.009);s.box(t*1.87,1.038,-.269,.043,1.763,.021,ce,.003);for(let e=0;e<49;e++)s.box(t*1.87,.179+e*.034,-.255,e%6?.026:.041,.003,.005,Ze)}s.box(0,2.364,-.492,4.26,.214,.358,mt,.028);for(let t of[-.379,-.61])s.rod([-2.07,2.182,t],[2.07,2.182,t],.078,ce,24);s.orient([0,1.152,-.933],dt(Ft,rt),()=>{s.drum(0,-.026,0,.877,.039,He,.009,96);for(let t of[.625,.743,.786])s.ring(0,.014,0,t,.0027,V,80,5)}),s.orient([0,1.152,-.898],dt(Ft,rt),()=>{for(let t of[.878,1.052])s.ring(0,0,0,t,.018,ce,120,8);Ke(s,0,0,0,1.023,96,.106,D);for(let t=0;t<8;t++)s.local(0,0,0,t*Lt/8,()=>s.box(0,0,.962,.041,.024,.186,ft,.006));s.ring(0,0,0,.32,.017,V);for(let t=0;t<4;t++)s.local(0,0,0,j/4+t*rt,()=>s.box(0,0,.602,.025,.026,.55,D,.006))})}var Rh=class{constructor(t,e){this.host=t,this.c=e,e.make("Sine bar · matched taps",i=>i.local(...Ii.toArray(),0,()=>xy(i))),this.male=e.make("One turned screw",my,{motion:!0}),this.shaft=e.make("Telescopic drive",i=>i.drum(0,0,0,.053,1,ce,.006,32),{motion:!0}),this.collet=e.make("Three-jaw collet",i=>{i.drum(0,0,0,.079,.066,V,.009,32),i.ring(0,.017,0,.079,.006,ft,36);for(let n=0;n<3;n++)i.local(0,0,0,n*Lt/3,()=>i.box(0,.012,.073,.039,.066,.028,ce,.007))},{motion:!0}),this.rail=e.make("Travelling saddle",i=>{i.box(0,2.173,-.414,.456,.27,.616,D,.044),i.box(0,2.173,-.032,.264,.188,.304,mt,.023),i.drum(0,1.81,0,.069,.285,ce,.01),i.drum(0,1.899,0,.146,.14,V,.022);for(let n=0;n<5;n++)i.ring(0,1.93+n*.018,0,.149,.003,ft);i.drum(0,1.762,0,.1,.059,ce,.007)},{motion:!0}),this.reset()}reset(){this.x=0,this.angle=this.want=0,this.sink=-Eu,this.job=0,this.won=0,this.phase="ready",this.notify(),this.paint()}notify(){this.last=""}angleTo(t){this.want=ot(t,0,j),this.job=0,this.phase="return",this.last=""}try(t){if(!this.c.contains(Ii.x+t*Ch,.48))return this.host.say("Turn the lift further towards the machine room.");this.job=t,this.last="",this.phase="return",this.host.fx("pivot",Ii,.099)}flip(){this.angleTo(this.want>rt?0:j),this.host.fx("pivot",Ii,.12)}tick(t){if(this.phase==="ready"||this.phase==="seated")return;let e=this.sink;if(this.phase==="return")this.sink=bi(e,-Eu,e>0?.662:1.23,t),this.sink===-Eu&&(this.phase="align");else if(this.phase==="align"){if(this.angle=bi(this.angle,this.want,2.19,t),this.x=bi(this.x,this.job*Ch,1.68,t),this.angle===this.want&&this.x===this.job*Ch)if(this.job){let i=py(this.angle,this.job);this.clearance=i.spare,this.phase=i.fits?"turn":"jam"}else this.phase="ready"}else if(this.phase==="turn"||this.phase==="jam"){let i=this.phase==="turn"?dy:Math.abs(Z(this.angle))>1e-5?-.057:.041;this.sink=bi(e,i,e<-.011?.955:.453,t),e<=0&&this.sink>0&&this.host.fx("roll",Ii,.073,{rate:1.23,duration:1.74}),this.sink===i&&(this.host.fx("strike",Ii,.139,{rate:this.phase==="jam"?.71:1.18}),this.phase==="jam"?(this.last=i<0?"The axis is still oblique. Try 0° or 180°.":"The crests collide. Try the other socket.",this.phase="bounce",this.delay=.33):(this.won|=this.job>0?1:2,this.last=this.won===3?"Both sockets. One screw.":(this.job>0?"Right":"Left")+" thread seated · five full turns",this.phase="seated"))}else this.phase==="bounce"&&(this.delay-=t)<=0&&(this.job=0,this.phase="return");this.paint()}paint(){let t=We(Ii.x+this.x,Ii.y,Ii.z);ke(this.rail,t);let e=1.304-this.sink;ke(this.collet,t.clone().multiply(We(0,e,0))),ke(this.shaft,t.clone().multiply(We(0,e,0)).multiply(new vt().makeScale(1,1.849-e,1))),this.male.userData.part=Math.abs(ct(this.angle))>1e-6;let i=-(ct(this.angle)<0?-1:1)*Lt*Math.max(0,this.sink)/Mr;ke(this.male,t.multiply(Nn(0,.599-this.sink,0,i)).multiply(mr([this.angle,0,0],3.45)).multiply(We(0,-.599,0))),this.host.dirty()}get state(){return{angle:this.angle,want:this.want,sink:this.sink,x:this.x,phase:this.phase,won:this.won,clearance:this.clearance,last:this.last}}};var vy=[[[.31,0],[.12,.06],[.02,.24],[.02,.76],[.12,.94],[.31,1],[.5,.94],[.6,.76],[.6,.24],[.5,.06],[.31,0]],[[.106,.75],[.36,1],[.36,0],null,[.12,0],[.59,0]],[[.022,.797],[.119,.946],[.34,1],[.518,.935],[.596,.782],[.567,.63],[.02,.019],[.603,.019],[.603,.15]],[[.02,.842],[.132,.973],[.383,1],[.574,.914],[.598,.765],[.481,.577],[.235,.526],[.491,.479],[.609,.296],[.591,.146],[.44,.021],[.166,.018],[.018,.137]],[[.48,0],[.48,1],[.004,.27],[.65,.27]],[[.57,1],[.082,1],[.028,.512],[.158,.582],[.397,.59],[.555,.491],[.61,.302],[.574,.14],[.417,.018],[.164,.006],[.018,.116]],[[.552,.919],[.421,.992],[.206,.966],[.043,.754],[.016,.27],[.088,.089],[.232,.009],[.461,.025],[.6,.196],[.609,.38],[.483,.534],[.272,.562],[.035,.445]],[[.018,.847],[.018,.985],[.599,.985],[.236,.013]],[[.316,.532],[.063,.668],[.024,.845],[.176,.988],[.403,.988],[.592,.868],[.562,.678],[.308,.534],[.055,.373],[.021,.194],[.133,.036],[.365,.009],[.561,.084],[.623,.299],[.476,.433],[.313,.532]],[[.06,.056],[.217,.011],[.417,.039],[.581,.241],[.598,.752],[.523,.924],[.376,.996],[.151,.979],[.018,.837],[.008,.616],[.139,.472],[.347,.444],[.582,.553]]];function Kp(s,t,e,i,n,r,o){let l=-1;for(let a of String(t).padStart(4,"0")){l++;let c=e+(l-1.5)*r*.976-r*.308,h;for(let u of vy[+a]){if(!u){h=void 0;continue}let f=[c+u[0]*r,i+u[1]*r,n];h&&s.rod(h,f,r*.029,o,6),h=f}}}function yy(s,t,e,i){let n=4+t%7,r=2+Math.floor(t/97)%4,o=t%109*Lt/109,l=[];for(let a=0;a<=256;a++){let c=a*Lt/256,h=.993+.118*Z(c*n+o)+.057*ct(c*r+o);l.push([Z(c)*h,1.704+ct(c)*h,e])}s.line(l,.0064,i,5);for(let a=0;a<n;a++){let c=o+a*Lt/n;s.ball(1.181*Z(c),1.704+1.181*ct(c),e,.016,.016,.006,i,9,5)}}function $p(s){let t=new cn(s);t.local(0,0,0,j,()=>{yy(t,s,.273,ft),Kp(t,s,0,.315,.275,.137,ft);for(let i of[-1,1])for(let n of[.17,3.233])t.line([[i*.932,n,.276],[i*1.123,n,.276],[i*1.123,n+(n<1?.213:-.213),.276]],.011,D,6)}),Kp(t,s,0,.092,.029,.118,V);let e=Ye(s*49+71);for(let i of[-1,1]){for(let n=0;n<13;n++){let r=2.986-n*.037,o=e()>.43?.17:.083;t.box(i*(1.061-o*.5),r,.024,o,.008,.008,V)}for(let n=0;n<3;n++){let r=2.812-n*.072;t.box(i*(.26+.114*e()),r,.028,.303,.014,.013,He)}}return t.geometry()}var Qp=[Sa,Hs,up,Qe],Mo=1.376,zn=R(2.72,0,2.18),tm=R(2.72,0,-13.64),_y=new Sn(R(-.489,0,-.57),R(.489,1,.55));function by(s,t,e,i,n){s.local(t,e,i,n,()=>{s.box(0,1.819,-.298,3.43,3.651,.106,Qe),s.box(0,.109,-.02,3.48,.22,.708,Qe,.023),s.box(0,.214,.264,3.49,.032,.125,D,.006);for(let r=0;r<9;r++){let o=.264+r*.403;s.box(0,o,-.042,3.46,.042,.587,Qe),s.box(0,o+.006,.249,3.46,.028,.036,D)}for(let r of[-1,1])s.box(r*1.704,1.89,0,.115,3.41,.574,Qe,.008),s.box(r*1.704,1.89,.292,.041,3.41,.044,D);s.box(0,3.606,-.03,3.51,.18,.766,Qe,.018),s.box(0,3.549,.352,3.52,.012,.042,ft),s.box(0,3.623,.352,.57,.102,.035,D,.01);for(let r=-1;r<=1;r++)s.box(r*.097,3.623,.37,.023,.053,.009,He)})}function My(s,t){let e=new cn(s),i=[[-.489,-.57],[-.489,.379],[-.416,.493],[0,.535],[.416,.493],[.489,.379],[.489,-.57]];for(let n=1;n<i.length;n++){let[r,o]=i[n-1],[l,a]=i[n];e.quad([r,0,o],[l,0,a],[l,1,a],[r,1,o],s),e.tri([r,1,o],[l,1,a],[0,1,-.57],ro),e.tri([l,0,a],[r,0,o],[0,0,-.57],s)}for(let n=0;n<2;n++)e.quad([-.48,n,-.569],[.48,n,-.569],[.48,n,-.522],[-.48,n,-.522],s);for(let n of t?[.071,.139,.591,.827,.926]:[.097,.592,.812,.906]){let r=n>.9?.031:.013;e.quad([-.434,n,.543],[.434,n,.543],[.434,n+r,.543],[-.434,n+r,.543],n===.139?V:D)}e.quad([-.376,.621,.543],[.376,.621,.543],[.376,.787,.543],[-.376,.787,.543],t?He:Qe);for(let n=0;n<3;n++){let r=[.183,.276,.14][n],o=.658+n*.041;e.quad([-r,o,.551],[r,o,.551],[r,o+.012,.551],[-r,o+.012,.551],ft)}return e.quad([-.17,.367,.541],[0,.296,.541],[.17,.367,.541],[0,.438,.541],Xi),e.geometry()}function Sy(s){let t=s.c,e=Ye(71709),i=s.volumes=[],n=Array.from({length:8},()=>[]),r=s.stacks=[];t.make("The east and west catalogues",o=>{for(let l of[-1,1]){let a=-l*rt,c=l*9.05;for(let h=0;h<3;h++){let u=h*3.754;for(let f=0;f<7;f++){let d=-10.515+f*3.505;by(o,c,u,d,a);for(let p=0;p<8;p++){let x=-1.643,m=.236+.079*e(),g=Math.floor(e()*4);for(;x<1.538;){let y=.083+.114*e();if(x+y>1.636)break;let b=e(),_=b<.56?g:Math.floor(e()*4),w=_+(e()<.55?0:4),A=ot(m+e()*.073,.191,.351),v=.271+e()*.104,M=R(x+y*.5,.286+.403*p,.017+.052*e()).applyMatrix4(Nn(c,u,d,a)),E={matrix:Nn(...M.toArray(),a+(e()-.5)*.067).scale(R(y,A,v)),center:M,side:l,a,id:i.length+1,dye:Qp[_],j:n[w].length,bay:f,tier:h,row:p};n[w].push(E),i.push(E),x+=y+.004+e()*.014}}if(h){o.box(l*8.21,u-.079,d,1.977,.17,3.51,Qe,.009),o.rod([l*7.32,u+.907,d-1.76],[l*7.32,u+.907,d+1.76],.039,D,10),o.box(l*7.324,u+.238,d,.044,.067,3.52,Qe);for(let p=0;p<8;p++){let x=d-1.75+p*.438;o.box(l*7.32,u+.45,x,.036,.923,.036,D),o.box(l*7.32,u+.581,x,.072,.127,.072,Qe)}}}o.box(l*9.05,u+3.713,0,1.214,.116,24.786,V,.018)}for(let h=0;h<2;h++){let u=(h?-6.3:6.3)+l*1.71;for(let f=0;f<2;f++)o.rod([l*7.077,.01,u+f*.678],[l*8.584,3.82,u+f*.678],.051,Qe);for(let f=0;f<11;f++){let d=.181+f*.327,p=l*(7.077+.395*d);o.rod([p,d,u],[p,d,u+.678],.022,D,8)}}}}),n.forEach((o,l)=>{let a=new hs(My(Qp[l%4],l>=4),t.mat,o.length);a.name="The catalogue · case "+(l+1),a.userData.cast=!0,a.userData.volumes=o,o.forEach((c,h)=>{c.stack=a,a.setMatrixAt(h,c.matrix)}),a.computeBoundingSphere(),r.push(a),t.r.scene.add(a),t.add(a,[-9.6,9.6])})}function em(s,t,e=!1){let i=t;s.box(0,1.706,-.193,2.733,3.47,.146,i,.049);for(let n of[-1,1]){s.box(n*1.318,1.703,-.145,.079,3.396,.116,i,.015);for(let r of[.074,3.314])s.box(n*1.269,r,-.136,.17,.153,.086,D,.019)}for(let n of[-1,1]){s.box(n*1.175,1.655,-.062,.213,3.317,.136,ro,.016),s.box(n*1.084,1.646,.012,.036,3.258,.029,ft,.007),s.box(n*1.122,1.653,.004,.013,3.201,.011,i);for(let r=0;r<17;r++)s.box(n*1.206,.18+r*.181,.008,r%4?.053:.115,.007,.009,D)}if(s.box(0,3.254,-.061,2.411,.174,.136,ro,.012),s.box(0,3.183,.012,2.204,.041,.035,D,.006),s.box(0,0,-.021,2.704,.018,.122,ft,.006),!e){s.box(0,1.655,-.046,2.399,3.258,.126,ro,.023),s.orient([0,1.724,.042],dt(Ft,rt),()=>{for(let n of[.361,.446,.764,.801,.996])s.ring(0,0,0,n,.009,n<.5?V:D,72,5);Ke(s,0,0,0,.93,72,.078,V);for(let n=0;n<8;n++)s.local(0,0,0,n*Lt/8,()=>{s.line([[0,0,.297],[.111,0,.443],[0,0,.792],[-.111,0,.443],[0,0,.297]],.009,ft,5),s.box(0,0,.825,.066,.026,.066,i,.009)});s.drum(0,-.008,0,.275,.039,i,.009),s.drum(0,.017,0,.171,.021,D,.005),s.ball(0,.04,0,.113,.045,.113,On,24,10)});for(let n=0;n<3;n++)s.box(0,.528-.083*n,.027,[.956,1.312,.624][n],.017,.013,V,.002)}s.orient([0,1.707,-.269],dt(Ft,-rt),()=>{for(let n=0;n<3;n++){let r=1.204-.035*n,o=1.577-.035*n;s.line([[-r,0,-o],[r,0,-o],[r,0,o],[-r,0,o],[-r,0,-o]],.006,ft,4)}Ri(s,0,0,0,.881,Xi),s.ring(0,0,0,.693,.006,ft,64);for(let n=0;n<4;n++)s.local(0,0,0,n*rt,()=>{s.line([[0,0,.31],[.204,0,.578],[0,0,.966],[-.204,0,.578],[0,0,.31]],.021,ft,6)})})}function wy(s){s.drum(-Mo,-.02,0,.137,3.444,V,.044,32);for(let t=0;t<10;t++){let e=.103+t*.352;s.drum(-Mo,e,0,.152,.104,ce,.02,24),s.ring(-Mo,e+.051,0,.152,.006,ft,26,5)}s.drum(-Mo,3.397,0,.106,.038,D)}function Ty(s){s.drum(0,.005,0,.623,.113,ut,.016),s.drum(0,.097,0,.546,.067,D,.009),s.drum(0,.142,0,.31,.717,mt,.029);for(let t=0;t<16;t++)s.local(0,0,0,t*Lt/16,()=>s.rod([0,.161,.313],[0,.861,.313],.008,D,6));s.lathe(0,0,0,[[.298,.763],[.336,.81],[.341,.826],[.427,.854],[.486,.918],[.487,.948]],D,40),s.box(0,.97,0,2.151,.102,.71,Qe,.022),s.box(0,.974,0,2.16,.016,.716,ft,.004)}function Ay(s){for(let t=0;t<14;t++)s.box((t-6.5)*.096,3.261,.016,.041,.067,.016,ro)}function Ey(s,t){let e=s.geometry.getAttribute("aStyle"),i=s.userData.hue||Sa;for(let n=0;n<e.count;n++)e.getX(n)===i&&e.setX(n,t.dye);e.needsUpdate=!0,s.userData.hue=t.dye}function Cy(s,t){let e=s.geometry,i=e.getAttribute("aStyle"),n=e.getAttribute("position");for(let r=0;r<i.count;r++){let o=Math.round(6.5+n.getX(r)/.096);i.setX(r,t>>o&1?He:D)}i.needsUpdate=!0}var Ry=We(0,-3e3,0);function im(s,t){s.stack.setMatrixAt(s.j,t?Ry:s.matrix),s.stack.instanceMatrix.needsUpdate=!0}var Ph=class{constructor(t,e){this.host=t,this.c=e,Sy(this),this.desk=e.make("A retracting desk",Ty,{motion:!0}),this.page=e.make("Recto",i=>{em(i,Sa,!0),wy(i)},{motion:!0}),this.flap=e.make("Verso",i=>em(i,Sa),{motion:!0}),this.glyphs=e.make("The register",Ay,{motion:!0,contact:!1}),this.great=[this.page,this.flap,this.glyphs].map(i=>{let n=new Se(i.geometry,i.material);return n.matrixAutoUpdate=!1,n.frustumCulled=!1,n.name=i.name+" · triple folio",n.userData={...i.userData},e.r.scene.add(n),e.add(n),n}),this.marks=[];for(let i=0;i<2;i++){let n=new Se(new hi,e.mat);n.name="Ex libris "+i,n.userData.cast=!1,n.frustumCulled=!1,n.matrixAutoUpdate=!1,this.marks.push(n),e.add(n),e.r.scene.add(n)}this.p=t.ports,this.reset()}reset(){this.fly=1,this.width=this.wantWidth=0,this.open=this.wantOpen=0,this.depth=0,this.choose(this.volumes.find(t=>t.side===1&&t.bay===4&&t.tier===0&&t.row===3),!0)}pick(t){let e=1/0,i=null,n=new vt,r=new cs,o=R();for(let h of[-1,1]){let u=t.direction.x*h;if(u<=.006)continue;let f=(8.85*h-t.origin.x)/t.direction.x;if(f<-.26||f>43)continue;let d=t.at(f,R()),p=.252/u;for(let x of this.volumes){if(x.side!==h||x===this.book||Math.abs(d.z-x.center.z)>.146+p||Math.abs(d.y-x.center.y)>.382+p||(r.copy(t).applyMatrix4(n.copy(x.matrix).invert()),!r.intersectBox(_y,o))||(o.applyMatrix4(x.matrix),!this.c.contains(o.x)))continue;let m=t.origin.distanceTo(o);m<e&&(i=x,e=m)}}if(!i)return;let l=new Jo(t.origin,t.direction,.008,e-.003),a=this.c.r.scene.children.filter(h=>h.visible&&h.userData.stonework);if(!l.intersectObjects(a,!1).find(({point:h,object:u})=>{let f=u.userData.interval;return!f||h.x>=f.x&&h.x<f.y}))return{d:e,action:()=>{this.choose(i);let h=this.host.app;this.book===i&&!h.gentle&&h.pose.p.distanceTo(zn)>1.78&&this.host.look(zn.clone().add(R(0,1.604,0)))}}}choose(t,e=!1){if(!t||!e&&!this.safe())return;this.book&&im(this.book,!1),this.book=t,im(t,!0);for(let n of[this.page,this.flap])Ey(n,t);Cy(this.glyphs,t.id);let i=$p(t.id);for(let n of this.marks)n.geometry!==i&&n.geometry.dispose(),n.geometry=i;e||(this.wantOpen=1,this.open=0,this.fly=0,this.width=this.wantWidth=0,this.host.fx("leaf",t.center,.13,{rate:1.37})),this.paint()}next(){let t=this.volumes.length;for(let e=0;e<t;e++){let i=this.volumes[(this.book.id+761+e)%t];if(this.c.contains(i.center.x)){this.choose(i);break}}}safe(){return this.host.atGate([this.p.folio,this.p.frontispiece],1.16)?(this.host.say("Step clear of the binding first."),!1):this.present()?!0:(this.host.say("Centre the library on the lift dial."),!1)}present(){return this.c.contains(zn.x,1.303)&&this.c.contains(tm.x,3.27)}toggle(){this.safe()&&(this.wantWidth?this.wantWidth=0:this.wantOpen=+!this.wantOpen,this.host.fx("leaf",zn,.16))}unfold(){this.safe()&&(this.wantOpen=1,this.wantWidth=1,this.host.fx("masonry",zn,.094,{rate:1.306,duration:1.3}))}tick(t){let e=!0;this.fly<1?this.fly=bi(this.fly,1,.645,t):this.wantWidth<this.width?this.width=bi(this.width,0,.968,t):this.wantOpen!==this.open?this.open=bi(this.open,this.wantOpen,.839,t):this.wantWidth>this.width?this.width=bi(this.width,1,.836,t):e=!1,e?this.paint():this.apertures()}apertures(){let t=this.present()&&this.open>.019&&this.fly===1,{folio:e,frontispiece:i}=this.p;e.enabled=i.enabled=t,e.passable=i.passable=t&&this.width===1&&this.open===1}paint(){let t=wt(0,1,this.width),e=Ct(.328,1,t),i=1.041*(1-t),n=zn.x,r=this.p.folio,o=this.p.frontispiece,l=R(n,i,zn.z),a=wt(0,1,this.fly),c=We(n,i,l.z).multiply(wa(e));if(a<1){let p=this.book,x=1-a,g=p.center.clone().lerp(l,a);g.y+=Z(j*a)*1.84,g.x-=p.side*.55*Z(j*Math.sqrt(a)),c=Nn(...g.toArray(),p.a*x-rt*x).multiply(new vt().makeRotationZ(x*.21)).multiply(wa(Ct(.086,e,a)))}let h=We(...tm.toArray()).multiply(wa(3)),u=j*(1-wt(0,1,this.open)),f=We(-Mo,0,.053).multiply(Nn(0,0,0,u)).multiply(We(-Mo,0,0));ke(this.page,c),ke(this.glyphs,c),ke(this.flap,c.clone().multiply(f)),ke(this.marks[0],c.clone().multiply(f)),ke(this.marks[1],h.clone().multiply(f)),ke(this.great[0],h),ke(this.great[1],h.clone().multiply(f)),ke(this.great[2],h);let d=1.072*wt(0,.88,this.width);ke(this.desk,We(n-.376,-d,l.z-.061)),this.desk.userData.part=this.width<.88,Ta(r,l.clone().add(R(0,.01*e,0)),2.14*e,3.16*e),Gs(r,o),this.apertures(),this.host.dirty()}get state(){return{id:this.book.id,total:this.volumes.length,open:this.open,width:this.width,fly:this.fly,depth:this.depth,ratio:this.p.folio.ratio,passable:this.p.folio.passable}}};var ji=qc,Ji=Xc;function sm(s){for(let t of[-1,1]){let e=ji*.5+.097;s.box(e*t,Ji*.5,0,.193,Ji,.322,mt,.016),s.box((e-.084)*t,Ji*.5,.002,.022,Ji,.362,D,.005),s.box((e+.058)*t,Ji*.5,.003,.033,Ji-.38,.338,V,.004);for(let i of[.113,Ji-.117])s.box(e*t,i,0,.218,.22,.38,V,.011);for(let i=0;i<41;i++){let n=.285+i*.068;for(let r of[-1,1])s.box(e*t,n,r*.163,i%5?.031:.092,.005,.009,ft)}}s.box(0,Ji+.117,0,ji+.447,.237,.343,mt,.021),s.box(0,Ji+.026,0,ji+.13,.029,.381,ft,.005),s.box(0,Ji+.269,0,ji+.501,.071,.421,V,.007);for(let t of[-1,1])s.orient([0,Ji+.193,.181*t],dt(Ft,t*rt),()=>{s.drum(0,0,0,.217,.042,ce,.006,48),s.drum(0,.039,0,.189,.016,He,.006,48);for(let e of[.153,.119,.063])s.ring(0,.058,0,e,.005,ft,36,5);for(let e=0;e<3;e++)s.local(0,.062,0,Lt*e/3,()=>s.ball(0,0,.116,.019,.009,.019,D,12,6))});s.box(0,.005,0,ji+.008,.014,.406,V,.003),s.box(0,.014,.187,ji,.008,.017,ft),s.box(0,.014,-.187,ji,.008,.017,ft)}function nm(s){s.box(0,Ji*.5,0,ji,Ji,.167,lt,.011);for(let t of[-1,1])s.local(0,1.633,0,t<0?j:0,()=>{for(let e of[-.839,-.767,.767,.839])s.box(e,0,.087,.008,3.136,.009,V,.002);for(let e of[-1.487,1.487])s.box(0,e,.087,1.556,.021,.012,D,.002);s.orient([0,0,.094],dt(Ft,rt),()=>{s.drum(0,-.01,0,.582,.033,mt,.006,64),Ri(s,0,.031,0,.531,ft);for(let e of[.59,.633,.646])s.ring(0,0,0,e,.004,D,64,5);for(let e of[-1,1])s.box(0,0,e*1.07,.029,.016,.846,ft,.002)})})}function Py(s){gi(s,-10.706,10.706,-16.064,16.064,0,1.547,1.502,(t,e)=>t===2||t===11||e===1||e===19?mt:lt);for(let t of[-6.01,-5.943,-.112,.112,5.943,6.01])s.box(t,.003,0,.018,.008,31.6,D);for(let t of[-1,1]){for(let e=0;e<9;e++){let i=(e-4)*3.548;s.box(10.809*t,6.382,i,.374,12.754,3.537,lt,.009),s.box(10.494*t,.361,i,.389,.722,3.55,mt,.015),s.box(10.603*t,12.31,i,.743,.434,3.589,ht,.023),s.local(10.616*t,12.512,i,-rt*t,()=>{for(let n of[-1,1])s.box(n*1.674,1.907,0,.202,4.002,.568,lt,.012);Mi(s,0,2.221,0,1.465,.261,.197,ht,11),s.box(0,1.87,0,.054,3.766,.082,D),s.box(0,2.211,0,3.091,.054,.082,D)})}for(let e=0;e<5;e++){let i=(e-2)*6.089;Ue(s,6.681*t,0,i,.453,9.561,ht,28,0),e<4&&s.local(6.681*t,9.543,i+3.0445,rt,()=>Mi(s,0,0,0,2.68,.726,.436,ht,15))}s.box(t*6.681,12.61,0,1.061,.324,31.908,mt,.022),s.box(t*6.681,12.431,0,1.102,.047,31.943,D,.009),s.box(t*8.912,12.939,0,4.605,.432,32.171,ht,.018);for(let e=0;e<7;e++){let i=(e-3)*4.437;s.box(t*3.069,15.985,i,5.966,.182,.23,V,.019),s.box(t*3.069,16.092,i,5.966,.024,.269,ft,.008)}for(let e=0;e<3;e++)s.box(t*(2.08+1.774*e),16.026,0,.082,.148,32.073,D,.019)}for(let t=0;t<5;t++){let e=(t-2)*6.087;s.arch(0,9.529,e,6.071,6.656,.742,0,j,lt,48);for(let i of[-1,1])s.arch(0,9.529,e+i*.395,6.151,6.233,.073,0,j,D,48);s.box(0,15.774,e,1.134,.715,.952,ht,.023)}for(let t of[-1,1])s.local(0,0,t*16.163,t===1?j:0,()=>{if(t<0)s.box(0,4.923,0,21.822,9.849,.533,lt);else{for(let e of[-1,1])s.box(6.023*e,4.956,0,9.841,9.91,.536,lt);s.box(0,6.647,0,2.347,6.363,.54,ht)}for(let e of[-9,-6,-3,3,6,9])s.box(e,4.948,.316,.314,9.93,.311,ht,.015),s.box(e,4.948,.479,.049,9.931,.024,D,.006);s.box(0,9.856,.23,21.588,.263,1.013,mt,.021),s.box(0,9.713,.573,21.588,.049,.365,ft,.013),s.orient([0,12.546,0],dt(Ft,rt),()=>{for(let e of[1.272,1.426,2.253,2.564])s.ring(0,0,0,e,.052,ce,96,8);for(let e=0;e<24;e++)s.local(0,0,0,e*Lt/24,()=>s.box(0,0,1.329,.037,.107,2.672,V,.007));s.ring(0,.012,0,.499,.067,mt,56,8)});for(let e=0;e<8;e++)s.box((e-3.5)*2.712,13.115,0,.218,6.391,.428,lt,.024)});s.local(...oo.toArray(),j,()=>sm(s))}function Iy(s){for(let t of[-1,1])for(let e=0;e<3;e++){let i=t*8.708,n=(e-1)*7.643;s.drum(i,0,n,1.305,.431,mt,.053,32),s.drum(i,.384,n,1.026,.19,ce,.022),s.drum(i,.513,n,.676,9.422,ut,.02,32);for(let r=0;r<2;r++){let o=[];for(let l=0;l<=192;l++){let a=t*Lt*l/24+r*j;o.push([i+.858*Z(a),.776+l*.043,n+.858*ct(a)])}s.line(o,.173,r?V:D,8)}s.drum(i,9.219,n,1.113,.576,V,.039,36);for(let r=0;r<=4;r++)s.ring(i,9.301+r*.096,n,1.12,.019,ft,32)}for(let t=0;t<3;t++){let e=(t-1)*5.77,i=t===1?5.461:3.622,n=-11.743,r=t===1?3.82:2.27;s.orient([e,i,n],dt(Ft,rt),()=>{s.ring(0,0,0,r,.163,V,96,8),s.ring(0,.012,0,r-.236,.048,ft,96,8),s.ring(0,0,0,r*.46,.094,D,64,8);for(let o=0;o<48;o++)s.local(0,0,0,o*Lt/48,()=>{s.box(0,0,r+.205,.128,.349,.216,ce,.009),o%6===0&&s.box(0,0,r*.475,.181,.228,r*.935,mt,.017)});s.drum(0,-3.94,0,.496,4.431,V,.053,44),s.drum(0,.183,0,.682,.178,D,.019)})}s.local(Ii.x,.014,Ii.z,0,()=>{for(let t of[2.276,2.349,2.531])s.ring(0,0,0,t,.012,V,112,5);Ke(s,0,0,0,2.53,96,.052,ft)})}var ka=class{constructor(t){this.host=t,this.g=t.ports;let{C:e,E:i}=t.app.rooms;this.r=i,this.parts=[new _s(i,0),new _s(i,1),new _s(i,2),new _s(i,3)],this.jamb=se(e,"Meridian · west case",n=>n.local(...Ws.toArray(),0,()=>sm(n))),this.slab=gr(se(e,"Meridian · travelling shutter",nm)),this.cuts=[],this.pointer=new Ba(e,0,Gt,1.118),this.inside=this.parts[0].make("Meridian · inner shutter",nm,{motion:!0});for(let[n,r]of[[this.slab,Ws],[this.inside,oo]]){let o=n.geometry.getAttribute("position");o.setUsage(ms),n.geometry.computeBoundingBox(),n.geometry.computeBoundingSphere(),n.geometry.userData.opening=o.array.slice(),this.cuts.push({mesh:n,a:o,original:o.array.slice(),p:r}),ke(n,We(...r.toArray())),n.userData.interval=new oe(r.x-ji*.5,r.x+ji*.5)}this.seam=this.parts[0].make("The plane of section",n=>{for(let r of[-.057,.057])n.box(r,.007,0,.014,.016,30.951,ft,.003),n.box(r,15.482,0,.024,.028,30.951,ce,.007);for(let r=-30;r<=30;r++)n.box(0,.01,r*.5,r%4?.064:.164,.008,.021,V)},{motion:!0,contact:!1}),this.loaded=new Set,e.shell=null,this.on=!1,this.h=this.want=0}expand(t){if(this.loaded.has(t))return;let e=this.parts[t];t||(this.r.dormant=!1,this.r.sectionDepth=!0,e.make("Vault of the meridian",Py)),t===1&&(e.make("Master threads and division plates",Iy),this.tap=new Rh(this.host,e)),t===2&&(this.books=new Ph(this.host,e)),t===3&&(this.organ=new yh(this.host,e)),this.r.shell=null,this.loaded.add(t),this.parts[t].window(this.h),this.parts[t].sync(),t===2&&this.books.apertures(),t===3&&this.organ.aperture(),this.parts[t].active&&this.host.dirty()}set(t,e=!1){let i=this.host.app.pose?.room==="E"?.57:0;if(!e&&(this.host.app.pose?.room==="G"||this.host.atGate([this.g.meridian,this.g.dialReturn,this.g.folio,this.g.frontispiece,this.g.chord],.753))){this.host.say("Step clear of the threshold to turn the dial.");return}if(this.want=ot(t,e?0:i,3),e)this.h=this.want,this.paint();else if(this.host.app.clock-(this.grind??-10)>.842){let n=this.host.app;this.grind=n.clock;let r=n.pose.room==="C";this.host.fx("masonry",r?Ws:oo,.115,{rate:.812,duration:1.9},r?"C":"E")}}power(t){if(this.on=t,this.jamb.visible=this.slab.visible=t,this.pointer.set(t,-this.h*rt),t)this.paint();else{this.h=this.want=0;for(let e of[this.g.meridian,this.g.dialReturn,this.g.folio,this.g.frontispiece,this.g.chord,this.g.echo])e.enabled=!1}this.host.app.rooms.C.redrawSun=!0}tick(t){if(this.on){if(this.h!==this.want){this.host.app.pose.room==="E"&&(this.want=Math.max(.57,this.want));let e=.746-.637*(1-wt(.056,.191,Math.abs(this.h-.5)));this.h=bi(this.h,this.want,e,t),this.paint()}this.parts[1].active&&this.tap?.tick(t),this.parts[2].active&&this.books?.tick(t),this.parts[3].active&&this.organ?.tick(t),this.host.changed&&this.sync()}}paint(){let t=this.h,e=ot((.5-t)/so,-ji*.5,ji*.5),i=ji*.5-e,n=ji-i,{meridian:r,dialReturn:o}=this.g,l=i>.029&&this.on;if(r.enabled=o.enabled=l,r.passable=o.passable=i>.36,l){this.expand(0);let u=R((e+ji*.5)*.5);Ta(r,Ws.clone().add(u),i,Ji),Ta(o,oo.clone().add(u),i,Ji),Gs(r,o)}if(this.slab.visible=this.inside.userData.part=this.on&&n>5e-4,this.lastCut!==e){for(let{mesh:u,a:f,original:d,p}of this.cuts){for(let x=0;x<f.array.length;x+=3)f.array[x]=Math.min(e,d[x]);f.needsUpdate=!0,u.userData.interval.y=p.x+e+1e-5}this.lastCut=e}this.pointer.set(this.on,-t*rt);let c=(Math.round(t-.5)+.5-t)/so;this.seam.userData.part=c>=-10.56&&c<=10.56,ke(this.seam,We(c,0,0));for(let[u,f]of this.parts.entries())f.window(t),u>0&&f.active&&l&&this.expand(u);this.books?.apertures(),this.organ?.aperture(),this.r.instruments=this.parts[3].active&&this.parts[3].contains(An.x,1.091);let h=t<1.49?Ii:t<2.49?zn:An;this.r.u.uSource.value.copy(h),this.r.u.uSource.value.y=1.56,this.host.dirty(),this.sync(),this.host.app.rooms.C.redrawSun=!0}sync(){for(let t of this.parts)t.sync();this.host.changed=!1}};function Ly(s,t,e,i){let n=Ye(31239+i*394),r=1.84+.409*n(),o=(l,a)=>Ct(l,a,n());s.local(t,0,e,n()*Lt,()=>{s.lathe(0,0,0,[[.833,0],[.893,.063],[.872,.123],[.741,.143],[.766,.282],[1.02,.851],[1.046,.87],[1.046,.94],[1.019,.966],[.935,.966],[.926,.875],[.005,.875]],Qe,40);for(let l of[.224,.73,.876])s.ring(0,l,0,l<.5?.752:l<.8?.97:1.045,.021,D,40,6);s.drum(0,.853,0,.938,.062,Ze,.014,40),s.line([[0,.863,0],[-.075,1.301,.064],[.041,r*.843,.019],[0,r,0]],.143,Qe,10);for(let l=0;l<9;l++){let a=2.39996*l,c=o(.981,1.81),h=o(.61,1.11)*(l===0?.15:1),u=R(h*Z(a),r+c,h*ct(a));l===0&&(u.y+=.54);let f=R(h*.405*Z(a+.33),r+c*.44,h*.409*ct(a+.33));s.line([[0,r-.084,0],f.toArray(),u.toArray()],.062,Qe,7);for(let d=0;d<7;d++){let p=a+d*2.4,x=u.clone().lerp(f,n()*.713),m=R(Z(p),o(-.42,1),ct(p)).normalize(),g=x.clone().addScaledVector(m,o(.367,.832));if(s.rod(x.toArray(),g.toArray(),.018,Qe,5),n()<.642){let y=o(.083,.142);s.rod(g.toArray(),g.clone().add(R(0,-.109,0)).toArray(),.008,bs,4),s.ball(g.x,g.y-.111-y,g.z,y,y*.939,y,au,10,7),s.ball(g.x,g.y-.111-.039*y,g.z,y*.33,y*.107,y*.33,bs,7,4)}for(let y=0;y<19;y++){let b=g.clone().lerp(x,n()*.78);b.add(R(o(-.167,.167),o(-.119,.21),o(-.131,.131)));let _=R(o(-1,1),o(-.676,1.063),o(-1,1)).normalize(),w=R().crossVectors(_,Gt).normalize(),A=b.clone(),v=b.clone().addScaledVector(_,o(.189,.394)),M=A.clone().lerp(v,.426).add(R(0,.072,0)),C=M.clone().addScaledVector(w,.071),E=M.clone().addScaledVector(w,-.071);M.y+=.039,s.id=n();let L=A.toArray(),F=v.toArray(),U=C.toArray(),P=E.toArray(),k=M.toArray();s.tri(L,U,k,bs),s.tri(L,k,P,bs),s.tri(k,U,F,bs),s.tri(k,F,P,bs)}}}for(let l=0;l<29;l++){let a=n()*Lt,c=o(1.14,2.157);s.local(Z(a)*c,.01,ct(a)*c,7*a,()=>{s.tri([0,.003,.193],[-.038,0,0],[.057,.005,.063],l%6===0?ft:bs),s.tri([0,.016,-.096],[.057,.005,.063],[-.038,0,0],l%6===0?ft:bs)})}})}function Dy(s){s.drum(0,0,0,2.818,.143,mt,.026,88),s.drum(0,.103,0,2.629,.236,ht,.037,88),s.lathe(0,.19,0,[[2.53,0],[2.389,.209],[2.439,.27],[2.444,.316],[2.409,.358],[2.199,.358],[2.168,.302],[2.152,.13]],lt,80),s.drum(0,.287,0,2.195,.169,pr,.014,88);for(let t of[2.372,2.221,2.25])s.ring(0,.55,0,t,.009,D,120,6);for(let t=0;t<4;t++)s.local(0,0,0,t*rt,()=>{s.drum(0,.435,1.341,.207,1.438-.23*t,mt,.022,32);let e=1.831-.23*t;s.drum(0,e,1.341,.237,.129,ce,.013,32),s.drum(0,e+.109,1.341,.167,.071,He,.007,24),s.ball(0,e+.189,1.341,.112,.153,.112,pr,24,12);for(let n=0;n<=t;n++)s.box((n-t*.5)*.042,e+.073,1.582,.016,.056,.014,ft);let i=[];for(let n=0;n<=21;n++){let r=n/21;i.push([0,Ct(e+.201,.452,r)+1.49*r*(1-r),1.341+.627*r])}s.line(i,.014,vs,6);for(let n=0;n<4;n++)s.ring(0,.459,1.968,.051+.037*n,.005,vs,24,5)});s.drum(0,.402,0,.528,.638,ht,.022,48),s.drum(0,.981,0,.557,.13,D,.01,48),s.lathe(0,1.101,0,[[.391,0],[.392,.081],[.193,.29],[.103,.499],[.103,.674],[.19,.693]],V,44);for(let t=0;t<4;t++){let e=.979-t*.163;s.orient([0,2.421,0],dt(Gt,j*t/4).multiply(dt(Ft,.739+t*.326)),()=>{s.ring(0,0,0,e,.029,ce,96,10),s.ring(0,0,0,e+.049,.006,ft,96,5),Ke(s,0,0,0,e-.022,48,.06,ft),s.ball(0,0,e,.118,.118,.118,t===2?au:pr,20,12)})}s.ball(0,2.421,0,.236,.236,.236,Xi,36,20)}function rm(s){let t=s.app.rooms.G,e=s.ports.echo,i=new _s(t,0);t.dormant=!1,t.sectionDepth=!0,i.make("Court of four waters",r=>{gi(r,-12.24,12.24,-12.24,12.21,0,1.35,1.35,(o,l)=>o===2||o===15||l===2||l===15?mt:ht);for(let o=0;o<4;o++)r.local(0,0,0,o*rt,()=>{let l=o===2;if(!l)r.box(0,3.761,-12.51,24.6,7.522,.63,lt,.019);else{for(let a of[-1,1])r.box(a*7.649,3.761,-12.51,9.581,7.522,.63,lt,.019);r.box(0,8.535,-12.51,6.419,2.203,.63,lt,.019)}for(let a=0;a<=6;a++){let c=(a-3)*3.888;if((!l||Math.abs(c)>3)&&(Ue(r,c,0,-10.874,.389,5.611,ht,24,0),r.box(c,7.498,-12.3,.763,1.184,1.445,ht,.031)),a<6&&(!l||Math.abs(c+1.944)>3)){Mi(r,c+1.944,5.61,-10.874,1.62,.71,.437,lt,13),r.box(c+1.944,2.449,-12.092,2.841,4.913,.248,Hs,.022),r.box(c+1.944,.286,-11.953,3.027,.579,.508,ht,.019);for(let h=0;h<5;h++)r.box(c+1.944+(h-2)*.513,2.58,-11.915,.037,4.15,.129,D)}}for(let a of[-2.63,2.63])r.box(a,.004,-6.691,.021,.006,8.287,D);r.box(0,7.52,-11.86,24.86,.329,1.334,ht,.035),r.box(0,7.267,-11.344,24.86,.035,.454,ft,.004)});Vi(r,e,mt);for(let o of[3.129,3.263,3.669,4.174])r.ring(0,.006,0,o,.011,D,160,5);for(let o=0;o<16;o++)r.local(0,0,0,o*Lt/16,()=>{r.line([[0,.007,3.25],[-.124,.007,3.678],[0,.007,4.143],[.124,.007,3.678],[0,.007,3.25]],.008,V,5)});Dy(r)});let n=0;for(let r of[-1,1])for(let o of[-1,1]){let l=++n;i.make("Bitter orange · "+l,a=>Ly(a,r*5.53,o*5.527,l))}return t.u.uSource.value.set(0,2.421,0),t.shell=null,t.redrawSun=!0,i}var Pu=["lift","screw","library","music"],om=["lift","tide","stone"],am={stone:["C",[-7.253,1.521,-8.395],[-7.26,1.238,-8.602],55],lift:["C",[-4.163,1.891,3.67],[-4.402,1.362,.964],54],tide:["C",[3.197,1.829,6.051],[3.617,1.409,4.082],51],screw:["E",[-3.281,2.204,6.289],[-3.52,1.73,1.394],50],library:["E",[2.061,1.817,5.413],[2.404,1.611,2.191],49],music:["E",[3.54,1.798,6.388],[3.54,1.93,1.589],48],surface:["C",[.421,1.691,4.372],[.062,1.497,-3.662],69],pool:["C",[-1.133,2.099,2.508],[.087,.04,-.018],56],reader:["E",[2.473,1.636,3.562],[2.613,1.535,2.183],46],chamber:["E",[0,1.703,12.275],[0,2.621,-2.866],62]};function Ny(s,t){let[e,i,n,r]=am[s],o=R(...i),l=R(...n),a=wt(1.18,.47,t),c=s==="stone"?.227:s==="tide"?.213:s==="screw"?.441:s==="music"?.368:s==="library"?.19:0;return c&&o.lerp(l,-a*c),{room:e,p:o,q:zi(o,l),fov:r+a*(s==="surface"?9:17),sheet:0,focus:l.distanceTo(o),bearing:-j}}var So=(s,t,e,i)=>{let n=s.intersectSphere(new qn(t,e),R());return n?{d:s.origin.distanceTo(n),action:i}:null},Ih=class{constructor(t){this.app=t,this.ports=fp(t.rooms),this.on=!1,this.name="",this.bookmark=!1,this.changed=!1}dirty(){this.changed=!0,this.app.rooms.E.redrawSun=!0}prepareWing(){if(this.preparing||this.prepared)return;let t=this.app;this.preparing=!0;let e=n=>{requestAnimationFrame(()=>"requestIdleCallback"in window?window.requestIdleCallback(n,{timeout:130}):setTimeout(n,19))},i=()=>{let n=t.ui.panelId==="discoveries";if(t.lost||!n&&(!this.on||t.mode!=="free"||this.pilot||!this.lift?.on)){this.preparing=!1;return}if(!this.lift)this.lift=new ka(this),this.lift.power(!1);else{let r=this.lift,o=[0,1,2,3].find(l=>!r.loaded.has(l));if(o!==void 0)r.expand(o),r.parts[o].window(r.h),r.sync();else if(!this.garden)this.orchard();else if(!t.rooms.E.shell)eo(t.rooms.E);else if(!t.rooms.G.shell)eo(t.rooms.G);else{t.view.prepareOptics().then(()=>{this.prepared=!t.lost},()=>{this.prepared=!1}).finally(()=>{this.preparing=!1});return}}e(i)};e(i)}say(t,e=2360){this.app.ui.notify(t,e)}fx(t,e,i,n={},r="E"){this.app.audio.fx(t,r,e,i,n)}orchard(){this.garden||(this.garden=rm(this))}get tap(){return this.lift?.tap}get books(){return this.lift?.books}get organ(){return this.lift?.organ}get nearest(){if(this.app.mode!=="free"||this.app.pose.room!=="C")return"";let t=this.app.byStudy();return om[qs.findIndex(e=>t?.id===e.id)]||""}atGate(t,e=.71){let i=this.app.pose;return t.some(n=>n&&n.enabled&&i.room===n.room.id&&Math.abs(n.side(i.p))<e&&n.contains(i.p,-.311))}load(t,e,i){this.on=!0,this.name=t,i&&(this.bookmark=!0),t==="stone"&&(this.quarry||(this.quarry=new ph(this)),this.quarry.power(!0)),t==="tide"&&(this.tide||(this.tide=new Eh(this)),this.tide.on||this.tide.power(!0)),Pu.includes(t)&&(this.lift||(this.lift=new ka(this)),this.lift.on||this.lift.power(!0),e!=null&&this.lift.set(e,!0),this.prepareWing()),this.app.ui.release(),this.app.ui.field?.expand(!0)}visit(t,e){if(!am[t])return;let i=this.app;if(!i.ready)return;i.ui.panel(),i.ui.setHidden(!1);let n=i.mode==="cover";if(n){try{i.audio.setMute(!e)}catch{i.audio.muted=!0}i.seek(0,!1)}i.mode!=="free"&&i.explore(),n&&(i.resumePlaying=!0),this.stop();let r=Pu.indexOf(t);this.load(t,r>=0?r:null,!0),this.position(t),i.freeDrop=-100,i.heardFall=!0,i.lastRipple=i.clock,i.ui.notify("",1),i.ui.sync(!0)}position(t){let e=this.app;this.bookmark=!0,this.stop();let i=e.canvas.clientWidth/e.canvas.clientHeight,n=Ny(t,i);e.walk=new bo(e.rooms,n,e.walk.listener),e.pose=e.walk.pose,e.ui.release(),this.lastPlace=t,e.audio.sync(e.pose,e.t,"free"),e.dirty=!0}operate(t){if(!t)return;let e=this.app;e.mode==="free"&&(this.stop(),e.walk.inspect=null,this.load(t,null,!1),t==="stone"&&e.pose.p.distanceTo(Si)<1.995&&this.look(Si),t==="lift"&&this.look(Ws.clone().add(R(0,1.381,0))),e.ui.sync(!0))}leave(){this.on&&(this.stop(),this.on=!1,this.bookmark=!1,this.name="",this.tide?.power(!1),this.quarry?.power(!1),this.app.rooms.E.prism?.free(),this.lift&&(this.tap?.reset(),this.books?.reset(),this.organ?.reset(),this.lift.power(!1)),this.app.ui.field?.expand(!0))}get place(){let t=this.app;if(!this.on||t.mode!=="free")return"";if(t.pose.room==="G")return"garden";if(t.pose.room==="E")return this.name==="lift"?"lift":Pu[Yc(t.pose.p.x,this.lift.h)]||"lift";if(t.pose.room==="C"){if(this.name==="stone"&&this.quarry?.on)return"stone";if(this.name==="tide"&&this.tide?.on)return"tide";if(this.name==="lift"&&this.lift?.on)return"lift"}return""}cross(t){if(this.on){if(t.id==="folio"||t.id==="frontispiece"){let e=t.id==="folio";this.books.depth+=e?1:-1,this.fx("leaf",t.out.center,.228,{cat:!0,rate:e?.701:1.134}),this.name="library"}(t.id==="meridian"||t.id==="dialReturn")&&(this.name="lift"),(t.id==="chord"||t.id==="echo")&&(this.name="music"),t.id==="chord"&&(this.fx("water",R(0,1.66,0),.442,{rate:.813},"G"),this.lastSpring=this.app.clock),this.pilot&&t.id===this.pilot.gate&&(this.pilot.leg++,this.pilot.crossed=!0),this.app.ui.field?.expand(!this.pilot)}}stop(){this.pilot=null,this.turn=null}look(t,e){this.stop();let i=this.app;this.turn={t:0,duration:i.gentle?1.82:1.13,from:i.pose.q.clone(),to:zi(i.pose.p,t),done:e}}stroll(t){let e=this.app,i=e.pose.p,n={surface:[R(.421,1.691,4.372),R(.062,1.507,-3.662),1.171,69],tide:[R(3.197,1.829,6.051),R(3.617,1.409,4.082),1.829,51],screw:[R(-3.281,1.835,6.289),R(-3.52,1.715,1.394),1.835,50],library:[R(2.061,1.817,5.413),R(2.404,1.611,2.191),1.817,49],music:[R(3.54,1.798,6.388),R(3.54,1.93,1.589),1.798,48]},[r,o,l,a]=n[t];this.stop(),e.walk.floor();let c=[];t==="tide"&&i.z<5.72&&c.push(R(1.803,1.769,5.991)),t==="surface"&&i.z<4.968&&i.x>3.63&&c.push(R(3.118,1.786,5.371)),c.push(r),this.pilot={gate:t,legs:c,leg:0,crossing:-1,crossed:!1,idle:0,look:o,stand:l,fov:a},e.ui.field?.expand(!1)}walk(t){let e=this.app,i=e.pose.p,n=this.ports[t];if(!n?.enabled||n.passable===!1||e.pose.room!==n.room.id||n.side(i)<=0){this.say("Stand in front of the open doorway first.");return}this.stop(),e.walk.floor();let r=[];if(t==="meridian"&&i.z>1.372&&(i.z>2.92&&r.push(R(-3.669,1.575,2.998)),r.push(R(-3.669,1.575,1.393))),t==="chord"&&i.z>1.304){let h=i.x>3.54?5.74:1.337;i.z>2.968&&r.push(R(h,1.575,3.16)),r.push(R(h,1.575,1.218))}t==="echo"&&i.z<2.97&&Math.abs(i.x)<2.963&&r.push(R(3.221,1.575,3.163)),t==="dialReturn"&&i.z<3.33&&Math.abs(i.x-2.72)<1.347&&r.push(R(-.711,1.575,3.97));let o=t==="frontispiece"?4.715:1.575,l=(h,u)=>n.base.clone().addScaledVector(n.n,h).addScaledVector(Gt,u);r.push(l(Math.min(n.side(i),1.267),o));let a=r.length;r.push(l(-.64,o));let c=n.out.base.clone().addScaledVector(n.out.n,t==="folio"?11.694:t==="frontispiece"?4.577:2.706).addScaledVector(Gt,1.575);t==="folio"&&(c.x=.851),r.push(c),this.pilot={gate:t,legs:r,leg:0,crossing:a,crossed:!1,idle:0},this.app.ui.field?.expand(!1)}guide(t,e){let i=this.app,n=i.walk,r=this.pilot;if(!r&&!this.turn)return n.frame(t,e,i.gentle);if(e.forward||e.side||e.lift||e.pan||e.tilt||n.pointer.some(Boolean))return this.stop(),this.app.ui.field?.expand(!0),n.frame(t,e,i.gentle);let o=n.pose.p,l=n.pose.q;if(this.turn){let b=this.turn;return b.t+=t,l.slerpQuaternions(b.from,b.to,wt(0,b.duration,b.t)),b.t>=b.duration&&(this.turn=null,b.done?.()),n.vel.set(0,0,0),n.record(),n.pose}r.stand&&(n.y=Ct(n.y,r.stand,1-Math.exp(-t*3.82)),n.snap=!0,n.pose.fov=Ct(n.pose.fov,r.fov,1-Math.exp(-t*2.381)));let a=r.legs[r.leg],c=a.clone().sub(o),h=c.y;c.y=0;let u=c.length();if(r.leg!==r.crossing&&u<.136&&(Math.abs(h)<.127||r.gate!=="frontispiece"||r.crossed)){if(r.leg++,r.idle=0,r.leg===r.legs.length){let b=this.ports[r.gate],_=r.gate;this.stop(),n.vel.set(0,0,0),n.floor(),r.look&&(n.y=r.stand,n.snap=!0,this.lastPlace=_,i.pose.room==="E"&&(this.name=_),this.look(r.look)),(_==="folio"||_==="frontispiece")&&this.look(b.out.center.clone().add(R(_==="folio"?-3.497:-.779,0,0))),_==="meridian"&&(this.name="lift"),_==="chord"&&this.look(R(0,1.311,0)),_==="echo"&&this.look(R(3.54,2,2.213)),this.app.ui.field?.expand(!0)}return n.record(),n.pose}if(u>.03){let b=r.look&&r.leg===r.legs.length-1&&u<6.25?zi(o,r.look):zi(o,a.clone().setY(o.y+(r.crossed?.071:0)));l.slerp(b,1-Math.exp(-(i.gentle?3.04:6.671)*t))}let f=Ft.clone().applyQuaternion(l);f.y=0,f.normalize();let d=R().crossVectors(Gt,f).normalize(),p=c.clone().normalize().multiplyScalar(ot(u*1.759)),x=r.gate==="frontispiece"&&!r.crossed;x&&Math.abs(h)>.053&&p.multiplyScalar(.26),x&&r.leg===r.crossing-1&&u<.29&&Math.abs(h)>.129&&p.setScalar(0);let m={side:p.dot(f),forward:p.dot(d),lift:x?ot(h*2,-1,1):0,fast:u>4.631&&!i.gentle},g=o.clone(),y=n.frame(t,m,i.gentle);return g.distanceTo(o)<t*.045?r.idle+=t:r.idle=0,r.idle>1.14&&(this.stop(),this.say("Path blocked. Take a step sideways and try again."),this.app.ui.field?.expand(!0)),y}snapshot(){if(!(!this.on||this.bookmark))return[this.lift?.h||0,this.tide?.h||0,this.books?.open||0,this.books?.width||0,...this.organ?.turn||[0,0,0,0],this.tap?.angle||0,this.tap?.x||0,this.tap?.sink??-.383,this.quarry?.open||0]}restore(t){if(!t)return;let e=this.lift,i=this.tide;if(this.quarry?.on&&this.quarry.open!==t[11]&&this.quarry.paint(t[11]),i?.on&&i.h!==t[1]&&(i.h=i.want=t[1],i.paint()),e?.on){e.h!==t[0]&&e.set(t[0],!0);let{books:n,organ:r,tap:o}=e;n&&(n.open!==t[2]||n.width!==t[3])&&(n.open=n.wantOpen=t[2],n.width=n.wantWidth=t[3],n.paint()),r&&r.turn.some((l,a)=>l!==t[4+a])&&(r.turn=t.slice(4,8),r.register=r.turn.every(l=>l>.998)?15:0,r.paint()),o&&(o.angle!==t[8]||o.x!==t[9]||o.sink!==t[10])&&(o.angle=t[8],o.x=t[9],o.sink=t[10],o.paint()),this.changed&&e.sync()}}update(t){if(!this.on)return;let e=this.app;if(e.mode==="return"){this.restore(e.pose.mechanisms);return}if(this.lift?.tick(t),this.tide?.tick(t),this.quarry?.tick(t),e.pose.room==="G"&&e.clock-(this.lastSpring||0)>8.28){let i=Math.floor(e.clock/8.28)%4;this.fx("water",R(1.963*Z(i*rt),.456,1.963*ct(i*rt)),.191,{rate:.781+.093*i},"G"),this.lastSpring=e.clock}}ray(t){let e=this.app,i=e.canvas.getBoundingClientRect(),n=t?2*(t.clientX-i.left)/i.width-1:0,r=t?1-2*(t.clientY-i.top)/i.height:0,o=e.view.cam.projectionMatrix.elements;return new cs(e.pose.p.clone(),R((n+o[8])/o[0],(r+o[9])/o[5],-1).normalize().applyQuaternion(e.pose.q))}grab(t){if(!this.on||this.app.mode!=="free")return;let e=this.ray(t),i=this.place,n=(o,l)=>{let a=So(e,o,l);return a&&a.d<5.68},r=this.app.touch?Math.min(255,this.app.canvas.clientWidth*.55):293;if(i==="tide"&&n(R(4.106,1.417,4.34),.539)){let o=this.tide.want;return(l,a)=>this.tide.set(o+(l-a)/r)}if(i==="lift"&&this.app.pose.room==="C"&&n(R(-4.46,1.139,2.21),.459)){let o=this.lift.want;return(l,a)=>this.lift.set(o+3*(l-a)/r)}if(i==="screw"){let o=this.tap;if(n(Ii.clone().add(R(o.x,.648-o.sink,0)),.693)){let l=o.want;return(a,c)=>o.angleTo(l+j*(a-c)/r)}}}pick(t){let e=this.app,i=e.pose.room,n=[],r=o=>{o&&o.d>0&&n.push(o)};if(i==="C"){for(let[o,l]of qs.entries()){let a=om[o];if(a==="stone"&&this.quarry?.on){r(this.quarry.pick(t));continue}let c=R(...l.p);c.y=o===1?1.334:1.122,!(c.distanceTo(e.pose.p)>5.4)&&r(So(t,c,o===1?.476:.424,()=>{this.name!==a?this.operate(a):a==="lift"?this.lift.set((Math.round(this.lift.want)+1)%4):a==="tide"&&this.tide.set(this.tide.want>.5?0:1)}))}r(this.tide?.pick(t))}else if(i==="E"){let{tap:o,books:l,organ:a}=this;if(o?.c.active){r(So(t,Ii.clone().add(R(o.x,.681-o.sink,0)),.622,()=>o.flip()));for(let c of[-1,1])r(So(t,Ii.clone().add(R(c*1.02,-.477,0)),.596,()=>o.try(c)))}if(l?.c.active&&(r(l.pick(t)),r(So(t,zn.clone().add(R(0,1.554,0)),l.width>.9?.993:.544,()=>{l.width>.94?this.walk("folio"):l.open>.89?l.unfold():l.toggle()}))),a?.c.active&&Math.abs(t.direction.z)>.03){let c=(An.z-t.origin.z)/t.direction.z,h=t.at(c,R()),u=Math.round((h.x-An.x)/.443)+3;c<9&&u>=0&&u<7&&h.y>.912&&h.y<=2.154&&a.c.contains(h.x)&&r({d:c,action:()=>a.press(u)})}}else if(i==="G")for(let o=0;o<4;o++)r(So(t,R(1.341*Z(o*rt),2.02-.23*o,1.341*ct(o*rt)),.301,()=>{this.fx("glass",R(1.341*Z(o*rt),2-.23*o,1.341*ct(o*rt)),.17,{n:50+o*7,dur:6.9,cat:!0},"G")}));return n.sort((o,l)=>o.d-l.d)[0]}tapAt(t){let e=this.pick(this.ray(t));return e?(e.action(),this.app.ui.sync(!0),!0):!1}use(){if(!this.on||!this.place)return!1;if(this.tapAt())return!0;if(this.place==="stone")this.quarry.drop();else if(this.place==="lift")this.lift.set(this.lift.want>=3?.999:Math.round(this.lift.want)+1);else if(this.place==="tide")this.tide.strike(ye);else if(this.place==="screw")this.tap.flip();else if(this.place==="library")this.books.toggle();else if(this.place==="music")this.organ.listen();else return!1;return!0}get atSea(){return this.app.pose.room==="C"&&Oa(this.app.pose.p)}get state(){return this.on?{name:this.name,place:this.place,bookmark:this.bookmark,auto:this.pilot?.gate||null,step:this.pilot?.leg,inclusion:this.quarry?.open,h:this.lift?.h,selected:this.lift?.want,tide:this.tide?.h,high:this.tide?.r.upper?.position.y,low:this.app.rooms.C.flat,screw:this.tap?.state,library:this.books?.state,music:this.organ?.state,ports:Object.entries(this.ports).filter(([t,e])=>e.enabled).map(([t,e])=>[t,e.width,e.ratio,e.passable!==!1])}:null}};var za=()=>new Promise(s=>{let t=requestAnimationFrame(()=>{clearTimeout(e),s()}),e=setTimeout(()=>{cancelAnimationFrame(t),s()},92)}),Gi=()=>performance.now()/1e3,Uy=["Economy","Balanced","High","Ultra"],lm=s=>Math.max(2,Math.round(s*.5)*2),Lh=class{constructor(){this.input={},this.audio=new dh,this.mode="cover",this.t=0,this.anchor=0,this.frame=0,this.clock=0,this.exploreAge=0,this.fps=0,this.frametimes=[],this.gentle=matchMedia("(prefers-reduced-motion: reduce)").matches,this.touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0,this.level=this.touch?1:2,this.quality="auto",this.bad=0,this.good=0,this.adaptTime=Gi()+5,this.cycle=0,this.dirty=!0,this.still=0,this.autoScale=1,this.recovery=0,this.lost=!1,this.manual=null,this.snapshot=null,this.visibility=!1,this.debug=!1,this.canvas=document.getElementById("scene"),this.ui=new Th(this),this.pose=Zs(hh),this.last=Gi(),this.cadence=new Ah,this.ui.mode()}async prepare(){let t=Gi(),e=this.audio.prepare(),i=await Hd(),n=this.view=new Jc(this.canvas,i);this.rooms=n.rooms;let{C:r,N:o,O:l,F:a,R1:c,R2:h,R3:u}=this.rooms;this.gates=Zd(this.rooms),this.director=new ch(this.gates),this.audio.rooms=this.rooms,this.audio.gates=this.gates,this.audio.director=this.director;let f=Promise.all([r,o,l].map(mp));this.resize();let d=[()=>wp(r,this.gates),()=>Ep(o,this.gates),()=>Pp(l,this.gates),()=>Lp(a,this.gates),()=>[c,h,u].forEach((_,w)=>Tp(_,w+1))];for(let _ of d)_(),await za();this.water=new oh(this.rooms),this.ball=new ah(this.rooms,this.water,this.audio),this.instrument=new eh(l),n.instrumentShadow=this.instrument.target,this.wing=new Ih(this),n.init(),await f,this.updateWorld(0),await za();let p=Gi(),x=n.gl;for(let _ of Object.values(this.rooms))eo(_),n.shade(_),n.surroundings(_),await za();let m=n.size;n.resize(352,198);let g=this.pose;this.mode="paused";for(let _ of[0,.45,74.3,149,253,320,352,364,416,466,578])this.t=_,this.pose=this.director.pose(_),this.updateWorld(0),n.draw(this.pose),await za();this.t=0,this.mode="cover",this.pose=g,this.ball.reset(),n.resize(m.w,m.h),this.updateWorld(0),n.draw(this.pose),await za();let y,b=new Promise(_=>y=setTimeout(_,14e3));await Promise.race([e,b]),clearTimeout(y),(!this.audio.ready||this.audio.failed.length)&&this.ui.notify("Some audio could not be decoded. Visual playback remains available.",9e3),this.canvas.addEventListener("webglcontextlost",_=>{_.preventDefault(),this.lost=!0,this.pause(),n.contextLost(),this.ui.notify("Graphics paused · waiting for the context to return",3e4)}),this.canvas.addEventListener("webglcontextrestored",()=>{n.contextReady(),this.lost=!1,this.instrument.last="",this.ui.notify("Graphics restored"),this.dirty=!0}),document.body.classList.remove("loading"),this.ready=!0,this.ui.ready(),this.ui.sync(!0),this.last=Gi(),this.startup={seconds:this.last-t,warm:this.last-p},this.adaptTime=this.last+6,this.visibility=document.hidden,this.startClock()}startClock(){let t=Gi(),e=n=>{if(this.broken)return;t=Gi(),this.rescue=!1;let r=this.mode==="cover"||this.mode==="paused";this.cadence.tick(n,!this.visibility&&!this.lost,r);let o=this.frame;requestAnimationFrame(e),this.loop(),this.cadence.free=r&&o===this.frame},i=()=>{if(this.broken)return;let n=!this.visibility&&!document.hidden&&!this.lost&&Gi()-t>.4;n&&(this.rescue=!0,this.cadence.free=!1,this.loop()),setTimeout(i,n?33:405)};requestAnimationFrame(e),setTimeout(i,435)}setQuality(t){this.quality=t,this.level=t==="auto"?this.touch?1:2:+t,this.autoScale=1,this.bad=this.good=this.recovery=0,this.adaptTime=Gi()+5,this.resize()}resize(){if(!this.view)return;let t=this.canvas.clientWidth||innerWidth,e=this.canvas.clientHeight||innerHeight,i=devicePixelRatio||1,n=[768*493,1280*800,1920*1200,4096*2304],r=Math.min(this.level===3?Math.max(1,i):i,Math.sqrt(n[this.level]/(t*e)))*this.autoScale;this.view.options.level=this.level,this.view.smallScreen=this.touch&&this.level<2,this.view.resize(lm(t*r),lm(e*r)),this.mode==="paused"&&!this.forced&&(this.pose=this.guide(this.t)),this.dirty=!0,this.ui.sync(!0)}adapt(t){if(t<this.adaptTime||this.quality!=="auto"||this.frametimes.length<54)return;this.adaptTime=t+1.65;let{low:e,high:i}=this.cadence.limits(this.rescue);if(this.bad=this.fps<e?this.bad+1:0,this.good=this.fps>i?this.good+1:0,this.bad>=2){if(this.autoScale>.82)this.autoScale=.81;else if(this.level>0)this.level--,this.autoScale=1;else return;this.bad=this.good=0,this.recovery=Math.min(4,this.recovery+1),this.resize(),this.adaptTime=t+3}else if(this.good>7+this.recovery*3&&(this.level<2||this.autoScale<1)){if(this.autoScale<1)this.autoScale=1;else if(!this.touch||this.level<1)this.level++,this.autoScale=.81;else return;this.bad=this.good=0,this.resize(),this.adaptTime=t+4}}setMode(t){this.mode=t,this.view?.post.temporal.forget(),this.ui.mode(),this.dirty=!0,this.ui.wake(),this.frametimes.length=0,this.adaptTime=Gi()+3,this.last=Gi()}start(t){if(this.ready){try{this.audio.setMute(!t)}catch{this.audio.muted=!0,this.ui.notify("Sound unavailable · starting muted")}this.ui.panel(),this.play(0)}}guide(t){let e=this.gentle?this.director.gentlePose(t):this.director.pose(t),{w:i,h:n}=this.view.size,r=i/n;if(r<1.08){let o=1-wt(1.81,5.1,t)+Te(t,546.75,550.29,553.63,556.25)+wt(595.76,598.76,t);e.q.premultiply(dt(Gt,.18*o*wt(1.06,.5,r))),e.fov+=o*ot((.68-r)*39,0,15)}return e}setGentle(t){this.gentle=t,this.dirty=!0,this.mode==="paused"&&(this.pose=this.guide(this.t))}play(t=this.t){this.ready&&(this.t=$i(t,600),this.anchor=Gi()-this.t,this.clearVisit(),this.setMode("film"),this.pose=this.guide(this.t),this.audio.sync(this.pose,this.t,"film",!0))}pause(){this.mode==="film"&&(this.setMode("paused"),this.audio.sync(this.pose,this.t,"paused"))}toggle(){this.mode==="cover"?this.start(!0):this.mode==="free"?this.resume():this.mode==="return"?this.play():this.mode==="film"?this.pause():this.play()}home(){this.ready&&(this.ui.panel(),this.t=0,this.clearVisit(),this.setMode("cover"),this.audio.sync(this.pose,this.t,"off"),this.pose=Zs(hh),this.ui.setHidden(!1))}seek(t,e=this.mode==="film"){if(this.ready){if(t=ot(t,0,599.99999),e){this.play(t);return}this.clearVisit(),this.t=t,this.setMode("paused"),this.pose=this.guide(t),this.audio.sync(this.pose,this.t,"paused"),this.dirty=!0}}clearVisit(){this.wing?.leave(),this.walk=null,this.manual=null,this.forced=null,this.exploreAge=0,this.water.rings.length=0,this.ball.reset(),this.ui.release()}explore(){if(!(!this.ready||this.mode==="cover"||this.mode==="free")){if(this.ui.panel(),this.mode==="return"){this.pose.atlas&&(this.pose=this.walk.branch(this.pose)),this.shutter=this.door>.5?1:0,this.setMode("free"),this.audio.sync(this.pose,this.t,"free");return}this.resumePlaying=this.mode!=="paused",this.updateWorld(0),this.exploreAge=0,this.walk=new bo(this.rooms,this.pose,{hinge:()=>this.door,mechanisms:()=>this.wing.snapshot(),cross:t=>{this.wing.cross(t),(t.id==="cabinet"||t.id==="keyhole")&&(this.shutter=1),this.audio.fx("pivot",t.out.room.id,t.out.center,.29,{rate:.884}),t.id==="threshold"&&this.audio.play&&this.audio.ctx&&[50,57,64,71].forEach((e,i)=>this.audio.play({name:"glass",n:e,gain:.039,dur:6,music:!0},this.audio.ctx.currentTime+i*.047,0,"free"))},step:t=>this.audio.fx("heel",t.room,t.p.clone().addScaledVector(Gt,-1.38),.23,{rate:.8+.22*Math.random(),cat:t.room==="C"&&t.p.distanceTo(gs)<4.07})}),this.pose=this.walk.pose,this.manual={...va(this.t),spin:!0,axis:0},this.manualDoor=!1,this.shutter=this.door>.01&&this.byCase(6.1)?1:this.door,this.resetExperiment=!1,this.freeFold=!1,this.freeDrop=this.t>=554?600+fn-this.t:this.t>=dn-3.1&&this.t<=dn+9?dn-this.t:this.t<fn+9?fn-this.t:-100,this.heardFall=this.freeDrop<=0,this.foldElapsed=0,this.exhibitTime=0,this.visitLab=!1,this.foldingTo=vr(this.t)[0]>.22?-1:1,this.lastRipple=this.clock,this.setMode("free"),this.ui.notify(this.touch?"Left thumb to walk · drag to look":"WASD to walk · drag to look · Q / E height · B ball",3450),this.audio.sync(this.pose,this.t,"free")}}resume(){if(!this.walk)return;if(this.ui.panel(),this.ui.release(),this.forced=null,this.wing.bookmark){this.finishReturn();return}this.wing.stop();let t=this.visitLab||this.foldElapsed>.02||Math.abs(this.door-Te(this.t,236.45,241.87,489,518))>.1,e=this.walk.returnToFilm(this.gentle,t?1.48:0);if(e<.04){this.finishReturn();return}this.setMode("return"),this.ui.notify("Returning to "+this.ui.timeText(this.t),Math.min(1980,e*960))}finishReturn(){this.resumePlaying?this.play():this.seek(this.t,!1)}release(){if(this.mode!=="free"&&this.explore(),this.mode==="free"){if(!this.ball.launch(this.pose)){this.ui.notify("Take a step clear before releasing the ball",1800);return}this.resetExperiment=!1,this.audio.fx("pivot",this.pose.room,this.pose.p,.32,{rate:1.18}),this.ui.notify("Ball released · R to reset",1550),this.ui.sync(!0)}}resetBall(){this.resetExperiment=!0,this.ball.reset(),this.ui.notify("Ball reset"),this.ui.sync(!0)}byStudy(){return this.walk?.inspect?.study||Xd(this.rooms[this.pose.room],this.pose)}inspect(t){let e=this.walk;if(e.inspect){e.inspect.dir*=-1;return}e.inspect=Fc.start(e,t),this.ui.notify(e.inspect?t.name+" · "+(this.touch?"drag to take control":"X to pull back"):"Move a little clear of the plinth",1780),this.ui.sync(!0)}byCase(t,e=!1){let i=this.pose.room==="C"?this.gates?.cabinet:this.pose.room==="N"?this.gates?.keyhole:null;return!!i&&i.center.distanceTo(this.pose.p)<t&&(!e||i.side(this.pose.p)>0)}toggleCabinet(t=!1){this.mode==="free"&&(this.manualDoor=!t,this.shutter=t||this.shutter<=.5?1:0,this.audio.fx("leaf","C",gs,.72,{rate:this.shutter?.933:1.12,cat:!0}))}interact(){this.mode!=="free"&&this.explore(),!this.wing?.use()&&(this.byStudy()?this.inspect(this.byStudy()):this.pose.room==="O"?this.ui.panel("lab"):this.byCase(5.9)?this.toggleCabinet():this.pose.room==="C"&&this.pose.p.distanceTo(ye)<7?(this.water.strike(ye,this.clock,1.9),this.audio.fx("water","C",ye,1)):this.pose.room==="F"&&(this.freeFold=!this.freeFold))}frameLab(){if(this.pose.room!=="O"||this.mode!=="free")return;let t=document.getElementById("lab"),e=this.canvas.getBoundingClientRect(),i=t.getBoundingClientRect(),n=t.hidden||i.top>=e.bottom||i.left>=e.right?0:ot(1-i.left/e.width,0,.33);this.walk.inspect=Yd(this.walk,this.manual,n),this.walk.inspect||this.ui.notify("Move clear of the arcade to reframe",1700)}labReset(){this.manual={solid:8,angle:[.47,-.36,.25],slice:0,section:0,mode:"projection",scale:1.51,axis:0,spin:!1,labels:!1,plan:0},this.ui.labSync()}updateWorld(t){let e=this.mode==="free"||this.mode==="return",i=this.mode==="cover",n=this.t,r=this.rooms,o=e?this.exploreAge:0,l=n+o,a=this.mode==="return"?wt(0,Math.min(2.4,this.walk.duration),this.walk.clock-this.walk.duration+Math.min(2.4,this.walk.duration)):0,c=i?16+this.clock*.64:l;for(let p of Object.values(r))p.u.uTime.value=$i(c,600),p.bob&&vp(p,e?this.t:c,e?o:0);let h=Te(n,236.45,241.87,489,518);if(e){this.byCase(6.1)||(this.manualDoor=!1),!this.manualDoor&&this.byCase(this.pose.room==="N"?4.48:3.07,!0)&&this.shutter<.9999&&this.mode==="free"&&this.toggleCabinet(!0);let p=t*(this.shutter>0&&this.pose.room==="N"?.954:.651),x=ot(this.door+ot(this.shutter-this.door,-p,p));x!==this.door&&(pu(this.gates,this.pose,.123,this.door,x)||pu(this.gates,this.ball.body,.119,this.door,x))&&(x=this.door),h=this.mode==="return"&&this.pose.hinge!=null?this.pose.hinge:Ct(x,h,a)}this.gates.keyhole.swing=e&&this.shutter>0&&h<.752,this.door=h,r.N.u.uDoor.value=h,this.gates.cabinet.open=this.gates.keyhole.open=h>.025,Sp(r.C,h);let u=this.pose.bearing??-j,f=!1;for(let[p,x]of r.C.rows.entries()){let m=e&&this.pose.rowBits!=null?!!(this.pose.rowBits&1<<p):u>x.theta;x.part.visible!==m&&(f=!0),x.part.visible=m}if(f&&this.mode==="free"&&this.pose.room==="C"&&this.clock>=(this.nextOrderSound||0)){let p=this.pose.p.distanceTo(ve),x=.21*(1-.77*wt(2.07,4.7,p));this.nextOrderSound=this.clock+1.84,this.audio.fx("masonry","C",ve,x,{duration:1.77,rate:.704,filter:813,wet:.47})}if(Ap(r.N,c),!this.instrument.last||["N","O","F"].includes(this.pose.room)){if(this.mode==="free"&&this.manual&&this.pose.room==="O"){this.exhibitTime+=t,this.visitLab=!0;let x=this.manual;if(x.spin){let m=wt(0,.8,this.exhibitTime)*(this.gentle?.55:1);for(let g=0;g<3;g++)x.angle[g]+=m*[.141,.081,.079][g]*t}x.scale=Ct(x.scale,1.51+.73*x.plan,1-Math.exp(-t*3.11)),x.section>0&&x.section<1&&(x.section=Ct(x.section,x.section>.5?1:0,1-Math.exp(-t*4)))}let p=e?this.manual:null;if(p&&a>0){let x=va(n),m=p,g=_=>Ct(m[_],x[_],a),y=m.solid===x.solid,b=y?1:1-Te(a,.01,.488,.512,.99);p={...y||a<.5?m:x,scale:b*g("scale"),plan:g("plan"),angle:m.angle.map((_,w)=>_+la(x.angle[w]-_)*a),slice:g("slice"),section:g("section")}}this.instrument.update(this.view,n,p)}if(["F","O","N"].includes(this.pose.room)||!r.F.fourthKey){this.mode==="free"&&this.freeFold&&this.pose.room==="F"&&(this.foldElapsed+=t*(this.gentle?.55:1));let p=vr(n),x=p;if(e&&this.foldElapsed>0){let m=this.foldElapsed*.354,g=this.foldingTo,y=g>0?[.532,.188,-.243]:[-.75,.484,.288],b=g<0?[.532,.188,-.243]:[-.75,.484,.288],_=m<j?p:b,w=.5-.5*Math.cos(m);x=_.map((A,v)=>Ct(Ct(A,y[v],w),p[v],a))}Dp(r.F,n,x)}e&&this.wing?.update(t);let d=e&&o<=this.freeDrop+9;d&&!this.heardFall&&o>=this.freeDrop&&(this.audio.fx("water","C",ye,.93),this.lastRipple=this.clock,this.heardFall=!0),e&&!this.wing?.on&&!d&&this.pose.room==="C"&&this.clock-this.lastRipple>16.8&&(this.water.strike(ye,this.clock,1.56),this.lastRipple=this.clock,this.audio.fx("water","C",ye,.657)),this.water.update(i?16:l,this.clock,e&&!d),e&&this.ball.body?this.ball.step(t,this.clock):(!e||!this.resetExperiment)&&this.ball.film(i||e&&(n<246||n>366)?0:l)}loop(){if(this.broken||this.visibility||this.lost)return;let t=Gi(),e=t-this.last,i=this.mode==="paused",n=this.level===3?16:this.level>=1?8:1;if(this.dirty&&(this.still=0,this.view.post.temporal.forget()),!this.dirty&&(i&&this.still>=n||this.mode==="cover"&&e<(this.gentle?1.1:.0435)))return;let r=ot(e,0,.122);if(this.last=t,this.clock+=r,this.mode==="film"){let c=t-this.anchor;if(c>=600){let h=Math.floor(c/600);this.anchor+=600*h,this.cycle+=h,c-=600*h}this.t=c,this.pose=this.guide(this.t)}else if(this.mode==="free")this.exploreAge+=r,this.pose=this.forced||this.wing.guide(r,this.ui.input());else if(this.mode==="return"){let c=this.walk.unwind(r);if(c)this.pose=c;else{this.finishReturn();return}}else this.mode==="cover"&&(this.pose=Zs(hh));this.mode==="paused"&&this.forced&&(this.pose=this.forced),this.updateWorld(r);let o=this.mode==="film"?"film":this.mode==="free"||this.mode==="return"?"free":"paused";this.audio.sync(this.pose,this.t,o),this.audio.carriage(this.ball.body);let l=Gi(),a=i&&n>1?"still":this.level>=2&&this.mode!=="cover"?"live":"centre";this.view.draw(this.pose,a),i&&this.still++,this.cpuMs=(Gi()-l)*1e3,this.frame++,this.dirty=!1,(this.mode==="film"||this.mode==="free")&&e>0&&e<.361&&(this.frametimes.push(e),this.frametimes.length>116&&this.frametimes.shift(),this.fps=this.frametimes.length/this.frametimes.reduce((c,h)=>c+h,0),this.adapt(t)),this.snapshot&&(!i||this.still>=n)&&this.saveFrame(),this.ui.sync(),this.sample?.(t)}visibilityChange(){this.ready&&(this.visibility=document.hidden,this.visibility?(this.ui.release(),this.audio.ctx&&this.audio.ctx.suspend().catch(()=>{})):(this.last=Gi(),this.anchor=this.last-this.t,this.dirty=!0,this.audio.ctx?.resume().catch(()=>{}),this.mode==="film"&&this.audio.sync(this.pose,this.t,"film",!0)))}capture(){this.snapshot=!0,this.dirty=!0}saveFrame(){this.snapshot=!1,this.canvas.toBlob(t=>{if(!t){this.ui.notify("Frame unavailable");return}let e=document.createElement("a"),i=URL.createObjectURL(t);e.href=i,e.download="Fourth-Dimension-"+this.pose.room+"-"+this.t.toFixed(2).replace(".","s")+".jpg",e.click(),setTimeout(()=>URL.revokeObjectURL(i),1e4),this.ui.notify("Frame saved")},"image/jpeg",.978)}state(){let t=this.view,e=this.pose;return{ready:!!this.ready,time:this.t,act:ca(this.t)+1,cycle:this.cycle,mode:this.mode,room:e.room,p:e.p.toArray(),q:e.q.toArray(),fov:e.fov,door:this.door,theta:e.bearing,chart:e.chart,frames:this.frame,targetHz:this.cadence.hz,driver:this.rescue?"watchdog":"rAF",display:Uy[this.level],auto:this.quality==="auto",fps:this.fps,cpuMs:this.cpuMs,...t.size,...t.stat,framebufferMiB:t.framebufferMiB(),probes:Object.values(this.rooms).filter(i=>i.u.uBaked.value).map(i=>i.id),audio:this.audio.status(),lab:this.instrument.info,gates:this.walk?.gates.slice(),ball:this.ball.body?{id:this.ball.body.id,room:this.ball.body.room,p:this.ball.body.p.toArray(),v:this.ball.body.v.toArray(),gates:this.ball.crossings.slice(),scale:this.ball.body.scale,wet:this.ball.body.wet,rests:this.ball.body.rests}:null,discoveries:this.wing?.state,inspecting:this.walk?.inspect?.study?.id||null,drops:this.water.count,options:{...this.view.options,gentle:this.gentle},rowCount:this.rooms.C.rows.filter(i=>i.part.visible).length}}};var ts=new Lh,Fy={get ready(){return!!ts.ready},state:()=>ts.state(),seek:s=>ts.seek(s,!1),play:s=>ts.play(s),pause:()=>ts.pause(),setUI:s=>ts.ui.setHidden(!s),explore:()=>ts.explore(),resume:()=>ts.resume()};window.__fourth=Fy;location.hash==="#proof"&&(window.__museum=ts);ts.prepare().catch(s=>{let t=document.getElementById("error");t.hidden=!1,t.textContent="The gallery could not open. Please use a current browser with WebGL 2 and hardware acceleration enabled.",console.error(s)});})();
