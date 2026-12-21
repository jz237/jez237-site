(()=>{var qu=0,Yc=1,Xu=2;var so=1,Yu=2,hr=3,ls=0,fi=1,Oe=2,Cs=0,ur=1,Zc=2,Jc=3,Kc=4,Zu=5;var Rs=100,Ju=101,Ku=102,$u=103,ju=104,Qu=200,td=201,ed=202,id=203,$c=204,jc=205,nd=206,sd=207,rd=208,od=209,ad=210,ld=211,cd=212,hd=213,ud=214,ca=0,ha=1,ua=2,es=3,da=4,fa=5,pa=6,ma=7,Qc=0,dd=1,fd=2,An=0,th=1,eh=2,ih=3,nh=4,sh=5,rh=6,oh=7;var ah=300,Ps=301,dr=302,Ba=303,za=304,ir=1e3,ji=1001,ga=1002,ai=1003,pd=1004;var ro=1005;var ke=1006,ka=1007;var zi=1008;var Ai=1009,lh=1010,ch=1011,fr=1012,Va=1013,$e=1014,en=1015,hn=1016,Ga=1017,Ha=1018,Is=1020,hh=35902,uh=35899,dh=1021,fh=1022,ki=1023,zn=1026,Gn=1027,En=1028,Wa=1029,cs=1030,qa=1031;var Xa=1033,oo=33776,ao=33777,lo=33778,co=33779,Ya=35840,Za=35841,Ja=35842,Ka=35843,$a=36196,ja=37492,Qa=37496,tl=37488,el=37489,ho=37490,il=37491,nl=37808,sl=37809,rl=37810,ol=37811,al=37812,ll=37813,cl=37814,hl=37815,ul=37816,dl=37817,fl=37818,pl=37819,ml=37820,gl=37821,xl=36492,vl=36494,_l=36495,yl=36283,bl=36284,uo=36285,Ml=36286;var Vr=2300,xa=2301,oa=2302,Vc=2303,Gc=2400,Hc=2401,Wc=2402;var md=3200;var ph=0,gd=1,un="",Fi="srgb",Gr="srgb-linear",Hr="linear",Me="srgb";var aa=7680;var xd=519,vd=512,_d=513,yd=514,Hn=515,bd=516,Md=517,mh=518,gh=519,Sd=35044,Ls=35048;var xh="300 es",Qi=2e3,Wr=2001;function R0(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function P0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function nr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function wd(){let s=nr("canvas");return s.style.display="block",s}var _u={},sr=null;function vh(...s){let t="THREE."+s.shift();sr?sr("log",t,...s):console.log(t,...s)}function Td(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Zt(...s){s=Td(s);let t="THREE."+s.shift();if(sr)sr("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Kt(...s){s=Td(s);let t="THREE."+s.shift();if(sr)sr("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function kr(...s){let t=s.join(" ");t in _u||(_u[t]=!0,Zt(...s))}function Ad(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Ed={[ca]:ca,[ua]:pa,[da]:da,[es]:fa,[ha]:ha,[pa]:ua,[ma]:ma,[fa]:es},Sn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,o=n.length;r<o;r++)n[r].call(this,t);t.target=null}}},xi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var xc=Math.PI/180,va=180/Math.PI;function fo(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(xi[s&255]+xi[s>>8&255]+xi[s>>16&255]+xi[s>>24&255]+"-"+xi[t&255]+xi[t>>8&255]+"-"+xi[t>>16&15|64]+xi[t>>24&255]+"-"+xi[e&63|128]+xi[e>>8&255]+"-"+xi[e>>16&255]+xi[e>>24&255]+xi[i&255]+xi[i>>8&255]+xi[i>>16&255]+xi[i>>24&255]).toLowerCase()}function re(s,t,e){return Math.max(t,Math.min(e,s))}function I0(s,t){return(s%t+t)%t}function vc(s,t,e){return(1-e)*s+e*t}function Cd(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function _h(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function L0(s,t){if(t.constructor===Float32Array)return s;let e=_h(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function D0(s,t){if(t.constructor===Float32Array)return s;let e=_h(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var ue=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(re(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(re(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*n+t.x,this.y=r*n+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Pe=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,o,a){let l=i[n+0],c=i[n+1],h=i[n+2],d=i[n+3],u=r[o+0],f=r[o+1],p=r[o+2],v=r[o+3];if(d!==v||l!==u||c!==f||h!==p){let m=l*u+c*f+h*p+d*v;m<0&&(u=-u,f=-f,p=-p,v=-v,m=-m);let g=1-a;if(m<.9995){let _=Math.acos(m),M=Math.sin(_);g=Math.sin(g*_)/M,a=Math.sin(a*_)/M,l=l*g+u*a,c=c*g+f*a,h=h*g+p*a,d=d*g+v*a}else{l=l*g+u*a,c=c*g+f*a,h=h*g+p*a,d=d*g+v*a;let _=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=_,c*=_,h*=_,d*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,n,r,o){let a=i[n],l=i[n+1],c=i[n+2],h=i[n+3],d=r[o],u=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+h*d+l*f-c*u,t[e+1]=l*p+h*u+c*d-a*f,t[e+2]=c*p+h*f+a*u-l*d,t[e+3]=h*p-a*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(n/2),d=a(r/2),u=l(i/2),f=l(n/2),p=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:Zt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=i+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-n)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(h-l)/f,this._x=.25*f,this._y=(n+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(n+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-n)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(re(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+n*c-r*l,this._y=n*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-n*a,this._w=o*h-i*a-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,n=-n,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(yu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(yu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*n-a*i),h=2*(a*e-r*n),d=2*(r*i-o*e);return this.x=e+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=n+l*d+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(re(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=n*l-r*a,this.y=r*o-i*l,this.z=i*a-n*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return _c.copy(this).projectOnVector(t),this.sub(_c)}reflect(t){return this.sub(_c.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(re(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},_c=new q,yu=new Pe,Xt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c)}set(t,e,i,n,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],f=i[5],p=i[8],v=n[0],m=n[3],g=n[6],_=n[1],M=n[4],y=n[7],T=n[2],A=n[5],x=n[8];return r[0]=o*v+a*_+l*T,r[3]=o*m+a*M+l*A,r[6]=o*g+a*y+l*x,r[1]=c*v+h*_+d*T,r[4]=c*m+h*M+d*A,r[7]=c*g+h*y+d*x,r[2]=u*v+f*_+p*T,r[5]=u*m+f*M+p*A,r[8]=u*g+f*y+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+n*r*c-n*o*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*o-a*c,u=a*l-h*r,f=c*r-o*l,p=e*d+i*u+n*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=d*v,t[1]=(n*c-h*i)*v,t[2]=(a*i-n*o)*v,t[3]=u*v,t[4]=(h*e-n*l)*v,t[5]=(n*r-a*e)*v,t[6]=f*v,t[7]=(i*l-c*e)*v,t[8]=(o*e-i*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-n*c,n*l,-n*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return kr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(yc.makeScale(t,e)),this}rotate(t){return kr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(yc.makeRotation(-t)),this}translate(t,e){return kr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(yc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},yc=new Xt,bu=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mu=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function N0(){let s={enabled:!0,workingColorSpace:Gr,spaces:{},convert:function(n,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Me&&(n.r=Bn(n.r),n.g=Bn(n.g),n.b=Bn(n.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Me&&(n.r=er(n.r),n.g=er(n.g),n.b=er(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===un?Hr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,o){return n.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Gr]:{primaries:t,whitePoint:i,transfer:Hr,toXYZ:bu,fromXYZ:Mu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Fi},outputColorSpaceConfig:{drawingBufferColorSpace:Fi}},[Fi]:{primaries:t,whitePoint:i,transfer:Me,toXYZ:bu,fromXYZ:Mu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Fi}}}),s}var he=N0();function Bn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function er(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ks,_a=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ks===void 0&&(ks=nr("canvas")),ks.width=t.width,ks.height=t.height;let n=ks.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=ks}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=nr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let o=0;o<r.length;o++)r[o]=Bn(r[o]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Bn(e[i]/255)*255):e[i]=Bn(e[i]);return{data:e,width:t.width,height:t.height}}else return Zt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},U0=0,rr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:U0++}),this.uuid=fo(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let o=0,a=n.length;o<a;o++)n[o].isDataTexture?r.push(bc(n[o].image)):r.push(bc(n[o]))}else r=bc(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function bc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?_a.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Zt("Texture: Unable to serialize Texture."),{})}var F0=0,Mc=new q,wi=class s extends Sn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=ji,n=ji,r=ke,o=zi,a=ki,l=Ai,c=s.DEFAULT_ANISOTROPY,h=un){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=fo(),this.name="",this.source=new rr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ue(0,0),this.repeat=new ue(1,1),this.center=new ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Mc).x}get height(){return this.source.getSize(Mc).y}get depth(){return this.source.getSize(Mc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Zt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Zt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ah)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ir:t.x=t.x-Math.floor(t.x);break;case ji:t.x=t.x<0?0:1;break;case ga:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ir:t.y=t.y-Math.floor(t.y);break;case ji:t.y=t.y<0?0:1;break;case ga:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};wi.DEFAULT_IMAGE=null;wi.DEFAULT_MAPPING=ah;wi.DEFAULT_ANISOTROPY=1;var de=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*n+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*n+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*n+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*n+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],v=l[2],m=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,y=(f+1)/2,T=(g+1)/2,A=(h+u)/4,x=(d+v)/4,b=(p+m)/4;return M>y&&M>T?M<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(M),n=A/i,r=x/i):y>T?y<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(y),i=A/n,r=b/n):T<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(T),i=x/r,n=b/r),this.set(i,n,r,e),this}let _=Math.sqrt((m-p)*(m-p)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(d-v)/_,this.z=(u-h)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this.w=re(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this.w=re(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(re(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ya=class extends Sn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ke,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new wi({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:ke,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new rr(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ie=class extends ya{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},qr=class extends wi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ai,this.minFilter=ai,this.wrapR=ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var or=class extends wi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ai,this.minFilter=ai,this.wrapR=ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Rt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,o,a,l,c,h,d,u,f,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c,h,d,u,f,p,v,m)}set(t,e,i,n,r,o,a,l,c,h,d,u,f,p,v,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/Vs.setFromMatrixColumn(t,0).length(),r=1/Vs.setFromMatrixColumn(t,1).length(),o=1/Vs.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=o*h,f=o*d,p=a*h,v=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=u-v*c,e[9]=-a*l,e[2]=v-u*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*h,f=l*d,p=c*h,v=c*d;e[0]=u+v*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=f*a-p,e[6]=v+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*h,f=l*d,p=c*h,v=c*d;e[0]=u-v*a,e[4]=-o*d,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*h,e[9]=v-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*h,f=o*d,p=a*h,v=a*d;e[0]=l*h,e[4]=p*c-f,e[8]=u*c+v,e[1]=l*d,e[5]=v*c+u,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,f=o*c,p=a*l,v=a*c;e[0]=l*h,e[4]=v-u*d,e[8]=p*d+f,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*d+p,e[10]=u-v*d}else if(t.order==="XZY"){let u=o*l,f=o*c,p=a*l,v=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+v,e[5]=o*h,e[9]=f*d-p,e[2]=p*d-f,e[6]=a*h,e[10]=v*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(O0,t,B0)}lookAt(t,e,i){let n=this.elements;return Ni.subVectors(t,e),Ni.lengthSq()===0&&(Ni.z=1),Ni.normalize(),Kn.crossVectors(i,Ni),Kn.lengthSq()===0&&(Math.abs(i.z)===1?Ni.x+=1e-4:Ni.z+=1e-4,Ni.normalize(),Kn.crossVectors(i,Ni)),Kn.normalize(),zo.crossVectors(Ni,Kn),n[0]=Kn.x,n[4]=zo.x,n[8]=Ni.x,n[1]=Kn.y,n[5]=zo.y,n[9]=Ni.y,n[2]=Kn.z,n[6]=zo.z,n[10]=Ni.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],f=i[13],p=i[2],v=i[6],m=i[10],g=i[14],_=i[3],M=i[7],y=i[11],T=i[15],A=n[0],x=n[4],b=n[8],P=n[12],E=n[1],I=n[5],D=n[9],O=n[13],R=n[2],B=n[6],W=n[10],z=n[14],Q=n[3],X=n[7],J=n[11],nt=n[15];return r[0]=o*A+a*E+l*R+c*Q,r[4]=o*x+a*I+l*B+c*X,r[8]=o*b+a*D+l*W+c*J,r[12]=o*P+a*O+l*z+c*nt,r[1]=h*A+d*E+u*R+f*Q,r[5]=h*x+d*I+u*B+f*X,r[9]=h*b+d*D+u*W+f*J,r[13]=h*P+d*O+u*z+f*nt,r[2]=p*A+v*E+m*R+g*Q,r[6]=p*x+v*I+m*B+g*X,r[10]=p*b+v*D+m*W+g*J,r[14]=p*P+v*O+m*z+g*nt,r[3]=_*A+M*E+y*R+T*Q,r[7]=_*x+M*I+y*B+T*X,r[11]=_*b+M*D+y*W+T*J,r[15]=_*P+M*O+y*z+T*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],p=t[3],v=t[7],m=t[11],g=t[15],_=l*f-c*u,M=a*f-c*d,y=a*u-l*d,T=o*f-c*h,A=o*u-l*h,x=o*d-a*h;return e*(v*_-m*M+g*y)-i*(p*_-m*T+g*A)+n*(p*M-v*T+g*x)-r*(p*y-v*A+m*x)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-i*(r*h-a*l)+n*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],p=t[12],v=t[13],m=t[14],g=t[15],_=e*a-i*o,M=e*l-n*o,y=e*c-r*o,T=i*l-n*a,A=i*c-r*a,x=n*c-r*l,b=h*v-d*p,P=h*m-u*p,E=h*g-f*p,I=d*m-u*v,D=d*g-f*v,O=u*g-f*m,R=_*O-M*D+y*I+T*E-A*P+x*b;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/R;return t[0]=(a*O-l*D+c*I)*B,t[1]=(n*D-i*O-r*I)*B,t[2]=(v*x-m*A+g*T)*B,t[3]=(u*A-d*x-f*T)*B,t[4]=(l*E-o*O-c*P)*B,t[5]=(e*O-n*E+r*P)*B,t[6]=(m*y-p*x-g*M)*B,t[7]=(h*x-u*y+f*M)*B,t[8]=(o*D-a*E+c*b)*B,t[9]=(i*E-e*D-r*b)*B,t[10]=(p*A-v*y+g*_)*B,t[11]=(d*y-h*A-f*_)*B,t[12]=(a*P-o*I-l*b)*B,t[13]=(e*I-i*P+n*b)*B,t[14]=(v*M-p*T-m*_)*B,t[15]=(h*T-d*M+u*_)*B,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-n*l,c*l+n*a,0,c*a+n*l,h*a+i,h*l-n*o,0,c*l-n*a,h*l+n*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,o){return this.set(1,i,r,0,t,1,o,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,d=a+a,u=r*c,f=r*h,p=r*d,v=o*h,m=o*d,g=a*d,_=l*c,M=l*h,y=l*d,T=i.x,A=i.y,x=i.z;return n[0]=(1-(v+g))*T,n[1]=(f+y)*T,n[2]=(p-M)*T,n[3]=0,n[4]=(f-y)*A,n[5]=(1-(u+g))*A,n[6]=(m+_)*A,n[7]=0,n[8]=(p+M)*x,n[9]=(m-_)*x,n[10]=(1-(u+v))*x,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=Vs.set(n[0],n[1],n[2]).length(),a=Vs.set(n[4],n[5],n[6]).length(),l=Vs.set(n[8],n[9],n[10]).length();r<0&&(o=-o),an.copy(this);let c=1/o,h=1/a,d=1/l;return an.elements[0]*=c,an.elements[1]*=c,an.elements[2]*=c,an.elements[4]*=h,an.elements[5]*=h,an.elements[6]*=h,an.elements[8]*=d,an.elements[9]*=d,an.elements[10]*=d,e.setFromRotationMatrix(an),i.x=o,i.y=a,i.z=l,this}makePerspective(t,e,i,n,r,o,a=Qi,l=!1){let c=this.elements,h=2*r/(e-t),d=2*r/(i-n),u=(e+t)/(e-t),f=(i+n)/(i-n),p,v;if(l)p=r/(o-r),v=o*r/(o-r);else if(a===Qi)p=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Wr)p=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,o,a=Qi,l=!1){let c=this.elements,h=2/(e-t),d=2/(i-n),u=-(e+t)/(e-t),f=-(i+n)/(i-n),p,v;if(l)p=1/(o-r),v=o/(o-r);else if(a===Qi)p=-2/(o-r),v=-(o+r)/(o-r);else if(a===Wr)p=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Vs=new q,an=new Rt,O0=new q(0,0,0),B0=new q(1,1,1),Kn=new q,zo=new q,Ni=new q,Su=new Rt,wu=new Pe,is=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],o=n[4],a=n[8],l=n[1],c=n[5],h=n[9],d=n[2],u=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-re(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(re(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-re(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(re(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Zt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Su.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Su,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return wu.setFromEuler(this),this.setFromQuaternion(wu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};is.DEFAULT_ORDER="XYZ";var Xr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},z0=0,Tu=new q,Gs=new Pe,Dn=new Rt,ko=new q,Nr=new q,k0=new q,V0=new Pe,Au=new q(1,0,0),Eu=new q(0,1,0),Cu=new q(0,0,1),Ru={type:"added"},G0={type:"removed"},Hs={type:"childadded",child:null},Sc={type:"childremoved",child:null},tn=class s extends Sn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:z0++}),this.uuid=fo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new q,e=new is,i=new Pe,n=new q(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Rt},normalMatrix:{value:new Xt}}),this.matrix=new Rt,this.matrixWorld=new Rt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Xr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.multiply(Gs),this}rotateOnWorldAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.premultiply(Gs),this}rotateX(t){return this.rotateOnAxis(Au,t)}rotateY(t){return this.rotateOnAxis(Eu,t)}rotateZ(t){return this.rotateOnAxis(Cu,t)}translateOnAxis(t,e){return Tu.copy(t).applyQuaternion(this.quaternion),this.position.add(Tu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Au,t)}translateY(t){return this.translateOnAxis(Eu,t)}translateZ(t){return this.translateOnAxis(Cu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ko.copy(t):ko.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),Nr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(Nr,ko,this.up):Dn.lookAt(ko,Nr,this.up),this.quaternion.setFromRotationMatrix(Dn),n&&(Dn.extractRotation(n.matrixWorld),Gs.setFromRotationMatrix(Dn),this.quaternion.premultiply(Gs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ru),Hs.child=t,this.dispatchEvent(Hs),Hs.child=null):Kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(G0),Sc.child=t,this.dispatchEvent(Sc),Sc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Dn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Dn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ru),Hs.child=t,this.dispatchEvent(Hs),Hs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Nr,t,k0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Nr,V0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(a=>({...a})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));n.material=a}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let a=0;a<this.children.length;a++)n.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];n.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),d=o(t.shapes),u=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=n,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};tn.DEFAULT_UP=new q(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _i=class extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},H0={type:"move"},ar=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _i,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _i,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _i,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,i),g=this._getHandJoint(c,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(a.matrix.fromArray(n.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,n.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(n.linearVelocity)):a.hasLinearVelocity=!1,n.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(n.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(H0)))}return a!==null&&(a.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new _i;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},Rd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$n={h:0,s:0,l:0},Vo={h:0,s:0,l:0};function wc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var xe=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Fi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,he.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=he.workingColorSpace){return this.r=t,this.g=e,this.b=i,he.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=he.workingColorSpace){if(t=I0(t,1),e=re(e,0,1),i=re(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=wc(o,r,t+1/3),this.g=wc(o,r,t),this.b=wc(o,r,t-1/3)}return he.colorSpaceToWorking(this,n),this}setStyle(t,e=Fi){function i(r){r!==void 0&&parseFloat(r)<1&&Zt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=n[1],a=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Zt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Zt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Fi){let i=Rd[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Zt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Bn(t.r),this.g=Bn(t.g),this.b=Bn(t.b),this}copyLinearToSRGB(t){return this.r=er(t.r),this.g=er(t.g),this.b=er(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Fi){return he.workingToColorSpace(vi.copy(this),t),Math.round(re(vi.r*255,0,255))*65536+Math.round(re(vi.g*255,0,255))*256+Math.round(re(vi.b*255,0,255))}getHexString(t=Fi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=he.workingColorSpace){he.workingToColorSpace(vi.copy(this),e);let i=vi.r,n=vi.g,r=vi.b,o=Math.max(i,n,r),a=Math.min(i,n,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(n-r)/d+(n<r?6:0);break;case n:l=(r-i)/d+2;break;case r:l=(i-n)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=he.workingColorSpace){return he.workingToColorSpace(vi.copy(this),e),t.r=vi.r,t.g=vi.g,t.b=vi.b,t}getStyle(t=Fi){he.workingToColorSpace(vi.copy(this),t);let e=vi.r,i=vi.g,n=vi.b;return t!==Fi?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL($n),this.setHSL($n.h+t,$n.s+e,$n.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL($n),t.getHSL(Vo);let i=vc($n.h,Vo.h,e),n=vc($n.s,Vo.s,e),r=vc($n.l,Vo.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vi=new xe;xe.NAMES=Rd;var Yr=class extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new is,this.environmentIntensity=1,this.environmentRotation=new is,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ln=new q,Nn=new q,Tc=new q,Un=new q,Ws=new q,qs=new q,Pu=new q,Ac=new q,Ec=new q,Cc=new q,Rc=new de,Pc=new de,Ic=new de,Mn=class s{constructor(t=new q,e=new q,i=new q){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),ln.subVectors(t,e),n.cross(ln);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){ln.subVectors(n,e),Nn.subVectors(i,e),Tc.subVectors(t,e);let o=ln.dot(ln),a=ln.dot(Nn),l=ln.dot(Tc),c=Nn.dot(Nn),h=Nn.dot(Tc),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-a*h)*u,p=(o*h-a*l)*u;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(t,e,i,n,r,o,a,l){return this.getBarycoord(t,e,i,n,Un)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Un.x),l.addScaledVector(o,Un.y),l.addScaledVector(a,Un.z),l)}static getInterpolatedAttribute(t,e,i,n,r,o){return Rc.setScalar(0),Pc.setScalar(0),Ic.setScalar(0),Rc.fromBufferAttribute(t,e),Pc.fromBufferAttribute(t,i),Ic.fromBufferAttribute(t,n),o.setScalar(0),o.addScaledVector(Rc,r.x),o.addScaledVector(Pc,r.y),o.addScaledVector(Ic,r.z),o}static isFrontFacing(t,e,i,n){return ln.subVectors(i,e),Nn.subVectors(t,e),ln.cross(Nn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ln.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),ln.cross(Nn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,o,a;Ws.subVectors(n,i),qs.subVectors(r,i),Ac.subVectors(t,i);let l=Ws.dot(Ac),c=qs.dot(Ac);if(l<=0&&c<=0)return e.copy(i);Ec.subVectors(t,n);let h=Ws.dot(Ec),d=qs.dot(Ec);if(h>=0&&d<=h)return e.copy(n);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(i).addScaledVector(Ws,o);Cc.subVectors(t,r);let f=Ws.dot(Cc),p=qs.dot(Cc);if(p>=0&&f<=p)return e.copy(r);let v=f*c-l*p;if(v<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(i).addScaledVector(qs,a);let m=h*p-f*d;if(m<=0&&d-h>=0&&f-p>=0)return Pu.subVectors(r,n),a=(d-h)/(d-h+(f-p)),e.copy(n).addScaledVector(Pu,a);let g=1/(m+v+u);return o=v*g,a=u*g,e.copy(i).addScaledVector(Ws,o).addScaledVector(qs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},wn=class{constructor(t=new q(1/0,1/0,1/0),e=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(cn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(cn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=cn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,cn):cn.fromBufferAttribute(r,o),cn.applyMatrix4(t.matrixWorld),this.expandByPoint(cn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Go.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Go.copy(i.boundingBox)),Go.applyMatrix4(t.matrixWorld),this.union(Go)}let n=t.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,cn),cn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ur),Ho.subVectors(this.max,Ur),Xs.subVectors(t.a,Ur),Ys.subVectors(t.b,Ur),Zs.subVectors(t.c,Ur),jn.subVectors(Ys,Xs),Qn.subVectors(Zs,Ys),_s.subVectors(Xs,Zs);let e=[0,-jn.z,jn.y,0,-Qn.z,Qn.y,0,-_s.z,_s.y,jn.z,0,-jn.x,Qn.z,0,-Qn.x,_s.z,0,-_s.x,-jn.y,jn.x,0,-Qn.y,Qn.x,0,-_s.y,_s.x,0];return!Lc(e,Xs,Ys,Zs,Ho)||(e=[1,0,0,0,1,0,0,0,1],!Lc(e,Xs,Ys,Zs,Ho))?!1:(Wo.crossVectors(jn,Qn),e=[Wo.x,Wo.y,Wo.z],Lc(e,Xs,Ys,Zs,Ho))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,cn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(cn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Fn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Fn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Fn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Fn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Fn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Fn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Fn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Fn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Fn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Fn=[new q,new q,new q,new q,new q,new q,new q,new q],cn=new q,Go=new wn,Xs=new q,Ys=new q,Zs=new q,jn=new q,Qn=new q,_s=new q,Ur=new q,Ho=new q,Wo=new q,ys=new q;function Lc(s,t,e,i,n){for(let r=0,o=s.length-3;r<=o;r+=3){ys.fromArray(s,r);let a=n.x*Math.abs(ys.x)+n.y*Math.abs(ys.y)+n.z*Math.abs(ys.z),l=t.dot(ys),c=e.dot(ys),h=i.dot(ys);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Ye=new q,qo=new ue,W0=0,ui=class extends Sn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:W0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Sd,this.updateRanges=[],this.gpuType=en,this.version=0,this._normalizationScale=t!==void 0?_h(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)qo.fromBufferAttribute(this,e),qo.applyMatrix3(t),this.setXY(e,qo.x,qo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ye.fromBufferAttribute(this,e),Ye.applyMatrix3(t),this.setXYZ(e,Ye.x,Ye.y,Ye.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ye.fromBufferAttribute(this,e),Ye.applyMatrix4(t),this.setXYZ(e,Ye.x,Ye.y,Ye.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ye.fromBufferAttribute(this,e),Ye.applyNormalMatrix(t),this.setXYZ(e,Ye.x,Ye.y,Ye.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ye.fromBufferAttribute(this,e),Ye.transformDirection(t),this.setXYZ(e,Ye.x,Ye.y,Ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):L0(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):D0(t,this.array)}};var Zr=class extends ui{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Jr=class extends ui{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Ke=class extends ui{constructor(t,e,i){super(new Float32Array(t),e,i)}},q0=new wn,Fr=new q,Dc=new q,ns=class{constructor(t=new q,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):q0.setFromPoints(t).getCenter(i);let n=0;for(let r=0,o=t.length;r<o;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fr.subVectors(t,this.center);let e=Fr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Fr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Dc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fr.copy(t.center).add(Dc)),this.expandByPoint(Fr.copy(t.center).sub(Dc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},X0=0,$i=new Rt,Nc=new tn,Js=new q,Ui=new wn,Or=new wn,ri=new q,Ti=class s extends Sn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:X0++}),this.uuid=fo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(R0(t)?Jr:Zr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Xt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return $i.makeRotationFromQuaternion(t),this.applyMatrix4($i),this}rotateX(t){return $i.makeRotationX(t),this.applyMatrix4($i),this}rotateY(t){return $i.makeRotationY(t),this.applyMatrix4($i),this}rotateZ(t){return $i.makeRotationZ(t),this.applyMatrix4($i),this}translate(t,e,i){return $i.makeTranslation(t,e,i),this.applyMatrix4($i),this}scale(t,e,i){return $i.makeScale(t,e,i),this.applyMatrix4($i),this}lookAt(t){return Nc.lookAt(t),Nc.updateMatrix(),this.applyMatrix4(Nc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Js).negate(),this.translate(Js.x,Js.y,Js.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let o=t[n];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ke(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Zt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];Ui.setFromBufferAttribute(r),this.morphTargetsRelative?(ri.addVectors(this.boundingBox.min,Ui.min),this.boundingBox.expandByPoint(ri),ri.addVectors(this.boundingBox.max,Ui.max),this.boundingBox.expandByPoint(ri)):(this.boundingBox.expandByPoint(Ui.min),this.boundingBox.expandByPoint(Ui.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ns);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new q,1/0);return}if(t){let i=this.boundingSphere.center;if(Ui.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Or.setFromBufferAttribute(a),this.morphTargetsRelative?(ri.addVectors(Ui.min,Or.min),Ui.expandByPoint(ri),ri.addVectors(Ui.max,Or.max),Ui.expandByPoint(ri)):(Ui.expandByPoint(Or.min),Ui.expandByPoint(Or.max))}Ui.getCenter(i);let n=0;for(let r=0,o=t.count;r<o;r++)ri.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(ri));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)ri.fromBufferAttribute(a,c),l&&(Js.fromBufferAttribute(t,c),ri.add(Js)),n=Math.max(n,i.distanceToSquared(ri))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new ui(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let P=0;P<i.count;P++)a[P]=new q,l[P]=new q;let h=new q,d=new q,u=new q,f=new ue,p=new ue,v=new ue,m=new q,g=new q;function _(P,E,I){c[P]=c[E]=c[I]=1,h.fromBufferAttribute(i,P),d.fromBufferAttribute(i,E),u.fromBufferAttribute(i,I),f.fromBufferAttribute(r,P),p.fromBufferAttribute(r,E),v.fromBufferAttribute(r,I),d.sub(h),u.sub(h),p.sub(f),v.sub(f);let D=1/(p.x*v.y-v.x*p.y);isFinite(D)&&(m.copy(d).multiplyScalar(v.y).addScaledVector(u,-p.y).multiplyScalar(D),g.copy(u).multiplyScalar(p.x).addScaledVector(d,-v.x).multiplyScalar(D),a[P].add(m),a[E].add(m),a[I].add(m),l[P].add(g),l[E].add(g),l[I].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let P=0,E=M.length;P<E;++P){let I=M[P],D=I.start,O=I.count;for(let R=D,B=D+O;R<B;R+=3)_(t.getX(R+0),t.getX(R+1),t.getX(R+2))}let y=new q,T=new q,A=new q,x=new q;function b(P){A.fromBufferAttribute(n,P),x.copy(A);let E=a[P];y.copy(E),y.sub(A.multiplyScalar(A.dot(E))).normalize(),T.crossVectors(x,E);let D=T.dot(l[P])<0?-1:1;o.setXYZW(P,y.x,y.y,y.z,D)}for(let P=0,E=i.count;P<E;++P)c[P]&&b(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ui(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);let n=new q,r=new q,o=new q,a=new q,l=new q,c=new q,h=new q,d=new q;if(t)for(let u=0,f=t.count;u<f;u+=3){let p=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);n.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,m),h.subVectors(o,r),d.subVectors(n,r),h.cross(d),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)n.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),d.subVectors(n,r),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)ri.fromBufferAttribute(t,e),ri.normalize(),t.setXYZ(e,ri.x,ri.y,ri.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h),f=0,p=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*h;for(let g=0;g<h;g++)u[p++]=c[f++]}return new ui(u,h,d)}if(this.index===null)return Zt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let a in n){let l=n[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=t(u,i);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Uc=new q,Y0=new q,Z0=new Xt,Oi=class{constructor(t=new q(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Uc.subVectors(i,e).cross(Y0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Uc),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Z0.getNormalMatrix(t),n=this.coplanarPoint(Uc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},J0=0,Ss=class extends Sn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:J0++}),this.uuid=fo(),this.name="",this.type="Material",this.blending=ur,this.side=ls,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$c,this.blendDst=jc,this.blendEquation=Rs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new xe(0,0,0),this.blendAlpha=0,this.depthFunc=es,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=aa,this.stencilZFail=aa,this.stencilZPass=aa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Zt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Zt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=n(t.textures),o=n(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new xe().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Oi().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ue().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ue().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var On=new q,Fc=new q,Xo=new q,Yo=new q,ba=class{constructor(t=new q,e=new q(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,On)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=On.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(On.copy(this.origin).addScaledVector(this.direction,e),On.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Fc.copy(t).add(e).multiplyScalar(.5),Xo.copy(e).sub(t).normalize(),Yo.copy(this.origin).sub(Fc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Xo),a=Yo.dot(this.direction),l=-Yo.dot(Xo),c=Yo.lengthSq(),h=Math.abs(1-o*o),d,u,f,p;if(h>0)if(d=o*l-a,u=o*a-l,p=r*h,d>=0)if(u>=-p)if(u<=p){let v=1/h;d*=v,u*=v,f=d*(d+o*u+2*a)+u*(o*d+u+2*l)+c}else u=r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;else u<=-p?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=p?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),n&&n.copy(Fc).addScaledVector(Xo,u),f}intersectSphere(t,e){if(t.radius<0)return null;On.subVectors(t.center,this.origin);let i=On.dot(this.direction),n=On.dot(On)-i*i,r=t.radius*t.radius;if(n>r)return null;let o=Math.sqrt(r-n),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,n=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,n=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),i>o||r>n||((r>i||isNaN(i))&&(i=r),(o<n||isNaN(n))&&(n=o),d>=0?(a=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),i>l||a>n)||((a>i||i!==i)&&(i=a),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,On)!==null}intersectTriangle(t,e,i,n,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,d=t.x-o.x,u=t.y-o.y,f=t.z-o.z,p=e.x-o.x,v=e.y-o.y,m=e.z-o.z,g=i.x-o.x,_=i.y-o.y,M=i.z-o.z,y=Math.abs(l),T=Math.abs(c),A=Math.abs(h),x,b,P,E,I,D,O,R,B,W,z,Q;if(y>=T&&y>=A?(P=l,D=d,B=p,Q=g,l>=0?(x=c,b=h,E=u,I=f,O=v,R=m,W=_,z=M):(x=h,b=c,E=f,I=u,O=m,R=v,W=M,z=_)):T>=A?(P=c,D=u,B=v,Q=_,c>=0?(x=h,b=l,E=f,I=d,O=m,R=p,W=M,z=g):(x=l,b=h,E=d,I=f,O=p,R=m,W=g,z=M)):(P=h,D=f,B=m,Q=M,h>=0?(x=l,b=c,E=d,I=u,O=p,R=v,W=g,z=_):(x=c,b=l,E=u,I=d,O=v,R=p,W=_,z=g)),P===0)return null;let X=x/P,J=b/P,nt=1/P,Ct=E-X*D,Ht=I-J*D,K=O-X*B,wt=R-J*B,Dt=W-X*Q,Wt=z-J*Q,Tt=Dt*wt-Wt*K,Qt=Ct*Wt-Ht*Dt,qe=K*Ht-wt*Ct;if(n){if(Tt<0||Qt<0||qe<0)return null}else if((Tt<0||Qt<0||qe<0)&&(Tt>0||Qt>0||qe>0))return null;let Jt=Tt+Qt+qe;if(Jt===0)return null;let Se=nt*(Tt*D+Qt*B+qe*Q);return(Jt>0?Se<0:Se>0)?null:this.at(Se/Jt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},lr=class extends Ss{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new is,this.combine=Qc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Iu=new Rt,bs=new ba,Zo=new ns,Lu=new q,Jo=new q,Ko=new q,$o=new q,Oc=new q,jo=new q,Du=new q,Qo=new q,Le=class extends tn{constructor(t=new Ti,e=new lr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let a=this.morphTargetInfluences;if(r&&a){jo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(Oc.fromBufferAttribute(d,t),o?jo.addScaledVector(Oc,h):jo.addScaledVector(Oc.sub(e),h))}e.add(jo)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Zo.copy(i.boundingSphere),Zo.applyMatrix4(r),bs.copy(t.ray).recast(t.near),!(Zo.containsPoint(bs.origin)===!1&&(bs.intersectSphere(Zo,Lu)===null||bs.origin.distanceToSquared(Lu)>(t.far-t.near)**2))&&(Iu.copy(r).invert(),bs.copy(t.ray).applyMatrix4(Iu),!(i.boundingBox!==null&&bs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,bs)))}_computeIntersections(t,e,i){let n,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o[m.materialIndex],_=Math.max(m.start,f.start),M=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=_,T=M;y<T;y+=3){let A=a.getX(y),x=a.getX(y+1),b=a.getX(y+2);n=ta(this,g,t,i,c,h,d,A,x,b),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=p,g=v;m<g;m+=3){let _=a.getX(m),M=a.getX(m+1),y=a.getX(m+2);n=ta(this,o,t,i,c,h,d,_,M,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o[m.materialIndex],_=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let y=_,T=M;y<T;y+=3){let A=y,x=y+1,b=y+2;n=ta(this,g,t,i,c,h,d,A,x,b),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let m=p,g=v;m<g;m+=3){let _=m,M=m+1,y=m+2;n=ta(this,o,t,i,c,h,d,_,M,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function K0(s,t,e,i,n,r,o,a){let l;if(t.side===fi?l=i.intersectTriangle(o,r,n,!0,a):l=i.intersectTriangle(n,r,o,t.side===ls,a),l===null)return null;Qo.copy(a),Qo.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Qo);return c<e.near||c>e.far?null:{distance:c,point:Qo.clone(),object:s}}function ta(s,t,e,i,n,r,o,a,l,c){s.getVertexPosition(a,Jo),s.getVertexPosition(l,Ko),s.getVertexPosition(c,$o);let h=K0(s,t,e,i,Jo,Ko,$o,Du);if(h){let d=new q;Mn.getBarycoord(Du,Jo,Ko,$o,d),n&&(h.uv=Mn.getInterpolatedAttribute(n,a,l,c,d,new ue)),r&&(h.uv1=Mn.getInterpolatedAttribute(r,a,l,c,d,new ue)),o&&(h.normal=Mn.getInterpolatedAttribute(o,a,l,c,d,new q),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new q,materialIndex:0};Mn.getNormal(Jo,Ko,$o,u.normal),h.face=u,h.barycoord=d}return h}var ws=class extends wi{constructor(t=null,e=1,i=1,n,r,o,a,l,c=ai,h=ai,d,u){super(null,o,a,l,c,h,n,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Kr=class extends ui{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ks=new Rt,Nu=new Rt,ea=[],Uu=new wn,$0=new Rt,Br=new Le,zr=new ns,Ts=class extends Le{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Kr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,$0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new wn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ks),Uu.copy(t.boundingBox).applyMatrix4(Ks),this.boundingBox.union(Uu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ns),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ks),zr.copy(t.boundingSphere).applyMatrix4(Ks),this.boundingSphere.union(zr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=n[o+a]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(Br.geometry=this.geometry,Br.material=this.material,Br.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zr.copy(this.boundingSphere),zr.applyMatrix4(i),t.ray.intersectsSphere(zr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Ks),Nu.multiplyMatrices(i,Ks),Br.matrixWorld=Nu,Br.raycast(t,ea);for(let o=0,a=ea.length;o<a;o++){let l=ea[o];l.instanceId=r,l.object=this,e.push(l)}ea.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Kr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new ws(new Float32Array(n*this.count),n,this.count,En,en));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=n*t;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ms=new ns,j0=new ue(.5,.5),ia=new q,As=class{constructor(t=new Oi,e=new Oi,i=new Oi,n=new Oi,r=new Oi,o=new Oi){this.planes=[t,e,i,n,r,o]}set(t,e,i,n,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(n),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Qi,i=!1){let n=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],v=r[9],m=r[10],g=r[11],_=r[12],M=r[13],y=r[14],T=r[15];if(n[0].setComponents(c-o,f-h,g-p,T-_).normalize(),n[1].setComponents(c+o,f+h,g+p,T+_).normalize(),n[2].setComponents(c+a,f+d,g+v,T+M).normalize(),n[3].setComponents(c-a,f-d,g-v,T-M).normalize(),i)n[4].setComponents(l,u,m,y).normalize(),n[5].setComponents(c-l,f-u,g-m,T-y).normalize();else if(n[4].setComponents(c-l,f-u,g-m,T-y).normalize(),e===Qi)n[5].setComponents(c+l,f+u,g+m,T+y).normalize();else if(e===Wr)n[5].setComponents(l,u,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ms.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ms.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ms)}intersectsSprite(t){Ms.center.set(0,0,0);let e=j0.distanceTo(t.center);return Ms.radius=.7071067811865476+e,Ms.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ms)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(ia.x=n.normal.x>0?t.max.x:t.min.x,ia.y=n.normal.y>0?t.max.y:t.min.y,ia.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(ia)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Fu=new Rt,Ma=class s{constructor(){this.coordinateSystem=Qi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];Fu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new As),i[n].setFromProjectionMatrix(Fu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new As),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var $r=class extends wi{constructor(t=[],e=Ps,i,n,r,o,a,l,c,h){super(t,e,i,n,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var di=class extends wi{constructor(t,e,i=$e,n,r,o,a=ai,l=ai,c,h=zn,d=1){if(h!==zn&&h!==Gn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:d};super(u,n,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new rr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},jr=class extends di{constructor(t,e=$e,i=Ps,n,r,o=ai,a=ai,l,c=zn){let h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,i,n,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Qr=class extends wi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ss=class s extends Ti{constructor(t=1,e=1,i=1,n=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:o};let a=this;n=Math.floor(n),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],u=0,f=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,n,o,2),p("x","z","y",1,-1,t,i,-e,n,o,3),p("x","y","z",1,-1,t,e,i,n,r,4),p("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Ke(c,3)),this.setAttribute("normal",new Ke(h,3)),this.setAttribute("uv",new Ke(d,2));function p(v,m,g,_,M,y,T,A,x,b,P){let E=y/x,I=T/b,D=y/2,O=T/2,R=A/2,B=x+1,W=b+1,z=0,Q=0,X=new q;for(let J=0;J<W;J++){let nt=J*I-O;for(let Ct=0;Ct<B;Ct++){let Ht=Ct*E-D;X[v]=Ht*_,X[m]=nt*M,X[g]=R,c.push(X.x,X.y,X.z),X[v]=0,X[m]=0,X[g]=A>0?1:-1,h.push(X.x,X.y,X.z),d.push(Ct/x),d.push(1-J/b),z+=1}}for(let J=0;J<b;J++)for(let nt=0;nt<x;nt++){let Ct=u+nt+B*J,Ht=u+nt+B*(J+1),K=u+(nt+1)+B*(J+1),wt=u+(nt+1)+B*J;l.push(Ct,Ht,wt),l.push(Ht,K,wt),Q+=6}a.addGroup(f,Q,P),f+=Q,u+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Sa=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Zt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(n=Math.floor(a+(l-a)/2),c=i[n]-o,c<0)a=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===o)return n/(r-1);let h=i[n],u=i[n+1]-h,f=(o-h)/u;return(n+f)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let o=this.getPoint(n),a=this.getPoint(r),l=e||(o.isVector2?new ue:new q);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new q,n=[],r=[],o=[],a=new q,l=new Rt;for(let f=0;f<=t;f++){let p=f/t;n[f]=this.getTangentAt(p,new q)}r[0]=new q,o[0]=new q;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),d=Math.abs(n[0].y),u=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),u<=c&&i.set(0,0,1),a.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],a),o[0].crossVectors(n[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(n[f-1],n[f]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(re(n[f-1].dot(n[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,p))}o[f].crossVectors(n[f],r[f])}if(e===!0){let f=Math.acos(re(r[0].dot(r[t]),-1,1));f/=t,n[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(n[p],f*p)),o[p].crossVectors(n[p],r[p])}return{tangents:n,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function yh(){let s=0,t=0,e=0,i=0;function n(r,o,a,l){s=r,t=a,e=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){n(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,d){let u=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+d)+(l-a)/d;u*=h,f*=h,n(o,a,u,f)},calc:function(r){let o=r*r,a=o*r;return s+t*r+e*o+i*a}}}var Ou=new q,Bu=new q,Bc=new yh,zc=new yh,kc=new yh,to=class extends Sa{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new q){let i=e,n=this.points,r=n.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=n[(a-1)%r]:(Bu.subVectors(n[0],n[1]).add(n[0]),c=Bu);let d=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?h=n[(a+2)%r]:(Ou.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=Ou),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(h),f);v<1e-4&&(v=1),p<1e-4&&(p=v),m<1e-4&&(m=v),Bc.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,p,v,m),zc.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,p,v,m),kc.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,p,v,m)}else this.curveType==="catmullrom"&&(Bc.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),zc.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),kc.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return i.set(Bc.calc(l),zc.calc(l),kc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new q().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var Tn=class s extends Ti{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(n),c=a+1,h=l+1,d=t/a,u=e/l,f=[],p=[],v=[],m=[];for(let g=0;g<h;g++){let _=g*u-o;for(let M=0;M<c;M++){let y=M*d-r;p.push(y,-_,0),v.push(0,0,1),m.push(M/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let _=0;_<a;_++){let M=_+c*g,y=_+c*(g+1),T=_+1+c*(g+1),A=_+1+c*g;f.push(M,y,A),f.push(y,T,A)}this.setIndex(f),this.setAttribute("position",new Ke(p,3)),this.setAttribute("normal",new Ke(v,3)),this.setAttribute("uv",new Ke(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var eo=class s extends Ti{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new q,u=new q,f=[],p=[],v=[],m=[];for(let g=0;g<=i;g++){let _=[],M=g/i,y=o+M*a,T=t*Math.cos(y),A=Math.sqrt(t*t-T*T),x=0;g===0&&o===0?x=.5/e:g===i&&l===Math.PI&&(x=-.5/e);for(let b=0;b<=e;b++){let P=b/e,E=n+P*r;d.x=-A*Math.cos(E),d.y=T,d.z=A*Math.sin(E),p.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),m.push(P+x,1-M),_.push(c++)}h.push(_)}for(let g=0;g<i;g++)for(let _=0;_<e;_++){let M=h[g][_+1],y=h[g][_],T=h[g+1][_],A=h[g+1][_+1];(g!==0||o>0)&&f.push(M,y,A),(g!==i-1||l<Math.PI)&&f.push(y,T,A)}this.setIndex(f),this.setAttribute("position",new Ke(p,3)),this.setAttribute("normal",new Ke(v,3)),this.setAttribute("uv",new Ke(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Ds(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(zu(n))n.isRenderTargetTexture?(Zt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(zu(n[0])){let r=[];for(let o=0,a=n.length;o<a;o++)r[o]=n[o].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function yi(s){let t={};for(let e=0;e<s.length;e++){let i=Ds(s[e]);for(let n in i)t[n]=i[n]}return t}function zu(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Q0(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function bh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:he.workingColorSpace}var Pd={clone:Ds,merge:yi},tp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ep=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Te=class extends Ss{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tp,this.fragmentShader=ep,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ds(t.uniforms),this.uniformsGroups=Q0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let o=this.uniforms[n].value;o&&o.isTexture?e.uniforms[n]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[n]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[n]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[n]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[n]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[n]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[n]={type:"m4",value:o.toArray()}:e.uniforms[n]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new xe().setHex(n.value);break;case"v2":this.uniforms[i].value=new ue().fromArray(n.value);break;case"v3":this.uniforms[i].value=new q().fromArray(n.value);break;case"v4":this.uniforms[i].value=new de().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Xt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Rt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},wa=class extends Te{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Ta=class extends Ss{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=md,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Aa=class extends Ss{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function $s(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function na(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var rs=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];t:{e:{let o;i:{n:if(!(t<n)){for(let a=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=n,n=e[++i],t<n)break e}o=e.length;break i}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break e}o=i,i=0;break i}break t}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let o=0;o!==n;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ea=class extends rs{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Gc,endingEnd:Gc}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,o=t+1,a=n[r],l=n[o];if(a===void 0)switch(this.getSettings_().endingStart){case Hc:r=t,a=2*e-i;break;case Wc:r=n.length-2,a=e+n[r]-n[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Hc:o=t,l=2*i-e;break;case Wc:o=1,l=i+n[1]-n[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(i-e)/(n-e),v=p*p,m=v*p,g=-u*m+2*u*v-u*p,_=(1+u)*m+(-1.5-2*u)*v+(-.5+u)*p+1,M=(-1-f)*m+(1.5+f)*v+.5*p,y=f*m-f*v;for(let T=0;T!==a;++T)r[T]=g*o[h+T]+_*o[c+T]+M*o[l+T]+y*o[d+T];return r}},Ca=class extends rs{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(n-e),d=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*d+o[l+u]*h;return r}},Ra=class extends rs{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Pa=class extends rs{interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(i-e)/(n-e),v=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*v+o[l+m]*p;return r}let u=a*2,f=t-1;for(let p=0;p!==a;++p){let v=o[c+p],m=o[l+p],g=f*u+p*2,_=d[g],M=d[g+1],y=t*u+p*2,T=h[y],A=h[y+1],x=np(i,e,_,T,n);r[p]=Id(x,v,M,A,m)}return r}};function Id(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function ip(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function np(s,t,e,i,n){let r=(s-t)/(n-t);for(let o=0;o<8;o++){let a=Id(r,t,e,i,n)-s;if(Math.abs(a)<1e-10)break;let l=ip(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Bi=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=$s(e,this.TimeBufferType),this.values=$s(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:$s(t.times,Array),values:$s(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),na(t.settings)&&(i.settings={inTangents:$s(t.settings.inTangents,Array),outTangents:$s(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ra(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ea(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Pa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Vr:e=this.InterpolantFactoryMethodDiscrete;break;case xa:e=this.InterpolantFactoryMethodLinear;break;case oa:e=this.InterpolantFactoryMethodSmooth;break;case Vc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Zt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return xa;case this.InterpolantFactoryMethodSmooth:return oa;case this.InterpolantFactoryMethodBezier:return Vc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;na(this.settings)&&(ku(this.settings.inTangents,t),ku(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;na(this.settings)&&(Vu(this.settings.inTangents,t),Vu(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,o=n-1;for(;r!==n&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==n){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(Kt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Kt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){Kt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(n!==void 0&&P0(n))for(let a=0,l=n.length;a!==l;++a){let c=n[a];if(isNaN(c)){Kt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===oa,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(n)l=!0;else{let d=a*i,u=d-i,f=d+i;for(let p=0;p!==i;++p){let v=e[d+p];if(v!==e[u+p]||v!==e[f+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let d=a*i,u=o*i;for(let f=0;f!==i;++f)e[u+f]=e[d+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,na(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ku(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function Vu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}Bi.prototype.ValueTypeName="";Bi.prototype.TimeBufferType=Float32Array;Bi.prototype.ValueBufferType=Float32Array;Bi.prototype.DefaultInterpolation=xa;var os=class extends Bi{constructor(t,e,i){super(t,e,i)}};os.prototype.ValueTypeName="bool";os.prototype.ValueBufferType=Array;os.prototype.DefaultInterpolation=Vr;os.prototype.InterpolantFactoryMethodLinear=void 0;os.prototype.InterpolantFactoryMethodSmooth=void 0;var Ia=class extends Bi{constructor(t,e,i,n){super(t,e,i,n)}};Ia.prototype.ValueTypeName="color";var La=class extends Bi{constructor(t,e,i,n){super(t,e,i,n)}};La.prototype.ValueTypeName="number";var Da=class extends rs{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(n-e),c=t*a;for(let h=c+a;c!==h;c+=4)Pe.slerpFlat(r,0,o,c-a,o,c,l);return r}},io=class extends Bi{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Da(this.times,this.values,this.getValueSize(),t)}};io.prototype.ValueTypeName="quaternion";io.prototype.InterpolantFactoryMethodSmooth=void 0;var as=class extends Bi{constructor(t,e,i){super(t,e,i)}};as.prototype.ValueTypeName="string";as.prototype.ValueBufferType=Array;as.prototype.DefaultInterpolation=Vr;as.prototype.InterpolantFactoryMethodLinear=void 0;as.prototype.InterpolantFactoryMethodSmooth=void 0;var Na=class extends Bi{constructor(t,e,i,n){super(t,e,i,n)}};Na.prototype.ValueTypeName="vector";var la={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(Gu(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!Gu(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function Gu(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Ua=class{constructor(t,e,i){let n=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&n.onStart!==void 0&&n.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,n.onProgress!==void 0&&n.onProgress(h,o,a),o===a&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ld=new Ua,cr=class{constructor(t){this.manager=t!==void 0?t:Ld,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};cr.DEFAULT_MATERIAL_NAME="__DEFAULT";var js=new WeakMap,Fa=class extends cr{constructor(t){super(t)}load(t,e,i,n){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=la.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let d=js.get(o);d===void 0&&(d=[],js.set(o,d)),d.push({onLoad:e,onError:n})}return o}let a=nr("img");function l(){h(),e&&e(this);let d=js.get(this)||[];for(let u=0;u<d.length;u++){let f=d[u];f.onLoad&&f.onLoad(this)}js.delete(this),r.manager.itemEnd(t)}function c(d){h(),n&&n(d),la.remove(`image:${t}`);let u=js.get(this)||[];for(let f=0;f<u.length;f++){let p=u[f];p.onError&&p.onError(d)}js.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),la.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}};var no=class extends cr{constructor(t){super(t)}load(t,e,i,n){let r=new wi,o=new Fa(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},i,n),r}};var sa=new q,ra=new Pe,bn=new q,Es=class extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Rt,this.projectionMatrix=new Rt,this.projectionMatrixInverse=new Rt,this.coordinateSystem=Qi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(sa,ra,bn),bn.x===1&&bn.y===1&&bn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sa,ra,bn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(sa,ra,bn),bn.x===1&&bn.y===1&&bn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sa,ra,bn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ts=new q,Hu=new ue,Wu=new ue,oi=class extends Es{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=va*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(xc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return va*2*Math.atan(Math.tan(xc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ts.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ts.x,ts.y).multiplyScalar(-t/ts.z),ts.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ts.x,ts.y).multiplyScalar(-t/ts.z)}getViewSize(t,e){return this.getViewBounds(t,Hu,Wu),e.subVectors(Wu,Hu)}setViewOffset(t,e,i,n,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(xc*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*n/l,e-=o.offsetY*i/c,n*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var kn=class extends Es{constructor(t=-1,e=1,i=1,n=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,o=i+t,a=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Qs=-90,tr=1,Vn=class extends tn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new oi(Qs,tr,t,e);n.layers=this.layers,this.add(n);let r=new oi(Qs,tr,t,e);r.layers=this.layers,this.add(r);let o=new oi(Qs,tr,t,e);o.layers=this.layers,this.add(o);let a=new oi(Qs,tr,t,e);a.layers=this.layers,this.add(a);let l=new oi(Qs,tr,t,e);l.layers=this.layers,this.add(l);let c=new oi(Qs,tr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Qi)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Wr)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=v,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Oa=class extends oi{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Mh="\\[\\]\\.:\\/",sp=new RegExp("["+Mh+"]","g"),Sh="[^"+Mh+"]",rp="[^"+Mh.replace("\\.","")+"]",op=/((?:WC+[\/:])*)/.source.replace("WC",Sh),ap=/(WCOD+)?/.source.replace("WCOD",rp),lp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Sh),cp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Sh),hp=new RegExp("^"+op+ap+lp+cp+"$"),up=["material","materials","bones","map"],qc=class{constructor(t,e,i){let n=i||Ne.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ne=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(sp,"")}static parseTrackName(t){let e=hp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);up.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Zt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[n];if(o===void 0){let c=e.nodeName;Kt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ne.Composite=qc;Ne.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ne.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ne.prototype.GetterByBindingType=[Ne.prototype._getValue_direct,Ne.prototype._getValue_array,Ne.prototype._getValue_arrayElement,Ne.prototype._getValue_toArray];Ne.prototype.SetterByBindingTypeAndVersioning=[[Ne.prototype._setValue_direct,Ne.prototype._setValue_direct_setNeedsUpdate,Ne.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_array,Ne.prototype._setValue_array_setNeedsUpdate,Ne.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_arrayElement,Ne.prototype._setValue_arrayElement_setNeedsUpdate,Ne.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_fromArray,Ne.prototype._setValue_fromArray_setNeedsUpdate,Ne.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var s_=new Float32Array(1);var Xc=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};function wh(s,t,e,i){let n=dp(i);switch(e){case dh:return s*t;case En:return s*t/n.components*n.byteLength;case Wa:return s*t/n.components*n.byteLength;case cs:return s*t*2/n.components*n.byteLength;case qa:return s*t*2/n.components*n.byteLength;case fh:return s*t*3/n.components*n.byteLength;case ki:return s*t*4/n.components*n.byteLength;case Xa:return s*t*4/n.components*n.byteLength;case oo:case ao:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case lo:case co:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Za:case Ka:return Math.max(s,16)*Math.max(t,8)/4;case Ya:case Ja:return Math.max(s,8)*Math.max(t,8)/2;case $a:case ja:case tl:case el:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Qa:case ho:case il:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case nl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case sl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case rl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ol:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case al:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ll:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case cl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case hl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ul:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case dl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case fl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case pl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case ml:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case gl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case xl:case vl:case _l:return Math.ceil(s/4)*Math.ceil(t/4)*16;case yl:case bl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case uo:case Ml:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function dp(s){switch(s){case Ai:case lh:return{byteLength:1,components:1};case fr:case ch:case hn:return{byteLength:2,components:1};case Ga:case Ha:return{byteLength:2,components:4};case $e:case Va:case en:return{byteLength:4,components:1};case hh:case uh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Zt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function tf(){let s=null,t=!1,e=null,i=null;function n(r,o){i=s.requestAnimationFrame(n),e(r,o)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function pp(s){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,d=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let h=l.array,d=l.updateRanges;if(s.bindBuffer(c,a),d.length===0)s.bufferSubData(c,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){let p=d[u],v=d[f];v.start<=p.start+p.count+1?p.count=Math.max(p.count,v.start+v.count-p.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){let v=d[f];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:n,remove:r,update:o}}var mp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,gp=`#ifdef USE_ALPHAHASH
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
#endif`,xp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,vp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_p=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bp=`#ifdef USE_AOMAP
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
#endif`,Mp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Sp=`#ifdef USE_BATCHING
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
#endif`,wp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Tp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ap=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ep=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Cp=`#ifdef USE_IRIDESCENCE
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
#endif`,Rp=`#ifdef USE_BUMPMAP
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
#endif`,Pp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ip=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Lp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Dp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Np=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Up=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Fp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Op=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Bp=`#define PI 3.141592653589793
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
} // validated`,zp=`vec3 transformedNormal = objectNormal;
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
#endif`,kp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Vp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Gp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Wp="gl_FragColor = linearToOutputTexel( gl_FragColor );",qp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xp=`#ifdef USE_ENVMAP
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
#endif`,Yp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Zp=`#ifdef USE_ENVMAP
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
#endif`,Jp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kp=`#ifdef USE_ENVMAP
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
#endif`,$p=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,jp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Qp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,tm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,em=`#ifdef USE_GRADIENTMAP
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
}`,im=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,nm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,sm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rm=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,om=`#ifdef USE_ENVMAP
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
#endif`,am=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,cm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,um=`PhysicalMaterial material;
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
#endif`,dm=`uniform sampler2D dfgLUT;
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
}`,fm=`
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
#endif`,pm=`#if defined( RE_IndirectDiffuse )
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
#endif`,mm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,gm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,xm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,vm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_m=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ym=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Sm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,wm=`#if defined( USE_POINTS_UV )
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
#endif`,Tm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Am=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Em=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Cm=`#if defined( USE_MORPHCOLORS )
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
#endif`,Rm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pm=`#ifdef USE_MORPHTARGETS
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
#endif`,Im=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Lm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Dm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Nm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Um=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Om=`#ifdef USE_NORMALMAP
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
#endif`,Bm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,zm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,km=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Vm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Gm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Wm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,qm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ym=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Jm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Km=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$m=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,jm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Qm=`float getShadowMask() {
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
}`,tg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,eg=`#ifdef USE_SKINNING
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
#endif`,ig=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ng=`#ifdef USE_SKINNING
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
#endif`,sg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,og=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ag=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,lg=`#ifdef USE_TRANSMISSION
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
#endif`,cg=`#ifdef USE_TRANSMISSION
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
#endif`,hg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ug=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,dg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,pg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,mg=`uniform sampler2D t2D;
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
}`,gg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xg=`uniform float backgroundBlurriness;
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
}`,vg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_g=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yg=`#include <common>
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
}`,bg=`#if DEPTH_PACKING == 3200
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
}`,Mg=`#define DISTANCE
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
}`,Sg=`#define DISTANCE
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
}`,wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Tg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ag=`uniform float scale;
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
}`,Eg=`uniform vec3 diffuse;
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
}`,Cg=`#include <common>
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
}`,Rg=`uniform vec3 diffuse;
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
}`,Pg=`#define LAMBERT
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
}`,Ig=`#define LAMBERT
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
}`,Lg=`#define MATCAP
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
}`,Dg=`#define MATCAP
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
}`,Ng=`#define NORMAL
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
}`,Ug=`#define NORMAL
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
}`,Fg=`#define PHONG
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
}`,Og=`#define PHONG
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
}`,Bg=`#define STANDARD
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
}`,zg=`#define STANDARD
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
}`,kg=`#define TOON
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
}`,Vg=`#define TOON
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
}`,Gg=`uniform float size;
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
}`,Hg=`uniform vec3 diffuse;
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
}`,Wg=`#include <common>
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
}`,qg=`uniform vec3 color;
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
}`,Xg=`uniform float rotation;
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
}`,Yg=`uniform vec3 diffuse;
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
}`,ne={alphahash_fragment:mp,alphahash_pars_fragment:gp,alphamap_fragment:xp,alphamap_pars_fragment:vp,alphatest_fragment:_p,alphatest_pars_fragment:yp,aomap_fragment:bp,aomap_pars_fragment:Mp,batching_pars_vertex:Sp,batching_vertex:wp,begin_vertex:Tp,beginnormal_vertex:Ap,bsdfs:Ep,iridescence_fragment:Cp,bumpmap_pars_fragment:Rp,clipping_planes_fragment:Pp,clipping_planes_pars_fragment:Ip,clipping_planes_pars_vertex:Lp,clipping_planes_vertex:Dp,color_fragment:Np,color_pars_fragment:Up,color_pars_vertex:Fp,color_vertex:Op,common:Bp,defaultnormal_vertex:zp,displacementmap_pars_vertex:kp,displacementmap_vertex:Vp,emissivemap_fragment:Gp,emissivemap_pars_fragment:Hp,colorspace_fragment:Wp,colorspace_pars_fragment:qp,envmap_fragment:Xp,envmap_common_pars_fragment:Yp,envmap_pars_fragment:Zp,envmap_pars_vertex:Jp,envmap_physical_pars_fragment:om,envmap_vertex:Kp,fog_vertex:$p,fog_pars_vertex:jp,fog_fragment:Qp,fog_pars_fragment:tm,gradientmap_pars_fragment:em,lightmap_pars_fragment:im,lights_lambert_fragment:nm,lights_lambert_pars_fragment:sm,lights_pars_begin:rm,lights_toon_fragment:am,lights_toon_pars_fragment:lm,lights_phong_fragment:cm,lights_phong_pars_fragment:hm,lights_physical_fragment:um,lights_physical_pars_fragment:dm,lights_fragment_begin:fm,lights_fragment_maps:pm,lights_fragment_end:mm,lightprobes_pars_fragment:gm,logdepthbuf_fragment:xm,logdepthbuf_pars_fragment:vm,logdepthbuf_pars_vertex:_m,logdepthbuf_vertex:ym,map_fragment:bm,map_pars_fragment:Mm,map_particle_fragment:Sm,map_particle_pars_fragment:wm,metalnessmap_fragment:Tm,metalnessmap_pars_fragment:Am,morphinstance_vertex:Em,morphcolor_vertex:Cm,morphnormal_vertex:Rm,morphtarget_pars_vertex:Pm,morphtarget_vertex:Im,normal_fragment_begin:Lm,normal_fragment_maps:Dm,normal_pars_fragment:Nm,normal_pars_vertex:Um,normal_vertex:Fm,normalmap_pars_fragment:Om,clearcoat_normal_fragment_begin:Bm,clearcoat_normal_fragment_maps:zm,clearcoat_pars_fragment:km,iridescence_pars_fragment:Vm,opaque_fragment:Gm,packing:Hm,premultiplied_alpha_fragment:Wm,project_vertex:qm,dithering_fragment:Xm,dithering_pars_fragment:Ym,roughnessmap_fragment:Zm,roughnessmap_pars_fragment:Jm,shadowmap_pars_fragment:Km,shadowmap_pars_vertex:$m,shadowmap_vertex:jm,shadowmask_pars_fragment:Qm,skinbase_vertex:tg,skinning_pars_vertex:eg,skinning_vertex:ig,skinnormal_vertex:ng,specularmap_fragment:sg,specularmap_pars_fragment:rg,tonemapping_fragment:og,tonemapping_pars_fragment:ag,transmission_fragment:lg,transmission_pars_fragment:cg,uv_pars_fragment:hg,uv_pars_vertex:ug,uv_vertex:dg,worldpos_vertex:fg,background_vert:pg,background_frag:mg,backgroundCube_vert:gg,backgroundCube_frag:xg,cube_vert:vg,cube_frag:_g,depth_vert:yg,depth_frag:bg,distance_vert:Mg,distance_frag:Sg,equirect_vert:wg,equirect_frag:Tg,linedashed_vert:Ag,linedashed_frag:Eg,meshbasic_vert:Cg,meshbasic_frag:Rg,meshlambert_vert:Pg,meshlambert_frag:Ig,meshmatcap_vert:Lg,meshmatcap_frag:Dg,meshnormal_vert:Ng,meshnormal_frag:Ug,meshphong_vert:Fg,meshphong_frag:Og,meshphysical_vert:Bg,meshphysical_frag:zg,meshtoon_vert:kg,meshtoon_frag:Vg,points_vert:Gg,points_frag:Hg,shadow_vert:Wg,shadow_frag:qg,sprite_vert:Xg,sprite_frag:Yg},St={common:{diffuse:{value:new xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new xe(16777215)},opacity:{value:1},center:{value:new ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},Rn={basic:{uniforms:yi([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:ne.meshbasic_vert,fragmentShader:ne.meshbasic_frag},lambert:{uniforms:yi([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new xe(0)},envMapIntensity:{value:1}}]),vertexShader:ne.meshlambert_vert,fragmentShader:ne.meshlambert_frag},phong:{uniforms:yi([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new xe(0)},specular:{value:new xe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ne.meshphong_vert,fragmentShader:ne.meshphong_frag},standard:{uniforms:yi([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag},toon:{uniforms:yi([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new xe(0)}}]),vertexShader:ne.meshtoon_vert,fragmentShader:ne.meshtoon_frag},matcap:{uniforms:yi([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:ne.meshmatcap_vert,fragmentShader:ne.meshmatcap_frag},points:{uniforms:yi([St.points,St.fog]),vertexShader:ne.points_vert,fragmentShader:ne.points_frag},dashed:{uniforms:yi([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ne.linedashed_vert,fragmentShader:ne.linedashed_frag},depth:{uniforms:yi([St.common,St.displacementmap]),vertexShader:ne.depth_vert,fragmentShader:ne.depth_frag},normal:{uniforms:yi([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:ne.meshnormal_vert,fragmentShader:ne.meshnormal_frag},sprite:{uniforms:yi([St.sprite,St.fog]),vertexShader:ne.sprite_vert,fragmentShader:ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ne.background_vert,fragmentShader:ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:ne.backgroundCube_vert,fragmentShader:ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ne.cube_vert,fragmentShader:ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ne.equirect_vert,fragmentShader:ne.equirect_frag},distance:{uniforms:yi([St.common,St.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ne.distance_vert,fragmentShader:ne.distance_frag},shadow:{uniforms:yi([St.lights,St.fog,{color:{value:new xe(0)},opacity:{value:1}}]),vertexShader:ne.shadow_vert,fragmentShader:ne.shadow_frag}};Rn.physical={uniforms:yi([Rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new xe(0)},specularColor:{value:new xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag};var Sl={r:0,b:0,g:0},Zg=new Rt,ef=new Xt;ef.set(-1,0,0,0,1,0,0,0,1);function Jg(s,t,e,i,n,r){let o=new xe(0),a=n===!0?0:1,l,c,h=null,d=0,u=null;function f(_){let M=_.isScene===!0?_.background:null;if(M&&M.isTexture){let y=_.backgroundBlurriness>0;M=t.get(M,y)}return M}function p(_){let M=!1,y=f(_);y===null?m(o,a):y&&y.isColor&&(m(y,1),M=!0);let T=s.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(_,M){let y=f(M);y&&y.isCubeTexture?(c===void 0&&(c=new Le(new ss(1,1,1),new Te({name:"BackgroundCubeMaterial",uniforms:Ds(Rn.backgroundCube.uniforms),vertexShader:Rn.backgroundCube.vertexShader,fragmentShader:Rn.backgroundCube.fragmentShader,side:fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,A,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Zg.makeRotationFromEuler(M.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ef),c.material.toneMapped=he.getTransfer(y.colorSpace)!==Me,(h!==y||d!==y.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=y,d=y.version,u=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new Le(new Tn(2,2),new Te({name:"BackgroundMaterial",uniforms:Ds(Rn.background.uniforms),vertexShader:Rn.background.vertexShader,fragmentShader:Rn.background.fragmentShader,side:ls,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=he.getTransfer(y.colorSpace)!==Me,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||d!==y.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=y,d=y.version,u=s.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function m(_,M){_.getRGB(Sl,bh(s)),e.buffers.color.setClear(Sl.r,Sl.g,Sl.b,M,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,M=1){o.set(_),a=M,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(_){a=_,m(o,a)},render:p,addToRenderList:v,dispose:g}}function Kg(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=u(null),r=n,o=!1;function a(I,D,O,R,B){let W=!1,z=d(I,R,O,D);r!==z&&(r=z,c(r.object)),W=f(I,R,O,B),W&&p(I,R,O,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(W||o)&&(o=!1,y(I,D,O,R),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(I){return s.bindVertexArray(I)}function h(I){return s.deleteVertexArray(I)}function d(I,D,O,R){let B=R.wireframe===!0,W=i[D.id];W===void 0&&(W={},i[D.id]=W);let z=I.isInstancedMesh===!0?I.id:0,Q=W[z];Q===void 0&&(Q={},W[z]=Q);let X=Q[O.id];X===void 0&&(X={},Q[O.id]=X);let J=X[B];return J===void 0&&(J=u(l()),X[B]=J),J}function u(I){let D=[],O=[],R=[];for(let B=0;B<e;B++)D[B]=0,O[B]=0,R[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:O,attributeDivisors:R,object:I,attributes:{},index:null}}function f(I,D,O,R){let B=r.attributes,W=D.attributes,z=0,Q=O.getAttributes();for(let X in Q)if(Q[X].location>=0){let nt=B[X],Ct=W[X];if(Ct===void 0&&(X==="instanceMatrix"&&I.instanceMatrix&&(Ct=I.instanceMatrix),X==="instanceColor"&&I.instanceColor&&(Ct=I.instanceColor)),nt===void 0||nt.attribute!==Ct||Ct&&nt.data!==Ct.data)return!0;z++}return r.attributesNum!==z||r.index!==R}function p(I,D,O,R){let B={},W=D.attributes,z=0,Q=O.getAttributes();for(let X in Q)if(Q[X].location>=0){let nt=W[X];nt===void 0&&(X==="instanceMatrix"&&I.instanceMatrix&&(nt=I.instanceMatrix),X==="instanceColor"&&I.instanceColor&&(nt=I.instanceColor));let Ct={};Ct.attribute=nt,nt&&nt.data&&(Ct.data=nt.data),B[X]=Ct,z++}r.attributes=B,r.attributesNum=z,r.index=R}function v(){let I=r.newAttributes;for(let D=0,O=I.length;D<O;D++)I[D]=0}function m(I){g(I,0)}function g(I,D){let O=r.newAttributes,R=r.enabledAttributes,B=r.attributeDivisors;O[I]=1,R[I]===0&&(s.enableVertexAttribArray(I),R[I]=1),B[I]!==D&&(s.vertexAttribDivisor(I,D),B[I]=D)}function _(){let I=r.newAttributes,D=r.enabledAttributes;for(let O=0,R=D.length;O<R;O++)D[O]!==I[O]&&(s.disableVertexAttribArray(O),D[O]=0)}function M(I,D,O,R,B,W,z){z===!0?s.vertexAttribIPointer(I,D,O,B,W):s.vertexAttribPointer(I,D,O,R,B,W)}function y(I,D,O,R){v();let B=R.attributes,W=O.getAttributes(),z=D.defaultAttributeValues;for(let Q in W){let X=W[Q];if(X.location>=0){let J=B[Q];if(J===void 0&&(Q==="instanceMatrix"&&I.instanceMatrix&&(J=I.instanceMatrix),Q==="instanceColor"&&I.instanceColor&&(J=I.instanceColor)),J!==void 0){let nt=J.normalized,Ct=J.itemSize,Ht=t.get(J);if(Ht===void 0)continue;let K=Ht.buffer,wt=Ht.type,Dt=Ht.bytesPerElement,Wt=wt===s.INT||wt===s.UNSIGNED_INT||J.gpuType===Va;if(J.isInterleavedBufferAttribute){let Tt=J.data,Qt=Tt.isInterleavedBuffer===!0?Tt.stride:Tt.itemSize,qe=J.offset;if(Tt.isInstancedInterleavedBuffer||Tt.isInstancedBufferAttribute){for(let Jt=0;Jt<X.locationSize;Jt++)g(X.location+Jt,Tt.meshPerAttribute);I.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=Tt.meshPerAttribute*Tt.count)}else for(let Jt=0;Jt<X.locationSize;Jt++)m(X.location+Jt);s.bindBuffer(s.ARRAY_BUFFER,K);for(let Jt=0;Jt<X.locationSize;Jt++)M(X.location+Jt,Ct/X.locationSize,wt,nt,Qt*Dt,(qe+Ct/X.locationSize*Jt)*Dt,Wt)}else{if(J.isInstancedBufferAttribute){for(let Tt=0;Tt<X.locationSize;Tt++)g(X.location+Tt,J.meshPerAttribute);I.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Tt=0;Tt<X.locationSize;Tt++)m(X.location+Tt);s.bindBuffer(s.ARRAY_BUFFER,K);for(let Tt=0;Tt<X.locationSize;Tt++)M(X.location+Tt,Ct/X.locationSize,wt,nt,Ct*Dt,Ct/X.locationSize*Tt*Dt,Wt)}}else if(z!==void 0){let nt=z[Q];if(nt!==void 0)switch(nt.length){case 2:s.vertexAttrib2fv(X.location,nt);break;case 3:s.vertexAttrib3fv(X.location,nt);break;case 4:s.vertexAttrib4fv(X.location,nt);break;default:s.vertexAttrib1fv(X.location,nt)}}}}_()}function T(){P();for(let I in i){let D=i[I];for(let O in D){let R=D[O];for(let B in R){let W=R[B];for(let z in W)h(W[z].object),delete W[z];delete R[B]}}delete i[I]}}function A(I){if(i[I.id]===void 0)return;let D=i[I.id];for(let O in D){let R=D[O];for(let B in R){let W=R[B];for(let z in W)h(W[z].object),delete W[z];delete R[B]}}delete i[I.id]}function x(I){for(let D in i){let O=i[D];for(let R in O){let B=O[R];if(B[I.id]===void 0)continue;let W=B[I.id];for(let z in W)h(W[z].object),delete W[z];delete B[I.id]}}}function b(I){for(let D in i){let O=i[D],R=I.isInstancedMesh===!0?I.id:0,B=O[R];if(B!==void 0){for(let W in B){let z=B[W];for(let Q in z)h(z[Q].object),delete z[Q];delete B[W]}delete O[R],Object.keys(O).length===0&&delete i[D]}}}function P(){E(),o=!0,r!==n&&(r=n,c(r.object))}function E(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:a,reset:P,resetDefaultState:E,dispose:T,releaseStatesOfGeometry:A,releaseStatesOfObject:b,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:m,disableUnusedAttributes:_}}function $g(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function o(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];e.update(u,i,1)}this.setMode=n,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function jg(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(x){return!(x!==ki&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){let b=x===hn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==Ai&&x!==en&&!b&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Zt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Zt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Zt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=s.getParameter(s.MAX_SAMPLES),A=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:_,maxVaryings:M,maxFragmentUniforms:y,maxSamples:T,samples:A}}function Qg(s){let t=this,e=null,i=0,n=!1,r=!1,o=new Oi,a=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||i!==0||n;return n=u,i=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){let p=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,g=s.get(d);if(!n||p===null||p.length===0||r&&!m)r?h(null):c();else{let _=r?0:i,M=_*4,y=g.clippingState||null;l.value=y,y=h(p,u,M,f);for(let T=0;T!==M;++T)y[T]=e[T];g.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(d,u,f,p){let v=d!==null?d.length:0,m=null;if(v!==0){if(m=l.value,p!==!0||m===null){let g=f+v*4,_=u.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<g)&&(m=new Float32Array(g));for(let M=0,y=f;M!==v;++M,y+=4)o.copy(d[M]).applyMatrix4(_,a),o.normal.toArray(m,y),m[y+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}var hs=class extends Ie{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new $r(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new ss(5,5,5),r=new Te({name:"CubemapFromEquirect",uniforms:Ds(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:fi,blending:Cs});r.uniforms.tEquirect.value=e;let o=new Le(n,r),a=e.minFilter;return e.minFilter===zi&&(e.minFilter=ke),new Vn(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,n);t.setRenderTarget(r)}},Dd=256,t1=3,e1=20,nf=256,sf=16,i1=3,n1=new q,s1=new xe,Tl=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Vn(1,10,null),this._boxMesh=new Le(new ss(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:o=256,position:a=n1}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(s1));let m=new Vn(i,n,h);return m.position.copy(a),m.update(l,t),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=p,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ud(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Dd,Cd(t))}_fromTexture(t,e){t.mapping===Ps||t.mapping===dr?this._setSize(t.image.length===0?Dd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=Nd(t,!1,!1),i=Math.log2(t)-t1;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Nd(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Ps||t.mapping===dr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fd()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ud()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=r1(),this._integrationMaterial=o1());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/sf);for(let o=0;o<=i;o++){let a=s.lodToRoughness(o,i);if(o>i-i1)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(nf*Math.pow(a,4)))+.5:0;n.roughness.value=a,n.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=a1());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}};function Nd(s,t,e){return new hs(s,{minFilter:zi,generateMipmaps:t,type:hn,colorSpace:Gr,depthBuffer:e})}function go(s,t,e){return new Te({name:s,uniforms:t,vertexShader:ne.cube_vert,fragmentShader:e,side:fi,blending:Cs,depthTest:!1,depthWrite:!1})}function r1(){return go("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${nf}u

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
	`)}function o1(){return go("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:sf}},`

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
	`)}function a1(){return go("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${e1}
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
	`)}function Ud(){return go("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Fd(){return go("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function l1(s){let t=new WeakMap,e=new WeakMap,i=null;function n(u,f=!1){return u==null?null:f?o(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Ba||f===za)if(t.has(u)){let p=t.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let v=new hs(p.height);return v.fromEquirectangularTexture(s,u),t.set(u,v),u.addEventListener("dispose",c),a(v.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,p=f===Ba||f===za,v=f===Ps||f===dr;if(p||v){let m=e.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return i===null&&(i=new Tl(s)),m=p?i.fromEquirectangular(u,m):i.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let _=u.image;return p&&_&&_.height>0||v&&_&&l(_)?(i===null&&(i=new Tl(s)),m=p?i.fromEquirectangular(u):i.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,f){return f===Ba?u.mapping=Ps:f===za&&(u.mapping=dr),u}function l(u){let f=0,p=6;for(let v=0;v<p;v++)u[v]!==void 0&&f++;return f===p}function c(u){let f=u.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:d}}function c1(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&kr("WebGLRenderer: "+i+" extension not supported."),n}}}function h1(s,t,e,i){let n={},r=new WeakMap,o=new FinalizationRegistry(p=>delete n[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete n[p.id],o.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,v){return n[v.id]!==void 0||(v.addEventListener("dispose",a),n[v.id]=new WeakRef(v),o.register(v,v.id,v),e.memory.geometries++),v}function h(p){let v=p.attributes;for(let m in v)t.update(v[m],s.ARRAY_BUFFER)}function d(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let _=v!==null?v.array.length:m.array.length/3-1,M=m.count>=65535?Jr:Zr,y=new M(Math.ceil(_/3)*6,1),T=y.array;if(v!==null){let x=v.array;g=v.version;for(let b=0,P=0;b<_;b+=3){let E=x[b+0],I=x[b+1],D=x[b+2];T[P++]=E,T[P++]=I,T[P++]=I,T[P++]=D,T[P++]=D,T[P++]=E}}else{g=m.version;for(let x=0,b=0;x<_;x+=3){let P=x+0,E=x+1,I=x+2;T[b++]=P,T[b++]=E,T[b++]=E,T[b++]=I,T[b++]=I,T[b++]=P}}y.version=g;let A=r.get(p);A&&t.remove(A),r.set(p,y)}function u(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in n){let v=n[p].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function u1(s,t,e){let i;function n(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,u){s.drawElements(i,u,r,d*o),e.update(u,i,1)}function c(d,u,f){f!==0&&(s.drawElementsInstanced(i,u,r,d*o,f),e.update(u,i,f))}function h(d,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,d,0,f);let v=0;for(let m=0;m<f;m++)v+=u[m];e.update(v,i,1)}this.setMode=n,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function d1(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:Kt("WebGLInfo: Unknown draw mode:",o);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function f1(s,t,e){let i=new WeakMap,n=new de;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=i.get(a);if(u===void 0||u.count!==d){let P=function(){x.dispose(),i.delete(a),a.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),v===!0&&(M=3);let y=a.attributes.position.count*M,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let A=new Float32Array(y*T*4*d),x=new qr(A,y,T,d);x.type=en,x.needsUpdate=!0;let b=M*4;for(let E=0;E<d;E++){let I=m[E],D=g[E],O=_[E],R=y*T*4*E;for(let B=0;B<I.count;B++){let W=B*b;f===!0&&(n.fromBufferAttribute(I,B),A[R+W+0]=n.x,A[R+W+1]=n.y,A[R+W+2]=n.z,A[R+W+3]=0),p===!0&&(n.fromBufferAttribute(D,B),A[R+W+4]=n.x,A[R+W+5]=n.y,A[R+W+6]=n.z,A[R+W+7]=0),v===!0&&(n.fromBufferAttribute(O,B),A[R+W+8]=n.x,A[R+W+9]=n.y,A[R+W+10]=n.z,A[R+W+11]=O.itemSize===4?n.w:1)}}u={count:d,texture:x,size:new ue(y,T)},i.set(a,u),a.addEventListener("dispose",P)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function p1(s,t,e,i,n){let r=new WeakMap;function o(c){let h=n.render.frame,d=c.geometry,u=t.get(c,d);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var m1={[th]:"LINEAR_TONE_MAPPING",[eh]:"REINHARD_TONE_MAPPING",[ih]:"CINEON_TONE_MAPPING",[nh]:"ACES_FILMIC_TONE_MAPPING",[rh]:"AGX_TONE_MAPPING",[oh]:"NEUTRAL_TONE_MAPPING",[sh]:"CUSTOM_TONE_MAPPING"};function g1(s,t,e,i,n,r){let o=new Ie(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Ti;h.setAttribute("position",new Ke([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ke([0,2,0,0,2,0],2));let d=new wa({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new Le(h,d),f=new kn(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,_=null,M=[],y=!1;this.setSize=function(T,A){o.setSize(T,A),a!==null&&a.setSize(T,A),l!==null&&l.setSize(T,A);for(let x=0;x<M.length;x++){let b=M[x];b.setSize&&b.setSize(T,A)}},this.setEffects=function(T){M=T,y=M.length>0&&M[0].isRenderPass===!0;let A=o.width,x=o.height;M.length>0&&a===null&&(a=new Ie(A,x,{type:hn,depthBuffer:!1,stencilBuffer:!1}),l=new Ie(A,x,{type:hn,depthBuffer:!1,stencilBuffer:!1}));let b=n===!0&&M.some(P=>P.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&c===null&&(c=new di(A,x),r===!0&&(c.format=Gn,c.type=Is)),o.dispose(),o.depthTexture=b?c:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let P=0;P<M.length;P++){let E=M[P];E.setSize&&E.setSize(A,x),b&&E.needsDepthTexture===!0&&E.setDepthTexture&&E.setDepthTexture(c)}},this.begin=function(T,A){if(m||T.toneMapping===An&&M.length===0)return!1;if(_=A,A!==null){let x=A.width,b=A.height;(o.width!==x||o.height!==b)&&this.setSize(x,b)}return y===!1&&T.setRenderTarget(o),g=T.toneMapping,T.toneMapping=An,!0},this.hasRenderPass=function(){return y},this.end=function(T,A){T.toneMapping=g,m=!0;let x=o,b=a;for(let P=0;P<M.length;P++){let E=M[P];E.enabled!==!1&&(E.render(T,b,x,A),E.needsSwap!==!1&&(x=b,b=b===a?l:a))}if(p!==T.outputColorSpace||v!==T.toneMapping){p=T.outputColorSpace,v=T.toneMapping,d.defines={},he.getTransfer(p)===Me&&(d.defines.SRGB_TRANSFER="");let P=m1[v];P&&(d.defines[P]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=x.texture,T.setRenderTarget(_),T.render(u,f),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var rf=new wi,of=new di(1,1),af=new jr(1),lf=new qr,cf=new or,hf=new $r,Od=[],Bd=[],zd=new Float32Array(16),kd=new Float32Array(9),Vd=new Float32Array(4);function mr(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=Od[n];if(r===void 0&&(r=new Float32Array(n),Od[n]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function je(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Qe(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function El(s,t){let e=Bd[t];e===void 0&&(e=new Int32Array(t),Bd[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function x1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function v1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;s.uniform2fv(this.addr,t),Qe(e,t)}}function _1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(je(e,t))return;s.uniform3fv(this.addr,t),Qe(e,t)}}function y1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;s.uniform4fv(this.addr,t),Qe(e,t)}}function b1(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(je(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Qe(e,t)}else{if(je(e,i))return;Vd.set(i),s.uniformMatrix2fv(this.addr,!1,Vd),Qe(e,i)}}function M1(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(je(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Qe(e,t)}else{if(je(e,i))return;kd.set(i),s.uniformMatrix3fv(this.addr,!1,kd),Qe(e,i)}}function S1(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(je(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Qe(e,t)}else{if(je(e,i))return;zd.set(i),s.uniformMatrix4fv(this.addr,!1,zd),Qe(e,i)}}function w1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function T1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;s.uniform2iv(this.addr,t),Qe(e,t)}}function A1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(je(e,t))return;s.uniform3iv(this.addr,t),Qe(e,t)}}function E1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;s.uniform4iv(this.addr,t),Qe(e,t)}}function C1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function R1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;s.uniform2uiv(this.addr,t),Qe(e,t)}}function P1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(je(e,t))return;s.uniform3uiv(this.addr,t),Qe(e,t)}}function I1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;s.uniform4uiv(this.addr,t),Qe(e,t)}}function Cl(s){return s.version===0&&(s.compareFunction=gh,s.needsUpdate=!0),s}function L1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=Cl(of):r=rf,e.setTexture2D(t||r,n)}function D1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||cf,n)}function N1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Cl(af):r=hf,e.setTextureCube(t||r,n)}function U1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||lf,n)}function F1(s){switch(s){case 5126:return x1;case 35664:return v1;case 35665:return _1;case 35666:return y1;case 35674:return b1;case 35675:return M1;case 35676:return S1;case 5124:case 35670:return w1;case 35667:case 35671:return T1;case 35668:case 35672:return A1;case 35669:case 35673:return E1;case 5125:return C1;case 36294:return R1;case 36295:return P1;case 36296:return I1;case 35678:case 36198:case 36298:case 36306:case 35682:return L1;case 35679:case 36299:case 36307:return D1;case 35680:case 36300:case 36308:case 36293:return N1;case 36289:case 36303:case 36311:case 36292:return U1}}function O1(s,t){s.uniform1fv(this.addr,t)}function B1(s,t){let e=mr(t,this.size,2);s.uniform2fv(this.addr,e)}function z1(s,t){let e=mr(t,this.size,3);s.uniform3fv(this.addr,e)}function k1(s,t){let e=mr(t,this.size,4);s.uniform4fv(this.addr,e)}function V1(s,t){let e=mr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function G1(s,t){let e=mr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function H1(s,t){let e=mr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function W1(s,t){s.uniform1iv(this.addr,t)}function q1(s,t){s.uniform2iv(this.addr,t)}function X1(s,t){s.uniform3iv(this.addr,t)}function Y1(s,t){s.uniform4iv(this.addr,t)}function Z1(s,t){s.uniform1uiv(this.addr,t)}function J1(s,t){s.uniform2uiv(this.addr,t)}function K1(s,t){s.uniform3uiv(this.addr,t)}function $1(s,t){s.uniform4uiv(this.addr,t)}function j1(s,t,e){let i=this.cache,n=t.length,r=El(e,n);je(i,r)||(s.uniform1iv(this.addr,r),Qe(i,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=Cl(of):o=rf;for(let a=0;a!==n;++a)e.setTexture2D(t[a]||o,r[a])}function Q1(s,t,e){let i=this.cache,n=t.length,r=El(e,n);je(i,r)||(s.uniform1iv(this.addr,r),Qe(i,r));for(let o=0;o!==n;++o)e.setTexture3D(t[o]||cf,r[o])}function tx(s,t,e){let i=this.cache,n=t.length,r=El(e,n);je(i,r)||(s.uniform1iv(this.addr,r),Qe(i,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=Cl(af):o=hf;for(let a=0;a!==n;++a)e.setTextureCube(t[a]||o,r[a])}function ex(s,t,e){let i=this.cache,n=t.length,r=El(e,n);je(i,r)||(s.uniform1iv(this.addr,r),Qe(i,r));for(let o=0;o!==n;++o)e.setTexture2DArray(t[o]||lf,r[o])}function ix(s){switch(s){case 5126:return O1;case 35664:return B1;case 35665:return z1;case 35666:return k1;case 35674:return V1;case 35675:return G1;case 35676:return H1;case 5124:case 35670:return W1;case 35667:case 35671:return q1;case 35668:case 35672:return X1;case 35669:case 35673:return Y1;case 5125:return Z1;case 36294:return J1;case 36295:return K1;case 36296:return $1;case 35678:case 36198:case 36298:case 36306:case 35682:return j1;case 35679:case 36299:case 36307:return Q1;case 35680:case 36300:case 36308:case 36293:return tx;case 36289:case 36303:case 36311:case 36292:return ex}}var Eh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=F1(e.type)}},Ch=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ix(e.type)}},Rh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,o=n.length;r!==o;++r){let a=n[r];a.setValue(t,e[a.id],i)}}},Th=/(\w+)(\])?(\[|\.)?/g;function Gd(s,t){s.seq.push(t),s.map[t.id]=t}function nx(s,t,e){let i=s.name,n=i.length;for(Th.lastIndex=0;;){let r=Th.exec(i),o=Th.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===n){Gd(e,c===void 0?new Eh(a,s,t):new Ch(a,s,t));break}else{let d=e.map[a];d===void 0&&(d=new Rh(a),Gd(e,d)),e=d}}}var pr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);nx(a,l,this)}let n=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(o):r.push(o);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let o=t[n];o.id in e&&i.push(o)}return i}};function Hd(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var sx=37297,rx=0;function ox(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=n;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Wd=new Xt;function ax(s){he._getMatrix(Wd,he.workingColorSpace,s);let t=`mat3( ${Wd.elements.map(e=>e.toFixed(4))} )`;switch(he.getTransfer(s)){case Hr:return[t,"LinearTransferOETF"];case Me:return[t,"sRGBTransferOETF"];default:return Zt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function qd(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+ox(s.getShaderSource(t),a)}else return r}function lx(s,t){let e=ax(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var cx={[th]:"Linear",[eh]:"Reinhard",[ih]:"Cineon",[nh]:"ACESFilmic",[rh]:"AgX",[oh]:"Neutral",[sh]:"Custom"};function hx(s,t){let e=cx[t];return e===void 0?(Zt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var wl=new q;function ux(){he.getLuminanceCoefficients(wl);let s=wl.x.toFixed(4),t=wl.y.toFixed(4),e=wl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function dx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(mo).join(`
`)}function fx(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function px(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function mo(s){return s!==""}function Xd(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Yd(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var mx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ph(s){return s.replace(mx,gx)}function gx(s,t){let e=ne[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Ph(e)}var xx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Zd(s){return s.replace(xx,vx)}function vx(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Jd(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}var _x={[so]:"SHADOWMAP_TYPE_PCF",[hr]:"SHADOWMAP_TYPE_VSM"};function yx(s){return _x[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var bx={[dr]:"ENVMAP_MODE_REFRACTION"};function Mx(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":bx[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Sx={[Qc]:"ENVMAP_BLENDING_MULTIPLY",[dd]:"ENVMAP_BLENDING_MIX",[fd]:"ENVMAP_BLENDING_ADD"};function wx(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Sx[s.combine]||"ENVMAP_BLENDING_NONE"}function Tx(s,t,e,i){let n=s.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=yx(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Mx(e),d=wx(e),u=dx(e),f=fx(r),p=n.createProgram(),v,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(mo).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(mo).join(`
`),m.length>0&&(m+=`
`)):(v=[Jd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(mo).join(`
`),m=[Jd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==An?"#define TONE_MAPPING":"",e.toneMapping!==An?ne.tonemapping_pars_fragment:"",e.toneMapping!==An?hx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ne.colorspace_pars_fragment,lx("linearToOutputTexel",e.outputColorSpace),ux(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(mo).join(`
`)),o=Ph(o),o=Xd(o,e),o=Yd(o,e),a=Ph(a),a=Xd(a,e),a=Yd(a,e),o=Zd(o),a=Zd(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",e.glslVersion===xh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=g+v+o,M=g+m+a,y=Hd(n,n.VERTEX_SHADER,_),T=Hd(n,n.FRAGMENT_SHADER,M);n.attachShader(p,y),n.attachShader(p,T),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function A(E){if(s.debug.checkShaderErrors){let I=n.getProgramInfoLog(p)||"",D=n.getShaderInfoLog(y)||"",O=n.getShaderInfoLog(T)||"",R=I.trim(),B=D.trim(),W=O.trim(),z=!0,Q=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,y,T);else{let X=qd(n,y,"vertex"),J=qd(n,T,"fragment");Kt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+R+`
`+X+`
`+J)}else R!==""?Zt("WebGLProgram: Program Info Log:",R):(B===""||W==="")&&(Q=!1);Q&&(E.diagnostics={runnable:z,programLog:R,vertexShader:{log:B,prefix:v},fragmentShader:{log:W,prefix:m}})}n.deleteShader(y),n.deleteShader(T),x=new pr(n,p),b=px(n,p)}let x;this.getUniforms=function(){return x===void 0&&A(this),x};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=n.getProgramParameter(p,sx)),P},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=rx++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=T,this}var Ax=0,Ih=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Lh(t),e.set(t,i)),i}},Lh=class{constructor(t){this.id=Ax++,this.code=t,this.usedTimes=0}};function Ex(s){return s===cs||s===ho||s===uo}function Cx(s,t,e,i,n,r){let o=new Xr,a=new Ih,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,b,P,E,I,D){let O=E.fog,R=I.geometry,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?E.environment:null,W=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,z=t.get(x.envMap||B,W),Q=u[x.type],X=i.precision;x.precision!==null&&(X=i.getMaxPrecision(x.precision),X!==x.precision&&Zt("WebGLProgram.getParameters:",x.precision,"not supported, using",X,"instead."));let J=R.morphAttributes.position||R.morphAttributes.normal||R.morphAttributes.color,nt=J!==void 0?J.length:0,Ct=0;R.morphAttributes.position!==void 0&&(Ct=1),R.morphAttributes.normal!==void 0&&(Ct=2),R.morphAttributes.color!==void 0&&(Ct=3);let Ht,K,wt,Dt;if(Q){let Mt=Rn[Q];Ht=Mt.vertexShader,K=Mt.fragmentShader}else{Ht=x.vertexShader,K=x.fragmentShader;let Mt=a.getVertexShaderStage(x),we=a.getFragmentShaderStage(x);a.update(x,Mt,we),wt=Mt.id,Dt=we.id}let Wt=s.getRenderTarget(),Tt=s.state.buffers.depth.getReversed(),Qt=I.isInstancedMesh===!0,qe=I.isBatchedMesh===!0,Jt=!!x.map,Se=!!x.matcap,Ee=!!z,ae=Ee&&z.isPMREMTexture===!0,ci=!!x.aoMap,Ze=!!x.lightMap,Pi=!!x.bumpMap&&x.wireframe===!1,Be=!!x.normalMap,yn=!!x.displacementMap,ii=!!x.emissiveMap,Yi=!!x.metalnessMap,Zi=!!x.roughnessMap,Ji=x.anisotropy>0,F=x.clearcoat>0,Ki=x.diffuseRoughness>0,Ue=x.dispersion>0,Fe=x.retroreflectivity>0,yt=x.iridescence>0,Je=x.sheen>0,qt=x.transmission>0,$t=Ji&&!!x.anisotropyMap,C=F&&!!x.clearcoatMap,S=F&&!!x.clearcoatNormalMap,V=F&&!!x.clearcoatRoughnessMap,rt=Ki&&!!x.diffuseRoughnessMap,it=yt&&!!x.iridescenceMap,ut=yt&&!!x.iridescenceThicknessMap,gt=Je&&!!x.sheenColorMap,$=Je&&!!x.sheenRoughnessMap,tt=!!x.specularMap,ft=!!x.specularColorMap,L=!!x.specularIntensityMap,et=qt&&!!x.transmissionMap,Z=qt&&!!x.thicknessMap,pt=!!x.gradientMap,ct=!!x.alphaMap,dt=x.alphaTest>0,Bt=!!x.alphaHash,ie=!!x.extensions,ot=An;x.toneMapped&&(Wt===null||Wt.isXRRenderTarget===!0)&&(ot=s.toneMapping);let zt=ae?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,ee={shaderID:Q,shaderType:x.type,shaderName:x.name,vertexShader:Ht,fragmentShader:K,defines:x.defines,customVertexShaderID:wt,customFragmentShaderID:Dt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:X,batching:qe,batchingColor:qe&&I._colorsTexture!==null,instancing:Qt,instancingColor:Qt&&I.instanceColor!==null,instancingMorph:Qt&&I.morphTexture!==null,outputColorSpace:Wt===null?s.outputColorSpace:Wt.isXRRenderTarget===!0?Wt.texture.colorSpace:he.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Jt,matcap:Se,envMap:Ee,envMapMode:Ee&&z.mapping,envMapPMREM:ae,envMapMaxLod:ae?zt.length-1:null,envMapSize:ae?zt[0].width:null,aoMap:ci,lightMap:Ze,bumpMap:Pi,normalMap:Be,displacementMap:yn,emissiveMap:ii,normalMapObjectSpace:Be&&x.normalMapType===gd,normalMapTangentSpace:Be&&x.normalMapType===ph,packedNormalMap:Be&&x.normalMapType===ph&&Ex(x.normalMap.format),metalnessMap:Yi,roughnessMap:Zi,anisotropy:Ji,anisotropyMap:$t,clearcoat:F,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:V,diffuseRoughness:Ki,diffuseRoughnessMap:rt,dispersion:Ue,retroreflection:Fe,iridescence:yt,iridescenceMap:it,iridescenceThicknessMap:ut,sheen:Je,sheenColorMap:gt,sheenRoughnessMap:$,specularMap:tt,specularColorMap:ft,specularIntensityMap:L,transmission:qt,transmissionMap:et,thicknessMap:Z,gradientMap:pt,opaque:x.transparent===!1&&x.blending===ur&&x.alphaToCoverage===!1,alphaMap:ct,alphaTest:dt,alphaHash:Bt,combine:x.combine,mapUv:Jt&&f(x.map.channel),aoMapUv:ci&&f(x.aoMap.channel),lightMapUv:Ze&&f(x.lightMap.channel),bumpMapUv:Pi&&f(x.bumpMap.channel),normalMapUv:Be&&f(x.normalMap.channel),displacementMapUv:yn&&f(x.displacementMap.channel),emissiveMapUv:ii&&f(x.emissiveMap.channel),metalnessMapUv:Yi&&f(x.metalnessMap.channel),roughnessMapUv:Zi&&f(x.roughnessMap.channel),anisotropyMapUv:$t&&f(x.anisotropyMap.channel),clearcoatMapUv:C&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:rt&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:it&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(x.sheenRoughnessMap.channel),specularMapUv:tt&&f(x.specularMap.channel),specularColorMapUv:ft&&f(x.specularColorMap.channel),specularIntensityMapUv:L&&f(x.specularIntensityMap.channel),transmissionMapUv:et&&f(x.transmissionMap.channel),thicknessMapUv:Z&&f(x.thicknessMap.channel),alphaMapUv:ct&&f(x.alphaMap.channel),vertexTangents:!!R.attributes.tangent&&(Be||Ji),vertexNormals:!!R.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!R.attributes.color&&R.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!R.attributes.uv&&(Jt||ct),fog:!!O,useFog:x.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||R.attributes.normal===void 0&&Be===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Tt,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:R.attributes.position!==void 0,morphTargets:R.morphAttributes.position!==void 0,morphNormals:R.morphAttributes.normal!==void 0,morphColors:R.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:Ct,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:D.filter(Mt=>Mt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:ot,decodeVideoTexture:Jt&&x.map.isVideoTexture===!0&&he.getTransfer(x.map.colorSpace)===Me,decodeVideoTextureEmissive:ii&&x.emissiveMap.isVideoTexture===!0&&he.getTransfer(x.emissiveMap.colorSpace)===Me,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Oe,flipSided:x.side===fi,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:ie&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ie&&x.extensions.multiDraw===!0||qe)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return ee.vertexUv1s=l.has(1),ee.vertexUv2s=l.has(2),ee.vertexUv3s=l.has(3),l.clear(),ee}function v(x){let b=[];if(x.shaderID?b.push(x.shaderID):(b.push(x.customVertexShaderID),b.push(x.customFragmentShaderID)),x.defines!==void 0)for(let P in x.defines)b.push(P),b.push(x.defines[P]);return x.isRawShaderMaterial===!1&&(m(b,x),g(b,x),b.push(s.outputColorSpace)),b.push(x.customProgramCacheKey),b.join()}function m(x,b){x.push(b.precision),x.push(b.outputColorSpace),x.push(b.envMapMode),x.push(b.envMapPMREM),x.push(b.envMapMaxLod),x.push(b.envMapSize),x.push(b.mapUv),x.push(b.alphaMapUv),x.push(b.lightMapUv),x.push(b.aoMapUv),x.push(b.bumpMapUv),x.push(b.normalMapUv),x.push(b.displacementMapUv),x.push(b.emissiveMapUv),x.push(b.metalnessMapUv),x.push(b.roughnessMapUv),x.push(b.anisotropyMapUv),x.push(b.clearcoatMapUv),x.push(b.clearcoatNormalMapUv),x.push(b.clearcoatRoughnessMapUv),x.push(b.diffuseRoughnessMapUv),x.push(b.iridescenceMapUv),x.push(b.iridescenceThicknessMapUv),x.push(b.sheenColorMapUv),x.push(b.sheenRoughnessMapUv),x.push(b.specularMapUv),x.push(b.specularColorMapUv),x.push(b.specularIntensityMapUv),x.push(b.transmissionMapUv),x.push(b.thicknessMapUv),x.push(b.combine),x.push(b.fogExp2),x.push(b.sizeAttenuation),x.push(b.morphTargetsCount),x.push(b.numSunLights),x.push(b.numDirLights),x.push(b.numPointLights),x.push(b.numSpotLights),x.push(b.numSpotLightMaps),x.push(b.numHemiLights),x.push(b.numRectAreaLights),x.push(b.numSunLightShadows),x.push(b.numDirLightShadows),x.push(b.numPointLightShadows),x.push(b.numSpotLightShadows),x.push(b.numSpotLightShadowsWithMaps),x.push(b.numLightProbes),x.push(b.numLightProbeGrids),x.push(b.shadowMapType),x.push(b.toneMapping),x.push(b.numClippingPlanes),x.push(b.numClipIntersection),x.push(b.depthPacking)}function g(x,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function _(x){let b=u[x.type],P;if(b){let E=Rn[b];P=Pd.clone(E.uniforms)}else P=x.uniforms;return P}function M(x,b){let P=h.get(b);return P!==void 0?++P.usedTimes:(P=new Tx(s,b,x,n),c.push(P),h.set(b,P)),P}function y(x){if(--x.usedTimes===0){let b=c.indexOf(x);c[b]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function T(x){a.remove(x)}function A(){a.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:_,acquireProgram:M,releaseProgram:y,releaseShaderCache:T,programs:c,dispose:A}}function Rx(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function i(o){s.delete(o)}function n(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function Px(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Kd(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function $d(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function o(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function a(u,f,p,v,m,g){let _=s[t];return _===void 0?(_={id:u.id,object:u,geometry:f,material:p,materialVariant:o(u),groupOrder:v,renderOrder:u.renderOrder,z:m,group:g},s[t]=_):(_.id=u.id,_.object=u,_.geometry=f,_.material=p,_.materialVariant=o(u),_.groupOrder=v,_.renderOrder=u.renderOrder,_.z=m,_.group=g),t++,_}function l(u,f,p,v,m,g,_){_.reversedDepth===!0&&(m=-m);let M=a(u,f,p,v,m,g);p.transmission>0?i.push(M):p.transparent===!0?n.push(M):e.push(M)}function c(u,f,p,v,m,g){let _=a(u,f,p,v,m,g);p.transmission>0?i.unshift(_):p.transparent===!0?n.unshift(_):e.unshift(_)}function h(u,f){e.length>1&&e.sort(u||Px),i.length>1&&i.sort(f||Kd),n.length>1&&n.sort(f||Kd)}function d(){for(let u=t,f=s.length;u<f;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:d,sort:h}}function Ix(){let s=new WeakMap;function t(i,n){let r=s.get(i),o;return r===void 0?(o=new $d,s.set(i,[o])):n>=r.length?(o=new $d,r.push(o)):o=r[n],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function Lx(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new q,color:new xe};break;case"SpotLight":e={position:new q,direction:new q,color:new xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new q,color:new xe,distance:0,decay:0};break;case"HemisphereLight":e={direction:new q,skyColor:new xe,groundColor:new xe};break;case"RectAreaLight":e={color:new xe,position:new q,halfWidth:new q,halfHeight:new q};break}return s[t.id]=e,e}}}function Dx(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var Nx=0;function Ux(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Fx(s){let t=new Lx,e=Dx(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new q);let n=new q,r=new Rt,o=new Rt;function a(c){let h=0,d=0,u=0;for(let D=0;D<9;D++)i.probe[D].set(0,0,0);let f=0,p=0,v=0,m=0,g=0,_=0,M=0,y=0,T=0,A=0,x=0,b=0,P=0,E=0;c.sort(Ux);for(let D=0,O=c.length;D<O;D++){let R=c[D],B=R.color,W=R.intensity,z=R.distance,Q=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===cs?Q=R.shadow.map.texture:Q=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)h+=B.r*W,d+=B.g*W,u+=B.b*W;else if(R.isLightProbe){for(let X=0;X<9;X++)i.probe[X].addScaledVector(R.sh.coefficients[X],W);E++}else if(R.isSunLight){let X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let J=R.shadow,nt=e.get(R);nt.shadowIntensity=J.intensity,nt.shadowBias=J.bias,nt.shadowNormalBias=J.normalBias,nt.shadowRadius=J.radius,nt.shadowMapSize.copy(J.mapSize).multiply(J.getFrameExtents()),i.sunShadow[p]=nt,i.sunShadowMap[p]=Q;let Ct=J.getViewportCount();for(let Ht=0;Ht<Ct;Ht++)i.sunShadowMatrix[v+Ht]=J.getMatrix(Ht),i.sunShadowCascade[v+Ht]=J._cascadeData[Ht];v+=Ct,p++}i.sun[f]=X,f++}else if(R.isDirectionalLight){let X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let J=R.shadow,nt=e.get(R);nt.shadowIntensity=J.intensity,nt.shadowBias=J.bias,nt.shadowNormalBias=J.normalBias,nt.shadowRadius=J.radius,nt.shadowMapSize=J.mapSize,i.directionalShadow[m]=nt,i.directionalShadowMap[m]=Q,i.directionalShadowMatrix[m]=R.shadow.matrix,T++}i.directional[m]=X,m++}else if(R.isSpotLight){let X=t.get(R);X.position.setFromMatrixPosition(R.matrixWorld),X.color.copy(B).multiplyScalar(W),X.distance=z,X.coneCos=Math.cos(R.angle),X.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),X.decay=R.decay,i.spot[_]=X;let J=R.shadow;if(R.map&&(i.spotLightMap[b]=R.map,b++,J.updateMatrices(R),R.castShadow&&P++),i.spotLightMatrix[_]=J.matrix,R.castShadow){let nt=e.get(R);nt.shadowIntensity=J.intensity,nt.shadowBias=J.bias,nt.shadowNormalBias=J.normalBias,nt.shadowRadius=J.radius,nt.shadowMapSize=J.mapSize,i.spotShadow[_]=nt,i.spotShadowMap[_]=Q,x++}_++}else if(R.isRectAreaLight){let X=t.get(R);X.color.copy(B).multiplyScalar(W),X.halfWidth.set(R.width*.5,0,0),X.halfHeight.set(0,R.height*.5,0),i.rectArea[M]=X,M++}else if(R.isPointLight){let X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),X.distance=R.distance,X.decay=R.decay,R.castShadow){let J=R.shadow,nt=e.get(R);nt.shadowIntensity=J.intensity,nt.shadowBias=J.bias,nt.shadowNormalBias=J.normalBias,nt.shadowRadius=J.radius,nt.shadowMapSize=J.mapSize,nt.shadowCameraNear=J.camera.near,nt.shadowCameraFar=J.camera.far,i.pointShadow[g]=nt,i.pointShadowMap[g]=Q,i.pointShadowMatrix[g]=R.shadow.matrix,A++}i.point[g]=X,g++}else if(R.isHemisphereLight){let X=t.get(R);X.skyColor.copy(R.color).multiplyScalar(W),X.groundColor.copy(R.groundColor).multiplyScalar(W),i.hemi[y]=X,y++}}M>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=St.LTC_FLOAT_1,i.rectAreaLTC2=St.LTC_FLOAT_2):(i.rectAreaLTC1=St.LTC_HALF_1,i.rectAreaLTC2=St.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let I=i.hash;(I.sunLength!==f||I.directionalLength!==m||I.pointLength!==g||I.spotLength!==_||I.rectAreaLength!==M||I.hemiLength!==y||I.numSunShadows!==p||I.numDirectionalShadows!==T||I.numPointShadows!==A||I.numSpotShadows!==x||I.numSpotMaps!==b||I.numLightProbes!==E)&&(i.sun.length=f,i.directional.length=m,i.spot.length=_,i.rectArea.length=M,i.point.length=g,i.hemi.length=y,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=A,i.pointShadowMap.length=A,i.pointShadowMatrix.length=A,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+b-P,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=P,i.numLightProbes=E,I.sunLength=f,I.directionalLength=m,I.pointLength=g,I.spotLength=_,I.rectAreaLength=M,I.hemiLength=y,I.numSunShadows=p,I.numDirectionalShadows=T,I.numPointShadows=A,I.numSpotShadows=x,I.numSpotMaps=b,I.numLightProbes=E,i.version=Nx++)}function l(c,h){let d=0,u=0,f=0,p=0,v=0,m=0,g=h.matrixWorldInverse;for(let _=0,M=c.length;_<M;_++){let y=c[_];if(y.isSunLight){let T=i.sun[d];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(g),d++}else if(y.isDirectionalLight){let T=i.directional[u];T.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(g),u++}else if(y.isSpotLight){let T=i.spot[p];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let T=i.rectArea[v];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),T.halfWidth.set(y.width*.5,0,0),T.halfHeight.set(0,y.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),v++}else if(y.isPointLight){let T=i.point[f];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let T=i.hemi[m];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function jd(s){let t=new Fx(s),e=[],i=[],n=[];function r(d){h.camera=d,e.length=0,i.length=0,n.length=0}function o(d){d.isLightProbeGrid?n.push(d):e.push(d)}function a(d){i.push(d)}function l(){t.setup(e),n.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Ox(s){let t=new WeakMap;function e(n,r=0){let o=t.get(n),a;return o===void 0?(a=new jd(s),t.set(n,[a])):r>=o.length?(a=new jd(s),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var Bx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zx=`uniform sampler2D shadow_pass;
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
}`,kx=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],Vx=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],Qd=new Rt,po=new q,Ah=new q;function Gx(s,t,e){let i=new As,n=new ue,r=new ue,o=new de,a=new Ta,l=new Aa,c={},h=e.maxTextureSize,d={[ls]:fi,[fi]:ls,[Oe]:Oe},u=new Te({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ue},radius:{value:4}},vertexShader:Bx,fragmentShader:zx}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new Ti;p.setAttribute("position",new ui(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Le(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=so;let g=this.type;this.render=function(A,x,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Yu&&(Zt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=so);let P=s.getRenderTarget(),E=s.getActiveCubeFace(),I=s.getActiveMipmapLevel(),D=s.state;D.setBlending(Cs),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let O=g!==this.type;O&&x.traverse(function(R){R.material&&(Array.isArray(R.material)?R.material.forEach(B=>B.needsUpdate=!0):R.material.needsUpdate=!0)});for(let R=0,B=A.length;R<B;R++){let W=A[R],z=W.shadow;if(z===void 0){Zt("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);let Q=z.getFrameExtents();n.multiply(Q),r.copy(z.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/Q.x),n.x=r.x*Q.x,z.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/Q.y),n.y=r.y*Q.y,z.mapSize.y=r.y));let X=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=X,z.map===null||O===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===hr){if(W.isPointLight){Zt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Ie(n.x,n.y,{format:cs,type:hn,minFilter:ke,magFilter:ke,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new di(n.x,n.y,en),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=zn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ai,z.map.depthTexture.magFilter=ai}else W.isPointLight?(z.map=new hs(n.x),z.map.depthTexture=new jr(n.x,$e)):(z.map=new Ie(n.x,n.y),z.map.depthTexture=new di(n.x,n.y,$e)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=zn,this.type===so?(z.map.depthTexture.compareFunction=X?mh:Hn,z.map.depthTexture.minFilter=ke,z.map.depthTexture.magFilter=ke):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ai,z.map.depthTexture.magFilter=ai);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);let J=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();W.isPointLight!==!0&&z.updateMatrices(W,b);let nt=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:b.layers;for(let Ct=0;Ct<J;Ct++){let Ht=z.getCamera(Ct);if(W.isPointLight){let K=z.camera,wt=z.matrix,Dt=W.distance||K.far;Dt!==K.far&&(K.far=Dt,K.updateProjectionMatrix()),po.setFromMatrixPosition(W.matrixWorld),K.position.copy(po),Ah.copy(K.position),Ah.add(kx[Ct]),K.up.copy(Vx[Ct]),K.lookAt(Ah),K.updateMatrixWorld(),wt.makeTranslation(-po.x,-po.y,-po.z),Qd.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Qd,K.coordinateSystem,K.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,Ct),s.clear();else{Ct===0&&(s.setRenderTarget(z.map),s.clear());let K=z.getViewport(Ct);o.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),D.viewport(o)}i=z.getFrustum(Ct),y(x,b,Ht,W,nt,this.type)}z.isPointLightShadow!==!0&&this.type===hr&&_(z,b),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(P,E,I)};function _(A,x){let b=t.update(v);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null?A.mapPass=new Ie(n.x,n.y,{format:cs,type:hn}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),u.uniforms.shadow_pass.value=A.map.depthTexture,u.uniforms.resolution.value.set(A.map.width,A.map.height),u.uniforms.radius.value=A.radius,s.setRenderTarget(A.mapPass),s.clear(),s.renderBufferDirect(x,null,b,u,v,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,s.setRenderTarget(A.map),s.clear(),s.renderBufferDirect(x,null,b,f,v,null)}function M(A,x,b,P){let E=null,I=b.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(I!==void 0)E=I;else if(E=b.isPointLight===!0?l:a,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let D=E.uuid,O=x.uuid,R=c[D];R===void 0&&(R={},c[D]=R);let B=R[O];B===void 0&&(B=E.clone(),R[O]=B,x.addEventListener("dispose",T)),E=B}if(E.visible=x.visible,E.wireframe=x.wireframe,P===hr?E.side=x.shadowSide!==null?x.shadowSide:x.side:E.side=x.shadowSide!==null?x.shadowSide:d[x.side],E.alphaMap=x.alphaMap,E.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,E.map=x.map,E.clipShadows=x.clipShadows,E.clippingPlanes=x.clippingPlanes,E.clipIntersection=x.clipIntersection,E.displacementMap=x.displacementMap,E.displacementScale=x.displacementScale,E.displacementBias=x.displacementBias,E.wireframeLinewidth=x.wireframeLinewidth,E.linewidth=x.linewidth,b.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let D=s.properties.get(E);D.light=b}return E}function y(A,x,b,P,E,I){if(A.visible===!1)return;if(A.layers.test(E)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&I===hr)&&(!A.frustumCulled||A.intersectsFrustum(i))){A.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,A.matrixWorld);let R=t.update(A),B=A.material;if(Array.isArray(B)){let W=R.groups;for(let z=0,Q=W.length;z<Q;z++){let X=W[z],J=B[X.materialIndex];if(J&&J.visible){let nt=M(A,J,P,I);A.onBeforeShadow(s,A,x,b,R,nt,X),s.renderBufferDirect(b,null,R,nt,A,X),A.onAfterShadow(s,A,x,b,R,nt,X)}}}else if(B.visible){let W=M(A,B,P,I);A.onBeforeShadow(s,A,x,b,R,W,null),s.renderBufferDirect(b,null,R,W,A,null),A.onAfterShadow(s,A,x,b,R,W,null)}}let O=A.children;for(let R=0,B=O.length;R<B;R++)y(O[R],x,b,P,E,I)}function T(A){A.target.removeEventListener("dispose",T);for(let b in c){let P=c[b],E=A.target.uuid;E in P&&(P[E].dispose(),delete P[E])}}}function Hx(s,t){function e(){let L=!1,et=new de,Z=null,pt=new de(0,0,0,0);return{setMask:function(ct){Z!==ct&&!L&&(s.colorMask(ct,ct,ct,ct),Z=ct)},setLocked:function(ct){L=ct},setClear:function(ct,dt,Bt,ie,ot){ot===!0&&(ct*=ie,dt*=ie,Bt*=ie),et.set(ct,dt,Bt,ie),pt.equals(et)===!1&&(s.clearColor(ct,dt,Bt,ie),pt.copy(et))},reset:function(){L=!1,Z=null,pt.set(-1,0,0,0)}}}function i(){let L=!1,et=!1,Z=null,pt=null,ct=null;return{setReversed:function(dt){if(et!==dt){let Bt=t.get("EXT_clip_control");dt?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT),et=dt;let ie=ct;ct=null,this.setClear(ie)}},getReversed:function(){return et},setTest:function(dt){dt?Tt(s.DEPTH_TEST):Qt(s.DEPTH_TEST)},setMask:function(dt){Z!==dt&&!L&&(s.depthMask(dt),Z=dt)},setFunc:function(dt){if(et&&(dt=Ed[dt]),pt!==dt){switch(dt){case ca:s.depthFunc(s.NEVER);break;case ha:s.depthFunc(s.ALWAYS);break;case ua:s.depthFunc(s.LESS);break;case es:s.depthFunc(s.LEQUAL);break;case da:s.depthFunc(s.EQUAL);break;case fa:s.depthFunc(s.GEQUAL);break;case pa:s.depthFunc(s.GREATER);break;case ma:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}pt=dt}},setLocked:function(dt){L=dt},setClear:function(dt){ct!==dt&&(ct=dt,et&&(dt=1-dt),s.clearDepth(dt))},reset:function(){L=!1,Z=null,pt=null,ct=null,et=!1}}}function n(){let L=!1,et=null,Z=null,pt=null,ct=null,dt=null,Bt=null,ie=null,ot=null;return{setTest:function(zt){L||(zt?Tt(s.STENCIL_TEST):Qt(s.STENCIL_TEST))},setMask:function(zt){et!==zt&&!L&&(s.stencilMask(zt),et=zt)},setFunc:function(zt,ee,Mt){(Z!==zt||pt!==ee||ct!==Mt)&&(s.stencilFunc(zt,ee,Mt),Z=zt,pt=ee,ct=Mt)},setOp:function(zt,ee,Mt){(dt!==zt||Bt!==ee||ie!==Mt)&&(s.stencilOp(zt,ee,Mt),dt=zt,Bt=ee,ie=Mt)},setLocked:function(zt){L=zt},setClear:function(zt){ot!==zt&&(s.clearStencil(zt),ot=zt)},reset:function(){L=!1,et=null,Z=null,pt=null,ct=null,dt=null,Bt=null,ie=null,ot=null}}}let r=new e,o=new i,a=new n,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,p=[],v=null,m=!1,g=null,_=null,M=null,y=null,T=null,A=null,x=null,b=new xe(0,0,0),P=0,E=!1,I=null,D=null,O=null,R=null,B=null,W=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,Q=0,X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(X)[1]),z=Q>=1):X.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),z=Q>=2);let J=null,nt={},Ct=s.getParameter(s.SCISSOR_BOX),Ht=s.getParameter(s.VIEWPORT),K=new de().fromArray(Ct),wt=new de().fromArray(Ht);function Dt(L,et,Z,pt){let ct=new Uint8Array(4),dt=s.createTexture();s.bindTexture(L,dt),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Bt=0;Bt<Z;Bt++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(et,0,s.RGBA,1,1,pt,0,s.RGBA,s.UNSIGNED_BYTE,ct):s.texImage2D(et+Bt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ct);return dt}let Wt={};Wt[s.TEXTURE_2D]=Dt(s.TEXTURE_2D,s.TEXTURE_2D,1),Wt[s.TEXTURE_CUBE_MAP]=Dt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Wt[s.TEXTURE_2D_ARRAY]=Dt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Wt[s.TEXTURE_3D]=Dt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Tt(s.DEPTH_TEST),o.setFunc(es),Pi(!1),Be(Yc),Tt(s.CULL_FACE),ci(Cs);function Tt(L){h[L]!==!0&&(s.enable(L),h[L]=!0)}function Qt(L){h[L]!==!1&&(s.disable(L),h[L]=!1)}function qe(L,et){return u[L]!==et?(s.bindFramebuffer(L,et),u[L]=et,L===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=et),L===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=et),!0):!1}function Jt(L,et){let Z=p,pt=!1;if(L){Z=f.get(et),Z===void 0&&(Z=[],f.set(et,Z));let ct=L.textures;if(Z.length!==ct.length||Z[0]!==s.COLOR_ATTACHMENT0){for(let dt=0,Bt=ct.length;dt<Bt;dt++)Z[dt]=s.COLOR_ATTACHMENT0+dt;Z.length=ct.length,pt=!0}}else Z[0]!==s.BACK&&(Z[0]=s.BACK,pt=!0);pt&&s.drawBuffers(Z)}function Se(L){return v!==L?(s.useProgram(L),v=L,!0):!1}let Ee={[Rs]:s.FUNC_ADD,[Ju]:s.FUNC_SUBTRACT,[Ku]:s.FUNC_REVERSE_SUBTRACT};Ee[$u]=s.MIN,Ee[ju]=s.MAX;let ae={[Qu]:s.ZERO,[td]:s.ONE,[ed]:s.SRC_COLOR,[$c]:s.SRC_ALPHA,[ad]:s.SRC_ALPHA_SATURATE,[rd]:s.DST_COLOR,[nd]:s.DST_ALPHA,[id]:s.ONE_MINUS_SRC_COLOR,[jc]:s.ONE_MINUS_SRC_ALPHA,[od]:s.ONE_MINUS_DST_COLOR,[sd]:s.ONE_MINUS_DST_ALPHA,[ld]:s.CONSTANT_COLOR,[cd]:s.ONE_MINUS_CONSTANT_COLOR,[hd]:s.CONSTANT_ALPHA,[ud]:s.ONE_MINUS_CONSTANT_ALPHA};function ci(L,et,Z,pt,ct,dt,Bt,ie,ot,zt){if(L===Cs){m===!0&&(Qt(s.BLEND),m=!1);return}if(m===!1&&(Tt(s.BLEND),m=!0),L!==Zu){if(L!==g||zt!==E){if((_!==Rs||T!==Rs)&&(s.blendEquation(s.FUNC_ADD),_=Rs,T=Rs),zt)switch(L){case ur:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Zc:s.blendFunc(s.ONE,s.ONE);break;case Jc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Kc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Kt("WebGLState: Invalid blending: ",L);break}else switch(L){case ur:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Zc:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Jc:Kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Kc:Kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Kt("WebGLState: Invalid blending: ",L);break}M=null,y=null,A=null,x=null,b.set(0,0,0),P=0,g=L,E=zt}return}ct=ct||et,dt=dt||Z,Bt=Bt||pt,(et!==_||ct!==T)&&(s.blendEquationSeparate(Ee[et],Ee[ct]),_=et,T=ct),(Z!==M||pt!==y||dt!==A||Bt!==x)&&(s.blendFuncSeparate(ae[Z],ae[pt],ae[dt],ae[Bt]),M=Z,y=pt,A=dt,x=Bt),(ie.equals(b)===!1||ot!==P)&&(s.blendColor(ie.r,ie.g,ie.b,ot),b.copy(ie),P=ot),g=L,E=!1}function Ze(L,et){L.side===Oe?Qt(s.CULL_FACE):Tt(s.CULL_FACE);let Z=L.side===fi;et&&(Z=!Z),Pi(Z),L.blending===ur&&L.transparent===!1?ci(Cs):ci(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let pt=L.stencilWrite;a.setTest(pt),pt&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),ii(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Tt(s.SAMPLE_ALPHA_TO_COVERAGE):Qt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Pi(L){I!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),I=L)}function Be(L){L!==qu?(Tt(s.CULL_FACE),L!==D&&(L===Yc?s.cullFace(s.BACK):L===Xu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Qt(s.CULL_FACE),D=L}function yn(L){L!==O&&(z&&s.lineWidth(L),O=L)}function ii(L,et,Z){L?(Tt(s.POLYGON_OFFSET_FILL),(R!==et||B!==Z)&&(R=et,B=Z,o.getReversed()&&(et=-et,Z=-Z),s.polygonOffset(et,Z))):Qt(s.POLYGON_OFFSET_FILL)}function Yi(L){L?Tt(s.SCISSOR_TEST):Qt(s.SCISSOR_TEST)}function Zi(L){L===void 0&&(L=s.TEXTURE0+W-1),J!==L&&(s.activeTexture(L),J=L)}function Ji(L,et,Z){Z===void 0&&(J===null?Z=s.TEXTURE0+W-1:Z=J);let pt=nt[Z];pt===void 0&&(pt={type:void 0,texture:void 0},nt[Z]=pt),(pt.type!==L||pt.texture!==et)&&(J!==Z&&(s.activeTexture(Z),J=Z),s.bindTexture(L,et||Wt[L]),pt.type=L,pt.texture=et)}function F(){let L=nt[J];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Ki(){try{s.compressedTexImage2D(...arguments)}catch(L){Kt("WebGLState:",L)}}function Ue(){try{s.compressedTexImage3D(...arguments)}catch(L){Kt("WebGLState:",L)}}function Fe(){try{s.texSubImage2D(...arguments)}catch(L){Kt("WebGLState:",L)}}function yt(){try{s.texSubImage3D(...arguments)}catch(L){Kt("WebGLState:",L)}}function Je(){try{s.compressedTexSubImage2D(...arguments)}catch(L){Kt("WebGLState:",L)}}function qt(){try{s.compressedTexSubImage3D(...arguments)}catch(L){Kt("WebGLState:",L)}}function $t(){try{s.texStorage2D(...arguments)}catch(L){Kt("WebGLState:",L)}}function C(){try{s.texStorage3D(...arguments)}catch(L){Kt("WebGLState:",L)}}function S(){try{s.texImage2D(...arguments)}catch(L){Kt("WebGLState:",L)}}function V(){try{s.texImage3D(...arguments)}catch(L){Kt("WebGLState:",L)}}function rt(L){return d[L]!==void 0?d[L]:s.getParameter(L)}function it(L,et){d[L]!==et&&(s.pixelStorei(L,et),d[L]=et)}function ut(L){K.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),K.copy(L))}function gt(L){wt.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),wt.copy(L))}function $(L,et){let Z=c.get(et);Z===void 0&&(Z=new WeakMap,c.set(et,Z));let pt=Z.get(L);pt===void 0&&(pt=s.getUniformBlockIndex(et,L.name),s.uniformBlockBinding(et,pt,pt),Z.set(L,pt))}function tt(L,et,Z){let ct=c.get(et).get(L);l[ct]!==Z&&(s.bindBufferBase(s.UNIFORM_BUFFER,ct,Z),l[ct]=Z)}function ft(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},d={},J=null,nt={},u={},l={},f=new WeakMap,p=[],v=null,m=!1,g=null,_=null,M=null,y=null,T=null,A=null,x=null,b=new xe(0,0,0),P=0,E=!1,I=null,D=null,O=null,R=null,B=null,K.set(0,0,s.canvas.width,s.canvas.height),wt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Tt,disable:Qt,bindFramebuffer:qe,drawBuffers:Jt,useProgram:Se,setBlending:ci,setMaterial:Ze,setFlipSided:Pi,setCullFace:Be,setLineWidth:yn,setPolygonOffset:ii,setScissorTest:Yi,activeTexture:Zi,bindTexture:Ji,unbindTexture:F,compressedTexImage2D:Ki,compressedTexImage3D:Ue,texImage2D:S,texImage3D:V,pixelStorei:it,getParameter:rt,updateUBOMapping:$,uniformBlockBinding:tt,texStorage2D:$t,texStorage3D:C,texSubImage2D:Fe,texSubImage3D:yt,compressedTexSubImage2D:Je,compressedTexSubImage3D:qt,scissor:ut,viewport:gt,reset:ft}}function Wx(s,t,e,i,n,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ue,h=new WeakMap,d=new Set,u,f=new WeakMap,p=new Set,v=new FinalizationRegistry(C=>p.delete(C)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,S){return m?new OffscreenCanvas(C,S):nr("canvas")}function _(C,S,V){let rt=1,it=$t(C);if((it.width>V||it.height>V)&&(rt=V/Math.max(it.width,it.height)),rt<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ut=Math.floor(rt*it.width),gt=Math.floor(rt*it.height);u===void 0&&(u=g(ut,gt));let $=S?g(ut,gt):u;return $.width=ut,$.height=gt,$.getContext("2d").drawImage(C,0,0,ut,gt),Zt("WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+ut+"x"+gt+")."),$}else return"data"in C&&Zt("WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),C;return C}function M(C){return C.generateMipmaps}function y(C){s.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function A(C,S,V,rt,it,ut=!1){if(C!==null){if(s[C]!==void 0)return s[C];Zt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let gt;rt&&(gt=t.get("EXT_texture_norm16"),gt||Zt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=S;if(S===s.RED&&(V===s.FLOAT&&($=s.R32F),V===s.HALF_FLOAT&&($=s.R16F),V===s.UNSIGNED_BYTE&&($=s.R8),V===s.UNSIGNED_SHORT&&gt&&($=gt.R16_EXT),V===s.SHORT&&gt&&($=gt.R16_SNORM_EXT)),S===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.R8UI),V===s.UNSIGNED_SHORT&&($=s.R16UI),V===s.UNSIGNED_INT&&($=s.R32UI),V===s.BYTE&&($=s.R8I),V===s.SHORT&&($=s.R16I),V===s.INT&&($=s.R32I)),S===s.RG&&(V===s.FLOAT&&($=s.RG32F),V===s.HALF_FLOAT&&($=s.RG16F),V===s.UNSIGNED_BYTE&&($=s.RG8),V===s.UNSIGNED_SHORT&&gt&&($=gt.RG16_EXT),V===s.SHORT&&gt&&($=gt.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.RG8UI),V===s.UNSIGNED_SHORT&&($=s.RG16UI),V===s.UNSIGNED_INT&&($=s.RG32UI),V===s.BYTE&&($=s.RG8I),V===s.SHORT&&($=s.RG16I),V===s.INT&&($=s.RG32I)),S===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.RGB8UI),V===s.UNSIGNED_SHORT&&($=s.RGB16UI),V===s.UNSIGNED_INT&&($=s.RGB32UI),V===s.BYTE&&($=s.RGB8I),V===s.SHORT&&($=s.RGB16I),V===s.INT&&($=s.RGB32I)),S===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.RGBA8UI),V===s.UNSIGNED_SHORT&&($=s.RGBA16UI),V===s.UNSIGNED_INT&&($=s.RGBA32UI),V===s.BYTE&&($=s.RGBA8I),V===s.SHORT&&($=s.RGBA16I),V===s.INT&&($=s.RGBA32I)),S===s.RGB&&(V===s.UNSIGNED_SHORT&&gt&&($=gt.RGB16_EXT),V===s.SHORT&&gt&&($=gt.RGB16_SNORM_EXT),V===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),V===s.UNSIGNED_INT_10F_11F_11F_REV&&($=s.R11F_G11F_B10F)),S===s.RGBA){let tt=ut?Hr:he.getTransfer(it);V===s.FLOAT&&($=s.RGBA32F),V===s.HALF_FLOAT&&($=s.RGBA16F),V===s.UNSIGNED_BYTE&&($=tt===Me?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT&&gt&&($=gt.RGBA16_EXT),V===s.SHORT&&gt&&($=gt.RGBA16_SNORM_EXT),V===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function x(C,S){let V;return C?S===null||S===$e||S===Is?V=s.DEPTH24_STENCIL8:S===en?V=s.DEPTH32F_STENCIL8:S===fr&&(V=s.DEPTH24_STENCIL8,Zt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===$e||S===Is?V=s.DEPTH_COMPONENT24:S===en?V=s.DEPTH_COMPONENT32F:S===fr&&(V=s.DEPTH_COMPONENT16),V}function b(C,S){return M(C)===!0||C.isFramebufferTexture&&C.minFilter!==ai&&C.minFilter!==ke?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function P(C){let S=new WeakRef(C);i.get(C).__ref=S,p.add(S),v.register(C,S,S)}function E(C){let S=i.get(C).__ref;S!==void 0&&(p.delete(S),v.unregister(S))}function I(C){O(C.target)}function D(C){R(C.target)}function O(C){C.removeEventListener("dispose",I),E(C),W(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&d.delete(C)}function R(C){C.removeEventListener("dispose",D),E(C),Q(C)}function B(){for(let C of p){let S=C.deref();S!==void 0&&(S.isRenderTarget===!0?R(S):O(S))}p.clear(),d.clear()}function W(C){let S=i.get(C);if(S.__webglInit===void 0)return;let V=C.source,rt=f.get(V);if(rt){let it=rt[S.__cacheKey];it.usedTimes--,it.usedTimes===0&&z(C),Object.keys(rt).length===0&&f.delete(V)}i.remove(C)}function z(C){let S=i.get(C);s.deleteTexture(S.__webglTexture);let V=C.source,rt=f.get(V);delete rt[S.__cacheKey],o.memory.textures--}function Q(C){let S=i.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();let V=C.depthTexture;if(V&&V.renderTarget===C&&O(V),C.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(S.__webglFramebuffer[it]))for(let ut=0;ut<S.__webglFramebuffer[it].length;ut++)s.deleteFramebuffer(S.__webglFramebuffer[it][ut]);else s.deleteFramebuffer(S.__webglFramebuffer[it]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[it])}else{if(Array.isArray(S.__webglFramebuffer))for(let it=0;it<S.__webglFramebuffer.length;it++)s.deleteFramebuffer(S.__webglFramebuffer[it]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let it=0;it<S.__webglColorRenderbuffer.length;it++)S.__webglColorRenderbuffer[it]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[it]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let rt=C.textures;for(let it=0,ut=rt.length;it<ut;it++){let gt=i.get(rt[it]);gt.__webglTexture&&(s.deleteTexture(gt.__webglTexture),o.memory.textures--),i.remove(rt[it])}i.remove(C)}let X=0;function J(){X=0}function nt(){return X}function Ct(C){X=C}function Ht(){let C=X;return C>=n.maxTextures&&Zt("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+n.maxTextures),X+=1,C}function K(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function wt(C,S){let V=i.get(C);if(C.isVideoTexture&&Je(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&V.__version!==C.version){let rt=C.image;if(rt===null)Zt("WebGLRenderer: Texture marked for update but no image data found.");else if(rt.complete===!1)Zt("WebGLRenderer: Texture marked for update but image is incomplete");else{Ze(V,C,S);return}}else C.isExternalTexture&&(V.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+S)}function Dt(C,S){let V=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){Ze(V,C,S);return}else C.isExternalTexture&&(V.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+S)}function Wt(C,S){let V=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){Ze(V,C,S);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+S)}function Tt(C,S){let V=i.get(C);if(C.version>0&&V.__version!==C.version){Pi(V,C,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+S)}let Qt={[ir]:s.REPEAT,[ji]:s.CLAMP_TO_EDGE,[ga]:s.MIRRORED_REPEAT},qe={[ai]:s.NEAREST,[pd]:s.NEAREST_MIPMAP_NEAREST,[ro]:s.NEAREST_MIPMAP_LINEAR,[ke]:s.LINEAR,[ka]:s.LINEAR_MIPMAP_NEAREST,[zi]:s.LINEAR_MIPMAP_LINEAR},Jt={[vd]:s.NEVER,[gh]:s.ALWAYS,[_d]:s.LESS,[Hn]:s.LEQUAL,[yd]:s.EQUAL,[mh]:s.GEQUAL,[bd]:s.GREATER,[Md]:s.NOTEQUAL};function Se(C,S){if(S.type===en&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===ke||S.magFilter===ka||S.magFilter===ro||S.magFilter===zi||S.minFilter===ke||S.minFilter===ka||S.minFilter===ro||S.minFilter===zi)&&Zt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,Qt[S.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Qt[S.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Qt[S.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,qe[S.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,qe[S.minFilter]),S.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,Jt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===ai||S.minFilter!==ro&&S.minFilter!==zi||S.type===en&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let V=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function Ee(C,S){let V=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",I),P(S));let rt=S.source,it=f.get(rt);it===void 0&&(it={},f.set(rt,it));let ut=K(S);if(ut!==C.__cacheKey){it[ut]===void 0&&(it[ut]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,V=!0),it[ut].usedTimes++;let gt=it[C.__cacheKey];gt!==void 0&&(it[C.__cacheKey].usedTimes--,gt.usedTimes===0&&z(S)),C.__cacheKey=ut,C.__webglTexture=it[ut].texture}return V}function ae(C,S,V){return Math.floor(Math.floor(C/V)/S)}function ci(C,S,V,rt){let ut=C.updateRanges;if(ut.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,V,rt,S.data);else{ut.sort((L,et)=>L.start-et.start);let gt=0;for(let L=1;L<ut.length;L++){let et=ut[gt],Z=ut[L],pt=et.start+et.count,ct=ae(Z.start,S.width,4),dt=ae(et.start,S.width,4);Z.start<=pt+1&&ct===dt&&ae(Z.start+Z.count-1,S.width,4)===ct?et.count=Math.max(et.count,Z.start+Z.count-et.start):(++gt,ut[gt]=Z)}ut.length=gt+1;let $=e.getParameter(s.UNPACK_ROW_LENGTH),tt=e.getParameter(s.UNPACK_SKIP_PIXELS),ft=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let L=0,et=ut.length;L<et;L++){let Z=ut[L],pt=Math.floor(Z.start/4),ct=Math.ceil(Z.count/4),dt=pt%S.width,Bt=Math.floor(pt/S.width),ie=ct,ot=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,dt),e.pixelStorei(s.UNPACK_SKIP_ROWS,Bt),e.texSubImage2D(s.TEXTURE_2D,0,dt,Bt,ie,ot,V,rt,S.data)}C.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,$),e.pixelStorei(s.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(s.UNPACK_SKIP_ROWS,ft)}}function Ze(C,S,V){let rt=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(rt=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(rt=s.TEXTURE_3D);let it=Ee(C,S),ut=S.source;e.bindTexture(rt,C.__webglTexture,s.TEXTURE0+V);let gt=i.get(ut);if(ut.version!==gt.__version||it===!0){if(e.activeTexture(s.TEXTURE0+V),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let ot=he.getPrimaries(he.workingColorSpace),zt=S.colorSpace===un?null:he.getPrimaries(S.colorSpace),ee=S.colorSpace===un||ot===zt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let tt=_(S.image,!1,n.maxTextureSize);tt=qt(S,tt);let ft=r.convert(S.format,S.colorSpace),L=r.convert(S.type),et=A(S.internalFormat,ft,L,S.normalized,S.colorSpace,S.isVideoTexture);Se(rt,S);let Z,pt=S.mipmaps,ct=S.isVideoTexture!==!0,dt=gt.__version===void 0||it===!0,Bt=ut.dataReady,ie=b(S,tt);if(S.isDepthTexture)et=x(S.format===Gn,S.type),dt&&(ct?e.texStorage2D(s.TEXTURE_2D,1,et,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,et,tt.width,tt.height,0,ft,L,null));else if(S.isDataTexture)if(pt.length>0){ct&&dt&&e.texStorage2D(s.TEXTURE_2D,ie,et,pt[0].width,pt[0].height);for(let ot=0,zt=pt.length;ot<zt;ot++)Z=pt[ot],ct?Bt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,Z.width,Z.height,ft,L,Z.data):e.texImage2D(s.TEXTURE_2D,ot,et,Z.width,Z.height,0,ft,L,Z.data);S.generateMipmaps=!1}else ct?(dt&&e.texStorage2D(s.TEXTURE_2D,ie,et,tt.width,tt.height),Bt&&ci(S,tt,ft,L)):e.texImage2D(s.TEXTURE_2D,0,et,tt.width,tt.height,0,ft,L,tt.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){ct&&dt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ie,et,pt[0].width,pt[0].height,tt.depth);for(let ot=0,zt=pt.length;ot<zt;ot++)if(Z=pt[ot],S.format!==ki)if(ft!==null)if(ct){if(Bt)if(S.layerUpdates.size>0){let ee=wh(Z.width,Z.height,S.format,S.type);for(let Mt of S.layerUpdates){let we=Z.data.subarray(Mt*ee/Z.data.BYTES_PER_ELEMENT,(Mt+1)*ee/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,Mt,Z.width,Z.height,1,ft,we)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,0,Z.width,Z.height,tt.depth,ft,Z.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ot,et,Z.width,Z.height,tt.depth,0,Z.data,0,0);else Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ct?Bt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,0,Z.width,Z.height,tt.depth,ft,L,Z.data):e.texImage3D(s.TEXTURE_2D_ARRAY,ot,et,Z.width,Z.height,tt.depth,0,ft,L,Z.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{ct&&dt&&e.texStorage2D(s.TEXTURE_2D,ie,et,pt[0].width,pt[0].height);for(let ot=0,zt=pt.length;ot<zt;ot++)Z=pt[ot],S.format!==ki?ft!==null?ct?Bt&&e.compressedTexSubImage2D(s.TEXTURE_2D,ot,0,0,Z.width,Z.height,ft,Z.data):e.compressedTexImage2D(s.TEXTURE_2D,ot,et,Z.width,Z.height,0,Z.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ct?Bt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,Z.width,Z.height,ft,L,Z.data):e.texImage2D(s.TEXTURE_2D,ot,et,Z.width,Z.height,0,ft,L,Z.data)}else if(S.isDataArrayTexture)if(ct){if(dt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ie,et,tt.width,tt.height,tt.depth),Bt)if(S.layerUpdates.size>0){let ot=wh(tt.width,tt.height,S.format,S.type);for(let zt of S.layerUpdates){let ee=tt.data.subarray(zt*ot/tt.data.BYTES_PER_ELEMENT,(zt+1)*ot/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,zt,tt.width,tt.height,1,ft,L,ee)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,ft,L,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,et,tt.width,tt.height,tt.depth,0,ft,L,tt.data);else if(S.isData3DTexture)ct?(dt&&e.texStorage3D(s.TEXTURE_3D,ie,et,tt.width,tt.height,tt.depth),Bt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,ft,L,tt.data)):e.texImage3D(s.TEXTURE_3D,0,et,tt.width,tt.height,tt.depth,0,ft,L,tt.data);else if(S.isFramebufferTexture){if(dt)if(ct)e.texStorage2D(s.TEXTURE_2D,ie,et,tt.width,tt.height);else{let ot=tt.width,zt=tt.height;for(let ee=0;ee<ie;ee++)e.texImage2D(s.TEXTURE_2D,ee,et,ot,zt,0,ft,L,null),ot>>=1,zt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in s){let ot=s.canvas;if(ot.hasAttribute("layoutsubtree")||ot.setAttribute("layoutsubtree","true"),tt.parentNode!==ot){ot.appendChild(tt),d.add(S),ot.onpaint=zt=>{let ee=zt.changedElements;for(let Mt of d)ee.includes(Mt.image)&&(Mt.needsUpdate=!0)},ot.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,tt);else{let ee=s.RGBA,Mt=s.RGBA,we=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,ee,Mt,we,tt)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(pt.length>0){if(ct&&dt){let ot=$t(pt[0]);e.texStorage2D(s.TEXTURE_2D,ie,et,ot.width,ot.height)}for(let ot=0,zt=pt.length;ot<zt;ot++)Z=pt[ot],ct?Bt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,ft,L,Z):e.texImage2D(s.TEXTURE_2D,ot,et,ft,L,Z);S.generateMipmaps=!1}else if(ct){if(dt){let ot=$t(tt);e.texStorage2D(s.TEXTURE_2D,ie,et,ot.width,ot.height)}Bt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ft,L,tt)}else e.texImage2D(s.TEXTURE_2D,0,et,ft,L,tt);M(S)&&S.mipmapsAutoUpdate===!0&&y(rt),gt.__version=ut.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Pi(C,S,V){if(S.image.length!==6)return;let rt=Ee(C,S),it=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+V);let ut=i.get(it);if(it.version!==ut.__version||rt===!0){e.activeTexture(s.TEXTURE0+V);let gt=he.getPrimaries(he.workingColorSpace),$=S.colorSpace===un?null:he.getPrimaries(S.colorSpace),tt=S.colorSpace===un||gt===$?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let ft=S.isCompressedTexture||S.image[0].isCompressedTexture,L=S.image[0]&&S.image[0].isDataTexture,et=[];for(let Mt=0;Mt<6;Mt++)!ft&&!L?et[Mt]=_(S.image[Mt],!0,n.maxCubemapSize):et[Mt]=L?S.image[Mt].image:S.image[Mt],et[Mt]=qt(S,et[Mt]);let Z=et[0],pt=r.convert(S.format,S.colorSpace),ct=r.convert(S.type),dt=A(S.internalFormat,pt,ct,S.normalized,S.colorSpace),Bt=S.isVideoTexture!==!0,ie=ut.__version===void 0||rt===!0,ot=it.dataReady,zt=b(S,Z);Se(s.TEXTURE_CUBE_MAP,S);let ee;if(S.isDepthTexture){if(dt=x(S.format===Gn,S.type),ie)if(Bt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,dt,Z.width,Z.height);else for(let Mt=0;Mt<6;Mt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,dt,Z.width,Z.height,0,pt,ct,null)}else if(ft){Bt&&ie&&e.texStorage2D(s.TEXTURE_CUBE_MAP,zt,dt,Z.width,Z.height);for(let Mt=0;Mt<6;Mt++){ee=et[Mt].mipmaps;for(let we=0;we<ee.length;we++){let ni=ee[we];S.format!==ki?pt!==null?Bt?ot&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we,0,0,ni.width,ni.height,pt,ni.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we,dt,ni.width,ni.height,0,ni.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we,0,0,ni.width,ni.height,pt,ct,ni.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we,dt,ni.width,ni.height,0,pt,ct,ni.data)}}}else{if(ee=S.mipmaps,Bt&&ie){ee.length>0&&zt++;let Mt=$t(et[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,zt,dt,Mt.width,Mt.height)}for(let Mt=0;Mt<6;Mt++)if(L){Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,et[Mt].width,et[Mt].height,pt,ct,et[Mt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,dt,et[Mt].width,et[Mt].height,0,pt,ct,et[Mt].data);for(let we=0;we<ee.length;we++){let Zn=ee[we].image[Mt].image;Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we+1,0,0,Zn.width,Zn.height,pt,ct,Zn.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we+1,dt,Zn.width,Zn.height,0,pt,ct,Zn.data)}}else{Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,pt,ct,et[Mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,dt,pt,ct,et[Mt]);for(let we=0;we<ee.length;we++){let ni=ee[we];Bt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we+1,0,0,pt,ct,ni.image[Mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,we+1,dt,pt,ct,ni.image[Mt])}}}M(S)&&S.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),ut.__version=it.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Be(C,S,V,rt,it,ut){let gt=r.convert(V.format,V.colorSpace),$=r.convert(V.type),tt=A(V.internalFormat,gt,$,V.normalized,V.colorSpace),ft=i.get(S),L=i.get(V);if(L.__renderTarget=S,!ft.__hasExternalTextures){let et=Math.max(1,S.width>>ut),Z=Math.max(1,S.height>>ut);it===s.TEXTURE_3D||it===s.TEXTURE_2D_ARRAY?e.texImage3D(it,ut,tt,et,Z,S.depth,0,gt,$,null):e.texImage2D(it,ut,tt,et,Z,0,gt,$,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),yt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,rt,it,L.__webglTexture,0,Fe(S)):(it===s.TEXTURE_2D||it>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,rt,it,L.__webglTexture,ut),e.bindFramebuffer(s.FRAMEBUFFER,null)}function yn(C,S,V){if(s.bindRenderbuffer(s.RENDERBUFFER,C),S.depthBuffer){let rt=S.depthTexture,it=rt&&rt.isDepthTexture?rt.type:null,ut=x(S.stencilBuffer,it),gt=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;yt(S)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Fe(S),ut,S.width,S.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,Fe(S),ut,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,ut,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,gt,s.RENDERBUFFER,C)}else{let rt=S.textures;for(let it=0;it<rt.length;it++){let ut=rt[it],gt=r.convert(ut.format,ut.colorSpace),$=r.convert(ut.type),tt=A(ut.internalFormat,gt,$,ut.normalized,ut.colorSpace);yt(S)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Fe(S),tt,S.width,S.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,Fe(S),tt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,tt,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function ii(C,S,V){let rt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let it=i.get(S.depthTexture);it.__renderTarget=S;let ut=rt?S.depthTexture.image[0]:S.depthTexture.image;(!it.__webglTexture||ut.width!==S.width||ut.height!==S.height)&&(ut.width=S.width,ut.height=S.height,S.depthTexture.needsUpdate=!0),rt?Tt(S.depthTexture,0):wt(S.depthTexture,0);let gt=it.__webglTexture,$=Fe(S),tt=rt?s.TEXTURE_CUBE_MAP_POSITIVE_X+V:s.TEXTURE_2D,ft=S.depthTexture.format===Gn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===zn)yt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,tt,gt,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,ft,tt,gt,0);else if(S.depthTexture.format===Gn)yt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,tt,gt,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,ft,tt,gt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Yi(C){let S=i.get(C),V=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let rt=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),rt){let it=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,rt.removeEventListener("dispose",it)};rt.addEventListener("dispose",it),S.__depthDisposeCallback=it}S.__boundDepthTexture=rt}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(V)for(let rt=0;rt<6;rt++)ii(S.__webglFramebuffer[rt],C,rt);else C.texture.mipmaps.length>0?ii(S.__webglFramebuffer[0],C,0):ii(S.__webglFramebuffer,C,0);else if(V){S.__webglDepthbuffer=[];for(let rt=0;rt<6;rt++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[rt]),S.__webglDepthbuffer[rt]===void 0)S.__webglDepthbuffer[rt]=s.createRenderbuffer(),yn(S.__webglDepthbuffer[rt],C,!1);else{let it=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=S.__webglDepthbuffer[rt];s.bindRenderbuffer(s.RENDERBUFFER,ut),s.framebufferRenderbuffer(s.FRAMEBUFFER,it,s.RENDERBUFFER,ut)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),yn(S.__webglDepthbuffer,C,!1);else{let it=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,ut),s.framebufferRenderbuffer(s.FRAMEBUFFER,it,s.RENDERBUFFER,ut)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Zi(C,S,V){let rt=i.get(C);S!==void 0&&Be(rt.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&Yi(C)}function Ji(C){let S=C.texture,V=i.get(C),rt=i.get(S);C.addEventListener("dispose",D),P(C);let it=C.textures,ut=C.isWebGLCubeRenderTarget===!0,gt=it.length>1;if(gt||(rt.__webglTexture===void 0&&(rt.__webglTexture=s.createTexture()),rt.__version=S.version,o.memory.textures++),ut){V.__webglFramebuffer=[];for(let $=0;$<6;$++)if(S.mipmaps.length>0){V.__webglFramebuffer[$]=[];for(let tt=0;tt<S.mipmaps.length;tt++)V.__webglFramebuffer[$][tt]=s.createFramebuffer()}else V.__webglFramebuffer[$]=s.createFramebuffer()}else{if(S.mipmaps.length>0){V.__webglFramebuffer=[];for(let $=0;$<S.mipmaps.length;$++)V.__webglFramebuffer[$]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(gt)for(let $=0,tt=it.length;$<tt;$++){let ft=i.get(it[$]);ft.__webglTexture===void 0&&(ft.__webglTexture=s.createTexture(),o.memory.textures++)}if(C.samples>0&&yt(C)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let $=0;$<it.length;$++){let tt=it[$];V.__webglColorRenderbuffer[$]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[$]);let ft=r.convert(tt.format,tt.colorSpace),L=r.convert(tt.type),et=A(tt.internalFormat,ft,L,tt.normalized,tt.colorSpace,C.isXRRenderTarget===!0),Z=Fe(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Z,et,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+$,s.RENDERBUFFER,V.__webglColorRenderbuffer[$])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),yn(V.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(ut){e.bindTexture(s.TEXTURE_CUBE_MAP,rt.__webglTexture),Se(s.TEXTURE_CUBE_MAP,S);for(let $=0;$<6;$++)if(S.mipmaps.length>0)for(let tt=0;tt<S.mipmaps.length;tt++)Be(V.__webglFramebuffer[$][tt],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+$,tt);else Be(V.__webglFramebuffer[$],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);M(S)?y(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(gt){for(let $=0,tt=it.length;$<tt;$++){let ft=it[$],L=i.get(ft),et=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(et=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(et,L.__webglTexture),Se(et,ft),Be(V.__webglFramebuffer,C,ft,s.COLOR_ATTACHMENT0+$,et,0),M(ft)&&y(et)}e.unbindTexture()}else{let $=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&($=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture($,rt.__webglTexture),Se($,S),S.mipmaps.length>0)for(let tt=0;tt<S.mipmaps.length;tt++)Be(V.__webglFramebuffer[tt],C,S,s.COLOR_ATTACHMENT0,$,tt);else Be(V.__webglFramebuffer,C,S,s.COLOR_ATTACHMENT0,$,0);M(S)?y($):S.mipmaps.length>0&&s.texParameteri($,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&Yi(C)}function F(C){let S=C.textures;for(let V=0,rt=S.length;V<rt;V++){let it=S[V];if(M(it)&&it.mipmapsAutoUpdate===!0){let ut=T(C),gt=i.get(it).__webglTexture;e.bindTexture(ut,gt),y(ut),e.unbindTexture()}}}let Ki=[];function Ue(C){if(C.samples>0){if(yt(C)===!1){let S=C.textures,V=C.width,rt=C.height,it=s.COLOR_BUFFER_BIT,ut=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=i.get(C),$=S.length>1;if($)for(let ft=0;ft<S.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,gt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let ft=0;ft<S.length;ft++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(it|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(it|=s.STENCIL_BUFFER_BIT)),$){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,gt.__webglColorRenderbuffer[ft]);let L=i.get(S[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,L,0)}s.blitFramebuffer(0,0,V,rt,0,0,V,rt,it,s.NEAREST),l===!0&&(Ki.length=0,Ki.push(s.COLOR_ATTACHMENT0+ft),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Ki.push(ut),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ki))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),$)for(let ft=0;ft<S.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,gt.__webglColorRenderbuffer[ft]);let L=i.get(S[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,L,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let S=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Fe(C){return Math.min(n.maxSamples,C.samples)}function yt(C){let S=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Je(C){let S=o.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function qt(C,S){let V=C.colorSpace,rt=C.format,it=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||V!==Gr&&V!==un&&(he.getTransfer(V)===Me?(rt!==ki||it!==Ai)&&Zt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Kt("WebGLTextures: Unsupported texture color space:",V)),S}function $t(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Ht,this.resetTextureUnits=J,this.getTextureUnits=nt,this.setTextureUnits=Ct,this.setTexture2D=wt,this.setTexture2DArray=Dt,this.setTexture3D=Wt,this.setTextureCube=Tt,this.rebindTextures=Zi,this.setupRenderTarget=Ji,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=Ue,this.setupDepthRenderbuffer=Yi,this.setupFrameBufferTexture=Be,this.useMultisampledRTT=yt,this.dispose=B}function qx(s,t){function e(i,n=un){let r,o=he.getTransfer(n);if(i===Ai)return s.UNSIGNED_BYTE;if(i===Ga)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Ha)return s.UNSIGNED_SHORT_5_5_5_1;if(i===hh)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===uh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===lh)return s.BYTE;if(i===ch)return s.SHORT;if(i===fr)return s.UNSIGNED_SHORT;if(i===Va)return s.INT;if(i===$e)return s.UNSIGNED_INT;if(i===en)return s.FLOAT;if(i===hn)return s.HALF_FLOAT;if(i===dh)return s.ALPHA;if(i===fh)return s.RGB;if(i===ki)return s.RGBA;if(i===zn)return s.DEPTH_COMPONENT;if(i===Gn)return s.DEPTH_STENCIL;if(i===En)return s.RED;if(i===Wa)return s.RED_INTEGER;if(i===cs)return s.RG;if(i===qa)return s.RG_INTEGER;if(i===Xa)return s.RGBA_INTEGER;if(i===oo||i===ao||i===lo||i===co)if(o===Me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===oo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ao)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===lo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===oo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ao)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===lo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===co)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ya||i===Za||i===Ja||i===Ka)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ya)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Za)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ja)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ka)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===$a||i===ja||i===Qa||i===tl||i===el||i===ho||i===il)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===$a||i===ja)return o===Me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Qa)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===tl)return r.COMPRESSED_R11_EAC;if(i===el)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ho)return r.COMPRESSED_RG11_EAC;if(i===il)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===nl||i===sl||i===rl||i===ol||i===al||i===ll||i===cl||i===hl||i===ul||i===dl||i===fl||i===pl||i===ml||i===gl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===nl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===sl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===rl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ol)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===al)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ll)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===cl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===hl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ul)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===dl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===fl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===pl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ml)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===gl)return o===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===xl||i===vl||i===_l)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===xl)return o===Me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===vl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===_l)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===yl||i===bl||i===uo||i===Ml)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===yl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===bl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===uo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ml)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Is?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var Xx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yx=`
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

}`,Dh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Qr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Te({vertexShader:Xx,fragmentShader:Yx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Le(new Tn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Nh=class extends Sn{constructor(t,e){super();let i=this,n=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,p=null,v=typeof XRWebGLBinding<"u",m=new Dh,g={},_=e.getContextAttributes(),M=null,y=null,T=[],A=[],x=new ue,b=null,P=null,E=new oi;E.viewport=new de;let I=new oi;I.viewport=new de;let D=[E,I],O=new Oa,R=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let wt=T[K];return wt===void 0&&(wt=new ar,T[K]=wt),wt.getTargetRaySpace()},this.getControllerGrip=function(K){let wt=T[K];return wt===void 0&&(wt=new ar,T[K]=wt),wt.getGripSpace()},this.getHand=function(K){let wt=T[K];return wt===void 0&&(wt=new ar,T[K]=wt),wt.getHandSpace()};function W(K){let wt=A.indexOf(K.inputSource);if(wt===-1)return;let Dt=T[wt];Dt!==void 0&&(Dt.update(K.inputSource,K.frame,c||o),Dt.dispatchEvent({type:K.type,data:K.inputSource}))}function z(){n.removeEventListener("select",W),n.removeEventListener("selectstart",W),n.removeEventListener("selectend",W),n.removeEventListener("squeeze",W),n.removeEventListener("squeezestart",W),n.removeEventListener("squeezeend",W),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",Q);for(let K=0;K<T.length;K++){let wt=A[K];wt!==null&&(A[K]=null,T[K].disconnect(wt))}R=null,B=null,m.reset();for(let K in g)delete g[K];if(t.setRenderTarget(M),f=null,u=null,d=null,n=null,y=null,Ht.stop(),i.isPresenting=!1,t.setPixelRatio(b),t.setSize(x.width,x.height,!1),P!==null){let K=P.camera;K.fov=P.fov,K.zoom=P.zoom,K.updateProjectionMatrix(),P=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&Zt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,i.isPresenting===!0&&Zt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(n,e)),d},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(K){if(n=K,n!==null){if(M=t.getRenderTarget(),n.addEventListener("select",W),n.addEventListener("selectstart",W),n.addEventListener("selectend",W),n.addEventListener("squeeze",W),n.addEventListener("squeezestart",W),n.addEventListener("squeezeend",W),n.addEventListener("end",z),n.addEventListener("inputsourceschange",Q),_.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Dt=null,Wt=null,Tt=null;_.depth&&(Tt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Dt=_.stencil?Gn:zn,Wt=_.stencil?Is:$e);let Qt={colorFormat:e.RGBA8,depthFormat:Tt,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Qt),n.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),y=new Ie(u.textureWidth,u.textureHeight,{format:ki,type:Ai,depthTexture:new di(u.textureWidth,u.textureHeight,Wt,void 0,void 0,void 0,void 0,void 0,void 0,Dt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Dt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(n,e,Dt),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Ie(f.framebufferWidth,f.framebufferHeight,{format:ki,type:Ai,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await n.requestReferenceSpace(a),Ht.setContext(n),Ht.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(K){for(let wt=0;wt<K.removed.length;wt++){let Dt=K.removed[wt],Wt=A.indexOf(Dt);Wt>=0&&(A[Wt]=null,T[Wt].disconnect(Dt))}for(let wt=0;wt<K.added.length;wt++){let Dt=K.added[wt],Wt=A.indexOf(Dt);if(Wt===-1){for(let Qt=0;Qt<T.length;Qt++)if(Qt>=A.length){A.push(Dt),Wt=Qt;break}else if(A[Qt]===null){A[Qt]=Dt,Wt=Qt;break}if(Wt===-1)break}let Tt=T[Wt];Tt&&Tt.connect(Dt)}}function X(K,wt){wt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(wt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(n===null)return;let wt=K.near,Dt=K.far;m.texture!==null&&(m.depthNear>0&&(wt=m.depthNear),m.depthFar>0&&(Dt=m.depthFar)),O.near=I.near=E.near=wt,O.far=I.far=E.far=Dt,(R!==O.near||B!==O.far)&&(n.updateRenderState({depthNear:O.near,depthFar:O.far}),R=O.near,B=O.far),O.layers.mask=K.layers.mask|6,E.layers.mask=O.layers.mask&-5,I.layers.mask=O.layers.mask&-3;let Wt=K.parent,Tt=O.cameras;X(O,Wt);for(let Qt=0;Qt<Tt.length;Qt++)X(Tt[Qt],Wt);O.projectionMatrix.copy(E.projectionMatrix),O.projectionMatrixInverse.copy(E.projectionMatrixInverse),P===null&&K.isPerspectiveCamera&&(P={camera:K,fov:K.fov,zoom:K.zoom}),J(K,O,Wt)};function J(K,wt,Dt){Dt===null?K.matrix.copy(wt.matrixWorld):(K.matrix.copy(Dt.matrixWorld),K.matrix.invert(),K.matrix.multiply(wt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(wt.projectionMatrix),K.projectionMatrixInverse.copy(wt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=va*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(K){l=K,u!==null&&(u.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(O)},this.getCameraTexture=function(K){return g[K]};let nt=null;function Ct(K,wt){if(h=wt.getViewerPose(c||o),p=wt,h!==null){let Dt=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let Wt=!1;Dt.length!==O.cameras.length&&(O.cameras.length=0,Wt=!0);for(let Jt=0;Jt<Dt.length;Jt++){let Se=Dt[Jt],Ee=null;if(f!==null)Ee=f.getViewport(Se);else{let ci=d.getViewSubImage(u,Se);Ee=ci.viewport,Jt===0&&(t.setRenderTargetTextures(y,ci.colorTexture,ci.depthStencilTexture),t.setRenderTarget(y))}let ae=D[Jt];ae===void 0&&(ae=new oi,ae.layers.enable(Jt),ae.viewport=new de,D[Jt]=ae),ae.matrix.fromArray(Se.transform.matrix),ae.matrix.decompose(ae.position,ae.quaternion,ae.scale),ae.projectionMatrix.fromArray(Se.projectionMatrix),ae.projectionMatrixInverse.copy(ae.projectionMatrix).invert(),ae.viewport.set(Ee.x,Ee.y,Ee.width,Ee.height),Jt===0&&(O.matrix.copy(ae.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Wt===!0&&O.cameras.push(ae)}let Tt=n.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&v){d=i.getBinding();let Jt=d.getDepthInformation(Dt[0]);Jt&&Jt.isValid&&Jt.texture&&m.init(Jt,n.renderState)}if(Tt&&Tt.includes("camera-access")&&v){t.state.unbindTexture(),d=i.getBinding();for(let Jt=0;Jt<Dt.length;Jt++){let Se=Dt[Jt].camera;if(Se){let Ee=g[Se];Ee||(Ee=new Qr,g[Se]=Ee);let ae=d.getCameraImage(Se);Ee.sourceTexture=ae}}}}for(let Dt=0;Dt<T.length;Dt++){let Wt=A[Dt],Tt=T[Dt];Wt!==null&&Tt!==void 0&&Tt.update(Wt,wt,c||o)}nt&&nt(K,wt),wt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:wt}),p=null}let Ht=new tf;Ht.setAnimationLoop(Ct),this.setAnimationLoop=function(K){nt=K},this.dispose=function(){}}},Zx=new Rt,uf=new Xt;uf.set(-1,0,0,0,1,0,0,0,1);function Jx(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,bh(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,_,M,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,_,M):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===fi&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===fi&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let _=t.get(g),M=_.envMap,y=_.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(Zx.makeRotationFromEuler(y)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(uf),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,_,M){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*_,m.scale.value=M*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,_){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===fi&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let _=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Kx(s,t,e,i){let n={},r={};function o(_,M){let y=M.program;i.uniformBlockBinding(_,y,n[_.id])}function a(_,M){let y=n[_.id];y===void 0&&(p(_),y=l(_),n[_.id]=y,_.addEventListener("dispose",m));let T=M.program;i.updateUBOMapping(_,T);let A=t.render.frame;r[_.id]!==A&&(c(_),r[_.id]=A)}function l(_){let M=s.createBuffer(),y=_.__size,T=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,y,T),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(_){let M=n[_.id],y=_.uniforms,T=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let A=0,x=y.length;A<x;A++){let b=y[A];if(Array.isArray(b))for(let P=0,E=b.length;P<E;P++)h(b[P],A,P,T);else h(b,A,0,T)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(_,M,y,T){if(u(_,M,y,T)===!0){let A=_.__offset,x=_.value;if(Array.isArray(x)){let b=0;for(let P=0;P<x.length;P++){let E=x[P],I=v(E,!0);d(E,_.__data,b),b+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,_.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,A,_.__data)}}function d(_,M,y){typeof _=="number"||typeof _=="boolean"?M[y]=_:_.isMatrix3?(M[y]=_.elements[0],M[y+1]=_.elements[1],M[y+2]=_.elements[2],M[y+3]=0,M[y+4]=_.elements[3],M[y+5]=_.elements[4],M[y+6]=_.elements[5],M[y+7]=0,M[y+8]=_.elements[6],M[y+9]=_.elements[7],M[y+10]=_.elements[8],M[y+11]=0):ArrayBuffer.isView(_)?M.set(_.subarray(0,M.length-y),y):_.toArray(M,y)}function u(_,M,y,T){let A=_.value,x=M+"_"+y;if(Array.isArray(A)){T[x]===void 0&&(T[x]=[]);let b=T[x],P=!1;for(let E=0;E<A.length;E++)f(A[E],b,E)===!0&&(P=!0);return P}return f(A,T,x)}function f(_,M,y){if(M[y]===void 0)return typeof _=="number"||typeof _=="boolean"?M[y]=_:ArrayBuffer.isView(_)?M[y]=_.slice():M[y]=_.clone(),!0;{let T=M[y];if(typeof _=="number"||typeof _=="boolean"){if(T!==_)return M[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(T.equals(_)===!1)return T.copy(_),!0}}return!1}function p(_){let M=_.uniforms,y=0,T=16;for(let x=0,b=M.length;x<b;x++){let P=Array.isArray(M[x])?M[x]:[M[x]];for(let E=0,I=P.length;E<I;E++){let D=P[E],O=Array.isArray(D.value)?D.value:[D.value],R=Array.isArray(M[x])||Array.isArray(D.value),B=y;for(let z=0,Q=O.length;z<Q;z++){let X=O[z],J=v(X,R),nt=y%T,Ct=nt%J.boundary,Ht=nt+Ct;y+=Ct,Ht!==0&&T-Ht<J.storage&&(y+=T-Ht),z===0&&(B=y),y+=J.storage}let W=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new W((y-B)/Float32Array.BYTES_PER_ELEMENT),D.__offset=B}}let A=y%T;return A>0&&(y+=T-A),_.__size=y,_.__cache={},this}function v(_,M){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?Zt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):Zt("WebGLRenderer: Unsupported uniform value type.",_),M===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(_){let M=_.target;M.removeEventListener("dispose",m),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function g(){for(let _ in n)s.deleteBuffer(n[_]);n={},r={}}return{bind:o,update:a,dispose:g}}var $x=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Cn=null;function jx(){return Cn===null&&(Cn=new ws($x,16,16,cs,hn),Cn.name="DFG_LUT",Cn.minFilter=ke,Cn.magFilter=ke,Cn.wrapS=ji,Cn.wrapT=ji,Cn.generateMipmaps=!1,Cn.needsUpdate=!0),Cn}var Al=class{constructor(t={}){let{canvas:e=wd(),context:i=null,depth:n=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=Ai}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let v=f,m=new Set([Xa,qa,Wa]),g=new Set([Ai,$e,fr,Is,Ga,Ha]),_=new Uint32Array(4),M=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},T=null,A=null,x=[],b=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=An,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,I=!1,D=null,O=null,R=null,B=null;this._outputColorSpace=Fi;let W=0,z=0,Q=null,X=-1,J=null,nt=new de,Ct=new de,Ht=null,K=new xe(0),wt=0,Dt=e.width,Wt=e.height,Tt=1,Qt=null,qe=null,Jt=new de(0,0,Dt,Wt),Se=new de(0,0,Dt,Wt),Ee=!1,ae=new As,ci=new Ma,Ze=!1,Pi=!1,Be=new Rt,yn=new q,ii=new de,Yi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Zi=!1;function Ji(){return Q===null?Tt:1}let F=i;function Ki(w,N){return e.getContext(w,N)}let Ue,Fe,yt,Je,qt,$t,C,S,V,rt,it,ut,gt,$,tt,ft,L,et,Z,pt,ct,dt,Bt;try{let w={alpha:!0,depth:n,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",zt,!1),e.addEventListener("webglcontextrestored",ee,!1),e.addEventListener("webglcontextcreationerror",Mt,!1),F===null){let N="webgl2";if(F=Ki(N,w),F===null)throw Ki(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ie()}catch(w){throw e.removeEventListener("webglcontextlost",zt,!1),e.removeEventListener("webglcontextrestored",ee,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),Kt("WebGLRenderer: "+w.message),w}function ie(){Ue=new c1(F),Ue.init(),ct=new qx(F,Ue),Fe=new jg(F,Ue,t,ct),yt=new Hx(F,Ue),Fe.reversedDepthBuffer&&u&&yt.buffers.depth.setReversed(!0),O=F.createFramebuffer(),R=F.createFramebuffer(),B=F.createFramebuffer(),Je=new d1(F),qt=new Rx,$t=new Wx(F,Ue,yt,qt,Fe,ct,Je),C=new l1(E),S=new pp(F),dt=new Kg(F,S),V=new h1(F,S,Je,dt),rt=new p1(F,V,S,dt,Je),et=new f1(F,Fe,$t),tt=new Qg(qt),it=new Cx(E,C,Ue,Fe,dt,tt),ut=new Jx(E,qt),gt=new Ix,$=new Ox(Ue),L=new Jg(E,C,yt,rt,p,l),ft=new Gx(E,rt,Fe),Bt=new Kx(F,Je,Fe,yt),Z=new $g(F,Ue,Je),pt=new u1(F,Ue,Je),Je.programs=it.programs,E.capabilities=Fe,E.extensions=Ue,E.properties=qt,E.renderLists=gt,E.shadowMap=ft,E.state=yt,E.info=Je}v!==Ai&&(P=new g1(v,e.width,e.height,a,n,r));let ot=new Nh(E,F);this.xr=ot,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let w=Ue.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Ue.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Tt},this.setPixelRatio=function(w){w!==void 0&&(Tt=w,this.setSize(Dt,Wt,!1))},this.getSize=function(w){return w.set(Dt,Wt)},this.setSize=function(w,N,Y=!0){if(ot.isPresenting){Zt("WebGLRenderer: Can't change size while VR device is presenting.");return}Dt=w,Wt=N,e.width=Math.floor(w*Tt),e.height=Math.floor(N*Tt),Y===!0&&(e.style.width=w+"px",e.style.height=N+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,w,N)},this.getDrawingBufferSize=function(w){return w.set(Dt*Tt,Wt*Tt).floor()},this.setDrawingBufferSize=function(w,N,Y){Dt=w,Wt=N,Tt=Y,e.width=Math.floor(w*Y),e.height=Math.floor(N*Y),this.setViewport(0,0,w,N)},this.setEffects=function(w){if(v===Ai){Kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let N=0;N<w.length;N++)if(w[N].isOutputPass===!0){Zt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(nt)},this.getViewport=function(w){return w.copy(Jt)},this.setViewport=function(w,N,Y,k){w.isVector4?Jt.set(w.x,w.y,w.z,w.w):Jt.set(w,N,Y,k),yt.viewport(nt.copy(Jt).multiplyScalar(Ji()).round())},this.getScissor=function(w){return w.copy(Se)},this.setScissor=function(w,N,Y,k){w.isVector4?Se.set(w.x,w.y,w.z,w.w):Se.set(w,N,Y,k),yt.scissor(Ct.copy(Se).multiplyScalar(Ji()).round())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(w){yt.setScissorTest(Ee=w)},this.setOpaqueSort=function(w){Qt=w},this.setTransparentSort=function(w){qe=w},this.getClearColor=function(w){return w.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(w=!0,N=!0,Y=!0){let k=0;if(w){let H=!1;if(Q!==null){let xt=Q.texture.format;H=m.has(xt)}if(H){let xt=Q.texture.type,Lt=g.has(xt),mt=L.getClearColor(),At=L.getClearAlpha(),Ft=mt.r,jt=mt.g,le=mt.b;Lt?(_[0]=Ft,_[1]=jt,_[2]=le,_[3]=At,F.clearBufferuiv(F.COLOR,0,_)):(M[0]=Ft,M[1]=jt,M[2]=le,M[3]=At,F.clearBufferiv(F.COLOR,0,M))}else k|=F.COLOR_BUFFER_BIT}N&&(k|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(k|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&F.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),D=w},this.dispose=function(){e.removeEventListener("webglcontextlost",zt,!1),e.removeEventListener("webglcontextrestored",ee,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),L.dispose(),gt.dispose(),$.dispose(),$t.dispose(),qt.dispose(),C.dispose(),rt.dispose(),V.dispose(),dt.dispose(),Bt.dispose(),it.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",cu),ot.removeEventListener("sessionend",hu),gs.stop()};function zt(w){w.preventDefault(),vh("WebGLRenderer: Context Lost."),I=!0}function ee(){vh("WebGLRenderer: Context Restored."),I=!1;let w=Je.autoReset,N=ft.enabled,Y=ft.autoUpdate,k=ft.needsUpdate,H=ft.type;ie(),Je.autoReset=w,ft.enabled=N,ft.autoUpdate=Y,ft.needsUpdate=k,ft.type=H}function Mt(w){Kt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function we(w){let N=w.target;N.removeEventListener("dispose",we),ni(N)}function ni(w){Zn(w),qt.remove(w)}function Zn(w){let N=qt.get(w).programs;N!==void 0&&(N.forEach(function(Y){it.releaseProgram(Y)}),w.isShaderMaterial&&it.releaseShaderCache(w))}this.renderBufferDirect=function(w,N,Y,k,H,xt){N===null&&(N=Yi);let Lt=H.isMesh&&H.matrixWorld.determinantAffine()<0,mt=A0(w,N,Y,k,H);yt.setMaterial(k,Lt);let At=Y.index,Ft=1;if(k.wireframe===!0){if(At=V.getWireframeAttribute(Y),At===void 0)return;Ft=2}let jt=Y.drawRange,le=Y.attributes.position,Nt=jt.start*Ft,ce=(jt.start+jt.count)*Ft;xt!==null&&(Nt=Math.max(Nt,xt.start*Ft),ce=Math.min(ce,(xt.start+xt.count)*Ft)),At!==null?(Nt=Math.max(Nt,0),ce=Math.min(ce,At.count)):le!=null&&(Nt=Math.max(Nt,0),ce=Math.min(ce,le.count));let Xe=ce-Nt;if(Xe<0||Xe===1/0)return;dt.setup(H,k,mt,Y,At);let Re,Ce=Z;if(At!==null&&(Re=S.get(At),Ce=pt,Ce.setIndex(Re)),H.isMesh)k.wireframe===!0?(yt.setLineWidth(k.wireframeLinewidth*Ji()),Ce.setMode(F.LINES)):Ce.setMode(F.TRIANGLES);else if(H.isLine){let mi=k.linewidth;mi===void 0&&(mi=1),yt.setLineWidth(mi*Ji()),H.isLineSegments?Ce.setMode(F.LINES):H.isLineLoop?Ce.setMode(F.LINE_LOOP):Ce.setMode(F.LINE_STRIP)}else H.isPoints?Ce.setMode(F.POINTS):H.isSprite&&Ce.setMode(F.TRIANGLES);if(H.isBatchedMesh)if(Ue.get("WEBGL_multi_draw"))Ce.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let mi=H._multiDrawStarts,Ut=H._multiDrawCounts,Si=H._multiDrawCount,ye=At?S.get(At).bytesPerElement:1,xs=qt.get(k).currentProgram.getUniforms();for(let gi=0;gi<Si;gi++)xs.setValue(F,"_gl_DrawID",gi),Ce.render(mi[gi]/ye,Ut[gi])}else if(H.isInstancedMesh)Ce.renderInstances(Nt,Xe,H.count);else if(Y.isInstancedBufferGeometry){let mi=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Ut=Math.min(Y.instanceCount,mi);Ce.renderInstances(Nt,Xe,Ut)}else Ce.render(Nt,Xe)};function lu(w,N,Y,k){D!==null&&w.isNodeMaterial&&D.setObject(k,w),Ze===!0&&tt.setState(w,Y,!1),w.transparent===!0&&w.side===Oe&&w.forceSinglePass===!1?(w.side=fi,w.needsUpdate=!0,Dr(w,N,k),w.side=ls,w.needsUpdate=!0,Dr(w,N,k),w.side=Oe):Dr(w,N,k)}this.compile=function(w,N,Y=null){Y===null&&(Y=w),D!==null&&D.renderStart(w,N,Y),A=$.get(Y),A.init(N),b.push(A),Y.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(A.pushLight(H),H.castShadow&&A.pushShadow(H))}),w!==Y&&w.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(A.pushLight(H),H.castShadow&&A.pushShadow(H))}),A.setupLights(),D!==null&&D.updateLights(A.state.lightsArray),Pi=this.localClippingEnabled,Ze=tt.init(this.clippingPlanes,Pi),Ze===!0&&tt.setGlobalState(this.clippingPlanes,N),D!==null&&ft.render(A.state.shadowsArray,Y,N);let k=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let xt=H.material;if(xt)if(Array.isArray(xt))for(let Lt=0;Lt<xt.length;Lt++){let mt=xt[Lt];lu(mt,Y,N,H),k.add(mt)}else lu(xt,Y,N,H),k.add(xt)}),A=b.pop(),D!==null&&D.renderEnd(),k},this.compileAsync=function(w,N,Y=null){let k=this.compile(w,N,Y);return new Promise(H=>{function xt(){if(k.forEach(function(Lt){let At=qt.get(Lt).currentProgram;(At===void 0||At.isReady())&&k.delete(Lt)}),k.size===0){H(w);return}setTimeout(xt,10)}Ue.get("KHR_parallel_shader_compile")!==null?xt():setTimeout(xt,10)})};let mc=null;function w0(w){mc&&mc(w)}function cu(){gs.stop()}function hu(){gs.start()}let gs=new tf;gs.setAnimationLoop(w0),typeof self<"u"&&gs.setContext(self),this.setAnimationLoop=function(w){mc=w,ot.setAnimationLoop(w),w===null?gs.stop():gs.start()},ot.addEventListener("sessionstart",cu),ot.addEventListener("sessionend",hu),this.render=function(w,N){if(N!==void 0&&N.isCamera!==!0){Kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;D!==null&&D.renderStart(w,N);let Y=ot.enabled===!0&&ot.isPresenting===!0,k=P!==null&&(Q===null||Y)&&P.begin(E,Q);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(N),N=ot.getCamera()),w.isScene===!0&&w.onBeforeRender(E,w,N,Q),A=$.get(w,b.length),A.init(N),A.state.textureUnits=$t.getTextureUnits(),b.push(A),Be.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),N.isArrayCamera?ci.setFromArrayCamera(N):ae.setFromProjectionMatrix(Be,Qi,N.reversedDepth),Pi=this.localClippingEnabled,Ze=tt.init(this.clippingPlanes,Pi),T=gt.get(w,x.length),T.init(),x.push(T),this.info.render.frame++,ot.enabled===!0&&ot.isPresenting===!0){let Lt=E.xr.getDepthSensingMesh();Lt!==null&&gc(Lt,N,-1/0,E.sortObjects)}gc(w,N,0,E.sortObjects),T.finish(),D!==null&&D.updateLights(A.state.lightsArray),E.sortObjects===!0&&T.sort(Qt,qe),Zi=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,Zi&&L.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),Ze===!0&&tt.beginShadows();let H=A.state.shadowsArray;if(ft.render(H,w,N),Ze===!0&&tt.endShadows(),(k&&P.hasRenderPass())===!1){let Lt=T.opaque,mt=T.transmissive;if(A.setupLights(),N.isArrayCamera){let At=N.cameras;if(mt.length>0)for(let Ft=0,jt=At.length;Ft<jt;Ft++){let le=At[Ft];du(Lt,mt,w,le)}Zi&&L.render(w);for(let Ft=0,jt=At.length;Ft<jt;Ft++){let le=At[Ft];uu(T,w,le,le.viewport)}}else mt.length>0&&du(Lt,mt,w,N),Zi&&L.render(w),uu(T,w,N)}Q!==null&&z===0&&($t.updateMultisampleRenderTarget(Q),$t.updateRenderTargetMipmap(Q)),k&&P.end(E),w.isScene===!0&&w.onAfterRender(E,w,N),dt.resetDefaultState(),X=-1,J=null,b.pop(),b.length>0?(A=b[b.length-1],$t.setTextureUnits(A.state.textureUnits),Ze===!0&&tt.setGlobalState(E.clippingPlanes,A.state.camera)):A=null,x.pop(),x.length>0?T=x[x.length-1]:T=null,D!==null&&D.renderEnd()};function gc(w,N,Y,k){if(w.visible===!1)return;if(w.layers.test(N.layers)){if(w.isGroup)Y=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(N);else if(w.isLight)A.pushLight(w),w.castShadow&&A.pushShadow(w);else if(w.isSprite){let Lt=N.isArrayCamera?ci:ae;if(!w.frustumCulled||w.intersectsFrustum(Lt)){k&&ii.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Be);let mt=rt.update(w),At=w.material;At.visible&&T.push(w,mt,At,Y,ii.z,null,N)}}else if(w.isMesh||w.isLine||w.isPoints){let Lt=N.isArrayCamera?ci:ae;if(!w.frustumCulled||w.intersectsFrustum(Lt)){let mt=rt.update(w),At=w.material;if(k&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),ii.copy(w.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),ii.copy(mt.boundingSphere.center)),ii.applyMatrix4(w.matrixWorld).applyMatrix4(Be)),Array.isArray(At)){let Ft=mt.groups;for(let jt=0,le=Ft.length;jt<le;jt++){let Nt=Ft[jt],ce=At[Nt.materialIndex];ce&&ce.visible&&T.push(w,mt,ce,Y,ii.z,Nt,N)}}else At.visible&&T.push(w,mt,At,Y,ii.z,null,N)}}}let xt=w.children;for(let Lt=0,mt=xt.length;Lt<mt;Lt++)gc(xt[Lt],N,Y,k)}function uu(w,N,Y,k){let{opaque:H,transmissive:xt,transparent:Lt}=w;A.setupLightsView(Y),Ze===!0&&tt.setGlobalState(E.clippingPlanes,Y),k&&yt.viewport(nt.copy(k)),H.length>0&&Oo(H,N,Y),xt.length>0&&Oo(xt,N,Y),Lt.length>0&&Oo(Lt,N,Y),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function du(w,N,Y,k){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[k.id]===void 0){let Nt=Ue.has("EXT_color_buffer_half_float")||Ue.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[k.id]=new Ie(1,1,{generateMipmaps:!0,type:Nt?hn:Ai,minFilter:zi,samples:Math.max(4,Fe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:he.workingColorSpace})}let xt=A.state.transmissionRenderTarget[k.id],Lt=k.viewport||nt;xt.setSize(Lt.z*E.transmissionResolutionScale,Lt.w*E.transmissionResolutionScale);let mt=E.getRenderTarget(),At=E.getActiveCubeFace(),Ft=E.getActiveMipmapLevel();E.setRenderTarget(xt),E.getClearColor(K),wt=E.getClearAlpha(),wt<1&&E.setClearColor(16777215,.5),E.clear(),Zi&&L.render(Y);let jt=E.toneMapping;E.toneMapping=An;let le=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),A.setupLightsView(k),Ze===!0&&tt.setGlobalState(E.clippingPlanes,k),Oo(w,Y,k),$t.updateMultisampleRenderTarget(xt),$t.updateRenderTargetMipmap(xt),Ue.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let ce=0,Xe=N.length;ce<Xe;ce++){let Re=N[ce],{object:Ce,geometry:mi,material:Ut,group:Si}=Re;if(Ut.side===Oe&&Ce.layers.test(k.layers)){let ye=Ut.side;Ut.side=fi,Ut.needsUpdate=!0,fu(Ce,Y,k,mi,Ut,Si),Ut.side=ye,Ut.needsUpdate=!0,Nt=!0}}Nt===!0&&($t.updateMultisampleRenderTarget(xt),$t.updateRenderTargetMipmap(xt))}E.setRenderTarget(mt,At,Ft),E.setClearColor(K,wt),le!==void 0&&(k.viewport=le),E.toneMapping=jt}function Oo(w,N,Y){let k=N.isScene===!0?N.overrideMaterial:null;for(let H=0,xt=w.length;H<xt;H++){let Lt=w[H],{object:mt,geometry:At,group:Ft}=Lt,jt=Lt.material;jt.allowOverride===!0&&k!==null&&(jt=k),mt.layers.test(Y.layers)&&fu(mt,N,Y,At,jt,Ft)}}function fu(w,N,Y,k,H,xt){D!==null&&H.isNodeMaterial&&D.setObject(w,H),w.onBeforeRender(E,N,Y,k,H,xt),w.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(E,N,Y,k,w,xt),H.transparent===!0&&H.side===Oe&&H.forceSinglePass===!1?(H.side=fi,H.needsUpdate=!0,E.renderBufferDirect(Y,N,k,H,w,xt),H.side=ls,H.needsUpdate=!0,E.renderBufferDirect(Y,N,k,H,w,xt),H.side=Oe):E.renderBufferDirect(Y,N,k,H,w,xt),w.onAfterRender(E,N,Y,k,H,xt)}function pu(w){let N=0;for(let Y of w)Y.texture!==null&&N++;return N}function Dr(w,N,Y){N.isScene!==!0&&(N=Yi);let k=qt.get(w),H=A.state.lights,xt=A.state.shadowsArray,Lt=H.state.version,mt=it.getParameters(w,H.state,xt,N,Y,A.state.lightProbeGridArray),At=it.getProgramCacheKey(mt),Ft=k.programs;k.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?N.environment:null,k.fog=N.fog;let jt=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;k.envMap=C.get(w.envMap||k.environment,jt),k.envMapRotation=k.environment!==null&&w.envMap===null?N.environmentRotation:w.envMapRotation,Ft===void 0&&(w.addEventListener("dispose",we),Ft=new Map,k.programs=Ft,k.programVariants=new Map);let le=Ft.get(At);if(le!==void 0){if(k.currentProgram===le&&k.lightsStateVersion===Lt)return gu(w,mt),le}else mt.uniforms=it.getUniforms(w),D!==null&&w.isNodeMaterial&&D.build(w,Y,mt),w.onBeforeCompile(mt,E),le=it.acquireProgram(mt,At),Ft.set(At,le),k.uniforms=mt.uniforms;let Nt=k.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Nt.clippingPlanes=tt.uniform),gu(w,mt),k.needsLights=C0(w),k.lightsStateVersion=Lt,k.needsLights&&(Nt.ambientLightColor.value=H.state.ambient,Nt.lightProbe.value=H.state.probe,Nt.sunLights.value=H.state.sun,Nt.sunLightShadows.value=H.state.sunShadow,Nt.directionalLights.value=H.state.directional,Nt.directionalLightShadows.value=H.state.directionalShadow,Nt.spotLights.value=H.state.spot,Nt.spotLightShadows.value=H.state.spotShadow,Nt.rectAreaLights.value=H.state.rectArea,Nt.ltc_1.value=H.state.rectAreaLTC1,Nt.ltc_2.value=H.state.rectAreaLTC2,Nt.pointLights.value=H.state.point,Nt.pointLightShadows.value=H.state.pointShadow,Nt.hemisphereLights.value=H.state.hemi,Nt.sunShadowMatrix.value=H.state.sunShadowMatrix,Nt.sunShadowCascade.value=H.state.sunShadowCascade,Nt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Nt.spotLightMatrix.value=H.state.spotLightMatrix,Nt.spotLightMap.value=H.state.spotLightMap,Nt.pointShadowMatrix.value=H.state.pointShadowMatrix),k.numLightProbeGrids=pu(A.state.lightProbeGridArray),k.currentProgram=le,k.uniformsList=null,le}function T0(w,N,Y,k,H){let xt=qt.get(w),Lt=xt.currentProgram.id+","+k+","+H,mt=xt.programVariants.get(Lt);return mt===void 0?(mt=Dr(w,N,Y),xt.programVariants.set(Lt,mt)):(xt.currentProgram=mt,xt.uniformsList=null,xt.outputColorSpace=k,xt.toneMapping=H),mt}function mu(w){if(w.uniformsList===null){let N=w.currentProgram.getUniforms();w.uniformsList=pr.seqWithValue(N.seq,w.uniforms)}return w.uniformsList}function gu(w,N){let Y=qt.get(w);Y.outputColorSpace=N.outputColorSpace,Y.batching=N.batching,Y.batchingColor=N.batchingColor,Y.instancing=N.instancing,Y.instancingColor=N.instancingColor,Y.instancingMorph=N.instancingMorph,Y.skinning=N.skinning,Y.morphTargets=N.morphTargets,Y.morphNormals=N.morphNormals,Y.morphColors=N.morphColors,Y.morphTargetsCount=N.morphTargetsCount,Y.numClippingPlanes=N.numClippingPlanes,Y.numIntersection=N.numClipIntersection,Y.vertexAlphas=N.vertexAlphas,Y.vertexTangents=N.vertexTangents,Y.toneMapping=N.toneMapping}function A0(w,N,Y,k,H){N.isScene!==!0&&(N=Yi),$t.resetTextureUnits();let xt=N.fog,Lt=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?N.environment:null,mt=Q===null?E.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:he.workingColorSpace,At=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Ft=C.get(k.envMap||Lt,At),jt=k.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,le=!!Y.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Nt=!!Y.morphAttributes.position,ce=!!Y.morphAttributes.normal,Xe=!!Y.morphAttributes.color,Re=An;k.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Re=E.toneMapping);let Ce=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,mi=Ce!==void 0?Ce.length:0,Ut=qt.get(k),Si=A.state.lights;if(Ze===!0&&(Pi===!0||w!==J)){let ze=w===J&&k.id===X;tt.setState(k,w,ze)}let ye=!1,xs=!1;k.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==Si.state.version||H.isBatchedMesh&&Ut.batching===!1||!H.isBatchedMesh&&Ut.batching===!0||H.isBatchedMesh&&Ut.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Ut.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Ut.instancing===!1||!H.isInstancedMesh&&Ut.instancing===!0||H.isSkinnedMesh&&Ut.skinning===!1||!H.isSkinnedMesh&&Ut.skinning===!0||H.isInstancedMesh&&Ut.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ut.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ut.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ut.instancingMorph===!1&&H.morphTexture!==null||Ut.envMap!==Ft||k.fog===!0&&Ut.fog!==xt||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==tt.numPlanes||Ut.numIntersection!==tt.numIntersection)||Ut.vertexAlphas!==jt||Ut.vertexTangents!==le||Ut.morphTargets!==Nt||Ut.morphNormals!==ce||Ut.morphColors!==Xe||Ut.morphTargetsCount!==mi||Ut.numLightProbeGrids!==pu(A.state.lightProbeGridArray)?ye=!0:(Ut.outputColorSpace!==mt||Ut.toneMapping!==Re)&&(xs=!0):(ye=!0,Ut.__version=k.version);let gi=Ut.currentProgram;(ye===!0||xs===!0)&&(gi=xs===!0?T0(k,N,H,mt,Re):Dr(k,N,H),D&&k.isNodeMaterial&&D.onUpdateProgram(k,gi,Ut));let Bo=!1,Jn=!1,vs=!1,ge=gi.getUniforms(),hi=Ut.uniforms;if(yt.useProgram(gi.program)&&(Bo=!0,Jn=!0,vs=!0),k.id!==X&&(X=k.id,Jn=!0),Bo||J!==w){yt.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),ge.setValue(F,"projectionMatrix",w.projectionMatrix),ge.setValue(F,"viewMatrix",w.matrixWorldInverse);let si=ge.map.cameraPosition;si!==void 0&&si.setValue(F,yn.setFromMatrixPosition(w.matrixWorld)),Fe.logarithmicDepthBuffer&&ge.setValue(F,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&ge.setValue(F,"isOrthographic",w.isOrthographicCamera===!0),J!==w&&(J=w,Jn=!0,vs=!0)}if(Ut.needsLights&&(Si.state.sunShadowMap.length>0&&ge.setValue(F,"sunShadowMap",Si.state.sunShadowMap,$t),Si.state.directionalShadowMap.length>0&&ge.setValue(F,"directionalShadowMap",Si.state.directionalShadowMap,$t),Si.state.spotShadowMap.length>0&&ge.setValue(F,"spotShadowMap",Si.state.spotShadowMap,$t),Si.state.pointShadowMap.length>0&&ge.setValue(F,"pointShadowMap",Si.state.pointShadowMap,$t)),H.isSkinnedMesh){ge.setOptional(F,H,"bindMatrix"),ge.setOptional(F,H,"bindMatrixInverse");let ze=H.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),ge.setValue(F,"boneTexture",ze.boneTexture,$t))}H.isBatchedMesh&&(ge.setOptional(F,H,"batchingTexture"),ge.setValue(F,"batchingTexture",H._matricesTexture,$t),ge.setOptional(F,H,"batchingIdTexture"),ge.setValue(F,"batchingIdTexture",H._indirectTexture,$t),ge.setOptional(F,H,"batchingColorTexture"),H._colorsTexture!==null&&ge.setValue(F,"batchingColorTexture",H._colorsTexture,$t));let on=Y.morphAttributes;if((on.position!==void 0||on.normal!==void 0||on.color!==void 0)&&et.update(H,Y,gi),(Jn||Ut.receiveShadow!==H.receiveShadow)&&(Ut.receiveShadow=H.receiveShadow,ge.setValue(F,"receiveShadow",H.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&N.environment!==null&&(hi.envMapIntensity.value=N.environmentIntensity),hi.dfgLUT!==void 0&&(hi.dfgLUT.value=jx()),Jn){if(ge.setValue(F,"toneMappingExposure",E.toneMappingExposure),Ut.needsLights&&E0(hi,vs),xt&&k.fog===!0&&ut.refreshFogUniforms(hi,xt),ut.refreshMaterialUniforms(hi,k,Tt,Wt,A.state.transmissionRenderTarget[w.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){let ze=y,si=0;for(let Ln of A.state.lightProbeGridArray)Ln.texture!==null&&(ze.textures[si]=Ln.texture,ze.min[si]=Ln.boundingBox.min,ze.max[si]=Ln.boundingBox.max,ze.resolution[si]=Ln.resolution,si++);for(let Ln in ze)ze[Ln].length=si;hi.probesSH.value=ze.textures,hi.probesMin.value=ze.min,hi.probesMax.value=ze.max,hi.probesResolution.value=ze.resolution}pr.upload(F,mu(Ut),hi,$t)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(pr.upload(F,mu(Ut),hi,$t),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&ge.setValue(F,"center",H.center),ge.setValue(F,"modelViewMatrix",H.modelViewMatrix),ge.setValue(F,"normalMatrix",H.normalMatrix),ge.setValue(F,"modelMatrix",H.matrixWorld),k.uniformsGroups!==void 0){let ze=k.uniformsGroups;for(let si=0,Ln=ze.length;si<Ln;si++){let vu=ze[si];Bt.update(vu,gi),Bt.bind(vu,gi)}}return gi}function E0(w,N){w.ambientLightColor.needsUpdate=N,w.lightProbe.needsUpdate=N,w.sunLights.needsUpdate=N,w.sunLightShadows.needsUpdate=N,w.directionalLights.needsUpdate=N,w.directionalLightShadows.needsUpdate=N,w.pointLights.needsUpdate=N,w.pointLightShadows.needsUpdate=N,w.spotLights.needsUpdate=N,w.spotLightShadows.needsUpdate=N,w.rectAreaLights.needsUpdate=N,w.hemisphereLights.needsUpdate=N}function C0(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(w,N,Y){let k=qt.get(w);k.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),qt.get(w.texture).__webglTexture=N,qt.get(w.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:Y,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,N){let Y=qt.get(w);Y.__webglFramebuffer=N,Y.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(w,N=0,Y=0){Q=w,W=N,z=Y;let k=null,H=!1,xt=!1;if(w){let mt=qt.get(w);if(mt.__useDefaultFramebuffer!==void 0){yt.bindFramebuffer(F.FRAMEBUFFER,mt.__webglFramebuffer),nt.copy(w.viewport),Ct.copy(w.scissor),Ht=w.scissorTest,yt.viewport(nt),yt.scissor(Ct),yt.setScissorTest(Ht),X=-1;return}else if(mt.__webglFramebuffer===void 0)$t.setupRenderTarget(w);else if(mt.__hasExternalTextures)$t.rebindTextures(w,qt.get(w.texture).__webglTexture,qt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let jt=w.depthTexture;if(mt.__boundDepthTexture!==jt){if(jt!==null&&qt.has(jt)&&(w.width!==jt.image.width||w.height!==jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");$t.setupDepthRenderbuffer(w)}}let At=w.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(xt=!0);let Ft=qt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ft[N])?k=Ft[N][Y]:k=Ft[N],H=!0):w.samples>0&&$t.useMultisampledRTT(w)===!1?k=qt.get(w).__webglMultisampledFramebuffer:Array.isArray(Ft)?k=Ft[Y]:k=Ft,nt.copy(w.viewport),Ct.copy(w.scissor),Ht=w.scissorTest}else nt.copy(Jt).multiplyScalar(Tt).floor(),Ct.copy(Se).multiplyScalar(Tt).floor(),Ht=Ee;if(Y!==0&&(k=O),yt.bindFramebuffer(F.FRAMEBUFFER,k)&&yt.drawBuffers(w,k),yt.viewport(nt),yt.scissor(Ct),yt.setScissorTest(Ht),H){let mt=qt.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+N,mt.__webglTexture,Y)}else if(xt){let mt=N;for(let At=0;At<w.textures.length;At++){let Ft=qt.get(w.textures[At]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+At,Ft.__webglTexture,Y,mt)}}else if(w!==null&&Y!==0){let mt=qt.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,mt.__webglTexture,Y)}X=-1};function xu(w){let N=qt.get(w);return(N.__readFormat!==w.format||N.__readType!==w.type)&&(N.__readFormat=w.format,N.__readType=w.type,N.__formatReadable=Fe.textureFormatReadable(w.format),N.__typeReadable=Fe.textureTypeReadable(w.type)),N}this.readRenderTargetPixels=function(w,N,Y,k,H,xt,Lt,mt=0){if(!(w&&w.isWebGLRenderTarget)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=qt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Lt!==void 0&&(At=At[Lt],Array.isArray(At)&&(At=At[0])),At){yt.bindFramebuffer(F.FRAMEBUFFER,At);try{let Ft=w.textures[mt],jt=Ft.format,le=Ft.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+mt);let Nt=xu(Ft);if(Nt.__formatReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Nt.__typeReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=w.width-k&&Y>=0&&Y<=w.height-H&&F.readPixels(N,Y,k,H,ct.convert(jt),ct.convert(le),xt)}finally{let Ft=Q!==null?qt.get(Q).__webglFramebuffer:null;yt.bindFramebuffer(F.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(w,N,Y,k,H,xt,Lt,mt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=qt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Lt!==void 0&&(At=At[Lt],Array.isArray(At)&&(At=At[0])),At)if(N>=0&&N<=w.width-k&&Y>=0&&Y<=w.height-H){yt.bindFramebuffer(F.FRAMEBUFFER,At);let Ft=w.textures[mt],jt=Ft.format,le=Ft.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+mt);let Nt=xu(Ft);if(Nt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Nt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ce=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,ce),F.bufferData(F.PIXEL_PACK_BUFFER,xt.byteLength,F.STREAM_READ),F.readPixels(N,Y,k,H,ct.convert(jt),ct.convert(le),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let Xe=Q!==null?qt.get(Q).__webglFramebuffer:null;yt.bindFramebuffer(F.FRAMEBUFFER,Xe);let Re=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Ad(F,Re,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,ce),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,xt),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(ce),F.deleteSync(Re),xt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,N=null,Y=0){let k=Math.pow(2,-Y),H=Math.floor(w.image.width*k),xt=Math.floor(w.image.height*k),Lt=N!==null?N.x:0,mt=N!==null?N.y:0;$t.setTexture2D(w,0),F.copyTexSubImage2D(F.TEXTURE_2D,Y,0,0,Lt,mt,H,xt),yt.unbindTexture()},this.copyTextureToTexture=function(w,N,Y=null,k=null,H=0,xt=0){let Lt,mt,At,Ft,jt,le,Nt,ce,Xe,Re=w.isCompressedTexture?w.mipmaps[xt]:w.image;if(Y!==null)Lt=Y.max.x-Y.min.x,mt=Y.max.y-Y.min.y,At=Y.isBox3?Y.max.z-Y.min.z:1,Ft=Y.min.x,jt=Y.min.y,le=Y.isBox3?Y.min.z:0;else{let ge=Math.pow(2,-H);Lt=Math.floor(Re.width*ge),mt=Math.floor(Re.height*ge),w.isDataArrayTexture?At=Re.depth:w.isData3DTexture?At=Math.floor(Re.depth*ge):At=1,Ft=0,jt=0,le=0}k!==null?(Nt=k.x,ce=k.y,Xe=k.z):(Nt=0,ce=0,Xe=0);let Ce=ct.convert(N.format),mi=ct.convert(N.type),Ut;N.isData3DTexture?($t.setTexture3D(N,0),Ut=F.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?($t.setTexture2DArray(N,0),Ut=F.TEXTURE_2D_ARRAY):($t.setTexture2D(N,0),Ut=F.TEXTURE_2D),yt.activeTexture(F.TEXTURE0),yt.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,N.flipY),yt.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),yt.pixelStorei(F.UNPACK_ALIGNMENT,N.unpackAlignment);let Si=yt.getParameter(F.UNPACK_ROW_LENGTH),ye=yt.getParameter(F.UNPACK_IMAGE_HEIGHT),xs=yt.getParameter(F.UNPACK_SKIP_PIXELS),gi=yt.getParameter(F.UNPACK_SKIP_ROWS),Bo=yt.getParameter(F.UNPACK_SKIP_IMAGES);yt.pixelStorei(F.UNPACK_ROW_LENGTH,Re.width),yt.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Re.height),yt.pixelStorei(F.UNPACK_SKIP_PIXELS,Ft),yt.pixelStorei(F.UNPACK_SKIP_ROWS,jt),yt.pixelStorei(F.UNPACK_SKIP_IMAGES,le);let Jn=w.isDataArrayTexture||w.isData3DTexture,vs=N.isDataArrayTexture||N.isData3DTexture;if(w.isDepthTexture){let ge=qt.get(w),hi=qt.get(N),on=qt.get(ge.__renderTarget),ze=qt.get(hi.__renderTarget);yt.bindFramebuffer(F.READ_FRAMEBUFFER,on.__webglFramebuffer),yt.bindFramebuffer(F.DRAW_FRAMEBUFFER,ze.__webglFramebuffer);for(let si=0;si<At;si++)Jn&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,qt.get(w).__webglTexture,H,le+si),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,qt.get(N).__webglTexture,xt,Xe+si)),F.blitFramebuffer(Ft,jt,Ft+Lt,jt+mt,Nt,ce,Nt+Lt,ce+mt,F.DEPTH_BUFFER_BIT,F.NEAREST);yt.bindFramebuffer(F.READ_FRAMEBUFFER,null),yt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||qt.has(w)){let ge=qt.get(w),hi=qt.get(N);yt.bindFramebuffer(F.READ_FRAMEBUFFER,R),yt.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let on=0;on<At;on++)Jn?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ge.__webglTexture,H,le+on):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ge.__webglTexture,H),vs?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,hi.__webglTexture,xt,Xe+on):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,hi.__webglTexture,xt),H!==0?F.blitFramebuffer(Ft,jt,Ft+Lt,jt+mt,Nt,ce,Nt+Lt,ce+mt,F.COLOR_BUFFER_BIT,F.NEAREST):vs?F.copyTexSubImage3D(Ut,xt,Nt,ce,Xe+on,Ft,jt,Lt,mt):F.copyTexSubImage2D(Ut,xt,Nt,ce,Ft,jt,Lt,mt);yt.bindFramebuffer(F.READ_FRAMEBUFFER,null),yt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else vs?w.isDataTexture||w.isData3DTexture?F.texSubImage3D(Ut,xt,Nt,ce,Xe,Lt,mt,At,Ce,mi,Re.data):N.isCompressedArrayTexture?F.compressedTexSubImage3D(Ut,xt,Nt,ce,Xe,Lt,mt,At,Ce,Re.data):F.texSubImage3D(Ut,xt,Nt,ce,Xe,Lt,mt,At,Ce,mi,Re):w.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,xt,Nt,ce,Lt,mt,Ce,mi,Re.data):w.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,xt,Nt,ce,Re.width,Re.height,Ce,Re.data):F.texSubImage2D(F.TEXTURE_2D,xt,Nt,ce,Lt,mt,Ce,mi,Re);yt.pixelStorei(F.UNPACK_ROW_LENGTH,Si),yt.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ye),yt.pixelStorei(F.UNPACK_SKIP_PIXELS,xs),yt.pixelStorei(F.UNPACK_SKIP_ROWS,gi),yt.pixelStorei(F.UNPACK_SKIP_IMAGES,Bo),xt===0&&N.generateMipmaps===!0&&N.mipmapsAutoUpdate===!0&&F.generateMipmap(Ut),yt.unbindTexture()},this.initRenderTarget=function(w){qt.get(w).__webglFramebuffer===void 0&&$t.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?$t.setTextureCube(w,0):w.isData3DTexture?$t.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?$t.setTexture2DArray(w,0):$t.setTexture2D(w,0),yt.unbindTexture()},this.resetState=function(){W=0,z=0,Q=null,yt.reset(),dt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=he._getDrawingBufferColorSpace(t),e.unpackColorSpace=he._getUnpackColorSpace()}};var{PI:at,sin:st,cos:_t,atan2:df,sqrt:z3,pow:k3,abs:V3,min:G3,max:H3,floor:W3,exp:q3,hypot:Uh}=Math,se=2*at,bt=at/2,X3=at/180,vt=(s,t=0,e=1)=>Math.max(t,Math.min(e,s)),Yt=(s,t,e)=>s+(t-s)*e,dn=(s,t,e)=>vt((e-s)/(t-s)),Qx=s=>s*s*(3-2*s),Ot=(s,t,e)=>Qx(dn(s,t,e)),ve=(s,t,e,i,n)=>Ot(t,e,s)*(1-Ot(i,n,s)),nn=(s,t)=>(s%t+t)%t,xo=s=>nn(s+at,se)-at,U=(s=0,t=0,e=0)=>new q(s,t,e),oe=U(1),kt=U(0,1),Ve=U(0,0,1),It=(s=kt,t=0)=>new Pe().setFromAxisAngle(s,t),bi=s=>Array.isArray(s)?U(...s):s.clone(),ff=(s,t,e,i=0)=>new Rt().makeRotationY(i).setPosition(s,t,e),Rl=(s,t)=>new Rt().makeRotationFromQuaternion(t).setPosition(s),fn=(s,t,e=kt)=>new Pe().setFromRotationMatrix(new Rt().lookAt(bi(s),bi(t),e));function Ii(s=73628){return()=>(s=Math.imul(1664525,s)+1013904223>>>0,s/4294967296)}function pf(s,t=!1){let e=new to(s.map(bi),t,"centripetal");return e.arcLengthDivisions=1400,e}var gr=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"),us=[[0,"The Plumb Line"],[60,"The Other Side"],[130,"One More Pillar"],[200,"The Cabinet"],[280,"The Stair That Returns"],[360,"The Missing Direction"],[445,"The Fold"],[535,"The Drop"]],vo=s=>us.findLastIndex(([t])=>t<=s),mf=["I","II","III","IV","V","VI","VII","VIII"],ti=-.115,be=U(.48,ti,-3.87),fe=U(4.45,0,-5.4),pn=U(-1.5,0,-4.13),gf=U(0,0,-7.6),xf=U(0,5.65,8.24),Wn=U(12.19,0,2.1),Li=15.24;var tv=globalThis.__collection||{},Pl=s=>tv[s]||"assets/"+s;async function vf(s){let t=Pl(s);if(!t.startsWith("data:"))return(await fetch(t)).arrayBuffer();let e=atob(t.slice(t.indexOf(",")+1)),i=new Uint8Array(e.length);for(let n=0;n<e.length;n++)i[n]=e.charCodeAt(n);return i.buffer}async function _f(){let s=new no,t=async r=>{let o=await s.loadAsync(Pl(r+".jpg"));return o.colorSpace=un,o.anisotropy=4,o.wrapS=o.wrapT=ir,o},[e,i,n]=await Promise.all([t("strata"),t("grit"),t("cirrus")]);return n.wrapT=ji,{strata:e,grit:i,cirrus:n}}var yo=24,bo=18,sn=Number.POSITIVE_INFINITY,_o=U(),Il=U(),qn=U(),Fh=U(),ev=U(),Ns=new Mn,Ll=U(),Oh=new Rt,Us={normal:U(),depth:0,label:""};function iv(s,t){let e=Math.ceil(t.length/(3*yo)),i=Math.ceil(e/bo),n=new Float32Array(6*e),r=new Float32Array(6*i);for(let o=0;o<i;o++){let a=sn,l=sn,c=sn,h=-sn,d=-sn,u=-sn,f=Math.min((o+1)*bo,e);for(let v=o*bo;v<f;v++){let m=sn,g=sn,_=sn,M=-sn,y=-sn,T=-sn,A=Math.min((v+1)*3*yo,t.length);for(let b=v*3*yo;b<A;b++){let P=t[b]*3,E=s[P],I=s[P+1],D=s[P+2];m=Math.min(m,E),g=Math.min(g,I),_=Math.min(_,D),M=Math.max(M,E),y=Math.max(y,I),T=Math.max(T,D)}let x=v*6;n[x]=m,n[x+1]=g,n[x+2]=_,n[x+3]=M,n[x+4]=y,n[x+5]=T,a=Math.min(a,m),l=Math.min(l,g),c=Math.min(c,_),h=Math.max(h,M),d=Math.max(d,y),u=Math.max(u,T)}let p=o*6;r[p]=a,r[p+1]=l,r[p+2]=c,r[p+3]=h,r[p+4]=d,r[p+5]=u}return{fine:n,coarse:r,index:t,positions:s}}function Bh(s){if(s.shell)return s.shell;let t=s.shell=[];return s.scene.traverse(e=>{if(!e.isMesh||!e.userData.stonework)return;let i=e.geometry;if(!i.index||!i.attributes.position)return;let n=iv(i.attributes.position.array,i.index.array);i.boundingBox||i.computeBoundingBox();let r=e.matrixAutoUpdate&&e.parent===s.scene;t.push({...n,m:e,rigid:r})}),t}var yf=(s,t,e,i,n,r)=>e+r<s[t]||e-r>s[t+3]||i+r<s[t+1]||i-r>s[t+4]||n+r<s[t+2]||n-r>s[t+5];function xr(s,t,e,i,n=!0){let r=Bh(s);Us.depth=0;let a=i*i;for(let l of r){let{m:c,index:h,positions:d,fine:u,coarse:f,rigid:p}=l;if(!c.visible&&!c.userData.range)continue;let v=i;if(_o.copy(t),!p){c.updateWorldMatrix(!0,!1),Oh.copy(c.matrixWorld).invert(),_o.applyMatrix4(Oh),v=0;for(let M=0;M<8;M++)Il.set(M&1?i:-i,M&2?i:-i,M&4?i:-i).add(t).applyMatrix4(Oh).sub(_o),v=Math.max(v,Math.abs(Il.x),Math.abs(Il.y),Math.abs(Il.z))}if(c.geometry.boundingBox.distanceToPoint(_o)>v*1.734)continue;let{x:m,y:g,z:_}=_o;for(let M=0;M<f.length;M+=6){if(yf(f,M,m,g,_,v))continue;let y=Math.min((M+6)*bo,u.length);for(let T=M*bo;T<y;T+=6){if(yf(u,T,m,g,_,v))continue;let A=Math.min((T+6)*yo/2,h.length);for(let x=T*yo/2;x<A;x+=3){if(Ns.a.fromArray(d,h[x]*3),Ns.b.fromArray(d,h[x+1]*3),Ns.c.fromArray(d,h[x+2]*3),p||(Ns.a.applyMatrix4(c.matrixWorld),Ns.b.applyMatrix4(c.matrixWorld),Ns.c.applyMatrix4(c.matrixWorld)),Ns.closestPointToPoint(t,Ll),c.half&&c.half.side(Ll)<-12e-6)continue;qn.subVectors(t,Ll);let b=qn.lengthSq();if(!(b<a)||(Fh.subVectors(e,Ll),b<1e-16&&qn.copy(Fh),qn.lengthSq()<1e-16))continue;qn.normalize(),qn.dot(Fh)<0&&qn.negate();let P=ev.subVectors(e,t).dot(qn),E=i-Math.sqrt(b);if(n&&P<=1e-7)continue;let I=n?Math.min(E,P):E;I<=Us.depth+1e-7||(Us.normal.copy(qn),Us.depth=I,Us.label=c.name,n||(a=b))}}}}return Us.depth>1e-6?Us:null}var nv=U(),sv=U();function Dl(s,t,e,i,n=null,r=null){let o=0;for(let a=0;a<3;a++){let l=xr(s,t,e,i,!n);if(!l)break;if(t.addScaledVector(l.normal,l.depth),n){let c=n.dot(l.normal);c<0&&(o=Math.max(o,-c),n.addScaledVector(l.normal,-c*(c<-.49?1.38:1)))}}if(r){let a=xr(s,nv.copy(t).sub(r),sv.copy(e).sub(r),.115,!0);a&&t.addScaledVector(a.normal,a.depth)}return o}var rv={vernier:{far:[8.1,3.878,-1.899],near:[.319,.738,.743],eye:[.039,.067,.07],look:[.129,1.115,.189],d:0,wide:48,mid:53,macro:42},winch:{far:[-7.327,4.068,-4.584],near:[.677,.471,.763],eye:[.057,.044,.126],look:[-.134,1.145,.237],d:.2,wide:49,mid:51,macro:43},fossil:{far:[6.448,3.32,4.433],near:[.223,.675,.699],eye:[.026,.061,.144],look:[.166,1.139,.04],d:0,wide:48,mid:52,macro:44}};function bf(s,t){if(s.id!=="C")return null;let e=U(0,0,-1).applyQuaternion(t.q);for(let i of s.studies){let n=U(...i.p).addScaledVector(kt,1.15).sub(t.p),r=n.length();if(r<1.08||r<2.712&&n.dot(e)>.45*r)return i}return null}function zh(s,t,e){if(s.gates.some(r=>r.hit(t,e,-.044)||r.hit(e,t,-.044)))return!1;let i=Math.max(1,Math.ceil(t.distanceTo(e)/.023)),n=U();for(let r=1;r<=i;r++)if(n.lerpVectors(t,e,r/i),xr(s,n,n,.044,!1))return!1;return!0}function ov(s,t,e,i){let n=t.p.clone(),r=U(...e.p).addScaledVector(kt,1.965),o=n.clone().setY(Math.max(1.962,n.y)),a=[[n,i],[n,r,i],[n,o,i],[n,o,r,i]];for(let l of[1,-1]){let c=n.clone().sub(r).setY(0).normalize(),h=r.clone().addScaledVector(c.applyAxisAngle(kt,l*.745),.866);a.push([n,h,i],[n,h,r,i])}return a.find(l=>l.every((c,h)=>!h||zh(s,l[h-1],c)))}function Mf(s,t,e){let i=s.pose,n=s.rooms.O,r=i.p.clone(),o=i.q.clone(),a=i.fov,l=i.focus||4,c=r.clone().setY(0);c.lengthSq()<.017&&c.set(0,0,1);let h=U(0,4.92,0),d=c.normalize().multiplyScalar(8.41).setY(4.36);if(!zh(n,r,d))return null;let u=fn(d,h).multiply(It(kt,-.83*e)),f=Math.max(1.25,o.angleTo(u)*1.05,Math.sqrt(r.distanceTo(d))*1.25),p=t.plan||0,v=t.scale;s.walking=!1,s.lifted=!0,s.snap=!1,s.vel.setScalar(0);let m=0;return{frame(g,_,M){m+=_*(M?.64:1);let y=Ot(0,f,m);return i.p.lerpVectors(r,d,y),i.q.copy(o).slerp(u,y),i.fov=Yt(a,63,y),i.focus=Yt(l,d.distanceTo(h),y),p&&t.plan>0&&(t.plan=p*(1-y),t.scale=Yt(v,1.51,y)),g.record(),m>=f&&(g.inspect=null),i}}}var Nl=class s{static start(t,e){let{pose:i,rooms:n}=t,r=n[i.room],o=rv[e.id],a=U(...e.p),l=a.clone().addScaledVector(kt,1.079+o.d),c=a.clone().add(U(...o.look)),h=l.clone().add(U(...o.near)),d=c.clone().add(U(...o.eye)),u=ov(r,i,e,h);if(!u||!zh(r,h,d))return null;let f=new s;Object.assign(f,{study:e,mid:l,reach:h,eye:d,macro:c,v:o,path:u,at:0,dir:1,base:i.q.clone(),lens:i.fov,floor:t.walking,lifted:t.lifted,y:t.y,focus:i.focus,begin:0});for(let p=1;p<u.length;p++){let v=u[p-1],m=u[p];f.begin+=.226+v.distanceTo(m)*.703}return f.arrive=Math.max(f.begin,1.42,f.base.angleTo(fn(h,l))*.91),f.end=f.arrive+.24+1.94,t.walking=!1,t.snap=!1,t.vel.setScalar(0),t.lifted=!0,f}frame(t,e,i){let{pose:n}=t,{path:r,mid:o,macro:a,reach:l,eye:c,v:h}=this;this.at=vt(this.at+this.dir*e*(i?.629:1),0,this.end);let d=this.at/this.arrive;if(this.at<=this.arrive){let u=d*this.begin;for(let p=1;p<r.length;p++){let v=r[p-1],m=r[p],g=.226+v.distanceTo(m)*.703;if(u<g||p===r.length-1){n.p.lerpVectors(v,m,Ot(0,g,u));break}u-=g}let f=Ot(0,1,d);n.q.copy(this.base).slerp(fn(l,o),f),n.fov=Yt(this.lens,h.mid,f),n.focus=Yt(this.focus||4,l.distanceTo(o),f)}else{let u=Ot(this.arrive+.24,this.end,this.at),f=(1-Math.pow(.09,u))/.91,p=o.clone().lerp(a,f);n.p.lerpVectors(l,c,f),n.q.copy(fn(n.p,p)),n.fov=Yt(h.mid,h.macro,u),n.focus=n.p.distanceTo(p)}return t.record(),this.at===0&&this.dir<0&&(t.inspect=null,t.walking=this.floor,t.lifted=this.lifted,t.y=this.y,n.focus=this.focus),n}};var kh=class{constructor(t,e,i,n,r,o=0){this.room=t,this.id=e,this.width=n,this.height=r,this.base=bi(i),this.q=typeof o=="number"?It(kt,o):o.clone(),this.m=Rl(this.base,this.q),this.inv=this.m.clone().invert(),this.n=Ve.clone().applyQuaternion(this.q),this.up=kt.clone().applyQuaternion(this.q),this.center=this.base.clone().addScaledVector(this.up,r*.5),this.plane=new Oi().setFromNormalAndCoplanarPoint(this.n,this.base),this.flip=e==="oculus"?1:0,this.open=!0,this.enabled=!0,this.corners=[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([a,l])=>U(a*n,l*r,0).applyMatrix4(this.m)),t.gates.push(this)}side(t){return this.plane.distanceToPoint(t)}contains(t,e=0){let i=t.clone().applyMatrix4(this.inv);return Math.abs(i.x)<=this.width*.5-e&&i.y>=e&&i.y<=this.height-e}point(t){return bi(t).applyMatrix4(this.map)}direction(t){return bi(t).applyQuaternion(this.rot)}orientation(t){return this.rot.clone().multiply(t)}hit(t,e,i=0){if(!this.enabled||!this.open)return null;let n=this.side(t),r=this.side(e);if(n<-1e-6||r>0||n-r<1e-9)return null;let o=vt(n/(n-r)),a=t.clone().lerp(e,o);return this.contains(a,i)?{gate:this,t:o,p:a}:null}};function mn(s,t){for(let[e,i]of[[s,t],[t,s]])e.out=i,e.map=i.m.clone().multiply(new Rt().makeRotationY(at)).multiply(e.inv),e.rot=new Pe().setFromRotationMatrix(e.map)}var Ei=2.04,ds=4*Ei,ei=-18,Ul=s=>new Rt().makeRotationY(-bt*s).setPosition(0,s*Ei,ei),Vh=(s,t,e,i)=>U(t,e,i).applyMatrix4(Ul(s)),eb=U(11,2.2,-18);function Sf(s){let{C:t,N:e,O:i,F:n,R1:r,R2:o,R3:a}=s,l=(h,...d)=>new kh(h,...d);mn(l(t,"threshold",gf,4.24,5.46),l(t,"balcony",xf,4.24,5.46,at));let c=l(t,"oculus",U(be.x,Li,be.z-2.44),4.88,4.88,It(oe,bt));return mn(c,c),mn(l(t,"cabinet",Wn,1.94,2.68,-bt),l(e,"keyhole",[0,0,37.54],1.94,2.68,at-.746)),mn(l(t,"register",[6.37,0,.25],2.54,3.5,at),l(r,"one-in",[0,0,2.75],2.54,3.5,at)),mn(l(r,"one-out",[0,0,-2.75],2.54,3.5),l(o,"two-in",[0,0,2.75],2.54,3.5,at)),mn(l(o,"two-out",[0,0,-2.75],2.54,3.5),l(a,"three-in",[0,0,2.75],2.54,3.5,at)),mn(l(a,"three-out",[0,0,-2.75],2.54,3.5),l(t,"return",[6.37,0,5.6],2.54,3.5)),mn(l(e,"crown",[-2.6,ds,ei+3.6],2.25,3.25,bt),l(e,"foot",[-2.6,0,ei+3.6],2.25,3.25,-bt)),mn(l(e,"hinge",[11,2.2,ei-2.2],4.4,4.4,It(kt,-bt).multiply(It(Ve,-bt))),l(i,"plinth",[0,0,11],4.4,4.4,at)),mn(l(i,"iris",[0,0,-9],5.7,6.5),l(n,"unfold",[0,0,13],5.7,6.5,at)),mn(l(n,"latch",[-8.94,0,-12],4,5.46),l(t,"home",[-5.6,0,10.85],4,5.46,at)),Object.fromEntries(Object.values(s).flatMap(h=>h.gates.map(d=>[d.id,d])))}function Mo(s,t,e,i=0){let n=null;for(let r of s.gates){let o=r.hit(t,e,i);o&&(!n||o.t<n.t)&&(n=o)}return n}function wf(s,t,e=1,i=1){let n=s.corners.map(d=>new de(d.x,d.y,d.z,1).applyMatrix4(t));for(let[d,u]of[["w",0],["x",1],["x",-1],["y",1],["y",-1]]){let f=v=>u?v.w+u*v[d]:v.w-1e-6,p=[];for(let v=0;v<n.length;v++){let m=n[v],g=n[(v+1)%n.length],_=f(m),M=f(g);_>=0&&p.push(m),_>=0!=M>=0&&p.push(m.clone().lerp(g,_/(_-M)))}if(!p.length)return null;n=p}let r=n.map(d=>d.x/d.w),o=n.map(d=>d.y/d.w),a=Math.max(-1,Math.min(...r)-2/e),l=Math.min(1,Math.max(...r)+2/e),c=Math.max(-1,Math.min(...o)-2/i),h=Math.min(1,Math.max(...o)+2/i);return{x0:a,x1:l,y0:c,y1:h,sx:(l-a)/2,sy:(h-c)/2,cx:(a+l)/2,cy:(c+h)/2}}function Fl(s,t,e){let i=new oi;i.position.copy(t.point(s.position)),i.quaternion.copy(t.orientation(s.quaternion)),i.near=s.near,i.far=s.far,i.fov=s.fov,i.aspect=s.aspect;let n=new Rt().set(1/e.sx,0,0,-e.cx/e.sx,0,1/e.sy,0,-e.cy/e.sy,0,0,1,0,0,0,0,1);return i.projectionMatrix.multiplyMatrices(n,s.projectionMatrix),i.projectionMatrixInverse.copy(i.projectionMatrix).invert(),i.updateMatrixWorld(),i}var Tf=`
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
`,Gh=`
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
`,Af=`
varying vec3 vP,vN,vAnchor,vAxis;
varying vec4 vStyle;
`+Gh+`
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
`,Ef=`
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
`,Cf=`
varying vec3 vP,vN;
`+Gh+`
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
`,Rf=`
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
`,Pf=`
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
`,If=`
varying vec3 dir;
void main(){
 dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=p.xyww;
}
`,Lf=`
varying vec3 dir;
uniform sampler2D uCirrus;
`+Gh+`
void main(){
 vec3 ray=normalize(dir);
 vec2 skyUv=vec2(.5+atan(ray.x,-ray.z)*.159154943,.5+asin(clamp(ray.y,-1.,1.))*.318309886);
 vec3 dome=texture2D(uCirrus,skyUv).rgb;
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
`;var av=[[1,-3],[-1,3],[5,1],[-3,-5],[-5,5],[-7,-1],[3,7],[7,-7]],lv=[[1,1],[-1,-3],[-3,2],[4,-1],[-5,-2],[2,5],[5,3],[3,-5],[-2,6],[0,-7],[-4,-6],[-6,4],[-8,0],[7,-4],[6,7],[-7,-8]],Df=`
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
`,Ol=class{constructor(t,e){this.uniforms=e,e.contribution={value:0},e.refine={value:0},e.previous={value:null},e.oldClip={value:new Rt},this.prev=new Rt,this.current=new Rt,this.lastQ=new Pe,this.lastP=U(),this.targets=[0,1].map(()=>new Ie(1,1,{depthBuffer:!1,stencilBuffer:!1})),this.source={value:null},this.present=new Te({vertexShader:t,uniforms:{source:this.source},depthTest:!1,depthWrite:!1,fragmentShader:"varying vec2 vUV; uniform sampler2D source; void main(){gl_FragColor=vec4(texture2D(source,vUV).rgb,1.);}"}),this.forget()}forget(){this.steps=0,this.kind="centre",this.chart=null,this.jx=0,this.jy=0}jitter(t,e,i,n="centre"){if((this.kind!==n||n==="centre")&&this.forget(),this.kind=n,n==="centre")return;let r=n==="still",o=r?lv:av,[a,l]=o[this.steps%o.length];this.jx=(a+(r?.5:0))/(8*e),this.jy=(l+(r?.5:0))/(8*i),t.projectionMatrix.elements[8]+=this.jx,t.projectionMatrix.elements[9]+=this.jy,t.projectionMatrixInverse.copy(t.projectionMatrix).invert()}accumulate(t,e,i){let n=this.uniforms;if(n.contribution.value=0,n.refine.value=0,n.previous.value=i.texture,this.kind==="centre")return null;let r=this.steps%2,o=this.targets[r],a=this.targets[1-r];o.setSize(i.width,i.height);let l=this.current.copy(t.projectionMatrix);l.elements[8]-=this.jx,l.elements[9]-=this.jy,l.multiply(t.matrixWorldInverse);let c=this.kind==="still";return n.refine.value=+c,this.steps&&e===this.chart&&a.width===i.width&&a.height===i.height&&t.position.distanceToSquared(this.lastP)<1.6&&t.quaternion.angleTo(this.lastQ)<.27&&(n.oldClip.value.copy(this.prev).multiply(new Rt().copy(l).invert()),n.contribution.value=c?this.steps/(1+this.steps):Math.min(.847,this.steps/(1+this.steps)),n.previous.value=a.texture),this.prev.copy(l),this.lastP.copy(t.position),this.lastQ.copy(t.quaternion),this.chart=e,this.steps++,this.source.value=o.texture,o}};var Nf=`varying vec2 vUV;
void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,Uf=`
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
`,cv=Uf+`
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
`,hv=Uf+`
uniform sampler2D mist;
uniform float uGrade,ao,blur,focus,high,hasMist,pre,historyTarget;
vec3 fc(vec2 uv){return texture2D(image,uv).rgb;}
float sat(float x){return clamp(x,0.,1.);}
${Df}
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
`,So=class{constructor(){this.hd=new Ie(1,1,{depthTexture:new di(1,1,$e)}),this.low=new Ie(1,1,{depthBuffer:!1});let t=this.u={};for(let[i,n]of Object.entries({image:this.hd.texture,depth:this.hd.depthTexture,mist:this.low.texture,px:new ue,lens:new de,toSun:new Rt,sun:U(),sunDepth:null,nearZ:.02,farZ:220,pre:0,historyTarget:0,hasMist:1,volume:1,glow:1,uGrade:1,ao:1,blur:0,focus:4,high:1}))t[i]={value:n};this.temporal=new Ol(Nf,t);let e=i=>new Te({uniforms:t,vertexShader:Nf,fragmentShader:i,depthWrite:!1,depthTest:!1});this.mist=e(cv),this.beauty=e(hv),this.tri=new Le(new Tn(2,2),this.beauty),this.tri.frustumCulled=!1,this.cam=new Es}resize(t,e){(t!==this.hd.width||e!==this.hd.height)&&this.temporal.forget(),this.hd.setSize(t,e),this.low.setSize(Math.ceil(t/4),Math.ceil(e/4)),this.u.px.value.set(1/t,1/e)}run(t,e,i,n,r=null,o=1){let a=this.u,l=i.projectionMatrix.elements;a.lens.value.set(2/l[0],2/l[5],(l[8]-1)/l[0],(l[9]-1)/l[5]),a.nearZ.value=i.near,a.farZ.value=i.far,a.pre.value=+!!r,a.uGrade.value=+n.grade,a.blur.value=n.dof?.49*o:0,a.focus.value=n.focus||4,a.ao.value=n.level>0?.817*o:0,a.high.value=+(n.level>0&&!r),a.hasMist.value=+(!!e.shadow&&(n.bloom&&!r||n.beams)),a.hasMist.value&&(a.sunDepth.value=e.shadow.depthTexture,a.volume.value=n.beams?o*(e.id==="F"?.18:1):0,a.glow.value=n.bloom&&!r?1:0,a.sun.value.copy(e.sun).transformDirection(i.matrixWorldInverse),a.toSun.value.multiplyMatrices(e.u.uShadowVP.value,i.matrixWorld),this.tri.material=this.mist,t.setRenderTarget(this.low),t.render(this.tri,this.cam));let c=this.temporal.accumulate(i,e.id,this.hd);a.historyTarget.value=+!!c,this.tri.material=this.beauty,t.setRenderTarget(c||r),t.render(this.tri,this.cam),c&&(this.tri.material=this.temporal.present,t.setRenderTarget(r),t.render(this.tri,this.cam))}};var Di=new de(0,0,0,1),Pn=(s,t,e,i)=>new de(s,t,e,i),Bl={cx:0,cy:0,sx:1,sy:1},Hh=s=>Pn(s.normal.x,s.normal.y,s.normal.z,s.constant),Ff={C:0,N:1,O:2,F:3,R1:4,R2:4,R3:4},Wh=class{constructor(t,e){this.id=t,this.scene=new Yr,this.scene.name=t,this.gates=[],this.solids=[],this.small=[],this.partial=[];let i={C:[-1.085,1,-.43],N:[-.889,1,.353],O:[-.36,1,.22],F:[-.73,1,-.46]};this.sun=U(...i[t]||[.22,1,.1]).normalize(),this.u={};let n={uDoor:0,uGnomon:e.dummyDepth,uGnomonVP:new Rt,uBaked:0,uField:null,uMapMin:U(),uMapSize:U(1,1,1),uCell:U(),uTime:0,uWorld:Ff[t],uCut:Di.clone(),uCut2:Di.clone(),uSun:this.sun,uQuality:2,uBall:U(1e4,0,0),uBallInv:new Xt,uReach:100,uStrata:e.strata,uGrit:e.grit,uCirrus:e.cirrus,uExposure:t==="F"?.98:1,uDust:t==="N"?.0043:.0027,uMirror:e.dummy,uMirrorVP:new Rt,uHasMirror:0,uEnv:null,uHasEnv:0,uLens:null,uSunDepth:e.dummyDepth,uShadowVP:new Rt,uTexel:1/2048,uHasShadow:0,uDrop:[Pn(0,0,-1,0),Pn(0,0,-1,0),Pn(0,0,-1,0),Pn(0,0,-1,0)],uTrace:-1,uSource:U(),uLod:1,uLamp:0,uRake:U(),uTarget:U(),uRakingDepth:e.dummyDepth,uRakingVP:new Rt};for(let[o,a]of Object.entries(n))this.u[o]={value:a};this.mat=new Te({uniforms:this.u,vertexShader:Tf,fragmentShader:Af,side:Oe});let r=this.sky=new Le(new ss(1,1,1),new Te({uniforms:this.u,vertexShader:If,fragmentShader:Lf,side:fi,depthWrite:!1,depthFunc:es}));r.name="Atrium light",r.frustumCulled=!1,r.renderOrder=2e4,r.userData.cast=!1,this.scene.add(r),this.flat=t==="C"?ti:0}apertures(){for(let t of this.gates){let e=new Tn(2,2),i=new Te({vertexShader:Rf,fragmentShader:Pf,uniforms:{uPrepared:{value:0},uStorage:{value:Pn(1,1,0,0)},uClipA:{value:Di.clone()},uClipB:{value:Di.clone()},uEye:{value:U()},uRay:{value:new Xt},uSize:{value:Pn(t.width/2,t.height,1,0)},uView:{value:null},uBox:{value:Pn(0,0,1,1)}},side:Oe,depthWrite:!0,depthTest:!0}),n=t.plate=new Le(e,i);n.position.copy(t.center),n.quaternion.copy(t.q),n.userData.cast=!1,n.frustumCulled=!1,n.name=t.id,n.visible=!1,n.renderOrder=-500,this.scene.add(n)}}pool(){let t=new Tn(6.76,10.18,156,234);t.rotateX(-bt);let e=this.lake=new Le(t,new Te({vertexShader:Ef,fragmentShader:Cf,uniforms:this.u,side:Oe}));return e.position.y=ti,e.userData.cast=!1,e.name="The pool",this.scene.add(e),e}},zl=class{constructor(t,e){let i=this.gl=new Al({canvas:t,alpha:!1,antialias:!1,powerPreference:"high-performance",stencil:!1,preserveDrawingBuffer:!1});i.setPixelRatio(1),i.info.autoReset=!1,i.setClearColor(10457985,1),this.post=new So,this.bridge=new So,this.bridgeColor=new Ie(1,1,{depthBuffer:!1}),this.cam=new oi(54,1,.014,260),this.assets=e,this.assets.dummyDepth=new di(1,1,$e),this.assets.dummyDepth.compareFunction=Hn,this.depthFallback=new Ie(1,1,{depthTexture:this.assets.dummyDepth}),i.setRenderTarget(this.depthFallback),i.clear(),i.setRenderTarget(null),this.assets.dummy=new ws(new Uint8Array([32,27,22,255]),1,1),this.assets.dummy.needsUpdate=!0,this.targets=[],this.mirrors=[],this.rooms={};for(let n in Ff)this.rooms[n]=new Wh(n,this.assets);this.shadowMat=new lr({side:Oe,colorWrite:!1}),this.options={level:2,grade:!0,beams:!0,bloom:!0,dof:!1,focus:4,lamp:!1},this.size={w:1,h:1},this.pass=0}resize(t,e){let i=this.options.level<this.lastLevel,n=t<.851*(this.allocatedW||0)||e<.851*(this.allocatedH||0);if(i||n){for(let r of[...this.targets,...this.mirrors])r?.dispose();this.targets.length=this.mirrors.length=0,this.bridge.resize(1,1),this.bridgeColor.setSize(1,1);for(let r of this.post.temporal.targets)r.setSize(1,1);this.post.temporal.forget(),this.allocatedW=this.allocatedH=0}this.allocatedW=Math.max(this.allocatedW||0,t),this.allocatedH=Math.max(this.allocatedH||0,e),this.lastLevel=this.options.level,(t!==this.size.w||e!==this.size.h)&&this.gl.setSize(t,e,!1),this.size={w:t,h:e},this.post.resize(t,e)}shade(t,e=!1){let i={C:[3072,40,38,U(0,5,0)],N:[3072,68,99,U(0,7,-2)],O:[2048,32,32,U(0,4,0)],F:[1536,83,83,U(0,4,0)]}[t.id];if(!i)return;let[n,r,o,a]=i,l=Math.min(n,this.gl.capabilities.maxTextureSize,this.smallScreen?2048:4096);if(!t.shadow){let h=new di(l,l,$e);h.compareFunction=Hn,h.minFilter=ke,h.magFilter=ke,t.shadow=new Ie(l,l,{depthTexture:h,format:En}),t.sunCam=new kn(-r/2,r/2,o/2,-o/2,.1,194),t.sunCam.position.copy(a).addScaledVector(t.sun,89),t.sunCam.lookAt(a),t.sunCam.updateMatrixWorld(),t.u.uShadowVP.value.multiplyMatrices(t.sunCam.projectionMatrix,t.sunCam.matrixWorldInverse),t.u.uTexel.value=1/l,t.u.uSunDepth.value=h}let c=[];t.scene.traverse(h=>{h.visible&&(h.userData.cast===!1||h.userData.range)&&(c.push(h),h.visible=!1)}),t.scene.overrideMaterial=this.shadowMat,this.gl.setRenderTarget(t.shadow),this.gl.render(t.scene,t.sunCam),t.scene.overrideMaterial=null,t.u.uHasShadow.value=1;for(let h of c)h.visible=!0;this.gl.setRenderTarget(null)}surroundings(t){if(t.env)return;let e={C:[0,2.45,-1],N:[0,3,-6],O:[0,4.91,0],F:[1,3,1]}[t.id]||[0,1.74,0],i=new hs(t.id.startsWith("R")?64:128,{generateMipmaps:!0,minFilter:zi}),n=new Vn(.09,202,i);n.position.set(...e);for(let o of t.gates)o.plate.visible=!1;t.u.uCut.value.copy(Di),t.u.uCut2.value.copy(Di),t.u.uHasMirror.value=0,t.u.uMirror.value=this.assets.dummy;let r=(t.activeGlass||[]).filter(o=>o.visible);for(let o of r)o.visible=!1;n.update(this.gl,t.scene);for(let o of r)o.visible=!0;if(t.env=i,t.u.uEnv.value=i.texture,t.u.uHasEnv.value=1,t.id==="C"){let o=new hs(this.smallScreen?192:384,{generateMipmaps:!0,minFilter:zi}),a=new Vn(.036,190,o);a.position.copy(be),a.position.y+=.121,a.update(this.gl,t.scene),t.lens=o,t.u.uLens.value=o.texture}}init(){for(let t of Object.values(this.rooms))t.apertures();this.rooms.C.pool()}target(t,e,i=!1){let n=i?this.mirrors:this.targets,r=i?this.stat.mirrors++:this.stat.views++,o=h=>Math.max(64,Math.ceil(h/128)*128),a=o(t),l=o(e),c=n[r];return c?(c.width<a||c.height<l)&&c.setSize(Math.max(c.width,a),Math.max(c.height,l)):c=n[r]=new Ie(a,l,i?{generateMipmaps:!0,minFilter:zi}:{}),i||(c.usedW=Math.max(32,Math.ceil(t)),c.usedH=Math.max(32,Math.ceil(e)),c.viewport.set(0,0,c.usedW,c.usedH),c.scissor.copy(c.viewport),c.scissorTest=!0),c}allocations(){let t=[this.depthFallback,this.post.hd,this.post.low,...this.post.temporal.targets,this.bridge.hd,this.bridge.low,this.bridgeColor,this.conservation,...this.mirrors,...this.targets];for(let e of Object.values(this.rooms))t.push(e.shadow,e.env,e.lens);return t.push(this.instrumentShadow),t.filter(Boolean)}contextLost(){for(let t of this.allocations())t.dispose();this.post.temporal.forget(),this.bridge.temporal.forget(),this.targets.length=this.mirrors.length=0;for(let t of Object.values(this.rooms))t.env=t.lens=null,t.u.uHasEnv.value=0,t.u.uEnv.value=t.u.uLens.value=null,t.u.uHasMirror.value=0,t.u.uMirror.value=this.assets.dummy}contextReady(){this.gl.setClearColor(10457985,1),this.gl.setRenderTarget(this.depthFallback),this.gl.clear(),this.gl.setRenderTarget(null);for(let t of Object.values(this.rooms))this.shade(t);for(let t of Object.values(this.rooms))this.surroundings(t)}framebufferMiB(){let t=this.allocations(),e=0;for(let i of t){if(!i)continue;let n=i.width*i.height,r=i.texture.format===En?1:4;e+=n*(i.isWebGLCubeRenderTarget?6:1)*(r*(i.texture.generateMipmaps?4/3:1)+(i.depthBuffer?4:0))}return+(e/1048576).toFixed(1)}filled(t,e){let i=new Rt().multiplyMatrices(e.inv,t.matrixWorld),n=U().setFromMatrixPosition(i),r=t.projectionMatrix.elements;for(let o of[-1,1])for(let a of[-1,1]){let l=U((o+r[8])/r[0],(a+r[9])/r[5],-1).transformDirection(i);if(l.z>-1e-5)return!1;let c=Math.max(0,-n.z/l.z),h=n.x+l.x*c,d=n.y+l.y*c;if(Math.abs(h)>e.width*.5-.049||d<.062||d>e.height-.047)return!1}return!0}frame(t,e,i,n=0,r=null,o=!1,a=Di,l=Di,c=0){let h=this.options,d=h.level;this.stat.depth=Math.max(this.stat.depth,n),!t.shadow&&!t.id.startsWith("R")&&this.shade(t);let u=t.u,f=new Rt().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p=[],v=i.usedW||i.width,m=i.usedH||i.height;this.stat.pixels+=v*m;let g=o?1:d>=1?4:2,_=d===3?15:d>0?10:6;if(n<g&&this.stat.views<_){for(let x of t.gates){if(!x.enabled||x===r||x.side(e.position)<-1e-8||!x.open||r&&x.corners.every(P=>r.side(P)<-.001))continue;let b=x.side(e.position)<12e-5&&x.contains(e.position,-1e-4)?Bl:wf(x,f,v,m);!b||b.sx*b.sy*v*m<20||p.push({g:x,b,area:b.sx*b.sy*v*m})}p.sort((x,b)=>b.area-x.area)}for(let x of p){if(this.stat.views>=_)break;let{g:b,b:P}=x,E=b.side(e.position);if(n===0&&!o&&!r&&x===p[0]&&d>0&&E<1.87&&P.sx*P.sy>.17){let B=(1-Ot(.33,1.87,E))*Ot(.17,.69,P.sx*P.sy),W=Fl(e,b,Bl);this.bridge.resize(v,m),this.bridgeColor.setSize(v,m),this.frame(b.out.room,W,this.bridge.hd,0,b.out,!1,Hh(b.out.plane),Di,c^b.flip),this.bridge.run(this.gl,b.out.room,W,this.options,this.bridgeColor,B),x.texture=this.bridgeColor.texture,x.b=Bl,x.lit=B,this.stat.bridge=!0,this.stat.views++,this.stat.depth=Math.max(this.stat.depth,1);continue}let D=n?.72:d===0?.71:d===1?.9:1,O=Fl(e,b,P),R=this.target(Math.min(v,this.size.w)*P.sx*D,Math.min(m,this.size.h)*P.sy*D);this.frame(b.out.room,O,R,n+1,b.out,o,Hh(b.out.plane),Di,c^b.flip),x.texture=R.texture,x.storage=Pn(R.usedW/R.width,R.usedH/R.height,.5/R.width,.5/R.height)}let M=null,y=!o&&e.position.y>t.flat+.01&&(n===0&&(t.id==="C"||d>=2&&t.id==="O")||t.id==="C"&&n===1&&v*m>(d===3?58e3:178e3)&&d>=1&&this.stat.mirrors<2),T=y&&e.position.y>.036&&p.some(({g:x,texture:b})=>!!b&&x.up.y>.999999&&x.base.y>=0&&this.filled(e,x));if(y&&!T){let x=t.flat,b=e.position.clone();b.y=2*x-b.y;let P=e.getWorldDirection(U());P.y*=-1;let E=kt.clone().applyQuaternion(e.quaternion);E.y*=-1;let I=new oi;I.position.copy(b),I.up.copy(E),I.lookAt(b.clone().add(P)),I.near=e.near,I.far=e.far,I.aspect=e.aspect,I.projectionMatrix.copy(e.projectionMatrix),I.projectionMatrix.elements[8]*=-1,I.projectionMatrixInverse.copy(I.projectionMatrix).invert(),I.updateMatrixWorld();let D=n===0?[.34,.46,.65,.9][d]:.48;M=this.target(v*D,m*D,!0),this.frame(t,I,M,n,null,!0,Di,Pn(0,1,0,-x-.001),c),u.uMirrorVP.value.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse)}for(let x of t.gates)x.plate.visible=!1;for(let{g:x,b,texture:P,lit:E=0,storage:I}of p){if(!P)continue;x.plate.visible=!0;let D=x.plate.material.uniforms;I?D.uStorage.value.copy(I):D.uStorage.value.set(1,1,0,0),D.uPrepared.value=E,D.uView.value=P,D.uBox.value.set(b.cx,b.cy,b.sx,b.sy);let O=new Rt().multiplyMatrices(x.inv,e.matrixWorld),R=e.projectionMatrix.elements,B=new Xt().set(1/R[0],0,R[8]/R[0],0,1/R[5],R[9]/R[5],0,0,-1);D.uEye.value.setFromMatrixPosition(O),D.uRay.value.setFromMatrix4(O).multiply(B);let W=x.m.clone().transpose();D.uClipA.value.copy(a).applyMatrix4(W),D.uClipB.value.copy(l).applyMatrix4(W),D.uSize.value.z=.5-.5*R[10],D.uSize.value.w=.5*R[14]}t.lake&&(t.lake.visible=!o),u.uCut.value.copy(a),u.uCut2.value.copy(l),u.uMirror.value=M?M.texture:this.assets.dummy,u.uHasMirror.value=M?1:0,u.uQuality.value=d;let A=vt(Math.sqrt(m*Math.abs(e.projectionMatrix.elements[5])/2160),.4,1.67)*[.62,.87,1,1.07][d];u.uLod.value=13.4*A;for(let x of t.small){let b=x.geometry.boundingSphere,P=b.center.distanceTo(e.position)-b.radius;x.visible=P<x.userData.range*A}for(let x of t.partial)x.onEye?.(e,o,n);e.layers.mask=1|2<<c,this.gl.setRenderTarget(i),this.gl.render(t.scene,e),this.stat.passes++}lamp(t,e){for(let f of Object.values(this.rooms))f.u.uLamp.value=0;if(!this.options.lamp)return;let i=t.u,n=e.position,r=e.getWorldDirection(U()),o=n.clone().addScaledVector(r,1.39),a=.856,l=!1;for(let f of t.studies||[]){let p=U(...f.p).add(U(0,f.id==="winch"?1.2:1.104,.04)),v=U().subVectors(p,n),m=v.length(),g=v.normalize().dot(r),_=m<.82?1.5-m*.1:g-.002*m;_>a&&(a=_,o.copy(p),l=f.id==="fossil")}let c=U().copy(r).setY(0);c.lengthSq()<1e-6&&c.set(-1,0,.2),c.normalize().applyAxisAngle(kt,l?2.149:-.681).setY(l?.37:.291).normalize();let h=this.smallScreen?768:1536;if(!this.conservation){let f=new di(h,h,$e);f.compareFunction=Hn,f.minFilter=f.magFilter=ke,this.conservation=new Ie(h,h,{depthTexture:f,format:En}),this.lowSun=new kn(-1.21,1.21,1.21,-1.21,.018,4.13)}let d=this.lowSun;d.position.copy(o).addScaledVector(c,2.05),d.lookAt(o),d.updateMatrixWorld(),i.uRakingVP.value.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse),i.uRake.value.copy(c),i.uTarget.value.copy(o),i.uRakingDepth.value=this.conservation.depthTexture;let u=[];t.scene.traverseVisible(f=>{f.isMesh&&(f.userData.cast===!1&&!f.userData.range||f===t.sky||f.name==="The pool")&&(u.push(f),f.visible=!1)});for(let f of t.small)f.visible=!0;t.scene.overrideMaterial=this.shadowMat,this.gl.setRenderTarget(this.conservation),this.gl.render(t.scene,d),this.gl.setRenderTarget(null),t.scene.overrideMaterial=null;for(let f of u)f.visible=!0;i.uLamp.value=1}draw(t,e="centre"){let i=this.cam,n=this.rooms[t.room],{w:r,h:o}=this.size;i.position.copy(t.p),i.quaternion.copy(t.q),i.aspect=r/o;let a=(t.fov||54)*Math.PI/360;i.fov=360/Math.PI*Math.atan(Math.tan(a)*vt(Math.pow(1.68/i.aspect,.59),.95,1.84)),i.near=t.near||.012,i.updateProjectionMatrix(),i.updateMatrixWorld(),this.post.temporal.jitter(i,r,o,e);let l=this.gl;l.info.reset(),this.pass++,this.stat={views:0,depth:0,passes:0,mirrors:0,pixels:0,filter:e},this.lamp(n,i);let c=this.rooms.F;(n.id==="F"||n.id==="O"||n.id==="N")&&c.shadowKey!==c.fourthKey&&(this.pass%2===0||n.id!=="F"||e==="still")&&(this.shade(c,!0),c.shadowKey=c.fourthKey),this.options.focus=t.focus||4;let h=n.gates.find(u=>u.open&&u.enabled&&u.side(i.position)>=-1e-8&&u.side(i.position)<.192&&u.contains(i.position,.046)&&i.position.distanceToSquared(n.u.uBall.value)>.21&&this.filled(i,u));if(h){let u=Fl(i,h,Bl),f=h.out.room;this.frame(f,u,this.post.hd,0,h.out,!1,Hh(h.out.plane),Di,t.sheet^h.flip),this.post.run(l,f,u,this.options),this.stat.promoted=h.id,this.stat.views++,this.stat.depth=Math.max(this.stat.depth,1)}else this.frame(n,i,this.post.hd,0,null,!1,Di,Di,t.sheet||0),this.post.run(l,n,i,this.options);let d=l.info;return Object.assign(this.stat,{mp:Math.round(this.stat.pixels*1e-4)*.01,calls:d.render.calls,triangles:d.render.triangles,tex:d.memory.textures,geo:d.memory.geometries,programs:d.programs.length}),this.stat}};var uv={C:[[-13.45,-.14,-15.6],[13.45,18.75,15.6],[62,44,72]],N:[[-16.5,0,-45],[16.5,26,41],[48,40,128]],O:[[-12,0,-12],[12,18,12],[40,32,40]]};async function Of(s){let t=uv[s.id];if(!t)return;let[e,i,n]=t,[r,o,a]=n,l=new Image;l.src=Pl(s.id+"-light.jpg");try{await l.decode()}catch{return}let c=document.createElement("canvas");c.width=l.width,c.height=l.height;let h=c.getContext("2d",{willReadFrequently:!0});h.drawImage(l,0,0);let d=h.getImageData(0,0,l.width,l.height).data,u=new Uint8Array(r*o*a*8);for(let p=0;p<2*a;p++){let v=p%8*r,m=(p>>3)*o;for(let g=0;g<o;g++){let _=((g+m)*l.width+v)*4;u.set(d.subarray(_,_+r*4),(p*o+g)*r*4)}}let f=new or(u,r,o,a*2);f.format=ki,f.type=Ai,f.minFilter=f.magFilter=ke,f.generateMipmaps=!1,f.needsUpdate=!0,s.u.uField.value=f,s.u.uMapMin.value.fromArray(e),s.u.uMapSize.value.fromArray(i).sub(s.u.uMapMin.value),s.u.uCell.value.set(1/r,1/o,1/a),s.u.uBaked.value=1}var lt=0,ht=1,G=2,pe=3,li=4,Et=5,j=6,Gt=7;var vr=9,gn=10,To=11,_r=12,Ao=13,qh=14,kf=15,Vl=16,Vf=17,Gl=18,Hl=19,Gf=20,Hf=21,Xh=22,Wf=23;var kl=s=>{let t=Uh(...s)||1;return s.map(e=>e/t)},Bf=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],zf=(s,t,e)=>{let[i,n,r]=Bf(t,s),[o,a,l]=Bf(e,s);return kl([n*l-r*a,r*o-i*l,i*a-n*o])},dv=[[1,0,0],[0,1,0],[0,0,1]],wo=[-1,1],Xn=class{constructor(t=179){this.v=[],this.n=[],this.style=[],this.idx=[],this.matrix=new Rt,this.rng=Ii(t),this.id=.5,this.shade=1,this.station=0}turn(t,e){let i=this.matrix;return this.matrix=i.clone().multiply(t),e(this),this.matrix=i,this}local(t,e,i,n,r){return this.turn(ff(t,e,i,n),r)}orient(t,e,i){return this.turn(Rl(bi(t),e),i)}zone(t,e){let i=this.shade;return this.shade*=t,e(this),this.shade=i,this}vert(t,e,i,n=1,r=this.station){let o=this.matrix.elements,[a,l,c]=t,[h,d,u]=e,f=this.v.length/3;return this.v.push(o[0]*a+o[4]*l+o[8]*c+o[12],o[1]*a+o[5]*l+o[9]*c+o[13],o[2]*a+o[6]*l+o[10]*c+o[14]),this.n.push(o[0]*h+o[4]*d+o[8]*u,o[1]*h+o[5]*d+o[9]*u,o[2]*h+o[6]*d+o[10]*u),this.style.push(i,this.id,this.shade*n,r),f}quad(t,e,i,n,r,o=null,a=null){o=o||zf(t,e,i);let l=this.vert(t,o,r,a?a[0]:1);return this.vert(e,o,r,a?a[1]:1),this.vert(i,o,r,a?a[2]:1),this.vert(n,o,r,a?a[3]:1),this.idx.push(l,l+1,l+2,l,l+2,l+3),this}tri(t,e,i,n,r=null){return r=r||zf(t,e,i),this.idx.push(this.vert(t,r,n),this.vert(e,r,n),this.vert(i,r,n)),this}box(t,e,i,n,r,o,a=lt,l=0,c=null){this.id=this.rng();let h=[t,e,i],d=[n*.5,r*.5,o*.5];l=Math.min(l,Math.min(...d)*.94);let u=d.map(f=>f-l);for(let f=0;f<3;f++){let p=(f+1)%3,v=(f+2)%3;for(let m of wo){let g=dv[f].map(M=>M*m),_=(M,y)=>{let T=h.slice();return T[f]+=m*d[f],T[p]+=m*M*u[p],T[v]+=y*u[v],T};if(f===1&&m>0&&c?.covered){let M=[[-1,-1],[1,-1],[1,1],[-1,1]],y=M.map(([A,x])=>_(A,x)),T=M.map(([A,x])=>_(A*c.covered/u[p],x*c.covered/u[v]));for(let A=0;A<4;A++){let x=(A+1)%4;this.quad(y[A],y[x],T[x],T[A],a,g)}}else f===1&&m<0&&c?.bedded||this.quad(_(-1,-1),_(1,-1),_(1,1),_(-1,1),a,g);if(l)for(let M of wo){let y=(E,I)=>{let D=h.slice();return D[f]+=m*(I?d[f]:u[f]),D[p]+=M*(I?u[p]:d[p]),D[v]+=E*u[v],D},T=[0,0,0];T[f]=m*.707107,T[p]=M*.707107;let A=y(-1,1),x=y(-1,0),b=y(1,0),P=y(1,1);m*M>0?this.quad(A,x,b,P,a,T):this.quad(P,b,x,A,a,T)}}}if(l)for(let f of wo)for(let p of wo)for(let v of wo){let m=[f,p,v],g=m.map((M,y)=>M*u[y]+h[y]),_=M=>{let y=g.slice();return y[M]+=l*m[M],y};this.tri(_(0),_(f*p*v>0?1:2),_(f*p*v>0?2:1),a,kl(m))}return this}lathe(t,e,i,n,r=G,o=40,a=0,l=se,c=0){this.id=this.rng();for(let h=1;h<n.length;h++){let d=n[h-1],u=n[h],f=d[0],p=d[1],v=d[2]??r,m=d[3]??1,g=u[0],_=u[1],M=u[3]??1;if(f===g&&p===_)continue;let y=Uh(g-f,_-p),T=(f-g)/y,A=(_-p)/y;for(let x=0;x<=o;x++){let b=a+(l-a)*x/o,P=_t(b),E=st(b),I=c*(_t(b*24)-1),D=c*24*st(b*24)/Math.max(.1,f),O=kl([A*(E+D*P),T,A*(P-D*E)]),R=this.vert([t+(f+I)*E,e+p,i+(f+I)*P],O,v,m,f+.27*p);this.vert([t+(g+I)*E,e+_,i+(g+I)*P],O,v,M,g+.27*_),x&&this.idx.push(R-2,R,R+1,R-2,R+1,R-1)}}return this}drum(t,e,i,n,r,o=lt,a=.006,l=40){let c=Math.min(r*.4,n*.4,a);return this.lathe(t,e,i,[[0,0],[n-c,0],[n,c],[n,r-c],[n-c,r],[0,r]],o,l)}line(t,e,i=G,n=8,r=!0){if(t.length<2)return this;this.id=this.rng();let o=U(),a=U(),l=U(),c=U(),h=U(),d=U(),u=U(),f=U(),p=t.map(bi),v=0,m=0;if(i===To)for(let g=1;g<p.length;g++)v+=p[g].distanceTo(p[g-1]);for(let g=0;g<p.length;g++){i===To&&g&&(m+=p[g].distanceTo(p[g-1])),d.copy(p[g]),a.copy(p[Math.max(0,g-1)]),l.copy(p[Math.min(g+1,p.length-1)]),c.subVectors(l,a).normalize(),(!g||Math.abs(o.dot(c))>.995)&&o.copy(Math.abs(c.y)<.87?kt:oe),h.crossVectors(c,o).normalize(),o.crossVectors(h,c).normalize();let _=typeof e=="function"?e(g,p.length):e,M=this.v.length/3;for(let y=0;y<n;y++){let T=se*y/n;f.copy(o).multiplyScalar(_t(T)).addScaledVector(h,st(T)),u.copy(d).addScaledVector(f,_);let A=this.vert(u.toArray(),f.toArray(),i,1,i===To?m/v:this.station);if(g){let x=M+(y+1)%n;this.idx.push(A-n,x-n,x,A-n,x,A)}}if(r&&(!g||g===p.length-1))for(let y=1;y<n-1;y++)this.idx.push(M,M+(g?y:y+1),M+(g?y+1:y))}return this}rod(t,e,i,n=G,r=10){return this.line([t,e],i,n,r)}ball(t,e,i,n,r=n,o=n,a=G,l=24,c=Math.round(l*.6)){this.id=this.rng();for(let h=0;h<=c;h++){let d=at*h/c,u=-_t(d),f=st(d);for(let p=0;p<l;p++){let v=se*p/l,m=st(v)*f,g=_t(v)*f,_=this.vert([t+n*m,e+r*u,i+o*g],kl([m/n,u/r,g/o]),a);if(h){let M=p===l-1?_+1-l:_+1;this.idx.push(_-l,M-l,M,_-l,M,_)}}}return this}arch(t,e,i,n,r,o,a=0,l=at,c=lt,h=24){this.id=this.rng();let d=(u,f,p)=>[t+_t(f)*u,e+st(f)*u,i+p*o*.5];for(let u=0;u<h;u++){let f=a+(l-a)*u/h,p=a+(l-a)*(u+1)/h,v=d(n,f,1),m=d(n,p,1),g=d(r,p,1),_=d(r,f,1),M=d(n,f,-1),y=d(r,f,-1),T=d(n,p,-1),A=d(r,p,-1);this.quad(v,_,g,m,c),this.quad(M,T,A,y,c),this.quad(M,v,m,T,c),this.quad(_,y,A,g,c),u===0&&this.quad(M,y,_,v,c),u===h-1&&this.quad(m,g,A,T,c)}return this}ring(t,e,i,n,r,o=G,a=64,l=6,c=0,h=se){return this.line(Array.from({length:a+1},(d,u)=>[t+n*st(c+(h-c)*u/a),e,i+n*_t(c+(h-c)*u/a)]),r,o,l,!1)}geometry(){let t=new Ti;return t.setIndex(this.idx),t.setAttribute("position",new Ke(this.v,3)),t.setAttribute("normal",new Ke(this.n,3)),t.setAttribute("aStyle",new Ke(this.style,4)),t.computeBoundingSphere(),t}mesh(t){return new Le(this.geometry(),t)}};function _e(s,t,e,{range:i=0,cast:n=!0,group:r=s.scene,material:o=s.mat,order:a=0}={}){let l=new Xn(t.split("").reduce((h,d)=>h*31+d.charCodeAt(0)|0,0));if(e(l),!l.idx.length)return;let c=l.mesh(o);return c.name=t,c.renderOrder=a,c.userData.range=i,c.userData.cast=n,c.userData.stonework=n||/^(Bookmatched door|Occluded order|Weighing spindle)/.test(t),r.add(c),i&&s.small.push(c),c}var Pt=[-1,1];function Vi(s,t,e){s.turn(t.m,()=>e(s,t.width,t.height))}function qf(s,t,e,i,n=.08){s.drum(t,e,i,n,.009,j,.002,24),s.drum(t,e+.008,i,n*.85,.005,G,.001,24);for(let r=0;r<4;r++)s.local(t,e,i,bt*r+.48,()=>{s.drum(n*.66,.013,0,n*.105,.0034,j,7e-4,12),s.local(n*.66,.0164,0,s.rng()*at,()=>s.box(0,0,0,n*.17,5e-4,.002,li))})}function Gi(s,t,e,i,n,r=60,o=.09,a=G,l=0,c=se){for(let h=0;h<r;h++)s.local(t,e,i,l+(c-l)*h/r,()=>{let d=n*o*(h%5?.45:1);s.box(0,0,n-d*.5,h%5?.0028:.005,.0017,d,a)})}function Yh(s,t,e,i,n=.91){s.lathe(t,e,i,[[.072,0],[.072,.025],[.053,.044],[.053,.077],[.039,.09],[.032,.18],[.023,n-.162],[.039,n-.14],[.039,n-.1],[.024,n-.08],[.028,n-.04],[.048,n-.026],[.04,n]],j,14),s.drum(t,e+.089,i,.043,.012,G,.002,16),s.drum(t,e+n-.14,i,.044,.014,G,.002,16)}function Yn(s,t,e,i=4,n=.91){let r=bi(t),o=bi(e);for(let a=0;a<=i;a++){let l=r.clone().lerp(o,a/i);Yh(s,l.x,l.y,l.z,n)}for(let[a,l,c]of[[n,.044,G],[n-.105,.013,j],[n*.27,.011,j]])s.rod(r.clone().addScaledVector(kt,a),o.clone().addScaledVector(kt,a),l,c,12)}function rn(s,t,e=Gt,i=!0){Vi(s,t,(n,r,o)=>{let a=r/2;for(let l of Pt)if(n.box(l*(a+.31),o/2,0,.62,o,.76,e,.032),n.box(l*(a+.089),o/2,0,.17,o,.854,e===Gt?ht:Et,.011),n.box(l*(a+.016),o/2,0,.032,o,.883,G,.004),n.box(l*(a+.225),o/2,.395,.019,o,.033,G,.003),i){for(let c=0;c<5;c++)n.box(l*(a+.309+c*.052),o/2,.382,.014,o-.42,.026,j);for(let c of[0,o-.21])n.box(l*(a+.398),c+.105,0,.49,.21,.878,e,.017);for(let c=0;c<3;c++)n.box(l*(a+.448),.21+.023*c,.424,.32,.01,.13,G,.003)}n.box(0,o+.285,0,r+1.27,.57,.82,e,.024),n.box(0,o+.637,0,r+1.47,.13,.94,e,.012),n.box(0,o+.02,0,r+.076,.04,.89,G,.005),n.box(0,o+.502,.412,r+1.25,.017,.012,G),n.box(0,.003,0,r,.008,.4,j,.002);for(let l of Pt)n.box(0,.008,l*.184,r,.005,.012,G);i&&n.orient([0,o+.29,.424],It(oe,bt),()=>{n.drum(0,0,0,.213,.026,j,.008,32),n.ring(0,.026,0,.185,.008,G,44);for(let l=0;l<4;l++)n.local(0,.027,0,l*at/4,()=>n.box(0,0,0,.207,.007,.207,l%2?G:ht,.003));n.ball(0,.04,0,.047,.022,.047,pe,16)})})}function He(s,t,e,i,n,r,o=lt,a=36,l=1){let c=n*1.3;s.box(t,e+.13*n,i,c*2,.26*n,c*2,ht,.026),s.box(t,e+.358*n,i,c*1.86,.196*n,c*1.86,o,.019);let h=[[1.22,.45],[1.22,.54],[1.15,.61],[1.11,.64],[1.055,.7],[1.028,.76],[1.028,.84],[1,.88]];s.lathe(t,e,i,h.map(([p,v])=>[p*n,v*n]),o,a),s.drum(t,e+n*.81,i,1.047*n,n*.034,G,.002,a);let d=e+.88*n,u=e+r-1.36*n,f=Math.max(1,Math.floor((u-d)/2.1));for(let p=0;p<f;p++){let v=p/f,m=(p+1)/f,g=(u-d)/f,_=l===0?0:.004,M=n*(1-v*.095),y=n*(1-m*.095);s.lathe(t,d+g*p,i,[[M-_,0],[M,_],[y,g-_],[y-_,g]],o,a),p&&s.lathe(t,d+g*p,i,[[M-_,-.003],[M-_,.003]],li,a)}s.lathe(t,u,i,[[.905,0],[.95,.038],[.95,.123],[.92,.145],[.92,.33],[1.01,.365],[1.095,.53],[1.29,.76],[1.31,.8],[1.31,.91]].map(([p,v])=>[p*n,v*n]),o,a),s.drum(t,u+.259*n,i,.93*n,.049*n,j,.003,a),s.box(t,e+r-.345*n,i,2.69*n,.24*n,2.69*n,o,.018),s.box(t,e+r-.105*n,i,2.86*n,.21*n,2.86*n,o,.018)}function xn(s,t,e,i,n,r=.9,o=.53,a=lt,l=19){s.arch(t,e,i,n+.036,n+o-.016,r-.056,0,at,li,32);for(let c=0;c<l;c++){let h=c===(l-1)/2;s.arch(t,e,i,n-(h?.04:0),n+o+(h?.12:0),r+(h?.12:0),at*c/l+.002,at*(c+1)/l-.002,h?Et:a,Math.max(2,Math.ceil(42/l)))}for(let c of Pt)s.arch(t,e,i+c*r*.48,n+o+.006,n+o+.111,.155,0,at,a,48)}function Ci(s,t,e,i,n,r,o,a,l=lt,c=.012,h=!0){let d=Math.max(1,Math.round((e-t)/o)),u=Math.max(1,Math.round((n-i)/a)),f=(e-t)/d,p=(n-i)/u;h&&s.box((t+e)*.5,r-.135,(i+n)*.5,e-t,.224,n-i,li);for(let v=0;v<d;v++)for(let m=0;m<u;m++)s.box(t+f*(v+.5),r-.068,i+p*(m+.5),f-.005,.136,p-.005,typeof l=="function"?l(v,m):l,c)}function Hi(s,t,e,i,n,r=G){for(let[o,a]of[[1,.012],[.968,.004],[.846,.008],[.32,.012]])s.ring(t,e,i,n*o,a,r,80,5);Gi(s,t,e,i,n*.95,96,.09,r);for(let o=0;o<16;o++)s.local(t,e+.003,i,o*at/8,()=>{let a=n*(o%2?.46:.814);s.tri([0,0,0],[-n*.052,0,n*.2],[0,0,a],j,[0,1,0]),s.tri([0,0,0],[0,0,a],[n*.052,0,n*.2],r,[0,1,0])})}var Eo=[[0,-.48],[.51,-.51],[.74,-.35],[.95,-.42],[1.16,-.28],[1.25,-.19],[1.52,-.23],[1.68,-.13],[1.87,-.16],[2.08,.04],[2.4,.1],[2.54,.31],[2.94,.34],[3.21,.21],[3.98,.37],[4.67,.65],[5.1,.53],[5.39,.58],[5.75,.27],[6.2,.2],[6.53,.37],[6.77,.09],[7.36,.25],[8.3,.68],[8.76,.62],[9.12,.39],[9.53,.49],[10,.22]];function Wl(s=Eo,t=188,e=.022,i=28,n=.815){let r=Ii(i),o=[];for(let c=1;c<s.length;c++){let[h,d]=s[c-1],[u,f]=s[c],p=Math.max(2,Math.round(t*Math.hypot(u-h,f-d)/(s.at(-1)[0]-s[0][0]+1)));for(let v=0;v<p;v++){let m=v/p,g=Yt(h,u,m),_=Yt(d,f,m)+(v?(r()-.5)*e:0);o.push(U(n*st(_),g,n*_t(_)))}}let[a,l]=s.at(-1);return o.push(U(n*st(l),a,n*_t(l))),o}function Xl(s,t,e,i,n=10,r=.815){let o=n/10;s.local(t,e,i,0,()=>{s.box(0,.035,0,2.2,.07,2.2,ht,.014),s.drum(0,.07,0,r+.15,.096,ht,.011,80),s.drum(0,.166,0,r+.096,.026,G,.0024,80),s.drum(0,.192,0,r+.062,.075,ht,.009,80);for(let l=0;l<6;l++){let c=.267+l*(n-.267)/6,h=.267+(l+1)*(n-.267)/6;s.lathe(0,c,0,[[r-.004,0],[r,.006],[r,h-c-.006],[r-.004,h-c-.001]],Gt,96),l&&s.lathe(0,c-.008,0,[[r-.004,0],[r-.004,.015]],j,96)}let a=[[Eo,.029,31],[[[1.52,-.23],[1.71,-.44],[1.745,-.59],[1.88,-.89],[1.85,-1.17],[2.02,-1.36],[2.2,-1.84],[2.32,-1.91],[2.38,-2.07],[2.46,-2.45],[2.7,-2.69],[2.82,-2.94],[2.73,-3.3],[2.79,-3.7],[3.04,-4]],.019,44],[[[1.74,-.59],[1.93,-.64],[2.016,-.81],[2.247,-.75],[2.308,-.79]],.008,5],[[[2.46,-2.45],[2.69,-2.4],[2.81,-2.53],[2.99,-2.42]],.009,19],[[[2.54,.31],[2.64,.58],[2.8,.64],[3.24,.98],[3.44,1.37],[3.51,1.4],[3.91,2.5],[4.25,2.73]],.013,26],[[[6.77,.09],[6.97,-.38],[7.3,-.49],[7.68,-1.02],[7.93,-1.16],[8.44,-2.22]],.019,24],[[[1.16,-.28],[1.18,-.12],[1.24,-.1],[1.26,.018],[1.31,.05]],.004,1]];for(let[l,c,h]of a){let d=Wl(l,l===Eo?437:159,l===Eo?.014:.009,h,r).map(T=>U(T.x,T.y*o,T.z)),u=Ii(h+31),f=[],p=[];for(let T=1;T<d.length;T++){let A=d[T-1],x=d[T],b=Math.max(1,Math.ceil(A.distanceTo(x)/.0069));for(let P=0;P<b;P++){let E=A.clone().lerp(x,P/b);P&&E.applyAxisAngle(kt,(u()-.5)*.0025),p.push(E)}}p.push(d.at(-1));let v=[-1.137,-1.028,-.943,-.852,-.692,-.468,-.182,.173,.386,.659,.848,.955,1.024,1.142],m=[.09,.156,.331,.586,.771,.884,.959,1,.936,.781,.538,.316,.169,.077],g=1;for(let T=0;T<p.length;T++){let A=p[T],x=U(A.x,0,A.z).normalize(),b=p[Math.min(p.length-1,T+3)].clone().sub(p[Math.max(0,T-3)]).normalize(),P=U().crossVectors(b,x).normalize(),E=T/(p.length-1),I=l===Eo?1:1-.864*E;g=Yt(g,.66+.6*u(),.169);let D=c*(.793+.077*_t(T*.207)+.071*_t(T*.084)+.07*u())*I*g,O=.0012+D*(.134+.021*u()),R=v.map((B,W)=>{let z=r+32e-5+m[W]*O*(.911+.132*u()),Q=A.clone().addScaledVector(P,(B+.052*(u()-.5))*D),X=U(Q.x,0,Q.z).normalize().multiplyScalar(z);return X.y=Q.y,X});f.push(R)}let _=(T,A)=>f[vt(T,0,f.length-1)][vt(A,0,v.length-1)],M=(T,A)=>{let x=_(T+1,A).clone().sub(_(T-1,A));return _(T,A+1).clone().sub(_(T,A-1)).cross(x).normalize().toArray()};s.id=u();let y=null;for(let T=0;T<p.length;T++){let A=f[T].map((x,b)=>[x.toArray(),M(T,b),{}]);if(y)for(let x=0;x<v.length-1;x++){let b=x===0||x===12?li:x===1||x===11?j:Vf,P=(R,B)=>R[B][2][b]??=s.vert(R[B][0],R[B][1],b,B<2||B>11?.71:1,v[B]),E=P(y,x),I=P(A,x),D=P(y,x+1),O=P(A,x+1);s.idx.push(E,D,I,I,D,O)}y=A}}for(let[l,c]of[[1,[[1.17,-.298],[1.209,-.42],[1.27,-.485],[1.241,-.59],[1.319,-.682],[1.311,-.707]]],[2,[[1.69,-.441],[1.63,-.461],[1.59,-.517],[1.55,-.509],[1.47,-.58]]],[3,[[2.69,-2.403],[2.718,-2.314],[2.666,-2.281],[2.703,-2.17]]],[4,[[1.365,-.217],[1.397,-.111],[1.438,-.073],[1.442,.036],[1.483,.052],[1.498,.097]]]]){let h=Wl(c,182,.009,82+l,r+3e-4).map(d=>U(d.x,d.y*o,d.z));s.line(h,(d,u)=>.00237-.00212*d/u,l===1||l===4?pe:j,5)}})}function Yl(s,t,e,i,n=1.94,r=.48,o=.21,a=!0){let l=Ii(294);s.local(t,e,i,0,()=>{let c=a?258:46,h=n*.5,d=r*.5,u=a?23:4,f=[],p=[],v=[[-1,0],[-.522,0],[-.463,.023],[-.438,.063],[-.389,.061],[-.348,.084],[-.308,.088],[-.228,.071],[-.167,.035],[-.114,.046],[-.059,.029],[.012,.017],[.063,0],[1,0]];function m(x){let b=Math.max(1,v.findIndex(O=>O[0]>=x)),[P,E]=v[b-1],[I,D]=v[b];return Yt(E,D,vt((x-P)/(I-P)))}let g=(x,b,P)=>{let E=Math.imul(x,374761393)+Math.imul(b,668265263)+Math.imul(P,982451653);return E=Math.imul(E^E>>>13,1274126177),((E^E>>>16)>>>0)/4294967296},_=(x,b,P)=>{let E=1e6,I=1e6,D=0,O=Math.floor(x),R=Math.floor(b);for(let W=O-1;W<=O+1;W++)for(let z=R-1;z<=R+1;z++){let Q=x-W-.075-.85*g(W,z,P),X=b-z-.075-.85*g(W,z,P+9),J=Q*Q+X*X;J<E?(I=E,E=J,D=Q*(g(W,z,P+3)-.5)+X*(g(W,z,P+17)-.5)):I=Math.min(I,J)}return Math.min(1,Math.sqrt(I)-Math.sqrt(E))*(.741+D)-.217},M=x=>a?x<29?Yt(-1,-.587,x/29):x<211?Yt(-.587,.081,(x-29)/182):Yt(.081,1,(x-211)/(c-211)):Yt(-1,1,x/c);for(let x=0;x<=c;x++){let b=M(x),P=b*h,E=-.0122*Math.cos(b*1.57)**4,I=f[x]=[];for(let D=0;D<=u;D++){let O=D/u,R=st(at*O),B=m(b+.017*O+.026*O*O),W=Ot(.001,.048,B),z=.0087+B;O+=R*W*(l()-.5)*.022;let Q=O*(.074+.629*B),X=b+.011*st(Q*61+b*15)+.0012*st(b*124+14*Q),J=.0143*_(X*19+28,Q*20+b*6,42)-.0077*_(b*48-7,Q*49,1),nt=.00453*_((.924*b+.369*Q)*93,(.924*Q-.369*b)*101,27),Ct=z+W*(J+nt+.00152*(l()-.5)),Ht=W*R*((l()-.5)*.0036+.0058*_(b*36-Q*10,Q*44,103)),K=[P+R*W*(l()-.5)*.00245,E-Ct*(1-O)**1.172+Ht,d-.917*Ct*O**1.291+Ht*.49];I.push(K)}}let y=(x,b)=>U(...f[vt(x,0,c)][vt(b,0,u)]),T=f.map((x,b)=>x.map((P,E)=>{let I=y(b+1,E).sub(y(b-1,E)),D=y(b,E+1).sub(y(b,E-1));return I.cross(D).normalize()})),A=(x,b,P,E,I,D,O)=>{let R=U(...b).sub(U(...x)).cross(U(...P).sub(U(...x))).normalize(),B=O===Et?.77:.31+.387*l(),W=(z,Q)=>{let X=R.clone().lerp(Q,B).normalize(),J=O===Vl?.866+.117*l():1;return s.vert(z,X.toArray(),O,J)};if(s.idx.push(W(x,E),W(b,I),W(P,D)),a&&O===Vl&&l()>.901){let z=.072+.783*l(),Q=(1-z)*l();p.push(x.map((X,J)=>X*z+b[J]*Q+P[J]*(1-z-Q)))}};for(let x=1;x<=c;x++){let b=f[x],P=f[x-1],E=P[u][0],I=b[u][0],D=T[x-1],O=T[x];for(let R=1;R<=u;R++){let B=P[R-1],W=b[R-1],z=b[R],Q=P[R],X=D[R-1],J=O[R-1],nt=O[R],Ct=D[R],Ht=R/u,K=m(M(x)+.017*Ht+.026*Ht*Ht)>.008?Vl:Et;l()>.5?(A(B,W,Q,X,J,Ct,K),A(W,z,Q,J,nt,Ct,K)):(A(B,W,z,X,J,nt,K),A(B,z,Q,X,nt,Ct,K))}s.quad(P[u],b[u],[I,0,-d],[E,0,-d],Et),s.quad([E,-o,d],[I,-o,d],b[0],P[0],lt)}for(let x of Pt)s.box(x*(h-.002),-o/2-.004,0,.004,o-.012,r-.018,lt);if(s.box(0,-o/2,-d+.002,n,o,.004,lt),s.box(0,-o+.01,0,n,.02,r,lt),a){s.box(.35,-.064,d+.001,.196,.004,.004,j);for(let E=0;E<=20;E++)s.box(.252+.0098*E,-.071-(E%5?.001:.006),d+.001,.0015,E%5?.013:.023,.003,G);for(let E of p){let I=98e-6+l()**3.03*.00121;s.ball(E[0],E[1]+23e-5,E[2]+23e-5,I*1.37,I*.87,I,l()>.127?Et:gn,5,3)}let x=Ii(8457),b=(E,I)=>{let D=vt(f.findIndex(z=>z[u][0]>=E),1,c),O=f[D-1][u],R=f[D][u],B=vt((E-O[0])/(R[0]-O[0])),W=Yt(O[2],R[2],B);return Yt(O[1],R[1],B)*vt((I+d)/(W+d))},P=(E,I,D,O,R,B,W)=>{let z=[],Q=E,X=I,J=0;for(let nt=0;nt<B;nt++)nt&&(J=.59*J+(x()-.5)*2.04,Q+=D/B+Math.abs(O)*(.29*J+(x()-.5)*.59)/B,X+=O/B*(.47+1.06*x())),z.push([Q,b(Q,X)+R*.17,X]),W&&(nt===5||nt===17)&&P(Q,X,D*(nt===5?-.767:.482),O*.229,R*.472,11,!1);s.line(z,(nt,Ct)=>R*Math.pow(1-.962*nt/Ct,1.41),gn,5)};for(let[E,I,D,O]of[[92,-.048,-.137,74e-5],[152,.036,-.112,56e-5],[132,.021,-.039,34e-5],[61,-.084,-.045,61e-5]]){let R=f[E][u];P(R[0],R[2],I,D,O,31,E===92||E===152)}}})}function Co(s,t=!1){let e=t?128:56,i=[[5e-4,-.49],[.0082,-.455],[.0136,-.383],[.0142,-.379],[.0154,-.371],[.0185,-.357],[.0266,-.334],[.045,-.298]];for(let r=1;r<14;r++){let o=r/13;i.push([Yt(.045,.136,o)-.00393*st(at*o),Yt(-.298,-.132,o)])}let n=[...i,[.154,-.094],[.168,-.063],[.171,-.056],[.175,-.036],[.178,-.018],[.18,.012],[.18,.071],[.17,.087],[.151,.098],[.14,.118],[.105,.151],[.087,.183],[.074,.198],[.074,.21],[.051,.219],[.045,.295],[.032,.302],[.024,.327],[0,.33]];s.lathe(0,0,0,n,Gl,e);for(let[r,o,a,l]of[[-.374,.016,.008,ht],[-.081,.164,.012,j],[-.025,.181,.011,j],[.004,.184,.005,pe],[.039,.182,.018,j],[.072,.18,.005,ht],[.162,.107,.013,pe],[.22,.056,.017,j],[.268,.052,.009,pe]])s.drum(0,r,0,o,a,l,.0012,e);for(let r=0;r<60;r++)s.local(0,.021,0,r*se/60,()=>{r&&(s.box(0,0,.18,r%5?.00226:.0057,r%5?.015:.028,.00241,r%5?j:ht,t?37e-5:0),t&&r%5===0&&(s.ball(0,.045,.18,.0028,.0028,.00146,ht,12),s.ball(0,.045,.1811,.00172,.00172,.0011,pe,10)))});if(t){for(let[o,a]of[[-.376,.0149],[-.089,.15686],[-.069,.16318],[-.059,.1703],[-.0442,.1736],[-.042,.1739],[-.04,.1744],[-.0362,.1751],[-.031,.176],[-.027,.1766],[-.0102,.1787],[-.008,.179],[-.0053,.1791],[.0021,.1795],[.059,.18],[.063,.1801],[.069,.18],[.081,.174],[.0905,.1648],[.145,.1116],[.183,.0873],[.1976,.0747]])s.ring(0,o,0,a,79e-5,o<-.07?j:o<-.01?Gl:pe,112,5);for(let o=0;o<84;o++){let a=se*(o+.5)/84,l=(f,p,v=.1825)=>[v*st(a+f),p,v*_t(a+f)],c=l(-.0296,.0478),h=l(0,.0545),d=l(.0296,.0478),u=l(0,.0411);s.quad(c,h,d,u,G),s.quad(l(-.021,.0478,.1828),l(0,.052,.1828),l(.021,.0478,.1828),l(0,.0436,.1828),j),o%7||s.ball(...l(0,.0478,.1831),.0017,.0023,.0014,ht,8)}for(let o=0;o<96;o++){let a=o*se/96,l=(c,h,d)=>[(.048+d)*st(a+c),h,(.048+d)*_t(a+c)];for(let c of Pt)s.line([l(-c*.037,.238,.00256),l(c*.037,.266,38e-5)],64e-5,Gl,4)}let r=(o,a,l=0)=>{let c=(a+.298)/.166,h=-.434+o,d=Yt(.045,.136,c)-.00393*st(at*c)+14e-5+l;return[d*st(h),a,d*_t(h)]};for(let o of[[[.018,-.218],[.011,-.209],[.037,-.202],[.031,-.19],[.07,-.186],[.056,-.176],[.119,-.172]],[[.037,-.202],[-.014,-.198],[-.068,-.195],[-.054,-.187],[-.122,-.182]]])s.line(o.map(a=>r(...a)),95e-5,j,5),s.line(o.map(a=>r(...a,75e-5)),42e-5,pe,6);for(let o=0;o<4;o++)s.ball(...r(-.088+o*.071,-.221),.0011,94e-5,96e-5,ht,9)}for(let[r,o]of[[.359,oe],[.41,Ve]])s.orient([0,r,0],It(o,bt),()=>s.ring(0,0,0,.036,.0087,j,t?48:24));s.orient([0,.042,.177],It(oe,bt),()=>{if(s.drum(0,0,0,.034,.007,j,.002,t?64:24),t){s.drum(0,.005,0,.03,.0028,Gt,.0011,56);for(let r of[.0219,.0241,.0291,.033])s.ring(0,.0073,0,r,78e-5,G,52,5);for(let r=0;r<24;r++){let o=r*se/24;s.ball(.02641*_t(o),.00779,.02641*st(o),97e-5,68e-5,97e-5,r%6?pe:_r,7)}}s.ball(0,.007,0,.021,.013,.021,Hl,t?48:20)})}function Jh(s,t=pn,e=0){let i=new _i;s.scene.add(i),i.position.copy(t),i.position.y=.78,_e(s,"Weighing spindle",o=>Co(o,s.id==="C"),{group:i,cast:!1});let n=_e(s,"Suspension",o=>o.rod([0,0,0],[0,1,0],.005,j,7),{cast:!1}),r=_e(s,"Reflected filament",o=>o.rod([0,0,0],[0,1,0],.0018,G,6),{cast:!1});s.bob={rig:i,p:t,twist:e,line:n,silk:r}}function Xf(s){let t=ve(s,516,533,578,591),e=ve(s,123,143,222,238)*.37*st(s*1.37);return{invert:t,swing:e}}function Zf(s,t,e=0){let{rig:i,p:n,twist:r,line:o,silk:a}=s.bob,{invert:l}=Xf(t),c=e>0?.37*st((t+e)*1.37)*Yt(ve(t,123,143,222,238),s.id==="C"?.18:1,Ot(0,3,e)):Xf(t).swing;i.rotation.set(.072*c,r+.44*c,at*l-c*.09,"YXZ"),i.position.set(n.x+c*_t(r),.78+c*c*.12,n.z-c*st(r));let h=U(0,.44,0).applyQuaternion(i.quaternion).add(i.position),d=s.id==="C"?Li+.24:4.5,f=U(n.x,Yt(d,ti,l),n.z).clone().sub(h);for(let p of[o,a])p.position.copy(h),p.quaternion.setFromUnitVectors(kt,f.clone().normalize()),p.scale.y=Math.max(1e-4,f.length());a.position.x+=.005}function Jf(s,t=.115){s.ball(0,0,0,t,t,t,G,44);for(let e of[-.27,-.2,.2,.27])s.ring(0,t*e,0,t*Math.sqrt(1-e*e),e===.27||e===-.27?.0016:.0035,Gt,56,7);for(let e=0;e<6;e++)s.local(0,0,0,e*se/6,()=>{s.orient([0,0,t-.002],It(oe,bt),()=>{s.drum(0,0,0,.018,.003,ht,.001,16),s.ring(0,.003,0,.016,.0016,pe,18,5),s.ball(0,.003,0,.009,.004,.009,e?_r:Et,12)})})}var Yf=[{id:"vernier",name:"The meridian dial",p:[-4.46,0,2.21],detail:[.126,1.114,.184],dir:[.29,.62,.73]},{id:"winch",name:"The tide winch",p:[3.99,0,4.34],detail:[-.135,1.138,.241],dir:[-.62,.33,.74]},{id:"fossil",name:"The quarry sample",p:[-7.52,0,-8.62],detail:[-.092,1.118,.141],dir:[.31,.76,.57]}];function fv(s){s.box(0,.06,0,1.17,.12,1.02,ht,.018),s.box(0,.154,0,1.01,.072,.88,lt,.006),s.box(0,.56,0,.828,.77,.71,Gt,.02);for(let t of Pt)s.box(t*.341,.557,.354,.009,.711,.006,G);s.box(0,.918,0,.924,.045,.794,j,.008),s.box(0,.987,0,1.1,.112,.96,lt,.012)}function ql(s,t,e,i,n,r=0){s.local(t,e,i,r,()=>{s.drum(0,-n*.072,0,n*1.078,n*.098,li,1e-4,32),s.drum(0,0,0,n,n*.161,G,n*.043,36),s.ring(0,n*.169,0,n*.945,n*.024,j,42);let o=.083,a=s.id;s.box(0,n*.162,0,1.867*n,.054*n,2*o*n,li);for(let l of Pt){let c=[[.084,.314],[.22,.313],[.48,.308],[.71,.297],[.86,.283],[.899,.276],[.922,.251],[.927,.162]],h=[];for(let[d,u]of c){let f=Math.asin(o/d),p=[];for(let v=0;v<=40;v++){let m=Yt(f,at-f,v/40),g=d*_t(m),_=l*d*st(m),M=[g*n,u*n,_*n],y=U(g*(d>.908?1.5:.093),d>.9225?.067:d>.908?.828:1,_*(d>.908?1.5:.093)).normalize();s.id=g*n;let T=s.vert(M,y.toArray(),Hf,1,_*n);v&&h.length&&s.idx.push(h[v-1].i,T-1,T,h[v-1].i,T,h[v].i),p.push({i:T,pt:M})}if(s.id=a,h.length)for(let v of[0,40]){let[m,g]=[h[v].pt,p[v].pt];s.quad(m,g,[g[0],n*.172,g[2]],[m[0],n*.172,m[2]],j)}else s.quad(p[0].pt,p.at(-1).pt,[p.at(-1).pt[0],n*.172,l*n*o],[p[0].pt[0],n*.172,l*n*o],j);h=p}}})}function Zh(s,t,e,i,n){let r=n>.003?64:32,o=n>.003?25:14,a=s.id;for(let l=0;l<=o;l++){let c=2.226*(1-l/o),h=st(c),d=_t(c);for(let u=0;u<r;u++){let f=se*u/r,p=st(f),v=_t(f),m=1+.013*st(3*f+.58)*h+.022*_t(2*f)*h,g=t+n*.849*m*h*p,_=i+n*.849*m*h*v,M=e+n*(.269+.715*d),y=U(h*p/.849,d/.715,h*v/.849).normalize();s.id=g*1e3;let T=s.vert([g,M,_],y.toArray(),kf,(M-.00212)*1e3,_*1e3);if(l){let A=u+1===r?T+1-r:T+1;s.idx.push(T-r,A-r,A,T-r,A,T)}}}s.id=a}function pv(s,t,e,i){s.local(t,e,i,.603,()=>{s.box(0,-.002,0,.077,.0044,.054,j,89e-5);let n=.00212;for(let r=0;r<4;r++){let o=(h,d,u)=>[d*st(h*bt),u,d*_t(h*bt)],a=(h,d)=>[.0378*Math.sign(st((h+.5)*bt)),d,.0264*Math.sign(_t((h+.5)*bt))],l=(h,d)=>o(h,h%2?.0378:.0264,d);s.tri(l(r,n),a(r,n),o(r,.0196,n),j),s.tri(o(r,.0196,n),a(r,n),o(r+1,.0196,n),j),s.tri(o(r+1,.0196,n),a(r,n),l(r+1,n),j);let c=(h,d,u,f,p)=>s.quad(o(r,h,u),o(r+1,h,u),o(r+1,d,f),o(r,d,f),p);c(.0196,.0187,n,n-45e-5,G),c(.0187,.01675,n-45e-5,36e-5,li),c(.01675,.0141,36e-5,n,G),c(.0141,.0123,n,n,j),c(.0123,.0115,n,.00101,li),c(.0115,.0108,.00101,n-4e-4,pe),s.tri([0,n-41e-5,0],o(r,.0108,n-41e-5),o(r+1,.0108,n-41e-5),Gt,[0,1,0]),s.quad(l(r,n),a(r,n),a(r,4e-5),l(r,4e-5),j),s.quad(a(r,n),l(r+1,n),l(r+1,4e-5),a(r,4e-5),j)}for(let r of Pt){ql(s,r*.0296,n,0,.00422,r*.987+.051);for(let o=-8;o<=8;o++)s.box(o*.00406,n+23e-6,r*.02257,31e-5,106e-6,o%4===0?.00313:.00129,li)}s.orient([0,n-23e-5,0],It(kt,.36),()=>s.box(0,0,0,.0042,47e-5,.0042,G)),Zh(s,.0091,.00146,.0082,.0078),Zh(s,.0151,.00204,.0151,.00184),Zh(s,.0187,.0021,.0148,86e-5)})}function mv(s,t){if(!t)s.drum(0,1.043,0,.435,.036,j,.005,80),s.drum(0,1.079,0,.424,.017,G,.002,80),s.drum(0,1.096,0,.364,.013,Gt,.003,80),s.ring(0,1.107,0,.357,.006,pe,96),Hi(s,0,1.111,0,.334),s.orient([0,1.11,0],It(Ve,.98),()=>s.ring(0,0,0,.276,.009,G,80)),s.orient([0,1.11,0],It(oe,.73),()=>s.ring(0,0,0,.294,.006,j,80)),s.lathe(0,1.11,0,[[.054,0],[.052,.015],[.033,.023],[.026,.033],[.02,.058],[.008,.193],[.001,.298]],pe,42),s.local(0,1.118,0,-.4,()=>{s.box(0,0,0,.015,.011,.653,G,.003),s.ball(0,.009,.283,.016,.013,.016,_r,20)});else{Gi(s,0,1.097,0,.419,360,.076,li);for(let e=0;e<48;e++)s.local(0,1.097,0,e*se/48,()=>{s.drum(0,0,.376,e%4?.002:.005,.001,j,2e-4,10),e%4===0&&qf(s,0,0,.377,.009)});pv(s,.126,1.113,.184);for(let e=0;e<5;e++)s.ring(0,1.11,0,.25+.0025*e,48e-5,G,160,4,.35,1.47)}}function gv(s,t){if(t){for(let a of Pt)ql(s,a*.199,1.105,.255,.013,-.42*a),ql(s,a*.152,1.112,.255,.011,a*.819);for(let a=0;a<33;a++)s.box(-.083+a*.0053,1.10557,.253,84e-5,2e-4,a%4===0?.029:.012,j);for(let a=0;a<31;a++)s.orient([-.38+a*84e-5,1.438,0],It(Ve,bt),()=>s.ring(0,0,0,.068,56e-5,j,32,4));s.ring(-.134,1.1198,.251,.0187,55e-5,j,64);for(let a=0;a<5;a++)s.ring(-.134,1.1214+a*.00275,.251,.0129,69e-5,G,48);let e=U(-.134,1.127,.245),i=U(-.169,1.438,.149),n=i.clone().sub(e).normalize(),r=U().crossVectors(n,oe).normalize(),o=U().crossVectors(r,n);for(let a=0;a<4;a++){let l=h=>se*9.3*h+a*at/2,c=(h,d,u)=>e.clone().lerp(i,h).addScaledVector(r,u*_t(d)).addScaledVector(o,u*st(d));s.line(Array.from({length:177},(h,d)=>c(d/176,l(d/176),.00576)),.00393,a%2?j:G,8);for(let h=0;h<5;h++){let d=[];for(let u=0;u<=155;u++){let f=u/155*.327,p=l(f),v=se*(f*35+h/5);d.push(c(f,p,.00576).addScaledVector(r,.00334*_t(v)).addScaledVector(o,.00334*st(v)))}s.line(d,.00104,a%2?G:j,5)}}s.local(-.134,1.116,.251,0,()=>Gi(s,0,.0043,0,.0184,48,.108,li))}else{for(let e of Pt)s.box(e*.308,1.242,0,.059,.4,.238,j,.017),s.orient([e*.308,1.453,0],It(Ve,bt),()=>s.drum(0,-.047,0,.141,.094,G,.008,44)),s.orient([e*.233,1.438,0],It(Ve,bt),()=>s.drum(0,-.013,0,.219,.026,j,.005,56));s.rod([-.418,1.438,0],[.473,1.438,0],.065,G,32),s.rod([-.226,1.438,0],[.226,1.438,0],.141,ht,48),s.line([[.438,1.438,0],[.438,1.34,.237],[.63,1.34,.237]],.023,G,16),s.rod([.477,1.34,.237],[.643,1.34,.237],.041,Gt,24),s.line(Array.from({length:799},(e,i)=>{let n=i/798;return[Yt(-.216,.216,n),1.438+.151*st(n*se*23),.151*_t(n*se*23)]}),.00879,G,7),s.box(0,1.07,.255,.481,.054,.134,j,.009),s.box(0,1.101,.255,.438,.009,.105,G,.003),s.rod([-.169,1.438,.149],[-.134,1.104,.251],.0031,j,8),s.drum(-.134,1.105,.251,.028,.008,j,.002,32),s.drum(-.134,1.113,.251,.021,.007,G,.001,32),s.drum(-.134,1.12,.251,.013,.014,j,9e-4,28);for(let e of Pt)s.drum(.152*e,1.106,.255,.017,.006,j,.001,26)}}function xv(s,t){let e=Ii(2873),i=se*3.165,n=.135,r=1.1046,o=Math.tanh(n*at),a=U(-.103,r,.018),l=(c,h)=>{let d=.01784*Math.exp(n*c),u=d*o,f=c-1.276,p=19.34*c+.371*c*c+.203*st(c*1.63)+.223*st(6*c)+2.15*_t(h)+.417*st(3*h),v=Math.pow(.5+.5*_t(p),3.91),m=Math.pow(.5+.5*_t(p*4.27+.416*st(14*h)),6.11),g=.013*st(67.4*c+3*h)+.009*_t(h*41+c*8.6),_=.968+.111*v+.026*m+g,M=d+u*_t(h)*_;return{p:a.clone().add(U(M*_t(f),u*.84*st(h)*_-99e-5,M*st(f))),r:d,b:u,t:f,ridge:v,lamella:m}};if(t){for(let u=0;u<3;u++)s.local(.33,1.1082,.227-u*.229,.17-u*.19,()=>{for(let f of Pt)ql(s,f*.052,0,0,.0063,u*1.69+f*.718)});for(let u=0;u<289;u++){let f=e()*i,p=(e()>.5?at:0)+.24*(e()-.5),{p:v}=l(f,p),m=65e-5+e()**3*.00361;s.ball(v.x+m*(e()-.5),r-19e-5,v.z+m*(e()-.5),m,m*.87,m*1.29,e()>.5?gn:lt,6,4)}let{b:c,t:h}=l(i,at*.5),d=.01784*Math.exp(n*i);s.local(a.x+d*_t(h),r,a.z+d*st(h),-h,()=>{for(let u=0;u<356;u++){let f=e()*at,p=(.521+.039*_t(f*6.4)+.043*st(f*11.7))*e()**.54,v=c*p,m=It(oe,1.18+.73*e()).multiply(It(Ve,(e()-.5)*.69)),g=53e-5+e()**2*.00387,_=.0055+e()**1.5*.0121,M=e()>.902?pe:e()>.619?Xh:e()>.742?Et:gn;s.orient([v*_t(f),v*st(f)*.808,-.0054],m,()=>{let y=M===Xh?4:6,T=(x,b,P=1)=>{let E=se*x/y;return[g*P*_t(E),b+g*(.457*_t(E)-.334*st(E)),g*P*.819*st(E+.22)]},A=T(2,_+g*.788,.14);for(let x=0;x<y;x++){s.id=.51+.362*st(u*.489+x*.933);let b=T(x,_),P=T(x+1,_);s.quad(T(x,-g),T(x+1,-g),P,b,M,null,[.59,.59,1,1]),s.tri(b,P,A,M)}})}});for(let u=0;u<16;u++){let f=-.349+.084*e(),p=.135+.169*e(),v=.0021+e()*.00474;s.ring(f,r+3e-4,p,v,.001,gn,16,4),s.drum(f,r,p,v*.51,5e-4,j,1e-4,13)}}else{s.box(0,1.074,0,.922,.06,.75,Et,.012);for(let p=0;p<3;p++)s.local(.33,1.1057,.227-p*.229,.17-p*.19,()=>{for(let v of Pt){let m=(g,_)=>[v*g,.0021,_];s.quad(m(0,.012),m(.065,.033),m(.065,-.033),m(0,-.012),j),s.box(v*.053,0,0,.023,.005,.061,j,.0016)}});s.line([[.35,1.1041,.368],[.324,1.1041,.152],[.352,1.1041,.047],[.292,1.1041,-.097],[.354,1.1041,-.37]],.0021,li);let c=1100,h=29;for(let p=0;p<=c;p++){let v=i*(1-(1-p/c)**1.168);for(let m=0;m<=h;m++){let g=at*m/h,{p:_,ridge:M,lamella:y,t:T}=l(v,g),A=l(v+.001,g).p.sub(l(v-.001,g).p),x=l(v,g+.003).p.sub(l(v,g-.003).p),b=U().crossVectors(A,x).normalize(),P=s.vert(_.toArray(),b.toArray(),qh,.62+.38*st(g)**.47,.164+M*.69+y*.148);if(p&&m){let E=P-h-1;s.idx.push(P,E,E-1,P,E-1,P-1)}}}let{b:d,t:u,r:f}=l(i,at*.5);s.local(a.x+f*_t(u),r-99e-5,a.z+f*st(u),-u,()=>{function m(g,_){let M=vt(_),y=l(i,g).p,T=(Math.hypot(y.x-a.x,y.z-a.z)-f)*_t(g)+(y.y-r+99e-5)*st(g)/.84,A=st(g*5.1+.63*st(13*g))+.43*_t(g*23.4+.4),x=M*Yt(d,T,Ot(.64,1,M))+.00193*M*(1-M)*A,b=-.00275+.00223*M+76e-5*st(8.6*M+A*.6)*M-.00146*Ot(.63,.81,M)+68e-5*st(g*2+M*10)+53e-5*st(g*7.1+5.8*M)*M+29e-5*_t(g*33.18)*M**2;return U(x*_t(g),.84*x*st(g),b*(1-Ot(.94,1,M)))}for(let g=0;g<=116;g++)for(let _=0;_<=24;_++){let M=at*g/116,y=_/24,T=m(M,y),A=m(M+28e-5,y).sub(m(M-28e-5,y)),x=m(M,y+.001).sub(m(M,y-.001)),b=A.cross(x).normalize();_||b.set(0,0,-1),s.id=M;let P=s.vert(T.toArray(),b.toArray(),Wf,.53+.47*Ot(.06,.93,y),y);if(g&&_){let E=P-24-1;s.idx.push(P,E,E-1,P,E-1,P-1)}}for(let g=0;g<116;g++){let _=m(at*g/116,1),M=m(at*(g+1)/116,1),y=T=>[T.x*.971,T.y*.971,-.006];s.quad(_.toArray(),M.toArray(),y(M),y(_),qh)}})}}function Kf(s){s.studies=Yf;for(let[t,e]of[mv,gv,xv].entries()){let{name:i,p:n}=Yf[t];for(let r of[!1,!0])_e(s,i+(r?" • tools":""),o=>o.local(...n,0,()=>{if(r||fv(o),e(o,r),r)for(let a=0;a<o.style.length;a+=4)o.style[a]+=32}),{range:r?13.4:0});s.solids.push({x:n[0],z:n[2],w:1.08,d:.92,h:1.041})}}function vv(s){for(let t of Pt){let e=(i,n)=>t===1?[i,n]:[-n,-i];Ci(s,...e(4,13.4),-15.7,15.7,0,1.564,1.56,lt,.009),Ci(s,-4,4,...e(5.7,15.7),0,1.6,1.43,ht,.009),Ci(s,...e(3.4,4),-5.7,5.7,0,.61,1.425,Et,.011),t>0?Ci(s,-3.4,3.4,5.1,5.7,0,1.36,.6,Et):(Ci(s,-3.4,-.97,-5.7,-5.1,0,1.22,.6,Et),Ci(s,.97,3.4,-5.7,-5.1,0,1.22,.6,Et),Yl(s,0,0,-5.4,1.934,.596,.32)),s.box(t*4.068,.001,0,.116,.004,11.44,ht),s.box(t*4.069,.004,0,.015,.003,11.49,G),s.box(t*3.565,.002,0,.018,.003,11.04,G),s.box(0,.002,t*5.49,7.14,.004,.018,G);for(let i=-7;i<=7;i++)s.box(t*7.132,.003,i*1.58,.023,.004,1.576,j);if(s.box(t*3.399,-.28,0,.075,.55,10.2,ht),t>0)s.box(0,-.28,5.111,6.8,.55,.075,ht);else{for(let i of Pt)s.box(i*2.184,-.28,-5.111,2.432,.55,.075,ht);s.box(0,-.433,-5.152,1.935,.244,.075,ht)}s.box(t*3.354,-.127,0,.018,.026,10.176,G),s.box(0,-.127,t*5.069,6.715,.026,.018,G);for(let i of Pt)s.local(t*3.73,.006,i*5.43,at*.25,()=>{s.box(0,0,0,.262,.007,.262,Gt,.002),s.box(0,.004,0,.218,.004,.218,G,.001),s.box(0,.006,0,.189,.004,.189,ht),s.box(0,.009,0,.078,.004,.078,G)})}s.box(0,-.596,0,6.98,.102,10.44,ht);for(let t=0;t<4;t++)s.box(0,-.198-t*.086,-4.974+t*.175,2.74,.108,.364,t===0?lt:gn,.012)}function $f(s,t,e,i){s.box(t,e+3.6,i,1.39,7.21,1.46,lt,.025),s.box(t,e+.29,i,1.79,.58,1.83,ht,.021),s.box(t,e+.622,i,1.647,.076,1.75,j,.01),s.box(t,e+7.167,i,1.68,.26,1.76,Et,.014)}function _v(s){for(let t of Pt)_e(s,"East / west gallery "+t,e=>{e.local(t*13.58,0,0,-t*bt,()=>{e.box(0,4.22,-.53,32.5,8.44,1.46,gn);for(let i=-5;i<=5;i++){let n=i*2.88;e.box(n,1.03,.286,2.87,2.06,.186,ht,.011),e.box(n,2.13,.312,2.872,.125,.21,j,.01);for(let r=0;r<4;r++)e.box(n,2.97+1.557*r,.268,2.871,1.55,.147,lt,.009)}for(let i=-2;i<=2;i++){let n=6*i;if(i!==0||t<0){e.box(n,3.66,.362,3.79,5.93,.09,ht,.02),e.box(n,3.67,.409,3.58,5.73,.04,Gt);for(let r=-3;r<=3;r++)e.box(n+.409*r,3.58,.441,.016,5.29,.026,j);e.arch(n,5.51,.401,1.79,1.92,.19,0,at,Et,30)}}for(let i=-3;i<=2;i++){e.box(3+i*6,8.65,-.17,.65,17.3,1.45,lt,.018);for(let n=1;n<6;n++)e.box(3+i*6+n,11.76,-.48,.086,6.7,.342,j)}e.box(0,8.41,.11,32.5,.21,.89,Et,.014),e.box(0,15.92,-.15,32.5,1.82,1.5,lt)});for(let i=-2;i<=2;i++){let n=6*i;He(e,t*8.68,0,n,.691,7.39,lt,28),e.box(t*8.68,12.88,n,1.04,10.98,1.25,lt,.018),e.box(t*8.68,11.41,n,1.51,.267,1.69,Et,.014),i<2&&e.local(t*8.68,7.39,n+3,bt,()=>xn(e,0,0,0,2.425,1.116,.488,lt,13)),s.solids.push({x:t*8.68,z:n,r:.716,h:18})}e.box(t*8.68,10.786,0,1.317,.81,31.4,lt,.012),e.box(t*8.68,11.222,0,1.498,.06,31.4,j),e.box(t*8.68,11.348,0,1.689,.19,31.4,lt,.013);for(let i=-5;i<=5;i++)e.box(t*11,13.78,i*2.98,4.86,.7,1.89,lt,.018)}),_e(s,"End wall "+t,e=>e.local(0,0,t*15.85,t>0?at:0,()=>{e.box(0,6.25,-.3,28.33,12.5,.882,lt);for(let i=-4;i<=4;i++){e.box(2.995*i,1.14,.202,2.987,2.28,.178,ht,.01);for(let n=0;n<5;n++)e.box(2.995*i,3.291+1.972*n,.17,2.988,1.965,.076,n===0&&i%2===0?Et:lt,.009)}for(let i of Pt){$f(e,i*6.41,0,.755),$f(e,i*11.3,0,.755),e.box(i*7,12.12,.275,14,.37,.69,ht,.02),e.box(i*8.1,15.1,-.29,9,6.3,.97,lt);for(let n=0;n<5;n++)e.box(i*(.44+n*.74),15.78,-.47,.082,6.98,.291,j)}e.box(0,18.55,-.38,27,1.6,1.18,Et);for(let i of[-5.16,5.16])e.box(i,5.25,.245,1.58,10.5,.2,Gt,.017),e.box(i,5.68,.359,.036,9.68,.041,G),e.orient([i,9.13,.43],It(oe,bt),()=>Hi(e,0,0,0,.65))}))}function yv(s){_e(s,"The lifted vault",t=>{for(let e=-5;e<=4;e++){let i=e*3+1.5;for(let n=0;n<20;n++){let r=at*n/20,o=at*(n+1)/20,a=e===-2||e===-1||e===-3;if(a&&n>=7&&n<=12)continue;let l=(c,h,d)=>[8.67*_t(c),11.46+6.77*st(c)+d,i+h];if(t.quad(l(r,-1.5,.23),l(r,1.5,.23),l(o,1.5,.23),l(o,-1.5,.23),lt),n%2===0&&t.line([l(r,-1.5,.12),l(r,1.5,.12)],.146,Et,8),a&&(n===6||n===13)){let c=n===6?o:r;t.quad(l(c,-1.5,-.1),l(c,1.5,-.1),l(c,1.5,.49),l(c,-1.5,.49),Et)}}}for(let e=-2;e<=2;e++){let i=e*6;for(let n of Pt){let r=(a,l,c)=>[n*(8.66-c)*_t(a),11.43+(6.77-c)*st(a),i+l],o=e===-1||e===0?10:16;for(let a=0;a<o;a++){let l=a*bt/16,c=(a+1)*bt/16;for(let h of Pt)t.quad(r(l,h*.32,.5),r(c,h*.32,.5),r(c,h*.32,-.24),r(l,h*.32,-.24),Et,[0,0,h]);t.quad(r(l,-.32,.5),r(c,-.32,.5),r(c,.32,.5),r(l,.32,.5),lt,[-n*_t(l),-st(l),0])}}}})}function bv(s,t){_e(s,"The umbilicus",e=>{Vi(e,t,(i,n,r)=>{for(let o of Pt)i.box(o*(n*.5+.211),r*.5,0,.422,r+.82,.57,Gt,.019),i.box(0,r*.5+o*(r*.5+.203),0,n,.406,.57,Gt,.019),i.box(o*(n*.5+.023),r*.5,.279,.046,r,.085,G,.005),i.box(0,r*.5+o*(r*.5+.023),.279,n,.046,.085,G,.005)});for(let i of Pt)for(let n of Pt)e.rod([be.x+i*2.62,Li,be.z+2.62*n],[i*8.65,11.57,n>0?0:-6],.093,j),e.rod([be.x+i*2.64,Li+.24,be.z+2.62*n],[i*5.04,17,n>0?0:-6],.051,G);e.drum(pn.x,Li-.08,pn.z,.109,.251,G,.006,28),e.rod([pn.x,Li,pn.z],[be.x-2.59,Li,pn.z],.047,G)})}function Mv(s){_e(s,"South loggia",t=>{Ci(t,-7.98,6.9,7.27,12.65,5.65,1.25,1.34,lt),t.box(-.53,5.34,9.96,14.9,.342,5.38,lt,.016),t.box(-.53,5.08,9.96,15.14,.174,5.61,ht,.009);for(let e=0;e<2;e++){let i=7.71+e*4.38;for(let n of[-6.74,-2.7,2.7,6.16])He(t,n,0,i,.44,2.78,ht,28),s.solids.push({x:n,z:i,r:.47,h:5.65});xn(t,0,2.78,i,2.045,.77,.438,Et,13);for(let[n,r]of[[-4.72,2.02],[4.43,1.73]]){let o=r-.465;xn(t,n,2.78,i,o,.694,.384,Et,15);for(let l of Pt)t.arch(n,2.78,i+l*.342,o-.012,o+.017,.067,0,at,j,42),t.arch(n,2.78,i+l*.341,o+.374,o+.413,.091,0,at,G,42);let a=2.78+o+.481;a<5.06&&t.box(n,(a+5.06)*.5,i,r*2,5.06-a,.69,lt,.012);for(let l of Pt){let c=n+l*r;t.box(c,2.841,i,1.13,.124,1.05,Et,.009),t.box(c,2.922,i,1.06,.047,.917,j,.004)}}}for(let e of Pt)Yn(t,[e*1.89,5.65,7.47],[e*6.08,5.65,7.47],4),Yn(t,[e*6.24,5.65,10.14],[e*6.24,5.65,12.31],3);t.box(0,5.656,7.38,3.78,.009,.054,j);for(let e=0;e<34;e++){let i=7.27-(e+.5)*.349,n=5.65*(1-e/34);t.box(-6.576,n-.154,i,2.205,.308,.351,Et,.012),t.box(-6.576,n-.029,i-.182,2.15,.012,.015,G,.003)}for(let e of Pt){let i=-6.576+e*1.045;Yn(t,[i,5.65,7.16],[i,.167,-4.481],11),t.rod([i,5.228,7.27],[i,-.26,-4.62],.137,ht,8)}})}function Sv(s,t){_e(s,"Cabinet carcass",e=>Vi(e,t,(i,n,r)=>{for(let o of Pt){i.box(o*(n/2+.092),r/2,-.239,.184,r,.641,Et,.014),i.box(o*(n/2+.02),r/2,.032,.04,r,.154,G,.004),i.box(o*(n/2-.029),r/2,-.014,.062,r,.091,j,.006);for(let a of[.228,1.278,2.338])i.drum(o*.91,a,0,.057,.123,j,.004,28),i.drum(o*.91,a+.016,0,.058,.017,G,.002,24),i.drum(o*.91,a+.092,0,.058,.017,G,.002,24),i.rod([o*.911,a+.061,0],[o*1.046,a+.061,.107],.028,j,14);i.orient([o*(n/2+.1843),1.34,-.231],It(kt,o*bt),()=>{i.box(0,0,0,.123,2.381,.009,j,.003),i.box(0,0,.004,.096,2.337,.004,Gt),i.box(0,0,.006,.008,2.323,.002,G);for(let a=-14;a<=14;a++){let l=a%7===0?.089:a%2?.027:.049;i.box(0,a*.079,.007,l,a%7===0?.006:.0026,.002,G,5e-4)}for(let a of Pt)i.orient([0,a*1.142,.006],It(oe,bt),()=>{i.drum(0,0,0,.032,.006,G,.0016,24),i.drum(0,.006,0,.022,.002,ht,.001,24),i.ball(0,.008,0,.014,.005,.014,pe,12)})});for(let a=0;a<3;a++){i.box(o*(n/2+.178),.306+.985*a,-.245,.021,.026,.64,j,.003),i.drum(o*(n/2+.076),.262+.985*a,.108,.041,.16,G,.005,24);for(let l=0;l<5;l++)i.drum(o*(n/2+.076),.276+.985*a+.029*l,.108,.043,.004,l%2?ht:j,6e-4,24)}}i.box(0,r+.086,-.243,n+.43,.172,.715,Et,.016),i.box(0,r+.189,-.243,n+.47,.032,.729,j,.004),i.box(0,r/2,-.547,n+.002,r,.055,Gt,.009),i.box(0,.013,-.222,n,.026,.632,G,.004);for(let o=-4;o<=4;o++){let a=o*.201;i.box(a,1.35,-.575,.011,2.47,.006,j);for(let l of[.213,1.046,1.874,2.479])i.orient([a,l,-.579],It(oe,-bt),()=>{i.drum(0,0,0,.017,.005,G,.0011,16),i.local(0,.005,0,o*.717+l,()=>i.box(0,0,0,.022,7e-4,.002,li))})}i.orient([-.298,1.613,-.58],It(oe,-bt),()=>{i.drum(0,0,0,.136,.013,ht,.0021,64),i.drum(0,.013,0,.126,.006,j,.002,56);for(let o of[.093,.118])i.ring(0,.019,0,o,.0024,G,60);Gi(i,0,.019,0,.114,48,.114,li);for(let o=0;o<4;o++)i.local(0,.018,0,o*bt+.437,()=>{i.box(.033,.001,.033,.007,.006,.125,Gt,.0014),i.box(.032,.005,.032,.00161,.004,.119,pe,4e-4),i.drum(.033,.005,.089,.009,.006,G,.001,14),i.drum(.033,.011,.089,.004,.002,ht,5e-4,12)});i.drum(0,.02,0,.031,.02,G,.004,24),i.ball(0,.04,0,.019,.008,.019,_r,22)})})),s.leaves=Pt.map(e=>{let i=new _i;i.position.copy(t.base),i.quaternion.copy(t.q),s.scene.add(i);let n=new _i;i.add(n),n.position.set(e*.91,0,0);let r=_e(s,"Bookmatched door "+e,d=>{let f=-e*.91*.5;d.box(f,1.343,0,.91-.003,2.624,.092,Gt,.009);for(let p of Pt)d.box(f+p*(.91*.5-.063),1.34,.049,.011,2.521,.008,G),d.box(f,1.34+p*1.26,.049,.91-.117,.011,.008,G),d.box(f+p*(.91*.5-.094),1.34,-.049,.013,2.44,.009,G);for(let p=0;p<3;p++)d.arch(-e*(.91-.003),1.32,.049,.44+p*.064,.452+p*.064,.009,e>0?-bt:bt,e>0?bt:bt+at,G,48);d.rod([-e*.771,1.067,.121],[-e*.771,1.573,.121],.019,G,14);for(let p of[1.106,1.537])d.rod([-e*.771,p,.061],[-e*.771,p,.121],.022,j,12)},{group:n,cast:!1}),o=(d,u)=>{let f=u.room.mat;if(d.half=u,!f.isShaderMaterial)return;let p=u.n,v=new de(p.x,p.y,p.z,u.plane.constant);d.material=new Te({uniforms:{...u.room.u,uWing:{value:v}},vertexShader:f.vertexShader,defines:{WING:1},fragmentShader:f.fragmentShader,side:Oe}),d.material.uniforms.uToCase={value:u===t?t.inv:t.inv.clone().multiply(a.map)}},a=t.out,l=new _i,c=new _i;l.position.copy(a.base),l.quaternion.copy(a.q).multiply(It(kt,at)),a.room.scene.add(l),c.position.copy(n.position),l.add(c);let h=r.clone();return c.add(h),o(r,t),o(h,a),n.other=c,n}),s.solids.push({x:12.49,z:2.1,w:.61,d:2.28,h:2.83,gate:t})}var jf=s=>Ot(0,1,s)*1.597;function Kh(s,t,e,i,n){let r=t?.room==="C"?s.cabinet:t?.room==="N"?s.keyhole:null;if(!r||r.center.distanceToSquared(t.p)>5.8)return!1;let o=t.p.clone().applyMatrix4(r.inv);if(r===s.keyhole&&(o.x=-o.x,o.z=-o.z),o.y>2.68+e||o.y<-e||o.z>.19+e)return!1;let a=c=>{let h=jf(c),d=_t(h),u=st(h),f=10;for(let p of Pt){let v=.91-p*o.x,m=v*d-o.z*u,g=v*u+o.z*d;f=Math.min(f,Math.hypot(m-vt(m,0,.91),Math.max(0,Math.abs(g)-.047))),o.y>1-e&&o.y<1.64+e&&(f=Math.min(f,Math.hypot(m-.771,g-.117)-.022))}return f},l=a(n);return l<e&&l<a(i)-1e-7}function Qf(s,t){let e=jf(t);s.leaves.forEach((i,n)=>i.other.rotation.y=i.rotation.y=-Pt[n]*e)}function wv(s){s.rows=[];for(let t=0;t<11;t++){let e=-2.53+.304*t,i=_e(s,"Occluded order "+t,n=>{for(let r=0;r<2;r++){let o=4.01+r*1.987,a=e+(r?.025:0),l=fe.x-o*st(a),c=fe.z-o*_t(a);l>12.7||c<-14.5||l<2.38&&c>-8.21||(He(n,l,0,c,r?.339:.255,r?5.1:3.62,r?ht:Et,20),n.local(l,r?5.29:3.8,c,a,()=>n.box(0,0,0,o*.306,.368,r?.93:.72,lt,.022)))}},{cast:!1});i&&(i.visible=!1,s.rows.push({theta:e,part:i}))}}function Fs(s){let t=s.x-fe.x,e=s.z-fe.z;return df(t,e)}function t0(s,t){_e(s,"Water garden",vv),_v(s),yv(s),bv(s,t.oculus),Mv(s),_e(s,"Lintels",e=>{for(let i of["threshold","balcony","register","return","home"]){let n=t[i];rn(e,n,i==="home"?lt:Gt),Vi(e,n,(r,o,a)=>{r.box(0,a/2,-.405,o+.05,a,.035,Gt,.005);for(let l of Pt){let c=U(l*(o/2+.31),0,0).applyMatrix4(n.m);s.solids.push({x:c.x,z:c.z,w:.636,d:.796,lo:c.y,h:c.y+a})}})}xn(e,0,6.75,-7.6,2.77,.974,.58,lt,19);for(let i of Pt)He(e,i*3.318,0,-7.6,.435,6.75,lt),s.solids.push({x:i*3.318,z:-7.6,r:.49,h:7.5})}),_e(s,"The gold repair",e=>{Xl(e,fe.x,0,fe.z),e.drum(fe.x,9.94,fe.z,.91,.14,G,.006,64),e.drum(fe.x,10.08,fe.z,1.13,.33,Gt,.03,68),e.box(fe.x,10.555,fe.z,2.39,.29,2.39,lt,.018),e.box(fe.x,10.841,fe.z,8.84,.305,1.41,lt,.013),He(e,-fe.x,0,fe.z,.793,10.42,lt,54),e.box(-fe.x,10.66,fe.z,8.84,.5,1.41,lt,.013)}),s.solids.push({x:fe.x,z:fe.z,r:.831,h:11},{x:-fe.x,z:fe.z,r:.816,h:11}),wv(s),Sv(s,t.cabinet),Jh(s),Kf(s)}function e0(s,t){_e(s,"Measurement "+t,i=>{Ci(i,-3.05,3.05,-3.2,3.2,0,1,1.08,ht,.007);for(let r of s.gates)rn(i,r,Et,!1),Vi(i,r,()=>{for(let o of Pt)i.box(o*2.26,2.5,0,1.53,5,.42,ht);i.box(0,4.51,0,3.14,1.3,.507,lt)});for(let r of Pt){i.box(r*3.05,2.75,0,.29,5.5,6.5,lt);for(let o=0;o<5;o++)He(i,r*2.47,0,-2.38+o*1.19,.159,4.63,Gt,18);i.box(r*1.92,4.72,0,2.43,.29,6.41,Et),i.box(0,4.64,r*2.51,6,.29,.96,lt)}let n=t===2?.698:-.689;i.drum(n,0,0,.561,.08,Et,.011,48),i.drum(n,.08,0,.47,.024,j,.003,48),Hi(i,n,.113,0,.395)}),Jh(s,U(t===2?.698:-.689,0,0),t*bt)}var yr=Ei/12;function Zl(s,t=0){let e=0;for(let i=0;i<4;i++){let n=s.clone().applyMatrix4(Ul(i).invert());if(n.x<-4.82||n.x>-2.38||Math.abs(n.z)>4.82)continue;let r=i*Ei+vt(Math.ceil((2.4-n.z)/.4),0,12)*yr;r>t+.51||r>e&&(e=r)}return e}function Tv(s,t,e,i){let n=l=>-.0127*Math.exp(-((l/.46)**2))-.003*Math.cos(17*l+i*4)*Math.exp(-l*l*2.45),o=t+.204,a=t-.201;for(let l=0;l<18;l++){let c=-4.8+2.4*l/18,h=c+2.4/18,d=n(c+3.6)+e,u=n(h+3.6)+e;s.quad([c,d,o-.017],[h,u,o-.017],[h,e,a],[c,e,a],Et),s.quad([c,d-.019,o],[h,u-.019,o],[h,u,o-.017],[c,d,o-.017],Et),s.quad([c,e-.112,o],[h,e-.112,o],[h,u-.019,o],[c,d-.019,o],lt)}s.box(-3.6,e-.145,t,2.398,.098,.403,ht,.006);for(let l of Pt)s.box(-3.6+1.192*l,e-.064,t,.016,.114,.405,lt),s.box(-3.6+.99*l,e+.001,t,.018,.004,.396,G);s.box(-3.6,e-.127,t+.202,2.286,.011,.005,G)}function $h(s,t=!0){for(let e=0;e<4;e++)s.turn(Ul(e),()=>{e!==0&&(s.box(-3.6,-.119,3.6,2.401,.234,2.403,Et,.015),s.box(-3.6,-.276,3.6,2.416,.092,2.416,ht,.009),s.box(-3.6,-.348,3.6,2.342,.058,2.342,G,.004));for(let i=0;i<12;i++){let n=2.2-.4*i,r=(i+1)*yr;i===0&&e===0?Yl(s,-3.6,r,n,2.39,.406,.221,t):t?Tv(s,n,r,i+e*33):s.box(-3.6,r-.105,n,2.393,.21,.401,Et,.014)}for(let i of Pt){let n=-3.6+i*1.111;Yn(s,[n,.151,2.327],[n,2.039,-2.225],5,.839),s.rod([n,-.116,2.369],[n,1.777,-2.229],.109,ht,9),s.rod([n,-.187,2.376],[n,1.708,-2.219],.072,G,8)}s.rod([-4.72,2.877,-2.221],[-4.72,2.877,-4.719],.043,G),s.rod([-4.72,2.877,-4.719],[-2.272,2.877,-4.719],.043,G),Yh(s,-4.72,2.038,-4.719,.839);for(let i=0;i<4;i++)s.box(-4.71,2.012,-2.62-.596*i,.225,.106,.064,j,.009)});for(let e=1;e<12;e++){let i=-2.4+e*.4,n=ds-e*yr,r=-13.066;for(let o of[-.05,.05])s.rod([i,n-.018,r+o],[i+.4,n-.018,r+o],.0094,G,8),s.rod([i+.398,n-.018,r+o],[i+.398,n-yr-.018,r+o],.0094,G,8);s.rod([i+.18,n-.031,r+.07],[i+.18,n-.031,r-.264],.014,j,8),s.rod([i+.18,n-.031,r+.023],[i+.18,n-.147,r-.24],.009,j,7)}for(let e of Pt)s.line([[2.382,6.1,-13.066+.05*e],[2.571,6.1,-13.1+.05*e],[3.042,6.1,-13.408+.05*e]],.012,G,8);for(let e of Pt)s.rod([-3.227+e*.163,Ei,-21.112],[-3.227+e*.163,Ei+.395,-21.112],.03,j,14),s.ball(-3.227+e*.163,Ei+.449,-21.112,.058,.058,.058,G,16),s.drum(-3.227+e*.163,Ei,-21.112,.072,.027,G,.004,20);s.box(-3.227,Ei+.013,-20.858,.493,.026,.646,j,.007),s.box(-3.227,Ei+.021,-20.871,.36,.019,.57,ht,.006),s.box(-3.6,ds-.133,ei+3.6,2.4,.266,2.4,Et,.015),s.box(-3.6,ds-.325,ei+3.6,2.449,.12,2.477,ht,.017)}var Wi=s=>bt*Ot(4.75,10.6,s);function Ge(s,t=1.57,e=0){let i=Wi(s);return U(s,2.2+(t-2.2)*_t(i)-e*st(i),ei+(t-2.2)*st(i)+e*_t(i))}function br(s,t){return s==="N"&&t.x>4.7&&t.x<11.65&&Math.abs(t.z-ei)<2.87&&t.y<5.05?U(0,_t(Wi(t.x)),st(Wi(t.x))):kt.clone()}function Av(s,t){_e(s,"The return bearing",e=>{for(let i=0;i<38;i++){let n=4.712+i*6.288/38,r=4.712+(i+1)*(11-4.712)/38;for(let[o,a,l]of[[-2.2,-1.85,Gt],[-1.85,-1.793,G],[-1.793,0,lt],[0,1.793,Et],[1.793,1.85,G],[1.85,2.2,Gt]]){let c=Ge(n,.016,o).toArray(),h=Ge(n,.016,a).toArray(),d=Ge(r,.016,a).toArray(),u=Ge(r,.016,o).toArray();e.tri(c,h,u,l),e.tri(h,d,u,l)}i%3===0&&e.rod(Ge(n,.016,-1.85),Ge(n,.016,1.85),.007,j,6)}for(let i of Pt){for(let n=0;n<9;n++){let r=4.8+n*.72;e.rod(Ge(r,0,i*2.11),Ge(r,.789,i*2.11),.018,j,9)}for(let n of[.1,.795])e.line(Array.from({length:52},(r,o)=>Ge(4.71+o*6.31/51,n,i*2.11)),n>.12?.034:.046,G,11)}for(let i of[5.08,7.73,10.49])e.orient(Ge(i,0),It(oe,Wi(i)),()=>{e.local(0,0,0,-bt,()=>{for(let n of Pt)He(e,n*2.2,0,0,.142,3.965,ht,24);e.box(0,4,0,4.67,.178,.31,Gt,.018),e.box(0,3.897,0,4.425,.024,.332,G,.005),e.rod([1.6,3.949,0],[1.6,1.57,0],.006,j),e.local(1.6,1.239,0,0,()=>Co(e)),e.drum(-1.58,.012,0,.323,.122,Gt,.02,40),e.ring(-1.58,.135,0,.287,.019,G,48),e.drum(-1.58,.126,0,.266,.012,Ao,.001,32),e.drum(-1.58,3.796,0,.062,.161,G,.006,18)})});rn(e,t.hinge,Gt),Vi(e,t.hinge,()=>e.box(0,2.2,-.42,4.48,4.482,.04,ht))}),s.plummets=[5.08,7.73,10.49].map((e,i)=>{let n=_e(s,"Local falling water "+i,r=>r.ball(0,0,0,.04,.058,.04,Ao,18),{cast:!1});return n.quaternion.copy(It(oe,Wi(e))),{x:e,m:n}})}function i0(s,t){s.plummets.forEach(({x:e,m:i},n)=>{let r=nn(t*.6+n/3,1);i.position.copy(Ge(e,3.77-r*r*3.596,-1.58)),i.scale.setScalar(.46+.52*Ot(0,.21,r))})}function n0(s,t){_e(s,"Processional floor",e=>{for(let i of Pt){let n=(r,o)=>i===1?[r,o]:[-o,-r];Ci(e,...n(0,5.16),-45,40,0,1.72,2.13,lt,.01),Ci(e,...n(5.16,6.81),-45,40,0,1.65,1.882,ht,.009),Ci(e,...n(6.81,16.3),-45,40,0,2.39,2.45,lt,.009);for(let r of[5.12,5.35,6.62,6.83])e.box(i*r,.002,-2.5,.024,.005,85,G);e.box(i*.146,.002,-2.5,.023,.005,85,j)}for(let i=-40;i<37;i+=8)e.box(0,.004,i,.484,.009,.035,j);Hi(e,0,.013,15.6,3.57),e.drum(0,.005,ei,2.289,.097,Gt,.021,88),Hi(e,0,.113,ei,2.198)});for(let e of Pt)_e(s,"Rhythm "+e,i=>{for(let n=0;n<11;n++){let r=-38+n*8,o=e*8.84;He(i,o,0,r,1.03,12.04,n%3===1?ht:lt,32),s.solids.push({x:o,z:r,r:1.035,h:13}),i.box(o,15.11,r,1.758,6.16,1.81,Et,.039),i.box(o,18.43,r,2.171,.452,2.34,lt,.019),n<10&&i.local(o,12.04,r+4,bt,()=>xn(i,0,0,0,3.12,1.713,.781,lt,11)),n<10&&(i.arch(0,18.61,r,8.19,8.853,.847,e===1?0:bt,e===1?bt:at,Et,18),i.arch(0,18.61,r,8.913,9.44,7.26,e===1?0:bt*1.14,e===1?bt*.86:at,lt,18));for(let a=0;a<3;a++)i.box(e*16.1,3.54+a*6.997,r,1.27,6.999,2.416,lt,.034);if(i.box(e*16.013,2.294,r,1.36,4.59,8.005,ht,.012),i.box(e*16,4.78,r,1.42,.395,8.03,G,.016),n<10)for(let a=0;a<3;a++)i.box(e*16.14,11.62,r+2.52+a*1.491,.38,13.49,.126,j);if(i.box(e*12.18,17.93,r,8.5,.72,1.157,lt,.046),n<10&&i.box(e*12.283,18.47,r,7.9,.45,5.98,lt,.024),n%2===0){for(let a=0;a<4;a++)i.box(e*13.09,(a+.5)*.23,r,3.895-a*.406,.23,5.4-a*.406,Et,.013);i.drum(e*13.12,.915,r,1.09,.355,ht,.03,32),He(i,e*13.12,1.27,r,.484,7.56,Gt,32)}}i.box(e*8.84,17.109,-2.54,2.05,2.98,85,Et,.035),i.box(e*8.84,15.796,-2.54,2.192,.204,85,j),i.box(e*8.84,17.96,-2.54,2.361,.438,85,lt,.027),i.box(e*2.033,27.311,-.18,.425,1.221,81.245,lt,.019);for(let n of[-40.53,40.03])i.arch(0,18.61,n,8.16,9.526,.76,e===1?0:bt,e===1?bt:at,Et,20),i.arch(0,18.61,n+(n<0?.393:-.393),8.441,8.512,.055,e===1?0:bt,e===1?bt:at,j,20),i.box(e*8.84,12.597,n,1.71,12.03,1.32,lt,.019),i.box(e*8.84,3.327,n,1.964,6.654,1.49,ht,.013);i.box(e*16.07,20.31,-2.5,1.73,5.6,85,lt,.019)});_e(s,"Nave apse",e=>{rn(e,t.keyhole,Gt),Vi(e,t.keyhole,(i,n,r)=>{i.box(0,1.508,-.534,3.078,3.016,.259,ht,.017);for(let o of Pt)i.box(o*1.586,1.62,-.076,.249,3.24,1.17,Et,.016),i.box(o*1.59,1.62,.517,.018,3.221,.021,G,.003),i.box(o*1.573,.17,-.062,.405,.34,1.321,ht,.013);i.box(0,3.341,-.078,3.64,.225,1.329,Et,.012),i.box(0,3.471,-.078,3.496,.036,1.24,G,.002)}),e.box(0,1.627,39.712,2.729,3.254,1.3,ht);for(let i of Pt)e.box(i*8.75,12.3,39.729,15.28,24.6,1.31,lt),e.box(i*10.31,10.649,-44.14,12.37,21.3,1.66,ht),He(e,i*4.334,0,-42,.93,15,lt,28),e.box(i*3.553,10.987,39.026,1.31,21.98,1.39,Gt,.02);e.box(0,13.961,39.712,3.22,21.37,1.3,lt),e.box(0,3.93,-44.23,8.45,7.86,1.293,lt),xn(e,0,15,-42,3.69,1.8,.98,Et,17),e.orient([0,11.54,-42.3],It(oe,bt),()=>{e.ring(0,0,0,2.704,.044,G,100),e.ring(0,0,0,2.544,.024,G,100),Gi(e,0,.002,0,2.667,84,.14,G)})}),_e(s,"The stair",e=>{$h(e),rn(e,t.foot,ht,!1),rn(e,t.crown,ht,!1);for(let[i,n,r]of[[-4.34,-4.34,2.04],[4.34,-4.34,4.08],[4.34,4.34,6.12],[-4.34,4.34,8.16]])He(e,i,0,n+ei,.34,r-.27,Gt,28)}),Av(s,t)}var vn=1e-7,Ev=(s,t)=>s.reduce((e,i,n)=>e+i*t[n],0),jh=Array.from({length:4},(s,t)=>[0,1,2,3].map(e=>+(t===e))),s0=Array.from({length:16},(s,t)=>jh.map((e,i)=>t&1<<i?1:-1)),r0=[];for(let s=0;s<4;s++)for(let t=s+1;t<4;t++)for(let e of[-1,1])for(let i of[-1,1])r0.push(jh.map((n,r)=>Math.SQRT2*(r===s?e:r===t?i:0)));var o0=jh.flatMap(s=>[s,s.map(t=>-t)]);function a0(s,t,e){let i=[],n=[],r=[];for(let o=0;o<t.length;o++)for(let a=0;a<o;a++){let l=t[a].reduce((c,h,d)=>c+(h-t[o][d])**2,0);Math.abs(l-4)<vn&&i.push([a,o])}for(let o of e){let a=t.map(c=>Ev(o,c)),l=Math.max(...a);n.push(a.flatMap((c,h)=>Math.abs(c-l)<vn?[h]:[]))}for(let o=0;o<n.length;o++)for(let a=0;a<o;a++){let l=n[a].filter(h=>n[o].includes(h));if(l.length<3)continue;let c=[l[0]];for(;c.length<l.length;){let h=c.at(-1);c.push(l.find(d=>!c.includes(d)&&i.some(([u,f])=>u===h&&f===d||f===h&&u===d)))}r.push(c)}return{name:s,points:t,edges:i,cells:n,faces:r}}var Cv=a0("Tesseract",s0,o0),Rv=a0("24-cell",r0,[...o0,...s0.map(s=>s.map(t=>t*.5))]);function Pv(s,t,e,i){let n=s.slice(),r=_t(i),o=st(i);return n[t]=r*s[t]-o*s[e],n[e]=o*s[t]+r*s[e],n}function Qh(s,t){let e=s;for(let i=0;i<3;i++)e=Pv(e,i,3,t[i]);return e}function Iv(s,t=3){if(t<=2)throw Error("The eye must be outside the circumsphere.");return U(...s.slice(0,3)).multiplyScalar(t/(t-s[3]))}function Lv(s,t,e){let i={p:[],e:[],faces:[]},n=[];function r(c,h){let d=i.p.findIndex(u=>u.distanceToSquared(c)<vn*vn);return d<0&&(d=i.p.length,i.p.push(c),n.push(new Set)),n[d].add(h),d}for(let[c,h]of s.edges){let d=t[c],u=t[h],f=d[3]-e,p=u[3]-e;if(Math.abs(f)<vn&&r(U(...d.slice(0,3)),c),Math.abs(p)<vn&&r(U(...u.slice(0,3)),h),f*p<0&&Math.abs(f)>vn&&Math.abs(p)>vn){let v=-f/(p-f);r(U(Yt(d[0],u[0],v),Yt(d[1],u[1],v),Yt(d[2],u[2],v)),[c,h])}}let o=new Set,a=new Set,l=i.p.reduce((c,h)=>c.add(h),U()).divideScalar(i.p.length||1);for(let c of s.cells){if(c.every(m=>Math.abs(t[m][3]-e)<vn))continue;let h=n.flatMap((m,g)=>[...m].some(_=>Array.isArray(_)?_.every(M=>c.includes(M)):c.includes(_))?[g]:[]);if(h.length<3||o.has(h.join()))continue;o.add(h.join());let d=h.reduce((m,g)=>m.add(i.p[g]),U()).divideScalar(h.length),u=i.p[h[0]].clone().sub(d).normalize(),f=U();for(let m of h)if(f.crossVectors(u,i.p[m].clone().sub(d)),f.lengthSq()>vn)break;if(f.lengthSq()<=vn)continue;f.normalize(),f.dot(d.clone().sub(l))<0&&f.negate();let p=U().crossVectors(f,u),v=m=>{let g=i.p[m].clone().sub(d);return Math.atan2(g.dot(p),g.dot(u))};h.sort((m,g)=>v(m)-v(g)),i.faces.push(h),h.forEach((m,g)=>{let _=h[(g+1)%h.length],M=Math.min(m,_)*1e3+Math.max(m,_);a.has(M)||(a.add(M),i.e.push([m,_]))})}return i}function l0(s){let t=s.solid===24?Rv:Cv,e=t.points.map(o=>Qh(o,s.angle)),i=s.slice*Math.max(...e.map(o=>Math.abs(o[3]))),n={p:e.map(o=>Iv(o)),e:t.edges,faces:t.faces},r=Lv(t,e,i);return{poly:t,projected:n,sliced:r,pts:e,height:i}}function Ro(s){let t=ve(s,374.5,381,387.35,392.4),e=1-ve(s,397.5,399.87,400.03,402.5),i=s>=400?24:8,n=s-360,r=i===8?[.47+.095*n,-.3+.058*n,.39+.054*n].map(a=>a*(1-t)):[.32+(n-40)*.102,.94+(n-40)*.067,-.64+(n-40)*.057],o=i===8?ve(s,388.5,390.5,396.8,398):ve(s,411,414,431,434);return{solid:i,angle:r,plan:t,mode:o>.998?"section":"projection",section:o,slice:i===8?.76*st((s-390)*.84):.71*st((s-412)*.365),scale:(1.51+.73*t)*Math.max(1e-5,e),spin:!1,labels:!1}}var Dv=U(0,4.92,0),Po=(s,t)=>.14*vt(Math.floor((6.42-Math.max(Math.abs(s),Math.abs(t)))/.386)+1,0,6);function Nv(s){for(let t=0;t<6;t++){let e=6.42-.386*t,i=.14*(1+t);s.box(0,i-.094,0,e*2,.188,e*2,t===5?Et:t%3===0?ht:lt,.012,{bedded:!0,covered:t<5?e-.428:0});for(let n=0;n<4;n++)s.local(0,i,0,n*bt,()=>{if(s.box(0,0,e-.063,e*2-.118,.006,.014,G),t<5)for(let r=-4;r<=4;r++)s.box(r*1.08,.001,e-.196,.006,.003,.35,j)})}for(let t=0;t<4;t++)s.local(0,.846,0,t*bt,()=>{for(let e of[3.36,1.68])s.box(0,0,e,2*e+.027,.009,.036,G,.002);s.rod([1.68,0,1.68],[3.36,0,3.36],.018,G,8);for(let e=-6;e<=6;e++)s.box(e*.28,.002,2.52,.012,.003,1.648,j);s.box(0,0,3.211,3.287,.006,.008,j),s.box(0,0,1.829,3.287,.006,.008,j),s.drum(3.36,0,3.36,.068,.008,j,.002,24),s.drum(3.36,.008,3.36,.037,.004,G,.001,24)});Hi(s,0,.858,0,1.192,j),s.ring(0,.853,0,4.225,.008,j,128),s.ring(0,.853,0,4.463,.008,j,128),Gi(s,0,.853,0,4.39,192,.029,j)}function u0(s,t){_e(s,"Chart of four flights",e=>{Ci(e,-13.25,13.25,-13.25,13.25,0,2.1,2.1,ht),Nv(e);for(let i of[t.iris,t.plinth])rn(e,i,i===t.plinth?Et:Gt),Vi(e,i,()=>e.box(0,i.height*.5,-.399,i.width,i.height,.027,ht))}),_e(s,"The twenty-four meridians",e=>{for(let i=0;i<24;i++){let n=(i+.5)*se/24;e.local(0,0,0,n,()=>{let r=i===0||i===23||i===11||i===12;e.box(0,3.04,12.519,3.371,6.08,.608,Gt,.031),e.box(0,1.532,12.101,3.297,3.064,.421,ht,.019),e.box(0,3.11,12.101,3.312,.076,.45,j,.009),e.box(0,5.98,12.101,3.312,.363,.45,Et,.014),r||(He(e,0,0,10.163,.311,8.2,i%3?lt:ht,24),s.solids.push({x:10.16*st(n),z:10.16*_t(n),r:.36,h:8}),e.rod([0,3.178,11.85],[0,5.79,11.85],.023,G),e.orient([0,4.568,11.87],It(oe,-bt),()=>{e.ring(0,0,0,.659,.016,G,28),e.ring(0,.006,0,.587,.009,G,28),e.rod([-.639,0,0],[.639,0,0],.011,G)})),e.box(0,8.495,10.183,2.749,.656,.995,lt,.038),e.box(0,8.858,10.183,2.786,.083,1.21,G,.008),e.box(0,10.682,10.183,.46,3.648,.71,Et,.037),e.box(0,12.634,10.183,2.749,.363,1.086,Gt,.023),e.rod([0,6.1,12.365],[0,12.78,12.365],.091,j);for(let o=0;o<9;o++){let a=o/9,l=(o+1)/9,c=(u,f)=>{let p=u*1.27,v=3.07+7.14*_t(p);return[f*v*.1321,12.79+6.232*st(p),v]};e.quad(c(a,-1),c(l,-1),c(l,1),c(a,1),i%3?lt:gn);let h=c(a,-1),d=c(l,-1);e.rod(h,d,.096,j,7),o%2===0&&e.rod(h,c(a,1),.054,G,7)}})}e.ring(0,18.703,0,5.21,.189,G,96);for(let[i,n,r]of[[6.91,8.81,.036],[7.39,9.04,.067],[7.584,9.34,.028]])e.ring(0,i,0,n,r,G,120);for(let i=0;i<24;i++)e.local(0,0,0,i*se/24,()=>{e.rod([0,7,8.81],[0,8.21,10.051],.019,G),e.rod([0,7,8.81],[0,11.78,9.36],.005,j,5)})})}function c0(s,t,e){let i=new Ts(t,s.mat,e);return i.frustumCulled=!1,i.instanceMatrix.setUsage(Ls),i.userData.cast=!1,s.scene.add(i),i}function h0(s,t){let e=new Xn,i=new Xn,n=t?vr:G;e.lathe(0,0,0,[[.89,0],[.89,.059],[1.22,.061,j],[1.22,.073,pe],[1.29,.079,G],[1.29,.106,j],[1.17,.109,Gt],[1.17,.117,pe],[1.21,.12,G],[1.21,.13,G],[.87,.134,n],[.87,.866,G],[1.21,.87,G],[1.21,.88,pe],[1.17,.883,Gt],[1.17,.891,j],[1.29,.894,G],[1.29,.921,pe],[1.22,.927,j],[1.22,.939],[.89,.941],[.89,1]],n,14),i.ball(0,0,0,1,1,1,t?G:Gt,24,16),i.ring(0,0,0,.986,.062,t?Gt:G,28,6);for(let g of Pt)i.ring(0,g*.693,0,.71,.046,pe,24,6),i.ball(0,g*.944,0,.315,.122,.315,t?Hl:pe,14,8);let r=c0(s,e.geometry(),120),o=c0(s,i.geometry(),66),a=new Ti,l=new Float32Array(360*9),c=new ui(l,3);c.setUsage(Ls),a.setAttribute("position",c);let h=new Te({uniforms:{uClip:s.u.uCut,uClip2:s.u.uCut2,uEnv:s.u.uEnv,uReady:s.u.uHasEnv,uSun:s.u.uSun,opacity:{value:1},uGlass:{value:+t}},vertexShader:`varying vec3 vP;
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
    gl_FragColor=vec4(col,opacity*min(.943,a));}`,transparent:!0,depthWrite:!1,side:Oe,forceSinglePass:!0}),d=new Le(a,h);d.renderOrder=71,d.frustumCulled=!1,d.userData.cast=!1,s.scene.add(d);let u=new Rt,f=new Pe,p=U(),v=U();function m(g,_,M,y){let T=y>.004&&M>.002;if(r.visible=o.visible=d.visible=T,!T)return;let A=g.p.map(P=>P.multiplyScalar(M).add(_));o.count=A.length,r.count=g.e.length;let x=(t?.034:.024)*y;A.forEach((P,E)=>{u.makeScale(x*2.95,x*2.95,x*2.95).setPosition(P),o.setMatrixAt(E,u)}),g.e.forEach(([P,E],I)=>{p.subVectors(A[E],A[P]);let D=p.length();f.setFromUnitVectors(kt,p.normalize()),r.setMatrixAt(I,u.compose(A[P],f,v.set(x,D,x)))});let b=0;for(let P of g.faces)for(let E=2;E<P.length;E++)for(let I of[P[0],P[E-1],P[E]])A[I].toArray(l,b),b+=3;h.uniforms.opacity.value=y*(g.faces.length>32?.45:1),a.setDrawRange(0,b/3),c.needsUpdate=r.instanceMatrix.needsUpdate=o.instanceMatrix.needsUpdate=!0}return{set:m,rods:r,beads:o,faces:d}}var Jl=class{constructor(t){this.r=t,this.whole=h0(t,!1),this.cut=h0(t,!0),this.last="",this.body=[this.whole.rods,this.whole.beads,this.cut.rods,this.cut.beads];for(let i of this.body)i.layers.enable(7);t.activeGlass=[...this.body,this.whole.faces,this.cut.faces],this.lamp=new kn(-7,7,7,-7,.01,25),this.lamp.layers.set(7),this.lamp.position.set(0,19,0),this.lamp.up.set(0,0,-1),this.lamp.lookAt(0,0,0),this.lamp.updateMatrixWorld();let e=new di(1280,1280,$e);e.compareFunction=Hn,e.minFilter=e.magFilter=ke,this.target=new Ie(1280,1280,{depthTexture:e,format:En}),t.u.uGnomon.value=e,t.u.uGnomonVP.value.multiplyMatrices(this.lamp.projectionMatrix,this.lamp.matrixWorldInverse)}update(t,e,i=null){let n=i||Ro(e),r=JSON.stringify(n);if(this.last===r)return;this.last=r;let o=l0(n),a=Dv.clone().addScaledVector(kt,(n.plan||0)*8.72),l=n.section??+(n.mode==="section");this.whole.set(o.projected,a,n.scale,1-l),this.cut.set(o.sliced,a,n.scale*1.19,l),this.info={name:o.poly.name,mode:n.mode,angle:n.angle.slice(),slice:n.slice,height:o.height,vertices:o.poly.points.length,edges:o.poly.edges.length,section:[o.sliced.p.length,o.sliced.e.length,o.sliced.faces.length],alignment:n.plan||0};let c=this.r;c.scene.overrideMaterial=t.shadowMat,t.gl.setRenderTarget(this.target),t.gl.render(c.scene,this.lamp),t.gl.setRenderTarget(null),c.scene.overrideMaterial=null}};var Uv=U(0,5,0),Fv=67;function Kl(s,t){let e=Fv,i=1-s/e,n=[[i,0,0,0],[0,i,0,0],[0,0,i,0],[0,0,0,s]].map((o,a)=>{let l=Qh(o,t);return l[3]=(a===3?1:0)-l[3]/e,l}),r=Uv;return new Rt().makeTranslation(r.x,r.y,r.z).multiply(new Rt().fromArray(n.flat())).multiply(new Rt().makeTranslation(-r.x,-r.y,-r.z))}function Os(s){let t=1-Ot(444,464,s),e=ve(s,501.07,515,519.4,533);return[-.75*t+.532*e,.484*t+.188*e,.288*t-.243*e]}var te=4.27,me=8.48,Io=.661;function d0(){let s=Wl(void 0,185,.02,31,.827),t=[U(-te-.409,.089,1.265),U(-te-.418,.089,1.046),U(-te-.418,.105,.936),U(-te-.413,.204,.891),U(-te-.403,.286,.819)];for(let e of s)e.y*me/10>.286&&e.y*me/10<me-.31&&t.push(U(-te+e.x,e.y*me/10,e.z+.009));t.push(U(-te+.199,me-.274,.839),U(-te+.15,me-.261,1.024),U(-te+.134,me-.113,1.031),U(-te+.063,me-.088,1.034),U(-te+.018,me+.037,1.035),U(-te,me+.037,.688));for(let e=0;e<=112;e++){let i=at*(1-e/112);t.push(U((te+.024)*_t(i),me+(te+.024)*st(i),Io+.483*Ot(.4,.13,i)))}for(let e=0;e<18;e++){let i=Io+(6.01-Io)*(e+1)/18+.031;if(e===0){t.push(U(te,me+.04,1.177),U(te,me-me/36+.05,1.177));continue}t.push(U(te,me-e*me/36+.036,i),U(te,me-(e+1)*me/36+.036,i))}t.push(U(te,me/2+.036,6.42));for(let e=0;e<24;e++){let i=te-2*te*(e+1)/24-.034;t.push(U(i,me/2-e*me/48+.036,6.42),U(i,me/2-(e+1)*me/48+.036,6.42))}return t.push(U(-te-.156,.034,6.42),U(-te-.354,.039,6.25),U(-te-.378,.037,5.45),U(-te-.39,.037,2.071),U(-te-.409,.046,1.456),t[0].clone()),t}var $l=pf(d0()),Lo=s=>Ot(461,501,s);function eu(s){return $l.getPointAt(Lo(s)).applyMatrix4(Kl(0,Os(s)))}function Ov(s){Xl(s,-te,0,0,me),He(s,te,0,0,.788,me,lt,54),xn(s,0,me,0,te-.293,1.037,.793,Et,23);for(let t of Pt)s.box(t*te,me-.078,0,1.91,.169,1.98,ht,.009),s.box(t*te,me-.184,0,1.79,.053,1.84,G,.007),s.box(t*te,-.277,3.35,2.293,.55,8.899,Gt,.028),s.box(t*te,-.39,-2,2.203,.739,2.61,Et,.014);for(let t=0;t<18;t++){let e=(6.01-Io)/18,i=Io+e*(t+.5),n=me-t*me/36;s.box(te,n-.193,i,2.071,.386,e+.012,t%3?lt:Et,.013),s.box(te,n-.22,i,2.072,.024,e+.016,j)}for(let t=0;t<24;t++){let e=2*te/24,i=te-e*(t+.5),n=me/2-t*me/48;s.box(i,n-.157,6.42,e+.016,.314,1.91,Et,.014),s.box(i,n-.157,6.42,e+.017,.025,1.915,j)}s.box(te+.533,4.08,6.663,1.048,.308,1.334,lt,.017),s.box(-te-.493,-.066,6.42,.964,.127,1.91,ht,.01),s.box(0,-.42,6.42,10.61,.719,2.113,ht,.022);for(let t of[te,1.31,-1.634]){let e=(t+te)*me/(4*te);He(s,t,0,6.49,.289,Math.max(.92,e-.166),ht,24)}s.line(d0(),.041,To,11),s.orient([0,me+te+.273,.604],It(oe,bt),()=>{s.drum(0,0,0,.241,.06,j,.008,32),s.ring(0,.061,0,.194,.008,pe),s.ball(0,.075,0,.143,.098,.143,vr,24)})}function Mr(s){for(let t=-2;t<=2;t++){let e=6*t;He(s,e,0,0,.765,9.02,t%2?Et:Gt,26),s.box(e,9.36,0,1.988,.658,1.871,lt,.03),t<2&&xn(s,e+3,9.517,0,2.542,1.37,.501,lt,11)}s.box(0,-.373,0,26.1,.741,3.671,lt,.033),s.box(0,-.816,0,26.4,.146,3.799,Gt,.009),s.box(0,12.865,0,26,.771,1.76,lt,.019),s.box(0,13.316,0,26.3,.134,1.827,G,.009);for(let t of Pt){s.box(0,12.591,.896*t,26.095,.052,.157,ht,.006),s.box(0,13.197,.896*t,26.095,.072,.157,j,.009);for(let e=-12;e<=12;e++)s.box(e*1.018,12.901,.891*t,1.005,.443,.103,e%6?lt:ht,.008),e%6===0&&s.orient([e*1.018,12.901,.947*t],It(oe,t*bt),()=>{s.drum(0,0,0,.172,.022,j,.004,16),s.drum(0,.022,0,.128,.027,pe,.006,16)})}}function Bv(s){s.box(-12.295,-.48,0,13.204,.805,13.77,ht,.038);for(let t of Pt)s.box(-12.32+t*3.66,-.016,0,.57,.19,10.997,Et,.014),s.box(-12.32,-.016,5.25*t,6.876,.19,.488,Et,.014),s.box(-12.32+t*3.56,.083,0,.027,.011,10.46,G);s.box(-12.32,-.079,0,6.816,.015,10.064,Ao),s.local(-14.958,.075,5.938,-.326,()=>tu(s)),s.box(-14.95,.008,5.938,3.1,.126,1.439,Et,.011),s.local(-13.82,.79,-4.13,0,()=>Co(s)),s.rod([-13.82,1.17,-4.13],[-13.82,8.92,-4.13],.008,G),s.box(-13.82,9.064,-4.13,8.24,.29,.641,Et,.016),s.local(-17.7,0,0,bt,()=>Mr(s))}function tu(s){s.box(0,1.341,0,2.308,2.682,.641,Et,.014),s.box(0,1.336,-.326,2.048,2.611,.052,Gt,.008),s.box(0,2.771,0,2.378,.182,.707,Et,.016),s.box(0,2.879,0,2.418,.041,.724,G,.006);for(let t of Pt){s.box(t*.472,1.341,.34,.936,2.618,.094,Gt,.011),s.box(t*.987,1.34,.351,.067,2.681,.095,j,.004);for(let e=0;e<3;e++)s.arch(0,1.34,.391,.44+e*.064,.455+e*.064,.012,t>0?-bt:bt,t>0?bt:bt+at,G,27),s.drum(t*.971,.262+.985*e,.413,.052,.189,G,.007,18),s.box(t*1.155,.306+.985*e,0,.025,.027,.611,j,.003);for(let e of Pt)s.box(t*.472+e*.392,1.341,.391,.016,2.48,.012,G),s.box(t*.472,1.341+e*1.237,.391,.799,.016,.012,G);s.box(t*1.158,1.34,0,.02,2.372,.138,ht,.002),s.box(t*1.171,1.34,0,.012,2.357,.012,pe),s.rod([t*.128,1.111,.534],[t*.128,1.587,.534],.033,G,12);for(let e of[1.136,1.566])s.rod([t*.128,e,.377],[t*.128,e,.538],.032,j,12)}}function zv(s){s.local(0,13.32,-9.167,bt,()=>{for(let t of Pt)s.box(t*2.649,.158,0,.981,.368,26.06,ht,.03),s.box(t*2.649,.387,0,1.119,.109,26.152,Et,.013),s.box(t*2.649,.449,0,1.148,.042,26.206,G,.004),s.box(t*.644,3.03,0,.111,.169,26.197,j,.016),s.box(t*.644,3.136,0,.079,.053,26.259,pe,.011);for(let t=-4;t<=4;t++){let e=t*3.183;s.arch(0,.382,e,2.256,2.816,.352,0,at,Et,28);for(let i of Pt)s.arch(0,.382,e+i*.188,2.638,2.687,.052,0,at,G,30);if(Math.abs(t)===4){s.arch(0,.382,e,2.736,2.954,.45,0,at,lt,29),s.arch(0,1.37,e,.749,.886,.231,0,se,j,40),s.arch(0,1.37,e,.769,.809,.25,0,se,pe,40);for(let i=0;i<20;i++){let n=i*se/20;s.rod([.87*st(n),1.37+.87*_t(n),e],[1.05*st(n),1.37+1.05*_t(n),e],.029,G,6)}}if(t===4)break;for(let i=0;i<6;i++){let n=.005+i*.222;s.arch(0,.382,e+1.592,2.438,2.692,2.957,n,n+.218,lt,4),s.arch(0,.382,e+1.592,2.438,2.692,2.957,at-n-.218,at-n,lt,4)}}})}function kv(s){for(let t of Pt)s.orient([16.276+t*.32,7.71,0],It(Ve,-t*bt),()=>{for(let[i,n]of[[1,G],[.985,j],[.864,G],[.833,G]])s.ring(0,0,0,4.676*i,.031,n,98,6);Gi(s,0,0,0,4.676*.962,96,.079,G);for(let i=0;i<4;i++)s.local(0,.009,0,bt*i,()=>{for(let n of[1.37,2.74])s.box(0,0,n,2*n,.061,.051,G);s.rod([1.37,0,1.37],[2.74,0,2.74],.039,pe,8);for(let n=-5;n<=5;n++)s.box(n*.228,0,2.051,.016,.022,1.315,j)});Hi(s,0,.03,0,.982)})}function Vv(s){let t=It(kt,-.476).multiply(It(oe,-.327));s.orient([8.915,-8.044,-17.113],t,()=>{s.arch(0,0,0,26.442,26.787,.29,0,se,j,256),s.arch(0,0,.121,26.469,26.736,.07,0,se,G,256),s.arch(0,0,-.019,27.446,27.51,.122,0,se,pe,256),s.arch(0,0,-.122,25.675,25.742,.109,0,se,G,256);for(let e=0;e<144;e++)s.orient([0,0,0],It(Ve,e*se/144),()=>{let i=e%6===0?1.724:e%3===0?.809:.227;s.box(0,26.478-i*.486,.004,e%6?.047:.106,i,.083,G),e%6===0&&(s.box(0,27.093,0,.113,.838,.26,j),s.orient([0,26.595,.039],It(oe,bt),()=>{s.drum(0,-.213,0,.369,.388,ht,.008,20),s.ring(0,.184,0,.323,.026,G,24),s.ball(0,.219,0,.149,.071,.149,e%36?G:vr,16)}))})})}function Gv(s,t){Vi(s,t,()=>{let e=t.width*.5,i=t.height*.5;s.box(0,i,-.441,2*e,2*i,.069,Gt,.017);for(let n of Pt)s.box(n*(e-.114),i,-.479,.034,2*i-.226,.02,G,.005),s.box(0,i+n*(i-.114),-.479,2*e-.226,.032,.02,G,.005);s.orient([0,i,-.48],It(oe,-bt),()=>{s.drum(0,0,0,e*.797,.074,ht,.01,64);for(let n of[.813,.777,.618,.386,.36])s.ring(0,.078,0,e*n,.024,G,96);Gi(s,0,.082,0,e*.753,96,.093,G);for(let n=0;n<8;n++)s.local(0,.101,0,n*at/4,()=>{let r=e*.256,o=e*.418;s.rod([r,0,r],[o,0,o],.022,G,7);for(let a of[r,o])s.rod([-a,0,a],[a,0,a],.017,G,7)});s.ball(0,.118,0,e*.125,.17,e*.125,vr,22)})})}function f0(s,t){s.leaves4=[];let e=(i,n,r)=>{let o=_e(s,n,r);return o.matrixAutoUpdate=!1,o.frustumCulled=!1,s.leaves4.push({w:i,m:o}),o};e(0,"The knot",Ov),e(-8.9,"The pool remembered",Bv),e(11.31,"Up became west",i=>{i.orient([15.96,7.71,0],It(Ve,bt),()=>i.local(0,0,18,0,()=>$h(i,!1))),i.box(16.266,7.71,0,.572,11.92,10.31,ht,.065),i.box(16.532,7.71,0,.102,12.36,10.77,Et,.016),kv(i);for(let n of Pt)He(i,16.18,0,n*4.68,.47,13.66,lt,26)}),e(-14.8,"Long transept",i=>{i.local(0,.033,-6.52,0,()=>Mr(i)),i.local(0,.033,-11.815,0,()=>Mr(i)),zv(i)}),e(17.8,"The other elevation",i=>{i.orient([.3,15.94,-15.211],It(Ve,at),()=>i.local(0,0,0,bt,()=>Mr(i))),i.local(-.2,15.835,-14.202,bt,()=>{i.box(0,.031,0,19.77,.31,3.51,Et,.023),Yn(i,[-8,.193,-1.52],[8,.193,-1.52],9)}),i.local(3.2,15.74,-16.42,-.23,()=>tu(i))}),e(-3.4,"Chapel of the cabinet",i=>{i.local(8.94,0,4.84,-.47,()=>tu(i)),i.box(9.45,-.36,2.48,8.94,.719,9.84,lt,.04),i.box(9.45,-.837,2.48,9.19,.229,10.021,ht,.022);for(let n of[6.23,12.91])He(i,n,-7.19,4.864,.52,6.3,lt,24)}),e(5.17,"Suspended cloister",i=>{i.orient([0,-.986,-3.11],It(Ve,at),()=>Mr(i));for(let n of Pt)i.local(8.93*n,-14.62,.39,bt,()=>Mr(i));i.box(0,-15.35,0,25.031,.92,16.4,ht,.076);for(let n of Pt)i.box(n*12.544,-15.22,0,.069,.103,16.404,G,.016),i.box(0,-15.22,n*8.233,25.063,.103,.069,G,.016);i.box(0,-16,0,25.368,.36,16.647,Et,.04),i.orient([0,-15.919,0],It(oe,at),()=>Hi(i,0,.276,0,6.33))}),_e(s,"The graduated circle",Vv,{cast:!1}),_e(s,"The fixed axes",i=>{for(let n of Pt)i.box(5.927*n,-.384,6.893,4.447,.725,2.118,ht,.031),i.box(5.927*n,-.793,6.893,4.522,.093,2.224,G,.014),i.box(4.31*n,-.369,-4.661,2.063,.704,4.042,Et,.032),i.box(4.31*n,-.799,-4.661,2.161,.153,4.184,ht,.011);i.box(0,-.478,7.996,10.012,.881,.924,ht,.034);for(let n of s.gates)rn(i,n,ht,!1),Gv(i,n);i.box(0,-.481,10.78,6.82,.927,6.832,lt,.038),i.box(0,-1.032,10.78,7.21,.197,6.981,Gt,.036),i.box(-8.94,-.442,-6.79,4.97,.859,11.971,lt,.023),i.box(-8.94,-.963,-6.79,5.12,.169,12.172,ht,.013);for(let n of Pt)Yn(i,[n*3.287,0,7.51],[n*3.287,0,12.097],4),i.box(-8.94+n*2.38,.005,-6.62,.026,.019,10.496,j)})}function p0(s,t,e=Os(t)){let i=e.join(",");if(s.fourthKey!==i){for(let{w:n,m:r}of s.leaves4)r.matrix.copy(Kl(n,e)),r.matrixWorldNeedsUpdate=!0;s.fourthKey=i}s.u.uTrace.value=Lo(t),s.u.uSource&&s.u.uSource.value.copy($l.getPointAt(Lo(t))).applyMatrix4(s.leaves4[0].m.matrix)}var m0=`
varying vec3 point,normalIn;
varying float crest;
attribute float edge;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 point=p.xyz;normalIn=mat3(modelMatrix)*normal;
 crest=edge;gl_Position=projectionMatrix*viewMatrix*p;
}`,g0=`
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
}`;function iu(s,t,e,i,n,r){let o=new Ti,a=new Float32Array(s*t*3),l=new Float32Array(s*t),c=[],h=new ui(a,3).setUsage(Ls);o.setAttribute("position",h),o.setAttribute("edge",new ui(l,1));for(let f=0;f<t;f++)for(let p=0;p<s;p++){let v=s*f+p,m=s*f+(p+1)%s;l[v]=Ot(.69,.975,f/(t-1)),f+1<t&&c.push(v,m,v+s,v+s,m,m+s)}o.setIndex(c);let d=new Le(o,e);return d.userData.cast=!1,d.name=n,d.frustumCulled=!1,d.renderOrder=r,i.add(d),{mesh:d,around:s,rings:t,attr:h,update:()=>{h.needsUpdate=!0,o.computeVertexNormals()}}}var jl=class{constructor(t,e){this.group=new _i,t.scene.add(this.group),this.group.visible=!1,this.y=e;let i=new Te({uniforms:t.u,vertexShader:m0,fragmentShader:g0,transparent:!0,side:Oe,depthWrite:!1,forceSinglePass:!0});this.mantle=iu(212,19,i,this.group,"Leading sheet",93),this.spout=iu(47,24,i,this.group,"Rebound",94),this.stem=iu(50,23,i,this.group,"Meniscus",95),this.sites=Array.from({length:212},(o,a)=>{let l=a*se/212;return{x:st(l),z:_t(l),a:l,rough:.005*st(7*l+.35)+.003*st(13*l+1.12)+.002*_t(22*l)}});let n=Ii(7847);this.arcs=Array.from({length:42},(o,a)=>({q:se*(a+.41*n())/42,r:.00151+.0044*n(),delay:.055+n()*.081,life:.131+n()*.341,h:.016+n()**1.45*.143,travel:n()*.166+.051,veer:(n()-.5)*.94}));let r=new eo(1,12,8);r.setAttribute("edge",new ui(new Float32Array(r.attributes.position.count).fill(.36),1)),this.spray=new Ts(r,new Te({vertexShader:m0.replace("vec4 p=modelMatrix","vec4 p=modelMatrix*instanceMatrix"),fragmentShader:g0,uniforms:t.u,transparent:!0,depthWrite:!1}),44),this.spray.name="Aerosol",this.spray.frustumCulled=!1,this.spray.userData.cast=!1,this.spray.instanceMatrix.setUsage(Ls),this.spray.renderOrder=96,this.group.add(this.spray),this.matrix=new Rt}column(t,e,i,n,r){let{around:o,rings:a,attr:l}=t;for(let c=0;c<a;c++){let h=c/(a-1),d=h*h*(3-2*h),u=n*(.0096+.043*Math.exp(-8*h)+.018*Math.exp(-12*(1-h)));r||(u*=Math.sqrt(1-h*h)),u*=1+.026*st(h*16+e*40);for(let f=0;f<o;f++){let p=se*f/o;l.setXYZ(c*o+f,u*st(p)+i*d,-.005+(e+.005)*d,u*_t(p)+i*h*.23)}}t.update()}step(t,e,i,n){let r=this.group,o=this.mantle,a=this.stem,l=this.spout,c=t?.age??1,h=!!t&&c>=0&&c<.74;if(r.visible=h||!!n,!r.visible)return;if(r.position.copy(h?t.p:i),r.position.y=this.y,a.mesh.visible=!!n,o.mesh.visible=h&&c<.376,l.mesh.visible=h&&c>.08&&c<.562,this.spray.visible=h,n){let v=Ot(556.19,556.678,n)*(1-Ot(556.85,557.103,n));this.column(a,Math.max(.004,e-this.y-.025)*(1-Ot(556.923,557.161,n)),0,v+.001,!0)}if(!h)return;let d=vt(t.strength*.78,.42,1.32);if(o.mesh.visible){let v=vt(c/.376),m=.031+.159*(1-(1-v)**1.64),g=st(at*v)**.885*(1-.6*v);for(let _=0;_<o.around;_++){let{x:M,z:y,a:T,rough:A}=this.sites[_],b=(.5+.5*st(11*T+.92*st(4*T)+1.13*v))**3.31*(.53+.29*st(5*T)+.13*st(8*T-.34)+.17*_t(2*T)),P=(.042+.014*_t(7*T-.85*v)+.009*st(19*T-2*v)+.077*b)*g*d;for(let E=0;E<o.rings;E++){let I=E/(o.rings-1),D=I*I,O=Ot(.78,1,I),R=.036*Math.exp(-7*I)-.008*st(at*I)+(.018+.042*v)*D+.008*O,B=m+A+R*(.89+.23*b)+D*.003*st(T*18-I*3),W=-.007+(P+.007)*(D*(2-I)+.115*st(at*I))-.007*O*O-.017*Ot(.76,1,v);o.attr.setXYZ(E*o.around+_,B*M,W,B*y)}}o.update()}if(l.mesh.visible){let v=.123*ve(c,.098,.296,.31,.562)*d;this.column(l,v,.008*st(c*9),.151+.811*ve(c,.08,.19,.28,.562),!1)}let u=0,f=(v,m,g,_,M)=>{this.matrix.makeScale(_,_*M,_).setPosition(v,m,g),this.spray.setMatrixAt(u++,this.matrix)};for(let v of this.arcs){let m=(c-v.delay)/v.life;if(m<0||m>=1)continue;let g=(.018+.031*st(5*v.q)**2)*(1-m)+4*m*(1-m)*v.h*d,_=.071+v.delay*.48+v.travel*m,M=v.q+v.veer*m;f(_*st(M),g,_*_t(M),v.r*ve(m,0,.069,.83,1),1.02+.71*Math.abs(m-.5))}let p=(c-.261)/.467;p>0&&p<1&&f(.006-.015*p,d*((1-p)*.109+.488*p*(1-p)),.004*p,.0131*ve(p,0,.12,.864,1),1.081),this.spray.count=u,this.spray.instanceMatrix.needsUpdate=!0}};var qi=.32,Xi=73.24,wr=576.8,fs=324.15,Tr=357.76,De=.115,Hv=s=>nn(s-qi,600);function _n(s){if(s>=554&&s<wr){let t=dn(556.25,wr,s);return ti+.039*Ot(554.5,556.95,s)+(Li-ti-.039)*Math.pow(t,1.56)}if(s>=wr||s<qi){let t=dn(wr,600+qi,s<qi?s+600:s);return ti+(Li-ti)*(1-t)*(1-.816*t+.41*t*t)+.047*Ot(.896,1,t)}return s<qi+.124?ti+.047-1.04*(s-qi):s>Xi-3.1&&s<Xi?Yt(Li,ti,((s-Xi+3.1)/3.1)**2):ti-.9}function nu(s,t){for(let e=1;e<s.length;e++)if(t<=s[e][0]){let i=s[e-1],n=s[e],r=vt((t-i[0])/(n[0]-i[0])),o=s[Math.max(e-2,0)],a=s[Math.min(e+1,s.length-1)],l=n[0]-i[0];return U(...i.slice(1).map((c,h)=>{let d=h+1,u=(n[d]-o[d])/(n[0]-o[0]),f=(a[d]-i[d])/(a[0]-i[0]);return c+(n[d]-c)*r*r*(3-2*r)+l*r*(1-r)*(u*(1-r)-f*r)}))}return U(...s.at(-1).slice(1))}var x0=[[317,322.51],[324.38,329.98],[331.85,337.62]],su=(s,t)=>{let e=vt(s)*12,i=Math.floor(e),n=e-i;return t*Ei+Ei-yr*(i+n*n)+De+.024*st(n*at)};function ru(s){let t,e="N";if(s<246||s>366)return null;if(s<317){let i=dn(315.05,316.27,s),n=dn(316.27,317,s);t=U(-3.227,Ei+De+.344*(1-i*i)+.051*Math.abs(st(at*n*2))*(1-n),ei-3.11+.71*n*n)}else if(s<322.51){let i=dn(317,322.51,s);t=U(-3.227,su(i,0),ei-2.4+i*4.8)}else if(s<fs)t=nu([[322.51,-3.227,De,-15.6],[323.28,-3.264,De,-14.387],[323.84,-2.968,De,-13.727],[fs,-2.6,De,-13.58]],s);else if(s<324.38)t=U(Yt(-2.6,-2.4,dn(fs,324.38,s)),ds+De,-13.58);else if(s<329.98){let i=dn(324.38,329.98,s);t=U(-2.4+4.8*i,su(i,3),Yt(-13.58,-13.066,Ot(.077,.153,i)))}else if(s<331.85)t=nu([[329.98,2.4,6.12+De,-13.066],[330.43,2.912,6.12+De,-13.339],[331,3.33,6.12+De,-14.306],[331.85,3.45,6.12+De,-15.6]],s);else if(s<337.62){let i=dn(331.85,337.62,s);t=U(3.45,su(i,2),-15.6-4.8*i)}else if(s<343)t=nu([[337.62,3.45,4.08+De,-20.4],[338.36,3.77,4.08+De,-21.06],[339.55,4.84,4.17,-21.46],[340.48,5.26,3.176,-20.58],[341.8,5.38,.175,-18.78],[342.23,5.46,.363,-18.51],[342.75,5.53,.136,-18.31],[343,...Ge(5.598,.148,-.1).toArray()]],s);else if(s<Tr){let i=dn(343,Tr,s),n=5.598+5.402*i;t=Ge(n,.148,-.1)}else{e="O";let i=s-Tr;t=U(-.1,.148,11-1.686*(1-Math.exp(-i*.286)))}return{p:t,room:e}}var Sr,Ar=120,Bs=315,Ql=It(Ve,bt).multiply(It(kt,bt));function Wv(){let s=[It()],t=ru(Bs),e=It();for(let i=1;i<=(366-Bs)*Ar;i++){let n=Bs+i/Ar,r=ru(n);i===Math.round((fs-Bs)*Ar)&&(t.p.y+=ds),r.room!==t.room&&(t.p.sub(U(11,2.2,ei-2.2)).applyQuaternion(Ql).add(U(0,0,11)),e.premultiply(Ql));let o=r.p.clone().sub(t.p),a=n<343?kt:br(r.room,r.p),l=U().crossVectors(a,o),c=n>339.47&&n<341.87?.107:1;if(l.lengthSq()>1e-13){let h=l.length()*c/De;e.premultiply(It(l.normalize(),h)).normalize()}s.push(e.clone()),t=r}return s}function Er(s){let t=ru(s);if(!t)return null;Sr??=Wv();let e=vt((s-Bs)*Ar,0,Sr.length-1),i=Math.floor(e),n=Sr[i].clone();if(i<Sr.length-1){let r=Bs+i/Ar,o=Bs+(i+1)/Ar;r<Tr&&o>=Tr?(n.slerp(Sr[i+1].clone().premultiply(Ql.clone().invert()),e-i),s>=Tr&&n.premultiply(Ql)):n.slerp(Sr[i+1],e-i)}return{id:"lapis-6",p:t.p,q:n,room:t.room,scale:ve(s,246,249,364,366)}}var tc=class{constructor(t,e,i){this.meshes=[],this.rooms=t;for(let n of Object.values(t)){let r=new Te({uniforms:{...n.u,uBodyClip:{value:new de(0,0,0,1)}},vertexShader:n.mat.vertexShader,fragmentShader:n.mat.fragmentShader.replace("uniform float uLod;","uniform vec4 uBodyClip;uniform float uLod;").replace("if(outside(vP))discard;","if(outside(vP)||dot(vec4(vP,1.),uBodyClip)<-.00001)discard;"),side:Oe});for(let o=0;o<2;o++){let a=new Le(e,r);o&&(a.material=new Te({uniforms:{...r.uniforms,uBodyClip:{value:new de(0,0,0,1)}},vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:Oe})),a.visible=!1,a.userData.cast=!1,a.name=i,n.scene.add(a),this.meshes.push({r:n,i:o,o:a})}}}show(t,e,i=U(1,1,1)){for(let{o:l}of this.meshes)l.visible=!1;if(!t||t.scale<.001)return;let n=this.rooms[t.room],r=t.p,o=n.gates.find(l=>l.open&&l.enabled&&l.side(r)>=-1e-4&&l.side(r)<e&&l.contains(r,-e)),a=(l,c,h,d,u)=>{let{o:f}=this.meshes.find(v=>v.r===l&&v.i===c);f.layers.set(t.sheet==null?0:1+(t.sheet^(c?o.flip:0))),f.visible=!0,f.position.copy(h),f.quaternion.copy(d),f.scale.copy(i).multiplyScalar(t.scale??1);let p=f.material.uniforms.uBodyClip.value;u?p.set(u.normal.x,u.normal.y,u.normal.z,u.constant):p.set(0,0,0,1)};a(n,0,r,t.q,o?.plane),o&&a(o.out.room,1,o.point(r),o.orientation(t.q),o.out.plane)}},ec=class{constructor(t){let e=t.C,i=new Xn;i.ball(0,0,0,.048,.048,.048,Gf,64,40),this.drop=new tc(t,i.geometry(),"Drop"),this.splash=new jl(e,ti),this.r=e,this.rings=[],this.count=0}strike(t,e,i=.9){this.rings.unshift({p:t.clone(),t:e,strength:i}),this.rings.length=Math.min(4,this.rings.length),this.count++}update(t,e,i){let n=nn(t,600),r=+(t>=wr),o=_n(n),a=!i&&(n<qi+.124||n>554||n>Xi-3.1&&n<Xi),l=a?n>=554&&n<wr?Ot(554.2,556.9,n):1:0,c=1+.045*st((n>300?n-600:n)*4)+.186*ve(n,556.12,556.97,557.016,557.61);this.drop.show({p:U(be.x,o,be.z),room:"C",q:It(),sheet:r,scale:l},.062,U(.997/c**.5,c,.997/c**.5));let h=[];if(!i){let u=Hv(n);u<9&&h.push({p:be,age:u,strength:1.32});let f=n-Xi;f>=0&&f<9&&h.push({p:be,age:f,strength:2.17}),n>554&&n<567&&h.push({p:be,age:n-555.6,strength:.41})}for(let u of this.rings)e-u.t<8&&h.push({...u,age:e-u.t});this.r.u.uDrop.value.forEach((u,f)=>{let p=h[f];p?u.set(p.p.x,p.p.z,p.age,p.strength):u.set(0,0,-1,0)});let d=h.find(u=>u.age>=0&&u.age<.74&&u.strength>.52);this.splash.step(d,o,be,a&&n>556.17&&n<557.236?n:0)}};function qv(s,t,e,i){let n=U(1,0,0).applyQuaternion(t.q),r=e.clone().lerp(U(0,1,0).applyQuaternion(t.q),Math.min(1,Math.max(0,(Math.abs(i.dot(e))-.38)/.42))).normalize(),o=[[.196,-.282,.146],[.146,-.251,-.137],[.036,-.304,0],[.274,.178,.199],[.274,.178,-.199],[.021,.317,.031]];t:for(let[a,l,c]of o){let h=t.p.clone().addScaledVector(i,a).addScaledVector(r,l).addScaledVector(n,c);for(let u of s.gates){if(!u.enabled)continue;let f=u.side(t.p),p=u.side(h);if(f*p>0||Math.abs(f)>1||!u.contains(h,-.5))continue;let v=f>=0?1:-1;h.addScaledVector(u.n,v*Math.min(.016,Math.abs(f))-p)}if(h.distanceTo(t.p)<.226||s.id==="C"&&Math.abs(h.x)<3.4&&Math.abs(h.z)<5.1&&h.y<ti+.036)continue;let d=t.p.clone();for(let u=1;u<=8;u++){let f=t.p.clone().lerp(h,u/8);if(xr(s,f,d,.028+(.118-.028)*u/8,!1))continue t;d.copy(f)}return h}return null}var ic=class{constructor(t,e,i){let n=new Xn;Jf(n,De),this.visual=new tc(t,n.geometry(),"Lapis • VI"),this.rooms=t,this.water=e,this.audio=i,this.body=null,this.crossings=[],this.elapsed=0}film(t){this.present(Er(t))}present(t){for(let e of Object.values(this.rooms))e.u.uBall.value.set(1e4,0,0);if(t){let e=this.rooms[t.room].u;e.uBall.value.copy(t.p),e.uBallInv.value.setFromMatrix4(new Rt().makeRotationFromQuaternion(t.q)).transpose()}this.visual.show(t,De)}launch(t){let e=this.rooms[t.room],i=br(e.id,t.p),n=U(0,0,-1).applyQuaternion(t.q),r=qv(e,t,i,n);if(!r)return null;let o=n.dot(i);o<-.34&&n.addScaledVector(i,-.34-o).normalize();let a=this.body={id:"lapis-6",room:e.id,sheet:t.sheet||0,p:r,q:It(),v:n.multiplyScalar(3.66),scale:1,wet:!1,rests:!1};return this.crossings=[],this.elapsed=0,this.present(a),a}reset(){this.body=null,this.crossings=[],this.present(null)}step(t,e){if(!this.body||this.body.rests)return;this.elapsed+=t;let i=Math.max(1,Math.ceil(t*144)),n=t/i;for(let r=0;r<i;r++)this.move(n,e);this.present(this.body)}move(t,e){let i=this.body,n=this.rooms[i.room],r=br(n.id,i.p);i.v.addScaledVector(r,-7.6*t);let o=i.p.clone().addScaledVector(i.v,t),a=Mo(n,i.p,o,.016);if(a){let p=a.gate;o=p.point(o).addScaledVector(p.out.n,1e-4),i.p=p.point(i.p),i.v=p.direction(i.v),i.q=p.orientation(i.q),i.room=p.out.room.id,i.sheet^=p.flip,r=p.direction(r),n=p.out.room,this.crossings.push(p.id)}let l=0;if(n.id==="C"){let p=Math.abs(o.x)<3.303&&Math.abs(o.z)<5.033;if(l=p?-.541:0,p&&o.z<-4.135&&Math.abs(o.x)<1.367&&(l=-.405+.086*vt(Math.floor((-o.z-4.271)/.176),0,3)),o.z>7.245&&o.z<12.68&&o.x>-7.99&&o.x<6.9&&i.p.y>5.61&&(l=5.65),o.x>-7.7&&o.x<-5.46&&o.z>=-4.6&&o.z<7.27){let v=Math.ceil((o.z+4.6)/.349)*5.65/34;v<i.p.y+.15&&(l=v)}p&&o.y<ti+De&&!i.wet&&(i.wet=!0,this.water.strike(o,e,1.71),this.audio?.fx("water",n.id,o,.79),i.v.multiplyScalar(.57))}else n.id==="N"?l=Zl(o,i.p.y):n.id==="O"&&(l=Po(o.x,o.z));let h=r.z>.001?o.clone().sub(Ge(o.x,.016)).dot(r):o.y-l,d=i.v.dot(r);if(i.contact=h<De+.021,h<De){o.addScaledVector(r,De-h),d<-.61&&!i.wet&&this.audio?.fx("strike",n.id,o,Math.min(.9,-d*.126)),d<0&&i.v.addScaledVector(r,-d*(Math.abs(d)<.39?1:1.43));let p=r.clone().multiplyScalar(i.v.dot(r));i.v.sub(p).multiplyScalar(Math.exp(-(i.wet?2.8:.981)*t)).add(p),i.v.length()<.047&&this.elapsed>.7&&(i.rests=!0,i.v.set(0,0,0))}for(let p of n.gates){let v=p.side(i.p),m=p.side(o);if(p.contains(o,-De)&&(v<=-.055||!p.open)&&Math.abs(m)<De){let g=v<0?-1:1;o.addScaledVector(p.n,De*g-m),i.v.addScaledVector(p.n,-1.52*i.v.dot(p.n))}}let u=Dl(n,o,i.p,De,i.v);u>0&&(i.contact=!0),u>0&&d<0&&h>=De&&i.v.dot(r)>=-1e-5&&u<.4&&(i.v.multiplyScalar(Math.exp(-.981*t)),this.elapsed>.7&&i.v.length()<.046&&(i.rests=!0,i.v.set(0,0,0))),u>.84&&!i.wet&&e-(i.lastStrike??-1/0)>.057&&(this.audio?.fx("strike",n.id,o,Math.min(.65,u*.121)),i.lastStrike=e);let f=U().crossVectors(r,i.v);f.lengthSq()>1e-6&&i.q.premultiply(It(f.clone().normalize(),f.length()*t/De)),i.p.copy(o)}};var Cr=U(1.054,.139,-2.218),Rr=U(.182,.21,-3.969),Pr=46.3,rc={room:"C",p:U(-3.02,1.286,4.575),q:fn([-3.02,1.286,4.575],[.52,2.462,-4.77]),fov:58,focus:9};var nc=s=>new Pe().setFromRotationMatrix(s);function Xv(s,t,e){let i=t.t-s.t,n=vt((e-s.t)/i),r=n*n*(3-2*n);return s.v.map((o,a)=>Yt(o,t.v[a],r)+n*(1-n)*i*(s.d[a]*(1-n)-t.d[a]*n))}function Yv(s){s.forEach((t,e)=>{let i=s[Math.max(0,e-1)],n=s[Math.min(s.length-1,e+1)];t.d=t.v.map((r,o)=>{if(i===t||n===t||t.still)return 0;let a=(r-i.v[o])/(t.t-i.t),l=(n.v[o]-r)/(n.t-t.t);return a*l<=0?0:2*a*l/(a+l)})})}var sc=class{constructor(t){this.g=t;let e={time:0,room:"C",m:new Rt,back:new Rt,rot:It(),id:"pool"};this.charts=[e],this.keys=[];let i=this.keys,n=(c,h,d,u=52,f=kt,p=!1)=>{let v=bi(h),m=bi(d),g=v.distanceTo(m),_=nc(e.m).multiply(fn(v,m,f)),M=i.at(-1);if(M&&M.t>=c)throw Error("Nonmonotone camera key "+c);M&&_.dot(M.q)<0&&_.set(-_.x,-_.y,-_.z,-_.w),i.push({t:c,q:_,still:p,v:[...v.applyMatrix4(e.m).toArray(),..._.toArray(),u,g]})},r=(c,h,d,u,f,p,v=kt)=>{let m=t[h];if(e.room!==m.room.id)throw Error("Incorrect chart "+h);n(c,U(d,u,0).applyMatrix4(m.m),f,p,v);let g=e.m.clone().multiply(m.out.map),_=g.clone().invert();e={time:c,m:g,back:_,rot:nc(_),room:m.out.room.id,id:h},this.charts.push(e)};n(0,Cr,Rr,Pr,kt,!0),n(1.6,Cr,Rr,Pr,kt,!0),n(4.98,[.724,.166,-2.846],[.18,-.067,-4.525],43),n(8.77,[-.021,.237,-3.963],[-.247,-.024,-5.059],39),n(12.36,[-.428,.145,-4.681],[-.205,-.038,-5.114],36),n(15.61,[-.733,.105,-4.447],[-.124,-.017,-5.086],36),n(21.53,[-1.852,.337,-2.882],[-1.44,.404,-4.18],44),n(25.6,[-2.021,.8,-3.46],[-1.5,.781,-4.13],43),n(29.21,[-1.143,.939,-3.272],[-1.5,.794,-4.12],39),n(34.12,[-.325,1.027,-2.338],[-.769,.833,-4.666],47),n(38.6,[.781,1.16,-2.676],[3.913,1.69,-5.19],49),n(43.6,[2.931,1.39,-3.234],[4.199,1.36,-4.682],46),n(47.32,[3.86,1.579,-4.231],[4.221,1.514,-4.634],40),n(51.43,[3.534,1.919,-3.676],[4.172,1.978,-4.568],45),n(56.2,[2.836,1.985,-.764],[3.092,2.323,-5.38],54),n(60,[1.536,1.531,2.13],[.448,2.181,-6.921],56),n(65,[.716,2.103,2.559],[-.441,2.432,-7.57],55),n(70.93,[-.44,5.388,-.58],[.03,1.016,-6.73],58),n(73.96,[-.27,5.779,-.908],[.162,1.204,-6.024],58),n(77.9,[.66,5.65,-1.19],[.27,1.516,-6.54],59),n(83.55,[-1.851,4.349,-2.44],[.396,1.73,-7.8],56),n(89.5,[-1.418,3.044,-4.862],[.07,1.07,-8.38],54),n(94.1,[.578,2.197,-5.945],[.37,.347,-10.12],55),n(98,[.648,1.76,-6.882],[.174,-.477,-11.5],54),r(101,"threshold",.326,1.636,[-.167,-1.395,-13.51],55),n(103.4,[.138,7.254,7.585],[.05,.962,-4.549],56),n(107.26,[-.636,7.543,6.557],[-.294,.424,-7.5],61),n(111.37,[-1.187,7.346,6.179],[-4.511,6.33,6.73],59),n(114.92,[-.289,7.386,6.254],[-.022,7.815,8.323],56),n(117.46,[.873,7.674,6.332],[1.827,7.941,8.301],56),n(120.52,[2.139,7.269,5.622],[4.129,6.059,5.524],58),n(122.66,[2.96,6.283,3.448],[4.445,5.77,-4.59],58),n(126.53,[5.973,3.978,-3.415],[4.425,3.22,-5],55),n(129.9,[4.63,1.853,-6.837],[4.478,1.656,-5.91],56);let o=(c,h,d,u=1.896,f=.28,p=60)=>{let v=U(fe.x+u*st(h),d,fe.z+u*_t(h)),m=U(fe.x+_t(h)*f,d+.17,fe.z-st(h)*f);n(c,v,m,p)};o(132.22,-2.85,1.732,1.466,.16),o(137.51,-2.19,1.701,1.36,.479,65),o(141.87,-1.604,1.393,1.733,.724,66),o(146.25,-1.03,1.601,1.741,.79,66),o(150.87,-.3,1.719,1.396,.28,57),o(154.86,.388,1.856,1.844,.686,63),o(159.02,1.145,2.238,2.462,.529,67),o(162.61,1.273,2.719,2.727,.086,67),o(167.98,.427,2.042,2.071,-.537,63),o(172.21,-.446,1.533,1.659,-.669,63),o(176.85,-1.491,1.48,1.612,-.54,61),o(181.59,-2.527,2.084,1.333,-.243,57),o(183.82,-2.868,2.5,1.44,-.097,57),n(187.38,[5.954,2.291,-6.342],[6.08,1.758,.78],52),n(192.88,[6.37,1.343,-3.529],[6.37,1.453,1.9],40),n(196.28,[6.365,1.212,-2.28],[6.366,1.514,2.41],38),n(200,[6.566,1.451,-1.977],[6.368,1.485,1.442],42),n(204.44,[7.522,1.766,-1.573],[11.79,1.365,1.994],55),n(206.78,[9.398,1.637,-1.463],[12.277,1.515,2.057],59),n(209.57,[9.872,1.43,1.331],[12.162,1.497,2.091],57),n(214.41,[10.488,1.29,3.935],[12.19,1.454,2.1],59),n(218.67,[12.231,1.652,4.071],[12.436,1.434,2.83],57),n(221.72,[12.95,1.794,3.693],[12.67,1.69,2.803],61),n(225,[12.972,1.653,2.128],[12.612,1.58,1.809],67),n(228.12,[12.968,1.397,.414],[12.648,1.482,1.382],64),n(231.22,[11.924,1.135,.089],[12.442,1.24,1.253],60),n(235.5,[9.808,1.635,.477],[12.215,1.462,2.28],62),n(239.93,[9.69,1.742,2.437],[12.15,1.469,2.159],61),n(243.46,[9.652,1.712,4.37],[12.256,1.46,2.231],55),n(246.7,[10.515,1.61,3.687],[13.13,1.537,1.411],61),r(250,"cabinet",.249,1.467,[18.92,1.85,-3.71],58),n(253.37,[.275,1.483,34.766],[-.194,2.937,10.49],63),n(257.41,[1.778,2.183,31.7],[-.862,12.69,5.727],68),n(263.84,[3.478,5.063,19.81],[-3.331,7.628,1.049],64),n(269.86,[-1.14,4.88,6.79],[-.881,1.139,-9.339],58),n(275.46,[-5.734,3.268,-6.711],[-2.14,2.58,-17.87],59),n(278.16,[-4.262,1.51,-12.316],[-3.596,.396,-15.985],56);let a=(c,h,d,u,f,p,v,m,g=57)=>n(c,Vh(h,d,u,f),Vh(h,p,v,m),g);for(let c=0;c<4;c++){let h=280+c*8;a(h,c,-3.613,1.548,3.38,-3.569,c?2.198:.77,-1.555,58),a(h+2.368,c,-3.526,2.119,1.072,-3.58,2.711,-2.6,59),a(h+5.02,c,-3.525,3.294,-1.763,-3.434,3.366,-4.859,58),c<3?a(h+6.812,c,-3.626,3.582,-3.232,-2.177,3.353,-4.725,59):a(h+6.77,c,-3.554,3.587,-2.106,-3.56,3.398,-3.68,59)}r(311.43,"crown",-.041,1.548,[-5.643,9.193,-15.55],59),n(312.63,[-3.465,1.557,-14.406],[-4.125,.95,-15.457],55),n(314.08,[-3.874,1.036,-14.715],[-3.611,.216,-15.967],49),n(316.24,[-3.943,1.573,-15.141],[-3.227,2.464,-20.818],44),n(317.59,[-3.937,1.22,-15.274],[-3.22,2.08,-19.64],45),n(320.54,[-3.966,1.299,-16.538],[-3.24,1.151,-17.141],48),n(322.36,[-4.18,.979,-16.12],[-3.248,.298,-15.803],55),n(324.146,[-3.655,.628,-14.182],[-2.531,.155,-13.636],56),n(325.74,[-3.636,1.237,-12.125],[-1.259,.746,-13.583],64),n(327.22,[-2.528,2.275,-10.836],[.048,6.539,-13.027],45),n(328.55,[-.857,3.671,-10.871],[1.254,6.801,-13.165],34),n(329.79,[.975,5.296,-10.628],[2.393,6.48,-13.06],43),n(331.91,[4.464,7.665,-11.723],[3.35,6,-15.39],59),n(333.48,[5.865,7.883,-13.536],[3.465,5.697,-16.644],54),n(336.96,[5.085,6.358,-16.771],[3.45,4.645,-20.237],51),n(340.054,[6.528,5.459,-18.792],[4.979,3.72,-20.957],54),n(342.58,[5.736,2.456,-16.752],[5.52,.405,-18.4],61),n(345.68,[4.969,1.094,-17.716],[6.725,.416,-18.533],58);for(let[c,h,d,u,f]of[[348,5.69,1.331,.102,.581],[351.5,7.123,1.54,-.08,.751],[354.73,8.59,1.386,-.148,.719],[357,9.768,1.523,.156,.566]])n(c,Ge(h,d,u),Ge(h+2.32,f),60,U(0,_t(Wi(h)),st(Wi(h))));r(359.41,"hinge",.07,1.514,Ge(14,1.403),59,Ve),n(361,[.131,1.721,9.858],[0,3.978,0],59),n(365.42,[-2.239,2.915,7.919],[.04,4.739,0],63),n(371.08,[-5.95,4.999,5.427],[0,4.653,0],61),n(375.96,[-6.288,9.551,4.667],[0,3.971,0],61),n(381.2,[-.554,10.828,4.099],[0,.707,0],55),n(386.16,[.126,10.898,3.871],[0,.587,0],54),n(391.74,[5.014,8.096,6.84],[.092,4.883,0],56),n(396.26,[5.53,4.141,2.657],[0,4.858,0],61),n(399.93,[6.612,3.807,1.037],[0,4.92,0],55),n(404.87,[6.72,4.098,-3.831],[0,4.98,0],61),n(410.84,[3.123,6.375,-6.113],[0,4.61,0],62),n(416.57,[-1.556,4.394,-6.994],[0,4.617,0],59),n(423.39,[-4.889,2.631,-3.219],[0,4.657,0],63),n(428.65,[-5.891,1.788,.72],[0,3.78,0],66),n(433.41,[-6.332,2.698,1.621],[.416,4.033,-.096],61),n(438.32,[-5.7,3.145,-3.879],[-.427,3.56,-8.984],60),n(442.24,[-1.766,2.779,-6.767],[.027,3.18,-9.683],57),r(445,"iris",.006,2.273,[.227,4.307,-14],61),n(449,[-1.66,3.371,11.29],[-2.063,7.219,-.821],67),n(453.2,[-6.51,4.279,9.028],[-5.651,4.629,-.47],67),n(457.18,[-7.168,2.848,4.853],[-5.177,1.986,.416],57),n(461,[-4.885,1.308,2.811],eu(461),49);let l=[[.03,-5.162,1.551,2.548],[.1,-5.452,4.12,2.948],[.18,-5.28,8.437,4.837],[.258,-3.363,11.193,4.676],[.332,.214,12.635,5.988],[.42,2.982,10.973,4.189],[.506,2.077,9.648,5.498],[.6,1.867,7.643,8.645],[.659,1.082,6.231,8.868],[.729,.017,5.507,8.936],[.82,-2.817,3.911,8.791],[.899,-5.539,2.024,7.991],[.955,-5.533,1.641,5.622],[1,-4.909,1.468,3.758]];for(let[c,h,d,u]of l){let f=.5-st(Math.asin(1-2*c)/3),p=461+40*f;n(p,[h,d,u],eu(p),c<.15?48:53)}n(505.25,[-8.614,5.21,12.314],[-3.19,4.68,.66],58),n(511.6,[-25.573,16.081,35.755],[-.482,.052,-1.75],59),n(516.22,[-30.311,24.962,38.444],[1.15,.608,-1.55],54),n(520.48,[-25.44,18.533,34.815],[.688,.941,-1.774],58),n(525.5,[-9.654,6.179,9.004],[-9.063,2.407,-7.377],56),n(529.6,[-9.011,2.344,-3.38],[-8.927,2.021,-12.162],53),n(532.4,[-8.887,1.638,-9.337],[-8.94,1.367,-14.981],52),r(534.5,"latch",.006,1.57,[-8.812,1.364,-16.963],55),n(537.3,[-4.514,1.368,8.566],[-1.208,1.141,-2.657],57),n(541.86,[-1.518,1.307,4.373],[-.544,.753,-4.185],51),n(546.62,[.831,.424,-.225],[-1.355,.776,-4.07],44),n(550.29,Cr,Rr,Pr,kt,!0),n(553.63,Cr,Rr,Pr,kt,!0),n(555.81,[.858,.093,-2.771],[.482,-.056,-3.867],39),n(558.01,[.771,.19,-3.164],[.48,_n(558.01),-3.87],43),n(561.53,[.113,1.222,-2.537],[.48,_n(561.53),-3.87],52),n(566.86,[-.827,4.122,-2.597],[.48,_n(566.86),-3.87],56),n(572.08,[.126,8.591,-2.517],[.48,_n(572.08),-3.87],53),n(575.69,[.491,11.92,-3.541],[.48,_n(575.69),-3.87],54),r(578.37,"oculus",0,2.44,[.48,17.23,-3.87],54,Ve),n(581.03,[.484,12.923,-4.326],[.48,_n(581.03),-3.87],53),n(586.9,[1.783,7.973,-4.092],[.48,_n(586.9),-3.87],55),n(591.22,[2.119,4.639,-2.692],[.48,_n(591.22),-3.87],49),n(595.72,[1.353,1.347,-2.18],[.48,_n(595.72),-3.87],45),n(598.76,Cr,Rr,Pr,kt,!0),n(600,Cr,Rr,Pr,kt,!0),Yv(i)}gentlePose(t){let e=this.pose(t),i=this.charts.findLast(f=>f.time<=t),n=nc(i.m).multiply(e.q),r=[0,0,0,0],o=2.22+.67*ve(t,211,216,232,239)+.85*ve(t,312,319,340,345);for(let f=-6;f<=6;f++){let p=f/7,v=vt(t+o*p,0,600),m=f?this.pose(v):e,g=this.charts.findLast(y=>y.time<=v),_=nc(g.m).multiply(m.q),M=(1+Math.cos(at*p))*(n.dot(_)<0?-1:1);r[0]+=M*_.x,r[1]+=M*_.y,r[2]+=M*_.z,r[3]+=M*_.w}let a=new Pe().fromArray(r).normalize().premultiply(i.rot),l=t<359.41?Wi(e.p.x)*Ot(343.25,347.52,t):0,c=U(0,_t(l),st(l)).applyQuaternion(a.clone().invert()),h=Math.atan2(c.x,c.y),d=(1-Ot(.84,.973,Math.abs(c.z)))*(1-Ot(1.39,2.21,Math.abs(h)));a.multiply(It(Ve,-h*d));let u=Ot(1.4,4.2,t)*(1-ve(t,547,550,554,556))*(1-Ot(596,598.58,t));return e.q.slerp(a,u),e.fov+=vt(7.5-.188*(e.fov-39),2.21,7.5),e}pose(t){t=vt(t,0,600);let e=vt(this.keys.findLastIndex(h=>h.t<=t),0,this.keys.length-2),i=this.charts.findLast(h=>h.time<=t),n=Xv(this.keys[e],this.keys[e+1],t),r=U(...n.slice(0,3)).applyMatrix4(i.back),o=new Pe().fromArray(n,3).normalize().premultiply(i.rot),a=(h,d=1,u=kt)=>{o.slerp(fn(r,h,u),d),n[8]=Yt(n[8],r.distanceTo(h),d)},l=()=>{let h=U(),d=0;for(let u=-6;u<=6;u++){let f=t+u*.055,p=1+_t(at*u/7),v=Er(f),m=v.p;f>=fs&&t<fs&&(m=this.g.crown.point(m)),v.room==="O"&&i.room==="N"&&(m=this.g.plinth.point(m)),h.addScaledVector(m,p),d+=p}return h.multiplyScalar(1/d)};if(t>314.73&&t<fs&&a(l(),ve(t,314.73,316.34,323.35,324.15)*.84),t>325.56&&t<344.54&&a(l(),ve(t,325.56,327.69,342.3,344.54)*.8),t>346&&t<357.76){let h=Wi(r.x);a(l(),ve(t,346,348.9,356.12,357.76)*.59,U(0,_t(h),st(h)))}if(t>460.42&&t<501.5){let h=Lo(t),d=U();for(let u=-4;u<=4;u++)d.add($l.getPointAt(vt(h+.00296*u)));d.multiplyScalar(1/9).applyMatrix4(Kl(0,Os(t))),a(d,ve(t,460.42,462.86,499.32,501.5)*.842)}let c=t<132||t>184?-at:Fs(r);return{room:i.room,p:r,q:o,fov:n[7],focus:n[8],bearing:c,t,chart:i.id,sheet:+(i.id==="oculus")}}};var ms=s=>({...s,p:s.p.clone(),q:s.q.clone()}),ps=s=>br(s.room,s.p),Ir=(s,t)=>s==="N"&&t.x>4.706&&t.x<=11.37&&Math.abs(t.z-ei)<2.937&&t.y<5.18;function oc(s,t,e=0){if(s==="C"){if(t.z>=7.245&&t.z<12.702&&t.x>-7.99&&t.x<6.917&&e>3.57)return 5.65;if(t.x>=-7.689&&t.x<=-5.452&&t.z>=-4.598&&t.z<7.363){let i=vt((t.z+4.598)/11.835)*5.65;if(i<=e+.62)return i}}else{if(s==="N")return Zl(t,e);if(s==="O")return Po(t.x,t.z)}return 0}function Zv(s,t,e,i=.104){let n=s.id;if(n==="C")t.x=vt(t.x,-12.963,13.077),t.z=vt(t.z,-15.237,15.235),t.y=vt(t.y,Math.abs(t.x)<3.32&&Math.abs(t.z)<5.052?ti+.048:.047,18.17);else if(n==="N")t.x=vt(t.x,-15.076,15.076),t.z=vt(t.z,-43.131,39.299),t.y=vt(t.y,.044,26.3);else if(n==="O"){let r=Math.hypot(t.x,t.z),o=11.84;r>o&&(t.x*=o/r,t.z*=o/r),t.y=vt(t.y,Po(t.x,t.z)+.045,18.43)}else n==="F"?(t.x=vt(t.x,-41,41),t.z=vt(t.z,-36,46),t.y=vt(t.y,-24.6,37.95)):(t.x=vt(t.x,-2.732,2.732),t.z=vt(t.z,-2.96,2.96),t.y=vt(t.y,.044,4.375));for(let r of s.gates){if(!r.enabled)continue;let o=r.side(e),a=r.side(t);if(r.swing&&o>=1.149999&&a<1.15&&r.contains(t,-.08)){t.addScaledVector(r.n,1.15-a);continue}Math.abs(a)>i+.001||!r.contains(t,-.017)||(o>=-1e-6?(!r.open||!r.contains(t,.035))&&a<o&&t.addScaledVector(r.n,Math.min(i,o)-a):a>o&&t.addScaledVector(r.n,Math.max(-i,o)-a))}return t}function v0(s){let{p:t,room:e}=s;if(Ir(e,t))return vt(t.clone().sub(Ge(t.x,0)).dot(ps(s)),.065,3.96);let i=oc(e,t,t.y-1.44);return vt(t.y-i,.065,24)}function Jv(s,t,e,i){if(s!=="C"&&s!=="N"||s==="N"&&(Ir(s,t)||Ir(s,e)))return;let n=t.y-i,r=oc(s,t,n+.124);if(r<.61||Math.abs(n-r)>.66)return;let o=l=>r-oc(s,l,r+.124)<.61;if(o(e))return;let a=e.z;e.z=t.z,!o(e)&&(e.z=a,e.x=t.x,o(e)||(e.z=t.z))}function Kv(s,t,e,i,n={}){let r=e[s.room],o=s.p.clone(),a=ps(s),l=o.clone().add(t);if(Ir(r.id,l)&&Ir(r.id,o)){let u=It(oe,Wi(l.x)-Wi(o.x)),f=U(l.x,2.2,ei);l.sub(f).applyQuaternion(u).add(f),s.q.premultiply(u),i.applyQuaternion(u)}let c=Mo(r,o,l,.031);if(c){let u=c.gate;return s.p.copy(u.point(l)).addScaledVector(u.out.n,2e-5),s.q.premultiply(u.rot),s.room=u.out.room.id,s.sheet^=u.flip,i.applyQuaternion(u.rot),u}let h=n.radius||.061;Zv(r,l,o,h);let d=n.walking?a.clone().multiplyScalar(.693):null;return Dl(r,l,o,h,null,d),n.walking&&Jv(r.id,o,l,n.stand||1.575),s.p.copy(l),null}var ac=class{constructor(t,e,i){this.rooms=t,this.pose=ms(e),this.place=ms(e),this.listener=i,this.vel=U(),this.up=ps(e),this.pace=0,this.y=v0(e),this.lifted=!1,this.wheel=0,this.pointer=[0,0],this.gates=[],this.data=[],this.atlas=new Rt,this.record(!0),this.order=e.bearing??-at,this.bearing=Fs(e.p),this.pose.rowBits=e.rowBits??t.C.rows.reduce((n,r,o)=>n|(this.order>r.theta?1<<o:0),0),this.walking=Math.abs(this.y-1.54)<.4}record(t=!1){let{p:e,q:i,room:n,fov:r}=this.pose,o=this.data.at(-1),a=this.listener?.hinge?.()??0;if(!t&&o&&o.room===n&&o.p.distanceTo(e)<(this.inspect?.015:.123)&&o.q.angleTo(i)<(this.inspect?.037:.109)&&Math.abs(o.fov-r)<2.4&&Math.abs(o.hinge-a)<.023)return;if(!t&&!this.inspect&&o&&o.length>(this.repeated?3.2:38)){let u=this.data.findIndex(f=>f.room===n&&f.length<o.length-(this.repeated?2.65:19)&&f.p.distanceToSquared(e)<.006084&&f.rowBits===this.pose.rowBits&&(f.sheet??0)===(this.pose.sheet??0)&&Math.abs(f.fov-r)<4&&Math.abs(f.hinge-a)<.012&&f.q.angleTo(i)<.128&&!this.rooms[n].gates.some(p=>p.side(e)*p.side(f.p)<0&&p.contains(e,-.2)));u>=0&&(this.repeated=!0,this.data.length=u+1,o=this.data[u],this.atlas=o.atlas)}let l=o?o.length:0,c=this.atlas,h=e.clone().applyMatrix4(c),d=new Pe().setFromRotationMatrix(c).multiply(i);o&&(l+=h.distanceTo(o.eye)+d.angleTo(o.look)*.72+Math.abs(r-o.fov)*.009+Math.abs(o.hinge-a)*5.8),this.data.push({...ms(this.pose),eye:h,look:d,length:l,atlas:c,hinge:a,gateN:this.gates.length}),this.data.length>(this.simplifyAt||5600)&&(this.data=this.data.filter((u,f,p)=>{if(f%2===0||f===p.length-1)return!0;let v=p[f-1],m=p[f+1];if(u.atlas!==v.atlas||u.atlas!==m.atlas||u.rowBits!==v.rowBits||u.rowBits!==m.rowBits)return!0;let g=(u.length-v.length)/Math.max(1e-6,m.length-v.length);return v.p.clone().lerp(m.p,g).distanceToSquared(u.p)>.013**2||Math.abs(Yt(v.hinge,m.hinge,g)-u.hinge)>.022||Math.abs(Yt(v.fov,m.fov,g)-u.fov)>.55||v.q.clone().slerp(m.q,g).angleTo(u.q)>.032}),this.simplifyAt=Math.max(5600,this.data.length+1350))}look(t,e){this.pointer[0]+=t,this.pointer[1]+=e}zoom(t){this.inspect=null,this.pose.fov=vt(this.pose.fov+t,19,86)}floor(){this.inspect=null,this.walking=!0,this.y=1.575,this.lifted=!1,this.snap=!0}frame(t,e,i=!1){if(this.inspect)if(e.lift||e.forward||e.side||e.pan||e.tilt||this.pointer[0]||this.pointer[1])this.inspect=null;else return this.inspect.frame(this,t,i);let n=this.pose,r=n.p,o=n.q;e.lift||(this.liftSign=1);let a=ps(n),l=(i?.00174:.00246)*n.fov/55,c=-this.pointer[0]*l+(e.pan||0)*t*(i?.71:1.22),h=-this.pointer[1]*l+(e.tilt||0)*t*(i?.54:1.02);if(this.pointer=[0,0],c&&o.premultiply(It(a,c)),h){let y=Math.asin(vt(U(0,0,-1).applyQuaternion(o).dot(a),-1,1));o.multiply(It(oe,vt(y+h,-1.558,1.558)-y))}let d=U(0,0,-1).applyQuaternion(o),u=U().crossVectors(d,a);u.lengthSq()<1e-6&&(u=oe.clone().applyQuaternion(o)),u.normalize();let f=U().crossVectors(a,u).normalize(),v=(e.slow?.413:i?1.34:e.fast?5.33:2.36)*(.23+.77*Ot(20,43,n.fov)),m=U().addScaledVector(f,e.forward||0).addScaledVector(u,e.side||0).addScaledVector(a,(e.lift||0)*(this.liftSign||1));!this.walking&&n.room==="F"&&m.addScaledVector(a,(e.forward||0)*d.dot(a));let g=m.lengthSq()>1e-5;e.lift&&(this.walking=!1,this.lifted=!0,this.snap=!1),m.clampLength(0,1).multiplyScalar(v);let _=Math.ceil(Math.max(.009,t)*102),M=t/_;for(let y=0;y<_;y++){this.vel.lerp(m,1-Math.exp(-M*(i?7:15.6)));let T=this.vel.length()*M;if(T<2e-6&&!this.snap)continue;let A=this.vel.clone().multiplyScalar(M);if(this.walking&&n.room!=="F"){let I=ps(n),O=Ir(n.room,r)?r.clone().sub(Ge(r.x,0)).dot(I):r.y-oc(n.room,r,r.y-this.y+.124),R=vt(this.y-O,-1.86*M,1.86*M);A.addScaledVector(I,R),Math.abs(O-this.y)<.008&&(this.snap=!1)}if(A.lengthSq()<1e-13)continue;let x=r.x,b=r.y,P=r.z,E=Kv(n,A,this.rooms,this.vel,{walking:this.walking&&this.y>1.18&&this.y<1.96,stand:this.y});if(E&&(m.applyQuaternion(E.rot),this.gates.push(E.id),this.atlas=this.atlas.clone().multiply(E.out.map),this.record(!0),this.listener?.cross?.(E),E.id==="oculus"&&(this.walking=!1,this.lifted=!0,this.liftSign=-(this.liftSign||1))),n.room==="C"&&n.p.distanceTo(fe)<5.16){let I=Fs(n.p),D=xo(I-this.bearing);if(Math.abs(D)<.3){for(let[O,R]of this.rooms.C.rows.entries()){let B=xo(R.theta-this.bearing);B>=0&&B<D&&(n.rowBits|=1<<O),B<0&&B>=D&&(n.rowBits&=~(1<<O))}this.order=vt(this.order+D,-at,at),n.bearing=this.order}this.bearing=I}else this.bearing=Fs(n.p);this.pace+=E?T:Math.hypot(r.x-x,r.y-b,r.z-P),this.pace>.848&&this.walking&&(this.pace-=.848,this.listener?.step?.(n))}if(g&&Math.abs(d.dot(ps(n)))<.983){d=U(0,0,-1).applyQuaternion(o);let y=fn(r,r.clone().add(d),ps(n));o.slerp(y,1-Math.exp(-t*(i?3.9:2.36)))}return this.record(),n}branch(t){let{eye:e,look:i,length:n,atlas:r,gateN:o,hinge:a,...l}=t;return this.pose=ms(l),this.atlas=r,this.gates.length=o,this.data.length=this.unwoundIndex+1,this.inspect=null,this.vel.set(0,0,0),this.pointer=[0,0],this.up=ps(this.pose),this.y=v0(this.pose),this.walking=Math.abs(this.y-1.54)<.4,this.snap=!1,this.lifted=!1,this.liftSign=1,this.order=l.bearing??-at,this.bearing=Fs(l.p),this.record(!0),this.pose}returnToFilm(t=!1,e=0){return this.record(!0),this.clock=0,this.length=this.data.at(-1).length,this.duration=Math.max(e,this.length<.02?0:vt(this.length/(t?2.86:5.42),.59,t?31:17.5)),this.duration}unwind(t){if(this.clock+=t,!this.duration||this.clock>=this.duration)return null;let e=this.length*(1-Ot(0,this.duration,this.clock)),i=vt(this.data.findLastIndex(d=>d.length<=e),0,this.data.length-2);this.unwoundIndex=i;let n=this.data[i],r=this.data[i+1],o=vt((e-n.length)/Math.max(1e-6,r.length-n.length)),a=n.eye.clone().lerp(r.eye,o),l=n.look.clone().slerp(r.look,o),c=n;if(n.atlas!==r.atlas){let d=a.clone().applyMatrix4(n.atlas.clone().invert());Mo(this.rooms[n.room],n.p,d,0)&&(c=r)}let h=c.atlas.clone().invert();return{...c,p:a.applyMatrix4(h),q:l.premultiply(new Pe().setFromRotationMatrix(h)),hinge:Yt(n.hinge,r.hinge,o),fov:Yt(n.fov,r.fov,o),bearing:Yt(n.bearing||0,r.bearing||0,o),focus:Yt(n.focus||4,r.focus||4,o)}}};var Do=[["register",119.6,.64],["nave",224.75,.69],["section",355.6,.85],["atlas",446,.61]],_0=["water","heel","strike","pivot","roll","leaf","string","masonry","air",...Do.map(s=>s[0])],y0={water:.36,heel:.084,strike:.06,pivot:.034,masonry:.182,leaf:1.27,roll:.287},Lr=[50,57,64,71];function b0(){let s=[],t=(l,c,h=1,d={})=>s.push({t:l,name:c,gain:h,...d}),e=(l,c,h=.081,d="felt",u=5,f={})=>t(l,d,h,{n:c,dur:u,music:!0,...f}),i=(l,c,h,d,u=1,f={})=>t(l,c,u,{room:h,p:d,...f}),n=Ii(8784);for(let[l,c,h]of Do)t(c,l,h,{music:!0,bed:!0});for(let l of[qi,Xi])i(l,"water","C",be,1.04,{direct:!0});i(Xi+.031,"water","C",be,.58,{via:"threshold",filter:4050,duplicate:!0}),i(24.47,"pivot","C",pn.clone().setY(1.16),.87),i(33.153,"string","C",fe,.237,{music:!0,rate:.71}),e(7.4,50,.142,"felt",9.6),e(18.07,57,.106,"felt",8.4),e(29.76,64,.106,"glass",9.8),e(38.6,38,.073,"bow",16),e(43.4,50,.074,"felt",12.6),e(48.4,57,.061,"glass",11),e(54.4,64,.069,"felt",11.3),e(58.6,45,.054,"bow",15);let r={room:"C",p:U(.21,7.18,7.71),via:"threshold",filter:2770,wet:.69};e(65.6,71,.094,"glass",7.02,r),e(77.14,50,.073,"felt",8),e(81.1,57,.088,"felt",7.51),e(84.48,64,.057,"glass",8),e(88.42,71,.114,"glass",6.8,r),e(92.03,38,.08,"bow",18.3),e(96.99,71,.113,"glass",4.1,r),Lr.forEach((l,c)=>e(101+c*.034,l,.079,c>1?"glass":"felt",10.6)),e(102.12,26,.093,"bow",19),[113,116.39,121.36,126.31].forEach((l,c)=>e(l,[69,64,57,50][c],.046,"felt",6));for(let l of[101.32,115.59,153.4,178.81,193.4,305.44,396.89,550.74])i(l,"pivot",l>280&&l<400?null:"C",pn.clone().setY(1.02),.439+.06*n(),{rate:.72+.52*n()});for(let[l,c]of[132.48,140.26,148.7,166.718,176.25].entries())i(c,"masonry","C",U(4.51,2.6,-5.91),.565,{rate:.72+l*.102,wet:.328});for(let l=0;l<4;l++)e(183.25+l*3.726,Lr[3-l],.039,"glass",8.111,{room:"R1",p:U(-.61,1.14,0),wet:.55});e(198.32,38,.062,"bow",19.47),e(202.25,57,.067,"felt",6.07),e(211.748,62,.05,"felt",9.2),i(219.3,"string","C",Wn,.37,{rate:.683,music:!0}),i(233.51,"heel","C",U(11.993,.067,2.1),1.29,{wet:.93,cat:!0}),i(236.3,"leaf","C",Wn.clone().setY(1.42),1.079,{rate:.866,wet:.53,cat:!0}),i(248.84,"pivot","C",Wn.clone().setY(1.49),.492,{rate:.771}),e(251.12,38,.063,"bow",13.02),e(265.94,64,.047,"glass",8.14);let o=[38,45,50,57,52,47,40,45];for(let l=0;l<4;l++)for(let c=0;c<8-l;c++){let h=280+l*8+c;e(h,o[c]+(l===2?5:0),.061+(c?0:.014),"pulse",1.68),(c===0||c===3)&&e(h+.063,62+l*2,.042,"felt",4.5)}e(311.413,35,.089,"bow",8.87),e(314.24,50,.073,"glass",6.8),i(316.27,"strike","N",U(-3.2,2.2,-21),.76);for(let[l,c]of x0){t(l,"roll",.394,{follow:"ball",duration:c-l,rate:.936});for(let h=0;h<12;h++)t(l+(h+1)*(c-l)/12,"strike",(.058+.132*n())*(h%4===3?1.24:1),{follow:"ball",rate:.75+n()*.536})}i(323.364,"roll","N",U(-2.04,8.327,-13.2),.364,{duration:3.75,filter:7800,wet:.212,aloft:!0,direct:!0}),i(341.8,"strike","N",U(5.38,.13,-18.74),.86),i(342.75,"strike","N",U(5.53,.14,-18.33),.436);for(let l of[343,348.3,353.6])t(l,"roll",.135,{follow:"ball",duration:5.41,rate:.789});i(341.74,"string","N",U(8.67,2.085,-18),.47,{rate:.619,music:!0});for(let l=0;l<4;l++)e(346.39+2.21*l,Lr[l],.052,"glass",7.3,{room:"N",p:U(6.19+l*1.2,2,-19)});e(362.777,38,.054,"bow",18);for(let[l,c]of[374.1,379.46,383.21,388.68,395.046,402.88,411.2].entries())e(c,[57,64,71,69,57,52,62][l],.045,"glass",5.2,{room:"O",p:U(Math.sin(l)*3,4.74,Math.cos(l)*3)});i(399.72,"string","O",U(0,5.5,0),.37,{rate:1.12,music:!0});for(let l=0;l<4;l++)e(423.38+l*3.8,Lr[(l+2)%4]-12,.066,l%2?"felt":"bow",9.7);i(435.74,"masonry","O",U(0,5,-7.64),.41,{rate:.74});for(let l of[447.11,455.18,495.3,508.436])i(l,"masonry","F",U(-2,7,-2.23),.61,{rate:.68,wet:.563});for(let[l,c]of[450.69,465.01,473.37,485.63,494.72].entries())e(c,[38,50,57,64,71][l],.033,"glass",9.3);e(519,38,.056,"bow",14.28),e(531.63,50,.066,"felt",9.25),e(538.9,57,.059,"felt",7.05),e(545.013,64,.068,"glass",8.526),e(554.43,71,.067,"glass",8.06),i(556.147,"water","C",be,.47,{rate:.49,wet:.521});for(let[l,c]of[558.3,563.51,570.08,576.37].entries())e(c,[50,57,64,71][l],.037,"bow",12.4);let a=[[36.29,39.419,.914],[44.37,48.11,1.123],[90.42,103.98,.95],[111.49,118.71,1.36],[132.313,159.31,1.352],[166.53,183.14,1.144],[187.34,196.61,1.394],[203.776,220.7,1.014],[222.19,232.79,1.127],[235.749,237.061,1.058],[243.984,254.543,1.071],[277.9,279.3,.71],[313.6,315.061,.72],[348.94,360.579,.938],[442.39,447.62,.979],[533.42,537.714,1.062]];for(let[l,c,h]of a)for(let d=l;d<c;d+=h*(.883+.233*n()))t(d,"heel",.181+n()*.117,{follow:"step",rate:.853+n()*.223});for(let l=0;l<4;l++)for(let c=0;c<12;c++)t(281.024+l*8+c*.383,"heel",.152+.074*n(),{follow:"step",rate:.77+n()*.36});return s.sort((l,c)=>l.t-c.t)}function Ri(s,t=1){let e=s.createGain();return e.gain.value=t,e}function zs(s,t,e,i=.035){if(Number.isFinite(t)){if(s.cancelAndHoldAtTime)s.cancelAndHoldAtTime(e);else{let n=s.value;s.cancelScheduledValues(e),s.setValueAtTime(n,e)}s.linearRampToValueAtTime(t,e+i)}}function $v(s,t,e){let i=Ii(164+e),n=s.sampleRate,r=s.createBuffer(2,Math.floor(n*t),n);for(let o=0;o<2;o++){let a=r.getChannelData(o),l=0;for(let c=0;c<a.length;c++){let h=c/n;l=.63*l+(i()-.5)*.71,a[c]=l*Math.min(1,h*21)*Math.exp(-7.8*h/t)}for(let c=0;c<9;c++){let h=(e?26:11)+(e?27:9)*c+3*i(),d=Math.floor(n*h*.001);a[d]+=(1-2*(c%2))*3.2*Math.exp(-c*.215)}}return r}function lc(s,t,e,i){let n=s.createConvolver();n.buffer=$v(s,e,i);let r=s.createBiquadFilter();r.type="highpass",r.frequency.value=103;let o=s.createBiquadFilter();return o.type="lowpass",o.frequency.value=i?4850:6520,n.connect(r).connect(o).connect(t),n}function No(s,t,e,i,n,r,o=1){let a=s.ctx;for(let[l,c,h,d=.002]of r){let u=a.createOscillator(),f=Ri(a,0);u.frequency.setValueAtTime(l*o,i),u.frequency.exponentialRampToValueAtTime(l*o*.994,i+h),f.gain.setValueAtTime(1e-5,i),f.gain.linearRampToValueAtTime(Math.max(2e-5,c*n),i+d),f.gain.exponentialRampToValueAtTime(1e-5,i+h),s.register(u,f,t,e),u.start(i),u.stop(i+h+.012)}}var jv=[[187,.112,.158],[632,.089,.36],[1034,.045,.493],[1762,.036,.62],[2920,.019,.331]],Qv=[[473,.021,.494,.027],[1403,.018,.78,.018],[2098,.008,.887,.024]],t_=[[91,.075,.27,.008],[275,.035,.104,.004],[1246,.018,.061]],e_=[[1,.37,.422,.006],[.5,.19,.19,.012],[3.99,.083,.164,.004],[7.082,.039,.077]];function ou(s,t,e,i){let n=i.p||e.p;if(i.via){let a=t[i.via];if(a&&a.room.id===e.room){let l=a.out.point(n),c=a.side(e.p),h=a.side(l),d=c/(c-h),u=d>0&&d<1&&a.contains(e.p.clone().lerp(l,d));return{p:u?l:a.center,passes:1,amount:u?1:.54,open:a.open}}}if(!i.room||e.room===i.room){let a=n.distanceToSquared(e.p),l=null;if(i.room&&!i.direct)for(let c of s[e.room].gates){if(!c.enabled||!c.open||c.out.room!==c.room||c===c.out||c.side(e.p)<=0||c.out.side(n)<=0)continue;let h=c.out.point(n),d=h.distanceToSquared(e.p);d<a*.91&&c.hit(e.p,h,.018)&&(l=h,a=d)}return l?{p:l,passes:1,amount:.92,open:!0}:{p:n,passes:0,amount:1,open:!0}}let r=[{r:s[e.room],path:[]}],o=new Set([e.room]);for(;r.length;){let{r:a,path:l}=r.shift();for(let c of a.gates){let h=c.out.room,d=h.id;if(o.has(d))continue;let u=l.concat(c);if(d===i.room){let f=n.clone();for(let v=u.length-1;v>=0;v--)f=u[v].out.point(f);let p=u.every(v=>v.open);return{p:f.lerp(u[0].center,.39),passes:u.length,amount:p?.71:.34,open:p}}u.length<3&&(o.add(d),r.push({r:h,path:u}))}}return{p:e.p,passes:4,amount:.013,open:!1}}var au={felt:[[1,.944],[2.001,.38],[3.006,.143],[4.011,.11],[5.024,.046],[7.06,.019]],glass:[[1,1],[2.662,.176],[4.151,.076],[5.403,.052],[6.52,.03]],bow:[[1,.66],[1.003,.443],[1.998,.17],[3.009,.082]],pulse:[[1,.84],[2,.31],[3,.113],[4,.047]]},cc=class{constructor(){this.volume=.74,this.muted=!0,this.music=!0,this.bank={},this.failed=[],this.active=new Set,this.cues=b0(),this.played={},this.voices=0,this.state="off",this.offset=0,this.lastT=-1,this.nextFree=0,this.freeIndex=0}async prepare(){try{let t=new OfflineAudioContext(2,1,44100),e=_0.filter(n=>!Do.some(r=>r[0]===n)),i=async n=>{try{let r=await t.decodeAudioData(await vf("audio/"+n+".mp3"));if(r.duration<.2)throw Error("Truncated "+n);this.bank[n]=r}catch{this.failed.push(n)}};await Promise.all(e.map(i)),this.effectsReady=!0;for(let[n]of Do)await i(n)}catch{this.failed.push("Web Audio decoder")}this.ready=!0}init(){if(this.ctx){this.ctx.resume().catch(()=>{});return}let t=this.ctx=new AudioContext({latencyHint:"interactive"}),e=this.master=Ri(t,0),i=t.createDynamicsCompressor();i.threshold.value=-8,i.knee.value=5,i.ratio.value=4.5,i.attack.value=.003,i.release.value=.23,this.an=t.createAnalyser(),this.an.fftSize=1024,this.metrics=new Float32Array(1024),this.line=Ri(t,0),this.line.connect(e).connect(i).connect(this.an).connect(t.destination),this.musicBus=Ri(t,this.music?1:0),this.musicBus.connect(this.line),this.filmBus=Ri(t,1),this.filmBus.connect(this.musicBus),this.liveBus=Ri(t,0),this.liveBus.connect(this.musicBus),this.dry=Ri(t,.912),this.dry.connect(this.line),this.room=Ri(t,.982),this.room.connect(this.line),this.short=lc(t,this.room,1.87,0),this.long=lc(t,this.room,5.73,1),this.musicShort=lc(t,this.musicBus,1.87,0),this.musicLong=lc(t,this.musicBus,5.73,1),this.airBus=Ri(t,0),this.airBus.connect(this.line),this.lastAir=0,this.nextAir=t.currentTime,this.volumeTo(this.volume),t.resume().catch(()=>{})}volumeTo(t){this.volume=t,this.ctx&&zs(this.master.gain,this.muted?0:t,this.ctx.currentTime)}setMute(t){this.muted=t,t||this.init(),this.volumeTo(this.volume)}setMusic(t){this.music=t,this.ctx&&zs(this.musicBus.gain,t?1:0,this.ctx.currentTime,.2)}register(t,e,i,n="film"){let r={src:t,level:e,scope:n};return this.active.add(r),t.onended=()=>{t.disconnect(),this.active.delete(r)},t.connect(e).connect(i),r}stop(t,e=.037){if(!this.ctx)return;let i=this.ctx.currentTime;for(let n of this.active)if(!t||n.scope===t){zs(n.level.gain,1e-5,i,e);try{n.src.stop(i+e+.017)}catch{}n.scope="tail"}}bus(t,e,i){let n=this.ctx,r=t.music?e==="free"?this.liveBus:this.filmBus:this.dry,o=t.p||t.follow,a=Ri(n),l=a;if(o){let c=ou(this.rooms,this.gates,this.pose,t),h=n.createPanner(),d=n.createBiquadFilter();h.panningModel=t.aloft||t.follow==="ball"&&t.name==="roll"?"HRTF":"equalpower",h.distanceModel="inverse",h.refDistance=2.36,h.rolloffFactor=.447,d.type="lowpass",d.frequency.value=t.filter||(c.open?c.passes?4240:16400:918),d.Q.value=.39,a.gain.value=c.amount,((f,p)=>{h.positionX.setValueAtTime(f.x,p),h.positionY.setValueAtTime(f.y,p),h.positionZ.setValueAtTime(f.z,p)})(c.p,n.currentTime),t.follow==="ball"&&(a.follow=h),this.onSpatial?.({name:t.name,passes:c.passes,amount:c.amount,room:t.room,from:this.pose.room,p:c.p.toArray(),listener:this.pose.p.toArray(),hz:d.frequency.value,model:h.panningModel,cat:!!t.cat}),a.connect(d).connect(h),l=h}if(l.connect(r),!t.bed){let c=t.cat||t.room==="N"||this.pose.room==="N",h=Ri(n,t.wet??(t.music?.263:c?.49:.284));l.connect(h).connect(t.music?c?this.musicLong:this.musicShort:c?this.long:this.short)}return a}note(t,e,i=0,n="film"){let r=this.ctx,o=t.name,a=au[o],l=t.dur;if(i>=l-.05)return;let c=440*2**((t.n-69)/12),h=this.bus(t,n,e);o==="felt"&&i<.05&&(No(this,h,n,e,t.gain,e_,c*.9994),No(this,h,n,e+.005,t.gain,[[c,.229,Math.min(l,4.96),.015]],1.0058));for(let[d,[u,f]]of a.entries()){let p=r.createOscillator();p.frequency.value=u*c;let v=Math.max(2e-5,f*t.gain),m=Ri(r,0),g=o==="bow"?Math.min(l*.38,2.87):o==="pulse"?.04:o==="felt"?.007:.044,_=l*(d?vt(1-d*.103,.29,1):1);if(_<i+.04)continue;let M=e,y=i;if(o==="bow"){let T=A=>Math.max(1e-6,v*Math.sin(Math.PI*vt(A/_))**1.46);m.gain.setValueAtTime(0,M);for(let A=0;A<=18;A++){let x=y+(_-y)*A/18;m.gain.linearRampToValueAtTime(T(x),M+.02+x-y)}}else{let T=Math.max(.04,_-y),A=Math.min(g,T*.13);m.gain.setValueAtTime(0,M),m.gain.linearRampToValueAtTime(v*Math.exp(-y/_*5.6),M+A),m.gain.exponentialRampToValueAtTime(9e-6,M+T),o==="pulse"&&(p.frequency.setValueAtTime(u*c*1.036,M),p.frequency.exponentialRampToValueAtTime(u*c,M+.23))}this.register(p,m,h,n),p.start(e),p.stop(M+_-y+.035)}}play(t,e,i=0,n="film"){let r=this.ctx;if(!r)return;if(this.played[t.name]=(this.played[t.name]||0)+1,this.onCue?.({name:t.name,t:t.t,at:e,offset:i,scope:n,now:r.currentTime,location:t.room,via:t.via,n:t.n,bed:!!t.bed,cat:!!t.cat}),au[t.name]){this.note(t,e,i,n);return}let o=this.bank[t.name];if(!o)return;let a=t.rate||1,l=(y0[t.name]||0)+i*a,c=Math.min((o.duration-l)/a,(t.duration||o.duration/a)-i);if(c<.022)return;let h=r.createBufferSource();h.buffer=o,h.playbackRate.value=a;let d=Ri(r,0),u=this.bus(t,n,e);if(i<.04){let m=(a-1)*.27+1;t.name==="strike"&&No(this,u,n,e+.013,t.gain,jv,m),t.name==="pivot"&&No(this,u,n,e+.014,t.gain,Qv,m),t.name==="heel"&&No(this,u,n,e+.004,t.gain,t_,m)}let f=Math.min(c*.23,t.bed?1.18:i?.155:t.name==="roll"?.229:.005),p=Math.min(c*.4,t.bed?3.7:t.name==="roll"?.34:.062);if(d.gain.setValueAtTime(0,e),d.gain.linearRampToValueAtTime(t.gain,e+f),t.name==="heel"){let m=t.t??e,g=.58+.41*_t(9.341*m);d.gain.setValueAtTime(t.gain,e+.059/a),d.gain.linearRampToValueAtTime(t.gain*g,e+.147/a),d.gain.linearRampToValueAtTime(0,e+.42/a)}else t.name==="pivot"?(d.gain.setValueAtTime(t.gain*.72,e+.239/a),d.gain.exponentialRampToValueAtTime(1e-5,e+1.157/a)):(d.gain.setValueAtTime(t.gain,e+c-p),d.gain.linearRampToValueAtTime(0,e+c));let v=this.register(h,d,u,n);v.panner=u.follow,v.name=t.name,v.time=t.t,h.start(e,l),h.stop(e+c+.01)}fx(t,e,i,n=1,r={}){!this.ctx||this.muted||!this.pose||(this.play({name:t,room:e,p:M0(i),gain:n,...r},this.ctx.currentTime+.006,0,"interaction"),t==="water"&&e==="C"&&this.pose.room==="C"&&this.gates.threshold.side(this.pose.p)>0&&this.play({name:t,room:e,p:M0(i),gain:n*.386,via:"threshold",filter:3270},this.ctx.currentTime+.041,0,"interaction"))}carriage(t){if(!this.ctx)return;let e=this.ctx,i=e.currentTime,n=this.bank.roll;if(!n)return;let r=t&&!t.wet&&!t.rests&&this.state==="free"&&t.contact,o=this.carrier;if(!r){if(o&&(!t||t.wet||t.rests||i-o.last>.11||this.state!=="free")){zs(o.level.gain,0,i,.08);try{o.src.stop(i+.115)}catch{}this.carrier=null}return}let a=t.v.length();if(!o&&a>.119){let h=e.createBufferSource(),d=Ri(e,0);if(!this.rollCycle){let f=n.sampleRate,p=Math.round(f*4.153),v=Math.round(f*.24),m=Math.round(f*.516),g=this.rollCycle=e.createBuffer(n.numberOfChannels,p,f);for(let _=0;_<n.numberOfChannels;_++){let M=n.getChannelData(_),y=g.getChannelData(_);y.set(M.subarray(m,m+p));for(let T=0;T<v;T++){let A=Math.PI*.5*T/v;y[T]=y[T]*st(A)+M[m+p+T]*_t(A)}}}h.buffer=this.rollCycle,h.loop=!0;let u=this.bus({name:"roll",room:t.room,p:t.p,follow:"ball"},"interaction",i);o=this.carrier=this.register(h,d,u,"interaction"),o.pan=u.follow,h.start(i,.394)}if(!o)return;let l=ou(this.rooms,this.gates,this.pose,t),c=o.pan;for(let h of["X","Y","Z"])c["position"+h].setTargetAtTime(l.p[h.toLowerCase()],i,.017);o.level.gain.setTargetAtTime(Math.min(.513,a*.221)*l.amount,i,.065),o.src.playbackRate.setTargetAtTime(.59+.71*vt(a*.32),i,.047),o.last=i}listen(t){let e=this.ctx,i=e.listener,n=t.p,r=U(0,0,-1).applyQuaternion(t.q),o=kt.clone().applyQuaternion(t.q);if(i.positionX)for(let[a,l]of[["position",n],["forward",r],["up",o]])for(let c of["X","Y","Z"])i[a+c].value=l[c.toLowerCase()];else i.setPosition(n.x,n.y,n.z),i.setOrientation(r.x,r.y,r.z,o.x,o.y,o.z)}air(t){let e=this.ctx,i=this.bank.air,n=e.currentTime;if(!i)return;if(n>=this.nextAir-.11){let o=e.createBufferSource();o.buffer=i;let a=Math.max(n,this.nextAir),l=Ri(e,0);o.playbackRate.value=this.lastAir%2?.929:1.043,this.lastAir++;let c=a+(i.duration-1.55)/o.playbackRate.value;l.gain.setValueAtTime(0,a),l.gain.linearRampToValueAtTime(1,a+3.48),l.gain.setValueAtTime(1,c-3.48),l.gain.linearRampToValueAtTime(0,c),this.register(o,l,this.airBus,"air"),o.start(a,.24),o.stop(c+.01),this.nextAir=c-3.48,this.played.air=(this.played.air||0)+1}let r=this.state==="film"?t<3.4?.094+.906*Ot(0,3.4,t):1-Ot(582.5,595,t)+Ot(598.6,600,t)*.094:1;this.airBus.gain.setTargetAtTime((this.pose.room==="N"?.37:.255)*r,n,.13)}cue(t){let e={...t};if(t.follow==="step"){let i=this.director.pose(t.t),n=kt.clone().applyQuaternion(i.q);e.room=i.room,e.p=i.p.clone().addScaledVector(n,-1.34).addScaledVector(oe,(t.t%1-.5)*.27),t.t>230&&t.t<250&&(e.cat=!0)}else if(t.follow==="ball"){let i=Er(t.t);i&&(e.p=i.p,e.room=i.room)}return e}locate(t){let e=this.ctx,i=Er(t);if(i){for(let n of this.active)if(n.panner){let r=ou(this.rooms,this.gates,this.pose,i).p,o=n.panner;o.positionX.setTargetAtTime(r.x,e.currentTime,.014),o.positionY.setTargetAtTime(r.y,e.currentTime,.014),o.positionZ.setTargetAtTime(r.z,e.currentTime,.014)}}}arm(t){let e=this.ctx.currentTime;this.stop("film",.059),this.index=this.cues.findIndex(i=>i.t>=t-.025),this.index<0&&(this.index=this.cues.length);for(let i of this.cues){if(i.t>=t-.025)break;let n=i.dur||i.duration||this.bank[i.name]?.duration||0;t<i.t+n-.05&&(i.bed||au[i.name]||i.name==="roll"||i.name==="masonry")&&this.play(this.cue(i),e+.009,t-i.t)}}sync(t,e,i,n=!1){if(this.pose=t,!this.ctx)return;let r=this.ctx,o=r.currentTime;this.listen(t);let a=this.state!==i;if(a&&(zs(this.line.gain,i==="paused"||i==="off"?0:1,o,i==="paused"?.036:.123),zs(this.filmBus.gain,i==="film"?1:0,o,.61),zs(this.liveBus.gain,i==="free"?1:0,o,.82),i!=="film"&&this.stop("film",i==="free"?.91:.052),i!=="free"&&this.stop("free",.68),this.state=i,i==="free"&&(this.nextFree=o)),!(i==="paused"||i==="off")){if(this.air(e),i==="film"){let l=e<this.lastT-500;for(a||n||!l&&(e<this.lastT-.023||e-this.lastT>.64)?this.arm(e):l&&(this.index=0);this.index<this.cues.length&&this.cues[this.index].t<=e+.16;){let c=this.cues[this.index++],h=this.cue(c);this.play(h,o+Math.max(.001,c.t-e),Math.max(0,e-c.t))}this.locate(e)}else if(i==="free"&&o>=this.nextFree){let l=this.freeIndex++,c=t.room==="O"||t.room==="F",h=[38,45,50,52,57,64,50,47][l%8];if(this.play({name:"bow",n:h+(c?7:0),dur:12.42,music:!0,gain:.054},o+.022,0,"free"),l%2===1){let d=t.room==="C"&&t.p.distanceTo(this.gates.threshold.center)<6.25;this.play({name:"glass",n:d?71:Lr[l%3]+12,dur:5.5,music:!0,gain:.034,...d?{via:"threshold",room:"C",p:U(0,7.13,7.67)}:{}},o+.87,0,"free")}this.nextFree=o+(c?4.882:6.174)+.71*st(l*1.37)}this.lastT=e}}meter(){if(!this.ctx)return 0;this.an.getFloatTimeDomainData(this.metrics);let t=0;for(let e of this.metrics)t+=e*e;return Math.sqrt(t/this.metrics.length)}status(){return{state:this.ctx?.state||"silent",decoded:Object.keys(this.bank),failed:this.failed.slice(),playing:{...this.played},muted:this.muted,volume:this.volume,music:this.music,rms:this.meter(),active:this.active.size}}},M0=s=>s?.clone?.()||null;var Vt=s=>document.getElementById(s);function uc(s,t){let e=null,i=-1/0,n=r=>{s.blur(),t(r)};s.addEventListener("pointerdown",r=>{e=r.isPrimary&&r.pointerType==="touch"?[r.pointerId,r.clientX,r.clientY]:null}),s.addEventListener("pointercancel",()=>e=null),s.addEventListener("pointerup",r=>{let o=e;e=null,!(!o||o[0]!==r.pointerId||Math.hypot(r.clientX-o[1],r.clientY-o[2])>11||s.disabled)&&(i=performance.now(),n(r))}),s.addEventListener("click",r=>{r.detail>0&&performance.now()-i<560||n(r)})}var We=(s,t)=>uc(Vt(s),t),Uo=(s,t)=>Vt(s).querySelector("use").setAttribute("href","#"+t),Ae=(s,t,e,i)=>s.addEventListener(t,e,i),hc=()=>performance.now(),dc=class{constructor(t){this.a=t,this.last=0,this.syncAt=0,this.keys=new Set,this.stick=[0,0],this.lift=0,this.tracking=new Map,this.wake(),this.timeText=gr,document.body.classList.toggle("tactile",t.touch),Vt("gentle").checked=t.gentle,Vt("list").innerHTML=us.map(([n,r],o)=>'<button data-idx="'+o+'"><i>'+mf[o]+"</i><span>"+r+"</span><small>"+gr(n)+"</small></button>").join(""),Vt("ticks").innerHTML=us.slice(1).map(([n])=>'<i style="left:'+n/6+'%"></i>').join("");for(let n of document.querySelectorAll("#list button"))uc(n,()=>this.go(+n.dataset.idx));for(let n of document.querySelectorAll(".dismiss"))uc(n,()=>this.panel());We("start",()=>t.start(!0)),We("mutedStart",()=>t.start(!1)),We("homeButton",()=>t.home()),We("playButton",()=>t.toggle()),We("paused",()=>t.play()),We("restart",()=>{this.panel(),t.play(0)}),We("fs",()=>this.fullscreen()),We("chapterToggle",()=>this.panel("chapters")),We("settingsToggle",()=>this.panel("preferences")),We("helpToggle",()=>this.panel("guide")),We("shot",()=>t.capture()),We("explore",()=>t.mode==="free"?t.resume():t.explore()),We("throw",()=>t.release()),We("clearBall",()=>t.resetBall()),We("context",()=>t.interact()),We("labToggle",()=>this.panel("lab")),We("mute",()=>this.mute());for(let n of["volume","prefVolume"])Ae(Vt(n),"input",r=>{let o=+r.target.value/100;t.audio.setMute(!o),t.audio.volumeTo(o),this.sync(!0)});Ae(Vt("quality"),"change",n=>t.setQuality(n.target.value));for(let n of["grade","beams","bloom","dof","lamp","music","gentle"])Ae(Vt(n),"change",r=>{let o=r.target.checked;n==="music"?t.audio.setMusic(o):n==="gentle"?t.setGentle(o):t.view&&(t.view.options[n]=o),t.dirty=!0});Ae(window,"resize",()=>t.resize()),Ae(document,"visibilitychange",()=>t.visibilityChange());for(let n of["fullscreenchange","webkitfullscreenchange"])Ae(document,n,()=>{Uo("fs",document.fullscreenElement||document.webkitFullscreenElement?"shrink":"full"),t.resize(),this.wake()});Ae(window,"blur",()=>this.release()),Ae(window,"pointermove",n=>{n.pointerType!=="touch"&&this.wake()}),Ae(window,"keydown",n=>this.key(n)),Ae(window,"keyup",n=>this.keys.delete(n.code)),Ae(window,"pointerdown",n=>{this.wake(),n.pointerType==="touch"&&(t.touch=!0,document.body.classList.add("tactile")),this.panelId&&!n.target.closest(".panel,.furniture")&&this.panelId!=="lab"&&this.panel()},!0);let e=Vt("scrub");Ae(e,"pointerdown",n=>{this.panel(),this.scrubbing=!0,this.wasPlaying=t.mode==="film",t.pause(),document.body.classList.add("scrubbing"),e.setPointerCapture(n.pointerId),this.peek(n)}),Ae(e,"input",()=>{t.seek(+e.value,!1),this.sync(!0)});let i=()=>{this.scrubbing&&(this.scrubbing=!1,document.body.classList.remove("scrubbing"),this.wasPlaying&&t.play(+e.value),e.blur(),this.wake())};for(let n of["pointerup","pointercancel","lostpointercapture"])Ae(e,n,i);Ae(e,"pointermove",n=>this.peek(n)),this.pointing(t),this.lab(t)}ready(){Vt("start").disabled=Vt("mutedStart").disabled=!1,this.sync(!0)}release(){this.keys.clear(),this.stick=[0,0],this.lift=0,this.tracking.clear(),this.drag=null,Vt("pad").firstElementChild.style.transform=""}wake(){this.last=hc(),document.body.classList.remove("idle")}mode(){let t=this.a,e=t.mode==="free";document.body.dataset.mode=t.mode,Uo("playButton",t.mode==="film"?"pause":"play"),Uo("explore",e?"back":"compass"),Vt("explore").querySelector("span").textContent=e?"Return to film":"Explore",t.mode==="return"?(this.setHidden(!0),this.inReturn=!0):this.inReturn&&(this.inReturn=!1,this.setHidden(!1)),!e&&this.panelId==="lab"&&this.panel(),this.sync(!0)}panel(t){t&&this.panelId===t&&(t=null);for(let i of document.querySelectorAll(".panel"))i.hidden=i.id!==t;let e=t==="lab"!=(this.panelId==="lab");this.panelId=t,document.body.classList.toggle("panelOpen",!!t),this.wake(),document.body.classList.toggle("labOpen",t==="lab"),e&&this.a.resize(),t==="lab"&&(this.labSync(),Vt("toast").classList.remove("show")),this.sync(!0)}go(t){this.panel(),this.setHidden(!1);let e=us[t][0];this.a.seek(e,this.a.mode!=="paused")}setHidden(t){document.body.classList.toggle("clean",t),t||this.wake()}notify(t,e=2150){let i=Vt("toast");i.textContent=t,i.classList.add("show"),clearTimeout(this.announcement),this.announcement=setTimeout(()=>i.classList.remove("show"),e)}mute(){let t=this.a.audio;try{t.setMute(!t.muted),!t.muted&&!t.volume&&t.volumeTo(.63)}catch{this.notify("Audio is unavailable in this browser")}this.sync(!0)}fullscreen(){let t=document,e=t.documentElement;try{(t.fullscreenElement||t.webkitFullscreenElement?(t.exitFullscreen||t.webkitExitFullscreen).call(t):(e.requestFullscreen||e.webkitRequestFullscreen).call(e))?.catch(()=>this.notify("Use the browser fullscreen command"))}catch{this.notify("Use the browser fullscreen command")}}peek(t){let e=Vt("scrubline").getBoundingClientRect(),i=vt(t.clientX-e.left,0,e.width),n=i/e.width*600,r=Vt("peek");r.textContent=gr(n)+"  ·  "+us[vo(n)][1];let o=Vt("scrubline").clientWidth;r.style.left=vt(i*o/Math.max(1,e.width)-r.offsetWidth/2,0,Math.max(o-r.offsetWidth,0))+"px"}key(t){if(t.ctrlKey||t.metaKey)return;let e=this.a,i=t.code;if(i==="Escape"){this.panelId?this.panel():document.body.classList.contains("clean")?this.setHidden(!1):e.mode==="free"?e.resume():e.mode==="film"&&e.pause(),this.wake();return}if(!(t.target.closest?.("select,input,[role=slider]")&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter","Space","Home","End"].includes(i))&&!(t.target.closest?.("button")&&["Enter","Space"].includes(i))&&e.ready){if(t.key==="?"||i==="Slash"){this.panel("guide");return}if(i==="KeyF"){this.fullscreen();return}if(i==="Backquote"||i==="F3"){t.preventDefault(),Vt("stats").hidden=!Vt("stats").hidden,e.dirty=!0,this.sync(!0);return}if(e.mode==="cover"){(i==="Space"||i==="Enter")&&(t.preventDefault(),e.start(!0));return}if(/^Digit[1-8]$/.test(i)){this.go(Number(i.at(-1))-1);return}if(i==="KeyH"){this.setHidden(!document.body.classList.contains("clean"));return}if(i==="KeyM"){this.mute();return}if(i==="KeyP"){e.capture();return}if(i==="KeyL"&&!t.repeat){let n=e.view.options.lamp=!e.view.options.lamp;Vt("lamp").checked=n,e.dirty=!0,this.notify(n?"Grazing light on":"Grazing light off",1180);return}if(i==="KeyC"){this.panel("chapters");return}if(i==="KeyB"&&!t.repeat){e.release();return}if(i==="KeyR"&&!t.repeat&&e.mode==="free"){e.resetBall();return}if(i==="KeyX"&&!t.repeat){e.interact();return}if(i==="KeyG"&&e.mode==="free"){e.walk.floor();return}if(i==="KeyT"&&!t.repeat&&e.mode==="free"){e.frameLab();return}if(i==="KeyV"&&!t.repeat){e.mode==="free"?e.resume():e.explore();return}if(i==="Space"||i==="Enter"){t.preventDefault(),t.repeat||e.toggle();return}if(i==="Home"){e.play(0);return}if(e.mode!=="free"&&i.startsWith("Arrow")){t.preventDefault(),i==="ArrowUp"||i==="ArrowDown"?(e.audio.setMute(!1),e.audio.volumeTo(vt(e.audio.volume+(i==="ArrowUp"?.05:-.05))),this.sync(!0)):e.seek(nn(e.t+(i==="ArrowRight"?5:-5),600));return}/^Key[WASDQE]$/.test(i)&&e.mode!=="free"&&e.explore(),e.mode==="free"&&((i.startsWith("Arrow")||i==="AltLeft")&&t.preventDefault(),this.keys.add(i))}}input(){let t=e=>+this.keys.has(e);return{forward:vt(t("KeyW")-t("KeyS")+this.stick[1],-1,1),side:vt(t("KeyD")-t("KeyA")+this.stick[0],-1,1),lift:t("KeyE")-t("KeyQ")+this.lift,pan:t("ArrowLeft")-t("ArrowRight"),tilt:t("ArrowUp")-t("ArrowDown"),fast:t("ShiftLeft")||t("ShiftRight"),slow:t("AltLeft")||t("AltRight")}}pointing(t){let e=t.canvas,i=l=>({x:l.clientX,y:l.clientY}),n=()=>{let[l,c]=Array.from(this.tracking.values());return Math.hypot(l.x-c.x,l.y-c.y)};Ae(e,"pointerdown",l=>{!t.ready||t.mode==="cover"||l.button>0||(document.body.classList.contains("clean")&&this.setHidden(!1),e.setPointerCapture(l.pointerId),this.tracking.set(l.pointerId,i(l)),this.drag={x:l.clientX,y:l.clientY,turned:!1,t:hc()},this.tracking.size===2&&(this.pinch=n()))}),Ae(e,"pointermove",l=>{let c=this.tracking.get(l.pointerId);if(!c||!this.drag)return;if(this.tracking.set(l.pointerId,i(l)),this.tracking.size===2){t.mode!=="free"&&t.explore();let u=n();t.walk?.zoom((this.pinch-u)*.156),this.pinch=u,this.drag.turned=!0;return}let h=Math.hypot(l.clientX-this.drag.x,l.clientY-this.drag.y);if(!this.drag.turned&&h<4||(t.mode!=="free"&&t.explore(),!this.drag))return;this.drag.turned=!0;let d=l.pointerType==="touch"?2.38:1.27;t.walk?.look((l.clientX-c.x)*d,(l.clientY-c.y)*d)});let r=l=>{this.tracking.delete(l.pointerId)&&l.type==="pointerup"&&this.drag&&!this.drag.turned&&hc()-this.drag.t<340&&(t.mode==="free"?t.byCase(4.2)?t.toggleCabinet():t.pose.room==="O"&&this.panelId!=="lab"?this.panel("lab"):this.wake():l.pointerType!=="touch"&&t.toggle()),this.tracking.size||(this.drag=null)};for(let l of["pointerup","pointercancel","lostpointercapture"])Ae(e,l,r);Ae(e,"wheel",l=>{t.mode==="free"&&(l.preventDefault(),t.walk.zoom(l.deltaY*.026))},{passive:!1});let o=Vt("pad"),a=l=>{let c=o.getBoundingClientRect(),h=l.clientX-(c.x+c.width/2),d=l.clientY-(c.y+c.height/2),u=c.width*.357,f=Math.max(u,Math.hypot(h,d));this.stick=[h/f,-d/f],o.firstElementChild.style.transform="translate("+h*u/f+"px,"+d*u/f+"px)"};Ae(o,"pointerdown",l=>{o.setPointerCapture(l.pointerId),a(l)}),Ae(o,"pointermove",l=>{o.hasPointerCapture(l.pointerId)&&a(l)}),Ae(o,"lostpointercapture",()=>{this.stick=[0,0],o.firstElementChild.style.transform=""});for(let[l,c]of[["rise",1],["sink",-1]])Ae(Vt(l),"pointerdown",h=>{this.lift=c,Vt(l).setPointerCapture(h.pointerId)}),Ae(Vt(l),"lostpointercapture",()=>this.lift=0)}lab(t){let e=(r,o,a)=>{for(let l of Vt(r).children)uc(l,()=>{a(l.dataset[o]),this.labSync()})};e("objects","solid",r=>{t.manual.solid=Number(r),t.manual.scale=1.51,t.manual.plan=0}),e("display","style",r=>{t.manual.mode=r,t.manual.section=+(r==="section")}),e("axis","axis",r=>t.manual.axis=+r),We("labels",()=>{t.manual.labels=!t.manual.labels,this.labSync()}),We("spin",()=>{t.manual.spin=!t.manual.spin,this.labSync()}),We("resetLab",()=>t.labReset()),We("frameLab",()=>t.frameLab()),Ae(Vt("slice"),"pointerup",r=>r.target.blur()),Ae(Vt("slice"),"input",r=>{Object.assign(t.manual,{slice:+r.target.value,section:1,mode:"section"}),this.labSync()});let i=Vt("rotate"),n=r=>{t.manual.spin=!1,t.manual.angle[t.manual.axis]+=r,this.labSync()};Ae(i,"pointerdown",r=>{this.turn=r.clientX,i.setPointerCapture(r.pointerId)}),Ae(i,"pointermove",r=>{i.hasPointerCapture(r.pointerId)&&(n((r.clientX-this.turn)*.013),this.turn=r.clientX)}),Ae(i,"keydown",r=>{(r.key==="ArrowRight"||r.key==="ArrowLeft")&&(r.preventDefault(),n(r.key==="ArrowRight"?.047:-.047))})}labSync(){let t=this.a,e=t.manual;if(e){for(let[i,n,r]of[["objects","solid","solid"],["display","style","mode"],["axis","axis","axis"]])for(let o of Vt(i).children){let a=o.dataset[n]===String(e[r]);o.classList.toggle("on",a),o.setAttribute("aria-pressed",a)}Vt("slice").value=e.slice,Vt("sliceValue").textContent=e.slice.toFixed(2),Vt("spin").textContent=e.spin?"Pause":"Animate",Vt("labels").classList.toggle("on",e.labels),Vt("counts").hidden=!e.labels,Vt("rotate").setAttribute("aria-valuenow",Math.round(nn(e.angle[e.axis],se)*180/at))}}sync(t=!1){let e=this.a;if(!e.ready)return;let i=hc();if(!t&&i<this.syncAt)return;this.syncAt=i+81;let n=e.t,r=vo(n);if(this.scrubbing||(Vt("scrub").value=n),Vt("rail").style.setProperty("--time",n/6+"%"),t||this.act!==r){Vt("current").textContent=us[r][1],this.act=r;for(let o of Vt("list").children)o.classList.toggle("selected",+o.dataset.idx===r)}if(Vt("elapsed").textContent=gr(n),Vt("scrub").setAttribute("aria-valuetext",gr(n)+" · "+us[r][1]),e.mode==="free"){let o=e.pose.room==="C",a=e.pose.room==="O",l=e.pose.room==="F",c=e.byStudy(),h=e.byCase(5.9),d=o&&e.pose.p.distanceTo(be)<7;if(Vt("labToggle").hidden=!a,Vt("context").hidden=!(c||h||d||l),c||h||d||l){let u=c?e.walk.inspect?.dir>0?"Pull back":"Inspect":h?e.shutter>.5?"Close cabinet":"Open cabinet":d?"Make ripple":e.freeFold?"Hold fold":"Fold";Vt("context").querySelector("span").textContent=u,Vt("context").ariaLabel=u,Uo("context",c?"loupe":h?"door":d?"ball":"cube")}if(a&&this.panelId==="lab"&&e.manual?.labels){let u=e.instrument.info;Vt("counts").textContent=u.mode==="section"?u.section[0]+" vertices · "+u.section[1]+" edges · "+u.section[2]+" faces":u.vertices+" vertices · "+u.edges+" edges · perspective"}else!a&&this.panelId==="lab"&&this.panel()}if(t&&(Uo("mute",e.audio.muted||!e.audio.volume?"silent":"sound"),Vt("volume").value=Vt("prefVolume").value=e.audio.volume*100,Vt("quality").value=e.quality,Vt("res").textContent=e.view.size.w+" × "+e.view.size.h+" · "+(e.quality==="auto"?"Adaptive":"Fixed")+" · WebGL 2"),!Vt("stats").hidden){let o=e.state(),a=performance.memory?.usedJSHeapSize,l=e.frametimes.slice().sort((h,d)=>h-d),c=h=>l.length?(l[Math.floor(h*l.length)]*1e3).toFixed(1):"—";Vt("stats").textContent=[o.mode.toUpperCase()+"    "+o.time.toFixed(2)+" / 600    "+o.room+"   "+o.chart,o.w+"×"+o.h+" "+o.display+"    "+o.fps.toFixed(1)+" fps    "+(1e3/(o.fps||60)).toFixed(1)+" ms","p50 / p95 "+c(.5)+" / "+c(.95)+" ms     CPU "+(o.cpuMs||0).toFixed(1)+" ms",o.calls+" draws    "+Math.round(o.triangles*.001)+"k triangles    "+o.views+" portals / "+o.depth+" deep",o.geo+" meshes    "+o.tex+" textures    "+(a?Math.round(a/1048576)+" MiB JS":"JS heap n/a"),(o.mp||0).toFixed(2)+" MP views     ~"+o.framebufferMiB+" MiB targets","sound "+o.audio.decoded.length+" sources · "+o.audio.state+" · rms "+o.audio.rms.toFixed(4)].join(`
`)}!this.panelId&&!this.scrubbing&&i-this.last>(e.mode==="free"?4050:2700)&&(e.mode==="film"||e.mode==="free"&&!e.touch)&&document.body.classList.add("idle")}};var fc=class{constructor(){this.hz=60,this.last=0,this.free=!1,this.quick=0,this.quiet=[]}tick(t,e,i){let n=t-this.last;if(this.last=t,!e||n<4||n>63){this.quiet.length=0,this.free=!1,this.quick=0;return}if(n<.91*1e3/this.hz?(this.quick++,this.quick>=5&&(this.hz=60,this.quiet.length=0,this.quick=0)):this.quick=0,!i){this.quiet.length=0;return}if(!this.free||(this.quiet.push(n),this.quiet.length<12))return;let r=this.quiet.sort((a,l)=>a-l),o=(r[5]+r[6])/2;if(r[1]>o*.96&&r[9]<o*1.04){let a=Math.round(1e3/o);a>=23&&(this.hz=Math.min(60,a))}this.quiet.length=0}limits(t=!1){let e=t?30:this.hz;return{low:t?21:e*(e<=32?.9:5/6),high:t?27.6:e*(e<=32?.97:58.4/60)}}};var Fo=()=>new Promise(s=>{let t=requestAnimationFrame(()=>{clearTimeout(e),s()}),e=setTimeout(()=>{cancelAnimationFrame(t),s()},92)}),Mi=()=>performance.now()/1e3,i_=["Economy","Balanced","High","Ultra"],S0=s=>Math.max(2,Math.round(s*.5)*2),pc=class{constructor(){this.input={},this.audio=new cc,this.mode="cover",this.t=0,this.anchor=0,this.frame=0,this.clock=0,this.exploreAge=0,this.fps=0,this.frametimes=[],this.gentle=matchMedia("(prefers-reduced-motion: reduce)").matches,this.touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0,this.level=this.touch?1:2,this.quality="auto",this.bad=0,this.good=0,this.adaptTime=Mi()+5,this.cycle=0,this.dirty=!0,this.still=0,this.autoScale=1,this.recovery=0,this.lost=!1,this.manual=null,this.snapshot=null,this.visibility=!1,this.debug=!1,this.canvas=document.getElementById("scene"),this.ui=new dc(this),this.pose=ms(rc),this.last=Mi(),this.cadence=new fc,this.ui.mode()}async prepare(){let t=Mi(),e=this.audio.prepare(),i=await _f(),n=this.view=new zl(this.canvas,i);this.rooms=n.rooms;let{C:r,N:o,O:a,F:l,R1:c,R2:h,R3:d}=this.rooms;this.gates=Sf(this.rooms),this.director=new sc(this.gates),this.audio.rooms=this.rooms,this.audio.gates=this.gates,this.audio.director=this.director;let u=Promise.all([r,o,a].map(Of));this.resize();let f=[()=>t0(r,this.gates),()=>n0(o,this.gates),()=>u0(a,this.gates),()=>f0(l,this.gates),()=>[c,h,d].forEach((y,T)=>e0(y,T+1))];for(let y of f)y(),await Fo();this.water=new ec(this.rooms),this.ball=new ic(this.rooms,this.water,this.audio),this.instrument=new Jl(a),n.instrumentShadow=this.instrument.target,n.init(),await u,this.updateWorld(0),await Fo();let p=Mi(),v=n.gl;for(let y of Object.values(this.rooms))Bh(y),n.shade(y),n.surroundings(y),await Fo();let m=n.size;n.resize(352,198);let g=this.pose;this.mode="paused";for(let y of[0,.45,74.3,149,253,320,352,364,416,466,578])this.t=y,this.pose=this.director.pose(y),this.updateWorld(0),n.draw(this.pose),await Fo();this.t=0,this.mode="cover",this.pose=g,this.ball.reset(),n.resize(m.w,m.h),this.updateWorld(0),n.draw(this.pose),await Fo();let _,M=new Promise(y=>_=setTimeout(y,14e3));await Promise.race([e,M]),clearTimeout(_),(!this.audio.ready||this.audio.failed.length)&&this.ui.notify("Some audio could not be decoded. Visual playback remains available.",9e3),this.canvas.addEventListener("webglcontextlost",y=>{y.preventDefault(),this.lost=!0,this.pause(),n.contextLost(),this.ui.notify("Graphics paused · waiting for the context to return",3e4)}),this.canvas.addEventListener("webglcontextrestored",()=>{n.contextReady(),this.lost=!1,this.instrument.last="",this.ui.notify("Graphics restored"),this.dirty=!0}),document.body.classList.remove("loading"),this.ready=!0,this.ui.ready(),this.ui.sync(!0),this.last=Mi(),this.startup={seconds:this.last-t,warm:this.last-p},this.adaptTime=this.last+6,this.visibility=document.hidden,this.startClock()}startClock(){let t=Mi(),e=n=>{if(this.broken)return;t=Mi(),this.rescue=!1;let r=this.mode==="cover"||this.mode==="paused";this.cadence.tick(n,!this.visibility&&!this.lost,r);let o=this.frame;requestAnimationFrame(e),this.loop(),this.cadence.free=r&&o===this.frame},i=()=>{if(this.broken)return;let n=!this.visibility&&!document.hidden&&!this.lost&&Mi()-t>.4;n&&(this.rescue=!0,this.cadence.free=!1,this.loop()),setTimeout(i,n?33:405)};requestAnimationFrame(e),setTimeout(i,435)}setQuality(t){this.quality=t,this.level=t==="auto"?this.touch?1:2:+t,this.autoScale=1,this.bad=this.good=this.recovery=0,this.adaptTime=Mi()+5,this.resize()}resize(){if(!this.view)return;let t=this.canvas.clientWidth||innerWidth,e=this.canvas.clientHeight||innerHeight,i=devicePixelRatio||1,n=[768*493,1280*800,1920*1200,4096*2304],r=Math.min(this.level===3?Math.max(1,i):i,Math.sqrt(n[this.level]/(t*e)))*this.autoScale;this.view.options.level=this.level,this.view.smallScreen=this.touch&&this.level<2,this.view.resize(S0(t*r),S0(e*r)),this.mode==="paused"&&!this.forced&&(this.pose=this.guide(this.t)),this.dirty=!0,this.ui.sync(!0)}adapt(t){if(t<this.adaptTime||this.quality!=="auto"||this.frametimes.length<54)return;this.adaptTime=t+1.65;let{low:e,high:i}=this.cadence.limits(this.rescue);if(this.bad=this.fps<e?this.bad+1:0,this.good=this.fps>i?this.good+1:0,this.bad>=2){if(this.autoScale>.82)this.autoScale=.81;else if(this.level>0)this.level--,this.autoScale=1;else return;this.bad=this.good=0,this.recovery=Math.min(4,this.recovery+1),this.resize(),this.adaptTime=t+3}else if(this.good>7+this.recovery*3&&(this.level<2||this.autoScale<1)){if(this.autoScale<1)this.autoScale=1;else if(!this.touch||this.level<1)this.level++,this.autoScale=.81;else return;this.bad=this.good=0,this.resize(),this.adaptTime=t+4}}setMode(t){this.mode=t,this.view?.post.temporal.forget(),this.ui.mode(),this.dirty=!0,this.ui.wake(),this.frametimes.length=0,this.adaptTime=Mi()+3,this.last=Mi()}start(t){if(this.ready){try{this.audio.setMute(!t)}catch{this.audio.muted=!0,this.ui.notify("Sound unavailable · starting muted")}this.ui.panel(),this.play(0)}}guide(t){let e=this.gentle?this.director.gentlePose(t):this.director.pose(t),{w:i,h:n}=this.view.size,r=i/n;if(r<1.08){let o=1-Ot(1.81,5.1,t)+ve(t,546.75,550.29,553.63,556.25)+Ot(595.76,598.76,t);e.q.premultiply(It(kt,.18*o*Ot(1.06,.5,r))),e.fov+=o*vt((.68-r)*39,0,15)}return e}setGentle(t){this.gentle=t,this.dirty=!0,this.mode==="paused"&&(this.pose=this.guide(this.t))}play(t=this.t){this.ready&&(this.t=nn(t,600),this.anchor=Mi()-this.t,this.clearVisit(),this.setMode("film"),this.pose=this.guide(this.t),this.audio.sync(this.pose,this.t,"film",!0))}pause(){this.mode==="film"&&(this.setMode("paused"),this.audio.sync(this.pose,this.t,"paused"))}toggle(){this.mode==="cover"?this.start(!0):this.mode==="free"?this.resume():this.mode==="return"?this.play():this.mode==="film"?this.pause():this.play()}home(){this.ready&&(this.ui.panel(),this.t=0,this.clearVisit(),this.setMode("cover"),this.audio.sync(this.pose,this.t,"off"),this.pose=ms(rc),this.ui.setHidden(!1))}seek(t,e=this.mode==="film"){if(this.ready){if(t=vt(t,0,599.99999),e){this.play(t);return}this.clearVisit(),this.t=t,this.setMode("paused"),this.pose=this.guide(t),this.audio.sync(this.pose,this.t,"paused"),this.dirty=!0}}clearVisit(){this.walk=null,this.manual=null,this.forced=null,this.exploreAge=0,this.water.rings.length=0,this.ball.reset(),this.ui.release()}explore(){if(!(!this.ready||this.mode==="cover"||this.mode==="free")){if(this.ui.panel(),this.mode==="return"){this.pose.atlas&&(this.pose=this.walk.branch(this.pose)),this.shutter=this.door>.5?1:0,this.setMode("free"),this.audio.sync(this.pose,this.t,"free");return}this.resumePlaying=this.mode!=="paused",this.updateWorld(0),this.exploreAge=0,this.walk=new ac(this.rooms,this.pose,{hinge:()=>this.door,cross:t=>{(t.id==="cabinet"||t.id==="keyhole")&&(this.shutter=1),this.audio.fx("pivot",t.out.room.id,t.out.center,.29,{rate:.884}),t.id==="threshold"&&this.audio.play&&this.audio.ctx&&[50,57,64,71].forEach((e,i)=>this.audio.play({name:"glass",n:e,gain:.039,dur:6,music:!0},this.audio.ctx.currentTime+i*.047,0,"free"))},step:t=>this.audio.fx("heel",t.room,t.p.clone().addScaledVector(kt,-1.38),.23,{rate:.8+.22*Math.random(),cat:t.room==="C"&&t.p.distanceTo(Wn)<4.07})}),this.pose=this.walk.pose,this.manual={...Ro(this.t),spin:!0,axis:0},this.manualDoor=!1,this.shutter=this.door>.01&&this.byCase(6.1)?1:this.door,this.resetExperiment=!1,this.freeFold=!1,this.freeDrop=this.t>=554?600+qi-this.t:this.t>=Xi-3.1&&this.t<=Xi+9?Xi-this.t:this.t<qi+9?qi-this.t:-100,this.heardFall=this.freeDrop<=0,this.foldElapsed=0,this.exhibitTime=0,this.visitLab=!1,this.foldingTo=Os(this.t)[0]>.22?-1:1,this.lastRipple=this.clock,this.setMode("free"),this.ui.notify(this.touch?"Left thumb to walk · drag to look":"WASD to walk · drag to look · Q / E height · B ball",3450),this.audio.sync(this.pose,this.t,"free")}}resume(){if(!this.walk)return;this.ui.panel(),this.ui.release(),this.forced=null;let t=this.visitLab||this.foldElapsed>.02||Math.abs(this.door-ve(this.t,236.45,241.87,489,518))>.1,e=this.walk.returnToFilm(this.gentle,t?1.48:0);if(e<.04){this.finishReturn();return}this.setMode("return"),this.ui.notify("Returning to "+this.ui.timeText(this.t),Math.min(1980,e*960))}finishReturn(){this.resumePlaying?this.play():this.seek(this.t,!1)}release(){if(this.mode!=="free"&&this.explore(),this.mode==="free"){if(!this.ball.launch(this.pose)){this.ui.notify("Take a step clear before releasing the ball",1800);return}this.resetExperiment=!1,this.audio.fx("pivot",this.pose.room,this.pose.p,.32,{rate:1.18}),this.ui.notify("Ball released · R to reset",1550),this.ui.sync(!0)}}resetBall(){this.resetExperiment=!0,this.ball.reset(),this.ui.notify("Ball reset"),this.ui.sync(!0)}byStudy(){return this.walk?.inspect?.study||bf(this.rooms[this.pose.room],this.pose)}inspect(t){let e=this.walk;if(e.inspect){e.inspect.dir*=-1;return}e.inspect=Nl.start(e,t),this.ui.notify(e.inspect?t.name+" · "+(this.touch?"drag to take control":"X to pull back"):"Move a little clear of the plinth",1780),this.ui.sync(!0)}byCase(t,e=!1){let i=this.pose.room==="C"?this.gates?.cabinet:this.pose.room==="N"?this.gates?.keyhole:null;return!!i&&i.center.distanceTo(this.pose.p)<t&&(!e||i.side(this.pose.p)>0)}toggleCabinet(t=!1){this.mode==="free"&&(this.manualDoor=!t,this.shutter=t||this.shutter<=.5?1:0,this.audio.fx("leaf","C",Wn,.72,{rate:this.shutter?.933:1.12,cat:!0}))}interact(){this.mode!=="free"&&this.explore(),this.byStudy()?this.inspect(this.byStudy()):this.pose.room==="O"?this.ui.panel("lab"):this.byCase(5.9)?this.toggleCabinet():this.pose.room==="C"&&this.pose.p.distanceTo(be)<7?(this.water.strike(be,this.clock,1.9),this.audio.fx("water","C",be,1)):this.pose.room==="F"&&(this.freeFold=!this.freeFold)}frameLab(){if(this.pose.room!=="O"||this.mode!=="free")return;let t=document.getElementById("lab"),e=this.canvas.getBoundingClientRect(),i=t.getBoundingClientRect(),n=t.hidden||i.top>=e.bottom||i.left>=e.right?0:vt(1-i.left/e.width,0,.33);this.walk.inspect=Mf(this.walk,this.manual,n),this.walk.inspect||this.ui.notify("Move clear of the arcade to reframe",1700)}labReset(){this.manual={solid:8,angle:[.47,-.36,.25],slice:0,section:0,mode:"projection",scale:1.51,axis:0,spin:!1,labels:!1,plan:0},this.ui.labSync()}updateWorld(t){let e=this.mode==="free"||this.mode==="return",i=this.mode==="cover",n=this.t,r=this.rooms,o=e?this.exploreAge:0,a=n+o,l=this.mode==="return"?Ot(0,Math.min(2.4,this.walk.duration),this.walk.clock-this.walk.duration+Math.min(2.4,this.walk.duration)):0,c=i?16+this.clock*.64:a;for(let p of Object.values(r))p.u.uTime.value=nn(c,600),p.bob&&Zf(p,e?this.t:c,e?o:0);let h=ve(n,236.45,241.87,489,518);if(e){this.byCase(6.1)||(this.manualDoor=!1),!this.manualDoor&&this.byCase(this.pose.room==="N"?4.48:3.07,!0)&&this.shutter<.9999&&this.mode==="free"&&this.toggleCabinet(!0);let p=t*(this.shutter>0&&this.pose.room==="N"?.954:.651),v=vt(this.door+vt(this.shutter-this.door,-p,p));v!==this.door&&(Kh(this.gates,this.pose,.123,this.door,v)||Kh(this.gates,this.ball.body,.119,this.door,v))&&(v=this.door),h=this.mode==="return"&&this.pose.hinge!=null?this.pose.hinge:Yt(v,h,l)}this.gates.keyhole.swing=e&&this.shutter>0&&h<.752,this.door=h,r.N.u.uDoor.value=h,this.gates.cabinet.open=this.gates.keyhole.open=h>.025,Qf(r.C,h);let d=this.pose.bearing??-at,u=!1;for(let[p,v]of r.C.rows.entries()){let m=e&&this.pose.rowBits!=null?!!(this.pose.rowBits&1<<p):d>v.theta;v.part.visible!==m&&(u=!0),v.part.visible=m}if(u&&this.mode==="free"&&this.pose.room==="C"&&this.clock>=(this.nextOrderSound||0)){let p=this.pose.p.distanceTo(fe),v=.21*(1-.77*Ot(2.07,4.7,p));this.nextOrderSound=this.clock+1.84,this.audio.fx("masonry","C",fe,v,{duration:1.77,rate:.704,filter:813,wet:.47})}if(i0(r.N,c),!this.instrument.last||["N","O","F"].includes(this.pose.room)){if(this.mode==="free"&&this.manual&&this.pose.room==="O"){this.exhibitTime+=t,this.visitLab=!0;let v=this.manual;if(v.spin){let m=Ot(0,.8,this.exhibitTime)*(this.gentle?.55:1);for(let g=0;g<3;g++)v.angle[g]+=m*[.141,.081,.079][g]*t}v.scale=Yt(v.scale,1.51+.73*v.plan,1-Math.exp(-t*3.11)),v.section>0&&v.section<1&&(v.section=Yt(v.section,v.section>.5?1:0,1-Math.exp(-t*4)))}let p=e?this.manual:null;if(p&&l>0){let v=Ro(n),m=p,g=y=>Yt(m[y],v[y],l),_=m.solid===v.solid,M=_?1:1-ve(l,.01,.488,.512,.99);p={..._||l<.5?m:v,scale:M*g("scale"),plan:g("plan"),angle:m.angle.map((y,T)=>y+xo(v.angle[T]-y)*l),slice:g("slice"),section:g("section")}}this.instrument.update(this.view,n,p)}if(["F","O","N"].includes(this.pose.room)||!r.F.fourthKey){this.mode==="free"&&this.freeFold&&this.pose.room==="F"&&(this.foldElapsed+=t*(this.gentle?.55:1));let p=Os(n),v=p;if(e&&this.foldElapsed>0){let m=this.foldElapsed*.354,g=this.foldingTo,_=g>0?[.532,.188,-.243]:[-.75,.484,.288],M=g<0?[.532,.188,-.243]:[-.75,.484,.288],y=m<at?p:M,T=.5-.5*Math.cos(m);v=y.map((A,x)=>Yt(Yt(A,_[x],T),p[x],l))}p0(r.F,n,v)}let f=e&&o<=this.freeDrop+9;f&&!this.heardFall&&o>=this.freeDrop&&(this.audio.fx("water","C",be,.93),this.lastRipple=this.clock,this.heardFall=!0),e&&!f&&this.pose.room==="C"&&this.clock-this.lastRipple>16.8&&(this.water.strike(be,this.clock,1.56),this.lastRipple=this.clock,this.audio.fx("water","C",be,.657)),this.water.update(i?16:a,this.clock,e&&!f),e&&this.ball.body?this.ball.step(t,this.clock):(!e||!this.resetExperiment)&&this.ball.film(i||e&&(n<246||n>366)?0:a)}loop(){if(this.broken||this.visibility||this.lost)return;let t=Mi(),e=t-this.last,i=this.mode==="paused",n=this.level===3?16:this.level>=1?8:1;if(this.dirty&&(this.still=0,this.view.post.temporal.forget()),!this.dirty&&(i&&this.still>=n||this.mode==="cover"&&e<(this.gentle?1.1:.0435)))return;let r=vt(e,0,.122);if(this.last=t,this.clock+=r,this.mode==="film"){let c=t-this.anchor;if(c>=600){let h=Math.floor(c/600);this.anchor+=600*h,this.cycle+=h,c-=600*h}this.t=c,this.pose=this.guide(this.t)}else if(this.mode==="free")this.exploreAge+=r,this.pose=this.forced||this.walk.frame(r,this.ui.input(),this.gentle);else if(this.mode==="return"){let c=this.walk.unwind(r);if(c)this.pose=c;else{this.finishReturn();return}}else this.mode==="cover"&&(this.pose=ms(rc));this.mode==="paused"&&this.forced&&(this.pose=this.forced),this.updateWorld(r);let o=this.mode==="film"?"film":this.mode==="free"||this.mode==="return"?"free":"paused";this.audio.sync(this.pose,this.t,o),this.audio.carriage(this.ball.body);let a=Mi(),l=i&&n>1?"still":this.level>=2&&this.mode!=="cover"?"live":"centre";this.view.draw(this.pose,l),i&&this.still++,this.cpuMs=(Mi()-a)*1e3,this.frame++,this.dirty=!1,(this.mode==="film"||this.mode==="free")&&e>0&&e<.361&&(this.frametimes.push(e),this.frametimes.length>116&&this.frametimes.shift(),this.fps=this.frametimes.length/this.frametimes.reduce((c,h)=>c+h,0),this.adapt(t)),this.snapshot&&(!i||this.still>=n)&&this.saveFrame(),this.ui.sync(),this.sample?.(t)}visibilityChange(){this.ready&&(this.visibility=document.hidden,this.visibility?(this.ui.release(),this.audio.ctx&&this.audio.ctx.suspend().catch(()=>{})):(this.last=Mi(),this.anchor=this.last-this.t,this.dirty=!0,this.audio.ctx?.resume().catch(()=>{}),this.mode==="film"&&this.audio.sync(this.pose,this.t,"film",!0)))}capture(){this.snapshot=!0,this.dirty=!0}saveFrame(){this.snapshot=!1,this.canvas.toBlob(t=>{if(!t){this.ui.notify("Frame unavailable");return}let e=document.createElement("a"),i=URL.createObjectURL(t);e.href=i,e.download="Fourth-Dimension-"+this.pose.room+"-"+this.t.toFixed(2).replace(".","s")+".jpg",e.click(),setTimeout(()=>URL.revokeObjectURL(i),1e4),this.ui.notify("Frame saved")},"image/jpeg",.978)}state(){let t=this.view,e=this.pose;return{ready:!!this.ready,time:this.t,act:vo(this.t)+1,cycle:this.cycle,mode:this.mode,room:e.room,p:e.p.toArray(),q:e.q.toArray(),fov:e.fov,door:this.door,theta:e.bearing,chart:e.chart,frames:this.frame,targetHz:this.cadence.hz,driver:this.rescue?"watchdog":"rAF",display:i_[this.level],auto:this.quality==="auto",fps:this.fps,cpuMs:this.cpuMs,...t.size,...t.stat,framebufferMiB:t.framebufferMiB(),probes:Object.values(this.rooms).filter(i=>i.u.uBaked.value).map(i=>i.id),audio:this.audio.status(),lab:this.instrument.info,gates:this.walk?.gates.slice(),ball:this.ball.body?{id:this.ball.body.id,room:this.ball.body.room,p:this.ball.body.p.toArray(),v:this.ball.body.v.toArray(),gates:this.ball.crossings.slice()}:null,inspecting:this.walk?.inspect?.study?.id||null,drops:this.water.count,options:{...this.view.options,gentle:this.gentle},rowCount:this.rooms.C.rows.filter(i=>i.part.visible).length}}};var In=new pc,n_={get ready(){return!!In.ready},state:()=>In.state(),seek:s=>In.seek(s,!1),play:s=>In.play(s),pause:()=>In.pause(),setUI:s=>In.ui.setHidden(!s),explore:()=>In.explore(),resume:()=>In.resume()};window.__fourth=n_;location.hash==="#proof"&&(window.__museum=In);In.prepare().catch(s=>{let t=document.getElementById("error");t.hidden=!1,t.textContent="The gallery could not open. Please use a current browser with WebGL 2 and hardware acceleration enabled.",console.error(s)});})();
