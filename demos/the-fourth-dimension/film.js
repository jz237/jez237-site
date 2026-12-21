(()=>{var Ld=0,gu=1,Dd=2;var Pa=1,Nd=2,To=3,ir=0,Pi=1,Ee=2,Ur=0,Ao=1,Ia=2,xu=3,vu=4,Ud=5;var Fr=100,Fd=101,Od=102,Bd=103,kd=104,zd=200,Vd=201,Gd=202,Hd=203,yu=204,_u=205,Wd=206,qd=207,Xd=208,Yd=209,Zd=210,jd=211,Jd=212,Kd=213,$d=214,ic=0,nc=1,sc=2,Js=3,rc=4,oc=5,ac=6,lc=7,bu=0,Qd=1,tp=2,hs=0,Mu=1,Su=2,wu=3,Tu=4,Au=5,Eu=6,Cu=7;var Ru=300,Or=301,Eo=302,Ic=303,Lc=304,xo=1e3,Cn=1001,cc=1002,ii=1003,ep=1004;var La=1005;var Ye=1006,Dc=1007;var ji=1008;var Ji=1009,Pu=1010,Iu=1011,Co=1012,Nc=1013,di=1014,Dn=1015,jn=1016,Uc=1017,Fc=1018,Br=1020,Lu=35902,Du=35899,Nu=1021,Uu=1022,pn=1023,Rs=1026,Ls=1027,us=1028,Oc=1029,nr=1030,Bc=1031;var kc=1033,Da=33776,Na=33777,Ua=33778,Fa=33779,zc=35840,Vc=35841,Gc=35842,Hc=35843,Wc=36196,qc=37492,Xc=37496,Yc=37488,Zc=37489,Oa=37490,jc=37491,Jc=37808,Kc=37809,$c=37810,Qc=37811,th=37812,eh=37813,ih=37814,nh=37815,sh=37816,rh=37817,oh=37818,ah=37819,lh=37820,ch=37821,hh=36492,uh=36494,fh=36495,dh=36283,ph=36284,Ba=36285,mh=36286;var fa=2300,hc=2301,Ql=2302,lu=2303,cu=2400,hu=2401,uu=2402;var ip=3200;var Fu=0,np=1,Jn="",hn="srgb",da="srgb-linear",pa="linear",Ie="srgb";var tc=7680;var sp=519,rp=512,op=513,ap=514,Ds=515,lp=516,cp=517,Ou=518,Bu=519,hp=35044,Gi=35048;var ku="300 es",Rn=2e3,ma=2001;function K1(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function $1(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function vo(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function up(){let s=vo("canvas");return s.style.display="block",s}var id={},yo=null;function zu(...s){let t="THREE."+s.shift();yo?yo("log",t,...s):console.log(t,...s)}function fp(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Qt(...s){s=fp(s);let t="THREE."+s.shift();if(yo)yo("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function ee(...s){s=fp(s);let t="THREE."+s.shift();if(yo)yo("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function ua(...s){let t=s.join(" ");t in id||(id[t]=!0,Qt(...s))}function dp(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var pp={[ic]:ic,[sc]:ac,[rc]:rc,[Js]:oc,[nc]:nc,[ac]:sc,[lc]:lc,[oc]:Js},ls=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,o=n.length;r<o;r++)n[r].call(this,t);t.target=null}}},Bi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var B0=Math.PI/180,uc=180/Math.PI;function ka(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Bi[s&255]+Bi[s>>8&255]+Bi[s>>16&255]+Bi[s>>24&255]+"-"+Bi[t&255]+Bi[t>>8&255]+"-"+Bi[t>>16&15|64]+Bi[t>>24&255]+"-"+Bi[e&63|128]+Bi[e>>8&255]+"-"+Bi[e>>16&255]+Bi[e>>24&255]+Bi[i&255]+Bi[i>>8&255]+Bi[i>>16&255]+Bi[i>>24&255]).toLowerCase()}function de(s,t,e){return Math.max(t,Math.min(e,s))}function Q1(s,t){return(s%t+t)%t}function k0(s,t,e){return(1-e)*s+e*t}function mp(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Vu(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function tg(s,t){if(t.constructor===Float32Array)return s;let e=Vu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function eg(s,t){if(t.constructor===Float32Array)return s;let e=Vu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var ie=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=de(this.x,t.x,e.x),this.y=de(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=de(this.x,t,e),this.y=de(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(de(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(de(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*n+t.x,this.y=r*n+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},We=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,o,a){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(u!==x||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){let v=Math.acos(m),b=Math.sin(v);g=Math.sin(g*v)/b,a=Math.sin(a*v)/b,l=l*g+f*a,c=c*g+d*a,h=h*g+p*a,u=u*g+x*a}else{l=l*g+f*a,c=c*g+d*a,h=h*g+p*a,u=u*g+x*a;let v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,o){let a=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-a*d,t[e+2]=c*p+h*d+a*f-l*u,t[e+3]=h*p-a*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(n/2),u=a(r/2),f=l(i/2),d=l(n/2),p=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Qt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=i+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-n)*d}else if(i>a&&i>u){let d=2*Math.sqrt(1+i-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(n+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-i-u);this._w=(r-c)/d,this._x=(n+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-a);this._w=(o-n)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(de(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+n*c-r*l,this._y=n*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-n*a,this._w=o*h-i*a-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,n=-n,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Z=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(nd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(nd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*n-a*i),h=2*(a*e-r*n),u=2*(r*i-o*e);return this.x=e+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=n+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=de(this.x,t.x,e.x),this.y=de(this.y,t.y,e.y),this.z=de(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=de(this.x,t,e),this.y=de(this.y,t,e),this.z=de(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(de(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=n*l-r*a,this.y=r*o-i*l,this.z=i*a-n*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return z0.copy(this).projectOnVector(t),this.sub(z0)}reflect(t){return this.sub(z0.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(de(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},z0=new Z,nd=new We,$t=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c)}set(t,e,i,n,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],x=n[0],m=n[3],g=n[6],v=n[1],b=n[4],_=n[7],M=n[2],A=n[5],y=n[8];return r[0]=o*x+a*v+l*M,r[3]=o*m+a*b+l*A,r[6]=o*g+a*_+l*y,r[1]=c*x+h*v+u*M,r[4]=c*m+h*b+u*A,r[7]=c*g+h*_+u*y,r[2]=f*x+d*v+p*M,r[5]=f*m+d*b+p*A,r[8]=f*g+d*_+p*y,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+n*r*c-n*o*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,p=e*u+i*f+n*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(n*c-h*i)*x,t[2]=(a*i-n*o)*x,t[3]=f*x,t[4]=(h*e-n*l)*x,t[5]=(n*r-a*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-n*c,n*l,-n*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return ua("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(V0.makeScale(t,e)),this}rotate(t){return ua("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(V0.makeRotation(-t)),this}translate(t,e){return ua("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(V0.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},V0=new $t,sd=new $t().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),rd=new $t().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ig(){let s={enabled:!0,workingColorSpace:da,spaces:{},convert:function(n,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ie&&(n.r=Cs(n.r),n.g=Cs(n.g),n.b=Cs(n.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ie&&(n.r=go(n.r),n.g=go(n.g),n.b=go(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Jn?pa:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,o){return n.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[da]:{primaries:t,whitePoint:i,transfer:pa,toXYZ:sd,fromXYZ:rd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:t,whitePoint:i,transfer:Ie,toXYZ:sd,fromXYZ:rd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),s}var ve=ig();function Cs(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function go(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var to,fc=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{to===void 0&&(to=vo("canvas")),to.width=t.width,to.height=t.height;let n=to.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=to}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=vo("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let o=0;o<r.length;o++)r[o]=Cs(r[o]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Cs(e[i]/255)*255):e[i]=Cs(e[i]);return{data:e,width:t.width,height:t.height}}else return Qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},ng=0,Pr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=ka(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let o=0,a=n.length;o<a;o++)n[o].isDataTexture?r.push(G0(n[o].image)):r.push(G0(n[o]))}else r=G0(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function G0(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?fc.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Qt("Texture: Unable to serialize Texture."),{})}var sg=0,H0=new Z,Vi=class s extends ls{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=Cn,n=Cn,r=Ye,o=ji,a=pn,l=Ji,c=s.DEFAULT_ANISOTROPY,h=Jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sg++}),this.uuid=ka(),this.name="",this.source=new Pr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $t,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(H0).x}get height(){return this.source.getSize(H0).y}get depth(){return this.source.getSize(H0).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Qt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ru)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case xo:t.x=t.x-Math.floor(t.x);break;case Cn:t.x=t.x<0?0:1;break;case cc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case xo:t.y=t.y-Math.floor(t.y);break;case Cn:t.y=t.y<0?0:1;break;case cc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Vi.DEFAULT_IMAGE=null;Vi.DEFAULT_MAPPING=Ru;Vi.DEFAULT_ANISOTROPY=1;var ce=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*n+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*n+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*n+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*n+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,_=(d+1)/2,M=(g+1)/2,A=(h+f)/4,y=(u+x)/4,S=(p+m)/4;return b>_&&b>M?b<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(b),n=A/i,r=y/i):_>M?_<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(_),i=A/n,r=S/n):M<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(M),i=y/r,n=S/r),this.set(i,n,r,e),this}let v=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(u-x)/v,this.z=(f-h)/v,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=de(this.x,t.x,e.x),this.y=de(this.y,t.y,e.y),this.z=de(this.z,t.z,e.z),this.w=de(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=de(this.x,t,e),this.y=de(this.y,t,e),this.z=de(this.z,t,e),this.w=de(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(de(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},dc=class extends ls{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ye,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ce(0,0,t,e),this.scissorTest=!1,this.viewport=new ce(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new Vi({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ye,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Pr(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ke=class extends dc{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},ga=class extends Vi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ii,this.minFilter=ii,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var _o=class extends Vi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ii,this.minFilter=ii,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var gt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,o,a,l,c,h,u,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c,h,u,f,d,p,x,m)}set(t,e,i,n,r,o,a,l,c,h,u,f,d,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/eo.setFromMatrixColumn(t,0).length(),r=1/eo.setFromMatrixColumn(t,1).length(),o=1/eo.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-x*c,e[9]=-a*l,e[2]=x-f*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f+x*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=x+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f-x*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=x-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+x,e[1]=l*u,e[5]=x*c+f,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,d=o*c,p=a*l,x=a*c;e[0]=l*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*l,d=o*c,p=a*l,x=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(rg,t,og)}lookAt(t,e,i){let n=this.elements;return ln.subVectors(t,e),ln.lengthSq()===0&&(ln.z=1),ln.normalize(),qs.crossVectors(i,ln),qs.lengthSq()===0&&(Math.abs(i.z)===1?ln.x+=1e-4:ln.z+=1e-4,ln.normalize(),qs.crossVectors(i,ln)),qs.normalize(),Pl.crossVectors(ln,qs),n[0]=qs.x,n[4]=Pl.x,n[8]=ln.x,n[1]=qs.y,n[5]=Pl.y,n[9]=ln.y,n[2]=qs.z,n[6]=Pl.z,n[10]=ln.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],x=i[6],m=i[10],g=i[14],v=i[3],b=i[7],_=i[11],M=i[15],A=n[0],y=n[4],S=n[8],I=n[12],E=n[1],R=n[5],N=n[9],k=n[13],L=n[2],O=n[6],X=n[10],z=n[14],tt=n[3],W=n[7],$=n[11],ct=n[15];return r[0]=o*A+a*E+l*L+c*tt,r[4]=o*y+a*R+l*O+c*W,r[8]=o*S+a*N+l*X+c*$,r[12]=o*I+a*k+l*z+c*ct,r[1]=h*A+u*E+f*L+d*tt,r[5]=h*y+u*R+f*O+d*W,r[9]=h*S+u*N+f*X+d*$,r[13]=h*I+u*k+f*z+d*ct,r[2]=p*A+x*E+m*L+g*tt,r[6]=p*y+x*R+m*O+g*W,r[10]=p*S+x*N+m*X+g*$,r[14]=p*I+x*k+m*z+g*ct,r[3]=v*A+b*E+_*L+M*tt,r[7]=v*y+b*R+_*O+M*W,r[11]=v*S+b*N+_*X+M*$,r[15]=v*I+b*k+_*z+M*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],v=l*d-c*f,b=a*d-c*u,_=a*f-l*u,M=o*d-c*h,A=o*f-l*h,y=o*u-a*h;return e*(x*v-m*b+g*_)-i*(p*v-m*M+g*A)+n*(p*b-x*M+g*y)-r*(p*_-x*A+m*y)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-i*(r*h-a*l)+n*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],v=e*a-i*o,b=e*l-n*o,_=e*c-r*o,M=i*l-n*a,A=i*c-r*a,y=n*c-r*l,S=h*x-u*p,I=h*m-f*p,E=h*g-d*p,R=u*m-f*x,N=u*g-d*x,k=f*g-d*m,L=v*k-b*N+_*R+M*E-A*I+y*S;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/L;return t[0]=(a*k-l*N+c*R)*O,t[1]=(n*N-i*k-r*R)*O,t[2]=(x*y-m*A+g*M)*O,t[3]=(f*A-u*y-d*M)*O,t[4]=(l*E-o*k-c*I)*O,t[5]=(e*k-n*E+r*I)*O,t[6]=(m*_-p*y-g*b)*O,t[7]=(h*y-f*_+d*b)*O,t[8]=(o*N-a*E+c*S)*O,t[9]=(i*E-e*N-r*S)*O,t[10]=(p*A-x*_+g*v)*O,t[11]=(u*_-h*A-d*v)*O,t[12]=(a*I-o*R-l*S)*O,t[13]=(e*R-i*I+n*S)*O,t[14]=(x*b-p*M-m*v)*O,t[15]=(h*M-u*b+f*v)*O,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-n*l,c*l+n*a,0,c*a+n*l,h*a+i,h*l-n*o,0,c*l-n*a,h*l+n*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,o){return this.set(1,i,r,0,t,1,o,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,p=r*u,x=o*h,m=o*u,g=a*u,v=l*c,b=l*h,_=l*u,M=i.x,A=i.y,y=i.z;return n[0]=(1-(x+g))*M,n[1]=(d+_)*M,n[2]=(p-b)*M,n[3]=0,n[4]=(d-_)*A,n[5]=(1-(f+g))*A,n[6]=(m+v)*A,n[7]=0,n[8]=(p+b)*y,n[9]=(m-v)*y,n[10]=(1-(f+x))*y,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=eo.set(n[0],n[1],n[2]).length(),a=eo.set(n[4],n[5],n[6]).length(),l=eo.set(n[8],n[9],n[10]).length();r<0&&(o=-o),Wn.copy(this);let c=1/o,h=1/a,u=1/l;return Wn.elements[0]*=c,Wn.elements[1]*=c,Wn.elements[2]*=c,Wn.elements[4]*=h,Wn.elements[5]*=h,Wn.elements[6]*=h,Wn.elements[8]*=u,Wn.elements[9]*=u,Wn.elements[10]*=u,e.setFromRotationMatrix(Wn),i.x=o,i.y=a,i.z=l,this}makePerspective(t,e,i,n,r,o,a=Rn,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(i-n),f=(e+t)/(e-t),d=(i+n)/(i-n),p,x;if(l)p=r/(o-r),x=o*r/(o-r);else if(a===Rn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===ma)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,o,a=Rn,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-n),f=-(e+t)/(e-t),d=-(i+n)/(i-n),p,x;if(l)p=1/(o-r),x=o/(o-r);else if(a===Rn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===ma)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},eo=new Z,Wn=new gt,rg=new Z(0,0,0),og=new Z(1,1,1),qs=new Z,Pl=new Z,ln=new Z,od=new gt,ad=new We,Ks=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],o=n[4],a=n[8],l=n[1],c=n[5],h=n[9],u=n[2],f=n[6],d=n[10];switch(e){case"XYZ":this._y=Math.asin(de(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-de(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(de(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-de(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(de(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-de(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return od.makeRotationFromQuaternion(t),this.setFromRotationMatrix(od,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ad.setFromEuler(this),this.setFromQuaternion(ad,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ks.DEFAULT_ORDER="XYZ";var bo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ag=0,ld=new Z,io=new We,Ss=new gt,Il=new Z,ra=new Z,lg=new Z,cg=new We,cd=new Z(1,0,0),hd=new Z(0,1,0),ud=new Z(0,0,1),fd={type:"added"},hg={type:"removed"},no={type:"childadded",child:null},W0={type:"childremoved",child:null},fn=class s extends ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ag++}),this.uuid=ka(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new Z,e=new Ks,i=new We,n=new Z(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new gt},normalMatrix:{value:new $t}}),this.matrix=new gt,this.matrixWorld=new gt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return io.setFromAxisAngle(t,e),this.quaternion.multiply(io),this}rotateOnWorldAxis(t,e){return io.setFromAxisAngle(t,e),this.quaternion.premultiply(io),this}rotateX(t){return this.rotateOnAxis(cd,t)}rotateY(t){return this.rotateOnAxis(hd,t)}rotateZ(t){return this.rotateOnAxis(ud,t)}translateOnAxis(t,e){return ld.copy(t).applyQuaternion(this.quaternion),this.position.add(ld.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(cd,t)}translateY(t){return this.translateOnAxis(hd,t)}translateZ(t){return this.translateOnAxis(ud,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ss.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Il.copy(t):Il.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),ra.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ss.lookAt(ra,Il,this.up):Ss.lookAt(Il,ra,this.up),this.quaternion.setFromRotationMatrix(Ss),n&&(Ss.extractRotation(n.matrixWorld),io.setFromRotationMatrix(Ss),this.quaternion.premultiply(io.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ee("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(fd),no.child=t,this.dispatchEvent(no),no.child=null):ee("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(hg),W0.child=t,this.dispatchEvent(W0),W0.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ss.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ss.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ss),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(fd),no.child=t,this.dispatchEvent(no),no.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ra,t,lg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ra,cg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(a=>({...a})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));n.material=a}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let a=0;a<this.children.length;a++)n.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];n.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=n,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};fn.DEFAULT_UP=new Z(0,1,0);fn.DEFAULT_MATRIX_AUTO_UPDATE=!0;fn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var zi=class extends fn{constructor(){super(),this.isGroup=!0,this.type="Group"}},ug={type:"move"},Mo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,i),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(a.matrix.fromArray(n.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,n.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(n.linearVelocity)):a.hasLinearVelocity=!1,n.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(n.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ug)))}return a!==null&&(a.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new zi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},gp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xs={h:0,s:0,l:0},Ll={h:0,s:0,l:0};function q0(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var be=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=hn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ve.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=ve.workingColorSpace){return this.r=t,this.g=e,this.b=i,ve.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=ve.workingColorSpace){if(t=Q1(t,1),e=de(e,0,1),i=de(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=q0(o,r,t+1/3),this.g=q0(o,r,t),this.b=q0(o,r,t-1/3)}return ve.colorSpaceToWorking(this,n),this}setStyle(t,e=hn){function i(r){r!==void 0&&parseFloat(r)<1&&Qt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=n[1],a=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Qt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=hn){let i=gp[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Cs(t.r),this.g=Cs(t.g),this.b=Cs(t.b),this}copyLinearToSRGB(t){return this.r=go(t.r),this.g=go(t.g),this.b=go(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=hn){return ve.workingToColorSpace(ki.copy(this),t),Math.round(de(ki.r*255,0,255))*65536+Math.round(de(ki.g*255,0,255))*256+Math.round(de(ki.b*255,0,255))}getHexString(t=hn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ve.workingColorSpace){ve.workingToColorSpace(ki.copy(this),e);let i=ki.r,n=ki.g,r=ki.b,o=Math.max(i,n,r),a=Math.min(i,n,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ve.workingColorSpace){return ve.workingToColorSpace(ki.copy(this),e),t.r=ki.r,t.g=ki.g,t.b=ki.b,t}getStyle(t=hn){ve.workingToColorSpace(ki.copy(this),t);let e=ki.r,i=ki.g,n=ki.b;return t!==hn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Xs),this.setHSL(Xs.h+t,Xs.s+e,Xs.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Xs),t.getHSL(Ll);let i=k0(Xs.h,Ll.h,e),n=k0(Xs.s,Ll.s,e),r=k0(Xs.l,Ll.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ki=new be;be.NAMES=gp;var xa=class extends fn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ks,this.environmentIntensity=1,this.environmentRotation=new Ks,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},qn=new Z,ws=new Z,X0=new Z,Ts=new Z,so=new Z,ro=new Z,dd=new Z,Y0=new Z,Z0=new Z,j0=new Z,J0=new ce,K0=new ce,$0=new ce,En=class s{constructor(t=new Z,e=new Z,i=new Z){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),qn.subVectors(t,e),n.cross(qn);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){qn.subVectors(n,e),ws.subVectors(i,e),X0.subVectors(t,e);let o=qn.dot(qn),a=qn.dot(ws),l=qn.dot(X0),c=ws.dot(ws),h=ws.dot(X0),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Ts)===null?!1:Ts.x>=0&&Ts.y>=0&&Ts.x+Ts.y<=1}static getInterpolation(t,e,i,n,r,o,a,l){return this.getBarycoord(t,e,i,n,Ts)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ts.x),l.addScaledVector(o,Ts.y),l.addScaledVector(a,Ts.z),l)}static getInterpolatedAttribute(t,e,i,n,r,o){return J0.setScalar(0),K0.setScalar(0),$0.setScalar(0),J0.fromBufferAttribute(t,e),K0.fromBufferAttribute(t,i),$0.fromBufferAttribute(t,n),o.setScalar(0),o.addScaledVector(J0,r.x),o.addScaledVector(K0,r.y),o.addScaledVector($0,r.z),o}static isFrontFacing(t,e,i,n){return qn.subVectors(i,e),ws.subVectors(t,e),qn.cross(ws).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qn.subVectors(this.c,this.b),ws.subVectors(this.a,this.b),qn.cross(ws).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,o,a;so.subVectors(n,i),ro.subVectors(r,i),Y0.subVectors(t,i);let l=so.dot(Y0),c=ro.dot(Y0);if(l<=0&&c<=0)return e.copy(i);Z0.subVectors(t,n);let h=so.dot(Z0),u=ro.dot(Z0);if(h>=0&&u<=h)return e.copy(n);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(i).addScaledVector(so,o);j0.subVectors(t,r);let d=so.dot(j0),p=ro.dot(j0);if(p>=0&&d<=p)return e.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(i).addScaledVector(ro,a);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return dd.subVectors(r,n),a=(u-h)/(u-h+(d-p)),e.copy(n).addScaledVector(dd,a);let g=1/(m+x+f);return o=x*g,a=f*g,e.copy(i).addScaledVector(so,o).addScaledVector(ro,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Pn=class{constructor(t=new Z(1/0,1/0,1/0),e=new Z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Xn):Xn.fromBufferAttribute(r,o),Xn.applyMatrix4(t.matrixWorld),this.expandByPoint(Xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Dl.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Dl.copy(i.boundingBox)),Dl.applyMatrix4(t.matrixWorld),this.union(Dl)}let n=t.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Xn),Xn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(oa),Nl.subVectors(this.max,oa),oo.subVectors(t.a,oa),ao.subVectors(t.b,oa),lo.subVectors(t.c,oa),Ys.subVectors(ao,oo),Zs.subVectors(lo,ao),Ar.subVectors(oo,lo);let e=[0,-Ys.z,Ys.y,0,-Zs.z,Zs.y,0,-Ar.z,Ar.y,Ys.z,0,-Ys.x,Zs.z,0,-Zs.x,Ar.z,0,-Ar.x,-Ys.y,Ys.x,0,-Zs.y,Zs.x,0,-Ar.y,Ar.x,0];return!Q0(e,oo,ao,lo,Nl)||(e=[1,0,0,0,1,0,0,0,1],!Q0(e,oo,ao,lo,Nl))?!1:(Ul.crossVectors(Ys,Zs),e=[Ul.x,Ul.y,Ul.z],Q0(e,oo,ao,lo,Nl))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(As[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),As[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),As[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),As[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),As[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),As[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),As[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),As[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(As),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},As=[new Z,new Z,new Z,new Z,new Z,new Z,new Z,new Z],Xn=new Z,Dl=new Pn,oo=new Z,ao=new Z,lo=new Z,Ys=new Z,Zs=new Z,Ar=new Z,oa=new Z,Nl=new Z,Ul=new Z,Er=new Z;function Q0(s,t,e,i,n){for(let r=0,o=s.length-3;r<=o;r+=3){Er.fromArray(s,r);let a=n.x*Math.abs(Er.x)+n.y*Math.abs(Er.y)+n.z*Math.abs(Er.z),l=t.dot(Er),c=e.dot(Er),h=i.dot(Er);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var hi=new Z,Fl=new ie,fg=0,ri=class extends ls{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fg++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=hp,this.updateRanges=[],this.gpuType=Dn,this.version=0,this._normalizationScale=t!==void 0?Vu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Fl.fromBufferAttribute(this,e),Fl.applyMatrix3(t),this.setXY(e,Fl.x,Fl.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.applyMatrix3(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.applyMatrix4(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.applyNormalMatrix(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)hi.fromBufferAttribute(this,e),hi.transformDirection(t),this.setXYZ(e,hi.x,hi.y,hi.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):tg(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):eg(t,this.array)}};var va=class extends ri{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var ya=class extends ri{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Be=class extends ri{constructor(t,e,i){super(new Float32Array(t),e,i)}},dg=new Pn,aa=new Z,tu=new Z,Yn=class{constructor(t=new Z,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):dg.setFromPoints(t).getCenter(i);let n=0;for(let r=0,o=t.length;r<o;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;aa.subVectors(t,this.center);let e=aa.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(aa,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(tu.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(aa.copy(t.center).add(tu)),this.expandByPoint(aa.copy(t.center).sub(tu))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},pg=0,An=new gt,eu=new fn,co=new Z,cn=new Pn,la=new Pn,Mi=new Z,qe=class s extends ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pg++}),this.uuid=ka(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(K1(t)?ya:va)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new $t().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return An.makeRotationFromQuaternion(t),this.applyMatrix4(An),this}rotateX(t){return An.makeRotationX(t),this.applyMatrix4(An),this}rotateY(t){return An.makeRotationY(t),this.applyMatrix4(An),this}rotateZ(t){return An.makeRotationZ(t),this.applyMatrix4(An),this}translate(t,e,i){return An.makeTranslation(t,e,i),this.applyMatrix4(An),this}scale(t,e,i){return An.makeScale(t,e,i),this.applyMatrix4(An),this}lookAt(t){return eu.lookAt(t),eu.updateMatrix(),this.applyMatrix4(eu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(co).negate(),this.translate(co.x,co.y,co.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let o=t[n];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Be(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Pn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ee("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new Z(-1/0,-1/0,-1/0),new Z(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];cn.setFromBufferAttribute(r),this.morphTargetsRelative?(Mi.addVectors(this.boundingBox.min,cn.min),this.boundingBox.expandByPoint(Mi),Mi.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(Mi)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ee('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ee("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new Z,1/0);return}if(t){let i=this.boundingSphere.center;if(cn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];la.setFromBufferAttribute(a),this.morphTargetsRelative?(Mi.addVectors(cn.min,la.min),cn.expandByPoint(Mi),Mi.addVectors(cn.max,la.max),cn.expandByPoint(Mi)):(cn.expandByPoint(la.min),cn.expandByPoint(la.max))}cn.getCenter(i);let n=0;for(let r=0,o=t.count;r<o;r++)Mi.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Mi));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Mi.fromBufferAttribute(a,c),l&&(co.fromBufferAttribute(t,c),Mi.add(co)),n=Math.max(n,i.distanceToSquared(Mi))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&ee('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ee("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new ri(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)a[I]=new Z,l[I]=new Z;let h=new Z,u=new Z,f=new Z,d=new ie,p=new ie,x=new ie,m=new Z,g=new Z;function v(I,E,R){c[I]=c[E]=c[R]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,E),f.fromBufferAttribute(i,R),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,E),x.fromBufferAttribute(r,R),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let N=1/(p.x*x.y-x.x*p.y);isFinite(N)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(N),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(N),a[I].add(m),a[E].add(m),a[R].add(m),l[I].add(g),l[E].add(g),l[R].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let I=0,E=b.length;I<E;++I){let R=b[I],N=R.start,k=R.count;for(let L=N,O=N+k;L<O;L+=3)v(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let _=new Z,M=new Z,A=new Z,y=new Z;function S(I){A.fromBufferAttribute(n,I),y.copy(A);let E=a[I];_.copy(E),_.sub(A.multiplyScalar(A.dot(E))).normalize(),M.crossVectors(y,E);let N=M.dot(l[I])<0?-1:1;o.setXYZW(I,_.x,_.y,_.z,N)}for(let I=0,E=i.count;I<E;++I)c[I]&&S(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ri(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let n=new Z,r=new Z,o=new Z,a=new Z,l=new Z,c=new Z,h=new Z,u=new Z;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);n.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(n,r),h.cross(u),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)n.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(n,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Mi.fromBufferAttribute(t,e),Mi.normalize(),t.setXYZ(e,Mi.x,Mi.y,Mi.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new ri(f,h,u)}if(this.index===null)return Qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let a in n){let l=n[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,i);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var iu=new Z,mg=new Z,gg=new $t,un=class{constructor(t=new Z(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=iu.subVectors(i,e).cross(mg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(iu),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||gg.getNormalMatrix(t),n=this.coplanarPoint(iu).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},xg=0,$s=class extends ls{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xg++}),this.uuid=ka(),this.name="",this.type="Material",this.blending=Ao,this.side=ir,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yu,this.blendDst=_u,this.blendEquation=Fr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new be(0,0,0),this.blendAlpha=0,this.depthFunc=Js,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=sp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=tc,this.stencilZFail=tc,this.stencilZPass=tc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Qt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=n(t.textures),o=n(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new be().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new un().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ie().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ie().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Es=new Z,nu=new Z,Ol=new Z,Bl=new Z,In=class{constructor(t=new Z,e=new Z(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Es)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Es.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Es.copy(this.origin).addScaledVector(this.direction,e),Es.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){nu.copy(t).add(e).multiplyScalar(.5),Ol.copy(e).sub(t).normalize(),Bl.copy(this.origin).sub(nu);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Ol),a=Bl.dot(this.direction),l=-Bl.dot(Ol),c=Bl.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(nu).addScaledVector(Ol,f),d}intersectSphere(t,e){if(t.radius<0)return null;Es.subVectors(t.center,this.origin);let i=Es.dot(this.direction),n=Es.dot(Es)-i*i,r=t.radius*t.radius;if(n>r)return null;let o=Math.sqrt(r-n),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,n=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,n=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||r>n||((r>i||isNaN(i))&&(i=r),(o<n||isNaN(n))&&(n=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),i>l||a>n)||((a>i||i!==i)&&(i=a),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,Es)!==null}intersectTriangle(t,e,i,n,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-o.x,f=t.y-o.y,d=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=i.x-o.x,v=i.y-o.y,b=i.z-o.z,_=Math.abs(l),M=Math.abs(c),A=Math.abs(h),y,S,I,E,R,N,k,L,O,X,z,tt;if(_>=M&&_>=A?(I=l,N=u,O=p,tt=g,l>=0?(y=c,S=h,E=f,R=d,k=x,L=m,X=v,z=b):(y=h,S=c,E=d,R=f,k=m,L=x,X=b,z=v)):M>=A?(I=c,N=f,O=x,tt=v,c>=0?(y=h,S=l,E=d,R=u,k=m,L=p,X=b,z=g):(y=l,S=h,E=u,R=d,k=p,L=m,X=g,z=b)):(I=h,N=d,O=m,tt=b,h>=0?(y=l,S=c,E=u,R=f,k=p,L=x,X=g,z=v):(y=c,S=l,E=f,R=u,k=x,L=p,X=v,z=g)),I===0)return null;let W=y/I,$=S/I,ct=1/I,Ft=E-W*N,Zt=R-$*N,Q=k-W*O,Dt=L-$*O,zt=X-W*tt,Jt=z-$*tt,Nt=zt*Dt-Jt*Q,re=Ft*Jt-Zt*zt,li=Q*Zt-Dt*Ft;if(n){if(Nt<0||re<0||li<0)return null}else if((Nt<0||re<0||li<0)&&(Nt>0||re>0||li>0))return null;let te=Nt+re+li;if(te===0)return null;let Le=ct*(Nt*N+re*O+li*tt);return(te>0?Le<0:Le>0)?null:this.at(Le/te,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},So=class extends $s{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ks,this.combine=bu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},pd=new gt,Cr=new In,kl=new Yn,md=new Z,zl=new Z,Vl=new Z,Gl=new Z,su=new Z,Hl=new Z,gd=new Z,Wl=new Z,pe=class extends fn{constructor(t=new qe,e=new So){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let a=this.morphTargetInfluences;if(r&&a){Hl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(su.fromBufferAttribute(u,t),o?Hl.addScaledVector(su,h):Hl.addScaledVector(su.sub(e),h))}e.add(Hl)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),kl.copy(i.boundingSphere),kl.applyMatrix4(r),Cr.copy(t.ray).recast(t.near),!(kl.containsPoint(Cr.origin)===!1&&(Cr.intersectSphere(kl,md)===null||Cr.origin.distanceToSquared(md)>(t.far-t.near)**2))&&(pd.copy(r).invert(),Cr.copy(t.ray).applyMatrix4(pd),!(i.boundingBox!==null&&Cr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Cr)))}_computeIntersections(t,e,i){let n,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],v=Math.max(m.start,d.start),b=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let _=v,M=b;_<M;_+=3){let A=a.getX(_),y=a.getX(_+1),S=a.getX(_+2);n=ql(this,g,t,i,c,h,u,A,y,S),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let v=a.getX(m),b=a.getX(m+1),_=a.getX(m+2);n=ql(this,o,t,i,c,h,u,v,b,_),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],v=Math.max(m.start,d.start),b=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let _=v,M=b;_<M;_+=3){let A=_,y=_+1,S=_+2;n=ql(this,g,t,i,c,h,u,A,y,S),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let v=m,b=m+1,_=m+2;n=ql(this,o,t,i,c,h,u,v,b,_),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function vg(s,t,e,i,n,r,o,a){let l;if(t.side===Pi?l=i.intersectTriangle(o,r,n,!0,a):l=i.intersectTriangle(n,r,o,t.side===ir,a),l===null)return null;Wl.copy(a),Wl.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Wl);return c<e.near||c>e.far?null:{distance:c,point:Wl.clone(),object:s}}function ql(s,t,e,i,n,r,o,a,l,c){s.getVertexPosition(a,zl),s.getVertexPosition(l,Vl),s.getVertexPosition(c,Gl);let h=vg(s,t,e,i,zl,Vl,Gl,gd);if(h){let u=new Z;En.getBarycoord(gd,zl,Vl,Gl,u),n&&(h.uv=En.getInterpolatedAttribute(n,a,l,c,u,new ie)),r&&(h.uv1=En.getInterpolatedAttribute(r,a,l,c,u,new ie)),o&&(h.normal=En.getInterpolatedAttribute(o,a,l,c,u,new Z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new Z,materialIndex:0};En.getNormal(zl,Vl,Gl,f.normal),h.face=f,h.barycoord=u}return h}var Ir=class extends Vi{constructor(t=null,e=1,i=1,n,r,o,a,l,c=ii,h=ii,u,f){super(null,o,a,l,c,h,n,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Lr=class extends ri{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ho=new gt,xd=new gt,Xl=[],vd=new Pn,yg=new gt,ca=new pe,ha=new Yn,Zn=class extends pe{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Lr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,yg)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Pn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ho),vd.copy(t.boundingBox).applyMatrix4(ho),this.boundingBox.union(vd)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Yn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ho),ha.copy(t.boundingSphere).applyMatrix4(ho),this.boundingSphere.union(ha)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=n[o+a]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(ca.geometry=this.geometry,ca.material=this.material,ca.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ha.copy(this.boundingSphere),ha.applyMatrix4(i),t.ray.intersectsSphere(ha)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,ho),xd.multiplyMatrices(i,ho),ca.matrixWorld=xd,ca.raycast(t,Xl);for(let o=0,a=Xl.length;o<a;o++){let l=Xl[o];l.instanceId=r,l.object=this,e.push(l)}Xl.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Lr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ir(new Float32Array(n*this.count),n,this.count,us,Dn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=n*t;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Rr=new Yn,_g=new ie(.5,.5),Yl=new Z,Dr=class{constructor(t=new un,e=new un,i=new un,n=new un,r=new un,o=new un){this.planes=[t,e,i,n,r,o]}set(t,e,i,n,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(n),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Rn,i=!1){let n=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],v=r[12],b=r[13],_=r[14],M=r[15];if(n[0].setComponents(c-o,d-h,g-p,M-v).normalize(),n[1].setComponents(c+o,d+h,g+p,M+v).normalize(),n[2].setComponents(c+a,d+u,g+x,M+b).normalize(),n[3].setComponents(c-a,d-u,g-x,M-b).normalize(),i)n[4].setComponents(l,f,m,_).normalize(),n[5].setComponents(c-l,d-f,g-m,M-_).normalize();else if(n[4].setComponents(c-l,d-f,g-m,M-_).normalize(),e===Rn)n[5].setComponents(c+l,d+f,g+m,M+_).normalize();else if(e===ma)n[5].setComponents(l,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Rr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Rr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Rr)}intersectsSprite(t){Rr.center.set(0,0,0);let e=_g.distanceTo(t.center);return Rr.radius=.7071067811865476+e,Rr.applyMatrix4(t.matrixWorld),this.intersectsSphere(Rr)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Yl.x=n.normal.x>0?t.max.x:t.min.x,Yl.y=n.normal.y>0?t.max.y:t.min.y,Yl.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Yl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},yd=new gt,pc=class s{constructor(){this.coordinateSystem=Rn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];yd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new Dr),i[n].setFromProjectionMatrix(yd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Dr),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var mc=class extends $s{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new be(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},_d=new gt,fu=new In,Zl=new Yn,jl=new Z,_a=class extends fn{constructor(t=new qe,e=new mc){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Zl.copy(i.boundingSphere),Zl.applyMatrix4(n),Zl.radius+=r,t.ray.intersectsSphere(Zl)===!1)return;_d.copy(n).invert(),fu.copy(t.ray).applyMatrix4(_d);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=f,x=d;p<x;p++){let m=c.getX(p);jl.fromBufferAttribute(u,m),bd(jl,m,l,n,t,e,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let p=f,x=d;p<x;p++)jl.fromBufferAttribute(u,p),bd(jl,p,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function bd(s,t,e,i,n,r,o){let a=fu.distanceSqToPoint(s);if(a<e){let l=new Z;fu.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var ba=class extends Vi{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=ii,this.minFilter=ii,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new Pr(Object.assign({},t.image)),this}};var Ma=class extends Vi{constructor(t=[],e=Or,i,n,r,o,a,l,c,h){super(t,e,i,n,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Ri=class extends Vi{constructor(t,e,i=di,n,r,o,a=ii,l=ii,c,h=Rs,u=1){if(h!==Rs&&h!==Ls)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,n,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Pr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Sa=class extends Ri{constructor(t,e=di,i=Or,n,r,o=ii,a=ii,l,c=Rs){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},wa=class extends Vi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},cs=class s extends qe{constructor(t=1,e=1,i=1,n=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:o};let a=this;n=Math.floor(n),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,n,o,2),p("x","z","y",1,-1,t,i,-e,n,o,3),p("x","y","z",1,-1,t,e,i,n,r,4),p("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Be(c,3)),this.setAttribute("normal",new Be(h,3)),this.setAttribute("uv",new Be(u,2));function p(x,m,g,v,b,_,M,A,y,S,I){let E=_/y,R=M/S,N=_/2,k=M/2,L=A/2,O=y+1,X=S+1,z=0,tt=0,W=new Z;for(let $=0;$<X;$++){let ct=$*R-k;for(let Ft=0;Ft<O;Ft++){let Zt=Ft*E-N;W[x]=Zt*v,W[m]=ct*b,W[g]=L,c.push(W.x,W.y,W.z),W[x]=0,W[m]=0,W[g]=A>0?1:-1,h.push(W.x,W.y,W.z),u.push(Ft/y),u.push(1-$/S),z+=1}}for(let $=0;$<S;$++)for(let ct=0;ct<y;ct++){let Ft=f+ct+O*$,Zt=f+ct+O*($+1),Q=f+(ct+1)+O*($+1),Dt=f+(ct+1)+O*$;l.push(Ft,Zt,Dt),l.push(Zt,Q,Dt),tt+=6}a.addGroup(d,tt,I),d+=tt,f+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var gc=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(n=Math.floor(a+(l-a)/2),c=i[n]-o,c<0)a=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===o)return n/(r-1);let h=i[n],f=i[n+1]-h,d=(o-h)/f;return(n+d)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let o=this.getPoint(n),a=this.getPoint(r),l=e||(o.isVector2?new ie:new Z);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new Z,n=[],r=[],o=[],a=new Z,l=new gt;for(let d=0;d<=t;d++){let p=d/t;n[d]=this.getTangentAt(p,new Z)}r[0]=new Z,o[0]=new Z;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),f=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),a.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],a),o[0].crossVectors(n[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(n[d-1],n[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(de(n[d-1].dot(n[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(n[d],r[d])}if(e===!0){let d=Math.acos(de(r[0].dot(r[t]),-1,1));d/=t,n[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(n[p],d*p)),o[p].crossVectors(n[p],r[p])}return{tangents:n,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function Gu(){let s=0,t=0,e=0,i=0;function n(r,o,a,l){s=r,t=a,e=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){n(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,n(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return s+t*r+e*o+i*a}}}var Md=new Z,Sd=new Z,ru=new Gu,ou=new Gu,au=new Gu,Ta=class extends gc{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new Z){let i=e,n=this.points,r=n.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=n[(a-1)%r]:(Sd.subVectors(n[0],n[1]).add(n[0]),c=Sd);let u=n[a%r],f=n[(a+1)%r];if(this.closed||a+2<r?h=n[(a+2)%r]:(Md.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=Md),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),ru.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,m),ou.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,m),au.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(ru.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),ou.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),au.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(ru.calc(l),ou.calc(l),au.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new Z().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var Ln=class s extends qe{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(n),c=a+1,h=l+1,u=t/a,f=e/l,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){let v=g*f-o;for(let b=0;b<c;b++){let _=b*u-r;p.push(_,-v,0),x.push(0,0,1),m.push(b/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<a;v++){let b=v+c*g,_=v+c*(g+1),M=v+1+c*(g+1),A=v+1+c*g;d.push(b,_,A),d.push(_,M,A)}this.setIndex(d),this.setAttribute("position",new Be(p,3)),this.setAttribute("normal",new Be(x,3)),this.setAttribute("uv",new Be(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var Aa=class s extends qe{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new Z,f=new Z,d=[],p=[],x=[],m=[];for(let g=0;g<=i;g++){let v=[],b=g/i,_=o+b*a,M=t*Math.cos(_),A=Math.sqrt(t*t-M*M),y=0;g===0&&o===0?y=.5/e:g===i&&l===Math.PI&&(y=-.5/e);for(let S=0;S<=e;S++){let I=S/e,E=n+I*r;u.x=-A*Math.cos(E),u.y=M,u.z=A*Math.sin(E),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(I+y,1-b),v.push(c++)}h.push(v)}for(let g=0;g<i;g++)for(let v=0;v<e;v++){let b=h[g][v+1],_=h[g][v],M=h[g+1][v],A=h[g+1][v+1];(g!==0||o>0)&&d.push(b,_,A),(g!==i-1||l<Math.PI)&&d.push(_,M,A)}this.setIndex(d),this.setAttribute("position",new Be(p,3)),this.setAttribute("normal",new Be(x,3)),this.setAttribute("uv",new Be(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function kr(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(wd(n))n.isRenderTargetTexture?(Qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(wd(n[0])){let r=[];for(let o=0,a=n.length;o<a;o++)r[o]=n[o].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function Hi(s){let t={};for(let e=0;e<s.length;e++){let i=kr(s[e]);for(let n in i)t[n]=i[n]}return t}function wd(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function bg(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Hu(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ve.workingColorSpace}var xp={clone:kr,merge:Hi},Mg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ae=class extends $s{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mg,this.fragmentShader=Sg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=kr(t.uniforms),this.uniformsGroups=bg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let o=this.uniforms[n].value;o&&o.isTexture?e.uniforms[n]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[n]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[n]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[n]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[n]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[n]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[n]={type:"m4",value:o.toArray()}:e.uniforms[n]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new be().setHex(n.value);break;case"v2":this.uniforms[i].value=new ie().fromArray(n.value);break;case"v3":this.uniforms[i].value=new Z().fromArray(n.value);break;case"v4":this.uniforms[i].value=new ce().fromArray(n.value);break;case"m3":this.uniforms[i].value=new $t().fromArray(n.value);break;case"m4":this.uniforms[i].value=new gt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},xc=class extends ae{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var vc=class extends $s{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ip,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},yc=class extends $s{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function uo(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Jl(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Qs=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];t:{e:{let o;i:{n:if(!(t<n)){for(let a=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=n,n=e[++i],t<n)break e}o=e.length;break i}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break e}o=i,i=0;break i}break t}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let o=0;o!==n;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},_c=class extends Qs{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:cu,endingEnd:cu}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,o=t+1,a=n[r],l=n[o];if(a===void 0)switch(this.getSettings_().endingStart){case hu:r=t,a=2*e-i;break;case uu:r=n.length-2,a=e+n[r]-n[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case hu:o=t,l=2*i-e;break;case uu:o=1,l=i+n[1]-n[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-e)/(n-e),x=p*p,m=x*p,g=-f*m+2*f*x-f*p,v=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*p+1,b=(-1-d)*m+(1.5+d)*x+.5*p,_=d*m-d*x;for(let M=0;M!==a;++M)r[M]=g*o[h+M]+v*o[c+M]+b*o[l+M]+_*o[u+M];return r}},bc=class extends Qs{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(n-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},Mc=class extends Qs{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Sc=class extends Qs{interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-e)/(n-e),x=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*x+o[l+m]*p;return r}let f=a*2,d=t-1;for(let p=0;p!==a;++p){let x=o[c+p],m=o[l+p],g=d*f+p*2,v=u[g],b=u[g+1],_=t*f+p*2,M=h[_],A=h[_+1],y=Tg(i,e,v,M,n);r[p]=vp(y,x,b,A,m)}return r}};function vp(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function wg(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function Tg(s,t,e,i,n){let r=(s-t)/(n-t);for(let o=0;o<8;o++){let a=vp(r,t,e,i,n)-s;if(Math.abs(a)<1e-10)break;let l=wg(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var dn=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=uo(e,this.TimeBufferType),this.values=uo(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:uo(t.times,Array),values:uo(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),Jl(t.settings)&&(i.settings={inTangents:uo(t.settings.inTangents,Array),outTangents:uo(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Mc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new bc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new _c(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Sc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case fa:e=this.InterpolantFactoryMethodDiscrete;break;case hc:e=this.InterpolantFactoryMethodLinear;break;case Ql:e=this.InterpolantFactoryMethodSmooth;break;case lu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Qt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return fa;case this.InterpolantFactoryMethodLinear:return hc;case this.InterpolantFactoryMethodSmooth:return Ql;case this.InterpolantFactoryMethodBezier:return lu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;Jl(this.settings)&&(Td(this.settings.inTangents,t),Td(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;Jl(this.settings)&&(Ad(this.settings.inTangents,t),Ad(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,o=n-1;for(;r!==n&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==n){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ee("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(ee("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){ee("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){ee("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(n!==void 0&&$1(n))for(let a=0,l=n.length;a!==l;++a){let c=n[a];if(isNaN(c)){ee("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===Ql,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(n)l=!0;else{let u=a*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let x=e[u+p];if(x!==e[f+p]||x!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*i,f=o*i;for(let d=0;d!==i;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,Jl(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Td(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function Ad(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}dn.prototype.ValueTypeName="";dn.prototype.TimeBufferType=Float32Array;dn.prototype.ValueBufferType=Float32Array;dn.prototype.DefaultInterpolation=hc;var tr=class extends dn{constructor(t,e,i){super(t,e,i)}};tr.prototype.ValueTypeName="bool";tr.prototype.ValueBufferType=Array;tr.prototype.DefaultInterpolation=fa;tr.prototype.InterpolantFactoryMethodLinear=void 0;tr.prototype.InterpolantFactoryMethodSmooth=void 0;var wc=class extends dn{constructor(t,e,i,n){super(t,e,i,n)}};wc.prototype.ValueTypeName="color";var Tc=class extends dn{constructor(t,e,i,n){super(t,e,i,n)}};Tc.prototype.ValueTypeName="number";var Ac=class extends Qs{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(n-e),c=t*a;for(let h=c+a;c!==h;c+=4)We.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ea=class extends dn{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Ac(this.times,this.values,this.getValueSize(),t)}};Ea.prototype.ValueTypeName="quaternion";Ea.prototype.InterpolantFactoryMethodSmooth=void 0;var er=class extends dn{constructor(t,e,i){super(t,e,i)}};er.prototype.ValueTypeName="string";er.prototype.ValueBufferType=Array;er.prototype.DefaultInterpolation=fa;er.prototype.InterpolantFactoryMethodLinear=void 0;er.prototype.InterpolantFactoryMethodSmooth=void 0;var Ec=class extends dn{constructor(t,e,i,n){super(t,e,i,n)}};Ec.prototype.ValueTypeName="vector";var ec={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(Ed(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!Ed(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function Ed(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Cc=class{constructor(t,e,i){let n=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&n.onStart!==void 0&&n.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,n.onProgress!==void 0&&n.onProgress(h,o,a),o===a&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},yp=new Cc,wo=class{constructor(t){this.manager=t!==void 0?t:yp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};wo.DEFAULT_MATERIAL_NAME="__DEFAULT";var fo=new WeakMap,Rc=class extends wo{constructor(t){super(t)}load(t,e,i,n){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=ec.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let u=fo.get(o);u===void 0&&(u=[],fo.set(o,u)),u.push({onLoad:e,onError:n})}return o}let a=vo("img");function l(){h(),e&&e(this);let u=fo.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}fo.delete(this),r.manager.itemEnd(t)}function c(u){h(),n&&n(u),ec.remove(`image:${t}`);let f=fo.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}fo.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ec.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}};var Ca=class extends wo{constructor(t){super(t)}load(t,e,i,n){let r=new Vi,o=new Rc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},i,n),r}};var Kl=new Z,$l=new We,as=new Z,Nr=class extends fn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new gt,this.projectionMatrix=new gt,this.projectionMatrixInverse=new gt,this.coordinateSystem=Rn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Kl,$l,as),as.x===1&&as.y===1&&as.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Kl,$l,as.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Kl,$l,as),as.x===1&&as.y===1&&as.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Kl,$l,as.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},js=new Z,Cd=new ie,Rd=new ie,si=class extends Nr{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=uc*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(B0*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return uc*2*Math.atan(Math.tan(B0*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){js.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(js.x,js.y).multiplyScalar(-t/js.z),js.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(js.x,js.y).multiplyScalar(-t/js.z)}getViewSize(t,e){return this.getViewBounds(t,Cd,Rd),e.subVectors(Rd,Cd)}setViewOffset(t,e,i,n,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(B0*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*n/l,e-=o.offsetY*i/c,n*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Ps=class extends Nr{constructor(t=-1,e=1,i=1,n=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,o=i+t,a=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var po=-90,mo=1,Is=class extends fn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new si(po,mo,t,e);n.layers=this.layers,this.add(n);let r=new si(po,mo,t,e);r.layers=this.layers,this.add(r);let o=new si(po,mo,t,e);o.layers=this.layers,this.add(o);let a=new si(po,mo,t,e);a.layers=this.layers,this.add(a);let l=new si(po,mo,t,e);l.layers=this.layers,this.add(l);let c=new si(po,mo,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Rn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ma)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Pc=class extends si{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Wu="\\[\\]\\.:\\/",Ag=new RegExp("["+Wu+"]","g"),qu="[^"+Wu+"]",Eg="[^"+Wu.replace("\\.","")+"]",Cg=/((?:WC+[\/:])*)/.source.replace("WC",qu),Rg=/(WCOD+)?/.source.replace("WCOD",Eg),Pg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qu),Ig=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qu),Lg=new RegExp("^"+Cg+Rg+Pg+Ig+"$"),Dg=["material","materials","bones","map"],du=class{constructor(t,e,i){let n=i||Xe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Xe=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ag,"")}static parseTrackName(t){let e=Lg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);Dg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){ee("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ee("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ee("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ee("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ee("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){ee("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){ee("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[n];if(o===void 0){let c=e.nodeName;ee("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){ee("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ee("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Xe.Composite=du;Xe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Xe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Xe.prototype.GetterByBindingType=[Xe.prototype._getValue_direct,Xe.prototype._getValue_array,Xe.prototype._getValue_arrayElement,Xe.prototype._getValue_toArray];Xe.prototype.SetterByBindingTypeAndVersioning=[[Xe.prototype._setValue_direct,Xe.prototype._setValue_direct_setNeedsUpdate,Xe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_array,Xe.prototype._setValue_array_setNeedsUpdate,Xe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_arrayElement,Xe.prototype._setValue_arrayElement_setNeedsUpdate,Xe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_fromArray,Xe.prototype._setValue_fromArray_setNeedsUpdate,Xe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ob=new Float32Array(1);var Pd=new gt,Ra=class{constructor(t,e,i=0,n=1/0){this.ray=new In(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new bo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ee("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Pd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Pd),this}intersectObject(t,e=!0,i=[]){return pu(t,this,i,e),i.sort(Id),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)pu(t[n],this,i,e);return i.sort(Id),i}};function Id(s,t){return s.distance-t.distance}function pu(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)pu(r[o],t,e,!0)}}var mu=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};function Xu(s,t,e,i){let n=Ng(i);switch(e){case Nu:return s*t;case us:return s*t/n.components*n.byteLength;case Oc:return s*t/n.components*n.byteLength;case nr:return s*t*2/n.components*n.byteLength;case Bc:return s*t*2/n.components*n.byteLength;case Uu:return s*t*3/n.components*n.byteLength;case pn:return s*t*4/n.components*n.byteLength;case kc:return s*t*4/n.components*n.byteLength;case Da:case Na:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ua:case Fa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Vc:case Hc:return Math.max(s,16)*Math.max(t,8)/4;case zc:case Gc:return Math.max(s,8)*Math.max(t,8)/2;case Wc:case qc:case Yc:case Zc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Xc:case Oa:case jc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Jc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Kc:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case $c:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Qc:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case th:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case eh:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ih:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case nh:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case sh:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case rh:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case oh:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ah:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case lh:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case ch:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case hh:case uh:case fh:return Math.ceil(s/4)*Math.ceil(t/4)*16;case dh:case ph:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Ba:case mh:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ng(s){switch(s){case Ji:case Pu:return{byteLength:1,components:1};case Co:case Iu:case jn:return{byteLength:2,components:1};case Uc:case Fc:return{byteLength:2,components:4};case di:case Nc:case Dn:return{byteLength:4,components:1};case Lu:case Du:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Vp(){let s=null,t=!1,e=null,i=null;function n(r,o){i=s.requestAnimationFrame(n),e(r,o)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Fg(s){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let x=u[d];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:n,remove:r,update:o}}var Og=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bg=`#ifdef USE_ALPHAHASH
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
#endif`,kg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Gg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Hg=`#ifdef USE_AOMAP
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
#endif`,Wg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qg=`#ifdef USE_BATCHING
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
#endif`,Xg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Yg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Zg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Jg=`#ifdef USE_IRIDESCENCE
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
#endif`,Kg=`#ifdef USE_BUMPMAP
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
#endif`,$g=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Qg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,tx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ex=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ix=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,nx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,sx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,rx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,ox=`#define PI 3.141592653589793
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
} // validated`,ax=`vec3 transformedNormal = objectNormal;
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
#endif`,lx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ux=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fx="gl_FragColor = linearToOutputTexel( gl_FragColor );",dx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,px=`#ifdef USE_ENVMAP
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
#endif`,mx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,gx=`#ifdef USE_ENVMAP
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
#endif`,xx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,vx=`#ifdef USE_ENVMAP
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
#endif`,yx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_x=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Mx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sx=`#ifdef USE_GRADIENTMAP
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
}`,wx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Tx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ax=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ex=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Cx=`#ifdef USE_ENVMAP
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
#endif`,Rx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Px=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ix=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Lx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Dx=`PhysicalMaterial material;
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
#endif`,Nx=`uniform sampler2D dfgLUT;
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
}`,Ux=`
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
#endif`,Fx=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ox=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bx=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,kx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,zx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Hx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Xx=`#if defined( USE_POINTS_UV )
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
#endif`,Yx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Zx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Jx=`#if defined( USE_MORPHCOLORS )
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
#endif`,Kx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$x=`#ifdef USE_MORPHTARGETS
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
#endif`,Qx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,tv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,ev=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,iv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,rv=`#ifdef USE_NORMALMAP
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
#endif`,ov=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,av=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,lv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,cv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,hv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,uv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,fv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,pv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,mv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,xv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,_v=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,bv=`float getShadowMask() {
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
}`,Mv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Sv=`#ifdef USE_SKINNING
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
#endif`,wv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Tv=`#ifdef USE_SKINNING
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
#endif`,Av=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ev=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Cv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Rv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pv=`#ifdef USE_TRANSMISSION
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
#endif`,Iv=`#ifdef USE_TRANSMISSION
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
#endif`,Lv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Uv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Fv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ov=`uniform sampler2D t2D;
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
}`,Bv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kv=`uniform float backgroundBlurriness;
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
}`,zv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gv=`#include <common>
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
}`,Hv=`#if DEPTH_PACKING == 3200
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
}`,Wv=`#define DISTANCE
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
}`,qv=`#define DISTANCE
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
}`,Xv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Yv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zv=`uniform float scale;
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
}`,jv=`uniform vec3 diffuse;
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
}`,Jv=`#include <common>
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
}`,Kv=`uniform vec3 diffuse;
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
}`,$v=`#define LAMBERT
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
}`,Qv=`#define LAMBERT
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
}`,t2=`#define MATCAP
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
}`,e2=`#define MATCAP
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
}`,i2=`#define NORMAL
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
}`,n2=`#define NORMAL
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
}`,s2=`#define PHONG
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
}`,r2=`#define PHONG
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
}`,o2=`#define STANDARD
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
}`,a2=`#define STANDARD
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
}`,l2=`#define TOON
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
}`,c2=`#define TOON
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
}`,h2=`uniform float size;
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
}`,u2=`uniform vec3 diffuse;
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
}`,f2=`#include <common>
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
}`,d2=`uniform vec3 color;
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
}`,p2=`uniform float rotation;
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
}`,m2=`uniform vec3 diffuse;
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
}`,fe={alphahash_fragment:Og,alphahash_pars_fragment:Bg,alphamap_fragment:kg,alphamap_pars_fragment:zg,alphatest_fragment:Vg,alphatest_pars_fragment:Gg,aomap_fragment:Hg,aomap_pars_fragment:Wg,batching_pars_vertex:qg,batching_vertex:Xg,begin_vertex:Yg,beginnormal_vertex:Zg,bsdfs:jg,iridescence_fragment:Jg,bumpmap_pars_fragment:Kg,clipping_planes_fragment:$g,clipping_planes_pars_fragment:Qg,clipping_planes_pars_vertex:tx,clipping_planes_vertex:ex,color_fragment:ix,color_pars_fragment:nx,color_pars_vertex:sx,color_vertex:rx,common:ox,defaultnormal_vertex:ax,displacementmap_pars_vertex:lx,displacementmap_vertex:cx,emissivemap_fragment:hx,emissivemap_pars_fragment:ux,colorspace_fragment:fx,colorspace_pars_fragment:dx,envmap_fragment:px,envmap_common_pars_fragment:mx,envmap_pars_fragment:gx,envmap_pars_vertex:xx,envmap_physical_pars_fragment:Cx,envmap_vertex:vx,fog_vertex:yx,fog_pars_vertex:_x,fog_fragment:bx,fog_pars_fragment:Mx,gradientmap_pars_fragment:Sx,lightmap_pars_fragment:wx,lights_lambert_fragment:Tx,lights_lambert_pars_fragment:Ax,lights_pars_begin:Ex,lights_toon_fragment:Rx,lights_toon_pars_fragment:Px,lights_phong_fragment:Ix,lights_phong_pars_fragment:Lx,lights_physical_fragment:Dx,lights_physical_pars_fragment:Nx,lights_fragment_begin:Ux,lights_fragment_maps:Fx,lights_fragment_end:Ox,lightprobes_pars_fragment:Bx,logdepthbuf_fragment:kx,logdepthbuf_pars_fragment:zx,logdepthbuf_pars_vertex:Vx,logdepthbuf_vertex:Gx,map_fragment:Hx,map_pars_fragment:Wx,map_particle_fragment:qx,map_particle_pars_fragment:Xx,metalnessmap_fragment:Yx,metalnessmap_pars_fragment:Zx,morphinstance_vertex:jx,morphcolor_vertex:Jx,morphnormal_vertex:Kx,morphtarget_pars_vertex:$x,morphtarget_vertex:Qx,normal_fragment_begin:tv,normal_fragment_maps:ev,normal_pars_fragment:iv,normal_pars_vertex:nv,normal_vertex:sv,normalmap_pars_fragment:rv,clearcoat_normal_fragment_begin:ov,clearcoat_normal_fragment_maps:av,clearcoat_pars_fragment:lv,iridescence_pars_fragment:cv,opaque_fragment:hv,packing:uv,premultiplied_alpha_fragment:fv,project_vertex:dv,dithering_fragment:pv,dithering_pars_fragment:mv,roughnessmap_fragment:gv,roughnessmap_pars_fragment:xv,shadowmap_pars_fragment:vv,shadowmap_pars_vertex:yv,shadowmap_vertex:_v,shadowmask_pars_fragment:bv,skinbase_vertex:Mv,skinning_pars_vertex:Sv,skinning_vertex:wv,skinnormal_vertex:Tv,specularmap_fragment:Av,specularmap_pars_fragment:Ev,tonemapping_fragment:Cv,tonemapping_pars_fragment:Rv,transmission_fragment:Pv,transmission_pars_fragment:Iv,uv_pars_fragment:Lv,uv_pars_vertex:Dv,uv_vertex:Nv,worldpos_vertex:Uv,background_vert:Fv,background_frag:Ov,backgroundCube_vert:Bv,backgroundCube_frag:kv,cube_vert:zv,cube_frag:Vv,depth_vert:Gv,depth_frag:Hv,distance_vert:Wv,distance_frag:qv,equirect_vert:Xv,equirect_frag:Yv,linedashed_vert:Zv,linedashed_frag:jv,meshbasic_vert:Jv,meshbasic_frag:Kv,meshlambert_vert:$v,meshlambert_frag:Qv,meshmatcap_vert:t2,meshmatcap_frag:e2,meshnormal_vert:i2,meshnormal_frag:n2,meshphong_vert:s2,meshphong_frag:r2,meshphysical_vert:o2,meshphysical_frag:a2,meshtoon_vert:l2,meshtoon_frag:c2,points_vert:h2,points_frag:u2,shadow_vert:f2,shadow_frag:d2,sprite_vert:p2,sprite_frag:m2},Lt={common:{diffuse:{value:new be(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $t}},envmap:{envMap:{value:null},envMapRotation:{value:new $t},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $t}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $t}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $t},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $t},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $t},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $t}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $t}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $t}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new be(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new be(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0},uvTransform:{value:new $t}},sprite:{diffuse:{value:new be(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}}},ds={basic:{uniforms:Hi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:Hi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new be(0)},envMapIntensity:{value:1}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:Hi([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new be(0)},specular:{value:new be(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:Hi([Lt.common,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.roughnessmap,Lt.metalnessmap,Lt.fog,Lt.lights,{emissive:{value:new be(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:Hi([Lt.common,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.gradientmap,Lt.fog,Lt.lights,{emissive:{value:new be(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:Hi([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:Hi([Lt.points,Lt.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:Hi([Lt.common,Lt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:Hi([Lt.common,Lt.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:Hi([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:Hi([Lt.sprite,Lt.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new $t},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $t}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distance:{uniforms:Hi([Lt.common,Lt.displacementmap,{referencePosition:{value:new Z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distance_vert,fragmentShader:fe.distance_frag},shadow:{uniforms:Hi([Lt.lights,Lt.fog,{color:{value:new be(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};ds.physical={uniforms:Hi([ds.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $t},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $t},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $t},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new $t},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $t},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $t},sheen:{value:0},sheenColor:{value:new be(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $t},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $t},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $t},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $t},attenuationDistance:{value:0},attenuationColor:{value:new be(0)},specularColor:{value:new be(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $t},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $t},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $t}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};var gh={r:0,b:0,g:0},g2=new gt,Gp=new $t;Gp.set(-1,0,0,0,1,0,0,0,1);function x2(s,t,e,i,n,r){let o=new be(0),a=n===!0?0:1,l,c,h=null,u=0,f=null;function d(v){let b=v.isScene===!0?v.background:null;if(b&&b.isTexture){let _=v.backgroundBlurriness>0;b=t.get(b,_)}return b}function p(v){let b=!1,_=d(v);_===null?m(o,a):_&&_.isColor&&(m(_,1),b=!0);let M=s.xr.getEnvironmentBlendMode();M==="additive"?e.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(v,b){let _=d(b);_&&_.isCubeTexture?(c===void 0&&(c=new pe(new cs(1,1,1),new ae({name:"BackgroundCubeMaterial",uniforms:kr(ds.backgroundCube.uniforms),vertexShader:ds.backgroundCube.vertexShader,fragmentShader:ds.backgroundCube.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,A,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(g2.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Gp),c.material.toneMapped=ve.getTransfer(_.colorSpace)!==Ie,(h!==_||u!==_.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new pe(new Ln(2,2),new ae({name:"BackgroundMaterial",uniforms:kr(ds.background.uniforms),vertexShader:ds.background.vertexShader,fragmentShader:ds.background.fragmentShader,side:ir,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ve.getTransfer(_.colorSpace)!==Ie,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,f=s.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function m(v,b){v.getRGB(gh,Hu(s)),e.buffers.color.setClear(gh.r,gh.g,gh.b,b,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,b=1){o.set(v),a=b,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(v){a=v,m(o,a)},render:p,addToRenderList:x,dispose:g}}function v2(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=f(null),r=n,o=!1;function a(R,N,k,L,O){let X=!1,z=u(R,L,k,N);r!==z&&(r=z,c(r.object)),X=d(R,L,k,O),X&&p(R,L,k,O),O!==null&&t.update(O,s.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,_(R,N,k,L),O!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function l(){return s.createVertexArray()}function c(R){return s.bindVertexArray(R)}function h(R){return s.deleteVertexArray(R)}function u(R,N,k,L){let O=L.wireframe===!0,X=i[N.id];X===void 0&&(X={},i[N.id]=X);let z=R.isInstancedMesh===!0?R.id:0,tt=X[z];tt===void 0&&(tt={},X[z]=tt);let W=tt[k.id];W===void 0&&(W={},tt[k.id]=W);let $=W[O];return $===void 0&&($=f(l()),W[O]=$),$}function f(R){let N=[],k=[],L=[];for(let O=0;O<e;O++)N[O]=0,k[O]=0,L[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:k,attributeDivisors:L,object:R,attributes:{},index:null}}function d(R,N,k,L){let O=r.attributes,X=N.attributes,z=0,tt=k.getAttributes();for(let W in tt)if(tt[W].location>=0){let ct=O[W],Ft=X[W];if(Ft===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(Ft=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(Ft=R.instanceColor)),ct===void 0||ct.attribute!==Ft||Ft&&ct.data!==Ft.data)return!0;z++}return r.attributesNum!==z||r.index!==L}function p(R,N,k,L){let O={},X=N.attributes,z=0,tt=k.getAttributes();for(let W in tt)if(tt[W].location>=0){let ct=X[W];ct===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(ct=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(ct=R.instanceColor));let Ft={};Ft.attribute=ct,ct&&ct.data&&(Ft.data=ct.data),O[W]=Ft,z++}r.attributes=O,r.attributesNum=z,r.index=L}function x(){let R=r.newAttributes;for(let N=0,k=R.length;N<k;N++)R[N]=0}function m(R){g(R,0)}function g(R,N){let k=r.newAttributes,L=r.enabledAttributes,O=r.attributeDivisors;k[R]=1,L[R]===0&&(s.enableVertexAttribArray(R),L[R]=1),O[R]!==N&&(s.vertexAttribDivisor(R,N),O[R]=N)}function v(){let R=r.newAttributes,N=r.enabledAttributes;for(let k=0,L=N.length;k<L;k++)N[k]!==R[k]&&(s.disableVertexAttribArray(k),N[k]=0)}function b(R,N,k,L,O,X,z){z===!0?s.vertexAttribIPointer(R,N,k,O,X):s.vertexAttribPointer(R,N,k,L,O,X)}function _(R,N,k,L){x();let O=L.attributes,X=k.getAttributes(),z=N.defaultAttributeValues;for(let tt in X){let W=X[tt];if(W.location>=0){let $=O[tt];if($===void 0&&(tt==="instanceMatrix"&&R.instanceMatrix&&($=R.instanceMatrix),tt==="instanceColor"&&R.instanceColor&&($=R.instanceColor)),$!==void 0){let ct=$.normalized,Ft=$.itemSize,Zt=t.get($);if(Zt===void 0)continue;let Q=Zt.buffer,Dt=Zt.type,zt=Zt.bytesPerElement,Jt=Dt===s.INT||Dt===s.UNSIGNED_INT||$.gpuType===Nc;if($.isInterleavedBufferAttribute){let Nt=$.data,re=Nt.isInterleavedBuffer===!0?Nt.stride:Nt.itemSize,li=$.offset;if(Nt.isInstancedInterleavedBuffer||Nt.isInstancedBufferAttribute){for(let te=0;te<W.locationSize;te++)g(W.location+te,Nt.meshPerAttribute);R.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Nt.meshPerAttribute*Nt.count)}else for(let te=0;te<W.locationSize;te++)m(W.location+te);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let te=0;te<W.locationSize;te++)b(W.location+te,Ft/W.locationSize,Dt,ct,re*zt,(li+Ft/W.locationSize*te)*zt,Jt)}else{if($.isInstancedBufferAttribute){for(let Nt=0;Nt<W.locationSize;Nt++)g(W.location+Nt,$.meshPerAttribute);R.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Nt=0;Nt<W.locationSize;Nt++)m(W.location+Nt);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let Nt=0;Nt<W.locationSize;Nt++)b(W.location+Nt,Ft/W.locationSize,Dt,ct,Ft*zt,Ft/W.locationSize*Nt*zt,Jt)}}else if(z!==void 0){let ct=z[tt];if(ct!==void 0)switch(ct.length){case 2:s.vertexAttrib2fv(W.location,ct);break;case 3:s.vertexAttrib3fv(W.location,ct);break;case 4:s.vertexAttrib4fv(W.location,ct);break;default:s.vertexAttrib1fv(W.location,ct)}}}}v()}function M(){I();for(let R in i){let N=i[R];for(let k in N){let L=N[k];for(let O in L){let X=L[O];for(let z in X)h(X[z].object),delete X[z];delete L[O]}}delete i[R]}}function A(R){if(i[R.id]===void 0)return;let N=i[R.id];for(let k in N){let L=N[k];for(let O in L){let X=L[O];for(let z in X)h(X[z].object),delete X[z];delete L[O]}}delete i[R.id]}function y(R){for(let N in i){let k=i[N];for(let L in k){let O=k[L];if(O[R.id]===void 0)continue;let X=O[R.id];for(let z in X)h(X[z].object),delete X[z];delete O[R.id]}}}function S(R){for(let N in i){let k=i[N],L=R.isInstancedMesh===!0?R.id:0,O=k[L];if(O!==void 0){for(let X in O){let z=O[X];for(let tt in z)h(z[tt].object),delete z[tt];delete O[X]}delete k[L],Object.keys(k).length===0&&delete i[N]}}}function I(){E(),o=!0,r!==n&&(r=n,c(r.object))}function E(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:a,reset:I,resetDefaultState:E,dispose:M,releaseStatesOfGeometry:A,releaseStatesOfObject:S,releaseStatesOfProgram:y,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function y2(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function o(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,i,1)}this.setMode=n,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function _2(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let y=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(y){return!(y!==pn&&i.convert(y)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let S=y===jn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(y!==Ji&&y!==Dn&&!S&&i.convert(y)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Qt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Qt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Qt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),M=s.getParameter(s.MAX_SAMPLES),A=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:b,maxFragmentUniforms:_,maxSamples:M,samples:A}}function b2(s){let t=this,e=null,i=0,n=!1,r=!1,o=new un,a=new $t,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||n;return n=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=s.get(u);if(!n||p===null||p.length===0||r&&!m)r?h(null):c();else{let v=r?0:i,b=v*4,_=g.clippingState||null;l.value=_,_=h(p,f,b,d);for(let M=0;M!==b;++M)_[M]=e[M];g.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,p!==!0||m===null){let g=d+x*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let b=0,_=d;b!==x;++b,_+=4)o.copy(u[b]).applyMatrix4(v,a),o.normal.toArray(m,_),m[_+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var ps=class extends ke{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Ma(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new cs(5,5,5),r=new ae({name:"CubemapFromEquirect",uniforms:kr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Pi,blending:Ur});r.uniforms.tEquirect.value=e;let o=new pe(n,r),a=e.minFilter;return e.minFilter===ji&&(e.minFilter=Ye),new Is(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,n);t.setRenderTarget(r)}},_p=256,M2=3,S2=20,Hp=256,Wp=16,w2=3,T2=new Z,A2=new be,vh=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Is(1,10,null),this._boxMesh=new pe(new cs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:o=256,position:a=T2}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(A2));let m=new Is(i,n,h);return m.position.copy(a),m.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(_p,mp(t))}_fromTexture(t,e){t.mapping===Or||t.mapping===Eo?this._setSize(t.image.length===0?_p:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=bp(t,!1,!1),i=Math.log2(t)-M2;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=bp(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Or||t.mapping===Eo?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sp()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Mp()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=E2(),this._integrationMaterial=C2());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Wp);for(let o=0;o<=i;o++){let a=s.lodToRoughness(o,i);if(o>i-w2)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(Hp*Math.pow(a,4)))+.5:0;n.roughness.value=a,n.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=R2());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}};function bp(s,t,e){return new ps(s,{minFilter:ji,generateMipmaps:t,type:jn,colorSpace:da,depthBuffer:e})}function Ga(s,t,e){return new ae({name:s,uniforms:t,vertexShader:fe.cube_vert,fragmentShader:e,side:Pi,blending:Ur,depthTest:!1,depthWrite:!1})}function E2(){return Ga("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Hp}u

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
	`)}function C2(){return Ga("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Wp}},`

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
	`)}function R2(){return Ga("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${S2}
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
	`)}function Mp(){return Ga("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Sp(){return Ga("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function P2(s){let t=new WeakMap,e=new WeakMap,i=null;function n(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Ic||d===Lc)if(t.has(f)){let p=t.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new ps(p.height);return x.fromEquirectangularTexture(s,f),t.set(f,x),f.addEventListener("dispose",c),a(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Ic||d===Lc,x=d===Or||d===Eo;if(p||x){let m=e.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new vh(s)),m=p?i.fromEquirectangular(f,m):i.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{let v=f.image;return p&&v&&v.height>0||x&&v&&l(v)?(i===null&&(i=new vh(s)),m=p?i.fromEquirectangular(f):i.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===Ic?f.mapping=Or:d===Lc&&(f.mapping=Eo),f}function l(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function I2(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&ua("WebGLRenderer: "+i+" extension not supported."),n}}}function L2(s,t,e,i){let n={},r=new WeakMap,o=new FinalizationRegistry(p=>delete n[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete n[p.id],o.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return n[x.id]!==void 0||(x.addEventListener("dispose",a),n[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let m in x)t.update(x[m],s.ARRAY_BUFFER)}function u(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let v=x!==null?x.array.length:m.array.length/3-1,b=m.count>=65535?ya:va,_=new b(Math.ceil(v/3)*6,1),M=_.array;if(x!==null){let y=x.array;g=x.version;for(let S=0,I=0;S<v;S+=3){let E=y[S+0],R=y[S+1],N=y[S+2];M[I++]=E,M[I++]=R,M[I++]=R,M[I++]=N,M[I++]=N,M[I++]=E}}else{g=m.version;for(let y=0,S=0;y<v;y+=3){let I=y+0,E=y+1,R=y+2;M[S++]=I,M[S++]=E,M[S++]=E,M[S++]=R,M[S++]=R,M[S++]=I}}_.version=g;let A=r.get(p);A&&t.remove(A),r.set(p,_)}function f(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in n){let x=n[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function D2(s,t,e){let i;function n(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,f){s.drawElements(i,f,r,u*o),e.update(f,i,1)}function c(u,f,d){d!==0&&(s.drawElementsInstanced(i,f,r,u*o,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];e.update(x,i,1)}this.setMode=n,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function N2(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:ee("WebGLInfo: Unknown draw mode:",o);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function U2(s,t,e){let i=new WeakMap,n=new ce;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(a);if(f===void 0||f.count!==u){let I=function(){y.dispose(),i.delete(a),a.removeEventListener("dispose",I)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],b=0;d===!0&&(b=1),p===!0&&(b=2),x===!0&&(b=3);let _=a.attributes.position.count*b,M=1;_>t.maxTextureSize&&(M=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let A=new Float32Array(_*M*4*u),y=new ga(A,_,M,u);y.type=Dn,y.needsUpdate=!0;let S=b*4;for(let E=0;E<u;E++){let R=m[E],N=g[E],k=v[E],L=_*M*4*E;for(let O=0;O<R.count;O++){let X=O*S;d===!0&&(n.fromBufferAttribute(R,O),A[L+X+0]=n.x,A[L+X+1]=n.y,A[L+X+2]=n.z,A[L+X+3]=0),p===!0&&(n.fromBufferAttribute(N,O),A[L+X+4]=n.x,A[L+X+5]=n.y,A[L+X+6]=n.z,A[L+X+7]=0),x===!0&&(n.fromBufferAttribute(k,O),A[L+X+8]=n.x,A[L+X+9]=n.y,A[L+X+10]=n.z,A[L+X+11]=k.itemSize===4?n.w:1)}}f={count:u,texture:y,size:new ie(_,M)},i.set(a,f),a.addEventListener("dispose",I)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function F2(s,t,e,i,n){let r=new WeakMap;function o(c){let h=n.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var O2={[Mu]:"LINEAR_TONE_MAPPING",[Su]:"REINHARD_TONE_MAPPING",[wu]:"CINEON_TONE_MAPPING",[Tu]:"ACES_FILMIC_TONE_MAPPING",[Eu]:"AGX_TONE_MAPPING",[Cu]:"NEUTRAL_TONE_MAPPING",[Au]:"CUSTOM_TONE_MAPPING"};function B2(s,t,e,i,n,r){let o=new ke(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new qe;h.setAttribute("position",new Be([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Be([0,2,0,0,2,0],2));let u=new xc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new pe(h,u),d=new Ps(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,v=null,b=[],_=!1;this.setSize=function(M,A){o.setSize(M,A),a!==null&&a.setSize(M,A),l!==null&&l.setSize(M,A);for(let y=0;y<b.length;y++){let S=b[y];S.setSize&&S.setSize(M,A)}},this.setEffects=function(M){b=M,_=b.length>0&&b[0].isRenderPass===!0;let A=o.width,y=o.height;b.length>0&&a===null&&(a=new ke(A,y,{type:jn,depthBuffer:!1,stencilBuffer:!1}),l=new ke(A,y,{type:jn,depthBuffer:!1,stencilBuffer:!1}));let S=n===!0&&b.some(I=>I.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&c===null&&(c=new Ri(A,y),r===!0&&(c.format=Ls,c.type=Br)),o.dispose(),o.depthTexture=S?c:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let I=0;I<b.length;I++){let E=b[I];E.setSize&&E.setSize(A,y),S&&E.needsDepthTexture===!0&&E.setDepthTexture&&E.setDepthTexture(c)}},this.begin=function(M,A){if(m||M.toneMapping===hs&&b.length===0)return!1;if(v=A,A!==null){let y=A.width,S=A.height;(o.width!==y||o.height!==S)&&this.setSize(y,S)}return _===!1&&M.setRenderTarget(o),g=M.toneMapping,M.toneMapping=hs,!0},this.hasRenderPass=function(){return _},this.end=function(M,A){M.toneMapping=g,m=!0;let y=o,S=a;for(let I=0;I<b.length;I++){let E=b[I];E.enabled!==!1&&(E.render(M,S,y,A),E.needsSwap!==!1&&(y=S,S=S===a?l:a))}if(p!==M.outputColorSpace||x!==M.toneMapping){p=M.outputColorSpace,x=M.toneMapping,u.defines={},ve.getTransfer(p)===Ie&&(u.defines.SRGB_TRANSFER="");let I=O2[x];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=y.texture,M.setRenderTarget(v),M.render(f,d),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var qp=new Vi,Xp=new Ri(1,1),Yp=new Sa(1),Zp=new ga,jp=new _o,Jp=new Ma,wp=[],Tp=[],Ap=new Float32Array(16),Ep=new Float32Array(9),Cp=new Float32Array(4);function Po(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=wp[n];if(r===void 0&&(r=new Float32Array(n),wp[n]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function pi(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function mi(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function _h(s,t){let e=Tp[t];e===void 0&&(e=new Int32Array(t),Tp[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function k2(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function z2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pi(e,t))return;s.uniform2fv(this.addr,t),mi(e,t)}}function V2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(pi(e,t))return;s.uniform3fv(this.addr,t),mi(e,t)}}function G2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pi(e,t))return;s.uniform4fv(this.addr,t),mi(e,t)}}function H2(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(pi(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),mi(e,t)}else{if(pi(e,i))return;Cp.set(i),s.uniformMatrix2fv(this.addr,!1,Cp),mi(e,i)}}function W2(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(pi(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),mi(e,t)}else{if(pi(e,i))return;Ep.set(i),s.uniformMatrix3fv(this.addr,!1,Ep),mi(e,i)}}function q2(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(pi(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),mi(e,t)}else{if(pi(e,i))return;Ap.set(i),s.uniformMatrix4fv(this.addr,!1,Ap),mi(e,i)}}function X2(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Y2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pi(e,t))return;s.uniform2iv(this.addr,t),mi(e,t)}}function Z2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pi(e,t))return;s.uniform3iv(this.addr,t),mi(e,t)}}function j2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pi(e,t))return;s.uniform4iv(this.addr,t),mi(e,t)}}function J2(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function K2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pi(e,t))return;s.uniform2uiv(this.addr,t),mi(e,t)}}function $2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pi(e,t))return;s.uniform3uiv(this.addr,t),mi(e,t)}}function Q2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pi(e,t))return;s.uniform4uiv(this.addr,t),mi(e,t)}}function bh(s){return s.version===0&&(s.compareFunction=Bu,s.needsUpdate=!0),s}function t3(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=bh(Xp):r=qp,e.setTexture2D(t||r,n)}function e3(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||jp,n)}function i3(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=bh(Yp):r=Jp,e.setTextureCube(t||r,n)}function n3(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Zp,n)}function s3(s){switch(s){case 5126:return k2;case 35664:return z2;case 35665:return V2;case 35666:return G2;case 35674:return H2;case 35675:return W2;case 35676:return q2;case 5124:case 35670:return X2;case 35667:case 35671:return Y2;case 35668:case 35672:return Z2;case 35669:case 35673:return j2;case 5125:return J2;case 36294:return K2;case 36295:return $2;case 36296:return Q2;case 35678:case 36198:case 36298:case 36306:case 35682:return t3;case 35679:case 36299:case 36307:return e3;case 35680:case 36300:case 36308:case 36293:return i3;case 36289:case 36303:case 36311:case 36292:return n3}}function r3(s,t){s.uniform1fv(this.addr,t)}function o3(s,t){let e=Po(t,this.size,2);s.uniform2fv(this.addr,e)}function a3(s,t){let e=Po(t,this.size,3);s.uniform3fv(this.addr,e)}function l3(s,t){let e=Po(t,this.size,4);s.uniform4fv(this.addr,e)}function c3(s,t){let e=Po(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function h3(s,t){let e=Po(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function u3(s,t){let e=Po(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function f3(s,t){s.uniform1iv(this.addr,t)}function d3(s,t){s.uniform2iv(this.addr,t)}function p3(s,t){s.uniform3iv(this.addr,t)}function m3(s,t){s.uniform4iv(this.addr,t)}function g3(s,t){s.uniform1uiv(this.addr,t)}function x3(s,t){s.uniform2uiv(this.addr,t)}function v3(s,t){s.uniform3uiv(this.addr,t)}function y3(s,t){s.uniform4uiv(this.addr,t)}function _3(s,t,e){let i=this.cache,n=t.length,r=_h(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=bh(Xp):o=qp;for(let a=0;a!==n;++a)e.setTexture2D(t[a]||o,r[a])}function b3(s,t,e){let i=this.cache,n=t.length,r=_h(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));for(let o=0;o!==n;++o)e.setTexture3D(t[o]||jp,r[o])}function M3(s,t,e){let i=this.cache,n=t.length,r=_h(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=bh(Yp):o=Jp;for(let a=0;a!==n;++a)e.setTextureCube(t[a]||o,r[a])}function S3(s,t,e){let i=this.cache,n=t.length,r=_h(e,n);pi(i,r)||(s.uniform1iv(this.addr,r),mi(i,r));for(let o=0;o!==n;++o)e.setTexture2DArray(t[o]||Zp,r[o])}function w3(s){switch(s){case 5126:return r3;case 35664:return o3;case 35665:return a3;case 35666:return l3;case 35674:return c3;case 35675:return h3;case 35676:return u3;case 5124:case 35670:return f3;case 35667:case 35671:return d3;case 35668:case 35672:return p3;case 35669:case 35673:return m3;case 5125:return g3;case 36294:return x3;case 36295:return v3;case 36296:return y3;case 35678:case 36198:case 36298:case 36306:case 35682:return _3;case 35679:case 36299:case 36307:return b3;case 35680:case 36300:case 36308:case 36293:return M3;case 36289:case 36303:case 36311:case 36292:return S3}}var ju=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=s3(e.type)}},Ju=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=w3(e.type)}},Ku=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,o=n.length;r!==o;++r){let a=n[r];a.setValue(t,e[a.id],i)}}},Yu=/(\w+)(\])?(\[|\.)?/g;function Rp(s,t){s.seq.push(t),s.map[t.id]=t}function T3(s,t,e){let i=s.name,n=i.length;for(Yu.lastIndex=0;;){let r=Yu.exec(i),o=Yu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===n){Rp(e,c===void 0?new ju(a,s,t):new Ju(a,s,t));break}else{let u=e.map[a];u===void 0&&(u=new Ku(a),Rp(e,u)),e=u}}}var Ro=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);T3(a,l,this)}let n=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(o):r.push(o);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let o=t[n];o.id in e&&i.push(o)}return i}};function Pp(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var A3=37297,E3=0;function C3(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=n;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Ip=new $t;function R3(s){ve._getMatrix(Ip,ve.workingColorSpace,s);let t=`mat3( ${Ip.elements.map(e=>e.toFixed(4))} )`;switch(ve.getTransfer(s)){case pa:return[t,"LinearTransferOETF"];case Ie:return[t,"sRGBTransferOETF"];default:return Qt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Lp(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+C3(s.getShaderSource(t),a)}else return r}function P3(s,t){let e=R3(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var I3={[Mu]:"Linear",[Su]:"Reinhard",[wu]:"Cineon",[Tu]:"ACESFilmic",[Eu]:"AgX",[Cu]:"Neutral",[Au]:"Custom"};function L3(s,t){let e=I3[t];return e===void 0?(Qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var xh=new Z;function D3(){ve.getLuminanceCoefficients(xh);let s=xh.x.toFixed(4),t=xh.y.toFixed(4),e=xh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function N3(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Va).join(`
`)}function U3(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function F3(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function Va(s){return s!==""}function Dp(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Np(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var O3=/^[ \t]*#include +<([\w\d./]+)>/gm;function $u(s){return s.replace(O3,B3)}function B3(s,t){let e=fe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return $u(e)}var k3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Up(s){return s.replace(k3,z3)}function z3(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Fp(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}var V3={[Pa]:"SHADOWMAP_TYPE_PCF",[To]:"SHADOWMAP_TYPE_VSM"};function G3(s){return V3[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var H3={[Eo]:"ENVMAP_MODE_REFRACTION"};function W3(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":H3[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var q3={[bu]:"ENVMAP_BLENDING_MULTIPLY",[Qd]:"ENVMAP_BLENDING_MIX",[tp]:"ENVMAP_BLENDING_ADD"};function X3(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":q3[s.combine]||"ENVMAP_BLENDING_NONE"}function Y3(s,t,e,i){let n=s.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=G3(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=W3(e),u=X3(e),f=N3(e),d=U3(r),p=n.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Va).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Va).join(`
`),m.length>0&&(m+=`
`)):(x=[Fp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Va).join(`
`),m=[Fp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==hs?"#define TONE_MAPPING":"",e.toneMapping!==hs?fe.tonemapping_pars_fragment:"",e.toneMapping!==hs?L3("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",fe.colorspace_pars_fragment,P3("linearToOutputTexel",e.outputColorSpace),D3(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Va).join(`
`)),o=$u(o),o=Dp(o,e),o=Np(o,e),a=$u(a),a=Dp(a,e),a=Np(a,e),o=Up(o),a=Up(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===ku?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ku?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=g+x+o,b=g+m+a,_=Pp(n,n.VERTEX_SHADER,v),M=Pp(n,n.FRAGMENT_SHADER,b);n.attachShader(p,_),n.attachShader(p,M),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function A(E){if(s.debug.checkShaderErrors){let R=n.getProgramInfoLog(p)||"",N=n.getShaderInfoLog(_)||"",k=n.getShaderInfoLog(M)||"",L=R.trim(),O=N.trim(),X=k.trim(),z=!0,tt=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,_,M);else{let W=Lp(n,_,"vertex"),$=Lp(n,M,"fragment");ee("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+L+`
`+W+`
`+$)}else L!==""?Qt("WebGLProgram: Program Info Log:",L):(O===""||X==="")&&(tt=!1);tt&&(E.diagnostics={runnable:z,programLog:L,vertexShader:{log:O,prefix:x},fragmentShader:{log:X,prefix:m}})}n.deleteShader(_),n.deleteShader(M),y=new Ro(n,p),S=F3(n,p)}let y;this.getUniforms=function(){return y===void 0&&A(this),y};let S;this.getAttributes=function(){return S===void 0&&A(this),S};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(p,A3)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=E3++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=M,this}var Z3=0,Qu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new tf(t),e.set(t,i)),i}},tf=class{constructor(t){this.id=Z3++,this.code=t,this.usedTimes=0}};function j3(s){return s===nr||s===Oa||s===Ba}function J3(s,t,e,i,n,r){let o=new bo,a=new Qu,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(y){return l.add(y),y===0?"uv":`uv${y}`}function p(y,S,I,E,R,N){let k=E.fog,L=R.geometry,O=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?E.environment:null,X=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,z=t.get(y.envMap||O,X),tt=f[y.type],W=i.precision;y.precision!==null&&(W=i.getMaxPrecision(y.precision),W!==y.precision&&Qt("WebGLProgram.getParameters:",y.precision,"not supported, using",W,"instead."));let $=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,ct=$!==void 0?$.length:0,Ft=0;L.morphAttributes.position!==void 0&&(Ft=1),L.morphAttributes.normal!==void 0&&(Ft=2),L.morphAttributes.color!==void 0&&(Ft=3);let Zt,Q,Dt,zt;if(tt){let It=ds[tt];Zt=It.vertexShader,Q=It.fragmentShader}else{Zt=y.vertexShader,Q=y.fragmentShader;let It=a.getVertexShaderStage(y),De=a.getFragmentShaderStage(y);a.update(y,It,De),Dt=It.id,zt=De.id}let Jt=s.getRenderTarget(),Nt=s.state.buffers.depth.getReversed(),re=R.isInstancedMesh===!0,li=R.isBatchedMesh===!0,te=!!y.map,Le=!!y.matcap,Fe=!!z,me=Fe&&z.isPMREMTexture===!0,Ei=!!y.aoMap,ui=!!y.lightMap,en=!!y.bumpMap&&y.wireframe===!1,ti=!!y.normalMap,os=!!y.displacementMap,yi=!!y.emissiveMap,Mn=!!y.metalnessMap,Sn=!!y.roughnessMap,wn=y.anisotropy>0,V=y.clearcoat>0,Tn=y.diffuseRoughness>0,je=y.dispersion>0,Je=y.retroreflectivity>0,Rt=y.iridescence>0,fi=y.sheen>0,Kt=y.transmission>0,ne=wn&&!!y.anisotropyMap,P=V&&!!y.clearcoatMap,T=V&&!!y.clearcoatNormalMap,q=V&&!!y.clearcoatRoughnessMap,xt=Tn&&!!y.diffuseRoughnessMap,lt=Rt&&!!y.iridescenceMap,bt=Rt&&!!y.iridescenceThicknessMap,Et=fi&&!!y.sheenColorMap,it=fi&&!!y.sheenRoughnessMap,rt=!!y.specularMap,St=!!y.specularColorMap,U=!!y.specularIntensityMap,at=Kt&&!!y.transmissionMap,et=Kt&&!!y.thicknessMap,wt=!!y.gradientMap,yt=!!y.alphaMap,Mt=y.alphaTest>0,Wt=!!y.alphaHash,ue=!!y.extensions,vt=hs;y.toneMapped&&(Jt===null||Jt.isXRRenderTarget===!0)&&(vt=s.toneMapping);let Xt=me?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,le={shaderID:tt,shaderType:y.type,shaderName:y.name,vertexShader:Zt,fragmentShader:Q,defines:y.defines,customVertexShaderID:Dt,customFragmentShaderID:zt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:W,batching:li,batchingColor:li&&R._colorsTexture!==null,instancing:re,instancingColor:re&&R.instanceColor!==null,instancingMorph:re&&R.morphTexture!==null,outputColorSpace:Jt===null?s.outputColorSpace:Jt.isXRRenderTarget===!0?Jt.texture.colorSpace:ve.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:te,matcap:Le,envMap:Fe,envMapMode:Fe&&z.mapping,envMapPMREM:me,envMapMaxLod:me?Xt.length-1:null,envMapSize:me?Xt[0].width:null,aoMap:Ei,lightMap:ui,bumpMap:en,normalMap:ti,displacementMap:os,emissiveMap:yi,normalMapObjectSpace:ti&&y.normalMapType===np,normalMapTangentSpace:ti&&y.normalMapType===Fu,packedNormalMap:ti&&y.normalMapType===Fu&&j3(y.normalMap.format),metalnessMap:Mn,roughnessMap:Sn,anisotropy:wn,anisotropyMap:ne,clearcoat:V,clearcoatMap:P,clearcoatNormalMap:T,clearcoatRoughnessMap:q,diffuseRoughness:Tn,diffuseRoughnessMap:xt,dispersion:je,retroreflection:Je,iridescence:Rt,iridescenceMap:lt,iridescenceThicknessMap:bt,sheen:fi,sheenColorMap:Et,sheenRoughnessMap:it,specularMap:rt,specularColorMap:St,specularIntensityMap:U,transmission:Kt,transmissionMap:at,thicknessMap:et,gradientMap:wt,opaque:y.transparent===!1&&y.blending===Ao&&y.alphaToCoverage===!1,alphaMap:yt,alphaTest:Mt,alphaHash:Wt,combine:y.combine,mapUv:te&&d(y.map.channel),aoMapUv:Ei&&d(y.aoMap.channel),lightMapUv:ui&&d(y.lightMap.channel),bumpMapUv:en&&d(y.bumpMap.channel),normalMapUv:ti&&d(y.normalMap.channel),displacementMapUv:os&&d(y.displacementMap.channel),emissiveMapUv:yi&&d(y.emissiveMap.channel),metalnessMapUv:Mn&&d(y.metalnessMap.channel),roughnessMapUv:Sn&&d(y.roughnessMap.channel),anisotropyMapUv:ne&&d(y.anisotropyMap.channel),clearcoatMapUv:P&&d(y.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&d(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xt&&d(y.diffuseRoughnessMap.channel),iridescenceMapUv:lt&&d(y.iridescenceMap.channel),iridescenceThicknessMapUv:bt&&d(y.iridescenceThicknessMap.channel),sheenColorMapUv:Et&&d(y.sheenColorMap.channel),sheenRoughnessMapUv:it&&d(y.sheenRoughnessMap.channel),specularMapUv:rt&&d(y.specularMap.channel),specularColorMapUv:St&&d(y.specularColorMap.channel),specularIntensityMapUv:U&&d(y.specularIntensityMap.channel),transmissionMapUv:at&&d(y.transmissionMap.channel),thicknessMapUv:et&&d(y.thicknessMap.channel),alphaMapUv:yt&&d(y.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(ti||wn),vertexNormals:!!L.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!L.attributes.uv&&(te||yt),fog:!!k,useFog:y.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||L.attributes.normal===void 0&&ti===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Nt,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:Ft,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:N.filter(It=>It.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:vt,decodeVideoTexture:te&&y.map.isVideoTexture===!0&&ve.getTransfer(y.map.colorSpace)===Ie,decodeVideoTextureEmissive:yi&&y.emissiveMap.isVideoTexture===!0&&ve.getTransfer(y.emissiveMap.colorSpace)===Ie,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Ee,flipSided:y.side===Pi,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ue&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ue&&y.extensions.multiDraw===!0||li)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return le.vertexUv1s=l.has(1),le.vertexUv2s=l.has(2),le.vertexUv3s=l.has(3),l.clear(),le}function x(y){let S=[];if(y.shaderID?S.push(y.shaderID):(S.push(y.customVertexShaderID),S.push(y.customFragmentShaderID)),y.defines!==void 0)for(let I in y.defines)S.push(I),S.push(y.defines[I]);return y.isRawShaderMaterial===!1&&(m(S,y),g(S,y),S.push(s.outputColorSpace)),S.push(y.customProgramCacheKey),S.join()}function m(y,S){y.push(S.precision),y.push(S.outputColorSpace),y.push(S.envMapMode),y.push(S.envMapPMREM),y.push(S.envMapMaxLod),y.push(S.envMapSize),y.push(S.mapUv),y.push(S.alphaMapUv),y.push(S.lightMapUv),y.push(S.aoMapUv),y.push(S.bumpMapUv),y.push(S.normalMapUv),y.push(S.displacementMapUv),y.push(S.emissiveMapUv),y.push(S.metalnessMapUv),y.push(S.roughnessMapUv),y.push(S.anisotropyMapUv),y.push(S.clearcoatMapUv),y.push(S.clearcoatNormalMapUv),y.push(S.clearcoatRoughnessMapUv),y.push(S.diffuseRoughnessMapUv),y.push(S.iridescenceMapUv),y.push(S.iridescenceThicknessMapUv),y.push(S.sheenColorMapUv),y.push(S.sheenRoughnessMapUv),y.push(S.specularMapUv),y.push(S.specularColorMapUv),y.push(S.specularIntensityMapUv),y.push(S.transmissionMapUv),y.push(S.thicknessMapUv),y.push(S.combine),y.push(S.fogExp2),y.push(S.sizeAttenuation),y.push(S.morphTargetsCount),y.push(S.numSunLights),y.push(S.numDirLights),y.push(S.numPointLights),y.push(S.numSpotLights),y.push(S.numSpotLightMaps),y.push(S.numHemiLights),y.push(S.numRectAreaLights),y.push(S.numSunLightShadows),y.push(S.numDirLightShadows),y.push(S.numPointLightShadows),y.push(S.numSpotLightShadows),y.push(S.numSpotLightShadowsWithMaps),y.push(S.numLightProbes),y.push(S.numLightProbeGrids),y.push(S.shadowMapType),y.push(S.toneMapping),y.push(S.numClippingPlanes),y.push(S.numClipIntersection),y.push(S.depthPacking)}function g(y,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function v(y){let S=f[y.type],I;if(S){let E=ds[S];I=xp.clone(E.uniforms)}else I=y.uniforms;return I}function b(y,S){let I=h.get(S);return I!==void 0?++I.usedTimes:(I=new Y3(s,S,y,n),c.push(I),h.set(S,I)),I}function _(y){if(--y.usedTimes===0){let S=c.indexOf(y);c[S]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function M(y){a.remove(y)}function A(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:v,acquireProgram:b,releaseProgram:_,releaseShaderCache:M,programs:c,dispose:A}}function K3(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function i(o){s.delete(o)}function n(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function $3(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Op(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Bp(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,x,m,g){let v=s[t];return v===void 0?(v={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},s[t]=v):(v.id=f.id,v.object=f,v.geometry=d,v.material=p,v.materialVariant=o(f),v.groupOrder=x,v.renderOrder=f.renderOrder,v.z=m,v.group=g),t++,v}function l(f,d,p,x,m,g,v){v.reversedDepth===!0&&(m=-m);let b=a(f,d,p,x,m,g);p.transmission>0?i.push(b):p.transparent===!0?n.push(b):e.push(b)}function c(f,d,p,x,m,g){let v=a(f,d,p,x,m,g);p.transmission>0?i.unshift(v):p.transparent===!0?n.unshift(v):e.unshift(v)}function h(f,d){e.length>1&&e.sort(f||$3),i.length>1&&i.sort(d||Op),n.length>1&&n.sort(d||Op)}function u(){for(let f=t,d=s.length;f<d;f++){let p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function Q3(){let s=new WeakMap;function t(i,n){let r=s.get(i),o;return r===void 0?(o=new Bp,s.set(i,[o])):n>=r.length?(o=new Bp,r.push(o)):o=r[n],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function ty(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new Z,color:new be};break;case"SpotLight":e={position:new Z,direction:new Z,color:new be,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new Z,color:new be,distance:0,decay:0};break;case"HemisphereLight":e={direction:new Z,skyColor:new be,groundColor:new be};break;case"RectAreaLight":e={color:new be,position:new Z,halfWidth:new Z,halfHeight:new Z};break}return s[t.id]=e,e}}}function ey(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var iy=0;function ny(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function sy(s){let t=new ty,e=ey(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new Z);let n=new Z,r=new gt,o=new gt;function a(c){let h=0,u=0,f=0;for(let N=0;N<9;N++)i.probe[N].set(0,0,0);let d=0,p=0,x=0,m=0,g=0,v=0,b=0,_=0,M=0,A=0,y=0,S=0,I=0,E=0;c.sort(ny);for(let N=0,k=c.length;N<k;N++){let L=c[N],O=L.color,X=L.intensity,z=L.distance,tt=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===nr?tt=L.shadow.map.texture:tt=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=O.r*X,u+=O.g*X,f+=O.b*X;else if(L.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(L.sh.coefficients[W],X);E++}else if(L.isSunLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let $=L.shadow,ct=e.get(L);ct.shadowIntensity=$.intensity,ct.shadowBias=$.bias,ct.shadowNormalBias=$.normalBias,ct.shadowRadius=$.radius,ct.shadowMapSize.copy($.mapSize).multiply($.getFrameExtents()),i.sunShadow[p]=ct,i.sunShadowMap[p]=tt;let Ft=$.getViewportCount();for(let Zt=0;Zt<Ft;Zt++)i.sunShadowMatrix[x+Zt]=$.getMatrix(Zt),i.sunShadowCascade[x+Zt]=$._cascadeData[Zt];x+=Ft,p++}i.sun[d]=W,d++}else if(L.isDirectionalLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let $=L.shadow,ct=e.get(L);ct.shadowIntensity=$.intensity,ct.shadowBias=$.bias,ct.shadowNormalBias=$.normalBias,ct.shadowRadius=$.radius,ct.shadowMapSize=$.mapSize,i.directionalShadow[m]=ct,i.directionalShadowMap[m]=tt,i.directionalShadowMatrix[m]=L.shadow.matrix,M++}i.directional[m]=W,m++}else if(L.isSpotLight){let W=t.get(L);W.position.setFromMatrixPosition(L.matrixWorld),W.color.copy(O).multiplyScalar(X),W.distance=z,W.coneCos=Math.cos(L.angle),W.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),W.decay=L.decay,i.spot[v]=W;let $=L.shadow;if(L.map&&(i.spotLightMap[S]=L.map,S++,$.updateMatrices(L),L.castShadow&&I++),i.spotLightMatrix[v]=$.matrix,L.castShadow){let ct=e.get(L);ct.shadowIntensity=$.intensity,ct.shadowBias=$.bias,ct.shadowNormalBias=$.normalBias,ct.shadowRadius=$.radius,ct.shadowMapSize=$.mapSize,i.spotShadow[v]=ct,i.spotShadowMap[v]=tt,y++}v++}else if(L.isRectAreaLight){let W=t.get(L);W.color.copy(O).multiplyScalar(X),W.halfWidth.set(L.width*.5,0,0),W.halfHeight.set(0,L.height*.5,0),i.rectArea[b]=W,b++}else if(L.isPointLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),W.distance=L.distance,W.decay=L.decay,L.castShadow){let $=L.shadow,ct=e.get(L);ct.shadowIntensity=$.intensity,ct.shadowBias=$.bias,ct.shadowNormalBias=$.normalBias,ct.shadowRadius=$.radius,ct.shadowMapSize=$.mapSize,ct.shadowCameraNear=$.camera.near,ct.shadowCameraFar=$.camera.far,i.pointShadow[g]=ct,i.pointShadowMap[g]=tt,i.pointShadowMatrix[g]=L.shadow.matrix,A++}i.point[g]=W,g++}else if(L.isHemisphereLight){let W=t.get(L);W.skyColor.copy(L.color).multiplyScalar(X),W.groundColor.copy(L.groundColor).multiplyScalar(X),i.hemi[_]=W,_++}}b>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Lt.LTC_FLOAT_1,i.rectAreaLTC2=Lt.LTC_FLOAT_2):(i.rectAreaLTC1=Lt.LTC_HALF_1,i.rectAreaLTC2=Lt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let R=i.hash;(R.sunLength!==d||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==b||R.hemiLength!==_||R.numSunShadows!==p||R.numDirectionalShadows!==M||R.numPointShadows!==A||R.numSpotShadows!==y||R.numSpotMaps!==S||R.numLightProbes!==E)&&(i.sun.length=d,i.directional.length=m,i.spot.length=v,i.rectArea.length=b,i.point.length=g,i.hemi.length=_,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.directionalShadowMatrix.length=M,i.pointShadow.length=A,i.pointShadowMap.length=A,i.pointShadowMatrix.length=A,i.spotShadow.length=y,i.spotShadowMap.length=y,i.spotLightMatrix.length=y+S-I,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=E,R.sunLength=d,R.directionalLength=m,R.pointLength=g,R.spotLength=v,R.rectAreaLength=b,R.hemiLength=_,R.numSunShadows=p,R.numDirectionalShadows=M,R.numPointShadows=A,R.numSpotShadows=y,R.numSpotMaps=S,R.numLightProbes=E,i.version=iy++)}function l(c,h){let u=0,f=0,d=0,p=0,x=0,m=0,g=h.matrixWorldInverse;for(let v=0,b=c.length;v<b;v++){let _=c[v];if(_.isSunLight){let M=i.sun[u];M.direction.setFromMatrixPosition(_.matrixWorld),M.direction.transformDirection(g),u++}else if(_.isDirectionalLight){let M=i.directional[f];M.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(n),M.direction.transformDirection(g),f++}else if(_.isSpotLight){let M=i.spot[p];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(g),M.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(n),M.direction.transformDirection(g),p++}else if(_.isRectAreaLight){let M=i.rectArea[x];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(g),o.identity(),r.copy(_.matrixWorld),r.premultiply(g),o.extractRotation(r),M.halfWidth.set(_.width*.5,0,0),M.halfHeight.set(0,_.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),x++}else if(_.isPointLight){let M=i.point[d];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(g),d++}else if(_.isHemisphereLight){let M=i.hemi[m];M.direction.setFromMatrixPosition(_.matrixWorld),M.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function kp(s){let t=new sy(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function o(u){u.isLightProbeGrid?n.push(u):e.push(u)}function a(u){i.push(u)}function l(){t.setup(e),n.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function ry(s){let t=new WeakMap;function e(n,r=0){let o=t.get(n),a;return o===void 0?(a=new kp(s),t.set(n,[a])):r>=o.length?(a=new kp(s),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var oy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ay=`uniform sampler2D shadow_pass;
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
}`,ly=[new Z(1,0,0),new Z(-1,0,0),new Z(0,1,0),new Z(0,-1,0),new Z(0,0,1),new Z(0,0,-1)],cy=[new Z(0,-1,0),new Z(0,-1,0),new Z(0,0,1),new Z(0,0,-1),new Z(0,-1,0),new Z(0,-1,0)],zp=new gt,za=new Z,Zu=new Z;function hy(s,t,e){let i=new Dr,n=new ie,r=new ie,o=new ce,a=new vc,l=new yc,c={},h=e.maxTextureSize,u={[ir]:Pi,[Pi]:ir,[Ee]:Ee},f=new ae({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:oy,fragmentShader:ay}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new qe;p.setAttribute("position",new ri(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new pe(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Pa;let g=this.type;this.render=function(A,y,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Nd&&(Qt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Pa);let I=s.getRenderTarget(),E=s.getActiveCubeFace(),R=s.getActiveMipmapLevel(),N=s.state;N.setBlending(Ur),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let k=g!==this.type;k&&y.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(O=>O.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,O=A.length;L<O;L++){let X=A[L],z=X.shadow;if(z===void 0){Qt("WebGLShadowMap:",X,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);let tt=z.getFrameExtents();n.multiply(tt),r.copy(z.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/tt.x),n.x=r.x*tt.x,z.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/tt.y),n.y=r.y*tt.y,z.mapSize.y=r.y));let W=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=W,z.map===null||k===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===To){if(X.isPointLight){Qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new ke(n.x,n.y,{format:nr,type:jn,minFilter:Ye,magFilter:Ye,generateMipmaps:!1}),z.map.texture.name=X.name+".shadowMap",z.map.depthTexture=new Ri(n.x,n.y,Dn),z.map.depthTexture.name=X.name+".shadowMapDepth",z.map.depthTexture.format=Rs,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ii,z.map.depthTexture.magFilter=ii}else X.isPointLight?(z.map=new ps(n.x),z.map.depthTexture=new Sa(n.x,di)):(z.map=new ke(n.x,n.y),z.map.depthTexture=new Ri(n.x,n.y,di)),z.map.depthTexture.name=X.name+".shadowMap",z.map.depthTexture.format=Rs,this.type===Pa?(z.map.depthTexture.compareFunction=W?Ou:Ds,z.map.depthTexture.minFilter=Ye,z.map.depthTexture.magFilter=Ye):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ii,z.map.depthTexture.magFilter=ii);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);let $=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();X.isPointLight!==!0&&z.updateMatrices(X,S);let ct=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:S.layers;for(let Ft=0;Ft<$;Ft++){let Zt=z.getCamera(Ft);if(X.isPointLight){let Q=z.camera,Dt=z.matrix,zt=X.distance||Q.far;zt!==Q.far&&(Q.far=zt,Q.updateProjectionMatrix()),za.setFromMatrixPosition(X.matrixWorld),Q.position.copy(za),Zu.copy(Q.position),Zu.add(ly[Ft]),Q.up.copy(cy[Ft]),Q.lookAt(Zu),Q.updateMatrixWorld(),Dt.makeTranslation(-za.x,-za.y,-za.z),zp.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),z._frustum.setFromProjectionMatrix(zp,Q.coordinateSystem,Q.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,Ft),s.clear();else{Ft===0&&(s.setRenderTarget(z.map),s.clear());let Q=z.getViewport(Ft);o.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),N.viewport(o)}i=z.getFrustum(Ft),_(y,S,Zt,X,ct,this.type)}z.isPointLightShadow!==!0&&this.type===To&&v(z,S),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(I,E,R)};function v(A,y){let S=t.update(x);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null?A.mapPass=new ke(n.x,n.y,{format:nr,type:jn}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),f.uniforms.shadow_pass.value=A.map.depthTexture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,s.setRenderTarget(A.mapPass),s.clear(),s.renderBufferDirect(y,null,S,f,x,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value.set(A.map.width,A.map.height),d.uniforms.radius.value=A.radius,s.setRenderTarget(A.map),s.clear(),s.renderBufferDirect(y,null,S,d,x,null)}function b(A,y,S,I){let E=null,R=S.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(R!==void 0)E=R;else if(E=S.isPointLight===!0?l:a,s.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let N=E.uuid,k=y.uuid,L=c[N];L===void 0&&(L={},c[N]=L);let O=L[k];O===void 0&&(O=E.clone(),L[k]=O,y.addEventListener("dispose",M)),E=O}if(E.visible=y.visible,E.wireframe=y.wireframe,I===To?E.side=y.shadowSide!==null?y.shadowSide:y.side:E.side=y.shadowSide!==null?y.shadowSide:u[y.side],E.alphaMap=y.alphaMap,E.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,E.map=y.map,E.clipShadows=y.clipShadows,E.clippingPlanes=y.clippingPlanes,E.clipIntersection=y.clipIntersection,E.displacementMap=y.displacementMap,E.displacementScale=y.displacementScale,E.displacementBias=y.displacementBias,E.wireframeLinewidth=y.wireframeLinewidth,E.linewidth=y.linewidth,S.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let N=s.properties.get(E);N.light=S}return E}function _(A,y,S,I,E,R){if(A.visible===!1)return;if(A.layers.test(E)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&R===To)&&(!A.frustumCulled||A.intersectsFrustum(i))){A.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,A.matrixWorld);let L=t.update(A),O=A.material;if(Array.isArray(O)){let X=L.groups;for(let z=0,tt=X.length;z<tt;z++){let W=X[z],$=O[W.materialIndex];if($&&$.visible){let ct=b(A,$,I,R);A.onBeforeShadow(s,A,y,S,L,ct,W),s.renderBufferDirect(S,null,L,ct,A,W),A.onAfterShadow(s,A,y,S,L,ct,W)}}}else if(O.visible){let X=b(A,O,I,R);A.onBeforeShadow(s,A,y,S,L,X,null),s.renderBufferDirect(S,null,L,X,A,null),A.onAfterShadow(s,A,y,S,L,X,null)}}let k=A.children;for(let L=0,O=k.length;L<O;L++)_(k[L],y,S,I,E,R)}function M(A){A.target.removeEventListener("dispose",M);for(let S in c){let I=c[S],E=A.target.uuid;E in I&&(I[E].dispose(),delete I[E])}}}function uy(s,t){function e(){let U=!1,at=new ce,et=null,wt=new ce(0,0,0,0);return{setMask:function(yt){et!==yt&&!U&&(s.colorMask(yt,yt,yt,yt),et=yt)},setLocked:function(yt){U=yt},setClear:function(yt,Mt,Wt,ue,vt){vt===!0&&(yt*=ue,Mt*=ue,Wt*=ue),at.set(yt,Mt,Wt,ue),wt.equals(at)===!1&&(s.clearColor(yt,Mt,Wt,ue),wt.copy(at))},reset:function(){U=!1,et=null,wt.set(-1,0,0,0)}}}function i(){let U=!1,at=!1,et=null,wt=null,yt=null;return{setReversed:function(Mt){if(at!==Mt){let Wt=t.get("EXT_clip_control");Mt?Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.ZERO_TO_ONE_EXT):Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.NEGATIVE_ONE_TO_ONE_EXT),at=Mt;let ue=yt;yt=null,this.setClear(ue)}},getReversed:function(){return at},setTest:function(Mt){Mt?Nt(s.DEPTH_TEST):re(s.DEPTH_TEST)},setMask:function(Mt){et!==Mt&&!U&&(s.depthMask(Mt),et=Mt)},setFunc:function(Mt){if(at&&(Mt=pp[Mt]),wt!==Mt){switch(Mt){case ic:s.depthFunc(s.NEVER);break;case nc:s.depthFunc(s.ALWAYS);break;case sc:s.depthFunc(s.LESS);break;case Js:s.depthFunc(s.LEQUAL);break;case rc:s.depthFunc(s.EQUAL);break;case oc:s.depthFunc(s.GEQUAL);break;case ac:s.depthFunc(s.GREATER);break;case lc:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}wt=Mt}},setLocked:function(Mt){U=Mt},setClear:function(Mt){yt!==Mt&&(yt=Mt,at&&(Mt=1-Mt),s.clearDepth(Mt))},reset:function(){U=!1,et=null,wt=null,yt=null,at=!1}}}function n(){let U=!1,at=null,et=null,wt=null,yt=null,Mt=null,Wt=null,ue=null,vt=null;return{setTest:function(Xt){U||(Xt?Nt(s.STENCIL_TEST):re(s.STENCIL_TEST))},setMask:function(Xt){at!==Xt&&!U&&(s.stencilMask(Xt),at=Xt)},setFunc:function(Xt,le,It){(et!==Xt||wt!==le||yt!==It)&&(s.stencilFunc(Xt,le,It),et=Xt,wt=le,yt=It)},setOp:function(Xt,le,It){(Mt!==Xt||Wt!==le||ue!==It)&&(s.stencilOp(Xt,le,It),Mt=Xt,Wt=le,ue=It)},setLocked:function(Xt){U=Xt},setClear:function(Xt){vt!==Xt&&(s.clearStencil(Xt),vt=Xt)},reset:function(){U=!1,at=null,et=null,wt=null,yt=null,Mt=null,Wt=null,ue=null,vt=null}}}let r=new e,o=new i,a=new n,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,v=null,b=null,_=null,M=null,A=null,y=null,S=new be(0,0,0),I=0,E=!1,R=null,N=null,k=null,L=null,O=null,X=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,tt=0,W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(W)[1]),z=tt>=1):W.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),z=tt>=2);let $=null,ct={},Ft=s.getParameter(s.SCISSOR_BOX),Zt=s.getParameter(s.VIEWPORT),Q=new ce().fromArray(Ft),Dt=new ce().fromArray(Zt);function zt(U,at,et,wt){let yt=new Uint8Array(4),Mt=s.createTexture();s.bindTexture(U,Mt),s.texParameteri(U,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(U,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Wt=0;Wt<et;Wt++)U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY?s.texImage3D(at,0,s.RGBA,1,1,wt,0,s.RGBA,s.UNSIGNED_BYTE,yt):s.texImage2D(at+Wt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,yt);return Mt}let Jt={};Jt[s.TEXTURE_2D]=zt(s.TEXTURE_2D,s.TEXTURE_2D,1),Jt[s.TEXTURE_CUBE_MAP]=zt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Jt[s.TEXTURE_2D_ARRAY]=zt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Jt[s.TEXTURE_3D]=zt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Nt(s.DEPTH_TEST),o.setFunc(Js),en(!1),ti(gu),Nt(s.CULL_FACE),Ei(Ur);function Nt(U){h[U]!==!0&&(s.enable(U),h[U]=!0)}function re(U){h[U]!==!1&&(s.disable(U),h[U]=!1)}function li(U,at){return f[U]!==at?(s.bindFramebuffer(U,at),f[U]=at,U===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=at),U===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=at),!0):!1}function te(U,at){let et=p,wt=!1;if(U){et=d.get(at),et===void 0&&(et=[],d.set(at,et));let yt=U.textures;if(et.length!==yt.length||et[0]!==s.COLOR_ATTACHMENT0){for(let Mt=0,Wt=yt.length;Mt<Wt;Mt++)et[Mt]=s.COLOR_ATTACHMENT0+Mt;et.length=yt.length,wt=!0}}else et[0]!==s.BACK&&(et[0]=s.BACK,wt=!0);wt&&s.drawBuffers(et)}function Le(U){return x!==U?(s.useProgram(U),x=U,!0):!1}let Fe={[Fr]:s.FUNC_ADD,[Fd]:s.FUNC_SUBTRACT,[Od]:s.FUNC_REVERSE_SUBTRACT};Fe[Bd]=s.MIN,Fe[kd]=s.MAX;let me={[zd]:s.ZERO,[Vd]:s.ONE,[Gd]:s.SRC_COLOR,[yu]:s.SRC_ALPHA,[Zd]:s.SRC_ALPHA_SATURATE,[Xd]:s.DST_COLOR,[Wd]:s.DST_ALPHA,[Hd]:s.ONE_MINUS_SRC_COLOR,[_u]:s.ONE_MINUS_SRC_ALPHA,[Yd]:s.ONE_MINUS_DST_COLOR,[qd]:s.ONE_MINUS_DST_ALPHA,[jd]:s.CONSTANT_COLOR,[Jd]:s.ONE_MINUS_CONSTANT_COLOR,[Kd]:s.CONSTANT_ALPHA,[$d]:s.ONE_MINUS_CONSTANT_ALPHA};function Ei(U,at,et,wt,yt,Mt,Wt,ue,vt,Xt){if(U===Ur){m===!0&&(re(s.BLEND),m=!1);return}if(m===!1&&(Nt(s.BLEND),m=!0),U!==Ud){if(U!==g||Xt!==E){if((v!==Fr||M!==Fr)&&(s.blendEquation(s.FUNC_ADD),v=Fr,M=Fr),Xt)switch(U){case Ao:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ia:s.blendFunc(s.ONE,s.ONE);break;case xu:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case vu:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:ee("WebGLState: Invalid blending: ",U);break}else switch(U){case Ao:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ia:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case xu:ee("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case vu:ee("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ee("WebGLState: Invalid blending: ",U);break}b=null,_=null,A=null,y=null,S.set(0,0,0),I=0,g=U,E=Xt}return}yt=yt||at,Mt=Mt||et,Wt=Wt||wt,(at!==v||yt!==M)&&(s.blendEquationSeparate(Fe[at],Fe[yt]),v=at,M=yt),(et!==b||wt!==_||Mt!==A||Wt!==y)&&(s.blendFuncSeparate(me[et],me[wt],me[Mt],me[Wt]),b=et,_=wt,A=Mt,y=Wt),(ue.equals(S)===!1||vt!==I)&&(s.blendColor(ue.r,ue.g,ue.b,vt),S.copy(ue),I=vt),g=U,E=!1}function ui(U,at){U.side===Ee?re(s.CULL_FACE):Nt(s.CULL_FACE);let et=U.side===Pi;at&&(et=!et),en(et),U.blending===Ao&&U.transparent===!1?Ei(Ur):Ei(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let wt=U.stencilWrite;a.setTest(wt),wt&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),yi(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Nt(s.SAMPLE_ALPHA_TO_COVERAGE):re(s.SAMPLE_ALPHA_TO_COVERAGE)}function en(U){R!==U&&(U?s.frontFace(s.CW):s.frontFace(s.CCW),R=U)}function ti(U){U!==Ld?(Nt(s.CULL_FACE),U!==N&&(U===gu?s.cullFace(s.BACK):U===Dd?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):re(s.CULL_FACE),N=U}function os(U){U!==k&&(z&&s.lineWidth(U),k=U)}function yi(U,at,et){U?(Nt(s.POLYGON_OFFSET_FILL),(L!==at||O!==et)&&(L=at,O=et,o.getReversed()&&(at=-at,et=-et),s.polygonOffset(at,et))):re(s.POLYGON_OFFSET_FILL)}function Mn(U){U?Nt(s.SCISSOR_TEST):re(s.SCISSOR_TEST)}function Sn(U){U===void 0&&(U=s.TEXTURE0+X-1),$!==U&&(s.activeTexture(U),$=U)}function wn(U,at,et){et===void 0&&($===null?et=s.TEXTURE0+X-1:et=$);let wt=ct[et];wt===void 0&&(wt={type:void 0,texture:void 0},ct[et]=wt),(wt.type!==U||wt.texture!==at)&&($!==et&&(s.activeTexture(et),$=et),s.bindTexture(U,at||Jt[U]),wt.type=U,wt.texture=at)}function V(){let U=ct[$];U!==void 0&&U.type!==void 0&&(s.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Tn(){try{s.compressedTexImage2D(...arguments)}catch(U){ee("WebGLState:",U)}}function je(){try{s.compressedTexImage3D(...arguments)}catch(U){ee("WebGLState:",U)}}function Je(){try{s.texSubImage2D(...arguments)}catch(U){ee("WebGLState:",U)}}function Rt(){try{s.texSubImage3D(...arguments)}catch(U){ee("WebGLState:",U)}}function fi(){try{s.compressedTexSubImage2D(...arguments)}catch(U){ee("WebGLState:",U)}}function Kt(){try{s.compressedTexSubImage3D(...arguments)}catch(U){ee("WebGLState:",U)}}function ne(){try{s.texStorage2D(...arguments)}catch(U){ee("WebGLState:",U)}}function P(){try{s.texStorage3D(...arguments)}catch(U){ee("WebGLState:",U)}}function T(){try{s.texImage2D(...arguments)}catch(U){ee("WebGLState:",U)}}function q(){try{s.texImage3D(...arguments)}catch(U){ee("WebGLState:",U)}}function xt(U){return u[U]!==void 0?u[U]:s.getParameter(U)}function lt(U,at){u[U]!==at&&(s.pixelStorei(U,at),u[U]=at)}function bt(U){Q.equals(U)===!1&&(s.scissor(U.x,U.y,U.z,U.w),Q.copy(U))}function Et(U){Dt.equals(U)===!1&&(s.viewport(U.x,U.y,U.z,U.w),Dt.copy(U))}function it(U,at){let et=c.get(at);et===void 0&&(et=new WeakMap,c.set(at,et));let wt=et.get(U);wt===void 0&&(wt=s.getUniformBlockIndex(at,U.name),s.uniformBlockBinding(at,wt,wt),et.set(U,wt))}function rt(U,at,et){let yt=c.get(at).get(U);l[yt]!==et&&(s.bindBufferBase(s.UNIFORM_BUFFER,yt,et),l[yt]=et)}function St(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},$=null,ct={},f={},l={},d=new WeakMap,p=[],x=null,m=!1,g=null,v=null,b=null,_=null,M=null,A=null,y=null,S=new be(0,0,0),I=0,E=!1,R=null,N=null,k=null,L=null,O=null,Q.set(0,0,s.canvas.width,s.canvas.height),Dt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Nt,disable:re,bindFramebuffer:li,drawBuffers:te,useProgram:Le,setBlending:Ei,setMaterial:ui,setFlipSided:en,setCullFace:ti,setLineWidth:os,setPolygonOffset:yi,setScissorTest:Mn,activeTexture:Sn,bindTexture:wn,unbindTexture:V,compressedTexImage2D:Tn,compressedTexImage3D:je,texImage2D:T,texImage3D:q,pixelStorei:lt,getParameter:xt,updateUBOMapping:it,uniformBlockBinding:rt,texStorage2D:ne,texStorage3D:P,texSubImage2D:Je,texSubImage3D:Rt,compressedTexSubImage2D:fi,compressedTexSubImage3D:Kt,scissor:bt,viewport:Et,reset:St}}function fy(s,t,e,i,n,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ie,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(P=>p.delete(P)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,T){return m?new OffscreenCanvas(P,T):vo("canvas")}function v(P,T,q){let xt=1,lt=ne(P);if((lt.width>q||lt.height>q)&&(xt=q/Math.max(lt.width,lt.height)),xt<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let bt=Math.floor(xt*lt.width),Et=Math.floor(xt*lt.height);f===void 0&&(f=g(bt,Et));let it=T?g(bt,Et):f;return it.width=bt,it.height=Et,it.getContext("2d").drawImage(P,0,0,bt,Et),Qt("WebGLRenderer: Texture has been resized from ("+lt.width+"x"+lt.height+") to ("+bt+"x"+Et+")."),it}else return"data"in P&&Qt("WebGLRenderer: Image in DataTexture is too big ("+lt.width+"x"+lt.height+")."),P;return P}function b(P){return P.generateMipmaps}function _(P){s.generateMipmap(P)}function M(P){return P.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?s.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function A(P,T,q,xt,lt,bt=!1){if(P!==null){if(s[P]!==void 0)return s[P];Qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Et;xt&&(Et=t.get("EXT_texture_norm16"),Et||Qt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=T;if(T===s.RED&&(q===s.FLOAT&&(it=s.R32F),q===s.HALF_FLOAT&&(it=s.R16F),q===s.UNSIGNED_BYTE&&(it=s.R8),q===s.UNSIGNED_SHORT&&Et&&(it=Et.R16_EXT),q===s.SHORT&&Et&&(it=Et.R16_SNORM_EXT)),T===s.RED_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.R8UI),q===s.UNSIGNED_SHORT&&(it=s.R16UI),q===s.UNSIGNED_INT&&(it=s.R32UI),q===s.BYTE&&(it=s.R8I),q===s.SHORT&&(it=s.R16I),q===s.INT&&(it=s.R32I)),T===s.RG&&(q===s.FLOAT&&(it=s.RG32F),q===s.HALF_FLOAT&&(it=s.RG16F),q===s.UNSIGNED_BYTE&&(it=s.RG8),q===s.UNSIGNED_SHORT&&Et&&(it=Et.RG16_EXT),q===s.SHORT&&Et&&(it=Et.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.RG8UI),q===s.UNSIGNED_SHORT&&(it=s.RG16UI),q===s.UNSIGNED_INT&&(it=s.RG32UI),q===s.BYTE&&(it=s.RG8I),q===s.SHORT&&(it=s.RG16I),q===s.INT&&(it=s.RG32I)),T===s.RGB_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.RGB8UI),q===s.UNSIGNED_SHORT&&(it=s.RGB16UI),q===s.UNSIGNED_INT&&(it=s.RGB32UI),q===s.BYTE&&(it=s.RGB8I),q===s.SHORT&&(it=s.RGB16I),q===s.INT&&(it=s.RGB32I)),T===s.RGBA_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.RGBA8UI),q===s.UNSIGNED_SHORT&&(it=s.RGBA16UI),q===s.UNSIGNED_INT&&(it=s.RGBA32UI),q===s.BYTE&&(it=s.RGBA8I),q===s.SHORT&&(it=s.RGBA16I),q===s.INT&&(it=s.RGBA32I)),T===s.RGB&&(q===s.UNSIGNED_SHORT&&Et&&(it=Et.RGB16_EXT),q===s.SHORT&&Et&&(it=Et.RGB16_SNORM_EXT),q===s.UNSIGNED_INT_5_9_9_9_REV&&(it=s.RGB9_E5),q===s.UNSIGNED_INT_10F_11F_11F_REV&&(it=s.R11F_G11F_B10F)),T===s.RGBA){let rt=bt?pa:ve.getTransfer(lt);q===s.FLOAT&&(it=s.RGBA32F),q===s.HALF_FLOAT&&(it=s.RGBA16F),q===s.UNSIGNED_BYTE&&(it=rt===Ie?s.SRGB8_ALPHA8:s.RGBA8),q===s.UNSIGNED_SHORT&&Et&&(it=Et.RGBA16_EXT),q===s.SHORT&&Et&&(it=Et.RGBA16_SNORM_EXT),q===s.UNSIGNED_SHORT_4_4_4_4&&(it=s.RGBA4),q===s.UNSIGNED_SHORT_5_5_5_1&&(it=s.RGB5_A1)}return(it===s.R16F||it===s.R32F||it===s.RG16F||it===s.RG32F||it===s.RGBA16F||it===s.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function y(P,T){let q;return P?T===null||T===di||T===Br?q=s.DEPTH24_STENCIL8:T===Dn?q=s.DEPTH32F_STENCIL8:T===Co&&(q=s.DEPTH24_STENCIL8,Qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===di||T===Br?q=s.DEPTH_COMPONENT24:T===Dn?q=s.DEPTH_COMPONENT32F:T===Co&&(q=s.DEPTH_COMPONENT16),q}function S(P,T){return b(P)===!0||P.isFramebufferTexture&&P.minFilter!==ii&&P.minFilter!==Ye?Math.log2(Math.max(T.width,T.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?T.mipmaps.length:1}function I(P){let T=new WeakRef(P);i.get(P).__ref=T,p.add(T),x.register(P,T,T)}function E(P){let T=i.get(P).__ref;T!==void 0&&(p.delete(T),x.unregister(T))}function R(P){k(P.target)}function N(P){L(P.target)}function k(P){P.removeEventListener("dispose",R),E(P),X(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function L(P){P.removeEventListener("dispose",N),E(P),tt(P)}function O(){for(let P of p){let T=P.deref();T!==void 0&&(T.isRenderTarget===!0?L(T):k(T))}p.clear(),u.clear()}function X(P){let T=i.get(P);if(T.__webglInit===void 0)return;let q=P.source,xt=d.get(q);if(xt){let lt=xt[T.__cacheKey];lt.usedTimes--,lt.usedTimes===0&&z(P),Object.keys(xt).length===0&&d.delete(q)}i.remove(P)}function z(P){let T=i.get(P);s.deleteTexture(T.__webglTexture);let q=P.source,xt=d.get(q);delete xt[T.__cacheKey],o.memory.textures--}function tt(P){let T=i.get(P);T.__depthDisposeCallback&&T.__depthDisposeCallback();let q=P.depthTexture;if(q&&q.renderTarget===P&&k(q),P.isWebGLCubeRenderTarget)for(let lt=0;lt<6;lt++){if(Array.isArray(T.__webglFramebuffer[lt]))for(let bt=0;bt<T.__webglFramebuffer[lt].length;bt++)s.deleteFramebuffer(T.__webglFramebuffer[lt][bt]);else s.deleteFramebuffer(T.__webglFramebuffer[lt]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[lt])}else{if(Array.isArray(T.__webglFramebuffer))for(let lt=0;lt<T.__webglFramebuffer.length;lt++)s.deleteFramebuffer(T.__webglFramebuffer[lt]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let lt=0;lt<T.__webglColorRenderbuffer.length;lt++)T.__webglColorRenderbuffer[lt]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[lt]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let xt=P.textures;for(let lt=0,bt=xt.length;lt<bt;lt++){let Et=i.get(xt[lt]);Et.__webglTexture&&(s.deleteTexture(Et.__webglTexture),o.memory.textures--),i.remove(xt[lt])}i.remove(P)}let W=0;function $(){W=0}function ct(){return W}function Ft(P){W=P}function Zt(){let P=W;return P>=n.maxTextures&&Qt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+n.maxTextures),W+=1,P}function Q(P){let T=[];return T.push(P.wrapS),T.push(P.wrapT),T.push(P.wrapR||0),T.push(P.magFilter),T.push(P.minFilter),T.push(P.anisotropy),T.push(P.internalFormat),T.push(P.format),T.push(P.type),T.push(P.generateMipmaps),T.push(P.mipmapsAutoUpdate),T.push(P.premultiplyAlpha),T.push(P.flipY),T.push(P.unpackAlignment),T.push(P.colorSpace),T.join()}function Dt(P,T){let q=i.get(P);if(P.isVideoTexture&&fi(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&q.__version!==P.version){let xt=P.image;if(xt===null)Qt("WebGLRenderer: Texture marked for update but no image data found.");else if(xt.complete===!1)Qt("WebGLRenderer: Texture marked for update but image is incomplete");else{ui(q,P,T);return}}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,q.__webglTexture,s.TEXTURE0+T)}function zt(P,T){let q=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){ui(q,P,T);return}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,q.__webglTexture,s.TEXTURE0+T)}function Jt(P,T){let q=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){ui(q,P,T);return}e.bindTexture(s.TEXTURE_3D,q.__webglTexture,s.TEXTURE0+T)}function Nt(P,T){let q=i.get(P);if(P.version>0&&q.__version!==P.version){en(q,P,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,q.__webglTexture,s.TEXTURE0+T)}let re={[xo]:s.REPEAT,[Cn]:s.CLAMP_TO_EDGE,[cc]:s.MIRRORED_REPEAT},li={[ii]:s.NEAREST,[ep]:s.NEAREST_MIPMAP_NEAREST,[La]:s.NEAREST_MIPMAP_LINEAR,[Ye]:s.LINEAR,[Dc]:s.LINEAR_MIPMAP_NEAREST,[ji]:s.LINEAR_MIPMAP_LINEAR},te={[rp]:s.NEVER,[Bu]:s.ALWAYS,[op]:s.LESS,[Ds]:s.LEQUAL,[ap]:s.EQUAL,[Ou]:s.GEQUAL,[lp]:s.GREATER,[cp]:s.NOTEQUAL};function Le(P,T){if(T.type===Dn&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===Ye||T.magFilter===Dc||T.magFilter===La||T.magFilter===ji||T.minFilter===Ye||T.minFilter===Dc||T.minFilter===La||T.minFilter===ji)&&Qt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(P,s.TEXTURE_WRAP_S,re[T.wrapS]),s.texParameteri(P,s.TEXTURE_WRAP_T,re[T.wrapT]),(P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY)&&s.texParameteri(P,s.TEXTURE_WRAP_R,re[T.wrapR]),s.texParameteri(P,s.TEXTURE_MAG_FILTER,li[T.magFilter]),s.texParameteri(P,s.TEXTURE_MIN_FILTER,li[T.minFilter]),T.compareFunction&&(s.texParameteri(P,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(P,s.TEXTURE_COMPARE_FUNC,te[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===ii||T.minFilter!==La&&T.minFilter!==ji||T.type===Dn&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let q=t.get("EXT_texture_filter_anisotropic");s.texParameterf(P,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function Fe(P,T){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,T.addEventListener("dispose",R),I(T));let xt=T.source,lt=d.get(xt);lt===void 0&&(lt={},d.set(xt,lt));let bt=Q(T);if(bt!==P.__cacheKey){lt[bt]===void 0&&(lt[bt]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,q=!0),lt[bt].usedTimes++;let Et=lt[P.__cacheKey];Et!==void 0&&(lt[P.__cacheKey].usedTimes--,Et.usedTimes===0&&z(T)),P.__cacheKey=bt,P.__webglTexture=lt[bt].texture}return q}function me(P,T,q){return Math.floor(Math.floor(P/q)/T)}function Ei(P,T,q,xt){let bt=P.updateRanges;if(bt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,q,xt,T.data);else{bt.sort((U,at)=>U.start-at.start);let Et=0;for(let U=1;U<bt.length;U++){let at=bt[Et],et=bt[U],wt=at.start+at.count,yt=me(et.start,T.width,4),Mt=me(at.start,T.width,4);et.start<=wt+1&&yt===Mt&&me(et.start+et.count-1,T.width,4)===yt?at.count=Math.max(at.count,et.start+et.count-at.start):(++Et,bt[Et]=et)}bt.length=Et+1;let it=e.getParameter(s.UNPACK_ROW_LENGTH),rt=e.getParameter(s.UNPACK_SKIP_PIXELS),St=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let U=0,at=bt.length;U<at;U++){let et=bt[U],wt=Math.floor(et.start/4),yt=Math.ceil(et.count/4),Mt=wt%T.width,Wt=Math.floor(wt/T.width),ue=yt,vt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(s.UNPACK_SKIP_ROWS,Wt),e.texSubImage2D(s.TEXTURE_2D,0,Mt,Wt,ue,vt,q,xt,T.data)}P.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,it),e.pixelStorei(s.UNPACK_SKIP_PIXELS,rt),e.pixelStorei(s.UNPACK_SKIP_ROWS,St)}}function ui(P,T,q){let xt=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(xt=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(xt=s.TEXTURE_3D);let lt=Fe(P,T),bt=T.source;e.bindTexture(xt,P.__webglTexture,s.TEXTURE0+q);let Et=i.get(bt);if(bt.version!==Et.__version||lt===!0){if(e.activeTexture(s.TEXTURE0+q),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let vt=ve.getPrimaries(ve.workingColorSpace),Xt=T.colorSpace===Jn?null:ve.getPrimaries(T.colorSpace),le=T.colorSpace===Jn||vt===Xt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,le)}e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let rt=v(T.image,!1,n.maxTextureSize);rt=Kt(T,rt);let St=r.convert(T.format,T.colorSpace),U=r.convert(T.type),at=A(T.internalFormat,St,U,T.normalized,T.colorSpace,T.isVideoTexture);Le(xt,T);let et,wt=T.mipmaps,yt=T.isVideoTexture!==!0,Mt=Et.__version===void 0||lt===!0,Wt=bt.dataReady,ue=S(T,rt);if(T.isDepthTexture)at=y(T.format===Ls,T.type),Mt&&(yt?e.texStorage2D(s.TEXTURE_2D,1,at,rt.width,rt.height):e.texImage2D(s.TEXTURE_2D,0,at,rt.width,rt.height,0,St,U,null));else if(T.isDataTexture)if(wt.length>0){yt&&Mt&&e.texStorage2D(s.TEXTURE_2D,ue,at,wt[0].width,wt[0].height);for(let vt=0,Xt=wt.length;vt<Xt;vt++)et=wt[vt],yt?Wt&&e.texSubImage2D(s.TEXTURE_2D,vt,0,0,et.width,et.height,St,U,et.data):e.texImage2D(s.TEXTURE_2D,vt,at,et.width,et.height,0,St,U,et.data);T.generateMipmaps=!1}else yt?(Mt&&e.texStorage2D(s.TEXTURE_2D,ue,at,rt.width,rt.height),Wt&&Ei(T,rt,St,U)):e.texImage2D(s.TEXTURE_2D,0,at,rt.width,rt.height,0,St,U,rt.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){yt&&Mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ue,at,wt[0].width,wt[0].height,rt.depth);for(let vt=0,Xt=wt.length;vt<Xt;vt++)if(et=wt[vt],T.format!==pn)if(St!==null)if(yt){if(Wt)if(T.layerUpdates.size>0){let le=Xu(et.width,et.height,T.format,T.type);for(let It of T.layerUpdates){let De=et.data.subarray(It*le/et.data.BYTES_PER_ELEMENT,(It+1)*le/et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,vt,0,0,It,et.width,et.height,1,St,De)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,vt,0,0,0,et.width,et.height,rt.depth,St,et.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,vt,at,et.width,et.height,rt.depth,0,et.data,0,0);else Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else yt?Wt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,vt,0,0,0,et.width,et.height,rt.depth,St,U,et.data):e.texImage3D(s.TEXTURE_2D_ARRAY,vt,at,et.width,et.height,rt.depth,0,St,U,et.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{yt&&Mt&&e.texStorage2D(s.TEXTURE_2D,ue,at,wt[0].width,wt[0].height);for(let vt=0,Xt=wt.length;vt<Xt;vt++)et=wt[vt],T.format!==pn?St!==null?yt?Wt&&e.compressedTexSubImage2D(s.TEXTURE_2D,vt,0,0,et.width,et.height,St,et.data):e.compressedTexImage2D(s.TEXTURE_2D,vt,at,et.width,et.height,0,et.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):yt?Wt&&e.texSubImage2D(s.TEXTURE_2D,vt,0,0,et.width,et.height,St,U,et.data):e.texImage2D(s.TEXTURE_2D,vt,at,et.width,et.height,0,St,U,et.data)}else if(T.isDataArrayTexture)if(yt){if(Mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ue,at,rt.width,rt.height,rt.depth),Wt)if(T.layerUpdates.size>0){let vt=Xu(rt.width,rt.height,T.format,T.type);for(let Xt of T.layerUpdates){let le=rt.data.subarray(Xt*vt/rt.data.BYTES_PER_ELEMENT,(Xt+1)*vt/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Xt,rt.width,rt.height,1,St,U,le)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,St,U,rt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,at,rt.width,rt.height,rt.depth,0,St,U,rt.data);else if(T.isData3DTexture)yt?(Mt&&e.texStorage3D(s.TEXTURE_3D,ue,at,rt.width,rt.height,rt.depth),Wt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,St,U,rt.data)):e.texImage3D(s.TEXTURE_3D,0,at,rt.width,rt.height,rt.depth,0,St,U,rt.data);else if(T.isFramebufferTexture){if(Mt)if(yt)e.texStorage2D(s.TEXTURE_2D,ue,at,rt.width,rt.height);else{let vt=rt.width,Xt=rt.height;for(let le=0;le<ue;le++)e.texImage2D(s.TEXTURE_2D,le,at,vt,Xt,0,St,U,null),vt>>=1,Xt>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in s){let vt=s.canvas;if(vt.hasAttribute("layoutsubtree")||vt.setAttribute("layoutsubtree","true"),rt.parentNode!==vt){vt.appendChild(rt),u.add(T),vt.onpaint=Xt=>{let le=Xt.changedElements;for(let It of u)le.includes(It.image)&&(It.needsUpdate=!0)},vt.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,rt);else{let le=s.RGBA,It=s.RGBA,De=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,le,It,De,rt)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(wt.length>0){if(yt&&Mt){let vt=ne(wt[0]);e.texStorage2D(s.TEXTURE_2D,ue,at,vt.width,vt.height)}for(let vt=0,Xt=wt.length;vt<Xt;vt++)et=wt[vt],yt?Wt&&e.texSubImage2D(s.TEXTURE_2D,vt,0,0,St,U,et):e.texImage2D(s.TEXTURE_2D,vt,at,St,U,et);T.generateMipmaps=!1}else if(yt){if(Mt){let vt=ne(rt);e.texStorage2D(s.TEXTURE_2D,ue,at,vt.width,vt.height)}Wt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,St,U,rt)}else e.texImage2D(s.TEXTURE_2D,0,at,St,U,rt);b(T)&&T.mipmapsAutoUpdate===!0&&_(xt),Et.__version=bt.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function en(P,T,q){if(T.image.length!==6)return;let xt=Fe(P,T),lt=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture,s.TEXTURE0+q);let bt=i.get(lt);if(lt.version!==bt.__version||xt===!0){e.activeTexture(s.TEXTURE0+q);let Et=ve.getPrimaries(ve.workingColorSpace),it=T.colorSpace===Jn?null:ve.getPrimaries(T.colorSpace),rt=T.colorSpace===Jn||Et===it?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let St=T.isCompressedTexture||T.image[0].isCompressedTexture,U=T.image[0]&&T.image[0].isDataTexture,at=[];for(let It=0;It<6;It++)!St&&!U?at[It]=v(T.image[It],!0,n.maxCubemapSize):at[It]=U?T.image[It].image:T.image[It],at[It]=Kt(T,at[It]);let et=at[0],wt=r.convert(T.format,T.colorSpace),yt=r.convert(T.type),Mt=A(T.internalFormat,wt,yt,T.normalized,T.colorSpace),Wt=T.isVideoTexture!==!0,ue=bt.__version===void 0||xt===!0,vt=lt.dataReady,Xt=S(T,et);Le(s.TEXTURE_CUBE_MAP,T);let le;if(T.isDepthTexture){if(Mt=y(T.format===Ls,T.type),ue)if(Wt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,Mt,et.width,et.height);else for(let It=0;It<6;It++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,Mt,et.width,et.height,0,wt,yt,null)}else if(St){Wt&&ue&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Xt,Mt,et.width,et.height);for(let It=0;It<6;It++){le=at[It].mipmaps;for(let De=0;De<le.length;De++){let _i=le[De];T.format!==pn?wt!==null?Wt?vt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De,0,0,_i.width,_i.height,wt,_i.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De,Mt,_i.width,_i.height,0,_i.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?vt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De,0,0,_i.width,_i.height,wt,yt,_i.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De,Mt,_i.width,_i.height,0,wt,yt,_i.data)}}}else{if(le=T.mipmaps,Wt&&ue){le.length>0&&Xt++;let It=ne(at[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Xt,Mt,It.width,It.height)}for(let It=0;It<6;It++)if(U){Wt?vt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,0,0,at[It].width,at[It].height,wt,yt,at[It].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,Mt,at[It].width,at[It].height,0,wt,yt,at[It].data);for(let De=0;De<le.length;De++){let Hs=le[De].image[It].image;Wt?vt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De+1,0,0,Hs.width,Hs.height,wt,yt,Hs.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De+1,Mt,Hs.width,Hs.height,0,wt,yt,Hs.data)}}else{Wt?vt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,0,0,wt,yt,at[It]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,Mt,wt,yt,at[It]);for(let De=0;De<le.length;De++){let _i=le[De];Wt?vt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De+1,0,0,wt,yt,_i.image[It]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+It,De+1,Mt,wt,yt,_i.image[It])}}}b(T)&&T.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),bt.__version=lt.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function ti(P,T,q,xt,lt,bt){let Et=r.convert(q.format,q.colorSpace),it=r.convert(q.type),rt=A(q.internalFormat,Et,it,q.normalized,q.colorSpace),St=i.get(T),U=i.get(q);if(U.__renderTarget=T,!St.__hasExternalTextures){let at=Math.max(1,T.width>>bt),et=Math.max(1,T.height>>bt);lt===s.TEXTURE_3D||lt===s.TEXTURE_2D_ARRAY?e.texImage3D(lt,bt,rt,at,et,T.depth,0,Et,it,null):e.texImage2D(lt,bt,rt,at,et,0,Et,it,null)}e.bindFramebuffer(s.FRAMEBUFFER,P),Rt(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,xt,lt,U.__webglTexture,0,Je(T)):(lt===s.TEXTURE_2D||lt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&lt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,xt,lt,U.__webglTexture,bt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function os(P,T,q){if(s.bindRenderbuffer(s.RENDERBUFFER,P),T.depthBuffer){let xt=T.depthTexture,lt=xt&&xt.isDepthTexture?xt.type:null,bt=y(T.stencilBuffer,lt),Et=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Rt(T)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Je(T),bt,T.width,T.height):q?s.renderbufferStorageMultisample(s.RENDERBUFFER,Je(T),bt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,bt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Et,s.RENDERBUFFER,P)}else{let xt=T.textures;for(let lt=0;lt<xt.length;lt++){let bt=xt[lt],Et=r.convert(bt.format,bt.colorSpace),it=r.convert(bt.type),rt=A(bt.internalFormat,Et,it,bt.normalized,bt.colorSpace);Rt(T)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Je(T),rt,T.width,T.height):q?s.renderbufferStorageMultisample(s.RENDERBUFFER,Je(T),rt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,rt,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function yi(P,T,q){let xt=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,P),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let lt=i.get(T.depthTexture);lt.__renderTarget=T;let bt=xt?T.depthTexture.image[0]:T.depthTexture.image;(!lt.__webglTexture||bt.width!==T.width||bt.height!==T.height)&&(bt.width=T.width,bt.height=T.height,T.depthTexture.needsUpdate=!0),xt?Nt(T.depthTexture,0):Dt(T.depthTexture,0);let Et=lt.__webglTexture,it=Je(T),rt=xt?s.TEXTURE_CUBE_MAP_POSITIVE_X+q:s.TEXTURE_2D,St=T.depthTexture.format===Ls?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===Rs)Rt(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,St,rt,Et,0,it):s.framebufferTexture2D(s.FRAMEBUFFER,St,rt,Et,0);else if(T.depthTexture.format===Ls)Rt(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,St,rt,Et,0,it):s.framebufferTexture2D(s.FRAMEBUFFER,St,rt,Et,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Mn(P){let T=i.get(P),q=P.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==P.depthTexture){let xt=P.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),xt){let lt=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,xt.removeEventListener("dispose",lt)};xt.addEventListener("dispose",lt),T.__depthDisposeCallback=lt}T.__boundDepthTexture=xt}if(P.depthTexture&&!T.__autoAllocateDepthBuffer)if(q)for(let xt=0;xt<6;xt++)yi(T.__webglFramebuffer[xt],P,xt);else P.texture.mipmaps.length>0?yi(T.__webglFramebuffer[0],P,0):yi(T.__webglFramebuffer,P,0);else if(q){T.__webglDepthbuffer=[];for(let xt=0;xt<6;xt++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[xt]),T.__webglDepthbuffer[xt]===void 0)T.__webglDepthbuffer[xt]=s.createRenderbuffer(),os(T.__webglDepthbuffer[xt],P,!1);else{let lt=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,bt=T.__webglDepthbuffer[xt];s.bindRenderbuffer(s.RENDERBUFFER,bt),s.framebufferRenderbuffer(s.FRAMEBUFFER,lt,s.RENDERBUFFER,bt)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),os(T.__webglDepthbuffer,P,!1);else{let lt=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,bt=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,bt),s.framebufferRenderbuffer(s.FRAMEBUFFER,lt,s.RENDERBUFFER,bt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Sn(P,T,q){let xt=i.get(P);T!==void 0&&ti(xt.__webglFramebuffer,P,P.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),q!==void 0&&Mn(P)}function wn(P){let T=P.texture,q=i.get(P),xt=i.get(T);P.addEventListener("dispose",N),I(P);let lt=P.textures,bt=P.isWebGLCubeRenderTarget===!0,Et=lt.length>1;if(Et||(xt.__webglTexture===void 0&&(xt.__webglTexture=s.createTexture()),xt.__version=T.version,o.memory.textures++),bt){q.__webglFramebuffer=[];for(let it=0;it<6;it++)if(T.mipmaps.length>0){q.__webglFramebuffer[it]=[];for(let rt=0;rt<T.mipmaps.length;rt++)q.__webglFramebuffer[it][rt]=s.createFramebuffer()}else q.__webglFramebuffer[it]=s.createFramebuffer()}else{if(T.mipmaps.length>0){q.__webglFramebuffer=[];for(let it=0;it<T.mipmaps.length;it++)q.__webglFramebuffer[it]=s.createFramebuffer()}else q.__webglFramebuffer=s.createFramebuffer();if(Et)for(let it=0,rt=lt.length;it<rt;it++){let St=i.get(lt[it]);St.__webglTexture===void 0&&(St.__webglTexture=s.createTexture(),o.memory.textures++)}if(P.samples>0&&Rt(P)===!1){q.__webglMultisampledFramebuffer=s.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let it=0;it<lt.length;it++){let rt=lt[it];q.__webglColorRenderbuffer[it]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,q.__webglColorRenderbuffer[it]);let St=r.convert(rt.format,rt.colorSpace),U=r.convert(rt.type),at=A(rt.internalFormat,St,U,rt.normalized,rt.colorSpace,P.isXRRenderTarget===!0),et=Je(P);s.renderbufferStorageMultisample(s.RENDERBUFFER,et,at,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+it,s.RENDERBUFFER,q.__webglColorRenderbuffer[it])}s.bindRenderbuffer(s.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=s.createRenderbuffer(),os(q.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(bt){e.bindTexture(s.TEXTURE_CUBE_MAP,xt.__webglTexture),Le(s.TEXTURE_CUBE_MAP,T);for(let it=0;it<6;it++)if(T.mipmaps.length>0)for(let rt=0;rt<T.mipmaps.length;rt++)ti(q.__webglFramebuffer[it][rt],P,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+it,rt);else ti(q.__webglFramebuffer[it],P,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);b(T)?_(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(Et){for(let it=0,rt=lt.length;it<rt;it++){let St=lt[it],U=i.get(St),at=s.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(at=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(at,U.__webglTexture),Le(at,St),ti(q.__webglFramebuffer,P,St,s.COLOR_ATTACHMENT0+it,at,0),b(St)&&_(at)}e.unbindTexture()}else{let it=s.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(it=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(it,xt.__webglTexture),Le(it,T),T.mipmaps.length>0)for(let rt=0;rt<T.mipmaps.length;rt++)ti(q.__webglFramebuffer[rt],P,T,s.COLOR_ATTACHMENT0,it,rt);else ti(q.__webglFramebuffer,P,T,s.COLOR_ATTACHMENT0,it,0);b(T)?_(it):T.mipmaps.length>0&&s.texParameteri(it,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&Mn(P)}function V(P){let T=P.textures;for(let q=0,xt=T.length;q<xt;q++){let lt=T[q];if(b(lt)&&lt.mipmapsAutoUpdate===!0){let bt=M(P),Et=i.get(lt).__webglTexture;e.bindTexture(bt,Et),_(bt),e.unbindTexture()}}}let Tn=[];function je(P){if(P.samples>0){if(Rt(P)===!1){let T=P.textures,q=P.width,xt=P.height,lt=s.COLOR_BUFFER_BIT,bt=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Et=i.get(P),it=T.length>1;if(it)for(let St=0;St<T.length;St++)e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+St,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+St,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let St=0;St<T.length;St++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(lt|=s.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(lt|=s.STENCIL_BUFFER_BIT)),it){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Et.__webglColorRenderbuffer[St]);let U=i.get(T[St]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,U,0)}s.blitFramebuffer(0,0,q,xt,0,0,q,xt,lt,s.NEAREST),l===!0&&(Tn.length=0,Tn.push(s.COLOR_ATTACHMENT0+St),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Tn.push(bt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Tn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),it)for(let St=0;St<T.length;St++){e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+St,s.RENDERBUFFER,Et.__webglColorRenderbuffer[St]);let U=i.get(T[St]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+St,s.TEXTURE_2D,U,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let T=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function Je(P){return Math.min(n.maxSamples,P.samples)}function Rt(P){let T=i.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function fi(P){let T=o.render.frame;h.get(P)!==T&&(h.set(P,T),P.update())}function Kt(P,T){let q=P.colorSpace,xt=P.format,lt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||q!==da&&q!==Jn&&(ve.getTransfer(q)===Ie?(xt!==pn||lt!==Ji)&&Qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ee("WebGLTextures: Unsupported texture color space:",q)),T}function ne(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=Zt,this.resetTextureUnits=$,this.getTextureUnits=ct,this.setTextureUnits=Ft,this.setTexture2D=Dt,this.setTexture2DArray=zt,this.setTexture3D=Jt,this.setTextureCube=Nt,this.rebindTextures=Sn,this.setupRenderTarget=wn,this.updateRenderTargetMipmap=V,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=Mn,this.setupFrameBufferTexture=ti,this.useMultisampledRTT=Rt,this.dispose=O}function dy(s,t){function e(i,n=Jn){let r,o=ve.getTransfer(n);if(i===Ji)return s.UNSIGNED_BYTE;if(i===Uc)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Fc)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Lu)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Du)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Pu)return s.BYTE;if(i===Iu)return s.SHORT;if(i===Co)return s.UNSIGNED_SHORT;if(i===Nc)return s.INT;if(i===di)return s.UNSIGNED_INT;if(i===Dn)return s.FLOAT;if(i===jn)return s.HALF_FLOAT;if(i===Nu)return s.ALPHA;if(i===Uu)return s.RGB;if(i===pn)return s.RGBA;if(i===Rs)return s.DEPTH_COMPONENT;if(i===Ls)return s.DEPTH_STENCIL;if(i===us)return s.RED;if(i===Oc)return s.RED_INTEGER;if(i===nr)return s.RG;if(i===Bc)return s.RG_INTEGER;if(i===kc)return s.RGBA_INTEGER;if(i===Da||i===Na||i===Ua||i===Fa)if(o===Ie)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Da)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Da)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Na)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ua)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Fa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===zc||i===Vc||i===Gc||i===Hc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===zc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Vc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Gc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Hc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Wc||i===qc||i===Xc||i===Yc||i===Zc||i===Oa||i===jc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Wc||i===qc)return o===Ie?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Xc)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Yc)return r.COMPRESSED_R11_EAC;if(i===Zc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Oa)return r.COMPRESSED_RG11_EAC;if(i===jc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Jc||i===Kc||i===$c||i===Qc||i===th||i===eh||i===ih||i===nh||i===sh||i===rh||i===oh||i===ah||i===lh||i===ch)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Jc)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Kc)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===$c)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Qc)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===th)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===eh)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ih)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===nh)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===sh)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===rh)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===oh)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ah)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===lh)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ch)return o===Ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===hh||i===uh||i===fh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===hh)return o===Ie?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===uh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===fh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===dh||i===ph||i===Ba||i===mh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===dh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ph)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ba)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===mh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Br?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var py=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,my=`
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

}`,ef=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new wa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new ae({vertexShader:py,fragmentShader:my,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new pe(new Ln(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},nf=class extends ls{constructor(t,e){super();let i=this,n=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new ef,g={},v=e.getContextAttributes(),b=null,_=null,M=[],A=[],y=new ie,S=null,I=null,E=new si;E.viewport=new ce;let R=new si;R.viewport=new ce;let N=[E,R],k=new Pc,L=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let Dt=M[Q];return Dt===void 0&&(Dt=new Mo,M[Q]=Dt),Dt.getTargetRaySpace()},this.getControllerGrip=function(Q){let Dt=M[Q];return Dt===void 0&&(Dt=new Mo,M[Q]=Dt),Dt.getGripSpace()},this.getHand=function(Q){let Dt=M[Q];return Dt===void 0&&(Dt=new Mo,M[Q]=Dt),Dt.getHandSpace()};function X(Q){let Dt=A.indexOf(Q.inputSource);if(Dt===-1)return;let zt=M[Dt];zt!==void 0&&(zt.update(Q.inputSource,Q.frame,c||o),zt.dispatchEvent({type:Q.type,data:Q.inputSource}))}function z(){n.removeEventListener("select",X),n.removeEventListener("selectstart",X),n.removeEventListener("selectend",X),n.removeEventListener("squeeze",X),n.removeEventListener("squeezestart",X),n.removeEventListener("squeezeend",X),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",tt);for(let Q=0;Q<M.length;Q++){let Dt=A[Q];Dt!==null&&(A[Q]=null,M[Q].disconnect(Dt))}L=null,O=null,m.reset();for(let Q in g)delete g[Q];if(t.setRenderTarget(b),d=null,f=null,u=null,n=null,_=null,Zt.stop(),i.isPresenting=!1,t.setPixelRatio(S),t.setSize(y.width,y.height,!1),I!==null){let Q=I.camera;Q.fov=I.fov,Q.zoom=I.zoom,Q.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,i.isPresenting===!0&&Qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){a=Q,i.isPresenting===!0&&Qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(Q){if(n=Q,n!==null){if(b=t.getRenderTarget(),n.addEventListener("select",X),n.addEventListener("selectstart",X),n.addEventListener("selectend",X),n.addEventListener("squeeze",X),n.addEventListener("squeezestart",X),n.addEventListener("squeezeend",X),n.addEventListener("end",z),n.addEventListener("inputsourceschange",tt),v.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(y),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let zt=null,Jt=null,Nt=null;v.depth&&(Nt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,zt=v.stencil?Ls:Rs,Jt=v.stencil?Br:di);let re={colorFormat:e.RGBA8,depthFormat:Nt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(re),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new ke(f.textureWidth,f.textureHeight,{format:pn,type:Ji,depthTexture:new Ri(f.textureWidth,f.textureHeight,Jt,void 0,void 0,void 0,void 0,void 0,void 0,zt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let zt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(n,e,zt),n.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new ke(d.framebufferWidth,d.framebufferHeight,{format:pn,type:Ji,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await n.requestReferenceSpace(a),Zt.setContext(n),Zt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function tt(Q){for(let Dt=0;Dt<Q.removed.length;Dt++){let zt=Q.removed[Dt],Jt=A.indexOf(zt);Jt>=0&&(A[Jt]=null,M[Jt].disconnect(zt))}for(let Dt=0;Dt<Q.added.length;Dt++){let zt=Q.added[Dt],Jt=A.indexOf(zt);if(Jt===-1){for(let re=0;re<M.length;re++)if(re>=A.length){A.push(zt),Jt=re;break}else if(A[re]===null){A[re]=zt,Jt=re;break}if(Jt===-1)break}let Nt=M[Jt];Nt&&Nt.connect(zt)}}function W(Q,Dt){Dt===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(Dt.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(n===null)return;let Dt=Q.near,zt=Q.far;m.texture!==null&&(m.depthNear>0&&(Dt=m.depthNear),m.depthFar>0&&(zt=m.depthFar)),k.near=R.near=E.near=Dt,k.far=R.far=E.far=zt,(L!==k.near||O!==k.far)&&(n.updateRenderState({depthNear:k.near,depthFar:k.far}),L=k.near,O=k.far),k.layers.mask=Q.layers.mask|6,E.layers.mask=k.layers.mask&-5,R.layers.mask=k.layers.mask&-3;let Jt=Q.parent,Nt=k.cameras;W(k,Jt);for(let re=0;re<Nt.length;re++)W(Nt[re],Jt);k.projectionMatrix.copy(E.projectionMatrix),k.projectionMatrixInverse.copy(E.projectionMatrixInverse),I===null&&Q.isPerspectiveCamera&&(I={camera:Q,fov:Q.fov,zoom:Q.zoom}),$(Q,k,Jt)};function $(Q,Dt,zt){zt===null?Q.matrix.copy(Dt.matrixWorld):(Q.matrix.copy(zt.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(Dt.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(Dt.projectionMatrix),Q.projectionMatrixInverse.copy(Dt.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=uc*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(Q){l=Q,f!==null&&(f.fixedFoveation=Q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(k)},this.getCameraTexture=function(Q){return g[Q]};let ct=null;function Ft(Q,Dt){if(h=Dt.getViewerPose(c||o),p=Dt,h!==null){let zt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let Jt=!1;zt.length!==k.cameras.length&&(k.cameras.length=0,Jt=!0);for(let te=0;te<zt.length;te++){let Le=zt[te],Fe=null;if(d!==null)Fe=d.getViewport(Le);else{let Ei=u.getViewSubImage(f,Le);Fe=Ei.viewport,te===0&&(t.setRenderTargetTextures(_,Ei.colorTexture,Ei.depthStencilTexture),t.setRenderTarget(_))}let me=N[te];me===void 0&&(me=new si,me.layers.enable(te),me.viewport=new ce,N[te]=me),me.matrix.fromArray(Le.transform.matrix),me.matrix.decompose(me.position,me.quaternion,me.scale),me.projectionMatrix.fromArray(Le.projectionMatrix),me.projectionMatrixInverse.copy(me.projectionMatrix).invert(),me.viewport.set(Fe.x,Fe.y,Fe.width,Fe.height),te===0&&(k.matrix.copy(me.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),Jt===!0&&k.cameras.push(me)}let Nt=n.enabledFeatures;if(Nt&&Nt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let te=u.getDepthInformation(zt[0]);te&&te.isValid&&te.texture&&m.init(te,n.renderState)}if(Nt&&Nt.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let te=0;te<zt.length;te++){let Le=zt[te].camera;if(Le){let Fe=g[Le];Fe||(Fe=new wa,g[Le]=Fe);let me=u.getCameraImage(Le);Fe.sourceTexture=me}}}}for(let zt=0;zt<M.length;zt++){let Jt=A[zt],Nt=M[zt];Jt!==null&&Nt!==void 0&&Nt.update(Jt,Dt,c||o)}ct&&ct(Q,Dt),Dt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Dt}),p=null}let Zt=new Vp;Zt.setAnimationLoop(Ft),this.setAnimationLoop=function(Q){ct=Q},this.dispose=function(){}}},gy=new gt,Kp=new $t;Kp.set(-1,0,0,0,1,0,0,0,1);function xy(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,Hu(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,v,b,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,v,b):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Pi&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Pi&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let v=t.get(g),b=v.envMap,_=v.envMapRotation;b&&(m.envMap.value=b,m.envMapRotation.value.setFromMatrix4(gy.makeRotationFromEuler(_)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Kp),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,b){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=b*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Pi&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let v=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function vy(s,t,e,i){let n={},r={};function o(v,b){let _=b.program;i.uniformBlockBinding(v,_,n[v.id])}function a(v,b){let _=n[v.id];_===void 0&&(p(v),_=l(v),n[v.id]=_,v.addEventListener("dispose",m));let M=b.program;i.updateUBOMapping(v,M);let A=t.render.frame;r[v.id]!==A&&(c(v),r[v.id]=A)}function l(v){let b=s.createBuffer(),_=v.__size,M=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,_,M),s.bindBuffer(s.UNIFORM_BUFFER,null),b}function c(v){let b=n[v.id],_=v.uniforms,M=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let A=0,y=_.length;A<y;A++){let S=_[A];if(Array.isArray(S))for(let I=0,E=S.length;I<E;I++)h(S[I],A,I,M);else h(S,A,0,M)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(v,b,_,M){if(f(v,b,_,M)===!0){let A=v.__offset,y=v.value;if(Array.isArray(y)){let S=0;for(let I=0;I<y.length;I++){let E=y[I],R=x(E,!0);u(E,v.__data,S),S+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else u(y,v.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,A,v.__data)}}function u(v,b,_){typeof v=="number"||typeof v=="boolean"?b[_]=v:v.isMatrix3?(b[_]=v.elements[0],b[_+1]=v.elements[1],b[_+2]=v.elements[2],b[_+3]=0,b[_+4]=v.elements[3],b[_+5]=v.elements[4],b[_+6]=v.elements[5],b[_+7]=0,b[_+8]=v.elements[6],b[_+9]=v.elements[7],b[_+10]=v.elements[8],b[_+11]=0):ArrayBuffer.isView(v)?b.set(v.subarray(0,b.length-_),_):v.toArray(b,_)}function f(v,b,_,M){let A=v.value,y=b+"_"+_;if(Array.isArray(A)){M[y]===void 0&&(M[y]=[]);let S=M[y],I=!1;for(let E=0;E<A.length;E++)d(A[E],S,E)===!0&&(I=!0);return I}return d(A,M,y)}function d(v,b,_){if(b[_]===void 0)return typeof v=="number"||typeof v=="boolean"?b[_]=v:ArrayBuffer.isView(v)?b[_]=v.slice():b[_]=v.clone(),!0;{let M=b[_];if(typeof v=="number"||typeof v=="boolean"){if(M!==v)return b[_]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(M.equals(v)===!1)return M.copy(v),!0}}return!1}function p(v){let b=v.uniforms,_=0,M=16;for(let y=0,S=b.length;y<S;y++){let I=Array.isArray(b[y])?b[y]:[b[y]];for(let E=0,R=I.length;E<R;E++){let N=I[E],k=Array.isArray(N.value)?N.value:[N.value],L=Array.isArray(b[y])||Array.isArray(N.value),O=_;for(let z=0,tt=k.length;z<tt;z++){let W=k[z],$=x(W,L),ct=_%M,Ft=ct%$.boundary,Zt=ct+Ft;_+=Ft,Zt!==0&&M-Zt<$.storage&&(_+=M-Zt),z===0&&(O=_),_+=$.storage}let X=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new X((_-O)/Float32Array.BYTES_PER_ELEMENT),N.__offset=O}}let A=_%M;return A>0&&(_+=M-A),v.__size=_,v.__cache={},this}function x(v,b){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=16,_.storage=48):v.isMatrix4?(_.boundary=16,_.storage=64):v.isTexture?Qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(_.boundary=16,_.storage=v.byteLength):Qt("WebGLRenderer: Unsupported uniform value type.",v),b===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(v){let b=v.target;b.removeEventListener("dispose",m),s.deleteBuffer(n[b.id]),delete n[b.id],delete r[b.id]}function g(){for(let v in n)s.deleteBuffer(n[v]);n={},r={}}return{bind:o,update:a,dispose:g}}var yy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),fs=null;function _y(){return fs===null&&(fs=new Ir(yy,16,16,nr,jn),fs.name="DFG_LUT",fs.minFilter=Ye,fs.magFilter=Ye,fs.wrapS=Cn,fs.wrapT=Cn,fs.generateMipmaps=!1,fs.needsUpdate=!0),fs}var yh=class{constructor(t={}){let{canvas:e=up(),context:i=null,depth:n=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Ji}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let x=d,m=new Set([kc,Bc,Oc]),g=new Set([Ji,di,Co,Br,Uc,Fc]),v=new Uint32Array(4),b=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]},M=null,A=null,y=[],S=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=hs,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,R=!1,N=null,k=null,L=null,O=null;this._outputColorSpace=hn;let X=0,z=0,tt=null,W=-1,$=null,ct=new ce,Ft=new ce,Zt=null,Q=new be(0),Dt=0,zt=e.width,Jt=e.height,Nt=1,re=null,li=null,te=new ce(0,0,zt,Jt),Le=new ce(0,0,zt,Jt),Fe=!1,me=new Dr,Ei=new pc,ui=!1,en=!1,ti=new gt,os=new Z,yi=new ce,Mn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Sn=!1;function wn(){return tt===null?Nt:1}let V=i;function Tn(C,F){return e.getContext(C,F)}let je,Je,Rt,fi,Kt,ne,P,T,q,xt,lt,bt,Et,it,rt,St,U,at,et,wt,yt,Mt,Wt;try{let C={alpha:!0,depth:n,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Xt,!1),e.addEventListener("webglcontextrestored",le,!1),e.addEventListener("webglcontextcreationerror",It,!1),V===null){let F="webgl2";if(V=Tn(F,C),V===null)throw Tn(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ue()}catch(C){throw e.removeEventListener("webglcontextlost",Xt,!1),e.removeEventListener("webglcontextrestored",le,!1),e.removeEventListener("webglcontextcreationerror",It,!1),ee("WebGLRenderer: "+C.message),C}function ue(){je=new I2(V),je.init(),yt=new dy(V,je),Je=new _2(V,je,t,yt),Rt=new uy(V,je),Je.reversedDepthBuffer&&f&&Rt.buffers.depth.setReversed(!0),k=V.createFramebuffer(),L=V.createFramebuffer(),O=V.createFramebuffer(),fi=new N2(V),Kt=new K3,ne=new fy(V,je,Rt,Kt,Je,yt,fi),P=new P2(E),T=new Fg(V),Mt=new v2(V,T),q=new L2(V,T,fi,Mt),xt=new F2(V,q,T,Mt,fi),at=new U2(V,Je,ne),rt=new b2(Kt),lt=new J3(E,P,je,Je,Mt,rt),bt=new xy(E,Kt),Et=new Q3,it=new ry(je),U=new x2(E,P,Rt,xt,p,l),St=new hy(E,xt,Je),Wt=new vy(V,fi,Je,Rt),et=new y2(V,je,fi),wt=new D2(V,je,fi),fi.programs=lt.programs,E.capabilities=Je,E.extensions=je,E.properties=Kt,E.renderLists=Et,E.shadowMap=St,E.state=Rt,E.info=fi}x!==Ji&&(I=new B2(x,e.width,e.height,a,n,r));let vt=new nf(E,V);this.xr=vt,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let C=je.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=je.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return Nt},this.setPixelRatio=function(C){C!==void 0&&(Nt=C,this.setSize(zt,Jt,!1))},this.getSize=function(C){return C.set(zt,Jt)},this.setSize=function(C,F,K=!0){if(vt.isPresenting){Qt("WebGLRenderer: Can't change size while VR device is presenting.");return}zt=C,Jt=F,e.width=Math.floor(C*Nt),e.height=Math.floor(F*Nt),K===!0&&(e.style.width=C+"px",e.style.height=F+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,C,F)},this.getDrawingBufferSize=function(C){return C.set(zt*Nt,Jt*Nt).floor()},this.setDrawingBufferSize=function(C,F,K){zt=C,Jt=F,Nt=K,e.width=Math.floor(C*K),e.height=Math.floor(F*K),this.setViewport(0,0,C,F)},this.setEffects=function(C){if(x===Ji){ee("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let F=0;F<C.length;F++)if(C[F].isOutputPass===!0){Qt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(ct)},this.getViewport=function(C){return C.copy(te)},this.setViewport=function(C,F,K,H){C.isVector4?te.set(C.x,C.y,C.z,C.w):te.set(C,F,K,H),Rt.viewport(ct.copy(te).multiplyScalar(wn()).round())},this.getScissor=function(C){return C.copy(Le)},this.setScissor=function(C,F,K,H){C.isVector4?Le.set(C.x,C.y,C.z,C.w):Le.set(C,F,K,H),Rt.scissor(Ft.copy(Le).multiplyScalar(wn()).round())},this.getScissorTest=function(){return Fe},this.setScissorTest=function(C){Rt.setScissorTest(Fe=C)},this.setOpaqueSort=function(C){re=C},this.setTransparentSort=function(C){li=C},this.getClearColor=function(C){return C.copy(U.getClearColor())},this.setClearColor=function(){U.setClearColor(...arguments)},this.getClearAlpha=function(){return U.getClearAlpha()},this.setClearAlpha=function(){U.setClearAlpha(...arguments)},this.clear=function(C=!0,F=!0,K=!0){let H=0;if(C){let Y=!1;if(tt!==null){let Ct=tt.texture.format;Y=m.has(Ct)}if(Y){let Ct=tt.texture.type,kt=g.has(Ct),At=U.getClearColor(),Ut=U.getClearAlpha(),Ht=At.r,se=At.g,ge=At.b;kt?(v[0]=Ht,v[1]=se,v[2]=ge,v[3]=Ut,V.clearBufferuiv(V.COLOR,0,v)):(b[0]=Ht,b[1]=se,b[2]=ge,b[3]=Ut,V.clearBufferiv(V.COLOR,0,b))}else H|=V.COLOR_BUFFER_BIT}F&&(H|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(H|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&V.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),N=C},this.dispose=function(){e.removeEventListener("webglcontextlost",Xt,!1),e.removeEventListener("webglcontextrestored",le,!1),e.removeEventListener("webglcontextcreationerror",It,!1),U.dispose(),Et.dispose(),it.dispose(),ne.dispose(),Kt.dispose(),P.dispose(),xt.dispose(),q.dispose(),Mt.dispose(),Wt.dispose(),lt.dispose(),vt.dispose(),vt.removeEventListener("sessionstart",Xf),vt.removeEventListener("sessionend",Yf),Sr.stop()};function Xt(C){C.preventDefault(),zu("WebGLRenderer: Context Lost."),R=!0}function le(){zu("WebGLRenderer: Context Restored."),R=!1;let C=fi.autoReset,F=St.enabled,K=St.autoUpdate,H=St.needsUpdate,Y=St.type;ue(),fi.autoReset=C,St.enabled=F,St.autoUpdate=K,St.needsUpdate=H,St.type=Y}function It(C){ee("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function De(C){let F=C.target;F.removeEventListener("dispose",De),_i(F)}function _i(C){Hs(C),Kt.remove(C)}function Hs(C){let F=Kt.get(C).programs;F!==void 0&&(F.forEach(function(K){lt.releaseProgram(K)}),C.isShaderMaterial&&lt.releaseShaderCache(C))}this.renderBufferDirect=function(C,F,K,H,Y,Ct){F===null&&(F=Mn);let kt=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,At=Z1(C,F,K,H,Y);Rt.setMaterial(H,kt);let Ut=K.index,Ht=1;if(H.wireframe===!0){if(Ut=q.getWireframeAttribute(K),Ut===void 0)return;Ht=2}let se=K.drawRange,ge=K.attributes.position,Vt=se.start*Ht,xe=(se.start+se.count)*Ht;Ct!==null&&(Vt=Math.max(Vt,Ct.start*Ht),xe=Math.min(xe,(Ct.start+Ct.count)*Ht)),Ut!==null?(Vt=Math.max(Vt,0),xe=Math.min(xe,Ut.count)):ge!=null&&(Vt=Math.max(Vt,0),xe=Math.min(xe,ge.count));let ci=xe-Vt;if(ci<0||ci===1/0)return;Mt.setup(Y,H,At,K,Ut);let He,Oe=et;if(Ut!==null&&(He=T.get(Ut),Oe=wt,Oe.setIndex(He)),Y.isMesh)H.wireframe===!0?(Rt.setLineWidth(H.wireframeLinewidth*wn()),Oe.setMode(V.LINES)):Oe.setMode(V.TRIANGLES);else if(Y.isLine){let Fi=H.linewidth;Fi===void 0&&(Fi=1),Rt.setLineWidth(Fi*wn()),Y.isLineSegments?Oe.setMode(V.LINES):Y.isLineLoop?Oe.setMode(V.LINE_LOOP):Oe.setMode(V.LINE_STRIP)}else Y.isPoints?Oe.setMode(V.POINTS):Y.isSprite&&Oe.setMode(V.TRIANGLES);if(Y.isBatchedMesh)if(je.get("WEBGL_multi_draw"))Oe.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let Fi=Y._multiDrawStarts,Gt=Y._multiDrawCounts,Zi=Y._multiDrawCount,Re=Ut?T.get(Ut).bytesPerElement:1,wr=Kt.get(H).currentProgram.getUniforms();for(let Oi=0;Oi<Zi;Oi++)wr.setValue(V,"_gl_DrawID",Oi),Oe.render(Fi[Oi]/Re,Gt[Oi])}else if(Y.isInstancedMesh)Oe.renderInstances(Vt,ci,Y.count);else if(K.isInstancedBufferGeometry){let Fi=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Gt=Math.min(K.instanceCount,Fi);Oe.renderInstances(Vt,ci,Gt)}else Oe.render(Vt,ci)};function qf(C,F,K,H){N!==null&&C.isNodeMaterial&&N.setObject(H,C),ui===!0&&rt.setState(C,K,!1),C.transparent===!0&&C.side===Ee&&C.forceSinglePass===!1?(C.side=Pi,C.needsUpdate=!0,sa(C,F,H),C.side=ir,C.needsUpdate=!0,sa(C,F,H),C.side=Ee):sa(C,F,H)}this.compile=function(C,F,K=null){K===null&&(K=C),N!==null&&N.renderStart(C,F,K),A=it.get(K),A.init(F),S.push(A),K.traverseVisible(function(Y){Y.isLight&&Y.layers.test(F.layers)&&(A.pushLight(Y),Y.castShadow&&A.pushShadow(Y))}),C!==K&&C.traverseVisible(function(Y){Y.isLight&&Y.layers.test(F.layers)&&(A.pushLight(Y),Y.castShadow&&A.pushShadow(Y))}),A.setupLights(),N!==null&&N.updateLights(A.state.lightsArray),en=this.localClippingEnabled,ui=rt.init(this.clippingPlanes,en),ui===!0&&rt.setGlobalState(this.clippingPlanes,F),N!==null&&St.render(A.state.shadowsArray,K,F);let H=new Set;return C.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let Ct=Y.material;if(Ct)if(Array.isArray(Ct))for(let kt=0;kt<Ct.length;kt++){let At=Ct[kt];qf(At,K,F,Y),H.add(At)}else qf(Ct,K,F,Y),H.add(Ct)}),A=S.pop(),N!==null&&N.renderEnd(),H},this.compileAsync=function(C,F,K=null){let H=this.compile(C,F,K);return new Promise(Y=>{function Ct(){if(H.forEach(function(kt){let Ut=Kt.get(kt).currentProgram;(Ut===void 0||Ut.isReady())&&H.delete(kt)}),H.size===0){Y(C);return}setTimeout(Ct,10)}je.get("KHR_parallel_shader_compile")!==null?Ct():setTimeout(Ct,10)})};let F0=null;function X1(C){F0&&F0(C)}function Xf(){Sr.stop()}function Yf(){Sr.start()}let Sr=new Vp;Sr.setAnimationLoop(X1),typeof self<"u"&&Sr.setContext(self),this.setAnimationLoop=function(C){F0=C,vt.setAnimationLoop(C),C===null?Sr.stop():Sr.start()},vt.addEventListener("sessionstart",Xf),vt.addEventListener("sessionend",Yf),this.render=function(C,F){if(F!==void 0&&F.isCamera!==!0){ee("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;N!==null&&N.renderStart(C,F);let K=vt.enabled===!0&&vt.isPresenting===!0,H=I!==null&&(tt===null||K)&&I.begin(E,tt);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),vt.enabled===!0&&vt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(vt.cameraAutoUpdate===!0&&vt.updateCamera(F),F=vt.getCamera()),C.isScene===!0&&C.onBeforeRender(E,C,F,tt),A=it.get(C,S.length),A.init(F),A.state.textureUnits=ne.getTextureUnits(),S.push(A),ti.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?Ei.setFromArrayCamera(F):me.setFromProjectionMatrix(ti,Rn,F.reversedDepth),en=this.localClippingEnabled,ui=rt.init(this.clippingPlanes,en),M=Et.get(C,y.length),M.init(),y.push(M),this.info.render.frame++,vt.enabled===!0&&vt.isPresenting===!0){let kt=E.xr.getDepthSensingMesh();kt!==null&&O0(kt,F,-1/0,E.sortObjects)}O0(C,F,0,E.sortObjects),M.finish(),N!==null&&N.updateLights(A.state.lightsArray),E.sortObjects===!0&&M.sort(re,li),Sn=vt.enabled===!1||vt.isPresenting===!1||vt.hasDepthSensing()===!1,Sn&&U.addToRenderList(M,C),this.info.autoReset===!0&&this.info.reset(),ui===!0&&rt.beginShadows();let Y=A.state.shadowsArray;if(St.render(Y,C,F),ui===!0&&rt.endShadows(),(H&&I.hasRenderPass())===!1){let kt=M.opaque,At=M.transmissive;if(A.setupLights(),F.isArrayCamera){let Ut=F.cameras;if(At.length>0)for(let Ht=0,se=Ut.length;Ht<se;Ht++){let ge=Ut[Ht];jf(kt,At,C,ge)}Sn&&U.render(C);for(let Ht=0,se=Ut.length;Ht<se;Ht++){let ge=Ut[Ht];Zf(M,C,ge,ge.viewport)}}else At.length>0&&jf(kt,At,C,F),Sn&&U.render(C),Zf(M,C,F)}tt!==null&&z===0&&(ne.updateMultisampleRenderTarget(tt),ne.updateRenderTargetMipmap(tt)),H&&I.end(E),C.isScene===!0&&C.onAfterRender(E,C,F),Mt.resetDefaultState(),W=-1,$=null,S.pop(),S.length>0?(A=S[S.length-1],ne.setTextureUnits(A.state.textureUnits),ui===!0&&rt.setGlobalState(E.clippingPlanes,A.state.camera)):A=null,y.pop(),y.length>0?M=y[y.length-1]:M=null,N!==null&&N.renderEnd()};function O0(C,F,K,H){if(C.visible===!1)return;if(C.layers.test(F.layers)){if(C.isGroup)K=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(F);else if(C.isLight)A.pushLight(C),C.castShadow&&A.pushShadow(C);else if(C.isSprite){let kt=F.isArrayCamera?Ei:me;if(!C.frustumCulled||C.intersectsFrustum(kt)){H&&yi.setFromMatrixPosition(C.matrixWorld).applyMatrix4(ti);let At=xt.update(C),Ut=C.material;Ut.visible&&M.push(C,At,Ut,K,yi.z,null,F)}}else if(C.isMesh||C.isLine||C.isPoints){let kt=F.isArrayCamera?Ei:me;if(!C.frustumCulled||C.intersectsFrustum(kt)){let At=xt.update(C),Ut=C.material;if(H&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),yi.copy(C.boundingSphere.center)):(At.boundingSphere===null&&At.computeBoundingSphere(),yi.copy(At.boundingSphere.center)),yi.applyMatrix4(C.matrixWorld).applyMatrix4(ti)),Array.isArray(Ut)){let Ht=At.groups;for(let se=0,ge=Ht.length;se<ge;se++){let Vt=Ht[se],xe=Ut[Vt.materialIndex];xe&&xe.visible&&M.push(C,At,xe,K,yi.z,Vt,F)}}else Ut.visible&&M.push(C,At,Ut,K,yi.z,null,F)}}}let Ct=C.children;for(let kt=0,At=Ct.length;kt<At;kt++)O0(Ct[kt],F,K,H)}function Zf(C,F,K,H){let{opaque:Y,transmissive:Ct,transparent:kt}=C;A.setupLightsView(K),ui===!0&&rt.setGlobalState(E.clippingPlanes,K),H&&Rt.viewport(ct.copy(H)),Y.length>0&&Cl(Y,F,K),Ct.length>0&&Cl(Ct,F,K),kt.length>0&&Cl(kt,F,K),Rt.buffers.depth.setTest(!0),Rt.buffers.depth.setMask(!0),Rt.buffers.color.setMask(!0),Rt.setPolygonOffset(!1)}function jf(C,F,K,H){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[H.id]===void 0){let Vt=je.has("EXT_color_buffer_half_float")||je.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[H.id]=new ke(1,1,{generateMipmaps:!0,type:Vt?jn:Ji,minFilter:ji,samples:Math.max(4,Je.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ve.workingColorSpace})}let Ct=A.state.transmissionRenderTarget[H.id],kt=H.viewport||ct;Ct.setSize(kt.z*E.transmissionResolutionScale,kt.w*E.transmissionResolutionScale);let At=E.getRenderTarget(),Ut=E.getActiveCubeFace(),Ht=E.getActiveMipmapLevel();E.setRenderTarget(Ct),E.getClearColor(Q),Dt=E.getClearAlpha(),Dt<1&&E.setClearColor(16777215,.5),E.clear(),Sn&&U.render(K);let se=E.toneMapping;E.toneMapping=hs;let ge=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),A.setupLightsView(H),ui===!0&&rt.setGlobalState(E.clippingPlanes,H),Cl(C,K,H),ne.updateMultisampleRenderTarget(Ct),ne.updateRenderTargetMipmap(Ct),je.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let xe=0,ci=F.length;xe<ci;xe++){let He=F[xe],{object:Oe,geometry:Fi,material:Gt,group:Zi}=He;if(Gt.side===Ee&&Oe.layers.test(H.layers)){let Re=Gt.side;Gt.side=Pi,Gt.needsUpdate=!0,Jf(Oe,K,H,Fi,Gt,Zi),Gt.side=Re,Gt.needsUpdate=!0,Vt=!0}}Vt===!0&&(ne.updateMultisampleRenderTarget(Ct),ne.updateRenderTargetMipmap(Ct))}E.setRenderTarget(At,Ut,Ht),E.setClearColor(Q,Dt),ge!==void 0&&(H.viewport=ge),E.toneMapping=se}function Cl(C,F,K){let H=F.isScene===!0?F.overrideMaterial:null;for(let Y=0,Ct=C.length;Y<Ct;Y++){let kt=C[Y],{object:At,geometry:Ut,group:Ht}=kt,se=kt.material;se.allowOverride===!0&&H!==null&&(se=H),At.layers.test(K.layers)&&Jf(At,F,K,Ut,se,Ht)}}function Jf(C,F,K,H,Y,Ct){N!==null&&Y.isNodeMaterial&&N.setObject(C,Y),C.onBeforeRender(E,F,K,H,Y,Ct),C.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),Y.onBeforeRender(E,F,K,H,C,Ct),Y.transparent===!0&&Y.side===Ee&&Y.forceSinglePass===!1?(Y.side=Pi,Y.needsUpdate=!0,E.renderBufferDirect(K,F,H,Y,C,Ct),Y.side=ir,Y.needsUpdate=!0,E.renderBufferDirect(K,F,H,Y,C,Ct),Y.side=Ee):E.renderBufferDirect(K,F,H,Y,C,Ct),C.onAfterRender(E,F,K,H,Y,Ct)}function Kf(C){let F=0;for(let K of C)K.texture!==null&&F++;return F}function sa(C,F,K){F.isScene!==!0&&(F=Mn);let H=Kt.get(C),Y=A.state.lights,Ct=A.state.shadowsArray,kt=Y.state.version,At=lt.getParameters(C,Y.state,Ct,F,K,A.state.lightProbeGridArray),Ut=lt.getProgramCacheKey(At),Ht=H.programs;H.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;let se=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;H.envMap=P.get(C.envMap||H.environment,se),H.envMapRotation=H.environment!==null&&C.envMap===null?F.environmentRotation:C.envMapRotation,Ht===void 0&&(C.addEventListener("dispose",De),Ht=new Map,H.programs=Ht,H.programVariants=new Map);let ge=Ht.get(Ut);if(ge!==void 0){if(H.currentProgram===ge&&H.lightsStateVersion===kt)return Qf(C,At),ge}else At.uniforms=lt.getUniforms(C),N!==null&&C.isNodeMaterial&&N.build(C,K,At),C.onBeforeCompile(At,E),ge=lt.acquireProgram(At,Ut),Ht.set(Ut,ge),H.uniforms=At.uniforms;let Vt=H.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Vt.clippingPlanes=rt.uniform),Qf(C,At),H.needsLights=J1(C),H.lightsStateVersion=kt,H.needsLights&&(Vt.ambientLightColor.value=Y.state.ambient,Vt.lightProbe.value=Y.state.probe,Vt.sunLights.value=Y.state.sun,Vt.sunLightShadows.value=Y.state.sunShadow,Vt.directionalLights.value=Y.state.directional,Vt.directionalLightShadows.value=Y.state.directionalShadow,Vt.spotLights.value=Y.state.spot,Vt.spotLightShadows.value=Y.state.spotShadow,Vt.rectAreaLights.value=Y.state.rectArea,Vt.ltc_1.value=Y.state.rectAreaLTC1,Vt.ltc_2.value=Y.state.rectAreaLTC2,Vt.pointLights.value=Y.state.point,Vt.pointLightShadows.value=Y.state.pointShadow,Vt.hemisphereLights.value=Y.state.hemi,Vt.sunShadowMatrix.value=Y.state.sunShadowMatrix,Vt.sunShadowCascade.value=Y.state.sunShadowCascade,Vt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Vt.spotLightMatrix.value=Y.state.spotLightMatrix,Vt.spotLightMap.value=Y.state.spotLightMap,Vt.pointShadowMatrix.value=Y.state.pointShadowMatrix),H.numLightProbeGrids=Kf(A.state.lightProbeGridArray),H.currentProgram=ge,H.uniformsList=null,ge}function Y1(C,F,K,H,Y){let Ct=Kt.get(C),kt=Ct.currentProgram.id+","+H+","+Y,At=Ct.programVariants.get(kt);return At===void 0?(At=sa(C,F,K),Ct.programVariants.set(kt,At)):(Ct.currentProgram=At,Ct.uniformsList=null,Ct.outputColorSpace=H,Ct.toneMapping=Y),At}function $f(C){if(C.uniformsList===null){let F=C.currentProgram.getUniforms();C.uniformsList=Ro.seqWithValue(F.seq,C.uniforms)}return C.uniformsList}function Qf(C,F){let K=Kt.get(C);K.outputColorSpace=F.outputColorSpace,K.batching=F.batching,K.batchingColor=F.batchingColor,K.instancing=F.instancing,K.instancingColor=F.instancingColor,K.instancingMorph=F.instancingMorph,K.skinning=F.skinning,K.morphTargets=F.morphTargets,K.morphNormals=F.morphNormals,K.morphColors=F.morphColors,K.morphTargetsCount=F.morphTargetsCount,K.numClippingPlanes=F.numClippingPlanes,K.numIntersection=F.numClipIntersection,K.vertexAlphas=F.vertexAlphas,K.vertexTangents=F.vertexTangents,K.toneMapping=F.toneMapping}function Z1(C,F,K,H,Y){F.isScene!==!0&&(F=Mn),ne.resetTextureUnits();let Ct=F.fog,kt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,At=tt===null?E.outputColorSpace:tt.isXRRenderTarget===!0?tt.texture.colorSpace:ve.workingColorSpace,Ut=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ht=P.get(H.envMap||kt,Ut),se=H.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,ge=!!K.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Vt=!!K.morphAttributes.position,xe=!!K.morphAttributes.normal,ci=!!K.morphAttributes.color,He=hs;H.toneMapped&&(tt===null||tt.isXRRenderTarget===!0)&&(He=E.toneMapping);let Oe=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,Fi=Oe!==void 0?Oe.length:0,Gt=Kt.get(H),Zi=A.state.lights;if(ui===!0&&(en===!0||C!==$)){let ei=C===$&&H.id===W;rt.setState(H,C,ei)}let Re=!1,wr=!1;H.version===Gt.__version?Gt.needsLights&&Gt.lightsStateVersion!==Zi.state.version||Y.isBatchedMesh&&Gt.batching===!1||!Y.isBatchedMesh&&Gt.batching===!0||Y.isBatchedMesh&&Gt.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Gt.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Gt.instancing===!1||!Y.isInstancedMesh&&Gt.instancing===!0||Y.isSkinnedMesh&&Gt.skinning===!1||!Y.isSkinnedMesh&&Gt.skinning===!0||Y.isInstancedMesh&&Gt.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Gt.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Gt.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Gt.instancingMorph===!1&&Y.morphTexture!==null||Gt.envMap!==Ht||H.fog===!0&&Gt.fog!==Ct||Gt.numClippingPlanes!==void 0&&(Gt.numClippingPlanes!==rt.numPlanes||Gt.numIntersection!==rt.numIntersection)||Gt.vertexAlphas!==se||Gt.vertexTangents!==ge||Gt.morphTargets!==Vt||Gt.morphNormals!==xe||Gt.morphColors!==ci||Gt.morphTargetsCount!==Fi||Gt.numLightProbeGrids!==Kf(A.state.lightProbeGridArray)?Re=!0:(Gt.outputColorSpace!==At||Gt.toneMapping!==He)&&(wr=!0):(Re=!0,Gt.__version=H.version);let Oi=Gt.currentProgram;(Re===!0||wr===!0)&&(Oi=wr===!0?Y1(H,F,Y,At,He):sa(H,F,Y),N&&H.isNodeMaterial&&N.onUpdateProgram(H,Oi,Gt));let Rl=!1,Ws=!1,Tr=!1,Te=Oi.getUniforms(),Ci=Gt.uniforms;if(Rt.useProgram(Oi.program)&&(Rl=!0,Ws=!0,Tr=!0),H.id!==W&&(W=H.id,Ws=!0),Rl||$!==C){Rt.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),Te.setValue(V,"projectionMatrix",C.projectionMatrix),Te.setValue(V,"viewMatrix",C.matrixWorldInverse);let bi=Te.map.cameraPosition;bi!==void 0&&bi.setValue(V,os.setFromMatrixPosition(C.matrixWorld)),Je.logarithmicDepthBuffer&&Te.setValue(V,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&Te.setValue(V,"isOrthographic",C.isOrthographicCamera===!0),$!==C&&($=C,Ws=!0,Tr=!0)}if(Gt.needsLights&&(Zi.state.sunShadowMap.length>0&&Te.setValue(V,"sunShadowMap",Zi.state.sunShadowMap,ne),Zi.state.directionalShadowMap.length>0&&Te.setValue(V,"directionalShadowMap",Zi.state.directionalShadowMap,ne),Zi.state.spotShadowMap.length>0&&Te.setValue(V,"spotShadowMap",Zi.state.spotShadowMap,ne),Zi.state.pointShadowMap.length>0&&Te.setValue(V,"pointShadowMap",Zi.state.pointShadowMap,ne)),Y.isSkinnedMesh){Te.setOptional(V,Y,"bindMatrix"),Te.setOptional(V,Y,"bindMatrixInverse");let ei=Y.skeleton;ei&&(ei.boneTexture===null&&ei.computeBoneTexture(),Te.setValue(V,"boneTexture",ei.boneTexture,ne))}Y.isBatchedMesh&&(Te.setOptional(V,Y,"batchingTexture"),Te.setValue(V,"batchingTexture",Y._matricesTexture,ne),Te.setOptional(V,Y,"batchingIdTexture"),Te.setValue(V,"batchingIdTexture",Y._indirectTexture,ne),Te.setOptional(V,Y,"batchingColorTexture"),Y._colorsTexture!==null&&Te.setValue(V,"batchingColorTexture",Y._colorsTexture,ne));let Hn=K.morphAttributes;if((Hn.position!==void 0||Hn.normal!==void 0||Hn.color!==void 0)&&at.update(Y,K,Oi),(Ws||Gt.receiveShadow!==Y.receiveShadow)&&(Gt.receiveShadow=Y.receiveShadow,Te.setValue(V,"receiveShadow",Y.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(Ci.envMapIntensity.value=F.environmentIntensity),Ci.dfgLUT!==void 0&&(Ci.dfgLUT.value=_y()),Ws){if(Te.setValue(V,"toneMappingExposure",E.toneMappingExposure),Gt.needsLights&&j1(Ci,Tr),Ct&&H.fog===!0&&bt.refreshFogUniforms(Ci,Ct),bt.refreshMaterialUniforms(Ci,H,Nt,Jt,A.state.transmissionRenderTarget[C.id]),Gt.needsLights&&Gt.numLightProbeGrids>0){let ei=_,bi=0;for(let Ms of A.state.lightProbeGridArray)Ms.texture!==null&&(ei.textures[bi]=Ms.texture,ei.min[bi]=Ms.boundingBox.min,ei.max[bi]=Ms.boundingBox.max,ei.resolution[bi]=Ms.resolution,bi++);for(let Ms in ei)ei[Ms].length=bi;Ci.probesSH.value=ei.textures,Ci.probesMin.value=ei.min,Ci.probesMax.value=ei.max,Ci.probesResolution.value=ei.resolution}Ro.upload(V,$f(Gt),Ci,ne)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Ro.upload(V,$f(Gt),Ci,ne),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&Te.setValue(V,"center",Y.center),Te.setValue(V,"modelViewMatrix",Y.modelViewMatrix),Te.setValue(V,"normalMatrix",Y.normalMatrix),Te.setValue(V,"modelMatrix",Y.matrixWorld),H.uniformsGroups!==void 0){let ei=H.uniformsGroups;for(let bi=0,Ms=ei.length;bi<Ms;bi++){let ed=ei[bi];Wt.update(ed,Oi),Wt.bind(ed,Oi)}}return Oi}function j1(C,F){C.ambientLightColor.needsUpdate=F,C.lightProbe.needsUpdate=F,C.sunLights.needsUpdate=F,C.sunLightShadows.needsUpdate=F,C.directionalLights.needsUpdate=F,C.directionalLightShadows.needsUpdate=F,C.pointLights.needsUpdate=F,C.pointLightShadows.needsUpdate=F,C.spotLights.needsUpdate=F,C.spotLightShadows.needsUpdate=F,C.rectAreaLights.needsUpdate=F,C.hemisphereLights.needsUpdate=F}function J1(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return tt},this.setRenderTargetTextures=function(C,F,K){let H=Kt.get(C);H.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Kt.get(C.texture).__webglTexture=F,Kt.get(C.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:K,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,F){let K=Kt.get(C);K.__webglFramebuffer=F,K.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(C,F=0,K=0){tt=C,X=F,z=K;let H=null,Y=!1,Ct=!1;if(C){let At=Kt.get(C);if(At.__useDefaultFramebuffer!==void 0){Rt.bindFramebuffer(V.FRAMEBUFFER,At.__webglFramebuffer),ct.copy(C.viewport),Ft.copy(C.scissor),Zt=C.scissorTest,Rt.viewport(ct),Rt.scissor(Ft),Rt.setScissorTest(Zt),W=-1;return}else if(At.__webglFramebuffer===void 0)ne.setupRenderTarget(C);else if(At.__hasExternalTextures)ne.rebindTextures(C,Kt.get(C.texture).__webglTexture,Kt.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let se=C.depthTexture;if(At.__boundDepthTexture!==se){if(se!==null&&Kt.has(se)&&(C.width!==se.image.width||C.height!==se.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ne.setupDepthRenderbuffer(C)}}let Ut=C.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(Ct=!0);let Ht=Kt.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Ht[F])?H=Ht[F][K]:H=Ht[F],Y=!0):C.samples>0&&ne.useMultisampledRTT(C)===!1?H=Kt.get(C).__webglMultisampledFramebuffer:Array.isArray(Ht)?H=Ht[K]:H=Ht,ct.copy(C.viewport),Ft.copy(C.scissor),Zt=C.scissorTest}else ct.copy(te).multiplyScalar(Nt).floor(),Ft.copy(Le).multiplyScalar(Nt).floor(),Zt=Fe;if(K!==0&&(H=k),Rt.bindFramebuffer(V.FRAMEBUFFER,H)&&Rt.drawBuffers(C,H),Rt.viewport(ct),Rt.scissor(Ft),Rt.setScissorTest(Zt),Y){let At=Kt.get(C.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+F,At.__webglTexture,K)}else if(Ct){let At=F;for(let Ut=0;Ut<C.textures.length;Ut++){let Ht=Kt.get(C.textures[Ut]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+Ut,Ht.__webglTexture,K,At)}}else if(C!==null&&K!==0){let At=Kt.get(C.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,At.__webglTexture,K)}W=-1};function td(C){let F=Kt.get(C);return(F.__readFormat!==C.format||F.__readType!==C.type)&&(F.__readFormat=C.format,F.__readType=C.type,F.__formatReadable=Je.textureFormatReadable(C.format),F.__typeReadable=Je.textureTypeReadable(C.type)),F}this.readRenderTargetPixels=function(C,F,K,H,Y,Ct,kt,At=0){if(!(C&&C.isWebGLRenderTarget)){ee("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=Kt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&kt!==void 0&&(Ut=Ut[kt],Array.isArray(Ut)&&(Ut=Ut[0])),Ut){Rt.bindFramebuffer(V.FRAMEBUFFER,Ut);try{let Ht=C.textures[At],se=Ht.format,ge=Ht.type;C.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+At);let Vt=td(Ht);if(Vt.__formatReadable===!1){ee("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Vt.__typeReadable===!1){ee("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=C.width-H&&K>=0&&K<=C.height-Y&&V.readPixels(F,K,H,Y,yt.convert(se),yt.convert(ge),Ct)}finally{let Ht=tt!==null?Kt.get(tt).__webglFramebuffer:null;Rt.bindFramebuffer(V.FRAMEBUFFER,Ht)}}},this.readRenderTargetPixelsAsync=async function(C,F,K,H,Y,Ct,kt,At=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=Kt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&kt!==void 0&&(Ut=Ut[kt],Array.isArray(Ut)&&(Ut=Ut[0])),Ut)if(F>=0&&F<=C.width-H&&K>=0&&K<=C.height-Y){Rt.bindFramebuffer(V.FRAMEBUFFER,Ut);let Ht=C.textures[At],se=Ht.format,ge=Ht.type;C.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+At);let Vt=td(Ht);if(Vt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Vt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let xe=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,xe),V.bufferData(V.PIXEL_PACK_BUFFER,Ct.byteLength,V.STREAM_READ),V.readPixels(F,K,H,Y,yt.convert(se),yt.convert(ge),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null);let ci=tt!==null?Kt.get(tt).__webglFramebuffer:null;Rt.bindFramebuffer(V.FRAMEBUFFER,ci);let He=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await dp(V,He,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,xe),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,Ct),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(xe),V.deleteSync(He),Ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,F=null,K=0){let H=Math.pow(2,-K),Y=Math.floor(C.image.width*H),Ct=Math.floor(C.image.height*H),kt=F!==null?F.x:0,At=F!==null?F.y:0;ne.setTexture2D(C,0),V.copyTexSubImage2D(V.TEXTURE_2D,K,0,0,kt,At,Y,Ct),Rt.unbindTexture()},this.copyTextureToTexture=function(C,F,K=null,H=null,Y=0,Ct=0){let kt,At,Ut,Ht,se,ge,Vt,xe,ci,He=C.isCompressedTexture?C.mipmaps[Ct]:C.image;if(K!==null)kt=K.max.x-K.min.x,At=K.max.y-K.min.y,Ut=K.isBox3?K.max.z-K.min.z:1,Ht=K.min.x,se=K.min.y,ge=K.isBox3?K.min.z:0;else{let Te=Math.pow(2,-Y);kt=Math.floor(He.width*Te),At=Math.floor(He.height*Te),C.isDataArrayTexture?Ut=He.depth:C.isData3DTexture?Ut=Math.floor(He.depth*Te):Ut=1,Ht=0,se=0,ge=0}H!==null?(Vt=H.x,xe=H.y,ci=H.z):(Vt=0,xe=0,ci=0);let Oe=yt.convert(F.format),Fi=yt.convert(F.type),Gt;F.isData3DTexture?(ne.setTexture3D(F,0),Gt=V.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(ne.setTexture2DArray(F,0),Gt=V.TEXTURE_2D_ARRAY):(ne.setTexture2D(F,0),Gt=V.TEXTURE_2D),Rt.activeTexture(V.TEXTURE0),Rt.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,F.flipY),Rt.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),Rt.pixelStorei(V.UNPACK_ALIGNMENT,F.unpackAlignment);let Zi=Rt.getParameter(V.UNPACK_ROW_LENGTH),Re=Rt.getParameter(V.UNPACK_IMAGE_HEIGHT),wr=Rt.getParameter(V.UNPACK_SKIP_PIXELS),Oi=Rt.getParameter(V.UNPACK_SKIP_ROWS),Rl=Rt.getParameter(V.UNPACK_SKIP_IMAGES);Rt.pixelStorei(V.UNPACK_ROW_LENGTH,He.width),Rt.pixelStorei(V.UNPACK_IMAGE_HEIGHT,He.height),Rt.pixelStorei(V.UNPACK_SKIP_PIXELS,Ht),Rt.pixelStorei(V.UNPACK_SKIP_ROWS,se),Rt.pixelStorei(V.UNPACK_SKIP_IMAGES,ge);let Ws=C.isDataArrayTexture||C.isData3DTexture,Tr=F.isDataArrayTexture||F.isData3DTexture;if(C.isDepthTexture){let Te=Kt.get(C),Ci=Kt.get(F),Hn=Kt.get(Te.__renderTarget),ei=Kt.get(Ci.__renderTarget);Rt.bindFramebuffer(V.READ_FRAMEBUFFER,Hn.__webglFramebuffer),Rt.bindFramebuffer(V.DRAW_FRAMEBUFFER,ei.__webglFramebuffer);for(let bi=0;bi<Ut;bi++)Ws&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Kt.get(C).__webglTexture,Y,ge+bi),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Kt.get(F).__webglTexture,Ct,ci+bi)),V.blitFramebuffer(Ht,se,Ht+kt,se+At,Vt,xe,Vt+kt,xe+At,V.DEPTH_BUFFER_BIT,V.NEAREST);Rt.bindFramebuffer(V.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(Y!==0||C.isRenderTargetTexture||Kt.has(C)){let Te=Kt.get(C),Ci=Kt.get(F);Rt.bindFramebuffer(V.READ_FRAMEBUFFER,L),Rt.bindFramebuffer(V.DRAW_FRAMEBUFFER,O);for(let Hn=0;Hn<Ut;Hn++)Ws?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Te.__webglTexture,Y,ge+Hn):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Te.__webglTexture,Y),Tr?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Ci.__webglTexture,Ct,ci+Hn):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Ci.__webglTexture,Ct),Y!==0?V.blitFramebuffer(Ht,se,Ht+kt,se+At,Vt,xe,Vt+kt,xe+At,V.COLOR_BUFFER_BIT,V.NEAREST):Tr?V.copyTexSubImage3D(Gt,Ct,Vt,xe,ci+Hn,Ht,se,kt,At):V.copyTexSubImage2D(Gt,Ct,Vt,xe,Ht,se,kt,At);Rt.bindFramebuffer(V.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else Tr?C.isDataTexture||C.isData3DTexture?V.texSubImage3D(Gt,Ct,Vt,xe,ci,kt,At,Ut,Oe,Fi,He.data):F.isCompressedArrayTexture?V.compressedTexSubImage3D(Gt,Ct,Vt,xe,ci,kt,At,Ut,Oe,He.data):V.texSubImage3D(Gt,Ct,Vt,xe,ci,kt,At,Ut,Oe,Fi,He):C.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,Ct,Vt,xe,kt,At,Oe,Fi,He.data):C.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,Ct,Vt,xe,He.width,He.height,Oe,He.data):V.texSubImage2D(V.TEXTURE_2D,Ct,Vt,xe,kt,At,Oe,Fi,He);Rt.pixelStorei(V.UNPACK_ROW_LENGTH,Zi),Rt.pixelStorei(V.UNPACK_IMAGE_HEIGHT,Re),Rt.pixelStorei(V.UNPACK_SKIP_PIXELS,wr),Rt.pixelStorei(V.UNPACK_SKIP_ROWS,Oi),Rt.pixelStorei(V.UNPACK_SKIP_IMAGES,Rl),Ct===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&V.generateMipmap(Gt),Rt.unbindTexture()},this.initRenderTarget=function(C){Kt.get(C).__webglFramebuffer===void 0&&ne.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?ne.setTextureCube(C,0):C.isData3DTexture?ne.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?ne.setTexture2DArray(C,0):ne.setTexture2D(C,0),Rt.unbindTexture()},this.resetState=function(){X=0,z=0,tt=null,Rt.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Rn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ve._getDrawingBufferColorSpace(t),e.unpackColorSpace=ve._getUnpackColorSpace()}};var{PI:J,sin:G,cos:st,atan2:$p,sqrt:pw,pow:mw,abs:gw,min:xw,max:vw,floor:yw,exp:_w,hypot:sf}=Math,Pt=2*J,ot=J/2,bw=J/180,j=(s,t=0,e=1)=>Math.max(t,Math.min(e,s)),_t=(s,t,e)=>s+(t-s)*e,Kn=(s,t,e)=>j((e-s)/(t-s)),by=s=>s*s*(3-2*s),nt=(s,t,e)=>by(Kn(s,t,e)),Ce=(s,t,e,i,n)=>nt(t,e,s)*(1-nt(i,n,s)),nn=(s,t)=>(s%t+t)%t,Ha=s=>nn(s+J,Pt)-J,w=(s=0,t=0,e=0)=>new Z(s,t,e),Tt=w(1),Bt=w(0,1),Ae=w(0,0,1),ut=(s=Bt,t=0)=>new We().setFromAxisAngle(s,t),Wi=s=>Array.isArray(s)?w(...s):s.clone(),Nn=(s,t,e,i=0)=>new gt().makeRotationY(i).setPosition(s,t,e),Mh=(s,t)=>new gt().makeRotationFromQuaternion(t).setPosition(s),gi=(s,t,e=Bt)=>new We().setFromRotationMatrix(new gt().lookAt(Wi(s),Wi(t),e));function ye(s=73628){return()=>(s=Math.imul(1664525,s)+1013904223>>>0,s/4294967296)}function Qp(s,t=!1){let e=new Ta(s.map(Wi),t,"centripetal");return e.arcLengthDivisions=1400,e}var sr=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"),rr=[[0,"The Plumb Line"],[60,"The Other Side"],[130,"One More Pillar"],[200,"The Cabinet"],[280,"The Stair That Returns"],[360,"The Missing Direction"],[445,"The Fold"],[535,"The Drop"]],Wa=s=>rr.findLastIndex(([t])=>t<=s),tm=["I","II","III","IV","V","VI","VII","VIII"],ze=-.115,Me=w(.48,ze,-3.87),_e=w(4.45,0,-5.4),$n=w(-1.5,0,-4.13),Sh=w(0,0,-7.6),Qn=w(0,5.65,8.24),sn=w(12.19,0,2.1),rn=15.24;var Xa=24,Ya=18,Un=Number.POSITIVE_INFINITY,qa=w(),wh=w(),Ns=w(),rf=w(),My=w(),zr=new En,Io=w(),of=new gt,Vr={normal:w(),depth:0,label:""};function Sy(s,t){let e=Math.ceil(t.length/(3*Xa)),i=Math.ceil(e/Ya),n=new Float32Array(6*e),r=new Float32Array(6*i);for(let o=0;o<i;o++){let a=Un,l=Un,c=Un,h=-Un,u=-Un,f=-Un,d=Math.min((o+1)*Ya,e);for(let x=o*Ya;x<d;x++){let m=Un,g=Un,v=Un,b=-Un,_=-Un,M=-Un,A=Math.min((x+1)*3*Xa,t.length);for(let S=x*3*Xa;S<A;S++){let I=t[S]*3,E=s[I],R=s[I+1],N=s[I+2];m=Math.min(m,E),g=Math.min(g,R),v=Math.min(v,N),b=Math.max(b,E),_=Math.max(_,R),M=Math.max(M,N)}let y=x*6;n[y]=m,n[y+1]=g,n[y+2]=v,n[y+3]=b,n[y+4]=_,n[y+5]=M,a=Math.min(a,m),l=Math.min(l,g),c=Math.min(c,v),h=Math.max(h,b),u=Math.max(u,_),f=Math.max(f,M)}let p=o*6;r[p]=a,r[p+1]=l,r[p+2]=c,r[p+3]=h,r[p+4]=u,r[p+5]=f}return{fine:n,coarse:r,index:t,positions:s}}var em=new WeakMap;function ms(s){if(s.shell)return s.shell;let t=s.shell=[];return s.scene.traverse(e=>{if(!e.isMesh||!e.userData.stonework)return;let i=e.geometry;if(!i.index||!i.attributes.position)return;let n=em.get(i);(!n||n.index!==i.index.array||n.positions!==i.attributes.position.array)&&(n=Sy(i.userData.opening||i.attributes.position.array,i.index.array),i.userData.opening&&(n.positions=i.attributes.position.array),em.set(i,n)),i.boundingBox||i.computeBoundingBox();let r=e.matrixAutoUpdate&&e.parent===s.scene&&!e.userData.moving;t.push({...n,m:e,rigid:r})}),t}var im=(s,t,e,i,n,r)=>e+r<s[t]||e-r>s[t+3]||i+r<s[t+1]||i-r>s[t+4]||n+r<s[t+2]||n-r>s[t+5];function or(s,t,e,i,n=!0){let r=ms(s);Vr.depth=0;let a=i*i;for(let l of r){let{m:c,index:h,positions:u,fine:f,coarse:d,rigid:p}=l;if(!c.visible&&!c.userData.range)continue;let x=c.userData.interval;if(x&&(t.x<x.x-i||t.x>=x.y+i))continue;let m=i;if(qa.copy(t),!p){c.updateWorldMatrix(!0,!1),of.copy(c.matrixWorld).invert(),qa.applyMatrix4(of),m=0;for(let _=0;_<8;_++)wh.set(_&1?i:-i,_&2?i:-i,_&4?i:-i).add(t).applyMatrix4(of).sub(qa),m=Math.max(m,Math.abs(wh.x),Math.abs(wh.y),Math.abs(wh.z))}if(c.geometry.boundingBox.distanceToPoint(qa)>m*1.734)continue;let{x:g,y:v,z:b}=qa;for(let _=0;_<d.length;_+=6){if(im(d,_,g,v,b,m))continue;let M=Math.min((_+6)*Ya,f.length);for(let A=_*Ya;A<M;A+=6){if(im(f,A,g,v,b,m))continue;let y=Math.min((A+6)*Xa/2,h.length);for(let S=A*Xa/2;S<y;S+=3){if(zr.a.fromArray(u,h[S]*3),zr.b.fromArray(u,h[S+1]*3),zr.c.fromArray(u,h[S+2]*3),p||(zr.a.applyMatrix4(c.matrixWorld),zr.b.applyMatrix4(c.matrixWorld),zr.c.applyMatrix4(c.matrixWorld)),zr.closestPointToPoint(t,Io),c.half&&c.half.side(Io)<-12e-6||x&&(Io.x<x.x||Io.x>=x.y))continue;Ns.subVectors(t,Io);let I=Ns.lengthSq();if(!(I<a)||(rf.subVectors(e,Io),I<1e-16&&Ns.copy(rf),Ns.lengthSq()<1e-16))continue;Ns.normalize(),Ns.dot(rf)<0&&Ns.negate();let E=My.subVectors(e,t).dot(Ns),R=i-Math.sqrt(I);if(n&&E<=1e-7)continue;let N=n?Math.min(R,E):R;N<=Vr.depth+1e-7||(Vr.normal.copy(Ns),Vr.depth=N,Vr.label=c.name,n||(a=I))}}}}return Vr.depth>1e-6?Vr:null}var wy=w(),Ty=w();function Th(s,t,e,i,n=null,r=null){let o=0;for(let a=0;a<3;a++){let l=or(s,t,e,i,!n);if(!l)break;if(t.addScaledVector(l.normal,l.depth),n){let c=n.dot(l.normal);c<0&&(o=Math.max(o,-c),n.addScaledVector(l.normal,-c*(c<-.49?1.38:1)))}}if(r){let a=or(s,wy.copy(t).sub(r),Ty.copy(e).sub(r),.115,!0);a&&t.addScaledVector(a.normal,a.depth)}return o}var nm=343.42,Us=new In,af=new gt,Ah=w(),Eh=w(),Ch=w(),Gr=w(),sm=w(),lf=w();function rm(s,t,e,i){let n=(s[t]-e.x)*i.x,r=(s[t+3]-e.x)*i.x,o=(s[t+1]-e.y)*i.y,a=(s[t+4]-e.y)*i.y,l=(s[t+2]-e.z)*i.z,c=(s[t+5]-e.z)*i.z;return Math.max(0,Math.min(n,r),Math.min(o,a),Math.min(l,c))<=Math.min(Math.max(n,r),Math.max(o,a),Math.max(l,c))}var om=s=>[2,3,6,11,17,18,21,67,68].includes(s),am=s=>s===1||s===7||s===10||s===12;function lm(s,t,e,i){let n=null,r=i;if(s.id==="C"&&Math.abs(e.y)>1e-4){let o=s.inverted?[s.flat,s.upper.position.y]:[s.flat];for(let a of o){let l=(a-t.y)/e.y;if(l>.024&&l<r){let c=t.clone().addScaledVector(e,l);Math.abs(c.x)<3.354&&Math.abs(c.z)<5.07&&(r=l,n={p:c,normal:w(0,e.y>0?-1:1,0),d:l,material:13,name:"Pool",room:s.id})}}}for(let o of ms(s)){let{m:a,rigid:l,index:c,positions:h,fine:u,coarse:f}=o;if(!a.visible&&!a.userData.range)continue;let d=a.userData.interval;if(Us.set(t,e),!l){if(a.updateWorldMatrix(!0,!1),Math.abs(a.matrixWorld.determinant())<1e-11)continue;af.copy(a.matrixWorld).invert(),sm.copy(t).add(e).applyMatrix4(af),Us.origin.applyMatrix4(af),Us.direction.subVectors(sm,Us.origin).normalize()}if(!Us.intersectsBox(a.geometry.boundingBox))continue;let p=Us.direction;lf.set(1/(p.x||1e-18),1/(p.y||1e-18),1/(p.z||1e-18));for(let x=0;x<f.length;x+=6){if(!rm(f,x,Us.origin,lf))continue;let m=Math.min(u.length,(x+6)*18);for(let g=18*x;g<m;g+=6){if(!rm(u,g,Us.origin,lf))continue;let v=Math.min((g+6)*12,c.length);for(let b=g*12;b<v;b+=3){if(Ah.fromArray(h,c[b]*3),Eh.fromArray(h,c[b+1]*3),Ch.fromArray(h,c[b+2]*3),!Us.intersectTriangle(Ah,Eh,Ch,!1,Gr)||(l||Gr.applyMatrix4(a.matrixWorld),a.half&&a.half.side(Gr)<-12e-6)||d&&(Gr.x<d.x||Gr.x>=d.y))continue;let _=Gr.distanceTo(t);if(_<=.023||_>=r)continue;l||(Ah.applyMatrix4(a.matrixWorld),Eh.applyMatrix4(a.matrixWorld),Ch.applyMatrix4(a.matrixWorld));let M=En.getNormal(Ah,Eh,Ch,w());e.dot(M)>0&&M.negate(),r=_;let A=a.geometry.getAttribute("aStyle");n={p:Gr.clone(),normal:M,d:r,material:A?Math.round(A.getX(c[b])):0,name:a.name,room:s.id}}}}}return n}function Lo(s,t,e,i=113,n=!0){let r=null,o=null,a=i;if(n){let d=t.clone().addScaledVector(e,i);for(let p of s.gates){if(!p.enabled||!p.open||p.optical||p.side(t)<-1e-8)continue;let x=p.hit(t,d,.005);x&&x.t*i<a&&(r=p,o=x.p,a=x.t*i)}}let l=lm(s,t,e,a+4e-4);if(l||!r)return l;let c=r.ratio||1,h=r.direction(e),u=r.point(o).addScaledVector(h,.0025),f=lm(r.out.room,u,h,(i-a)*c);return f?(f.p=r.out.point(f.p),f.normal=r.out.direction(f.normal),f.d=a+(f.d+.0025)/c,f.via=r.id,f):null}var Za=[Tt,Ae,Bt,w(-1,0,0),w(0,0,-1),w(0,-1,0),w(1,.58,-1),w(-1,.43,1),w(1,0,1),w(-1,0,-1),w(-.7,1,0),w(.81,1,.27),w(.55,0,-1),w(-1,.13,.471)].map(s=>s.clone().normalize()),Rh=class{constructor(){this.samples=[],this.i=0,this.rays=0,this.events=0,this.total=0,this.age=-1,this.next=-1,this.last=[],this.latest=null}measure(t,e,i,n=!1){let r=t!==this.room||!this.anchor||this.anchor.distanceToSquared(e)>15.12;if(r&&(this.samples=[],this.i=0,this.age=-1,this.next=-1,this.room=t,this.anchor=e.clone()),!n&&i<this.next)return;this.next=i+.0274;let o=n?Za.length:r?3:1;for(let a=0;a<o;a++){let l=this.i++%Za.length;this.samples[l]=Lo(t,e,Za[l]),this.rays++}if(this.anchor.copy(e),n||i>=this.age){this.age=i+.117;let a=t.gates.filter(c=>c.enabled&&!c.optical&&c.side(e)>.004&&c.center.distanceToSquared(e)<117).sort((c,h)=>c.center.distanceToSquared(e)-h.center.distanceToSquared(e))[0],l=t.id==="C"&&e.distanceToSquared(sn)<47?t.gates.find(c=>c.id==="cabinet"):a;if(this.samples.length=Za.length,l){let c=l.id==="cabinet"||l.id==="keyhole",h=c?w(1,0,0).applyQuaternion(l.q):Tt;for(let u of c?[0,-.418,.418]:[0]){let f=l.center.clone().addScaledVector(h,u).sub(e).normalize(),d=Lo(t,e,f);this.samples.push(d),this.rays++}}}}solve(t,e,i,n,r){let o=e.p,a=i.p.clone(),l=o.distanceTo(a);this.measure(t,o,r);let c=j(n.damp||0),h=t.u.uHinge?.value||0,u=[];for(let p of this.samples){if(!p)continue;let{normal:x,p:m}=p,g=x.dot(o.clone().sub(m)),v=x.dot(a.clone().sub(m));if(g<.071||v<.063)continue;let b=a.clone().addScaledVector(x,-2*v),_=b.clone().sub(o),M=_.length(),A=(M-l)/nm;if(A<.0032||A>.333)continue;let y=o.clone().lerp(b,g/(g+v)),S=p.name.includes("door")||p.name.includes("Cabinet");if(y.distanceToSquared(m)>(S?1.56:13.94))continue;let I=p.material===13?8590:om(p.material)?9140:am(p.material)?8030:5610,E=p.material===13?.86:om(p.material)?.82:am(p.material)?.783:.638,R=Math.abs(x.dot(_.normalize())),N=E*(.37+.63*R)*(.281/(1+.112*M))*(1-.31*c),L=p.via&&["cabinet","keyhole"].includes(p.via)?.13+.87*nt(.014,1.41,h):1;u.push({name:p.name,material:p.material,room:p.room,via:p.via||"",distance:M,delay:A,level:N*L,hz:I*Math.exp(-M*.0096)*(1-.43*c)*L,hit:y,image:b,index:x,arrival:_})}let f=this.samples.slice(Za.length).find(p=>p?.via==="cabinet"||p?.via==="keyhole");if(f){let p=f.p.clone().sub(o),x=f.p.clone().sub(a),m=t.gates.find(b=>b.id===f.via),g=p.length()+x.length(),v=(g-l)/nm;if(m?.hit(a,f.p,.023)&&v>.011&&v<.333){let b=nt(.053,1.45,h),_=.164*(1-.27*c)*b/(1+.048*g),M=o.clone().addScaledVector(p.normalize(),g);_>.001&&u.push({name:f.name,room:f.room,material:f.material,via:f.via,distance:g,delay:v,level:_,hz:(1880+3740*b)*Math.exp(-g*.0051)*(1-.42*c),hit:f.p,image:M,index:f.normal,arrival:p,scatter:!0})}}u.sort((p,x)=>x.level*(x.scatter?1.28:1)-p.level*(p.scatter?1.28:1));let d=[];for(let p of u.slice(0,8)){if(d.some(b=>Math.abs(p.delay-b.delay)<.0019&&p.arrival.dot(b.arrival)>.773))continue;let x=p.hit.distanceTo(o),m=Lo(t,o,p.arrival,x+.137);if(this.rays++,!m||Math.abs(m.d-x)>.136||Math.abs(m.normal.dot(p.index))<.78)continue;let g=p.hit.clone().sub(a),v=g.length()-.13;if(v>.2){let b=Lo(t,a,g.normalize(),v);this.rays++,b&&b.d>.114&&b.d<v-.041&&(p.hz*=.51,p.level*=.41)}if(d.push(p),d.length===3)break}return this.events++,this.total+=d.length,this.latest={name:n.name,room:t.id,damp:c,open:h,measured:this.samples.filter(Boolean).length},this.last=d.map(p=>({room:p.room,name:p.name,material:p.material,via:p.via,ms:+(p.delay*1e3).toFixed(2),gain:+p.level.toFixed(4),hz:Math.round(p.hz)})),d}state(){return{...this.latest,rays:this.rays,events:this.events,taps:this.total,paths:this.last}}};function cm(s,t,e,i){let n=(r,o)=>{i?r.value=o:r.setTargetAtTime(o,e,.061)};if(n(s.level.gain,t?.level||0),!!t){n(s.delay.delayTime,t.delay),n(s.filter.frequency,j(t.hz,261,16700));for(let r of["X","Y","Z"])n(s.pan["position"+r],t.image[r.toLowerCase()])}}function hm(s,t,e,i,n){let r=[];for(let o=0;o<(n?3:i.length);o++){let a=s.createDelay(.36),l=s.createBiquadFilter(),c=s.createPanner(),h=s.createGain();c.panningModel="equalpower",c.rolloffFactor=.09,c.refDistance=3.6,l.type="lowpass",l.Q.value=.531,t.connect(a).connect(l).connect(h).connect(c).connect(e);let u={delay:a,filter:l,level:h,pan:c};cm(u,i[o],s.currentTime,!0),r.push(u)}return(o,a)=>r.forEach((l,c)=>cm(l,o[c],a,!1))}var Ay=globalThis.__collection||{},Ph=s=>Ay[s]||"assets/"+s;async function um(s){let t=Ph(s);if(!t.startsWith("data:"))return(await fetch(t)).arrayBuffer();let e=atob(t.slice(t.indexOf(",")+1)),i=new Uint8Array(e.length);for(let n=0;n<e.length;n++)i[n]=e.charCodeAt(n);return i.buffer}async function fm(){let s=new Ca,t=async r=>{let o=await s.loadAsync(Ph(r+".jpg"));return o.colorSpace=Jn,o.anisotropy=4,o.wrapS=o.wrapT=xo,o},[e,i,n]=await Promise.all([t("strata"),t("grit"),t("cirrus")]);return n.wrapT=Cn,{strata:e,grit:i,cirrus:n}}var Ey={vernier:{far:[8.1,3.878,-1.899],near:[.319,.738,.743],eye:[.039,.067,.07],look:[.129,1.115,.189],d:0,wide:48,mid:53,macro:42},winch:{far:[-7.327,4.068,-4.584],near:[.677,.471,.763],eye:[.057,.044,.126],look:[-.134,1.145,.237],d:.2,wide:49,mid:51,macro:43},fossil:{far:[6.448,3.32,4.433],near:[.223,.675,.699],eye:[.026,.061,.144],look:[.166,1.139,.04],d:0,wide:48,mid:52,macro:44}};function dm(s,t){if(s.id!=="C")return null;let e=w(0,0,-1).applyQuaternion(t.q);for(let i of s.studies){let n=w(...i.p).addScaledVector(Bt,1.15).sub(t.p),r=n.length();if(r<1.08||r<2.712&&n.dot(e)>.45*r)return i}return null}function cf(s,t,e){if(s.gates.some(r=>r.hit(t,e,-.044)||r.hit(e,t,-.044)))return!1;let i=Math.max(1,Math.ceil(t.distanceTo(e)/.023)),n=w();for(let r=1;r<=i;r++)if(n.lerpVectors(t,e,r/i),or(s,n,n,.044,!1))return!1;return!0}function Cy(s,t,e,i){let n=t.p.clone(),r=w(...e.p).addScaledVector(Bt,1.965),o=n.clone().setY(Math.max(1.962,n.y)),a=[[n,i],[n,r,i],[n,o,i],[n,o,r,i]];for(let l of[1,-1]){let c=n.clone().sub(r).setY(0).normalize(),h=r.clone().addScaledVector(c.applyAxisAngle(Bt,l*.745),.866);a.push([n,h,i],[n,h,r,i])}return a.find(l=>l.every((c,h)=>!h||cf(s,l[h-1],c)))}function pm(s,t,e){let i=s.pose,n=s.rooms.O,r=i.p.clone(),o=i.q.clone(),a=i.fov,l=i.focus||4,c=r.clone().setY(0);c.lengthSq()<.017&&c.set(0,0,1);let h=w(0,4.92,0),u=c.normalize().multiplyScalar(8.41).setY(4.36);if(!cf(n,r,u))return null;let f=gi(u,h).multiply(ut(Bt,-.83*e)),d=Math.max(1.25,o.angleTo(f)*1.05,Math.sqrt(r.distanceTo(u))*1.25),p=t.plan||0,x=t.scale;s.walking=!1,s.lifted=!0,s.snap=!1,s.vel.setScalar(0);let m=0;return{frame(g,v,b){m+=v*(b?.64:1);let _=nt(0,d,m);return i.p.lerpVectors(r,u,_),i.q.copy(o).slerp(f,_),i.fov=_t(a,63,_),i.focus=_t(l,u.distanceTo(h),_),p&&t.plan>0&&(t.plan=p*(1-_),t.scale=_t(x,1.51,_)),g.record(),m>=d&&(g.inspect=null),i}}}var Ih=class s{static start(t,e){let{pose:i,rooms:n}=t,r=n[i.room],o=Ey[e.id],a=w(...e.p),l=a.clone().addScaledVector(Bt,1.079+o.d),c=a.clone().add(w(...o.look)),h=l.clone().add(w(...o.near)),u=c.clone().add(w(...o.eye)),f=Cy(r,i,e,h);if(!f||!cf(r,h,u))return null;let d=new s;Object.assign(d,{study:e,mid:l,reach:h,eye:u,macro:c,v:o,path:f,at:0,dir:1,base:i.q.clone(),lens:i.fov,floor:t.walking,lifted:t.lifted,y:t.y,focus:i.focus,begin:0});for(let p=1;p<f.length;p++){let x=f[p-1],m=f[p];d.begin+=.226+x.distanceTo(m)*.703}return d.arrive=Math.max(d.begin,1.42,d.base.angleTo(gi(h,l))*.91),d.end=d.arrive+.24+1.94,t.walking=!1,t.snap=!1,t.vel.setScalar(0),t.lifted=!0,d}frame(t,e,i){let{pose:n}=t,{path:r,mid:o,macro:a,reach:l,eye:c,v:h}=this;this.at=j(this.at+this.dir*e*(i?.629:1),0,this.end);let u=this.at/this.arrive;if(this.at<=this.arrive){let f=u*this.begin;for(let p=1;p<r.length;p++){let x=r[p-1],m=r[p],g=.226+x.distanceTo(m)*.703;if(f<g||p===r.length-1){n.p.lerpVectors(x,m,nt(0,g,f));break}f-=g}let d=nt(0,1,u);n.q.copy(this.base).slerp(gi(l,o),d),n.fov=_t(this.lens,h.mid,d),n.focus=_t(this.focus||4,l.distanceTo(o),d)}else{let f=nt(this.arrive+.24,this.end,this.at),d=(1-Math.pow(.09,f))/.91,p=o.clone().lerp(a,d);n.p.lerpVectors(l,c,d),n.q.copy(gi(n.p,p)),n.fov=_t(h.mid,h.macro,f),n.focus=n.p.distanceTo(p)}return t.record(),this.at===0&&this.dir<0&&(t.inspect=null,t.walking=this.floor,t.lifted=this.lifted,t.y=this.y,n.focus=this.focus),n}};var Do=class{constructor(t,e,i,n,r,o=0){this.room=t,this.id=e,this.width=n,this.height=r,this.base=Wi(i),this.q=typeof o=="number"?ut(Bt,o):o.clone(),this.m=Mh(this.base,this.q),this.inv=this.m.clone().invert(),this.n=Ae.clone().applyQuaternion(this.q),this.up=Bt.clone().applyQuaternion(this.q),this.center=this.base.clone().addScaledVector(this.up,r*.5),this.plane=new un().setFromNormalAndCoplanarPoint(this.n,this.base),this.flip=e==="oculus"?1:0,this.open=!0,this.enabled=!0,this.corners=[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([a,l])=>w(a*n,l*r,0).applyMatrix4(this.m)),t.gates.push(this)}side(t){return this.plane.distanceToPoint(t)}contains(t,e=0){let i=t.clone().applyMatrix4(this.inv);return Math.abs(i.x)<=this.width*.5-e&&i.y>=e&&i.y<=this.height-e}point(t){return Wi(t).applyMatrix4(this.map)}direction(t){return Wi(t).applyQuaternion(this.rot)}orientation(t){return this.rot.clone().multiply(t)}hit(t,e,i=0){if(!this.enabled||!this.open||this.passable===!1)return null;let n=this.side(t),r=this.side(e);if(n<-1e-6||r>0||n-r<1e-9)return null;let o=j(n/(n-r)),a=t.clone().lerp(e,o);return this.contains(a,i)?{gate:this,t:o,p:a}:null}};function mn(s,t){for(let[e,i]of[[s,t],[t,s]])e.out=i,e.map=i.m.clone().multiply(new gt().makeRotationY(J)).multiply(e.inv),e.rot=new We().setFromRotationMatrix(e.map)}var Ki=2.04,ar=4*Ki,xi=-18,Lh=s=>new gt().makeRotationY(-ot*s).setPosition(0,s*Ki,xi),hf=(s,t,e,i)=>w(t,e,i).applyMatrix4(Lh(s)),Dw=w(11,2.2,-18);function mm(s){let{C:t,N:e,O:i,F:n,R1:r,R2:o,R3:a}=s,l=(h,...u)=>new Do(h,...u);mn(l(t,"threshold",Sh,4.24,5.46),l(t,"balcony",Qn,4.24,5.46,J));let c=l(t,"oculus",w(Me.x,rn,Me.z-2.44),4.88,4.88,ut(Tt,ot));return mn(c,c),mn(l(t,"cabinet",sn,1.94,2.68,-ot),l(e,"keyhole",[0,0,37.54],1.94,2.68,J-.746)),mn(l(t,"register",[6.37,0,.25],2.54,3.5,J),l(r,"one-in",[0,0,2.75],2.54,3.5,J)),mn(l(r,"one-out",[0,0,-2.75],2.54,3.5),l(o,"two-in",[0,0,2.75],2.54,3.5,J)),mn(l(o,"two-out",[0,0,-2.75],2.54,3.5),l(a,"three-in",[0,0,2.75],2.54,3.5,J)),mn(l(a,"three-out",[0,0,-2.75],2.54,3.5),l(t,"return",[6.37,0,5.6],2.54,3.5)),mn(l(e,"crown",[-2.6,ar,xi+3.6],2.25,3.25,ot),l(e,"foot",[-2.6,0,xi+3.6],2.25,3.25,-ot)),mn(l(e,"hinge",[11,2.2,xi-2.2],4.4,4.4,ut(Bt,-ot).multiply(ut(Ae,-ot))),l(i,"plinth",[0,0,11],4.4,4.4,J)),mn(l(i,"iris",[0,0,-9],5.7,6.5),l(n,"unfold",[0,0,13],5.7,6.5,J)),mn(l(n,"latch",[-8.94,0,-12],4,5.46),l(t,"home",[-5.6,0,10.85],4,5.46,J)),Object.fromEntries(Object.values(s).flatMap(h=>h.gates.map(u=>[u.id,u])))}function ja(s,t,e,i=0){let n=null;for(let r of s.gates){let o=r.hit(t,e,i);o&&(!n||o.t<n.t)&&(n=o)}return n}function Ja(s,t,e=1,i=1){let n=s.corners.map(u=>new ce(u.x,u.y,u.z,1).applyMatrix4(t));for(let[u,f]of[["w",0],["x",1],["x",-1],["y",1],["y",-1]]){let d=x=>f?x.w+f*x[u]:x.w-1e-6,p=[];for(let x=0;x<n.length;x++){let m=n[x],g=n[(x+1)%n.length],v=d(m),b=d(g);v>=0&&p.push(m),v>=0!=b>=0&&p.push(m.clone().lerp(g,v/(v-b)))}if(!p.length)return null;n=p}let r=n.map(u=>u.x/u.w),o=n.map(u=>u.y/u.w),a=Math.max(-1,Math.min(...r)-2/e),l=Math.min(1,Math.max(...r)+2/e),c=Math.max(-1,Math.min(...o)-2/i),h=Math.min(1,Math.max(...o)+2/i);return{x0:a,x1:l,y0:c,y1:h,sx:(l-a)/2,sy:(h-c)/2,cx:(a+l)/2,cy:(c+h)/2}}function Dh(s,t,e){let i=new si;i.position.copy(t.point(s.position)),i.quaternion.copy(t.orientation(s.quaternion)),i.near=s.near,i.far=s.far,i.fov=s.fov,i.aspect=s.aspect;let n=new gt().set(1/e.sx,0,0,-e.cx/e.sx,0,1/e.sy,0,-e.cy/e.sy,0,0,1,0,0,0,0,1);return i.projectionMatrix.multiplyMatrices(n,s.projectionMatrix),i.projectionMatrixInverse.copy(i.projectionMatrix).invert(),i.updateMatrixWorld(),i}var Nh=`
uniform vec4 uMirrorUV;
uniform vec2 uMirrorFill;
vec3 silverAt(vec2 st,float lod){
 float level=clamp(lod,0.,4.);
 vec2 inset=vec2(.501*exp2(ceil(level)))/vec2(textureSize(uMirror,0));
 vec2 dst=clamp(st*uMirrorUV.xy+uMirrorUV.zw,inset,uMirrorFill-inset);
 return textureLod(uMirror,dst,level).rgb;
}
vec3 wetSilver(vec2 st){
 vec2 p=st*(uMirrorUV.xy*vec2(textureSize(uMirror,0)));
 vec2 a=dFdx(p),b=dFdy(p);
 return silverAt(st,.5*log2(max(1.,max(dot(a,a),dot(b,b)))));
}
`;function Ry(s,t,e,i,n){let r=new gt().multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),o=e?3.402:94,a=e?5.108:94,l=1,c=-1,h=-1,u=1;if(Math.abs(s.position.y-t)<.043)return[0,0,i,n];for(let x of[t-.024,t,t+.024]){let m=Ja({corners:[w(-o,x,-a),w(o,x,-a),w(o,x,a),w(-o,x,a)]},r,i,n);m&&(l=Math.min(l,m.x0),c=Math.max(c,m.x1),u=Math.min(u,m.y0),h=Math.max(h,m.y1))}if(l>c)return null;let f=e?.161:.037,d=(x,m)=>Math.max(0,Math.floor(((.5+.5*x-f)*m-12)/16)*16),p=(x,m)=>Math.min(m,Math.ceil(((.5+.5*x+f)*m+12)/16)*16);return[d(l,i),d(u,n),p(c,i),p(h,n)]}function Uh(s,t,e,i,n,r,o,a,l,c,h=!1,u=1,f=.001){let d=e.position.clone(),p=e.getWorldDirection(w());d.y=2*i-d.y,p.y*=-1;let x=new si;x.position.copy(d),x.up.copy(Bt).applyQuaternion(e.quaternion),x.up.y*=-1,x.lookAt(d.clone().add(p)),x.near=e.near,x.far=e.far,x.aspect=e.aspect,x.projectionMatrix.copy(e.projectionMatrix),x.projectionMatrix.elements[8]*=-1,x.updateMatrixWorld();let m=Math.ceil(o*l/128)*128,g=Math.ceil(a*l/128)*128,v=Ry(x,i,h,m,g);if(!v)return null;let[b,_,M,A]=v,y=M-b,S=A-_,I=s.target(y,S,!0),E=new gt().multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse),R=new gt().set(m/y,0,0,(m-M-b)/y,0,g/S,0,(g-A-_)/S,0,0,1,0,0,0,0,1);x.projectionMatrix.premultiply(R),x.projectionMatrixInverse.copy(x.projectionMatrix).invert();let N=new ce(0,u,0,-i*u-f);return s.frame(t,x,I,n,null,!0,void 0,N,r),c.uMirrorVP.value.copy(E),c.uMirrorUV.value.set(m/I.width,g/I.height,-b/I.width,-_/I.height),c.uMirrorFill.value.set(y/I.width,S/I.height),I}var ht=0,dt=1,D=2,ft=3,Ve=4,pt=5,B=6,mt=7,vm=8,No=9,vi=10,$a=11,Ze=12,Qa=13,uf=14,Fs=15,Fn=16,Ii=17,qt=18,ts=19,ym=20,tl=21,Os=22,Oh=23;var Fh=s=>{let t=sf(...s)||1;return s.map(e=>e/t)},gm=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],xm=(s,t,e)=>{let[i,n,r]=gm(t,s),[o,a,l]=gm(e,s);return Fh([n*l-r*a,r*o-i*l,i*a-n*o])},Py=[[1,0,0],[0,1,0],[0,0,1]],Ka=[-1,1],on=class{constructor(t=179){this.v=[],this.n=[],this.style=[],this.idx=[],this.matrix=new gt,this.rng=ye(t),this.id=.5,this.shade=1,this.station=0}turn(t,e){let i=this.matrix;return this.matrix=i.clone().multiply(t),e(this),this.matrix=i,this}local(t,e,i,n,r){return this.turn(Nn(t,e,i,n),r)}orient(t,e,i){return this.turn(Mh(Wi(t),e),i)}zone(t,e){let i=this.shade;return this.shade*=t,e(this),this.shade=i,this}vert(t,e,i,n=1,r=this.station){let o=this.matrix.elements,[a,l,c]=t,[h,u,f]=e,d=this.v.length/3;return this.v.push(o[0]*a+o[4]*l+o[8]*c+o[12],o[1]*a+o[5]*l+o[9]*c+o[13],o[2]*a+o[6]*l+o[10]*c+o[14]),this.n.push(o[0]*h+o[4]*u+o[8]*f,o[1]*h+o[5]*u+o[9]*f,o[2]*h+o[6]*u+o[10]*f),this.style.push(i,this.id,this.shade*n,r),d}quad(t,e,i,n,r,o=null,a=null){o=o||xm(t,e,i);let l=this.vert(t,o,r,a?a[0]:1);return this.vert(e,o,r,a?a[1]:1),this.vert(i,o,r,a?a[2]:1),this.vert(n,o,r,a?a[3]:1),this.idx.push(l,l+1,l+2,l,l+2,l+3),this}tri(t,e,i,n,r=null){return r=r||xm(t,e,i),this.idx.push(this.vert(t,r,n),this.vert(e,r,n),this.vert(i,r,n)),this}box(t,e,i,n,r,o,a=ht,l=0,c=null){this.id=this.rng();let h=[t,e,i],u=[n*.5,r*.5,o*.5];l=Math.min(l,Math.min(...u)*.94);let f=u.map(d=>d-l);for(let d=0;d<3;d++){let p=(d+1)%3,x=(d+2)%3;for(let m of Ka){let g=Py[d].map(b=>b*m),v=(b,_)=>{let M=h.slice();return M[d]+=m*u[d],M[p]+=m*b*f[p],M[x]+=_*f[x],M};if(d===1&&m>0&&c?.covered){let b=[[-1,-1],[1,-1],[1,1],[-1,1]],_=b.map(([A,y])=>v(A,y)),M=b.map(([A,y])=>v(A*c.covered/f[p],y*c.covered/f[x]));for(let A=0;A<4;A++){let y=(A+1)%4;this.quad(_[A],_[y],M[y],M[A],a,g)}}else d===1&&m<0&&c?.bedded||this.quad(v(-1,-1),v(1,-1),v(1,1),v(-1,1),a,g);if(l)for(let b of Ka){let _=(E,R)=>{let N=h.slice();return N[d]+=m*(R?u[d]:f[d]),N[p]+=b*(R?f[p]:u[p]),N[x]+=E*f[x],N},M=[0,0,0];M[d]=m*.707107,M[p]=b*.707107;let A=_(-1,1),y=_(-1,0),S=_(1,0),I=_(1,1);m*b>0?this.quad(A,y,S,I,a,M):this.quad(I,S,y,A,a,M)}}}if(l)for(let d of Ka)for(let p of Ka)for(let x of Ka){let m=[d,p,x],g=m.map((b,_)=>b*f[_]+h[_]),v=b=>{let _=g.slice();return _[b]+=l*m[b],_};this.tri(v(0),v(d*p*x>0?1:2),v(d*p*x>0?2:1),a,Fh(m))}return this}lathe(t,e,i,n,r=D,o=40,a=0,l=Pt,c=0){this.id=this.rng();for(let h=1;h<n.length;h++){let u=n[h-1],f=n[h],d=u[0],p=u[1],x=u[2]??r,m=u[3]??1,g=f[0],v=f[1],b=f[3]??1;if(d===g&&p===v)continue;let _=sf(g-d,v-p),M=(d-g)/_,A=(v-p)/_;for(let y=0;y<=o;y++){let S=a+(l-a)*y/o,I=st(S),E=G(S),R=c*(st(S*24)-1),N=c*24*G(S*24)/Math.max(.1,d),k=Fh([A*(E+N*I),M,A*(I-N*E)]),L=this.vert([t+(d+R)*E,e+p,i+(d+R)*I],k,x,m,d+.27*p);this.vert([t+(g+R)*E,e+v,i+(g+R)*I],k,x,b,g+.27*v),y&&this.idx.push(L-2,L,L+1,L-2,L+1,L-1)}}return this}drum(t,e,i,n,r,o=ht,a=.006,l=40){let c=Math.min(r*.4,n*.4,a);return this.lathe(t,e,i,[[0,0],[n-c,0],[n,c],[n,r-c],[n-c,r],[0,r]],o,l)}line(t,e,i=D,n=8,r=!0){if(t.length<2)return this;this.id=this.rng();let o=w(),a=w(),l=w(),c=w(),h=w(),u=w(),f=w(),d=w(),p=t.map(Wi),x=0,m=0;if(i===$a)for(let g=1;g<p.length;g++)x+=p[g].distanceTo(p[g-1]);for(let g=0;g<p.length;g++){i===$a&&g&&(m+=p[g].distanceTo(p[g-1])),u.copy(p[g]),a.copy(p[Math.max(0,g-1)]),l.copy(p[Math.min(g+1,p.length-1)]),c.subVectors(l,a).normalize(),(!g||Math.abs(o.dot(c))>.995)&&o.copy(Math.abs(c.y)<.87?Bt:Tt),h.crossVectors(c,o).normalize(),o.crossVectors(h,c).normalize();let v=typeof e=="function"?e(g,p.length):e,b=this.v.length/3;for(let _=0;_<n;_++){let M=Pt*_/n;d.copy(o).multiplyScalar(st(M)).addScaledVector(h,G(M)),f.copy(u).addScaledVector(d,v);let A=this.vert(f.toArray(),d.toArray(),i,1,i===$a?m/x:this.station);if(g){let y=b+(_+1)%n;this.idx.push(A-n,y-n,y,A-n,y,A)}}if(r&&(!g||g===p.length-1))for(let _=1;_<n-1;_++)this.idx.push(b,b+(g?_:_+1),b+(g?_+1:_))}return this}rod(t,e,i,n=D,r=10){return this.line([t,e],i,n,r)}ball(t,e,i,n,r=n,o=n,a=D,l=24,c=Math.round(l*.6)){this.id=this.rng();for(let h=0;h<=c;h++){let u=J*h/c,f=-st(u),d=G(u);for(let p=0;p<l;p++){let x=Pt*p/l,m=G(x)*d,g=st(x)*d,v=this.vert([t+n*m,e+r*f,i+o*g],Fh([m/n,f/r,g/o]),a);if(h){let b=p===l-1?v+1-l:v+1;this.idx.push(v-l,b-l,b,v-l,b,v)}}}return this}arch(t,e,i,n,r,o,a=0,l=J,c=ht,h=24){this.id=this.rng();let u=(f,d,p)=>[t+st(d)*f,e+G(d)*f,i+p*o*.5];for(let f=0;f<h;f++){let d=a+(l-a)*f/h,p=a+(l-a)*(f+1)/h,x=u(n,d,1),m=u(n,p,1),g=u(r,p,1),v=u(r,d,1),b=u(n,d,-1),_=u(r,d,-1),M=u(n,p,-1),A=u(r,p,-1);this.quad(x,v,g,m,c),this.quad(b,M,A,_,c),this.quad(b,x,m,M,c),this.quad(v,_,A,g,c),f===0&&this.quad(b,_,v,x,c),f===h-1&&this.quad(m,g,A,M,c)}return this}ring(t,e,i,n,r,o=D,a=64,l=6,c=0,h=Pt){return this.line(Array.from({length:a+1},(u,f)=>[t+n*G(c+(h-c)*f/a),e,i+n*st(c+(h-c)*f/a)]),r,o,l,!1)}geometry(){let t=new qe;return t.setIndex(this.idx),t.setAttribute("position",new Be(this.v,3)),t.setAttribute("normal",new Be(this.n,3)),t.setAttribute("aStyle",new Be(this.style,4)),t.computeBoundingSphere(),t}mesh(t){return new pe(this.geometry(),t)}};function jt(s,t,e,{range:i=0,cast:n=!0,group:r=s.scene,material:o=s.mat,order:a=0}={}){let l=new on(t.split("").reduce((h,u)=>h*31+u.charCodeAt(0)|0,0));if(e(l),!l.idx.length)return;let c=l.mesh(o);return c.name=t,c.renderOrder=a,c.userData.range=i,c.userData.cast=n,c.userData.stonework=n||/^(Bookmatched door|Occluded order|Weighing spindle)/.test(t),r.add(c),i&&s.small.push(c),c}var ff=`
uniform sampler2D uCirrus;
uniform vec3 uLantern;
uniform float uHinge;
float cloudAt(vec2 p){
 float a=uTime*.010471975512;
 vec2 advect=vec2(uTime/600.,.038*sin(a*2.));
 vec2 st=p*.00623+vec2(.23,.377);
 vec2 r=vec2(cos(a),sin(a))*.029;
 vec2 uv=st+advect;
 // The dome itself is clamped at the poles; repeat its longitude
 // once while drifting the smaller basalt-noise sheet twice.
 float soft=texture2D(uCirrus,vec2(uv.x,.424+.244*sin(uv.y*3.6))).r;
 float change=texture2D(uStrata,st*1.578+2.*advect+r).r;
 float band=.5+.5*sin(p.x*.228-p.y*.161+3.*a+.74*sin(a*4.+p.y*.061));
 return smoothstep(.369,.807,soft*.51+change*.37+band*.205);
}
float sunshine(vec3 p){
 vec2 hit=p.xz+uSun.xz*((43.-p.y)/max(.09,uSun.y));
 return 1.141-.399*cloudAt(hit);
}
// Project the far clerestory through the entrance aperture and both
// moving leaves. cp: case-space across, height, distance into the court.
float cabinetLux(vec3 p){
 if(uWorld!=0.||uHinge<=.03)return 0.;
 vec3 cp=vec3(p.z-2.1,p.y,12.19-p.x);
 if(cp.z<-.011||cp.z>10.42||cp.y>2.781)return 0.;
 vec3 to=uLantern-cp;
 vec2 sill=cp.xy-to.xy*(cp.z/to.z);
 float w=.013+.029*cp.z;
 float limit=.909*(1.-cos(uHinge))-.042*sin(uHinge);
 vec2 tips=cp.xy-to.xy*((cp.z+.909*sin(uHinge))/to.z);
 float edge=min(min(.903-abs(sill.x),limit-abs(tips.x)),min(sill.y-.022,2.629-sill.y));
 float slit=smoothstep(-w,w,edge);
 // The blade is divided by a real pair of brass muntins. The
 // penumbra grows with the distance from the projecting door.
 float bars=smoothstep(.009,.032+w*.51,abs(abs(sill.x)-.552));
 return slit*(.728+.272*bars)*(.47+.53*smoothstep(.099,.861,uHinge));
}`,Iy=`
uniform float uTime,uWorld;
uniform mat4 uShadowVP;
uniform highp sampler2DShadow uSunDepth;
uniform vec4 uCut,uCut2;
uniform vec3 uSun;
uniform sampler2D uStrata;
uniform float uDensity,uPixels;
attribute vec3 aDrift;
varying float alpha;
varying vec3 tint;
`+ff+`
void main(){
 float t=uTime*.010471975512;
 float a=6.283185307*aDrift.x;
 float w=4.+floor(aDrift.y*5.);
 vec3 q=position+vec3(.24*sin(w*t+a)+.09*cos(21.*t-a),.391*cos((w+1.)*t+a)+.08*sin(17.*t+3.*a),.217*cos(w*t+a*2.));
 vec4 p=vec4(q,1.);
 vec4 eye=viewMatrix*p;
 gl_Position=projectionMatrix*eye;
 alpha=0.;tint=vec3(1.,.889,.682);gl_PointSize=1.;
 if(-eye.z<.185||-eye.z>20.||dot(uCut,p)<0.||dot(uCut2,p)<0.)return;
 vec3 u=(uShadowVP*p).xyz*.5+.5;
 float hit=0.;
 if(all(greaterThan(u,vec3(0.)))&&all(lessThan(u,vec3(1.))))hit=texture(uSunDepth,u);
 float amber=cabinetLux(q);
 float lit=max(amber,hit);
 if(lit<.42)return;
 float d=length(eye.xyz);
 float scale=(.00075+.0028*aDrift.z*aDrift.z)*uPixels/max(.32,d);
 gl_PointSize=clamp(1.18+scale,1.1,5.13);
 float fall=smoothstep(.285,1.4,d)*(1.-smoothstep(6.2,16.2,d));
 vec3 v=normalize(q-cameraPosition);
 float flash=pow(max(0.,cos(10.*a+t*(28.+floor(aDrift.z*24.)))),12.);
 alpha=fall*lit*uDensity*(.111+.119*flash+.126*max(0.,dot(v,uSun)))*min(1.,.46+scale);
 tint=mix(tint,vec3(1.,.726,.375),amber*.61);
}`,Ly=`
varying float alpha;
varying vec3 tint;
void main(){
 vec2 p=gl_PointCoord-.5;
 float a=alpha*(1.-smoothstep(.003,.237,dot(p,p)));
 if(a<.006)discard;
 gl_FragColor=vec4(tint,a);
}`,_m={C:[12.07,14.13,14.18,1760],N:[12.31,17.2,38.47,3030],O:[9.81,12.1,9.81,780],E:[9.92,10.2,14.3,1012],G:[10.67,15.4,10.04,1060]};function Dy(s){if(!_m[s.id]||s.motes)return;let[t,e,i,n]=_m[s.id],r=ye(18737+s.id.charCodeAt(0)),o=[],a=[];for(let u=0;u<n;u++){let f=w((2*r()-1)*t,.56+e*r(),(2*r()-1)*i);s.id==="C"&&u%4===0&&f.set(5.6+6.49*r(),.24+2.434*r(),.03+r()*3.2),s.id==="C"&&u%4===1&&f.set(r()*7.2-3.18,.52+11.24*r(),-5.94+6.2*r()),o.push(...f.toArray()),a.push(r(),r(),r())}let l=new qe;l.setAttribute("position",new Be(o,3)),l.setAttribute("aDrift",new Be(a,3));let c=new ae({uniforms:s.u,vertexShader:Iy,fragmentShader:Ly,transparent:!0,depthWrite:!1,blending:Ia}),h=s.motes=new _a(l,c);h.name="Sunlit lint • shadow tested",h.renderOrder=109,h.userData.cast=!1,h.visible=!1,s.scene.add(h)}function bm(s,t){let e=t.keyhole,i=s.N,r=w(-.863,6.822,8.838).clone().applyMatrix4(e.m),o=e.point(r).applyMatrix4(t.cabinet.inv);s.C.u.uLantern.value.copy(o),jt(i,"Clerestory of the opening • paired louvres",a=>{a.orient(r,e.q,()=>{for(let l of[-1,1])a.rod([l*.817,.16,0],[l*.817,19.121,0],.017,B,10),a.box(l*.82,0,0,.074,.939,.203,B,.007),a.box(0,l*.438,0,1.74,.061,.239,D,.007),a.box(l*.479,0,-.117,.013,.849,.018,B,.002);a.box(0,0,.087,1.713,.878,.098,mt,.004),a.box(0,0,.023,1.571,.818,.04,vm,.006);for(let l=-2;l<=2;l++)a.box(0,l*.138,-.048,1.59,.013,.083,D,.003)})}),jt(s.C,"Four hours of stone • threshold register",a=>{for(let c=0;c<6;c++){let h=11.594-.941*c;a.box(h,-.033,2.085,.937,.077,1.491,dt,.004);for(let u of[-1,1])a.box(h,.006,2.085+.749*u,.936,.004,.012,D,.001),a.box(h,.006,2.085+.679*u,.934,.003,.005,B,.001),a.drum(h-.414,.005,2.085+u*.713,.014,.003,qt,.001,20);for(let u=-4;u<=4;u++){let f=u?.039:.093;a.box(h+u*.0941,.006,2.085-.68+f*.5,u?.003:.006,.002,f,D)}}});for(let a of Object.values(s))Dy(a)}var Mm=`
uniform sampler2D image,priorLux;
uniform float deltaLux;
void main(){
 float sum=0.,weight=0.;
 for(int y=0;y<6;y++)for(int x=0;x<8;x++){
   vec2 uv=(vec2(float(x),float(y))+vec2(.5))/vec2(8.,6.);
   vec2 p=uv-.5;
   float w=1./(1.+5.4*dot(p,p));
   vec3 s=texture2D(image,uv).rgb;
   float v=dot(s,vec3(.2126,.7152,.0722));
   sum+=w*log(max(.087,v));weight+=w;
 }
 float meter=exp(sum/weight);
 float need=clamp(log(.439/(meter+.013))*.433,-.214,.249);
 vec2 hist=texture2D(priorLux,vec2(.5)).rg;
 float prev=(hist.x+hist.y/255.)-.5;
 float amount=1.-exp(-max(0.,deltaLux)*(need<prev?1.63:.567));
 float k=deltaLux<0.?need:mix(prev,need,amount);
 float u=(k+.5)*255.;
 gl_FragColor=vec4(floor(u)/255.,fract(u),meter,1.);
}`;var Bh=`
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
`,Sm=`
uniform vec4 uDrop[4];
vec3 packet(vec2 off,float age,float amp){
 float r=length(off)+.0001,x=r-1.24*age;
 if(x>.65+age*.221||x< -1.17-age*.231)return vec3(0.);
 float m=(x+.112)/(.15+age*.084),n=(x+.43)/(.18+age*.092);
 float damp=amp/(.82+r*.62);
 float a=exp(-m*m),b=.51*exp(-n*n);
 float f=x*32.-age*3.8,g=x*43.+.7;
 return damp*vec3(off/r*(a*sin(f)+b*sin(g)),a*cos(f)/32.+b*cos(g)/43.);
}
vec3 swell(vec2 p){
 vec3 wsum=vec3(0.);
 const vec2 width=vec2(6.704,10.128);
 for(int j=0;j<4;j++){
  vec4 w=uDrop[j];float age=w.z;
  if(age<0.||age>8.)continue;
  float amp=exp(-age*.296)*smoothstep(0.,.033,age)*(1.-smoothstep(6.,8.,age))*w.w*.082;
  vec2 d=p-w.xy,c=p+w.xy;
  wsum+=packet(d,age,amp);
  vec2 wall=width-abs(c);
  float reach=1.462*age+.65;
  if(wall.x<reach){
   wsum+=packet(vec2(c.x-width.x,d.y),age,amp*.74);
   wsum+=packet(vec2(c.x+width.x,d.y),age,amp*.74);
  }
  if(wall.y<reach){
   wsum+=packet(vec2(d.x,c.y-width.y),age,amp*.69);
   wsum+=packet(vec2(d.x,c.y+width.y),age,amp*.69);
  }
  if(dot(wall,wall)<reach*reach){
   wsum+=packet(c-width,age,amp*.451);
   wsum+=packet(c+width,age,amp*.451);
   wsum+=packet(c+vec2(width.x,-width.y),age,amp*.451);
   wsum+=packet(c-vec2(width.x,-width.y),age,amp*.451);
  }
 }
 return wsum;
}
`,el=Sm+`
uniform vec4 uCut,uCut2;
uniform vec3 uSun,uBall;
uniform mat3 uBallInv;
uniform float uTime,uWorld,uQuality,uReach,uExposure,uDust,uDoor;
#ifdef WING
uniform vec4 uWing;
uniform mat4 uToCase;
#endif
uniform sampler2D uStrata,uGrit,uMirror;
uniform samplerCube uEnv,uLens,uLive;
uniform vec4 uProbe;
uniform vec3 uBoxLo,uBoxHi;
uniform mat4 uMirrorVP,uShadowVP;
${Nh}
uniform highp sampler2DShadow uSunDepth;
uniform float uTexel,uHasShadow,uHasEnv,uHasMirror;
uniform vec3 uShore;
uniform float uTrace;
uniform vec3 uSource;
`+ff+`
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
  if(uProbe.w>.001){
   // Intersect the reflected ray with the enclosing slab, then sample
   // relative to the local probe, not an infinitely distant skydome.
   vec3 t=max((uBoxLo-p)/(R+vec3(.000012)),(uBoxHi-p)/(R+vec3(.000012)));
   float reach=max(0.,min(t.x,min(t.y,t.z)));
   vec3 d=mix(R,p+R*reach-uProbe.xyz,smoothstep(.08,.68,reach));
   float near=1.-smoothstep(1.18,8.95,distance(p,uProbe.xyz));
   vec3 live=textureLod(uLive,d,.28+rough*5.31).rgb;
   e=mix(e,live,uProbe.w*near);
  }
  c=e*e*(.251+1.73*e*e*e)+c*.105;
 }
 // A family of bright clerestory panels reflected at grazing angles.
 float slit=1.-smoothstep(.36,.49,abs(fract((R.z+.01*p.z)/(abs(R.x)+.16)*3.)-.5));
 c+=vec3(.94,.851,.657)*.203*slit*smoothstep(.33,.47,R.y)*(1.-smoothstep(.7,.8,R.y));
 return c;
}
bool outside(vec3 p){return dot(uCut,vec4(p,1.))<-.0005||dot(uCut2,vec4(p,1.))<-.0005;}
vec2 ripples(vec2 p){return swell(p).xy;}
`,kh=`
varying vec3 vP,vN,vAnchor,vAxis;
varying vec4 vStyle;
`+el+`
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
 #ifdef LAPIS
 // A spun shell has continuous stock. Never switch from box X to box Z
 // grain on a highlight as it travels around the equator.
 if(k==2.){
   vec3 shell=normalize(P);
   uv=vec2(.111*shell.x+.093*shell.z,.115*asin(clamp(shell.y,-.99999,.99999)));
 }
 #endif
 float rock=k==1.||k==7.||k==10.||k==12.?1.:0.;
 // +32 is a silversmith's batch. Quietly retire details between
 // sixteen and a few screen samples, separately for every virtual eye.
 if(k>31.5&&k<63.5){
  k-=32.;
  float d=dist/uLod;
  if(d>.59){
   float rank=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(smoothstep(.59,1.,d)>rank)discard;
  }
 }
 bool metal=k==67.||k==68.||k==21.||k==2.||k==3.||k==6.||k==11.||k==17.||k==18.;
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
 float crystalLight=0.;
 vec3 grainAxis=vec3(0.);
 float brushed=0.;
 if(k==5.)albedo=vec3(.858,.79,.652);
 if(k==0.||k==5.){
  albedo*=.935+(stone.r-.5)*.382+modulate*.17+.094*grit-.4*voids+seed*.101;
  albedo+=vec3(.04,.017,-.02)*(stone.b-.5);
  r+=modulate*.23;
  if(dist<2.87){
    // Two pore populations: open ochre inclusions and the tiny white
    // crystal walls of a split pore. Mip-filter both before obliquity.
    vec3 chalk=texture2D(uGrit,uv*8.34+seed*.84).rgb;
    float hole=smoothstep(.619,.89,1.-chalk.r+.263*voids);
    float shell=smoothstep(.722,.92,chalk.b+.148*micro.r);
    float hollow=close*hole;
    h+=close*(shell*.000037-hole*.000207);
    albedo*=1.-.307*hollow;
    albedo+=vec3(.117,.111,.091)*shell*close;
    r+=.102*hollow;
  }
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
  if((k==1.||k==7.)&&dist<5.64){
    // Polished rind over three inclusions, sampled along the refracted
    // sight line. The spar beneath a moving eye shears against the outer
    // vein; it does not float on the specular normal.
    vec3 ray=refract(v,N,.629);
    vec3 span=ray/max(.311,abs(dot(ray,N)));
    vec2 slope=an.y>max(an.x,an.z)?span.xz:vec2(dot(span,T),span.y);
    float fading=1.-smoothstep(1.87,5.64,dist);
    vec2 face=uv*1.021+seed*vec2(.156,.094);
    float cover=0.,porcelain=0.;
    for(int j=0;j<3;j++){
      float f=float(j);
      vec2 st=face+(.0017+.00547*f)*slope+vec2(.0011,-.0023)*f;
      vec3 inclusion=texture2D(uStrata,st).rgb;
      float hair=pow(sat((inclusion.g-.255)*1.546),2.36);
      float layer=exp(-.76*f)*(1.-cover*.561);
      porcelain+=hair*layer;cover+=hair*.34;
    }
    vec2 fracture=uv*13.71+seed*.732;
    vec3 mica=texture2D(uGrit,fracture+slope*.041).rgb;
    float shard=pow(sat((mica.b-.637)*3.074),4.1);
    crystalLight=(.133*porcelain+.062*shard*close)*fading;
    albedo+=vec3(.17,.173,.166)*porcelain*fading+
       vec3(.067,.059,.039)*shard*close*(.33+vein);
    h+=.000031*fading*porcelain;
  }
  r=k==10.?.59:k==7.?.221:.268;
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
 if(k==64.){
   // Actual water caps on a moving sphere. Split the refracted ray at
   // its brass substrate; a warm transmitted lobe and cool silhouette.
   vec3 R=reflect(v,N),t=refract(v,N,.751);
   float f=.025+.975*pow(1.-sat(dot(-v,N)),4.1);
   vec3 room=reflected(vP,R,.017);
   vec3 tinge=vec3(.311,.163,.041)*(.53+.97*sat(dot(-t,N)));
   float arc=pow(sat(dot(R,normalize(vec3(-.39,.84,.431)))),73.);
   float point=pow(sat(dot(R,uSun)),214.)*sunShadow(vP,N);
   vec3 cap=mix(tinge,room*2.16+vec3(.14,.201,.223),.33+.67*f);
   cap+=vec3(1.81,1.831,1.74)*arc+sunColor*point*6.;
   gl_FragColor=vec4(display(cap),1.);return;
 }
 if(k==65.||k==66.){
   vec2 uv2=vec2(P.x-.23*P.y,P.y+P.z*.83+.079*P.x);
   vec3 lode=texture2D(uStrata,uv2*12.613).rgb;
   vec3 dust=texture2D(uGrit,uv2*28.413).rgb;
   float ring=sin(92.*uv2.x+316.*uv2.y+5.338*lode.b+1.061*dust.r);
   float lint=sat(.327+.318*ring+.34*lode.r+.187*grit);
   vec3 dark=mix(vec3(.039,.043,.044),vec3(.157,.142,.123),lint);
   vec3 white=mix(vec3(.486,.447,.352),vec3(.973,.936,.841),lint);
   albedo=k==66.?white:dark;
   h=lode.b*.00025+dust.g*.000094-voids*.00022;
   r=k==66.?.268+.126*dust.g:.531+.221*lode.b;
   spec=k==66.?.091:.06;
   crystalLight=k==66.?.15+.072*lint:.043*lint;
 }
 if(k==67.){albedo=vec3(.74,.541,.217);r=.178+.133*grain.g;}
 if(k==68.){albedo=vec3(.048,.131,.107)*(.871+grit*.31);r=.57;metallic=.248;}
 if(k==16.){
  // Fractured calcite has rough grains under the honed pale rind.
  float q=micro.b+.46*grit-.54;
  albedo=mix(vec3(.551,.438,.298),vec3(.94,.881,.784),sat(.74+q*1.72+modulate*.88));
  albedo*=1.-.49*voids-.093*sat((.51-grain.g)*8.);
  h=stone.r*.00096+grit*.00039-voids*.00081;
  r=.619+.231*grit;
  crystalLight=.069*(.469+micro.b);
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
 if(metal&&dist<4.85&&k!=11.&&k!=17.&&k!=67.&&k!=68.){
   float interest=1.-smoothstep(1.6,4.85,dist);
   bool turned=vStyle.w>0.&&k!=21.;
   float coordinate=turned?vStyle.w:dot(uv,vec2(.284,.916));
   #ifdef LAPIS
   if(k==2.)coordinate=uv.y+.000014*sin(uv.x*247.);
   #endif
   float phase=coordinate*(turned?13313.7:20704.4);
   vec2 swarf=vec2(dot(uv,vec2(-.926,.377)),coordinate);
   vec3 scratches=texture2D(uGrit,swarf*vec2(1.74,29.114)).rgb;
   float feed=(1.-smoothstep(.51,3.16,fwidth(phase)))*cos(phase+.199*stone.g);
   float crest=(1.-smoothstep(.44,3.37,fwidth(.182*phase)))*cos(.182*phase+1.15*stone.r);
   float cuts=.53*feed+.297*crest+.82*(scratches.b-.49);
   float seat=1.-smoothstep(.69,.979,vStyle.z);
   float tarnish=smoothstep(.412,.832,.629*grain.b+.316*stone.b+.221*micro.g);
   float bloom=interest*sat(.094+seat*.83+(k==6.?.097:0.))*tarnish;
   albedo=mix(albedo*(1.+.066*cuts*interest),vec3(.036,.127,.097)*(.83+.49*scratches.g),bloom);
   metallic*=1.-.683*bloom;
   r+=.287*bloom+interest*(.064*cuts+.071*(scratches.g-.486));
   h+=interest*(.000008*cuts+.000027*bloom);
   vec3 line=dFdx(vP)*dFdy(coordinate)-dFdy(vP)*dFdx(coordinate);
   grainAxis=line/max(1.e-12,length(line));
   brushed=interest*(1.-bloom)*smoothstep(.0,.29,length(grainAxis));
 }
 r=clamp(r,.105,.94);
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
 if(uProbe.w>.01)env=mix(env,reflected(vP,reflect(v,n),r),.523);
 vec3 raw=albedo*illum*(metal?.741:1.09)+fr*env*(.789+.279*inside);
 float hingeGlow=smoothstep(.036,1.553,uHinge);
 raw+=hingeGlow*vec3(1.,.712,.391)*(.056*albedo+.141*fr)*(.47+.53*inside);
 float contact=(.69+.31*smoothstep(0.,.183,.921-abs(cp.x)))*(.72+.28*smoothstep(0.,.225,min(cp.y,2.68-cp.y)));
 gl_FragColor=vec4(display(raw*contact),1.);return;
 #endif
 vec3 R=reflect(v,n);
 float mu=sat(dot(n,-v)),ns=sat(dot(n,uSun));
 float occ=vStyle.z;
 float shade=ns>.0?sunShadow(vP,N):0.;
 float flux=(uWorld==3.?1.:sunshine(vP));
 shade*=flux;
 vec3 indirect=ambient(vP,n)*(.788+.223*flux);
 float transmitted=0.;
 // Fine contact and bounce immediately above the water line.
 if(uWorld==0.){
  // Source and aperture are in different local coordinate systems.
  // The projected slit closes at the tips, not at the door jambs.
  if(uHinge>.03&&vP.x>1.08){
    transmitted=cabinetLux(vP);
    float broad=sin(min(uHinge,1.570796));
    vec3 aim=vec3(9.52,.021,1.78);
    vec3 rel=vP-aim;
    float bounced=broad*broad*max(0.,dot(n,-normalize(rel+vec3(.01,.01,.01))));
    float vault=exp(-.00331*dot(rel,rel));
    float arch=(.32+.68*max(0.,-n.y))*smoothstep(2.1,8.76,vP.y);
    indirect+=vec3(1.,.674,.317)*bounced*(.222*exp(-.0126*dot(rel,rel))+.105*vault*arch);
  }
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
   vec2 st=s+n.xz*.043;
   float trim=smoothstep(.002,.029,min(min(st.x,st.y),min(1.-st.x,1.-st.y)));
   vec3 m=silverAt(st,.36+r*4.23);
   env=mix(env,m*m*(.463+1.21*m*m),trim);
  }
  vec3 f=mix(vec3(spec),albedo,metallic);
  f+= (1.-f)*pow(1.-mu,5.);
  color+=env*f*(1.-r*.54)*(metal?1.22:.813);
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
 if(brushed>.01){
   vec3 bitangent=normalize(cross(n,grainAxis));
   float a=alpha*.672,b=alpha*1.826;
   float l=sq(dot(hn,grainAxis)/a)+sq(dot(hn,bitangent)/b)+ndh*ndh;
   lobe=mix(lobe,1./max(.00001,PI*a*b*l*l),brushed*.81);
 }
 if(crystalLight>.00001){
   float transmission=pow(sat(dot(-v,uSun)),3.)*.61+.183+.28*max(0.,-dot(n,uSun));
   color+=vec3(.916,.866,.756)*crystalLight*(transmission+.277*shade);
 }
 vec3 f0=mix(vec3(spec),albedo,metallic);
 float geometry=1./(4.*max(.073,mix(mu,1.,alpha*.5))*max(.076,mix(ns,1.,alpha*.5)));
 vec3 direct=albedo*(1.-metallic)*ns+f0*min(13.,lobe*geometry*ns);
 color+=direct*sunColor*shade*2.33;
 if(transmitted>.001){
   vec3 source=vec3(12.19-uLantern.z,uLantern.y,2.1+uLantern.x);
   vec3 l=normalize(source-vP);
   float cosi=sat(dot(n,l));
   float NdotH=sat(dot(n,normalize(l-v)));
   float g=cosi*sq(alpha)/max(.0001,PI*sq(1.+(sq(alpha)-1.)*NdotH*NdotH));
   vec3 diffuse=albedo*cosi*mix(1.,.358,metallic);
   vec3 specular=f0*min(6.,g*1.06);
   color+=vec3(1.,.758,.414)*transmitted*(diffuse*2.71+specular)*flux;
 }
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
 #ifndef LAPIS
 occ*=1.-.62*(1.-smoothstep(.069,.299,bd));
 #else
 // Contact occlusion darkens the support rather than the entire
 // moving body. Leave a narrow warmer return from the ball's seat.
 occ*=.818;
 #endif
 if(uWorld==2.&&vP.y<1.04){
  vec3 q=(uGnomonVP*vec4(vP,1.)).xyz*.5+.5;
  if(all(lessThan(abs(q.xy-.5),vec2(.5)))){
   float a=0.;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=texture(uGnomon,q+vec3(float(i),float(j),0.)*.00069);
   float window=1.-smoothstep(5.03,6.18,length(vP.xz));
   color=(color+albedo*window*.69)*(.092+.908*a/9.);
  }
 }
 if(uWorld==0.&&uShore.z>.001&&vP.y<.571){
  vec2 over=max(vec2(0.),abs(vP.xz)-vec2(3.354,5.069));
  float d=length(over);
  if(d<.72&&uShore.y>-.107){
   vec2 pattern=texture2D(uStrata,vP.xz*1.079).gb;
   float peak=max(0.,uShore.y+.095);
   float rim=d-peak*(.813+.31*(pattern.x-.44))-.069*pattern.y;
   float wick=1.-smoothstep(-.02,.065,rim);
   float falloff=1.-smoothstep(uShore.y-.035,uShore.y+.083,vP.y);
   float wet=sat(wick*falloff*uShore.z*(.73+.39*pattern.x));
   float sheen=wet*sat(.78+uShore.x+.212*pattern.y)*(.12+.67*pow(1.-mu,3.));
   vec3 returnLight=reflected(vP,R,.129);
   // On a newly uncovered slab a thin water film lingers in the
   // interlocking joints. It is lost sooner than the capillary stain.
   float seam=texture2D(uGrit,vP.xz*.813).g;
   float film=smoothstep(.376,.95,wet+seam*.24);
   color=color*(1.-wet*(.402+.063*pattern.y))+returnLight*sheen*(.09+.82*film);
   color+=vec3(.088,.081,.053)*exp(-abs(rim)*104.)*falloff*uShore.z;
  }
 }
 color*=occ;
 color+=emission;
 gl_FragColor=vec4(display(atmosphere(color,v,dist)),1.);
}
`,zh=Sm+`
varying vec3 vP,vN;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 float delta=swell(p.xz).z;
 vec2 edge=vec2(3.352,5.064)-abs(p.xz);
 p.y+=delta+.0027*exp(-max(0.,min(edge.x,edge.y))*92.);
 vP=p;vN=vec3(0.,1.,0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`,il=`
varying vec3 vP,vN;
`+el+`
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
 vec3 mirrored=wetSilver(clamp(uv+off,vec2(.002),vec2(.998)));
 float shadow=sunShadow(vP,N)*sunshine(vP);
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
  if(h>0.&&b<0.&&(-b-sqrt(h))<=travel+.0015){
   float t=-b-sqrt(h);
   if(t>=0.){
    vec3 normal=normalize(d+t*ray),q=uBallInv*normal;
    float l=abs(q.y),rings=1.-smoothstep(.016,.037,min(abs(l-.27),abs(l-.20)));
    vec3 brass=mix(vec3(.762,.419,.108),vec3(.024,.027,.022),rings);
    float az=atan(q.x,q.z),ax=abs(fract(az*(3./PI)+.5)-.5)*1.047;
    float r=length(vec2(q.y,ax));
    brass=mix(brass,vec3(.031,.061,.07),1.-smoothstep(.113,.167,r));
    brass=mix(brass,abs(az)<.43?vec3(.812,.834,.713):vec3(.04,.292,.321),1.-smoothstep(.056,.084,r));
    // Follow a second, reflected ray through the interface. The lower
    // hemisphere returns the dark pool bed; shallow rays have total
    // internal reflection rather than a painted gold diffuse lobe.
    vec3 bounce=reflect(ray,normal);
    float exitCone=smoothstep(.644,.69,bounce.y);
    vec3 exitRay=refract(bounce,vec3(0.,-1.,0.),1.333);
    vec3 surface=vec3(.017,.076,.084)+.079*max(.0,bounce.y);
    if(exitCone>.001&&dot(exitRay,exitRay)>.1)
      surface=mix(surface,reflected(uBall,normalize(exitRay),.217)*.914,exitCone);
    float glint=pow(sat(dot(normal,normalize(uSun-ray))),107.);
    float phase=asin(clamp(q.y,-.9999,.9999))*489.;
    float milling=.924+.076*sin(phase)*(1.-smoothstep(.63,3.42,fwidth(phase)));
    float sea=pow(1.-sat(dot(-ray,normal)),4.);
    vec3 col=brass*(.157+.236*sat(dot(normal,uSun))+.071*normal.y)*milling;
    col+=surface*mix(brass,vec3(.982),.09+.68*sea)*1.28;
    col+=glint*sunColor*1.61+brass*(.021+.17*vein);
    bottom=mix(col,vec3(.012,.092,.097),1.-exp(-t*.714));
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
`,wm=`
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
`,Tm=`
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
`,Am=`
varying vec3 dir;
void main(){
 dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=p.xyww;
}
`,Em=`
varying vec3 dir;
`+el+`
void main(){
 vec3 ray=normalize(dir);
 vec2 skyUv=vec2(.5+atan(ray.x,-ray.z)*.159154943,.5+asin(clamp(ray.y,-1.,1.))*.318309886);
 vec3 dome=texture2D(uCirrus,skyUv+vec2(uTime/600.,0.)).rgb;
 vec2 cloudHit=cameraPosition.xz+ray.xz*((43.-cameraPosition.y)/max(.09,ray.y));
 float vapor=cloudAt(cloudHit)*smoothstep(-.06,.23,ray.y);
 dome=mix(dome,vec3(.938,.933,.89),.49*vapor);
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
`;var Cm={C:[[-13.25,-.56,-15.38],[13.21,17.03,15.4]],N:[[-15.11,-.5,-43.39],[15.1,25.92,39.27]],O:[[-11.66,-.5,-11.66],[11.66,17.6,11.66]],E:[[-10.68,-.5,-15.8],[10.68,16.2,15.8]],G:[[-12.13,-.52,-12.17],[12.13,21.3,11.85]],F:[[-25,-16,-32],[25,28,36]]};function Rm(s){return(Cm[s]||[[-3,0,-3],[3,5,3]]).map(e=>w(...e))}var Ny=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Uy=[5,4,0,1,2,3],Vh=class{constructor(t){this.g=t,this.cameras=Ny.map(([e,i,n])=>{let r=new si(-90,1,.053,199);return r.up.set(0,i?0:1,-i),r.lookAt(e,i,n),r}),this.center=w(),this.id=null}free(){this.id&&this.off(this.g.rooms[this.id]),this.target?.dispose(),this.target=null,this.id=null}off(t){t.u.uProbe.value.w=0,t.u.uLive.value=t.env?.texture||null}where(t,e){let i=t.u.uBall.value;if(i.distanceTo(e.position)<7.3&&i.y>-.18&&i.clone().sub(e.position).dot(e.getWorldDirection(w()))>-.142)return{center:i.clone(),group:"lapis"};let r=e.position.clone().addScaledVector(e.getWorldDirection(w()),.384);return t.id==="C"&&r.distanceToSquared(w(12.19,1.31,2.1))<17.81?{center:w(11.618,1.357,2.075),group:"case"}:t.id==="E"&&t.instruments&&r.z>1.65&&r.x>1.18&&r.x<5.6?{center:w(3.52,1.731,2.648),group:"glass"}:t.id==="O"&&r.length()<9.35?{center:w(0,3.12,0),group:"crystal"}:(e.position.distanceTo(r)<.481&&r.lerp(e.position,.812),{center:r,group:"eye"})}update(t,e,i){let n=this.g,r=n.options.level;if(!t.env||!Cm[t.id]||!r||n.options.probes===!1){this.id&&this.off(n.rooms[this.id]),this.id=null;return}let o=[0,80,144,224][r];(!this.target||this.target.width!==o)&&(this.free(),this.target=new ps(o,{generateMipmaps:!0,minFilter:ji}));let{center:a,group:l}=this.where(t,e),c=this.id!==t.id||this.group!==l||this.center.distanceToSquared(a)>9||this.sheet!==i,h=this.id;c&&(h&&this.off(n.rooms[h]),this.id=t.id,this.sheet=i,this.group=l,this.center.copy(a),this.frame=0);let u=l==="lapis"||l==="case"||l==="glass"||l==="crystal",f=r===1?4:u||r===3?1:2;if(!c&&this.frame>=6&&n.pass%f!==0)return;this.off(t);let d=Uy[this.frame%6],p=this.cameras[d],x=this.target;this.center.lerp(a,l==="eye"?.393:.79),p.position.copy(this.center),p.updateMatrixWorld();let m=n.stat;n.stat={views:0,depth:0,passes:0,mirrors:0,pixels:0};let g=[],v=_=>{_.visible&&(_.visible=!1,g.push(_))};if(l==="lapis"||l==="crystal"||l==="glass"){for(let _ of t.scene.children)(l==="lapis"&&_.name.startsWith("Lapis •")||l==="crystal"&&_.userData.crystal)&&v(_);if(l==="glass")for(let _ of t.activeGlass||[])v(_)}n.capture=!0,x.face=d;try{n.frame(t,p,x,0,null,!0,void 0,void 0,i)}finally{n.capture=!1,n.gl.setRenderTarget(null);for(let _ of g)_.visible=!0;m.probe={face:d,group:l,through:n.stat.views,size:o},m.pixels+=n.stat.pixels,m.passes+=n.stat.passes,n.stat=m}this.frame++,t.u.uLive.value=x.texture;let b=nt(5,u?11:9,this.frame)*(u?.912:.692);t.u.uProbe.value.set(this.center.x,this.center.y,this.center.z,b)}};var Fy=[[1,-3],[-1,3],[5,1],[-3,-5],[-5,5],[-7,-1],[3,7],[7,-7]],Oy=[[1,1],[-1,-3],[-3,2],[4,-1],[-5,-2],[2,5],[5,3],[3,-5],[-2,6],[0,-7],[-4,-6],[-6,4],[-8,0],[7,-4],[6,7],[-7,-8]],Pm=`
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
`,Gh=class{constructor(t,e){this.uniforms=e,e.contribution={value:0},e.refine={value:0},e.previous={value:null},e.oldClip={value:new gt},this.prev=new gt,this.current=new gt,this.lastQ=new We,this.lastP=w(),this.targets=[0,1].map(()=>new ke(1,1,{depthBuffer:!1,stencilBuffer:!1})),this.source={value:null},this.present=new ae({vertexShader:t,uniforms:{source:this.source},depthTest:!1,depthWrite:!1,fragmentShader:"varying vec2 vUV; uniform sampler2D source; void main(){gl_FragColor=vec4(texture2D(source,vUV).rgb,1.);}"}),this.forget()}forget(){this.steps=0,this.kind="centre",this.chart=null,this.jx=0,this.jy=0}jitter(t,e,i,n="centre"){if((this.kind!==n||n==="centre")&&this.forget(),this.kind=n,n==="centre")return;let r=n==="still",o=r?Oy:Fy,[a,l]=o[this.steps%o.length];this.jx=(a+(r?.5:0))/(8*e),this.jy=(l+(r?.5:0))/(8*i),t.projectionMatrix.elements[8]+=this.jx,t.projectionMatrix.elements[9]+=this.jy,t.projectionMatrixInverse.copy(t.projectionMatrix).invert()}accumulate(t,e,i){let n=this.uniforms;if(n.contribution.value=0,n.refine.value=0,n.previous.value=i.texture,this.kind==="centre")return null;let r=this.steps%2,o=this.targets[r],a=this.targets[1-r];o.setSize(i.width,i.height);let l=this.current.copy(t.projectionMatrix);l.elements[8]-=this.jx,l.elements[9]-=this.jy,l.multiply(t.matrixWorldInverse);let c=this.kind==="still";return n.refine.value=+c,this.steps&&e===this.chart&&a.width===i.width&&a.height===i.height&&t.position.distanceToSquared(this.lastP)<1.6&&t.quaternion.angleTo(this.lastQ)<.27&&(n.oldClip.value.copy(this.prev).multiply(new gt().copy(l).invert()),n.contribution.value=c?this.steps/(1+this.steps):Math.min(.847,this.steps/(1+this.steps)),n.previous.value=a.texture),this.prev.copy(l),this.lastP.copy(t.position),this.lastQ.copy(t.quaternion),this.chart=e,this.steps++,this.source.value=o.texture,o}};var Im=`varying vec2 vUV;
void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,Lm=`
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
`,By=Lm+`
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
`,ky=Lm+`
uniform sampler2D mist,lux;
uniform float eyeResponse;
uniform float uGrade,ao,blur,focus,high,hasMist,pre,historyTarget;
vec3 fc(vec2 uv){return texture2D(image,uv).rgb;}
float sat(float x){return clamp(x,0.,1.);}
${Pm}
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
 // Preserve black, white and highlight headroom. Apply this once,
 // outside portal precorrection, for a single adapting pair of eyes.
 if(eyeResponse>.5){
   vec2 reading=texture2D(lux,vec2(.5)).rg;
   float exposure=reading.x+reading.y/255.-.5;
   c+=exposure*c*max(vec3(0.),1.-c)*1.234;
 }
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
`,nl=class{constructor(){this.hd=new ke(1,1,{depthTexture:new Ri(1,1,di)}),this.low=new ke(1,1,{depthBuffer:!1});let t=this.u={};for(let[i,n]of Object.entries({image:this.hd.texture,depth:this.hd.depthTexture,mist:this.low.texture,px:new ie,lens:new ce,toSun:new gt,sun:w(),sunDepth:null,nearZ:.02,farZ:220,pre:0,historyTarget:0,hasMist:1,volume:1,glow:1,uGrade:1,priorLux:null,lux:null,eyeResponse:1,deltaLux:-1,ao:1,blur:0,focus:4,high:1}))t[i]={value:n};this.temporal=new Gh(Im,t);let e=i=>new ae({uniforms:t,vertexShader:Im,fragmentShader:i,depthWrite:!1,depthTest:!1});this.mist=e(By),this.meter=e(Mm),this.readings=[0,1].map(()=>new ke(1,1,{depthBuffer:!1,minFilter:ii,magFilter:ii})),this.read=0,this.meterReset=!0,this.beauty=e(ky),this.tri=new pe(new Ln(2,2),this.beauty),this.tri.frustumCulled=!1,this.cam=new Nr}resize(t,e){(t!==this.hd.width||e!==this.hd.height)&&this.temporal.forget(),this.hd.setSize(t,e),this.low.setSize(Math.ceil(t/4),Math.ceil(e/4)),this.u.px.value.set(1/t,1/e)}run(t,e,i,n,r=null,o=1){let a=this.u,l=i.projectionMatrix.elements;if(a.lens.value.set(2/l[0],2/l[5],(l[8]-1)/l[0],(l[9]-1)/l[5]),a.nearZ.value=i.near,a.farZ.value=i.far,a.pre.value=+!!r,a.uGrade.value=+n.grade,a.blur.value=n.dof?.49*o:0,a.focus.value=n.focus||4,a.ao.value=n.level>0?.817*o:0,a.high.value=+(n.level>0&&!r),a.hasMist.value=+(!!e.shadow&&(n.bloom&&!r||n.beams)),a.hasMist.value&&(a.sunDepth.value=e.shadow.depthTexture,a.volume.value=n.beams?o*(e.id==="F"?.18:1):0,a.glow.value=n.bloom&&!r?1:0,a.sun.value.copy(e.sun).transformDirection(i.matrixWorldInverse),a.toSun.value.multiplyMatrices(e.u.uShadowVP.value,i.matrixWorld),this.tri.material=this.mist,t.setRenderTarget(this.low),t.render(this.tri,this.cam)),a.eyeResponse.value=+(!r&&n.adaptation!==!1),a.eyeResponse.value){let h=n.lightDt??.016;(this.meterReset||h>0)&&(a.deltaLux.value=this.meterReset?-1:h,a.priorLux.value=this.readings[this.read].texture,this.read^=1,this.tri.material=this.meter,t.setRenderTarget(this.readings[this.read]),t.render(this.tri,this.cam),this.meterReset=!1),a.lux.value=this.readings[this.read].texture}let c=this.temporal.accumulate(i,e.id,this.hd);a.historyTarget.value=+!!c,this.tri.material=this.beauty,t.setRenderTarget(c||r),t.render(this.tri,this.cam),c&&(this.tri.material=this.temporal.present,t.setRenderTarget(r),t.render(this.tri,this.cam))}};var es=1e-7,zy=(s,t)=>s.reduce((e,i,n)=>e+i*t[n],0),df=Array.from({length:4},(s,t)=>[0,1,2,3].map(e=>+(t===e))),Dm=Array.from({length:16},(s,t)=>df.map((e,i)=>t&1<<i?1:-1)),Nm=[];for(let s=0;s<4;s++)for(let t=s+1;t<4;t++)for(let e of[-1,1])for(let i of[-1,1])Nm.push(df.map((n,r)=>Math.SQRT2*(r===s?e:r===t?i:0)));var Um=df.flatMap(s=>[s,s.map(t=>-t)]);function Fm(s,t,e){let i=[],n=[],r=[];for(let o=0;o<t.length;o++)for(let a=0;a<o;a++){let l=t[a].reduce((c,h,u)=>c+(h-t[o][u])**2,0);Math.abs(l-4)<es&&i.push([a,o])}for(let o of e){let a=t.map(c=>zy(o,c)),l=Math.max(...a);n.push(a.flatMap((c,h)=>Math.abs(c-l)<es?[h]:[]))}for(let o=0;o<n.length;o++)for(let a=0;a<o;a++){let l=n[a].filter(h=>n[o].includes(h));if(l.length<3)continue;let c=[l[0]];for(;c.length<l.length;){let h=c.at(-1);c.push(l.find(u=>!c.includes(u)&&i.some(([f,d])=>f===h&&d===u||d===h&&f===u)))}r.push(c)}return{name:s,points:t,edges:i,cells:n,faces:r}}var Vy=Fm("Tesseract",Dm,Um),Gy=Fm("24-cell",Nm,[...Um,...Dm.map(s=>s.map(t=>t*.5))]);function Hy(s,t,e,i){let n=s.slice(),r=st(i),o=G(i);return n[t]=r*s[t]-o*s[e],n[e]=o*s[t]+r*s[e],n}function sl(s,t){let e=s;for(let i=0;i<3;i++)e=Hy(e,i,3,t[i]);return e}function Wy(s,t=3){if(t<=2)throw Error("The eye must be outside the circumsphere.");return w(...s.slice(0,3)).multiplyScalar(t/(t-s[3]))}function qy(s,t,e){let i={p:[],e:[],faces:[]},n=[];function r(c,h){let u=i.p.findIndex(f=>f.distanceToSquared(c)<es*es);return u<0&&(u=i.p.length,i.p.push(c),n.push(new Set)),n[u].add(h),u}for(let[c,h]of s.edges){let u=t[c],f=t[h],d=u[3]-e,p=f[3]-e;if(Math.abs(d)<es&&r(w(...u.slice(0,3)),c),Math.abs(p)<es&&r(w(...f.slice(0,3)),h),d*p<0&&Math.abs(d)>es&&Math.abs(p)>es){let x=-d/(p-d);r(w(_t(u[0],f[0],x),_t(u[1],f[1],x),_t(u[2],f[2],x)),[c,h])}}let o=new Set,a=new Set,l=i.p.reduce((c,h)=>c.add(h),w()).divideScalar(i.p.length||1);for(let c of s.cells){if(c.every(m=>Math.abs(t[m][3]-e)<es))continue;let h=n.flatMap((m,g)=>[...m].some(v=>Array.isArray(v)?v.every(b=>c.includes(b)):c.includes(v))?[g]:[]);if(h.length<3||o.has(h.join()))continue;o.add(h.join());let u=h.reduce((m,g)=>m.add(i.p[g]),w()).divideScalar(h.length),f=i.p[h[0]].clone().sub(u).normalize(),d=w();for(let m of h)if(d.crossVectors(f,i.p[m].clone().sub(u)),d.lengthSq()>es)break;if(d.lengthSq()<=es)continue;d.normalize(),d.dot(u.clone().sub(l))<0&&d.negate();let p=w().crossVectors(d,f),x=m=>{let g=i.p[m].clone().sub(u);return Math.atan2(g.dot(p),g.dot(f))};h.sort((m,g)=>x(m)-x(g)),i.faces.push(h),h.forEach((m,g)=>{let v=h[(g+1)%h.length],b=Math.min(m,v)*1e3+Math.max(m,v);a.has(b)||(a.add(b),i.e.push([m,v]))})}return i}function Om(s){let t=s.solid===24?Gy:Vy,e=t.points.map(o=>sl(o,s.angle)),i=s.slice*Math.max(...e.map(o=>Math.abs(o[3]))),n={p:e.map(o=>Wy(o)),e:t.edges,faces:t.faces},r=qy(t,e,i);return{poly:t,projected:n,sliced:r,pts:e,height:i}}function rl(s){let t=Ce(s,374.5,381,387.35,392.4),e=1-Ce(s,397.5,399.87,400.03,402.5),i=s>=400?24:8,n=s-360,r=i===8?[.47+.095*n,-.3+.058*n,.39+.054*n].map(a=>a*(1-t)):[.32+(n-40)*.102,.94+(n-40)*.067,-.64+(n-40)*.057],o=i===8?Ce(s,388.5,390.5,396.8,398):Ce(s,411,414,431,434);return{solid:i,angle:r,plan:t,mode:o>.998?"section":"projection",section:o,slice:i===8?.76*G((s-390)*.84):.71*G((s-412)*.365),scale:(1.51+.73*t)*Math.max(1e-5,e),spin:!1,labels:!1}}var ol=24,cr=25,oi=26,ks=27,pf=28,Hr=29,hr=30,Bm=31,ur=w(-4.384,0,-1.923),Fo=w(0,0,15.57),Hh=1.826,Wh=3.31,Uo=.0448;function Xy(s,t){return[(s-.5-t)/Uo,(s+.5-t)/Uo]}function qh(s,t){return Math.floor(t+s*Uo+.5)}function Wr(s,t=14,e=0){let i=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,e]].map((n,r)=>{let o=sl(n,s);return[o[0],o[1],o[2],(r===3?1:0)-o[3]/t]});return new gt().fromArray(i.flat())}var Ke=(s,t,e)=>new gt().makeTranslation(s,t,e),al=s=>new gt().makeScale(s,s,s);function ll(s,t,e=s.width,i=s.height){s.base.copy(t),s.m.makeRotationFromQuaternion(s.q).setPosition(t),s.inv.copy(s.m).invert(),s.plane.setFromNormalAndCoplanarPoint(s.n,t),s.center.copy(t).addScaledVector(s.up,i*.5),s.width=e,s.height=i;for(let n=0;n<4;n++)s.corners[n].set((n===1||n===2?.5:-.5)*e,n>1?i:0,0).applyMatrix4(s.m);s.plate&&(s.plate.position.copy(s.center),s.plate.material.uniforms.uSize.value.x=.5*e,s.plate.material.uniforms.uSize.value.y=i)}function lr(s,t){mn(s,t);for(let e of[s,t]){if(e.ratio=e.out.width/e.width,Math.abs(e.ratio-1)<1e-9){e.ratio=1;continue}e.map.copy(e.out.m).multiply(al(e.ratio)).multiply(new gt().makeRotationY(J)).multiply(e.inv)}}function km(s){let{C:t,E:e,G:i}=s,n={};function r(u,f,d,p,x,m=0){let g=n[f]=new Do(u,f,d,p,x,m);return g.enabled=!1,g.addition=!0,g}lr(r(t,"meridian",ur,Hh,Wh),r(e,"dialReturn",Fo,Hh,Wh,J)),lr(r(e,"folio",[2.72,.01,2.18],2.14,3.16),r(e,"frontispiece",[2.72,.03,-13.64],6.42,9.48)),lr(r(e,"chord",[3.54,0,-13.88],5.52,7.32),r(i,"echo",[0,0,11.38],5.52,7.32,J));let o=.234,a=.313,l=62,c=r(t,"inclusion",[-7.254,1.238,-8.62+a/2],o,a,ut(Tt,-ot)),h=new Do(t,"sectionEye",[0,6.18,a*l/2],o*l,a*l,ut(Tt,ot).multiply(ut(Ae,J)));return t.gates.pop(),c.optical=!0,c.passable=!1,c.maxDistance=3.82,lr(c,h),n}function qr(s,t=!0){return s.userData.moving=!0,s.userData.stonework=t,s.matrixAutoUpdate=!1,s.frustumCulled=!1,s}function Ne(s,t){s.matrix.copy(t),s.matrixWorldNeedsUpdate=!0}function fr(s,t,e,i){return s+j(t-s,-e*i,e*i)}var zm=`uniform vec2 uInterval;
`,Yy="if(vP.x<uInterval.x||vP.x>=uInterval.y)discard;",Zy=zm+kh.replace("if(outside(vP))discard;","if(outside(vP))discard;"+Yy).replace("if(k==16.){",`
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
 vec3 color=albedo*indirect`),jy=`
varying float xCoord;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 xCoord=p.x/p.w;
 gl_Position=projectionMatrix*viewMatrix*p;
}`,Jy=zm+"varying float xCoord; void main(){if(xCoord<uInterval.x||xCoord>=uInterval.y)discard;gl_FragColor=vec4(0.);}";function Ky(s,t=-500,e=500){let i=new ie(t,e),n={...s.u,uInterval:{value:i}},r=new ae({uniforms:n,vertexShader:Bh,fragmentShader:Zy,side:Ee}),o=new ae({uniforms:n,vertexShader:jy,fragmentShader:Jy,side:Ee,colorWrite:!1});return{mat:r,depth:o,half:i}}var Bs=class{constructor(t,e){this.r=t,this.index=e,this.members=[],this.active=!0;let i=Ky(t);Object.assign(this,i)}add(t,e){return t.userData.interval=this.half,t.userData.section=this.index,t.userData.depth=this.depth,t.userData.part=!0,e&&(t.userData.xRange=e),this.members.push(t),t}make(t,e,i={}){let n=jt(this.r,t,e,{...i,material:this.mat});if(!n)throw Error(t+": empty masonry");let r=null;if(i.motion)qr(n,i.contact!==!1);else{n.geometry.boundingBox||n.geometry.computeBoundingBox();let o=n.geometry.boundingBox;r=[o.min.x,o.max.x]}return i.contact===!1&&(n.userData.stonework=!1),this.add(n,r)}window(t){let[e,i]=this.index?Xy(this.index,t):[-500,500];this.half.set(e,i),this.active=e<10.8&&i>-10.8}contains(t,e=0){return t-e>=this.half.x&&t+e<this.half.y}sync(){let{x:t,y:e}=this.half;for(let i of this.members){let n=i.userData.xRange;i.visible=this.active&&i.userData.part&&(!n||n[0]<e&&n[1]>=t)}}};function mf(s,t,e,i){if(!t.sectionDepth){t.scene.overrideMaterial=i,s.render(t.scene,e),t.scene.overrideMaterial=null;return}let n=[];t.scene.traverseVisible(r=>{r.isMesh&&(n.push([r,r.material]),r.material=r.userData.depth||i)}),s.render(t.scene,e);for(let[r,o]of n)r.material=o}var gn=new ce(0,0,0,1),On=(s,t,e,i)=>new ce(s,t,e,i),Xh={cx:0,cy:0,sx:1,sy:1},gf=s=>On(s.normal.x,s.normal.y,s.normal.z,s.constant),Vm={C:0,N:1,O:2,F:3,R1:4,R2:4,R3:4,E:5,G:6},xf=class{constructor(t,e){this.id=t,this.dormant=t==="E"||t==="G",this.scene=new xa,this.scene.name=t,this.gates=[],this.solids=[],this.small=[],this.partial=[];let i={C:[-1.085,1,-.43],N:[-.889,1,.353],O:[-.36,1,.22],F:[-.73,1,-.46],E:[-.341,1,.314],G:[.552,1,-.273]};this.sun=w(...i[t]||[.22,1,.1]).normalize(),this.u={};let[n,r]=Rm(t),o={uDoor:0,uHinge:0,uLantern:w(.863,6.822,-8.838),uPixels:1,uDensity:1,uShore:w(ze,ze,0),uMoistTime:0,uGnomon:e.dummyDepth,uGnomonVP:new gt,uBaked:0,uField:null,uMapMin:w(),uMapSize:w(1,1,1),uCell:w(),uTime:0,uWorld:Vm[t],uCut:gn.clone(),uCut2:gn.clone(),uSun:this.sun,uQuality:2,uBall:w(1e4,0,0),uBallInv:new $t,uReach:100,uStrata:e.strata,uGrit:e.grit,uCirrus:e.cirrus,uExposure:t==="F"?.98:t==="E"?.835:t==="G"?.811:1,uDust:t==="N"?.0043:.0027,uMirror:e.dummy,uMirrorVP:new gt,uMirrorUV:On(1,1,0,0),uMirrorFill:new ie(1,1),uHasMirror:0,uEnv:null,uLive:null,uProbe:On(0,0,0,0),uBoxLo:n,uBoxHi:r,uHasEnv:0,uLens:null,uSunDepth:e.dummyDepth,uShadowVP:new gt,uTexel:1/2048,uHasShadow:0,uDrop:[On(0,0,-1,0),On(0,0,-1,0),On(0,0,-1,0),On(0,0,-1,0)],uTrace:-1,uSource:w(),uLod:1,uLamp:0,uRake:w(),uTarget:w(),uRakingDepth:e.dummyDepth,uRakingVP:new gt};for(let[l,c]of Object.entries(o))this.u[l]={value:c};this.mat=new ae({uniforms:this.u,vertexShader:Bh,fragmentShader:kh,side:Ee});let a=this.sky=new pe(new cs(1,1,1),new ae({uniforms:this.u,vertexShader:Am,fragmentShader:Em,side:Pi,depthWrite:!1,depthFunc:Js}));a.name="Atrium light",a.frustumCulled=!1,a.renderOrder=2e4,a.userData.cast=!1,this.scene.add(a),this.flat=t==="C"?ze:0}apertures(){for(let t of this.gates){let e=new Ln(2,2),i=new ae({vertexShader:wm,fragmentShader:Tm,uniforms:{uPrepared:{value:0},uStorage:{value:On(1,1,0,0)},uClipA:{value:gn.clone()},uClipB:{value:gn.clone()},uEye:{value:w()},uRay:{value:new $t},uSize:{value:On(t.width/2,t.height,1,0)},uView:{value:null},uBox:{value:On(0,0,1,1)}},side:Ee,depthWrite:!0,depthTest:!0}),n=t.plate=new pe(e,i);n.position.copy(t.center),n.quaternion.copy(t.q),n.userData.cast=!1,n.frustumCulled=!1,n.name=t.id,n.visible=!1,n.renderOrder=-500,this.scene.add(n)}}pool(){let t=new Ln(6.76,10.18,156,234);t.rotateX(-ot);let e=this.lake=new pe(t,new ae({vertexShader:zh,fragmentShader:il,uniforms:{...this.u,uMirror:{value:this.u.uMirror.value},uHasMirror:{value:0},uMirrorVP:{value:new gt},uMirrorUV:{value:On(1,1,0,0)},uMirrorFill:{value:new ie(1,1)}},side:Ee}));return e.position.y=ze,e.userData.cast=!1,e.name="The pool",this.scene.add(e),e}},Yh=class{constructor(t,e){let i=this.gl=new yh({canvas:t,alpha:!1,antialias:!1,powerPreference:"high-performance",stencil:!1,preserveDrawingBuffer:!1});i.setPixelRatio(1),i.info.autoReset=!1,i.setClearColor(10457985,1),this.post=new nl,this.bridge=new nl,this.bridgeColor=new ke(1,1,{depthBuffer:!1}),this.cam=new si(54,1,.014,260),this.assets=e,this.assets.dummyDepth=new Ri(1,1,di),this.assets.dummyDepth.compareFunction=Ds,this.depthFallback=new ke(1,1,{depthTexture:this.assets.dummyDepth}),i.setRenderTarget(this.depthFallback),i.clear(),i.setRenderTarget(null),this.assets.dummy=new Ir(new Uint8Array([32,27,22,255]),1,1),this.assets.dummy.needsUpdate=!0,this.targets=[],this.mirrors=[],this.rooms={};for(let n in Vm)this.rooms[n]=new xf(n,this.assets);this.shadowMat=new So({side:Ee,colorWrite:!1}),this.options={level:2,grade:!0,beams:!0,bloom:!0,dof:!1,focus:4,lamp:!1},this.size={w:1,h:1},this.pass=0,this.speculum=new Vh(this),this.paving=[-1,1].map(n=>({corners:[w(-4,0,5.67*n),w(4,0,5.67*n),w(4,0,15.45*n),w(-4,0,15.45*n)]})),this.paving.push({corners:[w(6.34,0,1.32),w(12.09,0,1.32),w(12.09,0,2.84),w(6.34,0,2.84)]})}async prepareOptics(){await this.gl.compileAsync(this.rooms.E.scene,this.cam)}resize(t,e){let i=this.options.level<this.lastLevel,n=t<.851*(this.allocatedW||0)||e<.851*(this.allocatedH||0);if(i||n){this.rooms.E.prism?.free(),this.speculum.free();for(let r of[...this.targets,...this.mirrors])r?.dispose();this.targets.length=this.mirrors.length=0,this.bridge.resize(1,1),this.bridgeColor.setSize(1,1);for(let r of this.post.temporal.targets)r.setSize(1,1);this.post.temporal.forget(),this.allocatedW=this.allocatedH=0}this.allocatedW=Math.max(this.allocatedW||0,t),this.allocatedH=Math.max(this.allocatedH||0,e),this.lastLevel=this.options.level,(t!==this.size.w||e!==this.size.h)&&this.gl.setSize(t,e,!1),this.size={w:t,h:e},this.post.resize(t,e)}shade(t,e=!1){let i={C:[3072,40,38,w(0,5,0)],N:[3072,68,99,w(0,7,-2)],O:[2048,32,32,w(0,4,0)],F:[1536,83,83,w(0,4,0)],E:[2560,41,43,w(0,4.74,0)],G:[2048,33,36,w(0,3.45,0)]}[t.id];if(!i||t.dormant)return;let[n,r,o,a]=i,l=Math.min(n,this.gl.capabilities.maxTextureSize,this.smallScreen?2048:4096);if(!t.shadow){let h=new Ri(l,l,di);h.compareFunction=Ds,h.minFilter=Ye,h.magFilter=Ye,t.shadow=new ke(l,l,{depthTexture:h,format:us}),t.sunCam=new Ps(-r/2,r/2,o/2,-o/2,.1,194),t.sunCam.position.copy(a).addScaledVector(t.sun,89),t.sunCam.lookAt(a),t.sunCam.updateMatrixWorld(),t.u.uShadowVP.value.multiplyMatrices(t.sunCam.projectionMatrix,t.sunCam.matrixWorldInverse),t.u.uTexel.value=1/l,t.u.uSunDepth.value=h}let c=[];t.scene.traverse(h=>{h.visible&&(h.userData.cast===!1||h.userData.range)&&(c.push(h),h.visible=!1)}),this.gl.setRenderTarget(t.shadow),mf(this.gl,t,t.sunCam,this.shadowMat),t.u.uHasShadow.value=1;for(let h of c)h.visible=!0;this.gl.setRenderTarget(null)}surroundings(t){if(t.env||t.dormant)return;let e={C:[0,2.45,-1],N:[0,3,-6],O:[0,4.91,0],F:[1,3,1]}[t.id]||[0,1.74,0],i=new ps(t.id.startsWith("R")?64:128,{generateMipmaps:!0,minFilter:ji}),n=new Is(.09,202,i);n.position.set(...e);for(let o of t.gates)o.plate.visible=!1;t.u.uCut.value.copy(gn),t.u.uCut2.value.copy(gn),t.u.uHasMirror.value=0,t.u.uMirror.value=this.assets.dummy;let r=(t.activeGlass||[]).filter(o=>o.visible);for(let o of r)o.visible=!1;n.update(this.gl,t.scene);for(let o of r)o.visible=!0;if(t.env=i,t.u.uEnv.value=i.texture,t.u.uHasEnv.value=1,t.id==="C"){let o=new ps(this.smallScreen?192:384,{generateMipmaps:!0,minFilter:ji}),a=new Is(.036,190,o);a.position.copy(Me),a.position.y+=.121,a.update(this.gl,t.scene),t.lens=o,t.u.uLens.value=o.texture}}init(){for(let t of Object.values(this.rooms))t.apertures();this.rooms.C.pool()}target(t,e,i=!1){let n=i?this.mirrors:this.targets,r=i?this.stat.mirrors++:this.stat.views++,o=h=>Math.max(64,Math.ceil(h/128)*128),a=o(t),l=o(e),c=n[r];return c?(c.width<a||c.height<l)&&c.setSize(Math.max(c.width,a),Math.max(c.height,l)):c=n[r]=new ke(a,l,i?{generateMipmaps:!0,minFilter:ji}:{}),c.usedW=Math.max(32,Math.ceil(t)),c.usedH=Math.max(32,Math.ceil(e)),c.viewport.set(0,0,c.usedW,c.usedH),c.scissor.copy(c.viewport),c.scissorTest=!0,c}allocations(){let t=[this.depthFallback,this.post.hd,this.post.low,...this.post.temporal.targets,...this.post.readings,this.bridge.hd,this.bridge.low,this.bridgeColor,this.conservation,...this.mirrors,...this.targets];for(let e of Object.values(this.rooms))t.push(e.shadow,e.env,e.lens);return t.push(this.instrumentShadow,this.speculum.target),t.filter(Boolean)}contextLost(){this.rooms.E.prism?.free(),this.speculum.free();for(let t of this.allocations())t.dispose();this.post.temporal.forget(),this.post.meterReset=!0,this.bridge.temporal.forget(),this.targets.length=this.mirrors.length=0;for(let t of Object.values(this.rooms)){t.env=t.lens=null,t.u.uHasEnv.value=0,t.u.uEnv.value=t.u.uLens.value=t.u.uLive.value=null;for(let e of[t.u,t.lake?.material.uniforms,t.upper?.material.uniforms])e&&(e.uHasMirror.value=0,e.uMirror.value=this.assets.dummy)}}contextReady(){this.gl.setClearColor(10457985,1),this.gl.setRenderTarget(this.depthFallback),this.gl.clear(),this.gl.setRenderTarget(null);for(let t of Object.values(this.rooms))this.shade(t);for(let t of Object.values(this.rooms))this.surroundings(t)}framebufferMiB(){let t=this.allocations(),e=this.rooms.E.prism?.buffer?.image,i=e?e.width*e.height*4:0;for(let n of t){if(!n)continue;let r=n.width*n.height,o=n.texture.format===us?1:4;i+=r*(n.isWebGLCubeRenderTarget?6:1)*(o*(n.texture.generateMipmaps?4/3:1)+(n.depthBuffer?4:0))}return+(i/1048576).toFixed(1)}filled(t,e){let i=new gt().multiplyMatrices(e.inv,t.matrixWorld),n=w().setFromMatrixPosition(i),r=t.projectionMatrix.elements;for(let o of[-1,1])for(let a of[-1,1]){let l=w((o+r[8])/r[0],(a+r[9])/r[5],-1).transformDirection(i);if(l.z>-1e-5)return!1;let c=Math.max(0,-n.z/l.z),h=n.x+l.x*c,u=n.y+l.y*c;if(Math.abs(h)>e.width*.5-.049||u<.062||u>e.height-.047)return!1}return!0}frame(t,e,i,n=0,r=null,o=!1,a=gn,l=gn,c=0){let h=this.options,u=h.level;this.stat.depth=Math.max(this.stat.depth,n),(!t.shadow||t.redrawSun)&&!t.id.startsWith("R")&&(this.shade(t),t.redrawSun=!1),(t.id==="E"||t.id==="G")&&!t.env&&this.surroundings(t);let f=t.u,d=new gt().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p=[],x=i.usedW||i.width,m=i.usedH||i.height;this.stat.pixels+=x*m;let g=o?1:u>=1?4:2,v=u===3?15:u>0?10:6;if(n<g&&this.stat.views<v){for(let E of t.gates){if(!E.enabled||E===r||E.side(e.position)<-1e-8||!E.open||E.maxDistance&&(o||n>0||E.center.distanceTo(e.position)>E.maxDistance)||r&&E.corners.every(N=>r.side(N)<-.001))continue;let R=E.side(e.position)<12e-5&&E.contains(e.position,-1e-4)?Xh:Ja(E,d,x,m);!R||R.sx*R.sy*x*m<20||p.push({g:E,b:R,area:R.sx*R.sy*x*m})}p.sort((E,R)=>R.area-E.area)}for(let E of p){if(this.stat.views>=v)break;let{g:R,b:N}=E,k=R.side(e.position);if(n===0&&!o&&!r&&!R.optical&&E===p[0]&&u>0&&k<1.87&&N.sx*N.sy>.17){let tt=(1-nt(.33,1.87,k))*nt(.17,.69,N.sx*N.sy),W=Dh(e,R,Xh);this.bridge.resize(x,m),this.bridgeColor.setSize(x,m),this.frame(R.out.room,W,this.bridge.hd,0,R.out,!1,gf(R.out.plane),gn,c^R.flip),this.bridge.run(this.gl,R.out.room,W,this.options,this.bridgeColor,tt),E.texture=this.bridgeColor.texture,E.b=Xh,E.lit=tt,this.stat.bridge=!0,this.stat.views++,this.stat.depth=Math.max(this.stat.depth,1);continue}let O=n?.72:u===0?.71:u===1?.9:1,X=Dh(e,R,N),z=this.target(Math.min(x,this.size.w)*N.sx*O,Math.min(m,this.size.h)*N.sy*O);this.frame(R.out.room,X,z,n+1,R.out,o,gf(R.out.plane),gn,c^R.flip),E.texture=z.texture,E.storage=On(z.usedW/z.width,z.usedH/z.height,.5/z.width,.5/z.height)}let b=null,_=null,M=null,A=!o&&e.position.y>t.flat+.01&&(n===0&&(t.id==="C"||u>=2&&["O","E","G","N"].includes(t.id))||t.id==="C"&&n===1&&x*m>(u===3?58e3:178e3)&&u>=1&&this.stat.mirrors<2),y=A&&e.position.y>.036&&p.some(({g:E,texture:R})=>!!R&&E.up.y>.999999&&E.base.y>=0&&this.filled(e,E));if(A&&!y){let E=t.lake?.material.uniforms,R=n===0?t.id==="C"||t.id==="O"?[.34,.46,.65,.9][u]:u===3?.54:.392:.48;b=Uh(this,t,e,t.flat,n,c,x,m,R,E||f,!!E&&u>=2),E&&u>=2&&!n&&e.position.y>.028&&e.position.y<6.21&&this.paving.some(N=>Ja(N,d,x,m))&&this.options.paving!==!1&&(_=Uh(this,t,e,0,0,c,x,m,u===3?.486:.382,f,!1,1,.013),this.stat.pavement=!!_)}if(t.inverted&&!o&&!n&&e.position.y<t.upper.position.y-.01){let E=[.316,.404,.574,.823][u];M=Uh(this,t,e,t.upper.position.y,n,c,x,m,E,t.upper.material.uniforms,!0,-1)}for(let E of t.gates)E.plate.visible=!1;for(let{g:E,b:R,texture:N,lit:k=0,storage:L}of p){if(!N)continue;E.plate.visible=!0;let O=E.plate.material.uniforms;L?O.uStorage.value.copy(L):O.uStorage.value.set(1,1,0,0),O.uPrepared.value=k,O.uView.value=N,O.uBox.value.set(R.cx,R.cy,R.sx,R.sy);let X=new gt().multiplyMatrices(E.inv,e.matrixWorld),z=e.projectionMatrix.elements,tt=new $t().set(1/z[0],0,z[8]/z[0],0,1/z[5],z[9]/z[5],0,0,-1);O.uEye.value.setFromMatrixPosition(X),O.uRay.value.setFromMatrix4(X).multiply(tt);let W=E.m.clone().transpose();O.uClipA.value.copy(a).applyMatrix4(W),O.uClipB.value.copy(l).applyMatrix4(W),O.uSize.value.z=.5-.5*z[10],O.uSize.value.w=.5*z[14]}if(t.lake){t.lake.visible=!o||!!this.capture;let E=t.lake.material.uniforms;E.uMirror.value=b?b.texture:this.assets.dummy,E.uHasMirror.value=b?1:0,u>=2?b=_:(f.uMirrorVP.value.copy(E.uMirrorVP.value),f.uMirrorUV.value.copy(E.uMirrorUV.value),f.uMirrorFill.value.copy(E.uMirrorFill.value))}if(t.upper){t.upper.visible=t.inverted&&!o;let E=t.upper.material.uniforms;E.uMirror.value=M?M.texture:this.assets.dummy,E.uHasMirror.value=M?1:0}f.uCut.value.copy(a),f.uCut2.value.copy(l),f.uMirror.value=b?b.texture:this.assets.dummy,f.uHasMirror.value=b?1:0,f.uQuality.value=u;let S=j(Math.sqrt(m*Math.abs(e.projectionMatrix.elements[5])/2160),.4,1.67)*[.62,.87,1,1.07][u];f.uLod.value=13.4*S;for(let E of t.small){let R=E.geometry.boundingSphere,N=R.center.distanceTo(e.position)-R.radius;E.visible=N<E.userData.range*S}t.motes&&(f.uPixels.value=Math.abs(e.projectionMatrix.elements[5])*m*.5,f.uDensity.value=this.options.gentle?.48:.94,t.motes.visible=!!h.beams&&!o&&u>0&&n<2);for(let E of t.partial)E.onEye?.(e,o,n);e.layers.mask=1|2<<c,this.gl.setRenderTarget(i,i.face||0);let I=t.prism;I&&n===0&&!o&&t.instruments&&I.prepare(x,m,e,u),this.gl.render(t.scene,e),I&&I.stop(),this.stat.passes++}lamp(t,e){for(let d of Object.values(this.rooms))d.u.uLamp.value=0;if(!this.options.lamp)return;let i=t.u,n=e.position,r=e.getWorldDirection(w()),o=n.clone().addScaledVector(r,1.39),a=.856,l=!1;for(let d of t.studies||[]){let p=w(...d.p).add(w(0,d.id==="winch"?1.2:1.104,.04)),x=w().subVectors(p,n),m=x.length(),g=x.normalize().dot(r),v=m<.82?1.5-m*.1:g-.002*m;v>a&&(a=v,o.copy(p),l=d.id==="fossil")}let c=w().copy(r).setY(0);c.lengthSq()<1e-6&&c.set(-1,0,.2),c.normalize().applyAxisAngle(Bt,l?2.149:-.681).setY(l?.37:.291).normalize();let h=this.smallScreen?768:1536;if(!this.conservation){let d=new Ri(h,h,di);d.compareFunction=Ds,d.minFilter=d.magFilter=Ye,this.conservation=new ke(h,h,{depthTexture:d,format:us}),this.lowSun=new Ps(-1.21,1.21,1.21,-1.21,.018,4.13)}let u=this.lowSun;u.position.copy(o).addScaledVector(c,2.05),u.lookAt(o),u.updateMatrixWorld(),i.uRakingVP.value.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse),i.uRake.value.copy(c),i.uTarget.value.copy(o),i.uRakingDepth.value=this.conservation.depthTexture;let f=[];t.scene.traverseVisible(d=>{d.isMesh&&(d.userData.cast===!1&&!d.userData.range||d===t.sky||d.name==="The pool")&&(f.push(d),d.visible=!1)});for(let d of t.small)d.visible=!0;this.gl.setRenderTarget(this.conservation),mf(this.gl,t,u,this.shadowMat),this.gl.setRenderTarget(null);for(let d of f)d.visible=!0;i.uLamp.value=1}draw(t,e="centre"){let i=this.cam,n=this.rooms[t.room],{w:r,h:o}=this.size;i.position.copy(t.p),i.quaternion.copy(t.q),i.aspect=r/o;let a=(t.fov||54)*Math.PI/360;i.fov=360/Math.PI*Math.atan(Math.tan(a)*j(Math.pow(1.68/i.aspect,.59),.95,1.84)),i.near=t.near||.012,i.updateProjectionMatrix(),i.updateMatrixWorld(),this.post.temporal.jitter(i,r,o,e);let l=this.gl;l.info.reset(),this.pass++,this.stat={views:0,depth:0,passes:0,mirrors:0,pixels:0,filter:e},this.lamp(n,i);let c=this.rooms.F;(n.id==="F"||n.id==="O"||n.id==="N")&&c.shadowKey!==c.fourthKey&&(this.pass%2===0||n.id!=="F"||e==="still"||!c.shadowAngles||c.fourthAngles.some((f,d)=>Math.abs(f-c.shadowAngles[d])>.006))&&(this.shade(c,!0),c.shadowKey=c.fourthKey,c.shadowAngles=c.fourthAngles),this.speculum.update(n,i,t.sheet||0),this.options.focus=t.focus||4;let h=n.gates.find(f=>f.open&&f.enabled&&f.side(i.position)>=-1e-8&&!f.optical&&f.side(i.position)<.192&&f.contains(i.position,.046)&&i.position.distanceToSquared(n.u.uBall.value)>.21&&this.filled(i,f));if(h){let f=Dh(i,h,Xh),d=h.out.room;this.frame(d,f,this.post.hd,0,h.out,!1,gf(h.out.plane),gn,t.sheet^h.flip),this.post.run(l,d,f,this.options),this.stat.promoted=h.id,this.stat.views++,this.stat.depth=Math.max(this.stat.depth,1)}else this.frame(n,i,this.post.hd,0,null,!1,gn,gn,t.sheet||0),this.post.run(l,n,i,this.options);let u=l.info;return Object.assign(this.stat,{mp:Math.round(this.stat.pixels*1e-4)*.01,calls:u.render.calls,triangles:u.render.triangles,tex:u.memory.textures,geo:u.memory.geometries,programs:u.programs.length}),this.stat}};var $y={C:[[-13.45,-.14,-15.6],[13.45,18.75,15.6],[62,44,72]],N:[[-16.5,0,-45],[16.5,26,41],[48,40,128]],O:[[-12,0,-12],[12,18,12],[40,32,40]]};async function Gm(s){let t=$y[s.id];if(!t)return;let[e,i,n]=t,[r,o,a]=n,l=new Image;l.src=Ph(s.id+"-light.jpg");try{await l.decode()}catch{return}let c=document.createElement("canvas");c.width=l.width,c.height=l.height;let h=c.getContext("2d",{willReadFrequently:!0});h.drawImage(l,0,0);let u=h.getImageData(0,0,l.width,l.height).data,f=new Uint8Array(r*o*a*8);for(let p=0;p<2*a;p++){let x=p%8*r,m=(p>>3)*o;for(let g=0;g<o;g++){let v=((g+m)*l.width+x)*4;f.set(u.subarray(v,v+r*4),(p*o+g)*r*4)}}let d=new _o(f,r,o,a*2);d.format=pn,d.type=Ji,d.minFilter=d.magFilter=Ye,d.generateMipmaps=!1,d.needsUpdate=!0,s.u.uField.value=d,s.u.uMapMin.value.fromArray(e),s.u.uMapSize.value.fromArray(i).sub(s.u.uMapMin.value),s.u.uCell.value.set(1/r,1/o,1/a),s.u.uBaked.value=1}var Ot=[-1,1];function xn(s,t,e){s.turn(t.m,()=>e(s,t.width,t.height))}function Hm(s,t,e,i,n=.08){s.drum(t,e,i,n,.009,B,.002,24),s.drum(t,e+.008,i,n*.85,.005,D,.001,24);for(let r=0;r<4;r++)s.local(t,e,i,ot*r+.48,()=>{s.drum(n*.66,.013,0,n*.105,.0034,B,7e-4,12),s.local(n*.66,.0164,0,s.rng()*J,()=>s.box(0,0,0,n*.17,5e-4,.002,Ve))})}function ni(s,t,e,i,n,r=60,o=.09,a=D,l=0,c=Pt){for(let h=0;h<r;h++)s.local(t,e,i,l+(c-l)*h/r,()=>{let u=n*o*(h%5?.45:1);s.box(0,0,n-u*.5,h%5?.0028:.005,.0017,u,a)})}function vf(s,t,e,i,n=.91){s.lathe(t,e,i,[[.072,0],[.072,.025],[.053,.044],[.053,.077],[.039,.09],[.032,.18],[.023,n-.162],[.039,n-.14],[.039,n-.1],[.024,n-.08],[.028,n-.04],[.048,n-.026],[.04,n]],B,14),s.drum(t,e+.089,i,.043,.012,D,.002,16),s.drum(t,e+n-.14,i,.044,.014,D,.002,16)}function zs(s,t,e,i=4,n=.91){let r=Wi(t),o=Wi(e);for(let a=0;a<=i;a++){let l=r.clone().lerp(o,a/i);vf(s,l.x,l.y,l.z,n)}for(let[a,l,c]of[[n,.044,D],[n-.105,.013,B],[n*.27,.011,B]])s.rod(r.clone().addScaledVector(Bt,a),o.clone().addScaledVector(Bt,a),l,c,12)}function qi(s,t,e=mt,i=!0){xn(s,t,(n,r,o)=>{let a=r/2;for(let l of Ot)if(n.box(l*(a+.31),o/2,0,.62,o,.76,e,.032),n.box(l*(a+.089),o/2,0,.17,o,.854,e===mt?dt:pt,.011),n.box(l*(a+.016),o/2,0,.032,o,.883,D,.004),n.box(l*(a+.225),o/2,.395,.019,o,.033,D,.003),i){for(let c=0;c<5;c++)n.box(l*(a+.309+c*.052),o/2,.382,.014,o-.42,.026,B);for(let c of[0,o-.21])n.box(l*(a+.398),c+.105,0,.49,.21,.878,e,.017);for(let c=0;c<3;c++)n.box(l*(a+.448),.21+.023*c,.424,.32,.01,.13,D,.003)}n.box(0,o+.285,0,r+1.27,.57,.82,e,.024),n.box(0,o+.637,0,r+1.47,.13,.94,e,.012),n.box(0,o+.02,0,r+.076,.04,.89,D,.005),n.box(0,o+.502,.412,r+1.25,.017,.012,D),n.box(0,.003,0,r,.008,.4,B,.002);for(let l of Ot)n.box(0,.008,l*.184,r,.005,.012,D);i&&n.orient([0,o+.29,.424],ut(Tt,ot),()=>{n.drum(0,0,0,.213,.026,B,.008,32),n.ring(0,.026,0,.185,.008,D,44);for(let l=0;l<4;l++)n.local(0,.027,0,l*J/4,()=>n.box(0,0,0,.207,.007,.207,l%2?D:dt,.003));n.ball(0,.04,0,.047,.022,.047,ft,16)})})}function Ge(s,t,e,i,n,r,o=ht,a=36,l=1){let c=n*1.3;s.box(t,e+.13*n,i,c*2,.26*n,c*2,dt,.026),s.box(t,e+.358*n,i,c*1.86,.196*n,c*1.86,o,.019);let h=[[1.22,.45],[1.22,.54],[1.15,.61],[1.11,.64],[1.055,.7],[1.028,.76],[1.028,.84],[1,.88]];s.lathe(t,e,i,h.map(([p,x])=>[p*n,x*n]),o,a),s.drum(t,e+n*.81,i,1.047*n,n*.034,D,.002,a);let u=e+.88*n,f=e+r-1.36*n,d=Math.max(1,Math.floor((f-u)/2.1));for(let p=0;p<d;p++){let x=p/d,m=(p+1)/d,g=(f-u)/d,v=l===0?0:.004,b=n*(1-x*.095),_=n*(1-m*.095);s.lathe(t,u+g*p,i,[[b-v,0],[b,v],[_,g-v],[_-v,g]],o,a),p&&s.lathe(t,u+g*p,i,[[b-v,-.003],[b-v,.003]],Ve,a)}s.lathe(t,f,i,[[.905,0],[.95,.038],[.95,.123],[.92,.145],[.92,.33],[1.01,.365],[1.095,.53],[1.29,.76],[1.31,.8],[1.31,.91]].map(([p,x])=>[p*n,x*n]),o,a),s.drum(t,f+.259*n,i,.93*n,.049*n,B,.003,a),s.box(t,e+r-.345*n,i,2.69*n,.24*n,2.69*n,o,.018),s.box(t,e+r-.105*n,i,2.86*n,.21*n,2.86*n,o,.018)}function Si(s,t,e,i,n,r=.9,o=.53,a=ht,l=19){s.arch(t,e,i,n+.036,n+o-.016,r-.056,0,J,Ve,32);for(let c=0;c<l;c++){let h=c===(l-1)/2;s.arch(t,e,i,n-(h?.04:0),n+o+(h?.12:0),r+(h?.12:0),J*c/l+.002,J*(c+1)/l-.002,h?pt:a,Math.max(2,Math.ceil(42/l)))}for(let c of Ot)s.arch(t,e,i+c*r*.48,n+o+.006,n+o+.111,.155,0,J,a,48)}function wi(s,t,e,i,n,r,o,a,l=ht,c=.012,h=!0){let u=Math.max(1,Math.round((e-t)/o)),f=Math.max(1,Math.round((n-i)/a)),d=(e-t)/u,p=(n-i)/f;h&&s.box((t+e)*.5,r-.135,(i+n)*.5,e-t,.224,n-i,Ve);for(let x=0;x<u;x++)for(let m=0;m<f;m++)s.box(t+d*(x+.5),r-.068,i+p*(m+.5),d-.005,.136,p-.005,typeof l=="function"?l(x,m):l,c)}function Li(s,t,e,i,n,r=D){for(let[o,a]of[[1,.012],[.968,.004],[.846,.008],[.32,.012]])s.ring(t,e,i,n*o,a,r,80,5);ni(s,t,e,i,n*.95,96,.09,r);for(let o=0;o<16;o++)s.local(t,e+.003,i,o*J/8,()=>{let a=n*(o%2?.46:.814);s.tri([0,0,0],[-n*.052,0,n*.2],[0,0,a],B,[0,1,0]),s.tri([0,0,0],[0,0,a],[n*.052,0,n*.2],r,[0,1,0])})}var Qy=65,yf=66,t_=67,cl=68;function e_(s,t,e,i,n,r){let o=w(.831+.11*n(),.148,.427).cross(e).normalize(),a=w().crossVectors(o,e),l=t.clone().addScaledVector(e,-i*.29),c=l.clone().addScaledVector(e,i*(.75+.846*n())).addScaledVector(o,i*.37),h=(u,f)=>{let d=u*Pt/5;return(f?c:l).clone().addScaledVector(o,i*st(d)*(f?.593:1.02)).addScaledVector(a,i*G(d)*(f?.671:1.07)).toArray()};s.id=n();for(let u=0;u<5;u++)s.quad(h(u,0),h(u+1,0),h(u+1,1),h(u,1),r),s.tri(h(u,1),h(u+1,1),c.toArray(),u===1?yf:r)}function Oo(s,t,e,i,n,r,o,a,l=pt,c=1){let h=ye(817*a+317),u=o,f=n*.5,d=[],p=n*(h()*.55-.28);for(let b=0;b<6;b++)d.push([b?(h()-.5)*n*.941:p,(b?.009+.04*h():.072+.026*h())*c,(b?.002+.013*h():.029+.015*h())*c,13*h()]);let x=new Set([-f,f]);for(let[b,_]of d)for(let M=-14;M<=14;M++)x.add(j(b+_*M/12,-f,f));let m=[...x].sort((b,_)=>b-_).filter((b,_,M)=>!_||b-M[_-1]>35e-6),g=l===dt||l===mt,v=(b,_)=>{let M=0;for(let[A,y,S,I]of d){let E=(b-A+.29*_*S)/y;if(Math.abs(E)>1.18)continue;let R=1-.202*Math.abs(G(E*6.27+I))+.076*st(E*35+_*4+I);M=Math.max(M,S*R*nt(1.06,.257,Math.abs(E)))}return j(M,0,o*.649)};s.local(t,e,i,0,()=>{let b=null,_=0,M=[0,.056,.15,.225,.307,.449,.557,.634,.697,.773,.884,.971,1],A=ye(51+a),y=h(),S=g?mt:Fn;for(let I of m){let E=M.map(R=>{let N=v(I,R),L=69e-5*G(J*R)*(A()-.46)*nt(.001,.013,N),O=.0042+N;return[I,-O*(1-R)**1.082+L,-O*R**1.016+L*.6]});if(b){let R=.5*(I+_);for(let N=0;N<M.length-1;N++){let k=v(R,M[N]),L=b[N],O=E[N],X=E[N+1],z=b[N+1],tt=k>.0034,$=tt?N===3||N===7||N===8?yf:g?Qy:S:l;s.id=tt?.133+.172*(N%4)+.066*h():y,s.station=tt?(g?1:-1)*(M[N]+.01):0;let ct=N===2||N===6?.719:.958;if(s.zone(ct,()=>{h()>.51?(s.tri(L,O,z,$),s.tri(O,X,z,$)):(s.tri(L,O,X,$),s.tri(L,X,z,$))}),k>.006&&N>1&&N<10&&h()>.863){let Ft=h(),Zt=w(...L).lerp(w(...X),Ft),Q=w(...O).sub(w(...L)).cross(w(...z).sub(w(...L))).normalize();Q.y+Q.z<0&&Q.negate(),e_(s,Zt,Q,28e-5+.001074*h()**2,h,h()>.826?t_:yf)}}s.id=y,s.station=0,s.quad(b.at(-1),E.at(-1),[I,0,-r],[_,0,-r],l),s.quad([_,-u,0],[I,-u,0],E[0],b[0],l)}b=E,_=I}s.box(0,-u+.001,-r/2,n,.002,r,l),s.box(0,-u/2,-r+.001,n,u,.002,l);for(let I of[-1,1])s.box(I*(f-.001),-u*.5,-r*.5-.0019,.002,u-.005,r-.004,l);s.station=0})}function Wm(s,t,e,i,n=1,r=0){s.local(t,e,i,r,()=>{s.zone(.672,()=>s.drum(0,-.001*n,0,.0177*n,.0014*n,cl,17e-5*n,22)),s.lathe(0,0,0,[[0,0],[.0164*n,0],[.0164*n,63e-5*n],[.0146*n,.00221*n],[0,.00221*n]],qt,26),s.box(0,.00224*n,0,.0281*n,24e-5*n,.0028*n,Ve,7e-5*n);for(let o of[-1,1])s.box(0,.002293*n,o*.00152*n,.0239*n,23e-5*n,21e-5*n,ft)})}function qm(s,t,e,i,n,r){s.local(t,e,i,0,()=>{let o=[[0,0],[.05,0,B,.61],[.055,.003],[.057,.009],[.057,.016,cl,.624],[.054,.018],[.054,.032],[.058,.033,D],[.06,.036,qt],[.06,.043,B],[.056,.045,cl,.51],[.056,.049,qt],[.058,.051],[.058,.077],[.054,.079,cl,.51],[.054,.082,D],[.06,.083],[.06,.088],[.056,.09,B],[.056,.11],[.051,.116,qt],[.044,.122],[.034,.122,cl,.72],[.033,.117],[.024,.117],[.024,.126,qt],[.019,.129],[0,.129]];s.lathe(0,0,0,o,B,40);for(let a=-4;a<=4;a++)s.local(0,.049,0,a*.108,()=>s.box(0,.008,.0579,.001,a===0?.015:.007,64e-5,a===0?ft:Ve));s.orient([0,.099,.0559],ut(Tt,ot),()=>Wm(s,0,0,0,.469,r*.71+n*1.147));for(let a of[.021,.023,.028,.104,.1057])s.ring(0,a,0,a<.03?.0541:.056,47e-5,D,34,5);s.box(n*.087,.062,.074,.082,.089,.021,B,.004);for(let a of[-1,1])s.orient([n*.104,.061+a*.024,.0844],ut(Tt,ot),()=>Wm(s,0,0,0,.564,r*1.817+a*.824))})}var hl=[[0,-.48],[.51,-.51],[.74,-.35],[.95,-.42],[1.16,-.28],[1.25,-.19],[1.52,-.23],[1.68,-.13],[1.87,-.16],[2.08,.04],[2.4,.1],[2.54,.31],[2.94,.34],[3.21,.21],[3.98,.37],[4.67,.65],[5.1,.53],[5.39,.58],[5.75,.27],[6.2,.2],[6.53,.37],[6.77,.09],[7.36,.25],[8.3,.68],[8.76,.62],[9.12,.39],[9.53,.49],[10,.22]];function Zh(s=hl,t=188,e=.022,i=28,n=.815){let r=ye(i),o=[];for(let c=1;c<s.length;c++){let[h,u]=s[c-1],[f,d]=s[c],p=Math.max(2,Math.round(t*Math.hypot(f-h,d-u)/(s.at(-1)[0]-s[0][0]+1)));for(let x=0;x<p;x++){let m=x/p,g=_t(h,f,m),v=_t(u,d,m)+(x?(r()-.5)*e:0);o.push(w(n*G(v),g,n*st(v)))}}let[a,l]=s.at(-1);return o.push(w(n*G(l),a,n*st(l))),o}function Jh(s,t,e,i,n=10,r=.815){let o=n/10;s.local(t,e,i,0,()=>{s.box(0,.035,0,2.2,.07,2.2,dt,.014),s.drum(0,.07,0,r+.15,.096,dt,.011,80),s.drum(0,.166,0,r+.096,.026,D,.0024,80),s.drum(0,.192,0,r+.062,.075,dt,.009,80);for(let l=0;l<6;l++){let c=.267+l*(n-.267)/6,h=.267+(l+1)*(n-.267)/6;s.lathe(0,c,0,[[r-.004,0],[r,.006],[r,h-c-.006],[r-.004,h-c-.001]],mt,96),l&&s.lathe(0,c-.008,0,[[r-.004,0],[r-.004,.015]],B,96)}let a=[[hl,.029,31],[[[1.52,-.23],[1.71,-.44],[1.745,-.59],[1.88,-.89],[1.85,-1.17],[2.02,-1.36],[2.2,-1.84],[2.32,-1.91],[2.38,-2.07],[2.46,-2.45],[2.7,-2.69],[2.82,-2.94],[2.73,-3.3],[2.79,-3.7],[3.04,-4]],.019,44],[[[1.74,-.59],[1.93,-.64],[2.016,-.81],[2.247,-.75],[2.308,-.79]],.008,5],[[[2.46,-2.45],[2.69,-2.4],[2.81,-2.53],[2.99,-2.42]],.009,19],[[[2.54,.31],[2.64,.58],[2.8,.64],[3.24,.98],[3.44,1.37],[3.51,1.4],[3.91,2.5],[4.25,2.73]],.013,26],[[[6.77,.09],[6.97,-.38],[7.3,-.49],[7.68,-1.02],[7.93,-1.16],[8.44,-2.22]],.019,24],[[[1.16,-.28],[1.18,-.12],[1.24,-.1],[1.26,.018],[1.31,.05]],.004,1]];for(let[l,c,h]of a){let u=Zh(l,l===hl?437:159,l===hl?.014:.009,h,r).map(M=>w(M.x,M.y*o,M.z)),f=ye(h+31),d=[],p=[];for(let M=1;M<u.length;M++){let A=u[M-1],y=u[M],S=Math.max(1,Math.ceil(A.distanceTo(y)/.0069));for(let I=0;I<S;I++){let E=A.clone().lerp(y,I/S);I&&E.applyAxisAngle(Bt,(f()-.5)*.0025),p.push(E)}}p.push(u.at(-1));let x=[-1.137,-1.028,-.943,-.852,-.692,-.468,-.182,.173,.386,.659,.848,.955,1.024,1.142],m=[.09,.156,.331,.586,.771,.884,.959,1,.936,.781,.538,.316,.169,.077],g=1;for(let M=0;M<p.length;M++){let A=p[M],y=w(A.x,0,A.z).normalize(),S=p[Math.min(p.length-1,M+3)].clone().sub(p[Math.max(0,M-3)]).normalize(),I=w().crossVectors(S,y).normalize(),E=M/(p.length-1),R=l===hl?1:1-.864*E;g=_t(g,.66+.6*f(),.169);let N=c*(.793+.077*st(M*.207)+.071*st(M*.084)+.07*f())*R*g,k=.0012+N*(.134+.021*f()),L=x.map((O,X)=>{let z=r+32e-5+m[X]*k*(.911+.132*f()),tt=A.clone().addScaledVector(I,(O+.052*(f()-.5))*N),W=w(tt.x,0,tt.z).normalize().multiplyScalar(z);return W.y=tt.y,W});d.push(L)}let v=(M,A)=>d[j(M,0,d.length-1)][j(A,0,x.length-1)],b=(M,A)=>{let y=v(M+1,A).clone().sub(v(M-1,A));return v(M,A+1).clone().sub(v(M,A-1)).cross(y).normalize().toArray()};s.id=f();let _=null;for(let M=0;M<p.length;M++){let A=d[M].map((y,S)=>[y.toArray(),b(M,S),{}]);if(_)for(let y=0;y<x.length-1;y++){let S=y===0||y===12?Ve:y===1||y===11?B:Ii,I=(L,O)=>L[O][2][S]??=s.vert(L[O][0],L[O][1],S,O<2||O>11?.71:1,x[O]),E=I(_,y),R=I(A,y),N=I(_,y+1),k=I(A,y+1);s.idx.push(E,N,R,R,N,k)}_=A}}for(let[l,c]of[[1,[[1.17,-.298],[1.209,-.42],[1.27,-.485],[1.241,-.59],[1.319,-.682],[1.311,-.707]]],[2,[[1.69,-.441],[1.63,-.461],[1.59,-.517],[1.55,-.509],[1.47,-.58]]],[3,[[2.69,-2.403],[2.718,-2.314],[2.666,-2.281],[2.703,-2.17]]],[4,[[1.365,-.217],[1.397,-.111],[1.438,-.073],[1.442,.036],[1.483,.052],[1.498,.097]]]]){let h=Zh(c,182,.009,82+l,r+3e-4).map(u=>w(u.x,u.y*o,u.z));s.line(h,(u,f)=>.00237-.00212*u/f,l===1||l===4?ft:B,5)}})}function Kh(s,t,e,i,n=1.94,r=.48,o=.21,a=!0){let l=ye(294);s.local(t,e,i,0,()=>{let c=a?258:46,h=n*.5,u=r*.5,f=a?23:4,d=[],p=[],x=[[-1,0],[-.522,0],[-.463,.023],[-.438,.063],[-.389,.061],[-.348,.084],[-.308,.088],[-.228,.071],[-.167,.035],[-.114,.046],[-.059,.029],[.012,.017],[.063,0],[1,0]];function m(y){let S=Math.max(1,x.findIndex(k=>k[0]>=y)),[I,E]=x[S-1],[R,N]=x[S];return _t(E,N,j((y-I)/(R-I)))}let g=(y,S,I)=>{let E=Math.imul(y,374761393)+Math.imul(S,668265263)+Math.imul(I,982451653);return E=Math.imul(E^E>>>13,1274126177),((E^E>>>16)>>>0)/4294967296},v=(y,S,I)=>{let E=1e6,R=1e6,N=0,k=Math.floor(y),L=Math.floor(S);for(let X=k-1;X<=k+1;X++)for(let z=L-1;z<=L+1;z++){let tt=y-X-.075-.85*g(X,z,I),W=S-z-.075-.85*g(X,z,I+9),$=tt*tt+W*W;$<E?(R=E,E=$,N=tt*(g(X,z,I+3)-.5)+W*(g(X,z,I+17)-.5)):R=Math.min(R,$)}return Math.min(1,Math.sqrt(R)-Math.sqrt(E))*(.741+N)-.217},b=y=>a?y<29?_t(-1,-.587,y/29):y<211?_t(-.587,.081,(y-29)/182):_t(.081,1,(y-211)/(c-211)):_t(-1,1,y/c);for(let y=0;y<=c;y++){let S=b(y),I=S*h,E=-.0122*Math.cos(S*1.57)**4,R=d[y]=[];for(let N=0;N<=f;N++){let k=N/f,L=G(J*k),O=m(S+.017*k+.026*k*k),X=nt(.001,.048,O),z=.0087+O;k+=L*X*(l()-.5)*.022;let tt=k*(.074+.629*O),W=S+.011*G(tt*61+S*15)+.0012*G(S*124+14*tt),$=.0143*v(W*19+28,tt*20+S*6,42)-.0077*v(S*48-7,tt*49,1),ct=.00453*v((.924*S+.369*tt)*93,(.924*tt-.369*S)*101,27),Ft=z+X*($+ct+.00152*(l()-.5)),Zt=X*L*((l()-.5)*.0036+.0058*v(S*36-tt*10,tt*44,103)),Q=[I+L*X*(l()-.5)*.00245,E-Ft*(1-k)**1.172+Zt,u-.917*Ft*k**1.291+Zt*.49];R.push(Q)}}let _=(y,S)=>w(...d[j(y,0,c)][j(S,0,f)]),M=d.map((y,S)=>y.map((I,E)=>{let R=_(S+1,E).sub(_(S-1,E)),N=_(S,E+1).sub(_(S,E-1));return R.cross(N).normalize()})),A=(y,S,I,E,R,N,k)=>{let L=w(...S).sub(w(...y)).cross(w(...I).sub(w(...y))).normalize(),O=k===pt?.77:.31+.387*l(),X=(z,tt)=>{let W=L.clone().lerp(tt,O).normalize(),$=k===Fn?.866+.117*l():1;return s.vert(z,W.toArray(),k,$)};if(s.idx.push(X(y,E),X(S,R),X(I,N)),a&&k===Fn&&l()>.901){let z=.072+.783*l(),tt=(1-z)*l();p.push(y.map((W,$)=>W*z+S[$]*tt+I[$]*(1-z-tt)))}};for(let y=1;y<=c;y++){let S=d[y],I=d[y-1],E=I[f][0],R=S[f][0],N=M[y-1],k=M[y];for(let L=1;L<=f;L++){let O=I[L-1],X=S[L-1],z=S[L],tt=I[L],W=N[L-1],$=k[L-1],ct=k[L],Ft=N[L],Zt=L/f,Q=m(b(y)+.017*Zt+.026*Zt*Zt)>.008?Fn:pt;l()>.5?(A(O,X,tt,W,$,Ft,Q),A(X,z,tt,$,ct,Ft,Q)):(A(O,X,z,W,$,ct,Q),A(O,z,tt,W,ct,Ft,Q))}s.quad(I[f],S[f],[R,0,-u],[E,0,-u],pt),s.quad([E,-o,u],[R,-o,u],S[0],I[0],ht)}for(let y of Ot)s.box(y*(h-.002),-o/2-.004,0,.004,o-.012,r-.018,ht);if(s.box(0,-o/2,-u+.002,n,o,.004,ht),s.box(0,-o+.01,0,n,.02,r,ht),a){s.box(.35,-.064,u+.001,.196,.004,.004,B);for(let E=0;E<=20;E++)s.box(.252+.0098*E,-.071-(E%5?.001:.006),u+.001,.0015,E%5?.013:.023,.003,D);for(let E of p){let R=98e-6+l()**3.03*.00121;s.ball(E[0],E[1]+23e-5,E[2]+23e-5,R*1.37,R*.87,R,l()>.127?pt:vi,5,3)}let y=ye(8457),S=(E,R)=>{let N=j(d.findIndex(z=>z[f][0]>=E),1,c),k=d[N-1][f],L=d[N][f],O=j((E-k[0])/(L[0]-k[0])),X=_t(k[2],L[2],O);return _t(k[1],L[1],O)*j((R+u)/(X+u))},I=(E,R,N,k,L,O,X)=>{let z=[],tt=E,W=R,$=0;for(let ct=0;ct<O;ct++)ct&&($=.59*$+(y()-.5)*2.04,tt+=N/O+Math.abs(k)*(.29*$+(y()-.5)*.59)/O,W+=k/O*(.47+1.06*y())),z.push([tt,S(tt,W)+L*.17,W]),X&&(ct===5||ct===17)&&I(tt,W,N*(ct===5?-.767:.482),k*.229,L*.472,11,!1);s.line(z,(ct,Ft)=>L*Math.pow(1-.962*ct/Ft,1.41),vi,5)};for(let[E,R,N,k]of[[92,-.048,-.137,74e-5],[152,.036,-.112,56e-5],[132,.021,-.039,34e-5],[61,-.084,-.045,61e-5]]){let L=d[E][f];I(L[0],L[2],R,N,k,31,E===92||E===152)}}})}function ul(s,t=!1){let e=t?128:56,i=[[5e-4,-.49],[.0082,-.455],[.0136,-.383],[.0142,-.379],[.0154,-.371],[.0185,-.357],[.0266,-.334],[.045,-.298]];for(let r=1;r<14;r++){let o=r/13;i.push([_t(.045,.136,o)-.00393*G(J*o),_t(-.298,-.132,o)])}let n=[...i,[.154,-.094],[.168,-.063],[.171,-.056],[.175,-.036],[.178,-.018],[.18,.012],[.18,.071],[.17,.087],[.151,.098],[.14,.118],[.105,.151],[.087,.183],[.074,.198],[.074,.21],[.051,.219],[.045,.295],[.032,.302],[.024,.327],[0,.33]];s.lathe(0,0,0,n,qt,e);for(let[r,o,a,l]of[[-.374,.016,.008,dt],[-.081,.164,.012,B],[-.025,.181,.011,B],[.004,.184,.005,ft],[.039,.182,.018,B],[.072,.18,.005,dt],[.162,.107,.013,ft],[.22,.056,.017,B],[.268,.052,.009,ft]])s.drum(0,r,0,o,a,l,.0012,e);for(let r=0;r<60;r++)s.local(0,.021,0,r*Pt/60,()=>{r&&(s.box(0,0,.18,r%5?.00226:.0057,r%5?.015:.028,.00241,r%5?B:dt,t?37e-5:0),t&&r%5===0&&(s.ball(0,.045,.18,.0028,.0028,.00146,dt,12),s.ball(0,.045,.1811,.00172,.00172,.0011,ft,10)))});if(t){for(let[o,a]of[[-.376,.0149],[-.089,.15686],[-.069,.16318],[-.059,.1703],[-.0442,.1736],[-.042,.1739],[-.04,.1744],[-.0362,.1751],[-.031,.176],[-.027,.1766],[-.0102,.1787],[-.008,.179],[-.0053,.1791],[.0021,.1795],[.059,.18],[.063,.1801],[.069,.18],[.081,.174],[.0905,.1648],[.145,.1116],[.183,.0873],[.1976,.0747]])s.ring(0,o,0,a,79e-5,o<-.07?B:o<-.01?qt:ft,112,5);for(let o=0;o<84;o++){let a=Pt*(o+.5)/84,l=(d,p,x=.1825)=>[x*G(a+d),p,x*st(a+d)],c=l(-.0296,.0478),h=l(0,.0545),u=l(.0296,.0478),f=l(0,.0411);s.quad(c,h,u,f,D),s.quad(l(-.021,.0478,.1828),l(0,.052,.1828),l(.021,.0478,.1828),l(0,.0436,.1828),B),o%7||s.ball(...l(0,.0478,.1831),.0017,.0023,.0014,dt,8)}for(let o=0;o<96;o++){let a=o*Pt/96,l=(c,h,u)=>[(.048+u)*G(a+c),h,(.048+u)*st(a+c)];for(let c of Ot)s.line([l(-c*.037,.238,.00256),l(c*.037,.266,38e-5)],64e-5,qt,4)}let r=(o,a,l=0)=>{let c=(a+.298)/.166,h=-.434+o,u=_t(.045,.136,c)-.00393*G(J*c)+14e-5+l;return[u*G(h),a,u*st(h)]};for(let o of[[[.018,-.218],[.011,-.209],[.037,-.202],[.031,-.19],[.07,-.186],[.056,-.176],[.119,-.172]],[[.037,-.202],[-.014,-.198],[-.068,-.195],[-.054,-.187],[-.122,-.182]]])s.line(o.map(a=>r(...a)),95e-5,B,5),s.line(o.map(a=>r(...a,75e-5)),42e-5,ft,6);for(let o=0;o<4;o++)s.ball(...r(-.088+o*.071,-.221),.0011,94e-5,96e-5,dt,9)}for(let[r,o]of[[.359,Tt],[.41,Ae]])s.orient([0,r,0],ut(o,ot),()=>s.ring(0,0,0,.036,.0087,B,t?48:24));s.orient([0,.042,.177],ut(Tt,ot),()=>{if(s.drum(0,0,0,.034,.007,B,.002,t?64:24),t){s.drum(0,.005,0,.03,.0028,mt,.0011,56);for(let r of[.0219,.0241,.0291,.033])s.ring(0,.0073,0,r,78e-5,D,52,5);for(let r=0;r<24;r++){let o=r*Pt/24;s.ball(.02641*st(o),.00779,.02641*G(o),97e-5,68e-5,97e-5,r%6?ft:Ze,7)}}s.ball(0,.007,0,.021,.013,.021,ts,t?48:20)})}function bf(s,t=$n,e=0){let i=new zi;s.scene.add(i),i.position.copy(t),i.position.y=.78,jt(s,"Weighing spindle",o=>ul(o,s.id==="C"),{group:i,cast:!1});let n=jt(s,"Suspension",o=>o.rod([0,0,0],[0,1,0],.005,B,7),{cast:!1}),r=jt(s,"Reflected filament",o=>o.rod([0,0,0],[0,1,0],.0018,D,6),{cast:!1});s.bob={rig:i,p:t,twist:e,line:n,silk:r}}function Xm(s){let t=Ce(s,516,533,578,591),e=Ce(s,123,143,222,238)*.37*G(s*1.37);return{invert:t,swing:e}}function Ym(s,t,e=0){let{rig:i,p:n,twist:r,line:o,silk:a}=s.bob,{invert:l}=Xm(t),c=e>0?.37*G((t+e)*1.37)*_t(Ce(t,123,143,222,238),s.id==="C"?.18:1,nt(0,3,e)):Xm(t).swing;i.rotation.set(.072*c,r+.44*c,J*l-c*.09,"YXZ"),i.position.set(n.x+c*st(r),.78+c*c*.12,n.z-c*G(r));let h=w(0,.44,0).applyQuaternion(i.quaternion).add(i.position),u=s.id==="C"?rn+.24:4.5,d=w(n.x,_t(u,ze,l),n.z).clone().sub(h);for(let p of[o,a])p.position.copy(h),p.quaternion.setFromUnitVectors(Bt,d.clone().normalize()),p.scale.y=Math.max(1e-4,d.length());a.position.x+=.005}function Zm(s,t=.115){s.ball(0,0,0,t,t,t,D,96,62);for(let e of[-.27,-.2,.2,.27])s.ring(0,t*e,0,t*Math.sqrt(1-e*e),e===.27||e===-.27?.0016:.0035,mt,86,9);for(let e=0;e<6;e++)s.local(0,0,0,e*Pt/6,()=>{s.orient([0,0,t-.002],ut(Tt,ot),()=>{s.drum(0,0,0,.018,.003,dt,.001,28),s.ring(0,.003,0,.016,.0016,ft,36,9),s.ball(0,.003,0,.009,.004,.009,e?Ze:pt,23)})})}var dr=[{id:"vernier",name:"The meridian dial",p:[-4.46,0,2.21],detail:[.126,1.114,.184],dir:[.29,.62,.73]},{id:"winch",name:"The tide winch",p:[3.99,0,4.34],detail:[-.135,1.138,.241],dir:[-.62,.33,.74]},{id:"fossil",name:"The quarry sample",p:[-7.52,0,-8.62],detail:[-.092,1.118,.141],dir:[.31,.76,.57]}];function i_(s){Oo(s,0,.12,.51,1.17,1.02,.12,301+Math.floor(s.rng()*631),dt,.767),s.box(0,.154,0,1.01,.072,.88,ht,.006),s.box(0,.56,0,.828,.77,.71,mt,.02);for(let t of Ot)s.box(t*.341,.557,.354,.009,.711,.006,D);s.box(0,.918,0,.924,.045,.794,B,.008),s.box(0,.987,0,1.1,.112,.96,ht,.012)}function jh(s,t,e,i,n,r=0){s.local(t,e,i,r,()=>{s.drum(0,-n*.072,0,n*1.078,n*.098,Ve,1e-4,32),s.drum(0,0,0,n,n*.161,D,n*.043,36),s.ring(0,n*.169,0,n*.945,n*.024,B,42);let o=.083,a=s.id;s.box(0,n*.162,0,1.867*n,.054*n,2*o*n,Ve);for(let l of Ot){let c=[[.084,.314],[.22,.313],[.48,.308],[.71,.297],[.86,.283],[.899,.276],[.922,.251],[.927,.162]],h=[];for(let[u,f]of c){let d=Math.asin(o/u),p=[];for(let x=0;x<=40;x++){let m=_t(d,J-d,x/40),g=u*st(m),v=l*u*G(m),b=[g*n,f*n,v*n],_=w(g*(u>.908?1.5:.093),u>.9225?.067:u>.908?.828:1,v*(u>.908?1.5:.093)).normalize();s.id=g*n;let M=s.vert(b,_.toArray(),tl,1,v*n);x&&h.length&&s.idx.push(h[x-1].i,M-1,M,h[x-1].i,M,h[x].i),p.push({i:M,pt:b})}if(s.id=a,h.length)for(let x of[0,40]){let[m,g]=[h[x].pt,p[x].pt];s.quad(m,g,[g[0],n*.172,g[2]],[m[0],n*.172,m[2]],B)}else s.quad(p[0].pt,p.at(-1).pt,[p.at(-1).pt[0],n*.172,l*n*o],[p[0].pt[0],n*.172,l*n*o],B);h=p}}})}function _f(s,t,e,i,n){let r=n>.003?64:32,o=n>.003?25:14,a=s.id;for(let l=0;l<=o;l++){let c=2.226*(1-l/o),h=G(c),u=st(c);for(let f=0;f<r;f++){let d=Pt*f/r,p=G(d),x=st(d),m=1+.013*G(3*d+.58)*h+.022*st(2*d)*h,g=t+n*.849*m*h*p,v=i+n*.849*m*h*x,b=e+n*(.269+.715*u),_=w(h*p/.849,u/.715,h*x/.849).normalize();s.id=g*1e3;let M=s.vert([g,b,v],_.toArray(),Fs,(b-.00212)*1e3,v*1e3);if(l){let A=f+1===r?M+1-r:M+1;s.idx.push(M-r,A-r,A,M-r,A,M)}}}s.id=a}function n_(s,t,e,i){s.local(t,e,i,.603,()=>{s.box(0,-.002,0,.077,.0044,.054,B,89e-5);let n=.00212;for(let r=0;r<4;r++){let o=(h,u,f)=>[u*G(h*ot),f,u*st(h*ot)],a=(h,u)=>[.0378*Math.sign(G((h+.5)*ot)),u,.0264*Math.sign(st((h+.5)*ot))],l=(h,u)=>o(h,h%2?.0378:.0264,u);s.tri(l(r,n),a(r,n),o(r,.0196,n),B),s.tri(o(r,.0196,n),a(r,n),o(r+1,.0196,n),B),s.tri(o(r+1,.0196,n),a(r,n),l(r+1,n),B);let c=(h,u,f,d,p)=>s.quad(o(r,h,f),o(r+1,h,f),o(r+1,u,d),o(r,u,d),p);c(.0196,.0187,n,n-45e-5,D),c(.0187,.01675,n-45e-5,36e-5,Ve),c(.01675,.0141,36e-5,n,D),c(.0141,.0123,n,n,B),c(.0123,.0115,n,.00101,Ve),c(.0115,.0108,.00101,n-4e-4,ft),s.tri([0,n-41e-5,0],o(r,.0108,n-41e-5),o(r+1,.0108,n-41e-5),mt,[0,1,0]),s.quad(l(r,n),a(r,n),a(r,4e-5),l(r,4e-5),B),s.quad(a(r,n),l(r+1,n),l(r+1,4e-5),a(r,4e-5),B)}for(let r of Ot){jh(s,r*.0296,n,0,.00422,r*.987+.051);for(let o=-8;o<=8;o++)s.box(o*.00406,n+23e-6,r*.02257,31e-5,106e-6,o%4===0?.00313:.00129,Ve)}s.orient([0,n-23e-5,0],ut(Bt,.36),()=>s.box(0,0,0,.0042,47e-5,.0042,D)),_f(s,.0091,.00146,.0082,.0078),_f(s,.0151,.00204,.0151,.00184),_f(s,.0187,.0021,.0148,86e-5)})}function s_(s,t){if(t){ni(s,0,1.097,0,.419,360,.076,Ve);for(let e=0;e<48;e++)s.local(0,1.097,0,e*Pt/48,()=>{s.drum(0,0,.376,e%4?.002:.005,.001,B,2e-4,10),e%4===0&&Hm(s,0,0,.377,.009)});n_(s,.126,1.113,.184);for(let e=0;e<5;e++)s.ring(0,1.11,0,.25+.0025*e,48e-5,D,160,4,.35,1.47)}else{s.drum(0,1.043,0,.435,.036,B,.005,80),s.drum(0,1.079,0,.424,.017,D,.002,80),s.drum(0,1.096,0,.364,.013,mt,.003,80),s.ring(0,1.107,0,.357,.006,ft,96),Li(s,0,1.111,0,.334),s.orient([0,1.11,0],ut(Ae,.98),()=>s.ring(0,0,0,.276,.009,D,80)),s.orient([0,1.11,0],ut(Tt,.73),()=>s.ring(0,0,0,.294,.006,B,80)),s.lathe(0,1.11,0,[[.054,0],[.052,.015],[.033,.023],[.026,.033],[.02,.058],[.008,.193],[.001,.298]],ft,42);let e=s.idx.length;s.local(0,1.118,0,-.4,()=>{s.box(0,0,0,.015,.011,.653,D,.003),s.ball(0,.009,.283,.016,.013,.016,Ze,20)}),s.drive=[e,s.idx.length]}}function r_(s,t){if(t){for(let a of Ot)jh(s,a*.199,1.105,.255,.013,-.42*a),jh(s,a*.152,1.112,.255,.011,a*.819);for(let a=0;a<33;a++)s.box(-.083+a*.0053,1.10557,.253,84e-5,2e-4,a%4===0?.029:.012,B);for(let a=0;a<31;a++)s.orient([-.38+a*84e-5,1.438,0],ut(Ae,ot),()=>s.ring(0,0,0,.068,56e-5,B,32,4));s.ring(-.134,1.1198,.251,.0187,55e-5,B,64);for(let a=0;a<5;a++)s.ring(-.134,1.1214+a*.00275,.251,.0129,69e-5,D,48);let e=w(-.134,1.127,.245),i=w(-.169,1.438,.149),n=i.clone().sub(e).normalize(),r=w().crossVectors(n,Tt).normalize(),o=w().crossVectors(r,n);for(let a=0;a<4;a++){let l=h=>Pt*9.3*h+a*J/2,c=(h,u,f)=>e.clone().lerp(i,h).addScaledVector(r,f*st(u)).addScaledVector(o,f*G(u));s.line(Array.from({length:177},(h,u)=>c(u/176,l(u/176),.00576)),.00393,a%2?B:D,8);for(let h=0;h<5;h++){let u=[];for(let f=0;f<=155;f++){let d=f/155*.327,p=l(d),x=Pt*(d*35+h/5);u.push(c(d,p,.00576).addScaledVector(r,.00334*st(x)).addScaledVector(o,.00334*G(x)))}s.line(u,.00104,a%2?D:B,5)}}s.local(-.134,1.116,.251,0,()=>ni(s,0,.0043,0,.0184,48,.108,Ve))}else{for(let i of Ot)s.box(i*.308,1.242,0,.059,.4,.238,B,.017),s.orient([i*.308,1.453,0],ut(Ae,ot),()=>s.drum(0,-.047,0,.141,.094,D,.008,44)),s.orient([i*.233,1.438,0],ut(Ae,ot),()=>s.drum(0,-.013,0,.219,.026,B,.005,56));let e=s.idx.length;s.rod([-.418,1.438,0],[.473,1.438,0],.065,D,32),s.rod([-.226,1.438,0],[.226,1.438,0],.141,dt,48),s.line([[.438,1.438,0],[.438,1.34,.237],[.63,1.34,.237]],.023,D,16),s.rod([.477,1.34,.237],[.643,1.34,.237],.041,mt,24),s.line(Array.from({length:799},(i,n)=>{let r=n/798;return[_t(-.216,.216,r),1.438+.151*G(r*Pt*23),.151*st(r*Pt*23)]}),.00879,D,7),s.drive=[e,s.idx.length],s.box(0,1.07,.255,.481,.054,.134,B,.009),s.box(0,1.101,.255,.438,.009,.105,D,.003),s.rod([-.169,1.438,.149],[-.134,1.104,.251],.0031,B,8),s.drum(-.134,1.105,.251,.028,.008,B,.002,32),s.drum(-.134,1.113,.251,.021,.007,D,.001,32),s.drum(-.134,1.12,.251,.013,.014,B,9e-4,28);for(let i of Ot)s.drum(.152*i,1.106,.255,.017,.006,B,.001,26)}}function o_(s,t){let e=ye(2873),i=Pt*3.165,n=.135,r=1.1046,o=Math.tanh(n*J),a=w(-.103,r,.018),l=(c,h)=>{let u=.01784*Math.exp(n*c),f=u*o,d=c-1.276,p=19.34*c+.371*c*c+.203*G(c*1.63)+.223*G(6*c)+2.15*st(h)+.417*G(3*h),x=Math.pow(.5+.5*st(p),3.91),m=Math.pow(.5+.5*st(p*4.27+.416*G(14*h)),6.11),g=.013*G(67.4*c+3*h)+.009*st(h*41+c*8.6),v=.968+.111*x+.026*m+g,b=u+f*st(h)*v;return{p:a.clone().add(w(b*st(d),f*.84*G(h)*v-99e-5,b*G(d))),r:u,b:f,t:d,ridge:x,lamella:m}};if(t){for(let f=0;f<3;f++)s.local(.33,1.1082,.227-f*.229,.17-f*.19,()=>{for(let d of Ot)jh(s,d*.052,0,0,.0063,f*1.69+d*.718)});for(let f=0;f<289;f++){let d=e()*i,p=(e()>.5?J:0)+.24*(e()-.5),{p:x}=l(d,p),m=65e-5+e()**3*.00361;s.ball(x.x+m*(e()-.5),r-19e-5,x.z+m*(e()-.5),m,m*.87,m*1.29,e()>.5?vi:ht,6,4)}let{b:c,t:h}=l(i,J*.5),u=.01784*Math.exp(n*i);s.local(a.x+u*st(h),r,a.z+u*G(h),-h,()=>{for(let f=0;f<356;f++){let d=e()*J,p=(.521+.039*st(d*6.4)+.043*G(d*11.7))*e()**.54,x=c*p,m=ut(Tt,1.18+.73*e()).multiply(ut(Ae,(e()-.5)*.69)),g=53e-5+e()**2*.00387,v=.0055+e()**1.5*.0121,b=e()>.902?ft:e()>.619?Os:e()>.742?pt:vi;s.orient([x*st(d),x*G(d)*.808,-.0054],m,()=>{let _=b===Os?4:6,M=(y,S,I=1)=>{let E=Pt*y/_;return[g*I*st(E),S+g*(.457*st(E)-.334*G(E)),g*I*.819*G(E+.22)]},A=M(2,v+g*.788,.14);for(let y=0;y<_;y++){s.id=.51+.362*G(f*.489+y*.933);let S=M(y,v),I=M(y+1,v);s.quad(M(y,-g),M(y+1,-g),I,S,b,null,[.59,.59,1,1]),s.tri(S,I,A,b)}})}});for(let f=0;f<16;f++){let d=-.349+.084*e(),p=.135+.169*e(),x=.0021+e()*.00474;s.ring(d,r+3e-4,p,x,.001,vi,16,4),s.drum(d,r,p,x*.51,5e-4,B,1e-4,13)}}else{s.box(0,1.074,0,.922,.06,.75,pt,.012);for(let p=0;p<3;p++)s.local(.33,1.1057,.227-p*.229,.17-p*.19,()=>{for(let x of Ot){let m=(g,v)=>[x*g,.0021,v];s.quad(m(0,.012),m(.065,.033),m(.065,-.033),m(0,-.012),B),s.box(x*.053,0,0,.023,.005,.061,B,.0016)}});s.line([[.35,1.1041,.368],[.324,1.1041,.152],[.352,1.1041,.047],[.292,1.1041,-.097],[.354,1.1041,-.37]],.0021,Ve);let c=1100,h=29;for(let p=0;p<=c;p++){let x=i*(1-(1-p/c)**1.168);for(let m=0;m<=h;m++){let g=J*m/h,{p:v,ridge:b,lamella:_,t:M}=l(x,g),A=l(x+.001,g).p.sub(l(x-.001,g).p),y=l(x,g+.003).p.sub(l(x,g-.003).p),S=w().crossVectors(A,y).normalize(),I=s.vert(v.toArray(),S.toArray(),uf,.62+.38*G(g)**.47,.164+b*.69+_*.148);if(p&&m){let E=I-h-1;s.idx.push(I,E,E-1,I,E-1,I-1)}}}let{b:u,t:f,r:d}=l(i,J*.5);s.local(a.x+d*st(f),r-99e-5,a.z+d*G(f),-f,()=>{function m(g,v){let b=j(v),_=l(i,g).p,M=(Math.hypot(_.x-a.x,_.z-a.z)-d)*st(g)+(_.y-r+99e-5)*G(g)/.84,A=G(g*5.1+.63*G(13*g))+.43*st(g*23.4+.4),y=b*_t(u,M,nt(.64,1,b))+.00193*b*(1-b)*A,S=-.00275+.00223*b+76e-5*G(8.6*b+A*.6)*b-.00146*nt(.63,.81,b)+68e-5*G(g*2+b*10)+53e-5*G(g*7.1+5.8*b)*b+29e-5*st(g*33.18)*b**2;return w(y*st(g),.84*y*G(g),S*(1-nt(.94,1,b)))}for(let g=0;g<=116;g++)for(let v=0;v<=24;v++){let b=J*g/116,_=v/24,M=m(b,_),A=m(b+28e-5,_).sub(m(b-28e-5,_)),y=m(b,_+.001).sub(m(b,_-.001)),S=A.cross(y).normalize();v||S.set(0,0,-1),s.id=b;let I=s.vert(M.toArray(),S.toArray(),Oh,.53+.47*nt(.06,.93,_),_);if(g&&v){let E=I-24-1;s.idx.push(I,E,E-1,I,E-1,I-1)}}for(let g=0;g<116;g++){let v=m(J*g/116,1),b=m(J*(g+1)/116,1),_=M=>[M.x*.971,M.y*.971,-.006];s.quad(v.toArray(),b.toArray(),_(b),_(v),uf)}})}}function jm(s){s.studies=dr;for(let[t,e]of[s_,r_,o_].entries()){let{name:i,p:n}=dr[t];for(let r of[!1,!0]){let o,a=jt(s,i+(r?" • tools":""),l=>l.local(...n,0,()=>{if(r||i_(l),e(l,r),o=l.drive,r)for(let c=0;c<l.style.length;c+=4)l.style[c]+=32}),{range:r?13.4:0});o&&(a.userData.drive=o)}s.solids.push({x:n[0],z:n[2],w:1.08,d:.92,h:1.041})}}function a_(s){for(let t of Ot){let e=(i,n)=>t===1?[i,n]:[-n,-i];if(wi(s,...e(4,13.4),-15.7,15.7,0,1.564,1.56,ht,.009),wi(s,-4,4,...e(5.7,15.7),0,1.6,1.43,dt,.009),wi(s,...e(3.4,4),-5.7,5.7,0,.61,1.425,pt,.011),t>0)for(let i=-2;i<=2;i++)i===-1||i===1?s.local(i*1.36,0,5.1,J,()=>Oo(s,0,0,0,1.353,.592,.244,101+7*i,pt,i===1?.82:1.22)):s.box(i*1.36,-.122,5.4,1.351,.244,.593,pt,.006);else wi(s,-3.4,-.97,-5.7,-5.1,0,1.22,.6,pt),wi(s,.97,3.4,-5.7,-5.1,0,1.22,.6,pt),Kh(s,0,0,-5.4,1.934,.596,.32);s.box(t*4.068,.001,0,.116,.004,11.44,dt),s.box(t*4.069,.004,0,.015,.003,11.49,D),s.box(t*3.565,.002,0,.018,.003,11.04,D),s.box(0,.002,t*5.49,7.14,.004,.018,D);for(let i=-7;i<=7;i++)s.box(t*7.132,.003,i*1.58,.023,.004,1.576,B);if(s.box(t*3.399,-.28,0,.075,.55,10.2,dt),t>0)s.box(0,-.28,5.111,6.8,.55,.075,dt);else{for(let i of Ot)s.box(i*2.184,-.28,-5.111,2.432,.55,.075,dt);s.box(0,-.433,-5.152,1.935,.244,.075,dt)}s.box(t*3.354,-.127,0,.018,.026,10.176,D),s.box(0,-.127,t*5.069,6.715,.026,.018,D);for(let i of Ot)s.local(t*3.73,.006,i*5.43,J*.25,()=>{s.box(0,0,0,.262,.007,.262,mt,.002),s.box(0,.004,0,.218,.004,.218,D,.001),s.box(0,.006,0,.189,.004,.189,dt),s.box(0,.009,0,.078,.004,.078,D)})}s.box(0,-.596,0,6.98,.102,10.44,dt);for(let t=0;t<4;t++)s.box(0,-.198-t*.086,-4.974+t*.175,2.74,.108,.364,t===0?ht:vi,.012)}function Jm(s,t,e,i){s.box(t,e+3.6,i,1.39,7.21,1.46,ht,.025),s.box(t,e+.29,i,1.79,.58,1.83,dt,.021),s.box(t,e+.622,i,1.647,.076,1.75,B,.01),s.box(t,e+7.167,i,1.68,.26,1.76,pt,.014)}function l_(s){for(let t of Ot)jt(s,"East / west gallery "+t,e=>{e.local(t*13.58,0,0,-t*ot,()=>{e.box(0,4.22,-.53,32.5,8.44,1.46,vi);for(let i=-5;i<=5;i++){let n=i*2.88;e.box(n,1.03,.286,2.87,2.06,.186,dt,.011),e.box(n,2.13,.312,2.872,.125,.21,B,.01);for(let r=0;r<4;r++)e.box(n,2.97+1.557*r,.268,2.871,1.55,.147,ht,.009)}for(let i=-2;i<=2;i++){let n=6*i;if(i!==0||t<0){e.box(n,3.66,.362,3.79,5.93,.09,dt,.02),e.box(n,3.67,.409,3.58,5.73,.04,mt);for(let r=-3;r<=3;r++)e.box(n+.409*r,3.58,.441,.016,5.29,.026,B);e.arch(n,5.51,.401,1.79,1.92,.19,0,J,pt,30)}}for(let i=-3;i<=2;i++){e.box(3+i*6,8.65,-.17,.65,17.3,1.45,ht,.018);for(let n=1;n<6;n++)e.box(3+i*6+n,11.76,-.48,.086,6.7,.342,B)}e.box(0,8.41,.11,32.5,.21,.89,pt,.014),e.box(0,15.92,-.15,32.5,1.82,1.5,ht)});for(let i=-2;i<=2;i++){let n=6*i;Ge(e,t*8.68,0,n,.691,7.39,ht,28),e.box(t*8.68,12.88,n,1.04,10.98,1.25,ht,.018),e.box(t*8.68,11.41,n,1.51,.267,1.69,pt,.014),i<2&&e.local(t*8.68,7.39,n+3,ot,()=>Si(e,0,0,0,2.425,1.116,.488,ht,13)),s.solids.push({x:t*8.68,z:n,r:.716,h:18})}e.box(t*8.68,10.786,0,1.317,.81,31.4,ht,.012),e.box(t*8.68,11.222,0,1.498,.06,31.4,B),e.box(t*8.68,11.348,0,1.689,.19,31.4,ht,.013);for(let i=-5;i<=5;i++)e.box(t*11,13.78,i*2.98,4.86,.7,1.89,ht,.018)}),jt(s,"End wall "+t,e=>e.local(0,0,t*15.85,t>0?J:0,()=>{e.box(0,6.25,-.3,28.33,12.5,.882,ht);for(let i=-4;i<=4;i++){e.box(2.995*i,1.14,.202,2.987,2.28,.178,dt,.01);for(let n=0;n<5;n++)e.box(2.995*i,3.291+1.972*n,.17,2.988,1.965,.076,n===0&&i%2===0?pt:ht,.009)}for(let i of Ot){Jm(e,i*6.41,0,.755),Jm(e,i*11.3,0,.755),e.box(i*7,12.12,.275,14,.37,.69,dt,.02),e.box(i*8.1,15.1,-.29,9,6.3,.97,ht);for(let n=0;n<5;n++)e.box(i*(.44+n*.74),15.78,-.47,.082,6.98,.291,B)}e.box(0,18.55,-.38,27,1.6,1.18,pt);for(let i of[-5.16,5.16])e.box(i,5.25,.245,1.58,10.5,.2,mt,.017),e.box(i,5.68,.359,.036,9.68,.041,D),e.orient([i,9.13,.43],ut(Tt,ot),()=>Li(e,0,0,0,.65))}))}function c_(s){jt(s,"The lifted vault",t=>{for(let e=-5;e<=4;e++){let i=e*3+1.5;for(let n=0;n<20;n++){let r=J*n/20,o=J*(n+1)/20,a=e===-2||e===-1||e===-3;if(a&&n>=7&&n<=12)continue;let l=(c,h,u)=>[8.67*st(c),11.46+6.77*G(c)+u,i+h];if(t.quad(l(r,-1.5,.23),l(r,1.5,.23),l(o,1.5,.23),l(o,-1.5,.23),ht),n%2===0&&t.line([l(r,-1.5,.12),l(r,1.5,.12)],.146,pt,8),a&&(n===6||n===13)){let c=n===6?o:r;t.quad(l(c,-1.5,-.1),l(c,1.5,-.1),l(c,1.5,.49),l(c,-1.5,.49),pt)}}}for(let e=-2;e<=2;e++){let i=e*6;for(let n of Ot){let r=(a,l,c)=>[n*(8.66-c)*st(a),11.43+(6.77-c)*G(a),i+l],o=e===-1||e===0?10:16;for(let a=0;a<o;a++){let l=a*ot/16,c=(a+1)*ot/16;for(let h of Ot)t.quad(r(l,h*.32,.5),r(c,h*.32,.5),r(c,h*.32,-.24),r(l,h*.32,-.24),pt,[0,0,h]);t.quad(r(l,-.32,.5),r(c,-.32,.5),r(c,.32,.5),r(l,.32,.5),ht,[-n*st(l),-G(l),0])}}}})}function h_(s,t){jt(s,"The umbilicus",e=>{xn(e,t,(i,n,r)=>{for(let o of Ot)i.box(o*(n*.5+.211),r*.5,0,.422,r+.82,.57,mt,.019),i.box(0,r*.5+o*(r*.5+.203),0,n,.406,.57,mt,.019),i.box(o*(n*.5+.023),r*.5,.279,.046,r,.085,D,.005),i.box(0,r*.5+o*(r*.5+.023),.279,n,.046,.085,D,.005)});for(let i of Ot)for(let n of Ot)e.rod([Me.x+i*2.62,rn,Me.z+2.62*n],[i*8.65,11.57,n>0?0:-6],.093,B),e.rod([Me.x+i*2.64,rn+.24,Me.z+2.62*n],[i*5.04,17,n>0?0:-6],.051,D);e.drum($n.x,rn-.08,$n.z,.109,.251,D,.006,28),e.rod([$n.x,rn,$n.z],[Me.x-2.59,rn,$n.z],.047,D)})}function u_(s){jt(s,"South loggia",t=>{wi(t,-7.98,6.9,7.27,12.65,5.65,1.25,1.34,ht),t.box(-.53,5.34,9.96,14.9,.342,5.38,ht,.016),t.box(-.53,5.08,9.96,15.14,.174,5.61,dt,.009);for(let e=0;e<2;e++){let i=7.71+e*4.38;for(let n of[-6.74,-2.7,2.7,6.16])Ge(t,n,0,i,.44,2.78,dt,28),s.solids.push({x:n,z:i,r:.47,h:5.65});Si(t,0,2.78,i,2.045,.77,.438,pt,13);for(let[n,r]of[[-4.72,2.02],[4.43,1.73]]){let o=r-.465;Si(t,n,2.78,i,o,.694,.384,pt,15);for(let l of Ot)t.arch(n,2.78,i+l*.342,o-.012,o+.017,.067,0,J,B,42),t.arch(n,2.78,i+l*.341,o+.374,o+.413,.091,0,J,D,42);let a=2.78+o+.481;a<5.06&&t.box(n,(a+5.06)*.5,i,r*2,5.06-a,.69,ht,.012);for(let l of Ot){let c=n+l*r;t.box(c,2.841,i,1.13,.124,1.05,pt,.009),t.box(c,2.922,i,1.06,.047,.917,B,.004)}}}for(let e of Ot)zs(t,[e*1.89,5.65,7.47],[e*6.08,5.65,7.47],4),zs(t,[e*6.24,5.65,10.14],[e*6.24,5.65,12.31],3);t.box(0,5.656,7.38,3.78,.009,.054,B);for(let e=0;e<34;e++){let i=7.27-(e+.5)*.349,n=5.65*(1-e/34);t.box(-6.576,n-.154,i,2.205,.308,.351,pt,.012),t.box(-6.576,n-.029,i-.182,2.15,.012,.015,D,.003)}for(let e of Ot){let i=-6.576+e*1.045;zs(t,[i,5.65,7.16],[i,.167,-4.481],11),t.rod([i,5.228,7.27],[i,-.26,-4.62],.137,dt,8)}})}function f_(s,t){jt(s,"Cabinet carcass",e=>xn(e,t,(i,n,r)=>{for(let o of Ot){i.box(o*(n/2+.092),r/2,-.239,.184,r,.641,pt,.014),i.box(o*(n/2+.02),r/2,.032,.04,r,.154,D,.004),i.box(o*(n/2-.029),r/2,-.014,.062,r,.091,B,.006);for(let a of[.228,1.278,2.338])qm(i,o*.91,a,0,o,a),i.rod([o*.911,a+.061,0],[o*1.046,a+.061,.107],.028,B,14);i.orient([o*(n/2+.1843),1.34,-.231],ut(Bt,o*ot),()=>{i.box(0,0,0,.123,2.381,.009,B,.003),i.box(0,0,.004,.096,2.337,.004,mt),i.box(0,0,.006,.008,2.323,.002,D);for(let a=-14;a<=14;a++){let l=a%7===0?.089:a%2?.027:.049;i.box(0,a*.079,.007,l,a%7===0?.006:.0026,.002,D,5e-4)}for(let a of Ot)i.orient([0,a*1.142,.006],ut(Tt,ot),()=>{i.drum(0,0,0,.032,.006,D,.0016,24),i.drum(0,.006,0,.022,.002,dt,.001,24),i.ball(0,.008,0,.014,.005,.014,ft,12)})});for(let a=0;a<3;a++){i.box(o*(n/2+.178),.306+.985*a,-.245,.021,.026,.64,B,.003),i.drum(o*(n/2+.076),.262+.985*a,.108,.041,.16,D,.005,24);for(let l=0;l<5;l++)i.drum(o*(n/2+.076),.276+.985*a+.029*l,.108,.043,.004,l%2?dt:B,6e-4,24)}}i.box(0,r+.086,-.243,n+.43,.172,.715,pt,.016),i.box(0,r+.189,-.243,n+.47,.032,.729,B,.004),i.box(0,r/2,-.547,n+.002,r,.055,mt,.009),i.box(0,.013,-.222,n,.026,.632,D,.004);for(let o=-4;o<=4;o++){let a=o*.201;i.box(a,1.35,-.575,.011,2.47,.006,B);for(let l of[.213,1.046,1.874,2.479])i.orient([a,l,-.579],ut(Tt,-ot),()=>{i.drum(0,0,0,.017,.005,D,.0011,16),i.local(0,.005,0,o*.717+l,()=>i.box(0,0,0,.022,7e-4,.002,Ve))})}i.orient([-.298,1.613,-.58],ut(Tt,-ot),()=>{i.drum(0,0,0,.136,.013,dt,.0021,64),i.drum(0,.013,0,.126,.006,B,.002,56);for(let o of[.093,.118])i.ring(0,.019,0,o,.0024,D,60);ni(i,0,.019,0,.114,48,.114,Ve);for(let o=0;o<4;o++)i.local(0,.018,0,o*ot+.437,()=>{i.box(.033,.001,.033,.007,.006,.125,mt,.0014),i.box(.032,.005,.032,.00161,.004,.119,ft,4e-4),i.drum(.033,.005,.089,.009,.006,D,.001,14),i.drum(.033,.011,.089,.004,.002,dt,5e-4,12)});i.drum(0,.02,0,.031,.02,D,.004,24),i.ball(0,.04,0,.019,.008,.019,Ze,22)})})),s.leaves=Ot.map(e=>{let i=new zi;i.position.copy(t.base),i.quaternion.copy(t.q),s.scene.add(i);let n=new zi;i.add(n),n.position.set(e*.91,0,0);let r=jt(s,"Bookmatched door "+e,u=>{let d=-e*.91*.5;u.box(d,1.343,0,.91-.003,2.624,.092,mt,.009);for(let p of Ot)u.box(d+p*(.91*.5-.063),1.34,.049,.011,2.521,.008,D),u.box(d,1.34+p*1.26,.049,.91-.117,.011,.008,D),u.box(d+p*(.91*.5-.094),1.34,-.049,.013,2.44,.009,D);for(let p=0;p<3;p++)u.arch(-e*(.91-.003),1.32,.049,.44+p*.064,.452+p*.064,.009,e>0?-ot:ot,e>0?ot:ot+J,D,48);u.rod([-e*.771,1.067,.121],[-e*.771,1.573,.121],.019,D,14);for(let p of[1.106,1.537])u.rod([-e*.771,p,.061],[-e*.771,p,.121],.022,B,12)},{group:n,cast:!1}),o=(u,f)=>{let d=f.room.mat;if(u.half=f,!d.isShaderMaterial)return;let p=f.n,x=new ce(p.x,p.y,p.z,f.plane.constant);u.material=new ae({uniforms:{...f.room.u,uWing:{value:x}},vertexShader:d.vertexShader,defines:{WING:1},fragmentShader:d.fragmentShader,side:Ee}),u.material.uniforms.uToCase={value:f===t?t.inv:t.inv.clone().multiply(a.map)}},a=t.out,l=new zi,c=new zi;l.position.copy(a.base),l.quaternion.copy(a.q).multiply(ut(Bt,J)),a.room.scene.add(l),c.position.copy(n.position),l.add(c);let h=r.clone();return c.add(h),o(r,t),o(h,a),n.other=c,n}),s.solids.push({x:12.49,z:2.1,w:.61,d:2.28,h:2.83,gate:t})}var Km=s=>nt(0,1,s)*1.597;function Mf(s,t,e,i,n){let r=t?.room==="C"?s.cabinet:t?.room==="N"?s.keyhole:null;if(!r||r.center.distanceToSquared(t.p)>5.8)return!1;let o=t.p.clone().applyMatrix4(r.inv);if(r===s.keyhole&&(o.x=-o.x,o.z=-o.z),o.y>2.68+e||o.y<-e||o.z>.19+e)return!1;let a=c=>{let h=Km(c),u=st(h),f=G(h),d=10;for(let p of Ot){let x=.91-p*o.x,m=x*u-o.z*f,g=x*f+o.z*u;d=Math.min(d,Math.hypot(m-j(m,0,.91),Math.max(0,Math.abs(g)-.047))),o.y>1-e&&o.y<1.64+e&&(d=Math.min(d,Math.hypot(m-.771,g-.117)-.022))}return d},l=a(n);return l<e&&l<a(i)-1e-7}function $m(s,t,e=0){let i=Km(t);s.u.uHinge.value=i,s.u.uDoor.value=t,s.leaves.forEach((n,r)=>{let o=(.00189*G(i)+e)*(r?.941:1.034);n.rotation.set(0,-Ot[r]*i,Ot[r]*o,"YXZ"),n.other.quaternion.copy(n.quaternion)})}function d_(s){s.rows=[];for(let t=0;t<11;t++){let e=-2.53+.304*t,i=jt(s,"Occluded order "+t,n=>{for(let r=0;r<2;r++){let o=4.01+r*1.987,a=e+(r?.025:0),l=_e.x-o*G(a),c=_e.z-o*st(a);l>12.7||c<-14.5||l<2.38&&c>-8.21||(Ge(n,l,0,c,r?.339:.255,r?5.1:3.62,r?dt:pt,20),n.local(l,r?5.29:3.8,c,a,()=>n.box(0,0,0,o*.306,.368,r?.93:.72,ht,.022)))}},{cast:!1});i&&(i.visible=!1,s.rows.push({theta:e,part:i}))}}function Xr(s){let t=s.x-_e.x,e=s.z-_e.z;return $p(t,e)}function Qm(s,t){jt(s,"Water garden",a_),l_(s),c_(s),h_(s,t.oculus),u_(s),jt(s,"Lintels",e=>{for(let i of["threshold","balcony","register","return","home"]){let n=t[i];qi(e,n,i==="home"?ht:mt),xn(e,n,(r,o,a)=>{r.box(0,a/2,-.405,o+.05,a,.035,mt,.005);for(let l of Ot){let c=w(l*(o/2+.31),0,0).applyMatrix4(n.m);s.solids.push({x:c.x,z:c.z,w:.636,d:.796,lo:c.y,h:c.y+a})}})}Si(e,0,6.75,-7.6,2.77,.974,.58,ht,19);for(let i of Ot)Ge(e,i*3.318,0,-7.6,.435,6.75,ht),s.solids.push({x:i*3.318,z:-7.6,r:.49,h:7.5})}),jt(s,"The gold repair",e=>{Jh(e,_e.x,0,_e.z),e.drum(_e.x,9.94,_e.z,.91,.14,D,.006,64),e.drum(_e.x,10.08,_e.z,1.13,.33,mt,.03,68),e.box(_e.x,10.555,_e.z,2.39,.29,2.39,ht,.018),e.box(_e.x,10.841,_e.z,8.84,.305,1.41,ht,.013),Ge(e,-_e.x,0,_e.z,.793,10.42,ht,54),e.box(-_e.x,10.66,_e.z,8.84,.5,1.41,ht,.013)}),s.solids.push({x:_e.x,z:_e.z,r:.831,h:11},{x:-_e.x,z:_e.z,r:.816,h:11}),d_(s),f_(s,t.cabinet),bf(s),jm(s)}function t1(s,t){jt(s,"Measurement "+t,i=>{wi(i,-3.05,3.05,-3.2,3.2,0,1,1.08,dt,.007);for(let r of s.gates)qi(i,r,pt,!1),xn(i,r,()=>{for(let o of Ot)i.box(o*2.26,2.5,0,1.53,5,.42,dt);i.box(0,4.51,0,3.14,1.3,.507,ht)});for(let r of Ot){i.box(r*3.05,2.75,0,.29,5.5,6.5,ht);for(let o=0;o<5;o++)Ge(i,r*2.47,0,-2.38+o*1.19,.159,4.63,mt,18);i.box(r*1.92,4.72,0,2.43,.29,6.41,pt),i.box(0,4.64,r*2.51,6,.29,.96,ht)}let n=t===2?.698:-.689;i.drum(n,0,0,.561,.08,pt,.011,48),i.drum(n,.08,0,.47,.024,B,.003,48),Li(i,n,.113,0,.395)}),bf(s,w(t===2?.698:-.689,0,0),t*ot)}var Bo=Ki/12;function $h(s,t=0){let e=0;for(let i=0;i<4;i++){let n=s.clone().applyMatrix4(Lh(i).invert());if(n.x<-4.82||n.x>-2.38||Math.abs(n.z)>4.82)continue;let r=i*Ki+j(Math.ceil((2.4-n.z)/.4),0,12)*Bo;r>t+.51||r>e&&(e=r)}return e}function p_(s,t,e,i){let n=l=>-.0127*Math.exp(-((l/.46)**2))-.003*Math.cos(17*l+i*4)*Math.exp(-l*l*2.45),o=t+.204,a=t-.201;for(let l=0;l<18;l++){let c=-4.8+2.4*l/18,h=c+2.4/18,u=n(c+3.6)+e,f=n(h+3.6)+e;s.quad([c,u,o-.017],[h,f,o-.017],[h,e,a],[c,e,a],pt),s.quad([c,u-.019,o],[h,f-.019,o],[h,f,o-.017],[c,u,o-.017],pt),s.quad([c,e-.112,o],[h,e-.112,o],[h,f-.019,o],[c,u-.019,o],ht)}s.box(-3.6,e-.145,t,2.398,.098,.403,dt,.006);for(let l of Ot)s.box(-3.6+1.192*l,e-.064,t,.016,.114,.405,ht),s.box(-3.6+.99*l,e+.001,t,.018,.004,.396,D);s.box(-3.6,e-.127,t+.202,2.286,.011,.005,D)}function Sf(s,t=!0){for(let e=0;e<4;e++)s.turn(Lh(e),()=>{e!==0&&(s.box(-3.6,-.119,3.6,2.401,.234,2.403,pt,.015),s.box(-3.6,-.276,3.6,2.416,.092,2.416,dt,.009),s.box(-3.6,-.348,3.6,2.342,.058,2.342,D,.004));for(let i=0;i<12;i++){let n=2.2-.4*i,r=(i+1)*Bo;if(i===0&&e===0)Kh(s,-3.6,r,n,2.39,.406,.221,t);else if(t&&(i===5&&e===0||i===8&&e===2)){Oo(s,-3.6,r,n+.201,2.393,.401,.118,313+i+e*74,pt,1.051),s.box(-3.6,r-.15,n,2.398,.091,.403,dt,.006);for(let o of Ot)s.box(-3.6+o*.99,r+.001,n,.018,.004,.396,D)}else t?p_(s,n,r,i+e*33):s.box(-3.6,r-.105,n,2.393,.21,.401,pt,.014)}for(let i of Ot){let n=-3.6+i*1.111;zs(s,[n,.151,2.327],[n,2.039,-2.225],5,.839),s.rod([n,-.116,2.369],[n,1.777,-2.229],.109,dt,9),s.rod([n,-.187,2.376],[n,1.708,-2.219],.072,D,8)}s.rod([-4.72,2.877,-2.221],[-4.72,2.877,-4.719],.043,D),s.rod([-4.72,2.877,-4.719],[-2.272,2.877,-4.719],.043,D),vf(s,-4.72,2.038,-4.719,.839);for(let i=0;i<4;i++)s.box(-4.71,2.012,-2.62-.596*i,.225,.106,.064,B,.009)});for(let e=1;e<12;e++){let i=-2.4+e*.4,n=ar-e*Bo,r=-13.066;for(let o of[-.05,.05])s.rod([i,n-.018,r+o],[i+.4,n-.018,r+o],.0094,D,8),s.rod([i+.398,n-.018,r+o],[i+.398,n-Bo-.018,r+o],.0094,D,8);s.rod([i+.18,n-.031,r+.07],[i+.18,n-.031,r-.264],.014,B,8),s.rod([i+.18,n-.031,r+.023],[i+.18,n-.147,r-.24],.009,B,7)}for(let e of Ot)s.line([[2.382,6.1,-13.066+.05*e],[2.571,6.1,-13.1+.05*e],[3.042,6.1,-13.408+.05*e]],.012,D,8);for(let e of Ot)s.rod([-3.227+e*.163,Ki,-21.112],[-3.227+e*.163,Ki+.395,-21.112],.03,B,14),s.ball(-3.227+e*.163,Ki+.449,-21.112,.058,.058,.058,D,16),s.drum(-3.227+e*.163,Ki,-21.112,.072,.027,D,.004,20);s.box(-3.227,Ki+.013,-20.858,.493,.026,.646,B,.007),s.box(-3.227,Ki+.021,-20.871,.36,.019,.57,dt,.006),s.box(-3.6,ar-.133,xi+3.6,2.4,.266,2.4,pt,.015),s.box(-3.6,ar-.325,xi+3.6,2.449,.12,2.477,dt,.017)}var vn=s=>ot*nt(4.75,10.6,s);function $e(s,t=1.57,e=0){let i=vn(s);return w(s,2.2+(t-2.2)*st(i)-e*G(i),xi+(t-2.2)*G(i)+e*st(i))}function pr(s,t){return s==="N"&&t.x>4.7&&t.x<11.65&&Math.abs(t.z-xi)<2.87&&t.y<5.05?w(0,st(vn(t.x)),G(vn(t.x))):Bt.clone()}function m_(s,t){jt(s,"The return bearing",e=>{for(let i=0;i<38;i++){let n=4.712+i*6.288/38,r=4.712+(i+1)*(11-4.712)/38;for(let[o,a,l]of[[-2.2,-1.85,mt],[-1.85,-1.793,D],[-1.793,0,ht],[0,1.793,pt],[1.793,1.85,D],[1.85,2.2,mt]]){let c=$e(n,.016,o).toArray(),h=$e(n,.016,a).toArray(),u=$e(r,.016,a).toArray(),f=$e(r,.016,o).toArray();e.tri(c,h,f,l),e.tri(h,u,f,l)}i%3===0&&e.rod($e(n,.016,-1.85),$e(n,.016,1.85),.007,B,6)}for(let i of Ot){for(let n=0;n<9;n++){let r=4.8+n*.72;e.rod($e(r,0,i*2.11),$e(r,.789,i*2.11),.018,B,9)}for(let n of[.1,.795])e.line(Array.from({length:52},(r,o)=>$e(4.71+o*6.31/51,n,i*2.11)),n>.12?.034:.046,D,11)}for(let i of[5.08,7.73,10.49])e.orient($e(i,0),ut(Tt,vn(i)),()=>{e.local(0,0,0,-ot,()=>{for(let n of Ot)Ge(e,n*2.2,0,0,.142,3.965,dt,24);e.box(0,4,0,4.67,.178,.31,mt,.018),e.box(0,3.897,0,4.425,.024,.332,D,.005),e.rod([1.6,3.949,0],[1.6,1.57,0],.006,B),e.local(1.6,1.239,0,0,()=>ul(e)),e.drum(-1.58,.012,0,.323,.122,mt,.02,40),e.ring(-1.58,.135,0,.287,.019,D,48),e.drum(-1.58,.126,0,.266,.012,Qa,.001,32),e.drum(-1.58,3.796,0,.062,.161,D,.006,18)})});qi(e,t.hinge,mt),xn(e,t.hinge,()=>e.box(0,2.2,-.42,4.48,4.482,.04,dt))}),s.plummets=[5.08,7.73,10.49].map((e,i)=>{let n=jt(s,"Local falling water "+i,r=>r.ball(0,0,0,.04,.058,.04,Qa,18),{cast:!1});return n.quaternion.copy(ut(Tt,vn(e))),{x:e,m:n}})}function e1(s,t){s.plummets.forEach(({x:e,m:i},n)=>{let r=nn(t*.6+n/3,1);i.position.copy($e(e,3.77-r*r*3.596,-1.58)),i.scale.setScalar(.46+.52*nt(0,.21,r))})}function i1(s,t){jt(s,"Processional floor",e=>{for(let i of Ot){let n=(r,o)=>i===1?[r,o]:[-o,-r];wi(e,...n(0,5.16),-45,40,0,1.72,2.13,ht,.01),wi(e,...n(5.16,6.81),-45,40,0,1.65,1.882,dt,.009),wi(e,...n(6.81,16.3),-45,40,0,2.39,2.45,ht,.009);for(let r of[5.12,5.35,6.62,6.83])e.box(i*r,.002,-2.5,.024,.005,85,D);e.box(i*.146,.002,-2.5,.023,.005,85,B)}for(let i=-40;i<37;i+=8)e.box(0,.004,i,.484,.009,.035,B);Li(e,0,.013,15.6,3.57),e.drum(0,.005,xi,2.289,.097,mt,.021,88),Li(e,0,.113,xi,2.198)});for(let e of Ot)jt(s,"Rhythm "+e,i=>{for(let n=0;n<11;n++){let r=-38+n*8,o=e*8.84;Ge(i,o,0,r,1.03,12.04,n%3===1?dt:ht,32),s.solids.push({x:o,z:r,r:1.035,h:13}),i.box(o,15.11,r,1.758,6.16,1.81,pt,.039),i.box(o,18.43,r,2.171,.452,2.34,ht,.019),n<10&&i.local(o,12.04,r+4,ot,()=>Si(i,0,0,0,3.12,1.713,.781,ht,11)),n<10&&(i.arch(0,18.61,r,8.19,8.853,.847,e===1?0:ot,e===1?ot:J,pt,18),i.arch(0,18.61,r,8.913,9.44,7.26,e===1?0:ot*1.14,e===1?ot*.86:J,ht,18));for(let a=0;a<3;a++)i.box(e*16.1,3.54+a*6.997,r,1.27,6.999,2.416,ht,.034);if(i.box(e*16.013,2.294,r,1.36,4.59,8.005,dt,.012),i.box(e*16,4.78,r,1.42,.395,8.03,D,.016),n<10)for(let a=0;a<3;a++)i.box(e*16.14,11.62,r+2.52+a*1.491,.38,13.49,.126,B);if(i.box(e*12.18,17.93,r,8.5,.72,1.157,ht,.046),n<10&&i.box(e*12.283,18.47,r,7.9,.45,5.98,ht,.024),n%2===0){for(let a=0;a<4;a++)i.box(e*13.09,(a+.5)*.23,r,3.895-a*.406,.23,5.4-a*.406,pt,.013);i.drum(e*13.12,.915,r,1.09,.355,dt,.03,32),Ge(i,e*13.12,1.27,r,.484,7.56,mt,32)}}i.box(e*8.84,17.109,-2.54,2.05,2.98,85,pt,.035),i.box(e*8.84,15.796,-2.54,2.192,.204,85,B),i.box(e*8.84,17.96,-2.54,2.361,.438,85,ht,.027),i.box(e*2.033,27.311,-.18,.425,1.221,81.245,ht,.019);for(let n of[-40.53,40.03])i.arch(0,18.61,n,8.16,9.526,.76,e===1?0:ot,e===1?ot:J,pt,20),i.arch(0,18.61,n+(n<0?.393:-.393),8.441,8.512,.055,e===1?0:ot,e===1?ot:J,B,20),i.box(e*8.84,12.597,n,1.71,12.03,1.32,ht,.019),i.box(e*8.84,3.327,n,1.964,6.654,1.49,dt,.013);i.box(e*16.07,20.31,-2.5,1.73,5.6,85,ht,.019)});jt(s,"Nave apse",e=>{qi(e,t.keyhole,mt),xn(e,t.keyhole,(i,n,r)=>{i.box(0,1.508,-.534,3.078,3.016,.259,dt,.017);for(let o of Ot)i.box(o*1.586,1.62,-.076,.249,3.24,1.17,pt,.016),i.box(o*1.59,1.62,.517,.018,3.221,.021,D,.003),i.box(o*1.573,.17,-.062,.405,.34,1.321,dt,.013);i.box(0,3.341,-.078,3.64,.225,1.329,pt,.012),i.box(0,3.471,-.078,3.496,.036,1.24,D,.002)}),e.box(0,1.627,39.712,2.729,3.254,1.3,dt);for(let i of Ot)e.box(i*8.75,12.3,39.729,15.28,24.6,1.31,ht),e.box(i*10.31,10.649,-44.14,12.37,21.3,1.66,dt),Ge(e,i*4.334,0,-42,.93,15,ht,28),e.box(i*3.553,10.987,39.026,1.31,21.98,1.39,mt,.02);e.box(0,13.961,39.712,3.22,21.37,1.3,ht),e.box(0,3.93,-44.23,8.45,7.86,1.293,ht),Si(e,0,15,-42,3.69,1.8,.98,pt,17),e.orient([0,11.54,-42.3],ut(Tt,ot),()=>{e.ring(0,0,0,2.704,.044,D,100),e.ring(0,0,0,2.544,.024,D,100),ni(e,0,.002,0,2.667,84,.14,D)})}),jt(s,"The stair",e=>{Sf(e),qi(e,t.foot,dt,!1),qi(e,t.crown,dt,!1);for(let[i,n,r]of[[-4.34,-4.34,2.04],[4.34,-4.34,4.08],[4.34,4.34,6.12],[-4.34,4.34,8.16]])Ge(e,i,0,n+xi,.34,r-.27,mt,28)}),m_(s,t)}var g_=w(0,4.92,0),fl=(s,t)=>.14*j(Math.floor((6.42-Math.max(Math.abs(s),Math.abs(t)))/.386)+1,0,6);function x_(s){for(let t=0;t<6;t++){let e=6.42-.386*t,i=.14*(1+t);s.box(0,i-.094,0,e*2,.188,e*2,t===5?pt:t%3===0?dt:ht,.012,{bedded:!0,covered:t<5?e-.428:0});for(let n=0;n<4;n++)s.local(0,i,0,n*ot,()=>{if(s.box(0,0,e-.063,e*2-.118,.006,.014,D),t<5)for(let r=-4;r<=4;r++)s.box(r*1.08,.001,e-.196,.006,.003,.35,B)})}for(let t=0;t<4;t++)s.local(0,.846,0,t*ot,()=>{for(let e of[3.36,1.68])s.box(0,0,e,2*e+.027,.009,.036,D,.002);s.rod([1.68,0,1.68],[3.36,0,3.36],.018,D,8);for(let e=-6;e<=6;e++)s.box(e*.28,.002,2.52,.012,.003,1.648,B);s.box(0,0,3.211,3.287,.006,.008,B),s.box(0,0,1.829,3.287,.006,.008,B),s.drum(3.36,0,3.36,.068,.008,B,.002,24),s.drum(3.36,.008,3.36,.037,.004,D,.001,24)});Li(s,0,.858,0,1.192,B),s.ring(0,.853,0,4.225,.008,B,128),s.ring(0,.853,0,4.463,.008,B,128),ni(s,0,.853,0,4.39,192,.029,B)}function r1(s,t){jt(s,"Chart of four flights",e=>{wi(e,-13.25,13.25,-13.25,13.25,0,2.1,2.1,dt),x_(e);for(let i of[t.iris,t.plinth])qi(e,i,i===t.plinth?pt:mt),xn(e,i,()=>e.box(0,i.height*.5,-.399,i.width,i.height,.027,dt))}),jt(s,"The twenty-four meridians",e=>{for(let i=0;i<24;i++){let n=(i+.5)*Pt/24;e.local(0,0,0,n,()=>{let r=i===0||i===23||i===11||i===12;e.box(0,3.04,12.519,3.371,6.08,.608,mt,.031),e.box(0,1.532,12.101,3.297,3.064,.421,dt,.019),e.box(0,3.11,12.101,3.312,.076,.45,B,.009),e.box(0,5.98,12.101,3.312,.363,.45,pt,.014),r||(Ge(e,0,0,10.163,.311,8.2,i%3?ht:dt,24),s.solids.push({x:10.16*G(n),z:10.16*st(n),r:.36,h:8}),e.rod([0,3.178,11.85],[0,5.79,11.85],.023,D),e.orient([0,4.568,11.87],ut(Tt,-ot),()=>{e.ring(0,0,0,.659,.016,D,28),e.ring(0,.006,0,.587,.009,D,28),e.rod([-.639,0,0],[.639,0,0],.011,D)})),e.box(0,8.495,10.183,2.749,.656,.995,ht,.038),e.box(0,8.858,10.183,2.786,.083,1.21,D,.008),e.box(0,10.682,10.183,.46,3.648,.71,pt,.037),e.box(0,12.634,10.183,2.749,.363,1.086,mt,.023),e.rod([0,6.1,12.365],[0,12.78,12.365],.091,B);for(let o=0;o<9;o++){let a=o/9,l=(o+1)/9,c=(f,d)=>{let p=f*1.27,x=3.07+7.14*st(p);return[d*x*.1321,12.79+6.232*G(p),x]};e.quad(c(a,-1),c(l,-1),c(l,1),c(a,1),i%3?ht:vi);let h=c(a,-1),u=c(l,-1);e.rod(h,u,.096,B,7),o%2===0&&e.rod(h,c(a,1),.054,D,7)}})}e.ring(0,18.703,0,5.21,.189,D,96);for(let[i,n,r]of[[6.91,8.81,.036],[7.39,9.04,.067],[7.584,9.34,.028]])e.ring(0,i,0,n,r,D,120);for(let i=0;i<24;i++)e.local(0,0,0,i*Pt/24,()=>{e.rod([0,7,8.81],[0,8.21,10.051],.019,D),e.rod([0,7,8.81],[0,11.78,9.36],.005,B,5)})})}function n1(s,t,e){let i=new Zn(t,s.mat,e);return i.frustumCulled=!1,i.instanceMatrix.setUsage(Gi),i.userData.cast=!1,s.scene.add(i),i}function s1(s,t){let e=new on,i=new on,n=t?No:D;e.lathe(0,0,0,[[.89,0],[.89,.059],[1.22,.061,B],[1.22,.073,ft],[1.29,.079,D],[1.29,.106,B],[1.17,.109,mt],[1.17,.117,ft],[1.21,.12,D],[1.21,.13,D],[.87,.134,n],[.87,.866,D],[1.21,.87,D],[1.21,.88,ft],[1.17,.883,mt],[1.17,.891,B],[1.29,.894,D],[1.29,.921,ft],[1.22,.927,B],[1.22,.939],[.89,.941],[.89,1]],n,14),i.ball(0,0,0,1,1,1,t?D:mt,24,16),i.ring(0,0,0,.986,.062,t?mt:D,28,6);for(let g of Ot)i.ring(0,g*.693,0,.71,.046,ft,24,6),i.ball(0,g*.944,0,.315,.122,.315,t?ts:ft,14,8);let r=n1(s,e.geometry(),120),o=n1(s,i.geometry(),66),a=new qe,l=new Float32Array(360*9),c=new ri(l,3);c.setUsage(Gi),a.setAttribute("position",c);let h=new ae({uniforms:{uClip:s.u.uCut,uClip2:s.u.uCut2,uEnv:s.u.uEnv,uLive:s.u.uLive,uProbe:s.u.uProbe,uReady:s.u.uHasEnv,uSun:s.u.uSun,opacity:{value:1},uGlass:{value:+t}},vertexShader:`varying vec3 vP;
   void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`
   uniform vec4 uClip,uClip2;uniform float opacity,uGlass,uReady;
   uniform vec3 uSun;uniform samplerCube uEnv,uLive;uniform vec4 uProbe;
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
     if(uProbe.w>.01) {
       env=mix(env,textureLod(uLive,R,.63).rgb,uProbe.w);
       back=mix(back,textureLod(uLive,ray,1.29).rgb,uProbe.w);
     }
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
    gl_FragColor=vec4(col,opacity*min(.943,a));}`,transparent:!0,depthWrite:!1,side:Ee,forceSinglePass:!0}),u=new pe(a,h);u.renderOrder=71,u.frustumCulled=!1,u.userData.cast=!1,u.userData.crystal=!0,s.scene.add(u);let f=new gt,d=new We,p=w(),x=w();function m(g,v,b,_){let M=_>.004&&b>.002;if(r.visible=o.visible=u.visible=M,!M)return;let A=g.p.map(I=>I.multiplyScalar(b).add(v));o.count=A.length,r.count=g.e.length;let y=(t?.034:.024)*_;A.forEach((I,E)=>{f.makeScale(y*2.95,y*2.95,y*2.95).setPosition(I),o.setMatrixAt(E,f)}),g.e.forEach(([I,E],R)=>{p.subVectors(A[E],A[I]);let N=p.length();d.setFromUnitVectors(Bt,p.normalize()),r.setMatrixAt(R,f.compose(A[I],d,x.set(y,N,y)))});let S=0;for(let I of g.faces)for(let E=2;E<I.length;E++)for(let R of[I[0],I[E-1],I[E]])A[R].toArray(l,S),S+=3;h.uniforms.opacity.value=_*(g.faces.length>32?.45:1),a.setDrawRange(0,S/3),c.needsUpdate=r.instanceMatrix.needsUpdate=o.instanceMatrix.needsUpdate=!0}return{set:m,rods:r,beads:o,faces:u}}var Qh=class{constructor(t){this.r=t,this.whole=s1(t,!1),this.cut=s1(t,!0),this.last="",this.body=[this.whole.rods,this.whole.beads,this.cut.rods,this.cut.beads];for(let i of this.body)i.layers.enable(7);t.activeGlass=[...this.body,this.whole.faces,this.cut.faces],this.lamp=new Ps(-7,7,7,-7,.01,25),this.lamp.layers.set(7),this.lamp.position.set(0,19,0),this.lamp.up.set(0,0,-1),this.lamp.lookAt(0,0,0),this.lamp.updateMatrixWorld();let e=new Ri(1280,1280,di);e.compareFunction=Ds,e.minFilter=e.magFilter=Ye,this.target=new ke(1280,1280,{depthTexture:e,format:us}),t.u.uGnomon.value=e,t.u.uGnomonVP.value.multiplyMatrices(this.lamp.projectionMatrix,this.lamp.matrixWorldInverse)}update(t,e,i=null){let n=i||rl(e),r=JSON.stringify(n);if(this.last===r)return;this.last=r;let o=Om(n),a=g_.clone().addScaledVector(Bt,(n.plan||0)*8.72),l=n.section??+(n.mode==="section");this.whole.set(o.projected,a,n.scale,1-l),this.cut.set(o.sliced,a,n.scale*1.19,l),this.info={name:o.poly.name,mode:n.mode,angle:n.angle.slice(),slice:n.slice,height:o.height,vertices:o.poly.points.length,edges:o.poly.edges.length,section:[o.sliced.p.length,o.sliced.e.length,o.sliced.faces.length],alignment:n.plan||0};let c=this.r;c.scene.overrideMaterial=t.shadowMat,t.gl.setRenderTarget(this.target),t.gl.render(c.scene,this.lamp),t.gl.setRenderTarget(null),c.scene.overrideMaterial=null}};var v_=w(0,5,0),y_=67;function t0(s,t){let e=y_,i=1-s/e,n=[[i,0,0,0],[0,i,0,0],[0,0,i,0],[0,0,0,s]].map((o,a)=>{let l=sl(o,t);return l[3]=(a===3?1:0)-l[3]/e,l}),r=v_;return new gt().makeTranslation(r.x,r.y,r.z).multiply(new gt().fromArray(n.flat())).multiply(new gt().makeTranslation(-r.x,-r.y,-r.z))}function Yr(s){let t=1-nt(444,464,s),e=Ce(s,501.07,515,519.4,533);return[-.75*t+.532*e,.484*t+.188*e,.288*t-.243*e]}var oe=4.27,Se=8.48,dl=.661;function o1(){let s=Zh(void 0,185,.02,31,.827),t=[w(-oe-.409,.089,1.265),w(-oe-.418,.089,1.046),w(-oe-.418,.105,.936),w(-oe-.413,.204,.891),w(-oe-.403,.286,.819)];for(let e of s)e.y*Se/10>.286&&e.y*Se/10<Se-.31&&t.push(w(-oe+e.x,e.y*Se/10,e.z+.009));t.push(w(-oe+.199,Se-.274,.839),w(-oe+.15,Se-.261,1.024),w(-oe+.134,Se-.113,1.031),w(-oe+.063,Se-.088,1.034),w(-oe+.018,Se+.037,1.035),w(-oe,Se+.037,.688));for(let e=0;e<=112;e++){let i=J*(1-e/112);t.push(w((oe+.024)*st(i),Se+(oe+.024)*G(i),dl+.483*nt(.4,.13,i)))}for(let e=0;e<18;e++){let i=dl+(6.01-dl)*(e+1)/18+.031;if(e===0){t.push(w(oe,Se+.04,1.177),w(oe,Se-Se/36+.05,1.177));continue}t.push(w(oe,Se-e*Se/36+.036,i),w(oe,Se-(e+1)*Se/36+.036,i))}t.push(w(oe,Se/2+.036,6.42));for(let e=0;e<24;e++){let i=oe-2*oe*(e+1)/24-.034;t.push(w(i,Se/2-e*Se/48+.036,6.42),w(i,Se/2-(e+1)*Se/48+.036,6.42))}return t.push(w(-oe-.156,.034,6.42),w(-oe-.354,.039,6.25),w(-oe-.378,.037,5.45),w(-oe-.39,.037,2.071),w(-oe-.409,.046,1.456),t[0].clone()),t}var e0=Qp(o1()),pl=s=>nt(461,501,s);function Tf(s){return e0.getPointAt(pl(s)).applyMatrix4(t0(0,Yr(s)))}function __(s){Jh(s,-oe,0,0,Se),Ge(s,oe,0,0,.788,Se,ht,54),Si(s,0,Se,0,oe-.293,1.037,.793,pt,23);for(let t of Ot)s.box(t*oe,Se-.078,0,1.91,.169,1.98,dt,.009),s.box(t*oe,Se-.184,0,1.79,.053,1.84,D,.007),s.box(t*oe,-.277,3.35,2.293,.55,8.899,mt,.028),s.box(t*oe,-.39,-2,2.203,.739,2.61,pt,.014);for(let t=0;t<18;t++){let e=(6.01-dl)/18,i=dl+e*(t+.5),n=Se-t*Se/36;s.box(oe,n-.193,i,2.071,.386,e+.012,t%3?ht:pt,.013),s.box(oe,n-.22,i,2.072,.024,e+.016,B)}for(let t=0;t<24;t++){let e=2*oe/24,i=oe-e*(t+.5),n=Se/2-t*Se/48;s.box(i,n-.157,6.42,e+.016,.314,1.91,pt,.014),s.box(i,n-.157,6.42,e+.017,.025,1.915,B)}s.box(oe+.533,4.08,6.663,1.048,.308,1.334,ht,.017),s.box(-oe-.493,-.066,6.42,.964,.127,1.91,dt,.01),s.box(0,-.42,6.42,10.61,.719,2.113,dt,.022);for(let t of[oe,1.31,-1.634]){let e=(t+oe)*Se/(4*oe);Ge(s,t,0,6.49,.289,Math.max(.92,e-.166),dt,24)}s.line(o1(),.041,$a,11),s.orient([0,Se+oe+.273,.604],ut(Tt,ot),()=>{s.drum(0,0,0,.241,.06,B,.008,32),s.ring(0,.061,0,.194,.008,ft),s.ball(0,.075,0,.143,.098,.143,No,24)})}function ko(s){for(let t=-2;t<=2;t++){let e=6*t;Ge(s,e,0,0,.765,9.02,t%2?pt:mt,26),s.box(e,9.36,0,1.988,.658,1.871,ht,.03),t<2&&Si(s,e+3,9.517,0,2.542,1.37,.501,ht,11)}s.box(0,-.373,0,26.1,.741,3.671,ht,.033),s.box(0,-.816,0,26.4,.146,3.799,mt,.009),s.box(0,12.865,0,26,.771,1.76,ht,.019),s.box(0,13.316,0,26.3,.134,1.827,D,.009);for(let t of Ot){s.box(0,12.591,.896*t,26.095,.052,.157,dt,.006),s.box(0,13.197,.896*t,26.095,.072,.157,B,.009);for(let e=-12;e<=12;e++)s.box(e*1.018,12.901,.891*t,1.005,.443,.103,e%6?ht:dt,.008),e%6===0&&s.orient([e*1.018,12.901,.947*t],ut(Tt,t*ot),()=>{s.drum(0,0,0,.172,.022,B,.004,16),s.drum(0,.022,0,.128,.027,ft,.006,16)})}}function b_(s){s.box(-12.295,-.48,0,13.204,.805,13.77,dt,.038);for(let t of Ot)s.box(-12.32+t*3.66,-.016,0,.57,.19,10.997,pt,.014),s.box(-12.32,-.016,5.25*t,6.876,.19,.488,pt,.014),s.box(-12.32+t*3.56,.083,0,.027,.011,10.46,D);s.box(-12.32,-.079,0,6.816,.015,10.064,Qa),s.local(-14.958,.075,5.938,-.326,()=>wf(s)),s.box(-14.95,.008,5.938,3.1,.126,1.439,pt,.011),s.local(-13.82,.79,-4.13,0,()=>ul(s)),s.rod([-13.82,1.17,-4.13],[-13.82,8.92,-4.13],.008,D),s.box(-13.82,9.064,-4.13,8.24,.29,.641,pt,.016),s.local(-17.7,0,0,ot,()=>ko(s))}function wf(s){s.box(0,1.341,0,2.308,2.682,.641,pt,.014),s.box(0,1.336,-.326,2.048,2.611,.052,mt,.008),s.box(0,2.771,0,2.378,.182,.707,pt,.016),s.box(0,2.879,0,2.418,.041,.724,D,.006);for(let t of Ot){s.box(t*.472,1.341,.34,.936,2.618,.094,mt,.011),s.box(t*.987,1.34,.351,.067,2.681,.095,B,.004);for(let e=0;e<3;e++)s.arch(0,1.34,.391,.44+e*.064,.455+e*.064,.012,t>0?-ot:ot,t>0?ot:ot+J,D,27),s.drum(t*.971,.262+.985*e,.413,.052,.189,D,.007,18),s.box(t*1.155,.306+.985*e,0,.025,.027,.611,B,.003);for(let e of Ot)s.box(t*.472+e*.392,1.341,.391,.016,2.48,.012,D),s.box(t*.472,1.341+e*1.237,.391,.799,.016,.012,D);s.box(t*1.158,1.34,0,.02,2.372,.138,dt,.002),s.box(t*1.171,1.34,0,.012,2.357,.012,ft),s.rod([t*.128,1.111,.534],[t*.128,1.587,.534],.033,D,12);for(let e of[1.136,1.566])s.rod([t*.128,e,.377],[t*.128,e,.538],.032,B,12)}}function M_(s){s.local(0,13.32,-9.167,ot,()=>{for(let t of Ot)s.box(t*2.649,.158,0,.981,.368,26.06,dt,.03),s.box(t*2.649,.387,0,1.119,.109,26.152,pt,.013),s.box(t*2.649,.449,0,1.148,.042,26.206,D,.004),s.box(t*.644,3.03,0,.111,.169,26.197,B,.016),s.box(t*.644,3.136,0,.079,.053,26.259,ft,.011);for(let t=-4;t<=4;t++){let e=t*3.183;s.arch(0,.382,e,2.256,2.816,.352,0,J,pt,28);for(let i of Ot)s.arch(0,.382,e+i*.188,2.638,2.687,.052,0,J,D,30);if(Math.abs(t)===4){s.arch(0,.382,e,2.736,2.954,.45,0,J,ht,29),s.arch(0,1.37,e,.749,.886,.231,0,Pt,B,40),s.arch(0,1.37,e,.769,.809,.25,0,Pt,ft,40);for(let i=0;i<20;i++){let n=i*Pt/20;s.rod([.87*G(n),1.37+.87*st(n),e],[1.05*G(n),1.37+1.05*st(n),e],.029,D,6)}}if(t===4)break;for(let i=0;i<6;i++){let n=.005+i*.222;s.arch(0,.382,e+1.592,2.438,2.692,2.957,n,n+.218,ht,4),s.arch(0,.382,e+1.592,2.438,2.692,2.957,J-n-.218,J-n,ht,4)}}})}function S_(s){for(let t of Ot)s.orient([16.276+t*.32,7.71,0],ut(Ae,-t*ot),()=>{for(let[i,n]of[[1,D],[.985,B],[.864,D],[.833,D]])s.ring(0,0,0,4.676*i,.031,n,98,6);ni(s,0,0,0,4.676*.962,96,.079,D);for(let i=0;i<4;i++)s.local(0,.009,0,ot*i,()=>{for(let n of[1.37,2.74])s.box(0,0,n,2*n,.061,.051,D);s.rod([1.37,0,1.37],[2.74,0,2.74],.039,ft,8);for(let n=-5;n<=5;n++)s.box(n*.228,0,2.051,.016,.022,1.315,B)});Li(s,0,.03,0,.982)})}function w_(s){let t=ut(Bt,-.476).multiply(ut(Tt,-.327));s.orient([8.915,-8.044,-17.113],t,()=>{s.arch(0,0,0,26.442,26.787,.29,0,Pt,B,256),s.arch(0,0,.121,26.469,26.736,.07,0,Pt,D,256),s.arch(0,0,-.019,27.446,27.51,.122,0,Pt,ft,256),s.arch(0,0,-.122,25.675,25.742,.109,0,Pt,D,256);for(let e=0;e<144;e++)s.orient([0,0,0],ut(Ae,e*Pt/144),()=>{let i=e%6===0?1.724:e%3===0?.809:.227;s.box(0,26.478-i*.486,.004,e%6?.047:.106,i,.083,D),e%6===0&&(s.box(0,27.093,0,.113,.838,.26,B),s.orient([0,26.595,.039],ut(Tt,ot),()=>{s.drum(0,-.213,0,.369,.388,dt,.008,20),s.ring(0,.184,0,.323,.026,D,24),s.ball(0,.219,0,.149,.071,.149,e%36?D:No,16)}))})})}function T_(s,t){xn(s,t,()=>{let e=t.width*.5,i=t.height*.5;s.box(0,i,-.441,2*e,2*i,.069,mt,.017);for(let n of Ot)s.box(n*(e-.114),i,-.479,.034,2*i-.226,.02,D,.005),s.box(0,i+n*(i-.114),-.479,2*e-.226,.032,.02,D,.005);s.orient([0,i,-.48],ut(Tt,-ot),()=>{s.drum(0,0,0,e*.797,.074,dt,.01,64);for(let n of[.813,.777,.618,.386,.36])s.ring(0,.078,0,e*n,.024,D,96);ni(s,0,.082,0,e*.753,96,.093,D);for(let n=0;n<8;n++)s.local(0,.101,0,n*J/4,()=>{let r=e*.256,o=e*.418;s.rod([r,0,r],[o,0,o],.022,D,7);for(let a of[r,o])s.rod([-a,0,a],[a,0,a],.017,D,7)});s.ball(0,.118,0,e*.125,.17,e*.125,No,22)})})}function a1(s,t){s.leaves4=[];let e=(i,n,r)=>{let o=jt(s,n,r);return o.matrixAutoUpdate=!1,o.frustumCulled=!1,s.leaves4.push({w:i,m:o}),o};e(0,"The knot",__),e(-8.9,"The pool remembered",b_),e(11.31,"Up became west",i=>{i.orient([15.96,7.71,0],ut(Ae,ot),()=>i.local(0,0,18,0,()=>Sf(i,!1))),i.box(16.266,7.71,0,.572,11.92,10.31,dt,.065),i.box(16.532,7.71,0,.102,12.36,10.77,pt,.016),S_(i);for(let n of Ot)Ge(i,16.18,0,n*4.68,.47,13.66,ht,26)}),e(-14.8,"Long transept",i=>{i.local(0,.033,-6.52,0,()=>ko(i)),i.local(0,.033,-11.815,0,()=>ko(i)),M_(i)}),e(17.8,"The other elevation",i=>{i.orient([.3,15.94,-15.211],ut(Ae,J),()=>i.local(0,0,0,ot,()=>ko(i))),i.local(-.2,15.835,-14.202,ot,()=>{i.box(0,.031,0,19.77,.31,3.51,pt,.023),zs(i,[-8,.193,-1.52],[8,.193,-1.52],9)}),i.local(3.2,15.74,-16.42,-.23,()=>wf(i))}),e(-3.4,"Chapel of the cabinet",i=>{i.local(8.94,0,4.84,-.47,()=>wf(i)),i.box(9.45,-.36,2.48,8.94,.719,9.84,ht,.04),i.box(9.45,-.837,2.48,9.19,.229,10.021,dt,.022);for(let n of[6.23,12.91])Ge(i,n,-7.19,4.864,.52,6.3,ht,24)}),e(5.17,"Suspended cloister",i=>{i.orient([0,-.986,-3.11],ut(Ae,J),()=>ko(i));for(let n of Ot)i.local(8.93*n,-14.62,.39,ot,()=>ko(i));i.box(0,-15.35,0,25.031,.92,16.4,dt,.076);for(let n of Ot)i.box(n*12.544,-15.22,0,.069,.103,16.404,D,.016),i.box(0,-15.22,n*8.233,25.063,.103,.069,D,.016);i.box(0,-16,0,25.368,.36,16.647,pt,.04),i.orient([0,-15.919,0],ut(Tt,J),()=>Li(i,0,.276,0,6.33))}),jt(s,"The graduated circle",w_,{cast:!1}),jt(s,"The fixed axes",i=>{for(let n of Ot)i.box(5.927*n,-.384,6.893,4.447,.725,2.118,dt,.031),i.box(5.927*n,-.793,6.893,4.522,.093,2.224,D,.014),i.box(4.31*n,-.369,-4.661,2.063,.704,4.042,pt,.032),i.box(4.31*n,-.799,-4.661,2.161,.153,4.184,dt,.011);i.box(0,-.478,7.996,10.012,.881,.924,dt,.034);for(let n of s.gates)qi(i,n,dt,!1),T_(i,n);i.box(0,-.481,10.78,6.82,.927,6.832,ht,.038),i.box(0,-1.032,10.78,7.21,.197,6.981,mt,.036),i.box(-8.94,-.442,-6.79,4.97,.859,11.971,ht,.023),i.box(-8.94,-.963,-6.79,5.12,.169,12.172,dt,.013);for(let n of Ot)zs(i,[n*3.287,0,7.51],[n*3.287,0,12.097],4),i.box(-8.94+n*2.38,.005,-6.62,.026,.019,10.496,B)})}function l1(s,t,e=Yr(t)){let i=e.join(",");if(s.fourthKey!==i){for(let{w:n,m:r}of s.leaves4)r.matrix.copy(t0(n,e)),r.matrixWorldNeedsUpdate=!0;s.fourthKey=i,s.fourthAngles=e}s.u.uTrace.value=pl(t),s.u.uSource&&s.u.uSource.value.copy(e0.getPointAt(pl(t))).applyMatrix4(s.leaves4[0].m.matrix)}var c1=`
varying vec3 point,normalIn;
varying float crest;
attribute float edge;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 point=p.xyz;normalIn=mat3(modelMatrix)*normal;
 crest=edge;gl_Position=projectionMatrix*viewMatrix*p;
}`,h1=`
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
}`;function Af(s,t,e,i,n,r){let o=new qe,a=new Float32Array(s*t*3),l=new Float32Array(s*t),c=[],h=new ri(a,3).setUsage(Gi);o.setAttribute("position",h),o.setAttribute("edge",new ri(l,1));for(let d=0;d<t;d++)for(let p=0;p<s;p++){let x=s*d+p,m=s*d+(p+1)%s;l[x]=nt(.69,.975,d/(t-1)),d+1<t&&c.push(x,m,x+s,x+s,m,m+s)}o.setIndex(c);let u=new pe(o,e);return u.userData.cast=!1,u.name=n,u.frustumCulled=!1,u.renderOrder=r,i.add(u),{mesh:u,around:s,rings:t,attr:h,update:()=>{h.needsUpdate=!0,o.computeVertexNormals()}}}var zo=class{constructor(t,e){this.group=new zi,t.scene.add(this.group),this.group.visible=!1,this.y=e;let i=new ae({uniforms:t.u,vertexShader:c1,fragmentShader:h1,transparent:!0,side:Ee,depthWrite:!1,forceSinglePass:!0});this.mantle=Af(212,19,i,this.group,"Leading sheet",93),this.spout=Af(47,24,i,this.group,"Rebound",94),this.stem=Af(50,23,i,this.group,"Meniscus",95),this.sites=Array.from({length:212},(o,a)=>{let l=a*Pt/212;return{x:G(l),z:st(l),a:l,rough:.005*G(7*l+.35)+.003*G(13*l+1.12)+.002*st(22*l)}});let n=ye(7847);this.arcs=Array.from({length:42},(o,a)=>({q:Pt*(a+.41*n())/42,r:.00151+.0044*n(),delay:.055+n()*.081,life:.131+n()*.341,h:.016+n()**1.45*.143,travel:n()*.166+.051,veer:(n()-.5)*.94}));let r=new Aa(1,12,8);r.setAttribute("edge",new ri(new Float32Array(r.attributes.position.count).fill(.36),1)),this.spray=new Zn(r,new ae({vertexShader:c1.replace("vec4 p=modelMatrix","vec4 p=modelMatrix*instanceMatrix"),fragmentShader:h1,uniforms:t.u,transparent:!0,depthWrite:!1}),44),this.spray.name="Aerosol",this.spray.frustumCulled=!1,this.spray.userData.cast=!1,this.spray.instanceMatrix.setUsage(Gi),this.spray.renderOrder=96,this.group.add(this.spray),this.matrix=new gt}column(t,e,i,n,r){let{around:o,rings:a,attr:l}=t;for(let c=0;c<a;c++){let h=c/(a-1),u=h*h*(3-2*h),f=n*(.0096+.043*Math.exp(-8*h)+.018*Math.exp(-12*(1-h)));r||(f*=Math.sqrt(1-h*h)),f*=1+.026*G(h*16+e*40);for(let d=0;d<o;d++){let p=Pt*d/o;l.setXYZ(c*o+d,f*G(p)+i*u,-.005+(e+.005)*u,f*st(p)+i*h*.23)}}t.update()}step(t,e,i,n){let r=this.group,o=this.mantle,a=this.stem,l=this.spout,c=t?.age??1,h=!!t&&c>=0&&c<.74;if(r.visible=h||!!n,!r.visible)return;if(r.position.copy(h?t.p:i),r.position.y=this.y,a.mesh.visible=!!n,o.mesh.visible=h&&c<.376,l.mesh.visible=h&&c>.08&&c<.562,this.spray.visible=h,n){let x=nt(556.19,556.678,n)*(1-nt(556.85,557.103,n));this.column(a,Math.max(.004,e-this.y-.025)*(1-nt(556.923,557.161,n)),0,x+.001,!0)}if(!h)return;let u=j(t.strength*.78,.42,1.32);if(o.mesh.visible){let x=j(c/.376),m=.031+.159*(1-(1-x)**1.64),g=G(J*x)**.885*(1-.6*x);for(let v=0;v<o.around;v++){let{x:b,z:_,a:M,rough:A}=this.sites[v],S=(.5+.5*G(11*M+.92*G(4*M)+1.13*x))**3.31*(.53+.29*G(5*M)+.13*G(8*M-.34)+.17*st(2*M)),I=(.042+.014*st(7*M-.85*x)+.009*G(19*M-2*x)+.077*S)*g*u;for(let E=0;E<o.rings;E++){let R=E/(o.rings-1),N=R*R,k=nt(.78,1,R),L=.036*Math.exp(-7*R)-.008*G(J*R)+(.018+.042*x)*N+.008*k,O=m+A+L*(.89+.23*S)+N*.003*G(M*18-R*3),X=-.007+(I+.007)*(N*(2-R)+.115*G(J*R))-.007*k*k-.017*nt(.76,1,x);o.attr.setXYZ(E*o.around+v,O*b,X,O*_)}}o.update()}if(l.mesh.visible){let x=.123*Ce(c,.098,.296,.31,.562)*u;this.column(l,x,.008*G(c*9),.151+.811*Ce(c,.08,.19,.28,.562),!1)}let f=0,d=(x,m,g,v,b)=>{this.matrix.makeScale(v,v*b,v).setPosition(x,m,g),this.spray.setMatrixAt(f++,this.matrix)};for(let x of this.arcs){let m=(c-x.delay)/x.life;if(m<0||m>=1)continue;let g=(.018+.031*G(5*x.q)**2)*(1-m)+4*m*(1-m)*x.h*u,v=.071+x.delay*.48+x.travel*m,b=x.q+x.veer*m;d(v*G(b),g,v*st(b),x.r*Ce(m,0,.069,.83,1),1.02+.71*Math.abs(m-.5))}let p=(c-.261)/.467;p>0&&p<1&&d(.006-.015*p,u*((1-p)*.109+.488*p*(1-p)),.004*p,.0131*Ce(p,0,.12,.864,1),1.081),this.spray.count=f,this.spray.instanceMatrix.needsUpdate=!0}};var yn=.32,_n=73.24,Go=576.8,mr=324.15,Ho=357.76,Qe=.115,A_=s=>nn(s-yn,600);function is(s){if(s>=554&&s<Go){let t=Kn(556.25,Go,s);return ze+.039*nt(554.5,556.95,s)+(rn-ze-.039)*Math.pow(t,1.56)}if(s>=Go||s<yn){let t=Kn(Go,600+yn,s<yn?s+600:s);return ze+(rn-ze)*(1-t)*(1-.816*t+.41*t*t)+.047*nt(.896,1,t)}return s<yn+.124?ze+.047-1.04*(s-yn):s>_n-3.1&&s<_n?_t(rn,ze,((s-_n+3.1)/3.1)**2):ze-.9}function Ef(s,t){for(let e=1;e<s.length;e++)if(t<=s[e][0]){let i=s[e-1],n=s[e],r=j((t-i[0])/(n[0]-i[0])),o=s[Math.max(e-2,0)],a=s[Math.min(e+1,s.length-1)],l=n[0]-i[0];return w(...i.slice(1).map((c,h)=>{let u=h+1,f=(n[u]-o[u])/(n[0]-o[0]),d=(a[u]-i[u])/(a[0]-i[0]);return c+(n[u]-c)*r*r*(3-2*r)+l*r*(1-r)*(f*(1-r)-d*r)}))}return w(...s.at(-1).slice(1))}var u1=[[317,322.51],[324.38,329.98],[331.85,337.62]],Cf=(s,t)=>{let e=j(s)*12,i=Math.floor(e),n=e-i;return t*Ki+Ki-Bo*(i+n*n)+Qe+.024*G(n*J)};function Rf(s){let t,e="N";if(s<246||s>366)return null;if(s<317){let i=Kn(315.05,316.27,s),n=Kn(316.27,317,s);t=w(-3.227,Ki+Qe+.344*(1-i*i)+.051*Math.abs(G(J*n*2))*(1-n),xi-3.11+.71*n*n)}else if(s<322.51){let i=Kn(317,322.51,s);t=w(-3.227,Cf(i,0),xi-2.4+i*4.8)}else if(s<mr)t=Ef([[322.51,-3.227,Qe,-15.6],[323.28,-3.264,Qe,-14.387],[323.84,-2.968,Qe,-13.727],[mr,-2.6,Qe,-13.58]],s);else if(s<324.38)t=w(_t(-2.6,-2.4,Kn(mr,324.38,s)),ar+Qe,-13.58);else if(s<329.98){let i=Kn(324.38,329.98,s);t=w(-2.4+4.8*i,Cf(i,3),_t(-13.58,-13.066,nt(.077,.153,i)))}else if(s<331.85)t=Ef([[329.98,2.4,6.12+Qe,-13.066],[330.43,2.912,6.12+Qe,-13.339],[331,3.33,6.12+Qe,-14.306],[331.85,3.45,6.12+Qe,-15.6]],s);else if(s<337.62){let i=Kn(331.85,337.62,s);t=w(3.45,Cf(i,2),-15.6-4.8*i)}else if(s<343)t=Ef([[337.62,3.45,4.08+Qe,-20.4],[338.36,3.77,4.08+Qe,-21.06],[339.55,4.84,4.17,-21.46],[340.48,5.26,3.176,-20.58],[341.8,5.38,.175,-18.78],[342.23,5.46,.363,-18.51],[342.75,5.53,.136,-18.31],[343,...$e(5.598,.148,-.1).toArray()]],s);else if(s<Ho){let i=Kn(343,Ho,s),n=5.598+5.402*i;t=$e(n,.148,-.1)}else{e="O";let i=s-Ho;t=w(-.1,.148,11-1.686*(1-Math.exp(-i*.286)))}return{p:t,room:e}}var Vo,Wo=120,Zr=315,i0=ut(Ae,ot).multiply(ut(Bt,ot));function E_(){let s=[ut()],t=Rf(Zr),e=ut();for(let i=1;i<=(366-Zr)*Wo;i++){let n=Zr+i/Wo,r=Rf(n);i===Math.round((mr-Zr)*Wo)&&(t.p.y+=ar),r.room!==t.room&&(t.p.sub(w(11,2.2,xi-2.2)).applyQuaternion(i0).add(w(0,0,11)),e.premultiply(i0));let o=r.p.clone().sub(t.p),a=n<343?Bt:pr(r.room,r.p),l=w().crossVectors(a,o),c=n>339.47&&n<341.87?.107:1;if(l.lengthSq()>1e-13){let h=l.length()*c/Qe;e.premultiply(ut(l.normalize(),h)).normalize()}s.push(e.clone()),t=r}return s}function qo(s){let t=Rf(s);if(!t)return null;Vo??=E_();let e=j((s-Zr)*Wo,0,Vo.length-1),i=Math.floor(e),n=Vo[i].clone();if(i<Vo.length-1){let r=Zr+i/Wo,o=Zr+(i+1)/Wo;r<Ho&&o>=Ho?(n.slerp(Vo[i+1].clone().premultiply(i0.clone().invert()),e-i),s>=Ho&&n.premultiply(i0)):n.slerp(Vo[i+1],e-i)}return{id:"lapis-6",p:t.p,q:n,room:t.room,scale:Ce(s,246,249,364,366)}}var ml=class{constructor(t,e,i){this.meshes=[],this.rooms=t;for(let n of Object.values(t)){let r=new ae({uniforms:{...n.u,uBodyClip:{value:new ce(0,0,0,1)}},vertexShader:n.mat.vertexShader,fragmentShader:(i==="Lapis • VI"?`#define LAPIS
`:"")+n.mat.fragmentShader.replace("uniform float uLod;","uniform vec4 uBodyClip;uniform float uLod;").replace("if(outside(vP))discard;","if(outside(vP)||dot(vec4(vP,1.),uBodyClip)<-.00001)discard;"),side:Ee});for(let o=0;o<2;o++){let a=new pe(e,r);o&&(a.material=new ae({uniforms:{...r.uniforms,uBodyClip:{value:new ce(0,0,0,1)}},vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:Ee})),a.visible=!1,a.userData.cast=!1,a.name=i,n.scene.add(a),this.meshes.push({r:n,i:o,o:a})}}}show(t,e,i=w(1,1,1)){for(let{o:c}of this.meshes)c.visible=!1;if(!t||t.scale<.001)return;let n=this.rooms[t.room],r=t.p,o=n.gates.find(c=>(c===t.gem||c===t.afterGem||!c.optical&&c.passable!==!1)&&c.open&&c.enabled&&c.side(r)>=-1e-4&&c.side(r)<e&&c.contains(r,-e)),a=(c,h,u,f,d)=>{let{o:p}=this.meshes.find(m=>m.r===c&&m.i===h);p.layers.set(t.sheet==null?0:1+(t.sheet^(h&&o?.flip||0))),p.visible=!0,p.position.copy(u),p.quaternion.copy(f),p.scale.copy(i).multiplyScalar((t.scale??1)*(h&&o?.ratio||1));let x=p.material.uniforms.uBodyClip.value;d?x.set(d.normal.x,d.normal.y,d.normal.z,d.constant):x.set(0,0,0,1)},l=o||(t.afterGem&&t.afterGem.side(r)<e?t.afterGem:null);if(a(n,0,r,t.q,l?.plane),l){let c=this.meshes.find(h=>h.r===l.out.room&&h.i===1).o;a(l.out.room,1,l.point(r),l.orientation(t.q),l.out.plane),c.scale.copy(i).multiplyScalar((t.scale??1)*(l.ratio||1))}}},n0=class{constructor(t){let e=t.C,i=new on;i.ball(0,0,0,.048,.048,.048,ym,64,40),this.drop=new ml(t,i.geometry(),"Drop"),this.splash=new zo(e,ze),this.r=e,this.rings=[],this.count=0}strike(t,e,i=.9){this.rings.unshift({p:t.clone(),t:e,strength:i}),this.rings.length=Math.min(4,this.rings.length),this.count++}update(t,e,i){let n=nn(t,600),r=+(t>=Go),o=is(n),a=!i&&(n<yn+.124||n>554||n>_n-3.1&&n<_n),l=a?n>=554&&n<Go?nt(554.2,556.9,n):1:0,c=1+.045*G((n>300?n-600:n)*4)+.186*Ce(n,556.12,556.97,557.016,557.61);this.drop.show({p:w(Me.x,o,Me.z),room:"C",q:ut(),sheet:r,scale:l},.062,w(.997/c**.5,c,.997/c**.5));let h=[];if(!i){let f=A_(n);f<9&&h.push({p:Me,age:f,strength:1.32});let d=n-_n;d>=0&&d<9&&h.push({p:Me,age:d,strength:2.17}),n>554&&n<567&&h.push({p:Me,age:n-555.6,strength:.41})}for(let f of this.rings)e-f.t<8&&h.push({...f,age:e-f.t});this.r.u.uDrop.value.forEach((f,d)=>{let p=h[d];p?f.set(p.p.x,p.p.z,p.age,p.strength):f.set(0,0,-1,0)});let u=h.find(f=>f.age>=0&&f.age<.74&&f.strength>.52);this.splash.y=this.r.flat,this.splash.step(u,o,Me,a&&n>556.17&&n<557.236?n:0),this.counter&&this.r.upper?.visible?(this.counter.y=this.r.upper.position.y,this.counter.step(u,o,Me,0)):this.counter&&(this.counter.group.visible=!1)}};function C_(s,t,e,i){let n=w(1,0,0).applyQuaternion(t.q),r=e.clone().lerp(w(0,1,0).applyQuaternion(t.q),Math.min(1,Math.max(0,(Math.abs(i.dot(e))-.38)/.42))).normalize(),o=[[.196,-.282,.146],[.146,-.251,-.137],[.036,-.304,0],[.274,.178,.199],[.274,.178,-.199],[.021,.317,.031]];t:for(let[a,l,c]of o){let h=t.p.clone().addScaledVector(i,a).addScaledVector(r,l).addScaledVector(n,c);for(let f of s.gates){if(!f.enabled||f.optical)continue;let d=f.side(t.p),p=f.side(h);if(d*p>0||Math.abs(d)>1||!f.contains(h,-.5))continue;let x=d>=0?1:-1;h.addScaledVector(f.n,x*Math.min(.016,Math.abs(d))-p)}if(h.distanceTo(t.p)<.226||s.id==="C"&&Math.abs(h.x)<3.4&&Math.abs(h.z)<5.1&&h.y<ze+.036)continue;let u=t.p.clone();for(let f=1;f<=8;f++){let d=t.p.clone().lerp(h,f/8);if(or(s,d,u,.028+(.118-.028)*f/8,!1))continue t;u.copy(d)}return h}return null}var s0=class{constructor(t,e,i){let n=new on;Zm(n,Qe),this.visual=new ml(t,n.geometry(),"Lapis • VI"),this.rooms=t,this.water=e,this.audio=i,this.body=null,this.crossings=[],this.elapsed=0}film(t){this.present(qo(t))}present(t){for(let i of Object.values(this.rooms))i.u.uBall.value.set(1e4,0,0);if(t){let i=this.rooms[t.room].u;i.uBall.value.copy(t.p),i.uBallInv.value.setFromMatrix4(new gt().makeRotationFromQuaternion(t.q)).transpose()}this.visual.show(t,Qe*(t?.scale||1));let e=t?.damp||0;if(e>.051&&!this.drops){let i=new on(3018),n=[];for(let a=0;a<48;a++){let l=ut(Bt,a*2.3999632297).multiply(ut(Ae,Math.acos(1-(a+.51)/24))),c=.00181+(.0051+.0021*Math.sin(a*1.3))*i.rng()**1.7,h=Bt.clone().applyQuaternion(l).multiplyScalar(Qe-39e-5);for(i.orient(h,l,()=>i.ball(0,0,0,c,c*.78,c*.97,64,10,7));n.length<i.v.length;)n.push(...h.toArray())}let r=i.geometry();r.setAttribute("aCap",new Be(n,3)),this.drops=new ml(this.rooms,r,"Lapis • surface tension");let o={value:1};for(let{o:a}of this.drops.meshes)a.material.uniforms.uFilm=o,a.material.vertexShader=`attribute vec3 aCap;uniform float uFilm;
`+a.material.vertexShader.replace("m*vec4(position,1.)","m*vec4(mix(aCap,position,uFilm),1.)");this.wetness=o}this.drops&&(this.wetness.value=.138+.862*Math.sqrt(e),this.drops.show(e>.051?t:null,(Qe+.009)*(t?.scale||1)))}fallAt(t,e,i="C",n=0){this.body={id:"lapis-6",room:i,sheet:n,p:t.clone(),v:e.clone(),q:ut(),scale:1,wet:!1,rests:!1},this.crossings=[],this.elapsed=0,this.present(this.body)}launch(t){let e=this.rooms[t.room],i=pr(e.id,t.p),n=w(0,0,-1).applyQuaternion(t.q),r=C_(e,t,i,n);if(!r)return null;let o=n.dot(i);o<-.34&&n.addScaledVector(i,-.34-o).normalize();let a=this.body={id:"lapis-6",room:e.id,sheet:t.sheet||0,p:r,q:ut(),v:n.multiplyScalar(3.66),scale:1,wet:!1,rests:!1};return this.crossings=[],this.elapsed=0,this.present(a),a}reset(){this.body=null,this.crossings=[],this.present(null)}step(t,e){if(!this.body||this.body.rests||this.body.freeze)return;this.elapsed+=t;let i=Math.max(1,Math.ceil(t*144)),n=t/i;for(let r=0;r<i;r++)this.move(n,e);this.present(this.body)}move(t,e){let i=this.body;if(i.journey){i.journey.move(i,t,e);return}let n=this.rooms[i.room],r=pr(n.id,i.p);if(i.gem){let x=i.gem;i.v.y-=.224*t;let m=i.p.clone().addScaledVector(i.v,t);if(i.q.premultiply(ut(Tt,t*3.73)),x.side(m)>0){i.p.copy(m);return}i.p=x.point(m),i.q=x.orientation(i.q),i.v=x.direction(i.v).multiplyScalar(x.ratio),i.scale=1,i.afterGem=x.out,i.gem=null,this.crossings.push(x.id);return}i.v.addScaledVector(r,-7.6*t);let o=i.p.clone().addScaledVector(i.v,t),a=ja(n,i.p,o,.016);if(a){let x=a.gate;o=x.point(o).addScaledVector(x.out.n,1e-4),i.p=x.point(i.p),i.v=x.direction(i.v),i.q=x.orientation(i.q),i.room=x.out.room.id,i.sheet^=x.flip,x.ratio&&x.ratio!==1&&(i.v.multiplyScalar(x.ratio),i.scale=j(i.scale*x.ratio,.11,6),i.paper=x.out),r=x.direction(r),n=x.out.room,this.crossings.push(x.id)}i.paper&&i.paper.side(o)>.126*Math.max(1,i.scale)&&(i.scale=_t(i.scale,1,1-Math.exp(-3.54*t)),Math.abs(1-i.scale)<.002&&(i.scale=1,i.paper=null));let l=Qe*i.scale,c=0;if(n.id==="C"){let x=Math.abs(o.x)<3.303&&Math.abs(o.z)<5.033;if(c=x?-.541:0,x&&o.z<-4.135&&Math.abs(o.x)<1.367&&(c=-.405+.086*j(Math.floor((-o.z-4.271)/.176),0,3)),o.z>7.245&&o.z<12.68&&o.x>-7.99&&o.x<6.9&&i.p.y>5.61&&(c=5.65),o.x>-7.7&&o.x<-5.46&&o.z>=-4.6&&o.z<7.27){let m=Math.ceil((o.z+4.6)/.349)*5.65/34;m<i.p.y+.15&&(c=m)}x&&n.upper?.visible&&o.y+l>=n.upper.position.y&&i.p.y<=n.upper.position.y&&i.v.y>0&&(o.y=n.upper.position.y-l,i.v.y*=-.271,this.water.strike(o,e,2.44),this.audio?.fx("water",n.id,o,.81,{aloft:!0,rate:.789})),x&&o.y<n.flat+l&&!i.wet&&(i.wet=!0,i.damp=1,this.water.strike(o,e,1.71),this.audio?.fx("water",n.id,o,.79,i.afterGem?{binaural:!0}:void 0),i.v.multiplyScalar(i.afterGem?.17:i.freeSpin?.247:.57))}else n.id==="N"?c=$h(o,i.p.y):n.id==="O"&&(c=fl(o.x,o.z));let u=r.z>.001?o.clone().sub($e(o.x,.016)).dot(r):o.y-c,f=i.v.dot(r);if(i.contact=u<l+.021,u<l){o.addScaledVector(r,l-u),f<-.61&&!i.wet&&this.audio?.fx("strike",n.id,o,Math.min(.9,-f*.126)),f<0&&i.v.addScaledVector(r,-f*(Math.abs(f)<.39?1:i.wet&&i.afterGem?1.073:1.43));let x=r.clone().multiplyScalar(i.v.dot(r));i.v.sub(x).multiplyScalar(Math.exp(-(i.wet?2.8:.981)*t)).add(x),i.v.length()<.047&&this.elapsed>.7&&(i.rests=!0,i.v.set(0,0,0))}for(let x of n.gates){if(!x.enabled||x.optical)continue;let m=x.side(i.p),g=x.side(o);if(x.contains(o,-l)&&(m<=-.055||!x.open||x.passable===!1)&&Math.abs(g)<l){let v=m<0?-1:1;o.addScaledVector(x.n,l*v-g),i.v.addScaledVector(x.n,-1.52*i.v.dot(x.n))}}let d=Th(n,o,i.p,l,i.v);d>0&&(i.contact=!0),d>0&&f<0&&u>=l&&i.v.dot(r)>=-1e-5&&d<.4&&(i.v.multiplyScalar(Math.exp(-.981*t)),this.elapsed>.7&&i.v.length()<.046&&(i.rests=!0,i.v.set(0,0,0))),d>.84&&!i.wet&&e-(i.lastStrike??-1/0)>.057&&(this.audio?.fx("strike",n.id,o,Math.min(.65,d*.121)),i.lastStrike=e);let p=w().crossVectors(r,i.v);i.freeSpin&&!i.wet?i.q.premultiply(ut(i.freeSpin.clone().normalize(),i.freeSpin.length()*t)).normalize():p.lengthSq()>1e-6&&i.q.premultiply(ut(p.clone().normalize(),p.length()*t/l)),i.p.copy(o)}};var Xo=w(1.054,.139,-2.218),Yo=w(.182,.21,-3.969),Zo=46.3,a0={room:"C",p:w(-3.02,1.286,4.575),q:gi([-3.02,1.286,4.575],[.52,2.462,-4.77]),fov:58,focus:9};var r0=s=>new We().setFromRotationMatrix(s);function R_(s,t,e){let i=t.t-s.t,n=j((e-s.t)/i),r=n*n*(3-2*n);return s.v.map((o,a)=>_t(o,t.v[a],r)+n*(1-n)*i*(s.d[a]*(1-n)-t.d[a]*n))}function P_(s){s.forEach((t,e)=>{let i=s[Math.max(0,e-1)],n=s[Math.min(s.length-1,e+1)];t.d=t.v.map((r,o)=>{if(i===t||n===t||t.still)return 0;let a=(r-i.v[o])/(t.t-i.t),l=(n.v[o]-r)/(n.t-t.t);return a*l<=0?0:2*a*l/(a+l)})})}var o0=class{constructor(t){this.g=t;let e={time:0,room:"C",m:new gt,back:new gt,rot:ut(),id:"pool"};this.charts=[e],this.keys=[];let i=this.keys,n=(c,h,u,f=52,d=Bt,p=!1)=>{let x=Wi(h),m=Wi(u),g=x.distanceTo(m),v=r0(e.m).multiply(gi(x,m,d)),b=i.at(-1);if(b&&b.t>=c)throw Error("Nonmonotone camera key "+c);b&&v.dot(b.q)<0&&v.set(-v.x,-v.y,-v.z,-v.w),i.push({t:c,q:v,still:p,v:[...x.applyMatrix4(e.m).toArray(),...v.toArray(),f,g]})},r=(c,h,u,f,d,p,x=Bt)=>{let m=t[h];if(e.room!==m.room.id)throw Error("Incorrect chart "+h);n(c,w(u,f,0).applyMatrix4(m.m),d,p,x);let g=e.m.clone().multiply(m.out.map),v=g.clone().invert();e={time:c,m:g,back:v,rot:r0(v),room:m.out.room.id,id:h},this.charts.push(e)};n(0,Xo,Yo,Zo,Bt,!0),n(1.6,Xo,Yo,Zo,Bt,!0),n(4.98,[.724,.166,-2.846],[.18,-.067,-4.525],43),n(8.77,[-.021,.237,-3.963],[-.247,-.024,-5.059],39),n(12.36,[-.428,.145,-4.681],[-.205,-.038,-5.114],36),n(15.61,[-.733,.105,-4.447],[-.124,-.017,-5.086],36),n(21.53,[-1.852,.337,-2.882],[-1.44,.404,-4.18],44),n(25.6,[-2.021,.8,-3.46],[-1.5,.781,-4.13],43),n(29.21,[-1.143,.939,-3.272],[-1.5,.794,-4.12],39),n(34.12,[-.325,1.027,-2.338],[-.769,.833,-4.666],47),n(38.6,[.781,1.16,-2.676],[3.913,1.69,-5.19],49),n(43.6,[2.931,1.39,-3.234],[4.199,1.36,-4.682],46),n(47.32,[3.86,1.579,-4.231],[4.221,1.514,-4.634],40),n(51.43,[3.534,1.919,-3.676],[4.172,1.978,-4.568],45),n(56.2,[2.836,1.985,-.764],[3.092,2.323,-5.38],54),n(60,[1.536,1.531,2.13],[.448,2.181,-6.921],56),n(65,[.716,2.103,2.559],[-.441,2.432,-7.57],55),n(70.93,[-.44,5.388,-.58],[.03,1.016,-6.73],58),n(73.96,[-.27,5.779,-.908],[.162,1.204,-6.024],58),n(77.9,[.66,5.65,-1.19],[.27,1.516,-6.54],59),n(83.55,[-1.851,4.349,-2.44],[.396,1.73,-7.8],56),n(89.5,[-1.418,3.044,-4.862],[.07,1.07,-8.38],54),n(94.1,[.578,2.197,-5.945],[.37,.347,-10.12],55),n(98,[.648,1.76,-6.882],[.174,-.477,-11.5],54),r(101,"threshold",.326,1.636,[-.167,-1.395,-13.51],55),n(103.4,[.138,7.254,7.585],[.05,.962,-4.549],56),n(107.26,[-.636,7.543,6.557],[-.294,.424,-7.5],61),n(111.37,[-1.187,7.346,6.179],[-4.511,6.33,6.73],59),n(114.92,[-.289,7.386,6.254],[-.022,7.815,8.323],56),n(117.46,[.873,7.674,6.332],[1.827,7.941,8.301],56),n(120.52,[2.139,7.269,5.622],[4.129,6.059,5.524],58),n(122.66,[2.96,6.283,3.448],[4.445,5.77,-4.59],58),n(126.53,[5.973,3.978,-3.415],[4.425,3.22,-5],55),n(129.9,[4.63,1.853,-6.837],[4.478,1.656,-5.91],56);let o=(c,h,u,f=1.896,d=.28,p=60)=>{let x=w(_e.x+f*G(h),u,_e.z+f*st(h)),m=w(_e.x+st(h)*d,u+.17,_e.z-G(h)*d);n(c,x,m,p)};o(132.22,-2.85,1.732,1.466,.16),o(137.51,-2.19,1.701,1.36,.479,65),o(141.87,-1.604,1.393,1.733,.724,66),o(146.25,-1.03,1.601,1.741,.79,66),o(150.87,-.3,1.719,1.396,.28,57),o(154.86,.388,1.856,1.844,.686,63),o(159.02,1.145,2.238,2.462,.529,67),o(162.61,1.273,2.719,2.727,.086,67),o(167.98,.427,2.042,2.071,-.537,63),o(172.21,-.446,1.533,1.659,-.669,63),o(176.85,-1.491,1.48,1.612,-.54,61),o(181.59,-2.527,2.084,1.333,-.243,57),o(183.82,-2.868,2.5,1.44,-.097,57),n(187.38,[5.954,2.291,-6.342],[6.08,1.758,.78],52),n(192.88,[6.37,1.343,-3.529],[6.37,1.453,1.9],40),n(196.28,[6.365,1.212,-2.28],[6.366,1.514,2.41],38),n(200,[6.566,1.451,-1.977],[6.368,1.485,1.442],42),n(204.44,[7.522,1.766,-1.573],[11.79,1.365,1.994],55),n(206.78,[9.398,1.637,-1.463],[12.277,1.515,2.057],59),n(209.57,[9.872,1.43,1.331],[12.162,1.497,2.091],57),n(214.41,[10.488,1.29,3.935],[12.19,1.454,2.1],59),n(218.67,[12.231,1.652,4.071],[12.436,1.434,2.83],57),n(221.72,[12.95,1.794,3.693],[12.67,1.69,2.803],61),n(225,[12.972,1.653,2.128],[12.612,1.58,1.809],67),n(228.12,[12.968,1.397,.414],[12.648,1.482,1.382],64),n(231.22,[11.924,1.135,.089],[12.442,1.24,1.253],60),n(235.5,[9.808,1.635,.477],[12.215,1.462,2.28],62),n(239.93,[9.69,1.742,2.437],[12.15,1.469,2.159],61),n(243.46,[9.652,1.712,4.37],[12.256,1.46,2.231],55),n(246.7,[10.515,1.61,3.687],[13.13,1.537,1.411],61),r(250,"cabinet",.249,1.467,[18.92,1.85,-3.71],58),n(253.37,[.275,1.483,34.766],[-.194,2.937,10.49],63),n(257.41,[1.778,2.183,31.7],[-.862,12.69,5.727],68),n(263.84,[3.478,5.063,19.81],[-3.331,7.628,1.049],64),n(269.86,[-1.14,4.88,6.79],[-.881,1.139,-9.339],58),n(275.46,[-5.734,3.268,-6.711],[-2.14,2.58,-17.87],59),n(278.16,[-4.262,1.51,-12.316],[-3.596,.396,-15.985],56);let a=(c,h,u,f,d,p,x,m,g=57)=>n(c,hf(h,u,f,d),hf(h,p,x,m),g);for(let c=0;c<4;c++){let h=280+c*8;a(h,c,-3.613,1.548,3.38,-3.569,c?2.198:.77,-1.555,58),a(h+2.368,c,-3.526,2.119,1.072,-3.58,2.711,-2.6,59),a(h+5.02,c,-3.525,3.294,-1.763,-3.434,3.366,-4.859,58),c<3?a(h+6.812,c,-3.626,3.582,-3.232,-2.177,3.353,-4.725,59):a(h+6.77,c,-3.554,3.587,-2.106,-3.56,3.398,-3.68,59)}r(311.43,"crown",-.041,1.548,[-5.643,9.193,-15.55],59),n(312.63,[-3.465,1.557,-14.406],[-4.125,.95,-15.457],55),n(314.08,[-3.874,1.036,-14.715],[-3.611,.216,-15.967],49),n(316.24,[-3.943,1.573,-15.141],[-3.227,2.464,-20.818],44),n(317.59,[-3.937,1.22,-15.274],[-3.22,2.08,-19.64],45),n(320.54,[-3.966,1.299,-16.538],[-3.24,1.151,-17.141],48),n(322.36,[-4.18,.979,-16.12],[-3.248,.298,-15.803],55),n(324.146,[-3.655,.628,-14.182],[-2.531,.155,-13.636],56),n(325.74,[-3.636,1.237,-12.125],[-1.259,.746,-13.583],64),n(327.22,[-2.528,2.275,-10.836],[.048,6.539,-13.027],45),n(328.55,[-.857,3.671,-10.871],[1.254,6.801,-13.165],34),n(329.79,[.975,5.296,-10.628],[2.393,6.48,-13.06],43),n(331.91,[4.464,7.665,-11.723],[3.35,6,-15.39],59),n(333.48,[5.865,7.883,-13.536],[3.465,5.697,-16.644],54),n(336.96,[5.085,6.358,-16.771],[3.45,4.645,-20.237],51),n(340.054,[6.528,5.459,-18.792],[4.979,3.72,-20.957],54),n(342.58,[5.736,2.456,-16.752],[5.52,.405,-18.4],61),n(345.68,[4.969,1.094,-17.716],[6.725,.416,-18.533],58);for(let[c,h,u,f,d]of[[348,5.69,1.331,.102,.581],[351.5,7.123,1.54,-.08,.751],[354.73,8.59,1.386,-.148,.719],[357,9.768,1.523,.156,.566]])n(c,$e(h,u,f),$e(h+2.32,d),60,w(0,st(vn(h)),G(vn(h))));r(359.41,"hinge",.07,1.514,$e(14,1.403),59,Ae),n(361,[.131,1.721,9.858],[0,3.978,0],59),n(365.42,[-2.239,2.915,7.919],[.04,4.739,0],63),n(371.08,[-5.95,4.999,5.427],[0,4.653,0],61),n(375.96,[-6.288,9.551,4.667],[0,3.971,0],61),n(381.2,[-.554,10.828,4.099],[0,.707,0],55),n(386.16,[.126,10.898,3.871],[0,.587,0],54),n(391.74,[5.014,8.096,6.84],[.092,4.883,0],56),n(396.26,[5.53,4.141,2.657],[0,4.858,0],61),n(399.93,[6.612,3.807,1.037],[0,4.92,0],55),n(404.87,[6.72,4.098,-3.831],[0,4.98,0],61),n(410.84,[3.123,6.375,-6.113],[0,4.61,0],62),n(416.57,[-1.556,4.394,-6.994],[0,4.617,0],59),n(423.39,[-4.889,2.631,-3.219],[0,4.657,0],63),n(428.65,[-5.891,1.788,.72],[0,3.78,0],66),n(433.41,[-6.332,2.698,1.621],[.416,4.033,-.096],61),n(438.32,[-5.7,3.145,-3.879],[-.427,3.56,-8.984],60),n(442.24,[-1.766,2.779,-6.767],[.027,3.18,-9.683],57),r(445,"iris",.006,2.273,[.227,4.307,-14],61),n(449,[-1.66,3.371,11.29],[-2.063,7.219,-.821],67),n(453.2,[-6.51,4.279,9.028],[-5.651,4.629,-.47],67),n(457.18,[-7.168,2.848,4.853],[-5.177,1.986,.416],57),n(461,[-4.885,1.308,2.811],Tf(461),49);let l=[[.03,-5.162,1.551,2.548],[.1,-5.452,4.12,2.948],[.18,-5.28,8.437,4.837],[.258,-3.363,11.193,4.676],[.332,.214,12.635,5.988],[.42,2.982,10.973,4.189],[.506,2.077,9.648,5.498],[.6,1.867,7.643,8.645],[.659,1.082,6.231,8.868],[.729,.017,5.507,8.936],[.82,-2.817,3.911,8.791],[.899,-5.539,2.024,7.991],[.955,-5.533,1.641,5.622],[1,-4.909,1.468,3.758]];for(let[c,h,u,f]of l){let d=.5-G(Math.asin(1-2*c)/3),p=461+40*d;n(p,[h,u,f],Tf(p),c<.15?48:53)}n(505.25,[-8.614,5.21,12.314],[-3.19,4.68,.66],58),n(511.6,[-25.573,16.081,35.755],[-.482,.052,-1.75],59),n(516.22,[-30.311,24.962,38.444],[1.15,.608,-1.55],54),n(520.48,[-25.44,18.533,34.815],[.688,.941,-1.774],58),n(525.5,[-9.654,6.179,9.004],[-9.063,2.407,-7.377],56),n(529.6,[-9.011,2.344,-3.38],[-8.927,2.021,-12.162],53),n(532.4,[-8.887,1.638,-9.337],[-8.94,1.367,-14.981],52),r(534.5,"latch",.006,1.57,[-8.812,1.364,-16.963],55),n(537.3,[-4.514,1.368,8.566],[-1.208,1.141,-2.657],57),n(541.86,[-1.518,1.307,4.373],[-.544,.753,-4.185],51),n(546.62,[.831,.424,-.225],[-1.355,.776,-4.07],44),n(550.29,Xo,Yo,Zo,Bt,!0),n(553.63,Xo,Yo,Zo,Bt,!0),n(555.81,[.858,.093,-2.771],[.482,-.056,-3.867],39),n(558.01,[.771,.19,-3.164],[.48,is(558.01),-3.87],43),n(561.53,[.113,1.222,-2.537],[.48,is(561.53),-3.87],52),n(566.86,[-.827,4.122,-2.597],[.48,is(566.86),-3.87],56),n(572.08,[.126,8.591,-2.517],[.48,is(572.08),-3.87],53),n(575.69,[.491,11.92,-3.541],[.48,is(575.69),-3.87],54),r(578.37,"oculus",0,2.44,[.48,17.23,-3.87],54,Ae),n(581.03,[.484,12.923,-4.326],[.48,is(581.03),-3.87],53),n(586.9,[1.783,7.973,-4.092],[.48,is(586.9),-3.87],55),n(591.22,[2.119,4.639,-2.692],[.48,is(591.22),-3.87],49),n(595.72,[1.353,1.347,-2.18],[.48,is(595.72),-3.87],45),n(598.76,Xo,Yo,Zo,Bt,!0),n(600,Xo,Yo,Zo,Bt,!0),P_(i)}gentlePose(t){let e=this.pose(t),i=this.charts.findLast(d=>d.time<=t),n=r0(i.m).multiply(e.q),r=[0,0,0,0],o=2.22+.67*Ce(t,211,216,232,239)+.85*Ce(t,312,319,340,345);for(let d=-6;d<=6;d++){let p=d/7,x=j(t+o*p,0,600),m=d?this.pose(x):e,g=this.charts.findLast(_=>_.time<=x),v=r0(g.m).multiply(m.q),b=(1+Math.cos(J*p))*(n.dot(v)<0?-1:1);r[0]+=b*v.x,r[1]+=b*v.y,r[2]+=b*v.z,r[3]+=b*v.w}let a=new We().fromArray(r).normalize().premultiply(i.rot),l=t<359.41?vn(e.p.x)*nt(343.25,347.52,t):0,c=w(0,st(l),G(l)).applyQuaternion(a.clone().invert()),h=Math.atan2(c.x,c.y),u=(1-nt(.84,.973,Math.abs(c.z)))*(1-nt(1.39,2.21,Math.abs(h)));a.multiply(ut(Ae,-h*u));let f=nt(1.4,4.2,t)*(1-Ce(t,547,550,554,556))*(1-nt(596,598.58,t));return e.q.slerp(a,f),e.fov+=j(7.5-.188*(e.fov-39),2.21,7.5),e}pose(t){t=j(t,0,600);let e=j(this.keys.findLastIndex(h=>h.t<=t),0,this.keys.length-2),i=this.charts.findLast(h=>h.time<=t),n=R_(this.keys[e],this.keys[e+1],t),r=w(...n.slice(0,3)).applyMatrix4(i.back),o=new We().fromArray(n,3).normalize().premultiply(i.rot),a=(h,u=1,f=Bt)=>{o.slerp(gi(r,h,f),u),n[8]=_t(n[8],r.distanceTo(h),u)},l=()=>{let h=w(),u=0;for(let f=-6;f<=6;f++){let d=t+f*.055,p=1+st(J*f/7),x=qo(d),m=x.p;d>=mr&&t<mr&&(m=this.g.crown.point(m)),x.room==="O"&&i.room==="N"&&(m=this.g.plinth.point(m)),h.addScaledVector(m,p),u+=p}return h.multiplyScalar(1/u)};if(t>314.73&&t<mr&&a(l(),Ce(t,314.73,316.34,323.35,324.15)*.84),t>325.56&&t<344.54&&a(l(),Ce(t,325.56,327.69,342.3,344.54)*.8),t>346&&t<357.76){let h=vn(r.x);a(l(),Ce(t,346,348.9,356.12,357.76)*.59,w(0,st(h),G(h)))}if(t>460.42&&t<501.5){let h=pl(t),u=w();for(let f=-4;f<=4;f++)u.add(e0.getPointAt(j(h+.00296*f)));u.multiplyScalar(1/9).applyMatrix4(t0(0,Yr(t))),a(u,Ce(t,460.42,462.86,499.32,501.5)*.842)}let c=t<132||t>184?-J:Xr(r);return{room:i.room,p:r,q:o,fov:n[7],focus:n[8],bearing:c,t,chart:i.id,sheet:+(i.id==="oculus")}}};var bn=class{constructor(){this.reset()}reset(){this.v=0,this.force=0,this.last=0}advance(t,e,i,n,r=6.4,o=.14){if(!n)return t;if(t===e)return this.reset(),e;let a=Math.max(1,Math.ceil(n*130)),l=n/a,c=this.v;for(let h=0;h<a;h++){let u=e-t,f=Math.sign(u),d=i*r,p=d*1.14,x=f*Math.min(i,Math.sqrt(2*p*Math.abs(u))),m=Math.abs(x)<Math.abs(this.v)?p:d,g=this.v;this.v+=j(x-this.v,-m*l,m*l),this.v*=Math.exp(-o*l);let v=.5*(g+this.v)*l;if((u-v)*f<=1e-8){this.v=0,t=e;break}t+=v}return this.last=c,this.force=(this.v-c)/n,t}},gs=class{constructor(){this.reset()}reset(){this.x=this.v=0}sample(t,e,i=19,n=.44){let r=Math.max(1,Math.ceil(t*170)),o=t/r;for(let a=0;a<r;a++)this.v+=o*((e-this.x)*i*i-2*n*i*this.v),this.x+=o*this.v;return Math.abs(e-this.x)<1e-6&&Math.abs(this.v)<1e-5&&(this.v=0,this.x=e),this.x}};var Xi=.977,Ko=.33,c0=.135,h0=9,xs=Xi+Ko*h0,I_=Qn.y+h0*c0,Bn=9.31,gr=2.48,Jo=ot*gr,vs=Bn+Jo,ns=vs+2.135,kn=ns+Jo,Pf=Qn.z-Bn,If=I_+gr,f1=If+ns-vs,$i=kn+2.52,zn=-2.207,xr={start:Xi,crest:xs,mouth:Bn,vertical:vs,bend:ns,crown:kn,finish:$i},Di=s=>j((s-Bn)/gr,0,ot)+j((s-ns)/gr,0,ot),vr=s=>w(0,st(Di(s)),G(Di(s))),L_=s=>w(0,G(Di(s)),-st(Di(s))),xl=s=>s>=Xi&&s<xs,gl=c0/Ko,p1=s=>Qn.y+c0*j(Math.floor((s-Xi)/Ko)+1,0,h0),l0=s=>.947*j((s-kn)/($i-kn))**2;function an(s,t=0,e=0){if(s<0)return w(t,e,Sh.z-s);if(s<Bn)return w(t,Qn.y+j(s-Xi,0,xs-Xi)*gl+e,Qn.z-s);if(s>=kn)return w(t,f1+gr-e,Pf+s-kn);if(s>=vs&&s<ns)return w(t,If+s-vs,Pf-gr+e);let i=Di(s);return w(t,(s<vs?If:f1)-(gr-e)*st(i),Pf-(gr-e)*G(i))}var u0=(s,t)=>s.clone().sub(an(t)).dot(vr(t));function m1(s,t){let e=an(s,t);return xl(s)&&Math.abs(t)>.205&&(e.y=p1(s)),e}function g1(s,t,e){let i=s.ribbon,n=vr(i),r=j(u0(s.p,i)+t.dot(n),.172,2.055),o=j(s.p.x+t.x,-1.068,1.068),a=t.dot(L_(i)),l=j(i+a,0,$i-.09),c=ut(Tt,Di(l)-Di(i));s.q.premultiply(c).normalize(),e.applyQuaternion(c),s.p.copy(an(l,o,r)),s.ribbon=l}var d1=(s,t=.072)=>s<-t?0:s>t?s:(s+t)**2/(4*t);function Vs(s){let t=j((s-Xi+.072)/.144)-j((s-xs+.072)/.144),e=Di(s)+Math.atan(t*gl),i=an(s,l0(s));s>0&&s<Bn&&(i.y=Qn.y+(d1(s-Xi)-d1(s-xs))*gl);let n=w(0,st(e),G(e)),r=w(2*.947*j((s-kn)/2.52)/2.52,G(e),-st(e)),o=Math.hypot(1,t*gl)*r.length(),a=.003+.009*nt(.63,Xi,s)+.0077*(1-nt(.19,.225,Math.abs(s)))+.004*(1-nt(.022,.044,Math.abs(s+2.11)));return{p:i.addScaledVector(n,a),normal:n,tangent:r.normalize(),scale:o}}var jr=[-1,1],Lf=(s,t,e)=>an(s,t,e).toArray();function D_(s,t,e,i,n,r,o,a=8){let l=[];for(let c=0;c<=a;c++)l.push(Lf(_t(t,e,c/a),i,n));s.line(l,r,o,9)}function jo(s,t,e,i,n,r,o,a,l,c=!1){s.id=s.rng();let h=(u,f,d)=>Lf(u,f+(c?l0(u):0),d);for(let u=0;u<l;u++){let f=_t(t,e,u/l),d=_t(t,e,(u+1)/l),p=h(f,i,r),x=h(f,n,r),m=h(d,n,r),g=h(d,i,r),v=h(f,i,o),b=h(f,n,o),_=h(d,n,o),M=h(d,i,o);s.quad(p,x,m,g,a,null,[.935,.936,.941,.94]),s.quad(M,_,b,v,a),s.quad(p,g,M,v,a),s.quad(x,b,_,m,a),u||s.quad(p,v,b,x,a),u===l-1&&s.quad(m,_,M,g,a)}}function N_(s){for(let i=0;i<h0;i++){let n=Xi+(i+.5)*Ko,r=Qn.y+(i+1)*c0,o=Qn.z-n;for(let a of jr){let l=a*.735;s.box(l,r-.127,o,1.052,.254,Ko-.003,i===3?ht:pt,.009),s.box(l,r-.02,o+.156,1.053,.027,.026,Fn,.006),s.box(l,r+5e-4,o+.119,1.038,.002,.006,D),s.box(l,r-.083,o+.165,1.034,.019,.012,mt,.002),s.box(a*.209,r-.091,o,.009,.185,Ko-.002,B,.002)}}jo(s,Xi,xs,-1.225,1.225,-.106,-.268,dt,1);let t=[[xs,Bn,9,1],[Bn,vs,8,7],[vs,ns,4,1],[ns,kn,8,7],[kn,$i,5,2]],e=0;for(let[i,n,r,o]of t)for(let a=0;a<r;a++,e++){let l=(n-i)/r,c=i+a*l,h=c+l;jo(s,c+.0016,h-.0016,-1.255,1.255,0,-.295,e%6===4?ht:pt,o);for(let u of jr){let f=u*1.237;jo(s,c,h,f-.036,f+.036,-.086,-.221,mt,o),jo(s,c,h,f-.041,f+.041,-.102,-.11,D,o)}e%2===0&&s.orient(an(c+.064,0,-.292),ut(Tt,Di(c+.064)),()=>{s.box(0,-.035,0,2.456,.081,.117,B,.008),s.box(0,-.077,0,2.355,.008,.012,D)})}for(let[i,n,...r]of[[Xi,xs,8,1],...t]){let o=Math.max(8,r[0]*r[1]*2);jo(s,i,n,-.204,.204,.011,i<xs?-.174:.001,dt,o,!0);for(let a of jr){let l=a*.194;jo(s,i,n,l-.006,l+.006,.013,.008,ft,o,!0);let c=[];for(let h=0;h<=o;h++){let u=_t(i,n,h/o);c.push(Lf(u,l0(u)+a*.148,.016))}s.line(c,.0062,B,7)}}for(let i of jr)for(let[n,r]of[[zn,-.002],[.002,Xi]]){let o=an((n+r)/2,i*.182);s.box(o.x,o.y+.004,o.z,.009,.004,r-n,D,.001)}for(let i=0;i<=80;i++){let n=1.139+i*.25,r=i%4===0;if(n>$i-.045)break;s.orient(an(n,l0(n),.011),ut(Tt,Di(n)+(xl(n)?Math.atan(gl):0)),()=>{for(let o of jr)s.box(o*.159,.001,0,r?.051:.022,.003,r?.009:.005,r?ft:D),r&&s.drum(o*.112,2e-4,0,.0073,.002,qt,4e-4,10)})}}function U_(s){for(let t of jr){let e=t*1.19,i=t>0?kn+.186:$i-.154,n=[Xi+.161,Xi+1.151,Xi+2.141,xs,5.339,6.719,8.099,Bn,Bn+Jo/3,Bn+Jo*2/3,vs,ns,ns+Jo/3,ns+2*Jo/3,kn,i];for(let[r,o]of n.entries()){let a=Math.max(0,xl(o)?p1(o)-an(o).y:0);if(s.orient(an(o,e),ut(Tt,Di(o)),()=>{s.drum(0,a-.002,0,.058,.046,B,.005,14),s.drum(0,.037+a,0,.041,.039,D,.003,14),s.drum(0,.053+a,0,.021,.809-a,B,.0015,10);for(let c of[.287,.803])s.drum(0,c,0,.03,.029,D,.002,10);s.ball(0,.862,0,.044,.038,.044,qt,12,8),(!r||r===n.length-1)&&(s.ball(0,.91,0,.052,.049,.052,D,16,10),s.drum(0,.946,0,.021,.01,mt,.001,12))}),!r)continue;let l=n[r-1];for(let c of[.858,.301])D_(s,l,o,e,c,c>.5?.029:.009,c>.5?D:B,Di(l)===Di(o)?1:12)}}for(let t of[Bn,vs,ns,kn])s.orient(an(t),ut(Tt,Di(t)),()=>{for(let e of jr){let i=1.204*e;s.box(i,-.159,0,.189,.372,.092,B,.011),s.rod([i+e*.106,-.153,0],[i,-.153,0],.056,D,16),s.rod([i+e*.109,-.153,0],[i,-.153,0],.028,mt,12)}})}function x1(s){let t=jt(s,"The ogee • nines and the pitch of a falling body",e=>{N_(e),U_(e)});return s.shell=null,t}var _r=s=>({...s,p:s.p.clone(),q:s.q.clone()}),yr=s=>s.ribbon!=null?vr(s.ribbon):pr(s.room,s.p),$o=(s,t)=>s==="N"&&t.x>4.706&&t.x<=11.37&&Math.abs(t.z-xi)<2.937&&t.y<5.18;function Qo(s,t,e=0){if(s==="C"){if(t.z>=7.245&&t.z<12.702&&t.x>-7.99&&t.x<6.917&&e>3.57)return 5.65;if(t.x>=-7.689&&t.x<=-5.452&&t.z>=-4.598&&t.z<7.363){let i=j((t.z+4.598)/11.835)*5.65;if(i<=e+.62)return i}}else{if(s==="N")return $h(t,e);if(s==="O")return fl(t.x,t.z)}return 0}function F_(s,t,e,i=.104){let n=s.id;if(n==="C")t.x=j(t.x,-12.963,13.077),t.z=j(t.z,-15.237,15.235),t.y=j(t.y,Math.abs(t.x)<3.32&&Math.abs(t.z)<5.052?ze+.048:.047,18.17);else if(n==="N")t.x=j(t.x,-15.076,15.076),t.z=j(t.z,-43.131,39.299),t.y=j(t.y,.044,26.3);else if(n==="O"){let r=Math.hypot(t.x,t.z),o=11.84;r>o&&(t.x*=o/r,t.z*=o/r),t.y=j(t.y,fl(t.x,t.z)+.045,18.43)}else n==="F"?(t.x=j(t.x,-41,41),t.z=j(t.z,-36,46),t.y=j(t.y,-24.6,37.95)):n==="E"?(t.x=j(t.x,-10.56,10.56),t.z=j(t.z,-15.77,15.86),t.y=j(t.y,.055,16.22)):n==="G"?(t.x=j(t.x,-12.12,12.12),t.z=j(t.z,-12.14,11.79),t.y=j(t.y,.048,21.2)):(t.x=j(t.x,-2.732,2.732),t.z=j(t.z,-2.96,2.96),t.y=j(t.y,.044,4.375));for(let r of s.gates){if(!r.enabled||r.optical)continue;let o=r.side(e),a=r.side(t);if(r.swing&&o>=1.149999&&a<1.15&&r.contains(t,-.08)){t.addScaledVector(r.n,1.15-a);continue}Math.abs(a)>i+.001||!r.contains(t,-.017)||(o>=-1e-6?(!r.open||r.passable===!1||!r.contains(t,.035))&&a<o&&t.addScaledVector(r.n,Math.min(i,o)-a):a>o&&t.addScaledVector(r.n,Math.max(-i,o)-a))}return t}function v1(s){let{p:t,room:e}=s;if(s.ribbon!=null)return u0(t,s.ribbon);if($o(e,t))return j(t.clone().sub($e(t.x,0)).dot(yr(s)),.065,3.96);let i=Qo(e,t,t.y-1.44);return j(t.y-i,.065,24)}function O_(s,t,e,i){if(s!=="C"&&s!=="N"||s==="N"&&($o(s,t)||$o(s,e)))return;let n=t.y-i,r=Qo(s,t,n+.124);if(r<.61||Math.abs(n-r)>.66)return;let o=l=>r-Qo(s,l,r+.124)<.61;if(o(e))return;let a=e.z;e.z=t.z,!o(e)&&(e.z=a,e.x=t.x,o(e)||(e.z=t.z))}function B_(s,t,e,i,n={}){let r=e[s.room],o=s.p.clone(),a=yr(s),l=o.clone().add(t);if(r.course&&r.id==="C"){let f=8.24-l.z;if(s.ribbon==null&&f>.45&&f<xr.start+.03&&Math.abs(l.x)<1.055&&l.y>5.822&&l.y<7.693&&t.z<0&&o.z>7.251&&(s.ribbon=8.24-o.z),s.ribbon!=null)if(s.ribbon<.69&&t.z>0)delete s.ribbon;else return g1(s,t,i),null}if($o(r.id,l)&&$o(r.id,o)){let f=ut(Tt,vn(l.x)-vn(o.x)),d=w(l.x,2.2,xi);l.sub(d).applyQuaternion(f).add(d),s.q.premultiply(f),i.applyQuaternion(f)}let c=ja(r,o,l,.031);if(c){let f=c.gate;return s.p.copy(f.point(l)).addScaledVector(f.out.n,2e-5),s.q.premultiply(f.rot),s.room=f.out.room.id,s.sheet^=f.flip,i.applyQuaternion(f.rot),r.course&&f.id==="threshold"&&Math.abs(s.p.x)<1.06&&s.p.y>5.83&&s.p.y<7.701?s.ribbon=8.24-s.p.z:delete s.ribbon,f.ratio&&f.ratio!==1&&i.multiplyScalar(f.ratio),f}let h=n.radius||.061;F_(r,l,o,h);let u=n.walking?a.clone().multiplyScalar(.693):null;return Th(r,l,o,h,null,u),n.walking&&O_(r.id,o,l,n.stand||1.575),s.p.copy(l),null}var ta=class{constructor(t,e,i){this.rooms=t,this.pose=_r(e),this.place=_r(e),this.listener=i,this.vel=w(),this.up=yr(e),this.pace=0,this.y=v1(e),this.lifted=!1,this.wheel=0,this.pointer=[0,0],this.gates=[],this.data=[],this.atlas=new gt,this.record(!0),this.order=e.bearing??-J,this.bearing=Xr(e.p),this.pose.rowBits=e.rowBits??t.C.rows.reduce((n,r,o)=>n|(this.order>r.theta?1<<o:0),0),this.walking=Math.abs(this.y-1.54)<.4}record(t=!1){let{p:e,q:i,room:n,fov:r}=this.pose,o=this.data.at(-1),a=this.listener?.hinge?.()??0,l=this.listener?.mechanisms?.(),c=p=>!!l!=!!p.mechanisms||!!l&&l.some((x,m)=>Math.abs(x-p.mechanisms[m])>.023);if(!t&&o&&o.room===n&&!c(o)&&o.p.distanceTo(e)<(this.inspect?.015:.123)&&o.q.angleTo(i)<(this.inspect?.037:.109)&&Math.abs(o.fov-r)<2.4&&Math.abs(o.hinge-a)<.023)return;if(!t&&!this.inspect&&o&&o.length>(this.repeated?3.2:38)){let p=this.data.findIndex(x=>x.room===n&&!c(x)&&x.length<o.length-(this.repeated?2.65:19)&&x.p.distanceToSquared(e)<.006084&&x.rowBits===this.pose.rowBits&&(x.sheet??0)===(this.pose.sheet??0)&&Math.abs(x.fov-r)<4&&Math.abs(x.hinge-a)<.012&&x.q.angleTo(i)<.128&&!this.rooms[n].gates.some(m=>m.side(e)*m.side(x.p)<0&&m.contains(e,-.2)));p>=0&&(this.repeated=!0,this.data.length=p+1,o=this.data[p],this.atlas=o.atlas)}let h=o?o.length:0,u=this.atlas,f=e.clone().applyMatrix4(u),d=new We().setFromRotationMatrix(u).multiply(i);o&&(h+=f.distanceTo(o.eye)+d.angleTo(o.look)*.72+Math.abs(r-o.fov)*.009+Math.abs(o.hinge-a)*5.8+(l&&o.mechanisms?Math.min(5.4,Math.max(...l.map((p,x)=>Math.abs(p-o.mechanisms[x])))*3.6):0)),this.data.push({..._r(this.pose),eye:f,look:d,length:h,atlas:u,hinge:a,mechanisms:l,gateN:this.gates.length}),this.data.length>(this.simplifyAt||5600)&&(this.data=this.data.filter((p,x,m)=>{if(x%2===0||x===m.length-1)return!0;let g=m[x-1],v=m[x+1];if(p.atlas!==g.atlas||p.atlas!==v.atlas||p.rowBits!==g.rowBits||p.rowBits!==v.rowBits)return!0;let b=(p.length-g.length)/Math.max(1e-6,v.length-g.length);return g.p.clone().lerp(v.p,b).distanceToSquared(p.p)>.013**2||Math.abs(_t(g.hinge,v.hinge,b)-p.hinge)>.022||p.mechanisms&&(!g.mechanisms||!v.mechanisms||p.mechanisms.some((_,M)=>Math.abs(_t(g.mechanisms[M],v.mechanisms[M],b)-_)>.021))||Math.abs(_t(g.fov,v.fov,b)-p.fov)>.55||g.q.clone().slerp(v.q,b).angleTo(p.q)>.032}),this.simplifyAt=Math.max(5600,this.data.length+1350))}look(t,e){this.pointer[0]+=t,this.pointer[1]+=e}zoom(t){this.inspect=null,this.pose.fov=j(this.pose.fov+t,19,86)}floor(){this.inspect=null,this.walking=!0,this.y=1.575,this.lifted=!1,this.snap=!0}frame(t,e,i=!1){if(this.inspect)if(e.lift||e.forward||e.side||e.pan||e.tilt||this.pointer[0]||this.pointer[1])this.inspect=null;else return this.inspect.frame(this,t,i);let n=this.pose,r=n.p,o=n.q;e.lift||(this.liftSign=1);let a=yr(n),l=(i?.00174:.00246)*n.fov/55,c=-this.pointer[0]*l+(e.pan||0)*t*(i?.71:1.22),h=-this.pointer[1]*l+(e.tilt||0)*t*(i?.54:1.02);if(this.pointer=[0,0],c&&o.premultiply(ut(a,c)),h){let _=Math.asin(j(w(0,0,-1).applyQuaternion(o).dot(a),-1,1));o.multiply(ut(Tt,j(_+h,-1.558,1.558)-_))}let u=w(0,0,-1).applyQuaternion(o),f=w().crossVectors(u,a);f.lengthSq()<1e-6&&(f=Tt.clone().applyQuaternion(o)),f.normalize();let d=w().crossVectors(a,f).normalize(),x=(e.slow?.413:i?1.34:e.fast?5.33:2.36)*(.23+.77*nt(20,43,n.fov))*(this.metric||1);this.metric&&(this.metric=_t(this.metric,1,1-Math.exp(-t*3.1)));let m=w().addScaledVector(d,e.forward||0).addScaledVector(f,e.side||0).addScaledVector(a,(e.lift||0)*(this.liftSign||1));!this.walking&&n.room==="F"&&m.addScaledVector(a,(e.forward||0)*u.dot(a));let g=m.lengthSq()>1e-5;e.lift&&(this.walking=!1,this.lifted=!0,this.snap=!1),m.clampLength(0,1).multiplyScalar(x);let v=Math.ceil(Math.max(.009,t)*102),b=t/v;for(let _=0;_<v;_++){this.vel.lerp(m,1-Math.exp(-b*(i?7:15.6)));let M=this.vel.length()*b;if(M<2e-6&&!this.snap)continue;let A=this.vel.clone().multiplyScalar(b);if(this.walking&&n.room!=="F"){let R=yr(n),N=$o(n.room,r),k=n.ribbon!=null?u0(r,n.ribbon):N?r.clone().sub($e(r.x,0)).dot(R):r.y-(this.rooms[n.room].movingFloor?.(r)??Qo(n.room,r,r.y-this.y+.124)),L=j(this.y-k,-1.86*b,1.86*b);A.addScaledVector(R,L),Math.abs(k-this.y)<.008&&(this.snap=!1)}if(A.lengthSq()<1e-13)continue;let y=r.x,S=r.y,I=r.z,E=B_(n,A,this.rooms,this.vel,{walking:this.walking&&this.y>1.18&&this.y<1.96,stand:this.y});if(E){if(m.applyQuaternion(E.rot),this.gates.push(E.id),E.ratio&&E.ratio!==1){let R=w(y,S,I),N=E.out.point(r),k=E.hit(R,N,0)?.p||R,L=new gt().makeRotationFromQuaternion(E.out.rot);L.setPosition(k.clone().sub(E.point(k).applyQuaternion(E.out.rot))),this.atlas=this.atlas.clone().multiply(L),m.multiplyScalar(E.ratio),this.metric=E.ratio,this.snap=this.walking}else this.atlas=this.atlas.clone().multiply(E.out.map);this.record(!0),this.listener?.cross?.(E),E.id==="oculus"&&(this.walking=!1,this.lifted=!0,this.liftSign=-(this.liftSign||1))}if(n.room==="C"&&n.p.distanceTo(_e)<5.16){let R=Xr(n.p),N=Ha(R-this.bearing);if(Math.abs(N)<.3){for(let[k,L]of this.rooms.C.rows.entries()){let O=Ha(L.theta-this.bearing);O>=0&&O<N&&(n.rowBits|=1<<k),O<0&&O>=N&&(n.rowBits&=~(1<<k))}this.order=j(this.order+N,-J,J),n.bearing=this.order}this.bearing=R}else this.bearing=Xr(n.p);this.pace+=E?M:Math.hypot(r.x-y,r.y-S,r.z-I),this.pace>.848&&this.walking&&(this.pace-=.848,this.listener?.step?.(n))}if(g&&Math.abs(u.dot(yr(n)))<.983){u=w(0,0,-1).applyQuaternion(o);let _=gi(r,r.clone().add(u),yr(n));o.slerp(_,1-Math.exp(-t*(i?3.9:2.36)))}return this.record(),n}branch(t){let{eye:e,look:i,length:n,atlas:r,gateN:o,hinge:a,...l}=t;return this.pose=_r(l),this.atlas=r,this.gates.length=o,this.data.length=this.unwoundIndex+1,this.inspect=null,this.vel.set(0,0,0),this.pointer=[0,0],this.up=yr(this.pose),this.y=v1(this.pose),this.walking=Math.abs(this.y-1.54)<.4,this.snap=!1,this.lifted=!1,this.liftSign=1,this.order=l.bearing??-J,this.bearing=Xr(l.p),this.record(!0),this.pose}returnToFilm(t=!1,e=0){return this.record(!0),this.clock=0,this.length=this.data.at(-1).length,this.duration=Math.max(e,this.length<.02?0:j(this.length/(t?2.86:5.42),.59,t?31:17.5)),this.duration}unwind(t){if(this.clock+=t,!this.duration||this.clock>=this.duration)return null;let e=this.length*(1-nt(0,this.duration,this.clock)),i=j(this.data.findLastIndex(u=>u.length<=e),0,this.data.length-2);this.unwoundIndex=i;let n=this.data[i],r=this.data[i+1],o=j((e-n.length)/Math.max(1e-6,r.length-n.length)),a=n.eye.clone().lerp(r.eye,o),l=n.look.clone().slerp(r.look,o),c=n;if(n.atlas!==r.atlas){let u=a.clone().applyMatrix4(n.atlas.clone().invert());ja(this.rooms[n.room],n.p,u,0)&&(c=r)}let h=c.atlas.clone().invert();return{...c,p:a.applyMatrix4(h),q:l.premultiply(new We().setFromRotationMatrix(h)),hinge:_t(n.hinge,r.hinge,o),mechanisms:n.mechanisms&&r.mechanisms?n.mechanisms.map((u,f)=>_t(u,r.mechanisms[f],o)):c.mechanisms,fov:_t(n.fov,r.fov,o),bearing:_t(n.bearing||0,r.bearing||0,o),focus:_t(n.focus||4,r.focus||4,o)}}};var k_=`
attribute vec4 aPrint;
varying vec2 vUV;
varying vec3 vP,vN,vX;
varying vec4 vInk;
void main(){
 vec4 v=instanceMatrix*vec4(position,1.);
 vP=v.xyz;vUV=uv*2.-1.;vN=normalize(instanceMatrix[2].xyz);
 vX=normalize(instanceMatrix[0].xyz);vInk=aPrint;
 gl_Position=projectionMatrix*viewMatrix*v;
}`,y1=`
uniform float uMoistTime,uHasEnv;
uniform samplerCube uEnv,uLive;
uniform sampler2D uGrit,uStrata,uMirror;
uniform mat4 uMirrorVP;
${Nh}
uniform vec4 uProbe;
uniform float uHasMirror;
uniform vec3 uSun;
uniform vec4 uCut,uCut2;
varying vec2 vUV;
varying vec3 vP,vN,vX;
varying vec4 vInk;
float oval(vec2 q,vec2 c,vec2 r){return length((q-c)/r)-1.;}
void main(){
 if(dot(uCut,vec4(vP,1.))<-.0001||dot(uCut2,vec4(vP,1.))<-.0001)discard;
 float age=uMoistTime-vInk.x;
 float t=age/vInk.y;
 if(t>=1.||t<0.)discard;
 vec2 p=vUV;
 vec2 st=vec2(vP.x+vP.y*.564,vP.z+vP.y*.891);
 vec3 grit=texture2D(uGrit,st*2.93).rgb;
 vec3 cell=texture2D(uStrata,st*1.61).rgb;
 float seed=cell.b*.48+grit.g*.52;
 float ink=abs(vInk.w);
 float cap=0.,shape,pressure=1.;
 bool sole=abs(vInk.z)>.5;
 if(vInk.z<-.15&&!sole){
   float distance=p.y;
   float furrow=.011*sin(distance*59.)+.053*sin(distance*8.17)+.026*cos(distance*19.74);
   float deficit=smoothstep(4.,22.,distance);
   float w=.461+.061*sin(distance*3.14)+.033*sin(distance*24.141)+.036*sin(distance*11.2);
   float bleed=.13*deficit*(1.+sin(distance*18.8+cell.r)+.59*cos(distance*46.2));
   shape=abs(p.x+furrow)-w+bleed;
   cap=.86+.123*sin(distance*5.3);
 }else if(sole){
   p.x*=sign(vInk.z);
   p.x+=.112*p.y+.109*sin(p.y*3.);
   float front=oval(p,vec2(-.019,.368),vec2(.765,.493));
   float heel=oval(p,vec2(.068,-.565),vec2(.576,.291));
   float bridge=oval(p,vec2(.317,-.181),vec2(.274,.374));
   shape=min(min(front,heel),bridge);
   // The sole is printed by pressure, with unloaded gaps in the waist.
   float band=sin(53.*p.y+4.7*abs(p.x)+.381*cell.g);
   float w=min(.76,fwidth(band)*.65);
   float grooves=smoothstep(.56-w,.76+w,band)*(1.-smoothstep(.25,.76,w));
   float outside=length((p-vec2(-.38,.29))*vec2(1.9,1.27));
   pressure=1.-(.44+.22*cell.r)*grooves;
   pressure*=.72+.21*smoothstep(-.77,-.14,shape)+.156*smoothstep(.27,1.06,outside);
   shape+=.017*cos(41.*p.x)+.014*sin(71.*p.y);
   // Gaps in the heel and the trailing edge dry first, not a uniform fade.
   shape+=t*.23*(1.-pressure)+.068*(grit.b-.48);
 }else{
   float tip=max(0.,abs(p.y)-.68);
   float edge=abs(p.x+.06*sin(st.y*54.)+.054*(cell.g-.5));
   shape=length(vec2(edge,tip*2.32))-.49;
   cap=pow(max(0.,1.-abs(p.y)),.69);
   if(vInk.z>.1)shape=length(p)-.758;
 }
 float gritBand=(seed-.49)*.228+(cell.r-.48)*.121;
 float porous=step(0.,vInk.w);
 // First the glossy film vanishes. A broader diffusing stain lingers
 // on porous cut faces long after the highlights have gone.
 float wick=porous*.135*(1.-exp(-age*.76));
 float s=shape+gritBand+.335*t*t+.22*t*(cell.g-.49);
 float aa=clamp(fwidth(s),.018,.34);
 float dark=(1.-smoothstep(wick-aa,wick+aa+.094,s))*(1.-smoothstep(.12,1.,t+.21*(seed-.5)));
 float liquid=(1.-smoothstep(-.033-aa,.023+aa,s+.16*t))*(1.-smoothstep(.025,.69,t+.14*(cell.g-.48)));
 float rim=exp(-abs(s+.141*t)*19.)*liquid;
 vec3 v=normalize(vP-cameraPosition);
 vec3 along=normalize(cross(vN,vX));
 float trace=vInk.z<-.15&&!sole?1.:0.;
 float groove=cos(23.5*p.x+1.727*cell.g+.41*sin(11.03*p.y));
 vec3 n=normalize(vN+vX*(.154*rim*sign(p.x)+.034*(grit.r-.5)+trace*.037*groove)
                 +along*(.016*(grit.g-.5)+.053*rim*(cell.g-.5)));
 float f=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.);
 vec3 R=reflect(v,n);
 vec3 refl=textureLod(uEnv,R,.81).rgb;
 if(uProbe.w>.001){
   float local=1.-smoothstep(1.1,7.7,distance(vP,uProbe.xyz));
   refl=mix(refl,textureLod(uLive,R,1.24).rgb,local*uProbe.w*.68);
 }
 if(uHasMirror>.5&&abs(vP.y)<.023&&vN.y>.987){
   vec4 q=uMirrorVP*vec4(vP,1.);
   vec2 uv=q.xy/q.w*.5+.5+n.xz*(.089+.076*rim);
   float trim=smoothstep(.002,.035,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
   refl=mix(refl,silverAt(uv,.36+.69*t),trim);
 }
 // This is a thin water film, not blue paint. Quench diffuse return
 // while leaving the stone grain visible. At grazing angles the rim
 // catches the exact specular image of the window on the other side.
 vec3 color=mix(vec3(.018,.027,.033),vec3(.098,.081,.058),porous);
 float gloss=(.37+.397*f+.133*trace)*liquid;
 color=mix(color,refl*vec3(.844,.964,1.025)+vec3(.04,.068,.076),gloss);
 color+=rim*(.126+.29*f+.28*refl.g)*vec3(.736,.872,.912);
 float key=pow(max(0.,dot(R,uSun)),149.);
 color+=vec3(.91,.789,.592)*liquid*key*(.61+.772*rim);
 if(trace>.5){
   float fine=pow(max(0.,groove),12.);
   color+=vec3(.086,.119,.131)*liquid*fine*(.58+.38*grit.b);
   color+=vec3(.169,.208,.216)*liquid*pow(max(0.,dot(R,normalize(vec3(-.44,.684,-.13)))),17.);
 }
 float a=ink*(.362*dark+.382*liquid+.217*rim)*(sole?pressure:.69+.31*cap);
 if(a<.005)discard;
 gl_FragColor=vec4(color,min(.895,a));
}`,z_=`
attribute vec4 aPrint;
attribute vec3 aAcross;
varying vec2 vUV;
varying vec3 vP,vN,vX;
varying vec4 vInk;
void main(){
 vP=position;vUV=uv;vN=normal;vX=aAcross;vInk=aPrint;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`,Df=class{constructor(t){let e=this.geometry=new qe;for(let[r,o]of Object.entries({position:3,normal:3,aAcross:3,aPrint:4,uv:2}))e.setAttribute(r,new ri(new Float32Array(o*1280),o).setUsage(Gi));let i=[];for(let r=0;r<639;r++)i.push(2*r,2*r+1,2*r+2,2*r+2,2*r+1,2*r+3);e.setIndex(i);let n=new ae({uniforms:t.u,vertexShader:z_,fragmentShader:y1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});this.mesh=new pe(e,n),this.mesh.frustumCulled=!1,this.mesh.userData.cast=!1,this.mesh.renderOrder=6,this.mesh.name="A shear film • one line on two floors",this.clear(),t.scene.add(this.mesh)}clear(){this.index=this.mesh.count=0,this.until=-1,this.mesh.visible=!1,this.last=null,this.geometry.setDrawRange(0,0)}vertex(t,e,i,n,r,o){this.index>=640&&this.clear();let a=this.index++,l=w().crossVectors(t.tangent,t.normal).normalize(),c=this.geometry.attributes;for(let h=0;h<2;h++){let u=a*2+h,f=t.p.clone().addScaledVector(l,(h-.5)*i).addScaledVector(t.normal,.00154);c.position.setXYZ(u,f.x,f.y,f.z),c.normal.setXYZ(u,...t.normal.toArray()),c.aAcross.setXYZ(u,...l.toArray()),c.aPrint.setXYZW(u,n,r,-.287,o),c.uv.setXY(u,2*h-1,e)}for(let h of Object.values(c))h.addUpdateRange(a*2*h.itemSize,2*h.itemSize),h.needsUpdate=!0;this.mesh.count=this.index,this.mesh.visible=!0,this.until=Math.max(this.until,n+r),this.geometry.setDrawRange(0,Math.max(0,(this.index-1)*6)),this.last=e}add(t,e,i,n,r,o){if(this.last!=null&&this.last<0&&e>=0){this.vertex(Vs(-12e-5),-12e-5,i,n,r,o);let a=this.index-1;this.geometry.index.array.fill(2*a,6*a,6*a+6),this.geometry.index.needsUpdate=!0,this.vertex(Vs(12e-5),12e-5,i,n,r,o)}this.vertex(t,e,i,n,r,o)}},f0=class{constructor(t,e,i){this.capacity=e;let n=new Ln(1,1);this.data=new Lr(new Float32Array(4*e),4).setUsage(Gi),n.setAttribute("aPrint",this.data);let r=new ae({uniforms:t.u,vertexShader:k_,fragmentShader:y1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),o=this.mesh=new Zn(n,r,e);o.instanceMatrix.setUsage(Gi),o.frustumCulled=!1,o.renderOrder=7,o.userData.cast=!1,o.name=i,this.clear(),t.scene.add(o)}add(t,e,i,n,r,o,a,l,c){let h=this.index++%this.capacity,u=w().crossVectors(i,e).normalize();if(u.lengthSq()<.5)return;let f=w().crossVectors(e,u).normalize(),d=new gt().makeBasis(u.multiplyScalar(n),f.multiplyScalar(r),e);d.setPosition(t.clone().addScaledVector(e,.00116));let p=this.mesh;p.setMatrixAt(h,d),this.data.setXYZW(h,o,a,l,c),this.data.needsUpdate=p.instanceMatrix.needsUpdate=!0,p.visible=!0,p.count=Math.min(this.index,this.capacity),this.until=Math.max(this.until,o+a)}clear(){this.index=this.mesh.count=0,this.until=-1,this.mesh.visible=!1}},d0=class{constructor(t){this.app=t,this.prints={},this.rand=ye(40423),this.clear()}clear(){for(let t of Object.values(this.prints))t.clear();this.ribbon?.clear(),this.spray?.clear(),this.wet=0,this.count=0,this.previous=-100,this.side=-1,this.high=-.115,this.shore=0,this.app.rooms.C.u.uShore.value.set(-.115,-.115,0)}update(t){let e=this.app,i=e.rooms.C;for(let n of Object.values(e.rooms))n.u.uMoistTime.value=e.clock;for(let n of[...Object.values(this.prints),this.ribbon,this.spray])n?.mesh.visible&&n.until<e.clock&&n.clear();this.wet*=Math.exp(-t/29),i.flat>this.high-1e-6&&i.flat>-.083?(this.high=i.flat,this.shore=1):(this.high=_t(this.high,i.flat,1-Math.exp(-t*.026)),this.shore=j(this.shore-t/68)),i.u.uShore.value.set(i.flat,this.high,this.shore)}line(t,e){let i=this.app;this.ribbon??=new Df(i.rooms.C);let n=t<0,r=j((t-zn)/($i-zn)),o=Vs(t),a=(.213-.107*r)*(.961+this.rand()*.038);!n&&t<.94&&(o.p.y+=.0012),(Math.abs(t+.09)<.21||Math.abs(t-.86)<.089||Math.abs(t+2.11)<.025)&&(o.p.y+=.0051);let l=t<-1.91||!n&&t<.971,c=j(1.21-r*.791)*e;if(this.ribbon.add(o,t,a,i.clock,(l?113:85)*(1-.32*r),(l?1:-1)*c),this.rand()<.338*(1-r*.39)){let h=w().crossVectors(o.tangent,o.normal).normalize(),u=(this.rand()<.5?-1:1)*(.039+.061*this.rand())*(1-r*.375);this.spot(o.p.clone().addScaledVector(h,u),o.normal,o.tangent,.0026+.0121*this.rand()**1.84,c)}}spot(t,e,i,n,r=1){let o=this.app;this.spray??=new f0(o.rooms.C,160,"Capillary run-off"),this.spray.add(t,e,i,n*2.31,n*2.83,o.clock,26+36*this.rand(),.25,-r)}step(t,e){let i=this.app,n=i.rooms[t.room],r=t.p.clone(),o=t.ribbon,a=o!=null?vr(o):pr(t.room,r),l=w(0,0,-1).applyQuaternion(t.q).projectOnPlane(a).normalize(),c=e.vel.clone().projectOnPlane(a);c.lengthSq()>.01&&c.dot(l)>0&&l.lerp(c.normalize(),.551).normalize(),this.side*=-1;let h=w().crossVectors(l,a).normalize();r.addScaledVector(h,this.side*.104),o!=null?r.copy(m1(o,r.x)):t.room==="N"&&a.z>.001?r.addScaledVector(a,-r.clone().sub($e(r.x,.012)).dot(a)):r.y=Qo(t.room,r,t.p.y-e.y+.137);let u=t.room==="C",f=u&&o==null&&Math.abs(r.x)<3.345&&Math.abs(r.z)<5.052&&Math.abs(r.y)<.16;if(f)r.y=n.flat,this.wet=1,i.water.strike(r,i.clock,.63+.15*this.rand()),i.audio.fx("water","C",r,.145,{rate:1.24+this.rand()*.226});else{if(this.ribbon?.mesh.visible&&u&&Math.abs(r.x)<.167){let d=o??-7.6-r.z;d>=zn&&d<=(i.wing?.trail?.s??-10)&&Math.abs(r.y-Vs(d).p.y)<.139&&(this.wet=Math.max(this.wet,.492*j((this.ribbon.until-i.clock)/56)))}if(this.wet>.043&&t.room!=="F"&&!t.room.startsWith("R")){let d=this.prints[o==null?t.room:"course"]??=new f0(n,86,"Water memory • heels and toes"),p=!(u&&Math.abs(r.x)<4&&Math.abs(r.z)>5.7&&r.y<.01);if(u&&o!=null&&Math.abs(r.x)<.195){let g=Vs(o);r.y=g.p.y,r.z=g.p.z,a=g.normal}else if(u&&o==null){let g=r.x>6.42&&r.x<12.064&&Math.abs(r.z-2.085)<.754;r.y+=g?.00622:.0012}let x=xl(o??-1)?.3:.361,m=l.clone().applyAxisAngle(a,-this.side*(.066+.057*this.rand()));if(d.add(r,a,m,.159,x,i.clock,(p?82:57)*(.48+.52*this.wet),this.side,(p?1:-1)*this.wet),this.wet>.24)for(let g=0;g<3;g++){let v=r.clone().addScaledVector(h,(this.rand()-.5)*.171).addScaledVector(m,-.143+.342*this.rand()),b=.004+.024*this.rand()**2;d.add(v,a,m,b,b*1.44,i.clock,16+26*this.rand(),.25,(p?1:-1)*this.wet)}this.count++,this.wet*=.802}}return{p:r,water:f,wet:this.wet}}};var vl=[["register",119.6,.64],["nave",224.75,.69],["section",355.6,.85],["atlas",446,.61]],_1=["water","heel","strike","pivot","roll","leaf","string","masonry","air",...vl.map(s=>s[0])],b1={water:.36,heel:.084,strike:.06,pivot:.034,masonry:.182,leaf:1.27,roll:.287},ys=[50,57,64,71];function M1(){let s=[],t=(l,c,h=1,u={})=>s.push({t:l,name:c,gain:h,...u}),e=(l,c,h=.081,u="felt",f=5,d={})=>t(l,u,h,{n:c,dur:f,music:!0,...d}),i=(l,c,h,u,f=1,d={})=>t(l,c,f,{room:h,p:u,...d}),n=ye(8784);for(let[l,c,h]of vl)t(c,l,h,{music:!0,bed:!0});for(let l of[yn,_n])i(l,"water","C",Me,1.04,{direct:!0});i(_n+.031,"water","C",Me,.58,{via:"threshold",filter:4050,duplicate:!0}),i(24.47,"pivot","C",$n.clone().setY(1.16),.87),i(33.153,"string","C",_e,.237,{music:!0,rate:.71}),e(7.4,50,.142,"felt",9.6),e(18.07,57,.106,"felt",8.4),e(29.76,64,.106,"glass",9.8),e(38.6,38,.073,"bow",16),e(43.4,50,.074,"felt",12.6),e(48.4,57,.061,"glass",11),e(54.4,64,.069,"felt",11.3),e(58.6,45,.054,"bow",15);let r={room:"C",p:w(.21,7.18,7.71),via:"threshold",filter:2770,wet:.69};e(65.6,71,.094,"glass",7.02,r),e(77.14,50,.073,"felt",8),e(81.1,57,.088,"felt",7.51),e(84.48,64,.057,"glass",8),e(88.42,71,.114,"glass",6.8,r),e(92.03,38,.08,"bow",18.3),e(96.99,71,.113,"glass",4.1,r),ys.forEach((l,c)=>e(101+c*.034,l,.079,c>1?"glass":"felt",10.6)),e(102.12,26,.093,"bow",19),[113,116.39,121.36,126.31].forEach((l,c)=>e(l,[69,64,57,50][c],.046,"felt",6));for(let l of[101.32,115.59,153.4,178.81,193.4,305.44,396.89,550.74])i(l,"pivot",l>280&&l<400?null:"C",$n.clone().setY(1.02),.439+.06*n(),{rate:.72+.52*n()});for(let[l,c]of[132.48,140.26,148.7,166.718,176.25].entries())i(c,"masonry","C",w(4.51,2.6,-5.91),.565,{rate:.72+l*.102,wet:.328});for(let l=0;l<4;l++)e(183.25+l*3.726,ys[3-l],.039,"glass",8.111,{room:"R1",p:w(-.61,1.14,0),wet:.55});e(198.32,38,.062,"bow",19.47),e(202.25,57,.067,"felt",6.07),e(211.748,62,.05,"felt",9.2),i(219.3,"string","C",sn,.37,{rate:.683,music:!0}),i(233.51,"heel","C",w(11.993,.067,2.1),1.29,{wet:.93,cat:!0}),i(236.3,"leaf","C",sn.clone().setY(1.42),1.079,{rate:.866,wet:.53,cat:!0}),i(248.84,"pivot","C",sn.clone().setY(1.49),.492,{rate:.771}),e(251.12,38,.063,"bow",13.02),e(265.94,64,.047,"glass",8.14);let o=[38,45,50,57,52,47,40,45];for(let l=0;l<4;l++)for(let c=0;c<8-l;c++){let h=280+l*8+c;e(h,o[c]+(l===2?5:0),.061+(c?0:.014),"pulse",1.68),(c===0||c===3)&&e(h+.063,62+l*2,.042,"felt",4.5)}e(311.413,35,.089,"bow",8.87),e(314.24,50,.073,"glass",6.8),i(316.27,"strike","N",w(-3.2,2.2,-21),.76);for(let[l,c]of u1){t(l,"roll",.394,{follow:"ball",duration:c-l,rate:.936});for(let h=0;h<12;h++)t(l+(h+1)*(c-l)/12,"strike",(.058+.132*n())*(h%4===3?1.24:1),{follow:"ball",rate:.75+n()*.536})}i(323.364,"roll","N",w(-2.04,8.327,-13.2),.364,{duration:3.75,filter:7800,wet:.212,aloft:!0,direct:!0}),i(341.8,"strike","N",w(5.38,.13,-18.74),.86),i(342.75,"strike","N",w(5.53,.14,-18.33),.436);for(let l of[343,348.3,353.6])t(l,"roll",.135,{follow:"ball",duration:5.41,rate:.789});i(341.74,"string","N",w(8.67,2.085,-18),.47,{rate:.619,music:!0});for(let l=0;l<4;l++)e(346.39+2.21*l,ys[l],.052,"glass",7.3,{room:"N",p:w(6.19+l*1.2,2,-19)});e(362.777,38,.054,"bow",18);for(let[l,c]of[374.1,379.46,383.21,388.68,395.046,402.88,411.2].entries())e(c,[57,64,71,69,57,52,62][l],.045,"glass",5.2,{room:"O",p:w(Math.sin(l)*3,4.74,Math.cos(l)*3)});i(399.72,"string","O",w(0,5.5,0),.37,{rate:1.12,music:!0});for(let l=0;l<4;l++)e(423.38+l*3.8,ys[(l+2)%4]-12,.066,l%2?"felt":"bow",9.7);i(435.74,"masonry","O",w(0,5,-7.64),.41,{rate:.74});for(let l of[447.11,455.18,495.3,508.436])i(l,"masonry","F",w(-2,7,-2.23),.61,{rate:.68,wet:.563});for(let[l,c]of[450.69,465.01,473.37,485.63,494.72].entries())e(c,[38,50,57,64,71][l],.033,"glass",9.3);e(519,38,.056,"bow",14.28),e(531.63,50,.066,"felt",9.25),e(538.9,57,.059,"felt",7.05),e(545.013,64,.068,"glass",8.526),e(554.43,71,.067,"glass",8.06),i(556.147,"water","C",Me,.47,{rate:.49,wet:.521});for(let[l,c]of[558.3,563.51,570.08,576.37].entries())e(c,[50,57,64,71][l],.037,"bow",12.4);let a=[[36.29,39.419,.914],[44.37,48.11,1.123],[90.42,103.98,.95],[111.49,118.71,1.36],[132.313,159.31,1.352],[166.53,183.14,1.144],[187.34,196.61,1.394],[203.776,220.7,1.014],[222.19,232.79,1.127],[235.749,237.061,1.058],[243.984,254.543,1.071],[277.9,279.3,.71],[313.6,315.061,.72],[348.94,360.579,.938],[442.39,447.62,.979],[533.42,537.714,1.062]];for(let[l,c,h]of a)for(let u=l;u<c;u+=h*(.883+.233*n()))t(u,"heel",.181+n()*.117,{follow:"step",rate:.853+n()*.223});for(let l=0;l<4;l++)for(let c=0;c<12;c++)t(281.024+l*8+c*.383,"heel",.152+.074*n(),{follow:"step",rate:.77+n()*.36});return s.sort((l,c)=>l.t-c.t)}function Ti(s,t=1){let e=s.createGain();return e.gain.value=t,e}function Jr(s,t,e,i=.035){if(Number.isFinite(t)){if(s.cancelAndHoldAtTime)s.cancelAndHoldAtTime(e);else{let n=s.value;s.cancelScheduledValues(e),s.setValueAtTime(n,e)}s.linearRampToValueAtTime(t,e+i)}}function V_(s,t,e){let i=ye(164+e),n=s.sampleRate,r=s.createBuffer(2,Math.floor(n*t),n);for(let o=0;o<2;o++){let a=r.getChannelData(o),l=0;for(let c=0;c<a.length;c++){let h=c/n;l=.63*l+(i()-.5)*.71,a[c]=l*Math.min(1,h*21)*Math.exp(-7.8*h/t)}for(let c=0;c<n*.063;c++)a[c]*=nt(.014,.063,c/n)}return r}function p0(s,t,e,i){let n=s.createConvolver();n.buffer=V_(s,e,i);let r=s.createBiquadFilter();r.type="highpass",r.frequency.value=103;let o=s.createBiquadFilter();return o.type="lowpass",o.frequency.value=i?4850:6520,n.connect(r).connect(o).connect(t),n}function yl(s,t,e,i,n,r,o=1){let a=s.ctx;for(let[l,c,h,u=.002]of r){let f=a.createOscillator(),d=Ti(a,0);f.frequency.setValueAtTime(l*o,i),f.frequency.exponentialRampToValueAtTime(l*o*.994,i+h),d.gain.setValueAtTime(1e-5,i),d.gain.linearRampToValueAtTime(Math.max(2e-5,c*n),i+u),d.gain.exponentialRampToValueAtTime(1e-5,i+h),s.register(f,d,t,e),f.start(i),f.stop(i+h+.012)}}var G_=[[187,.112,.158],[632,.089,.36],[1034,.045,.493],[1762,.036,.62],[2920,.019,.331]],H_=[[473,.021,.494,.027],[1403,.018,.78,.018],[2098,.008,.887,.024]],W_=[[91,.075,.27,.008],[275,.035,.104,.004],[1246,.018,.061]],q_=[[1,.37,.422,.006],[.5,.19,.19,.012],[3.99,.083,.164,.004],[7.082,.039,.077]];function Nf(s,t,e,i){let n=i.p||e.p;if(i.via){let a=t[i.via];if(a&&a.room.id===e.room){let l=a.out.point(n),c=a.side(e.p),h=a.side(l),u=c/(c-h),f=u>0&&u<1&&a.contains(e.p.clone().lerp(l,u));return{p:f?l:a.center,passes:1,amount:f?1:.54,open:a.open}}}if(!i.room||e.room===i.room){let a=n.distanceToSquared(e.p),l=null;if(i.room&&!i.direct)for(let c of s[e.room].gates){if(!c.enabled||c.optical||!c.open||c.out.room!==c.room||c===c.out||c.side(e.p)<=0||c.out.side(n)<=0)continue;let h=c.out.point(n),u=h.distanceToSquared(e.p);u<a*.91&&c.hit(e.p,h,.018)&&(l=h,a=u)}return l?{p:l,passes:1,amount:.92,open:!0}:{p:n,passes:0,amount:1,open:!0}}let r=[{r:s[e.room],path:[]}],o=new Set([e.room]);for(;r.length;){let{r:a,path:l}=r.shift();for(let c of a.gates){if(!c.enabled||c.optical)continue;let h=c.out.room,u=h.id;if(o.has(u))continue;let f=l.concat(c);if(u===i.room){let d=n.clone();for(let g=f.length-1;g>=0;g--)d=f[g].out.point(d);let p=f.every(g=>g.open),x=f.some(g=>g.id==="cabinet"||g.id==="keyhole"),m=x?nt(.024,1.489,s.C.u?.uHinge?.value??(p?1.59:0)):1;return{p:d.lerp(f[0].center,.39),passes:f.length,amount:x?.143+.633*m:p?.71:.34,open:p,transmission:x?m:void 0}}f.length<3&&(o.add(u),r.push({r:h,path:f}))}}return{p:e.p,passes:4,amount:.013,open:!1}}var Uf={felt:[[1,.944],[2.001,.38],[3.006,.143],[4.011,.11],[5.024,.046],[7.06,.019]],glass:[[1,1],[2.662,.176],[4.151,.076],[5.403,.052],[6.52,.03]],bow:[[1,.66],[1.003,.443],[1.998,.17],[3.009,.082]],pulse:[[1,.84],[2,.31],[3,.113],[4,.047]]},m0=class{constructor(){this.volume=.74,this.muted=!0,this.music=!0,this.bank={},this.failed=[],this.active=new Set,this.cues=M1(),this.played={},this.voices=0,this.state="off",this.offset=0,this.field=new Rh,this.lastT=-1,this.nextFree=0,this.freeIndex=0}async prepare(){try{let t=new OfflineAudioContext(2,1,44100),e=_1.filter(n=>!vl.some(r=>r[0]===n)),i=async n=>{try{let r=await t.decodeAudioData(await um("audio/"+n+".mp3"));if(r.duration<.2)throw Error("Truncated "+n);this.bank[n]=r}catch{this.failed.push(n)}};await Promise.all(e.map(i)),this.effectsReady=!0;for(let[n]of vl)await i(n)}catch{this.failed.push("Web Audio decoder")}this.ready=!0}init(t){if(this.ctx){this.ctx.resume().catch(()=>{});return}let e=this.ctx=t||new AudioContext({latencyHint:"interactive"}),i=this.master=Ti(e,0),n=e.createDynamicsCompressor();n.threshold.value=-8,n.knee.value=5,n.ratio.value=4.5,n.attack.value=.003,n.release.value=.23,this.an=e.createAnalyser(),this.an.fftSize=1024,this.metrics=new Float32Array(1024),this.line=Ti(e,0),this.line.connect(i).connect(n).connect(this.an).connect(e.destination),this.musicBus=Ti(e,this.music?1:0),this.musicBus.connect(this.line),this.filmBus=Ti(e,1),this.filmBus.connect(this.musicBus),this.liveBus=Ti(e,0),this.liveBus.connect(this.musicBus),this.dry=Ti(e,.912),this.dry.connect(this.line),this.room=Ti(e,.982),this.room.connect(this.line),this.short=p0(e,this.room,1.87,0),this.long=p0(e,this.room,5.73,1),this.musicShort=p0(e,this.musicBus,1.87,0),this.musicLong=p0(e,this.musicBus,5.73,1),this.airBus=Ti(e,0),this.airBus.connect(this.line),this.leak=Ti(e,0),this.aperture=e.createBiquadFilter(),this.aperture.type="lowpass",this.aperture.Q.value=.422,this.leakPan=e.createPanner(),this.leakPan.refDistance=2.81,this.airBus.connect(this.aperture).connect(this.leak).connect(this.leakPan).connect(this.long),this.lastAir=0,this.nextAir=e.currentTime,this.volumeTo(this.volume),e.startRendering||e.resume().catch(()=>{})}volumeTo(t){this.volume=t,this.ctx&&Jr(this.master.gain,this.muted?0:t,this.ctx.currentTime)}setMute(t){this.muted=t,t||this.init(),this.volumeTo(this.volume)}setMusic(t){this.music=t,this.ctx&&Jr(this.musicBus.gain,t?1:0,this.ctx.currentTime,.2)}register(t,e,i,n="film"){let r={src:t,level:e,scope:n};return this.active.add(r),t.onended=()=>{t.disconnect(),this.active.delete(r)},t.connect(e).connect(i),r}stop(t,e=.037){if(!this.ctx)return;let i=this.ctx.currentTime;for(let n of this.active)if(!t||n.scope===t){Jr(n.level.gain,1e-5,i,e);try{n.src.stop(i+e+.017)}catch{}n.scope="tail"}}bus(t,e,i){let n=this.ctx,r=t.music?e==="free"?this.liveBus:this.filmBus:this.dry,o=t.p||t.follow,a=Ti(n),l=a;if(o){let c=Nf(this.rooms,this.gates,this.pose,t),h=n.createPanner(),u=n.createBiquadFilter();h.panningModel=t.aloft||t.binaural||t.follow==="ball"&&t.name==="roll"?"HRTF":"equalpower",h.distanceModel="inverse",h.refDistance=2.36,h.rolloffFactor=.447,u.type="lowpass";let f=j(t.damp||0),d=c.transmission==null?c.open?c.passes?4240:16400:918:586+8131*c.transmission;if(u.frequency.value=t.filter||d*(1-.686*f),u.Q.value=.39,a.gain.value=c.amount,((x,m)=>{h.positionX.setValueAtTime(x.x,m),h.positionY.setValueAtTime(x.y,m),h.positionZ.setValueAtTime(x.z,m)})(c.p,n.currentTime),t.follow==="ball"&&(a.follow=h),!t.music&&!t.bed&&c.passes<3&&this.rooms[this.pose.room]?.scene){let x=t.follow==="ball"&&t.name==="roll",m=this.field.solve(this.rooms[this.pose.room],this.pose,c,t,n.currentTime),g=hm(n,u,this.dry,m,x);x&&(a.returnPath={aim:g,next:n.currentTime+.204,filter:u}),this.onEcho?.(this.field.state())}this.onSpatial?.({name:t.name,passes:c.passes,amount:c.amount,room:t.room,from:this.pose.room,p:c.p.toArray(),listener:this.pose.p.toArray(),hz:u.frequency.value,model:h.panningModel,cat:!!t.cat}),a.connect(u).connect(h),l=h}if(l.connect(r),!t.bed){let c=t.cat||t.room==="N"||this.pose.room==="N",h=t.wet??(t.music?.263:c?.49:.284),u=Ti(n,h*(1-.19*(t.damp||0)));if(l.connect(u).connect(t.music?c?this.musicLong:this.musicShort:c?this.long:this.short),!t.music&&!c&&this.pose.room==="C"){let f=(t.p||this.pose.p).distanceTo(sn),d=(1-nt(1.38,9.27,f))*nt(.02,1.53,this.rooms.C.u.uHinge.value);d>.001&&l.connect(Ti(n,d*.371)).connect(this.long)}}return a}note(t,e,i=0,n="film"){let r=this.ctx,o=t.name,a=Uf[o],l=t.dur;if(i>=l-.05)return;let c=440*2**((t.n-69)/12),h=this.bus(t,n,e);o==="felt"&&i<.05&&(yl(this,h,n,e,t.gain,q_,c*.9994),yl(this,h,n,e+.005,t.gain,[[c,.229,Math.min(l,4.96),.015]],1.0058));for(let[u,[f,d]]of a.entries()){let p=r.createOscillator();p.frequency.value=f*c;let x=Math.max(2e-5,d*t.gain),m=Ti(r,0),g=o==="bow"?Math.min(l*.38,2.87):o==="pulse"?.04:o==="felt"?.007:.044,v=l*(u?j(1-u*.103,.29,1):1);if(v<i+.04)continue;let b=e,_=i;if(o==="bow"){let M=A=>Math.max(1e-6,x*Math.sin(Math.PI*j(A/v))**1.46);m.gain.setValueAtTime(0,b);for(let A=0;A<=18;A++){let y=_+(v-_)*A/18;m.gain.linearRampToValueAtTime(M(y),b+.02+y-_)}}else{let M=Math.max(.04,v-_),A=Math.min(g,M*.13);m.gain.setValueAtTime(0,b),m.gain.linearRampToValueAtTime(x*Math.exp(-_/v*5.6),b+A),m.gain.exponentialRampToValueAtTime(9e-6,b+M),o==="pulse"&&(p.frequency.setValueAtTime(f*c*1.036,b),p.frequency.exponentialRampToValueAtTime(f*c,b+.23))}this.register(p,m,h,n),p.start(e),p.stop(b+v-_+.035)}}play(t,e,i=0,n="film"){let r=this.ctx;if(!r)return;if(this.played[t.name]=(this.played[t.name]||0)+1,this.onCue?.({name:t.name,t:t.t,at:e,offset:i,scope:n,now:r.currentTime,location:t.room,via:t.via,n:t.n,bed:!!t.bed,cat:!!t.cat}),Uf[t.name]){this.note(t,e,i,n);return}let o=this.bank[t.name];if(!o)return;let a=t.rate||1,l=(b1[t.name]||0)+i*a,c=Math.min((o.duration-l)/a,(t.duration||o.duration/a)-i);if(c<.022)return;let h=r.createBufferSource();h.buffer=o,h.playbackRate.value=a;let u=Ti(r,0),f=this.bus(t,n,e);if(i<.04){let m=(a-1)*.27+1;if(t.name==="strike"&&yl(this,f,n,e+.013,t.gain,G_,m),t.name==="pivot"&&yl(this,f,n,e+.014,t.gain,H_,m),t.name==="heel"){let g=t.damp||0;if(yl(this,f,n,e+.004,t.gain*(1-.37*g),W_,m-.077*g),g>.035)for(let[v,b]of[[.083,913],[.121,1386]]){let _=r.createOscillator(),M=Ti(r,0),A=e+v;_.frequency.setValueAtTime(b*a,A),_.frequency.exponentialRampToValueAtTime(b*.361,A+.069),M.gain.setValueAtTime(1e-5,A),M.gain.linearRampToValueAtTime(.073*t.gain*g,A+.0038),M.gain.exponentialRampToValueAtTime(1e-5,A+.063),this.register(_,M,f,n),_.start(A),_.stop(A+.078)}}}let d=Math.min(c*.23,t.bed?1.18:i?.155:t.name==="roll"?.229:.005),p=Math.min(c*.4,t.bed?3.7:t.name==="roll"?.34:.062);if(u.gain.setValueAtTime(0,e),u.gain.linearRampToValueAtTime(t.gain,e+d),t.name==="heel"){let m=t.t??e,g=.58+.41*st(9.341*m);u.gain.setValueAtTime(t.gain,e+.059/a),u.gain.linearRampToValueAtTime(t.gain*g,e+.147/a),u.gain.linearRampToValueAtTime(0,e+.42/a)}else t.name==="pivot"?(u.gain.setValueAtTime(t.gain*.72,e+.239/a),u.gain.exponentialRampToValueAtTime(1e-5,e+1.157/a)):(u.gain.setValueAtTime(t.gain,e+c-p),u.gain.linearRampToValueAtTime(0,e+c));let x=this.register(h,u,f,n);x.panner=f.follow,x.echo=f.returnPath,x.name=t.name,x.time=t.t,h.start(e,l),h.stop(e+c+.01)}fx(t,e,i,n=1,r={}){!this.ctx||this.muted||!this.pose||(this.play({name:t,room:e,p:S1(i),gain:n,...r},this.ctx.currentTime+.006,0,"interaction"),t==="water"&&e==="C"&&this.pose.room==="C"&&this.gates.threshold.side(this.pose.p)>0&&this.play({name:t,room:e,p:S1(i),gain:n*.386,via:"threshold",filter:3270},this.ctx.currentTime+.041,0,"interaction"))}carriage(t){if(!this.ctx)return;let e=this.ctx,i=e.currentTime,n=this.bank.roll;if(!n)return;let r=t&&!t.freeze&&!t.wet&&!t.rests&&this.state==="free"&&t.contact,o=this.carrier;if(!r){if(o&&(!t||t.wet||t.rests||i-o.last>.11||this.state!=="free")){Jr(o.level.gain,0,i,.08);try{o.src.stop(i+.115)}catch{}this.carrier=null}return}let a=t.v.length();if(!o&&a>.119){let h=e.createBufferSource(),u=Ti(e,0);if(!this.rollCycle){let d=n.sampleRate,p=Math.round(d*4.153),x=Math.round(d*.24),m=Math.round(d*.516),g=this.rollCycle=e.createBuffer(n.numberOfChannels,p,d);for(let v=0;v<n.numberOfChannels;v++){let b=n.getChannelData(v),_=g.getChannelData(v);_.set(b.subarray(m,m+p));for(let M=0;M<x;M++){let A=Math.PI*.5*M/x;_[M]=_[M]*G(A)+b[m+p+M]*st(A)}}}h.buffer=this.rollCycle,h.loop=!0;let f=this.bus({name:"roll",room:t.room,p:t.p,follow:"ball"},"interaction",i);o=this.carrier=this.register(h,u,f,"interaction"),o.pan=f.follow,o.echo=f.returnPath,h.start(i,.394)}if(!o)return;let l=Nf(this.rooms,this.gates,this.pose,t);this.moveEcho(o,l,t,i);let c=o.pan;for(let h of["X","Y","Z"])c["position"+h].setTargetAtTime(l.p[h.toLowerCase()],i,.017);o.level.gain.setTargetAtTime(Math.min(.513,a*.221)*l.amount,i,.065),o.src.playbackRate.setTargetAtTime(.59+.71*j(a*.32),i,.047),o.last=i}moveEcho(t,e,i,n){let r=t.echo;if(!r||r.next>n)return;r.next=n+.216;let o=this.rooms[this.pose.room],a=this.field.solve(o,this.pose,e,{name:"roll",damp:(i.damp||0)*.473},n);r.aim(a,n),r.filter.frequency.setTargetAtTime((e.passes?5490:14900)*(1-.397*(i.damp||0)),n,.044)}listen(t){let e=this.ctx,i=e.listener,n=t.p,r=w(0,0,-1).applyQuaternion(t.q),o=Bt.clone().applyQuaternion(t.q);if(i.positionX)for(let[a,l]of[["position",n],["forward",r],["up",o]])for(let c of["X","Y","Z"])i[a+c].value=l[c.toLowerCase()];else i.setPosition(n.x,n.y,n.z),i.setOrientation(r.x,r.y,r.z,o.x,o.y,o.z)}air(t){let e=this.ctx,i=this.bank.air,n=e.currentTime;if(!i)return;if(n>=this.nextAir-.11){let o=e.createBufferSource();o.buffer=i;let a=Math.max(n,this.nextAir),l=Ti(e,0);o.playbackRate.value=this.lastAir%2?.929:1.043,this.lastAir++;let c=a+(i.duration-1.55)/o.playbackRate.value;l.gain.setValueAtTime(0,a),l.gain.linearRampToValueAtTime(1,a+3.48),l.gain.setValueAtTime(1,c-3.48),l.gain.linearRampToValueAtTime(0,c),this.register(o,l,this.airBus,"air"),o.start(a,.24),o.stop(c+.01),this.nextAir=c-3.48,this.played.air=(this.played.air||0)+1}let r=this.state==="film"?t<3.4?.094+.906*nt(0,3.4,t):1-nt(582.5,595,t)+nt(598.6,600,t)*.094:1;if(this.airBus.gain.setTargetAtTime((this.pose.room==="N"?.37:.255)*r,n,.13),n>=(this.nextLeak??0)){this.nextLeak=n+.091;let o=this.pose.room==="C"?this.gates.cabinet:this.pose.room==="N"?this.gates.keyhole:null,a=o?nt(0,1.54,this.rooms.C.u.uHinge.value):0;if(this.aperture.frequency.setTargetAtTime(394+a*5750,n,.116),this.leak.gain.setTargetAtTime(o?.012+.537*a:0,n,.137),o)for(let l of["X","Y","Z"])this.leakPan["position"+l].setTargetAtTime(o.center[l.toLowerCase()],n,.08)}}cue(t){let e={...t};if(t.follow==="step"){let i=this.director.pose(t.t),n=Bt.clone().applyQuaternion(i.q);e.room=i.room,e.p=i.p.clone().addScaledVector(n,-1.34).addScaledVector(Tt,(t.t%1-.5)*.27),t.t>230&&t.t<250&&(e.cat=!0)}else if(t.follow==="ball"){let i=qo(t.t);i&&(e.p=i.p,e.room=i.room)}return e}locate(t){let e=this.ctx,i=qo(t);if(i){for(let n of this.active)if(n.panner){let r=Nf(this.rooms,this.gates,this.pose,i),o=r.p;this.moveEcho(n,r,i,e.currentTime);let a=n.panner;a.positionX.setTargetAtTime(o.x,e.currentTime,.014),a.positionY.setTargetAtTime(o.y,e.currentTime,.014),a.positionZ.setTargetAtTime(o.z,e.currentTime,.014)}}}arm(t){let e=this.ctx.currentTime;this.stop("film",.059),this.index=this.cues.findIndex(i=>i.t>=t-.025),this.index<0&&(this.index=this.cues.length);for(let i of this.cues){if(i.t>=t-.025)break;let n=i.dur||i.duration||this.bank[i.name]?.duration||0;t<i.t+n-.05&&(i.bed||Uf[i.name]||i.name==="roll"||i.name==="masonry")&&this.play(this.cue(i),e+.009,t-i.t)}}sync(t,e,i,n=!1){if(this.pose=t,!this.ctx)return;let r=this.ctx,o=r.currentTime;this.listen(t);let a=this.state!==i;if(a&&(Jr(this.line.gain,i==="paused"||i==="off"?0:1,o,i==="paused"?.036:.123),Jr(this.filmBus.gain,i==="film"?1:0,o,.61),Jr(this.liveBus.gain,i==="free"?1:0,o,.82),i!=="film"&&this.stop("film",i==="free"?.91:.052),i!=="free"&&this.stop("free",.68),this.state=i,i==="free"&&(this.nextFree=o)),!(i==="paused"||i==="off")){if(!this.muted&&this.rooms[t.room]?.scene&&this.field.measure(this.rooms[t.room],t.p,o),this.air(e),i==="film"){let l=e<this.lastT-500;for(a||n||!l&&(e<this.lastT-.023||e-this.lastT>.64)?this.arm(e):l&&(this.index=0);this.index<this.cues.length&&this.cues[this.index].t<=e+.16;){let c=this.cues[this.index++],h=this.cue(c);this.play(h,o+Math.max(.001,c.t-e),Math.max(0,e-c.t))}this.locate(e)}else if(i==="free"&&o>=this.nextFree){let l=this.freeIndex++,c=t.room==="O"||t.room==="F",h=[38,45,50,52,57,64,50,47][l%8];if(this.play({name:"bow",n:h+(c?7:0),dur:12.42,music:!0,gain:.054},o+.022,0,"free"),l%2===1){let u=t.room==="C"&&t.p.distanceTo(this.gates.threshold.center)<6.25;this.play({name:"glass",n:u?71:ys[l%3]+12,dur:5.5,music:!0,gain:.034,...u?{via:"threshold",room:"C",p:w(0,7.13,7.67)}:{}},o+.87,0,"free")}this.nextFree=o+(c?4.882:6.174)+.71*G(l*1.37)}this.lastT=e}}meter(){if(!this.ctx)return 0;this.an.getFloatTimeDomainData(this.metrics);let t=0;for(let e of this.metrics)t+=e*e;return Math.sqrt(t/this.metrics.length)}status(){return{state:this.ctx?.state||"silent",decoded:Object.keys(this.bank),failed:this.failed.slice(),playing:{...this.played},muted:this.muted,volume:this.volume,music:this.music,rms:this.meter(),active:this.active.size,echoes:this.field.state()}}},S1=s=>s?.clone?.()||null;var X_=s=>.0045*G(s*55+.6)+.00181*G(109*s)+.00213*G(77*s-1.88)+.0011*st(s*271),Y_=[0,.0032,.0044,.0068,.0081,.0093,.0138,.01454,.0176,.0231,.02342,.0249,.0286,.0404,.0527,.0623,.0918,.1],Z_=[dt,Os,vi,pt,mt,vi,ft,dt,Os,pt,vi,Fn,ht,Fn,ht,Fn,vi],j_=[.0025,.0045,.0067,.00679,.0071,.0074,.0076,.0077,.0085,.00819,.0089,.0093,.0101,.0109,.0115,.0121,.01,.005];function w1(s,t,e){let i=ye(7651+(t+1)*492+(e?83:0)),n=e?70:89,r=e?.12:.1557,o=(c,h,u)=>e?[u,h,c*t]:[c*t,h,u],a=[];for(let c=0;c<=n;c++){let h=r*(c/n*2-1),u=(i()-.5)*.00281,f=e?.12836-.04731*(h/.12)**4+.0079*G(h*66+t)+.00273*st(h*188)+u:.00493+.00936*(1-(h/.157)**2)+t*X_(h)+u,d=e?.1596:.1194,p=G(48*h+.633*t)+.45*G(104.9*h+.83*t),x=Y_.map((m,g)=>{let v=m/.1,b=61e-5*p+43e-5*G(157*h+g*.13)+31e-5*u/.00281,_=_t(f,d,v)+G(v*J)*.00537*p,M=j_[g]+b+(e?.0091:0);return o(_,M,h)});if(a.push(x),c>1&&c<n-1){let m=i()<.28?3:1;for(let g=0;g<m;g++){let v=o(f+8e-4+i()*.0011,.0034+(e?.0091:0),h+(i()-.5)*.0027),b=.39+.869*i(),_=68e-5+.00141*i(),M=.0013+i()**2*.00641,A=ut(e?Tt:Ae,t*(e?-b:b)).multiply(ut(e?Ae:Tt,(i()-.5)*.573)),y=i()<.071?Ii:i()<.274?pt:Os;s.orient(v,A,()=>{let S=_*.863;s.lathe(0,0,0,[[_,0],[S,M*.722],[S*.948,M],[4e-5,M+_*.91]],y,5)})}if(i()>.29){let g=x[8+Math.floor(i()*6)],v=21e-5+i()**3*.00156;s.orient(g,ut(Tt,i()).multiply(ut(Ae,i())),()=>s.box(0,12e-5,0,v,v,v,i()<.56?Ii:vi))}if(i()<.09){let[g,v,b]=x[11];s.ball(g,v+25e-5,b,72e-5,54e-5,84e-5,Fs,8,5)}}}for(let c=1;c<a.length;c++){let h=a[c-1],u=a[c];for(let d=1;d<h.length;d++){s.id=d%3*.16+.297;let p=Z_[d-1],x=.64+.356*Math.min(1,d/7);s.zone(x,()=>s.quad(h[d-1],u[d-1],u[d],h[d],p))}let f=d=>[d[0],11e-5,d[2]];for(let d of[0,h.length-1])s.quad(h[d],u[d],f(u[d]),f(h[d]),d?vi:mt);for(let d of c===1?[h]:c===n?[u]:[])for(let p=1;p<d.length;p++)s.quad(d[p-1],d[p],f(d[p]),f(d[p-1]),vi)}let l=(c,h,u=19e-5)=>{let f=a[c][h].slice();return f[1]+=u,f};if(!e){let c=t===1?38:59,h=[[c-14,17],[c-11,16],[c-10,15],[c-4,14],[c-2,13],[c,12],[c+2,10],[c+4,9],[c+7,7]];s.line(h.map(([u,f])=>l(u,f)),63e-5,ft,6),s.line([[c-4,14],[c+4,14],[c+6,15],[c+13,15],[c+14,16],[c+21,17]].map(([u,f])=>l(u,f)),38e-5,ft,5)}}function T1(s,t){let e=[-1,1].map(n=>{let r=qr(jt(s,"Chalcedony · "+(n<0?"dawn":"dusk"),l=>w1(l,n,!1),{cast:!1}),!1),o=Ke(...t.toArray()).multiply(Ke(.1194*n,0,0)),a=Ke(-.1194*n,0,0);return{m:r,s:n,centre:o,local:a}}),i=jt(s,"Terminal veins",n=>n.local(...t.toArray(),0,()=>{for(let r of[-1,1])w1(n,r,!0)}),{cast:!1});return(n,r)=>{i.visible=n;for(let{m:o,s:a,centre:l,local:c}of e)o.visible=n,n&&Ne(o,l.clone().multiply(Wr([a*r*1.437,0,0],3.83)).multiply(c))}}var Ai=w(-7.254,1.238,-8.62);function J_(s){let t=ye(47111);s.box(0,-.084,0,.274,.151,.343,dt,.012);for(let i=0;i<9;i++){let n=.279+.006*st(i*1.54);s.box(0,-.045-i*.011,0,n,.009,.356+.009*G(i*1.07),i===1||i===6?Ii:i%3===0?ht:mt,.0013)}s.box(0,-.024,0,.286,.047,.364,mt,.01),s.box(0,-.033,0,.309,.009,.383,qt,.003),s.box(0,-.003,0,.242,.004,.318,dt,.001);for(let i of[-1,1]){s.box(i*.13,-.007,0,.026,.017,.339,ht,.0017);for(let n of[.1178,.1214,.138])s.box(i*n,.001,0,9e-4,.0016,.338,D,2e-4);s.box(0,-.007,i*.168,.282,.017,.023,ht,.0016);for(let n of[.1568,.16,.174])s.box(0,.001,i*n,.283,.0017,.001,ft,23e-5);s.local(i*.134,0,0,i*ot,()=>{for(let n=-5;n<=5;n++){let r=n*.0294,o=.0292+.003*t();s.box(r,.0027,0,.0118,.004,.0124,B,55e-5),s.drum(r,.004,0,.0041,o-.003,n%4?pt:mt,8e-4,12),s.box(r,o+5e-4,0,.0106,.0028,.011,ht,3e-4),n<5&&(s.arch(r+.0147,.0313,0,.0108,.01437,.007,0,J,pt,9),s.arch(r+.0147,.0313,i*.0035,.011,.0116,72e-5,0,J,D,12))}s.box(0,.0467,0,.319,.002,.0103,mt,47e-5);for(let n=-5;n<=5;n++)s.box(n*.0294,.0481,0,.0291,.0014,.0117,n%4?pt:mt,24e-5),s.box(n*.0294,.0489,.0044,.0292,62e-5,.00132,ft,23e-5),s.ball(n*.0294,.0491,0,.00164,69e-5,.0018,D,8,4)});for(let n=0;n<63;n++){let r=-.172+n*.00551,o=i*(.144+t()*.008),a=.002+t()**2*.026;s.orient([o,-.017,r],ut(Ae,i*(t()-.47)*.33),()=>{s.lathe(0,0,0,[[.0041,0],[.00371,a],[61e-6,a+.004]],n%8===0?Ii:n%6===0?Oh:Os,5)})}for(let n=0;n<9;n++){let r=(n-4)*.0267;s.box(r,.002,i*.167,.012,.002,.011,mt,42e-5),s.drum(r,.0027,i*.167,.003,.004,qt,3e-4,12)}for(let n of[-.135,.135])s.drum(n,.002,i*.171,.009,.004,D,3e-4,16),s.drum(n,.005,i*.171,.0067,.0038,Ze,3e-4,16),s.ball(n,.008,i*.171,.004,.0026,.004,ts,14,7);for(let n=0;n<12;n++){let r=(t()-.5)*.237;s.line([[r,.003,i*.161],[r-.003,.004,i*.174],[r-.016,-.009,i*.183],[r-.02,-.04,i*.188],[r+.016,-.045,i*.211]],61e-5,ft,5)}}let e=[[-.192,-.039,.229],[-.166,-.038,.213],[-.103,-.037,.209],[-.052,-.035,.193],[-.047,-.003,.18],[-.036,.004,.169]];s.line(e,.00149,ft,6),s.line([e[2],[-.139,-.029,.176],[-.134,.002,.17]],.00109,ft,6),s.ball(-.059,-.034,.197,.0033,.0054,.0048,Fs,15,8)}var g0=class{constructor(t){this.host=t;let e=t.app.rooms.C;this.lens=t.ports.inclusion,this.mount=jt(e,"The cut within the stone",i=>i.local(...Ai.toArray(),0,()=>J_(i))),this.valves=T1(e,Ai),e.shell=null,this.power(!1)}power(t){let e=t&&!this.on;this.on=t,(e||!t)&&(this.birth=this.host.app.clock,this.hold=0,this.paint(this.host.app.gentle?.777:0)),this.mount.visible=this.lens.enabled=t,this.host.app.rooms.C.redrawSun=!0}paint(t){this.open=t,this.valves(this.on,t)}tick(t){if(!this.on)return;let e=this.host.app,n=e.pose.room==="C"&&e.pose.p.distanceToSquared(Ai)<3.18?(74-e.pose.fov)/55:.353,r=.76*nt(.01,.335,n)+.24*nt(.33,.94,n),o=e.gentle?1:nt(.266,2.257,e.clock-this.birth),a=e.clock<this.hold?1:r*o;a!==this.open&&this.paint(fr(this.open,a,e.clock<this.hold?3.61:1.616,t))}drop(t=Ai){let e=this.host.app,i=this.lens;this.hold=e.clock+3.1;let n=w(Ai.x+j(t.x-Ai.x,-.048,.048),Ai.y+.089,Ai.z+j(t.z-Ai.z,-.071,.06));e.ball.fallAt(n,w(0,-.036,0),"C",e.pose.sheet||0);let r=e.ball.body;r.gem=i,r.scale=1/i.ratio,e.ball.present(r),e.resetExperiment=!1,e.lastRipple=e.clock,this.host.fx("pivot",n,.107,{rate:1.38},"C")}pick(t){if(!this.on||t.direction.y>=0)return;let e=(Ai.y-t.origin.y)/t.direction.y;if(e<0||e>4.3)return;let i=t.at(e,w());if(Math.abs(i.x-Ai.x)<.149&&Math.abs(i.z-Ai.z)<.181)return{d:e,action:()=>this.drop(i)}}};var K_=`
uniform vec4 uHarvest;
uniform sampler2D uUnderGlass;
uniform float uWindow,uFocalPx;
uniform float uRing[7];
`,$_=`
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
`,x0=class{constructor(t,e,i,n){let r=e.mat,o=this.u={...r.uniforms,uHarvest:{value:new ce(0,0,1,1)},uUnderGlass:{value:null},uWindow:{value:0},uFocalPx:{value:1},uRing:{value:n}};this.mat=new ae({uniforms:o,vertexShader:r.vertexShader,fragmentShader:K_+r.fragmentShader.replace(" color+=emission;"," color+=emission;"+$_),side:Ee,transparent:!0,depthWrite:!0,forceSinglePass:!0}),this.corner=new ie;for(let a of i)a.material=this.mat,a.renderOrder=81,a.onBeforeRender=(l,c,h,u,f)=>{f===this.mat&&this.take&&(this.take=!1,l.copyFramebufferToTexture(this.buffer,this.corner),o.uWindow.value=1)};t.prism=this}free(){this.buffer?.dispose(),this.buffer=null,this.u.uUnderGlass.value=null,this.stop()}stop(){this.take=!1,this.u.uWindow.value=0}prepare(t,e,i,n){if(this.stop(),!n)return;let r=1,o=-1,a=1,l=-1,c=w();for(let v=0;v<8;v++){if(c.set(v&1?5.153:1.934,v&2?2.124:1.087,v&4?2.48:1.991).applyMatrix4(i.matrixWorldInverse),c.z>=-.021){r=a=-1,o=l=1;break}c.applyMatrix4(i.projectionMatrix),r=Math.min(r,c.x),o=Math.max(o,c.x),a=Math.min(a,c.y),l=Math.max(l,c.y)}if(r>=1||o<=-1||a>=1||l<=-1)return;let h=j((r+1)*.5)*t,u=j((o+1)*.5)*t,f=j((a+1)*.5)*e,d=j((l+1)*.5)*e,p=this.buffer?.image,x=v=>Math.ceil((v+146)/256)*256,m=Math.min(t,Math.max(p?.width||0,x(u-h))),g=Math.min(e,Math.max(p?.height||0,x(d-f)));if(m!==p?.width||g!==p?.height){this.free();let v=this.buffer=new ba(m,g);v.minFilter=v.magFilter=Ye,this.u.uUnderGlass.value=v}this.corner.set(Math.floor(j((h+u-m)*.5,0,t-m)),Math.floor(j((f+d-g)*.5,0,e-g))),this.u.uHarvest.value.set(this.corner.x,this.corner.y,m,g),this.u.uFocalPx.value=i.projectionMatrix.elements[5]*e,this.take=!0}};var Vn=w(3.54,0,2.24),_0=[50,53,57,60,64,67,71],bl=["D","F","A","C","E","G","B"],v0=s=>ys.indexOf(_0[s]),Of=s=>(s-3)*.443,Q_=s=>w(Vn.x+Of(s),1.11,Vn.z+.053),_l=-13.361,y0=5.52/4,Ff=.78;function tb(s){for(let t of[-1,1])for(let e=0;e<4;e++){let i=(e-1.5)*6.143;s.local(9.326*t,0,i,-t*ot,()=>{s.box(0,3.405,-.33,5.872,6.811,.677,cr,.018);for(let n of[-2.77,2.77])Ge(s,n,0,.354,.276,6.93,mt,20,0),s.drum(n,6.91,.354,.277,.851,D,.019,20);s.box(0,.557,0,5.29,1.115,.838,mt,.023),s.box(0,1.163,0,5.43,.107,.994,D,.011);for(let n=0;n<15;n++){let r=(n-7)*.327,o=7.68-3.859*Math.abs((n-7)/7)+.341*G(n*J*.5),a=n%3?D:Hr;s.lathe(r,1.219,.311,[[.029,0],[.131,.323],[.144,.342],[.144,.409],[.128,.437],[.128,o],[.146,o+.016],[.146,o+.082],[.118,o+.082],[.114,o-.518],[.001,o-.519]],a,12),s.box(r,1.927,.443,.151,.098,.022,Ve),s.box(r,1.983,.449,.155,.031,.036,ft)}for(let n=0;n<2;n++)s.box(0,3.312+n*1.398,.492,5.529,.049,.08,B)})}}function eb(s){s.box(0,.08,0,3.553,.157,1.116,mt,.031),s.box(0,.17,0,3.332,.071,.982,qt,.011);for(let t of[-1.437,1.437])s.drum(t,.188,0,.191,.721,oi,.02,32),s.drum(t,.21,0,.212,.082,D,.009),s.drum(t,.787,0,.219,.098,D,.009);s.box(0,.559,-.199,2.812,.426,.113,cr,.022),s.box(0,.922,0,3.523,.149,.884,oi,.024);for(let t of[.883,.961])s.box(0,t,.429,3.503,.012,.053,ft,.004);for(let t=0;t<4;t++){let e=(t-1.5)*.741;s.orient([e,.548,-.132],ut(Tt,ot),()=>{s.ring(0,0,0,.125,.007,ft,32,6),s.ring(0,0,0,.097,.004,D,32,5);for(let i=0;i<=t;i++)s.ball(.044*(i-t*.5),.005,0,.016,.014,.016,ft,10,6)}),t<3&&s.box(e+.37,.548,-.135,.489,.006,.011,D)}for(let t=0;t<7;t++){let e=Of(t);s.drum(e,.981,0,.179,.064,B,.014),s.drum(e,1.022,0,.138,.042,qt,.007),s.drum(e,1.048,0,.031,.214,D,.006,16),s.box(e,1.015,.316,.277,.046,.197,v0(t)<0?mt:qt,.016),s.box(e,1.039,.32,.22,.008,.15,Ze,.011);for(let i=0;i<=v0(t);i++)s.ball(e+(i-v0(t)/2)*.042,1.048,.32,.012,.006,.012,ft,9,5);s.rod([e,.998,-.235],[e,1.256,-.235],.019,D,10),s.drum(e,1.182,-.235,.041,.044,qt,.006,16)}}function ib(s,t){let e=.293+.577*2**((50-_0[t])/12),i=.197-.0056*t;s.lathe(0,0,0,[[.012,0],[.071,0],[.076,.019],[.063,.044],[.034,.058],[.037,.121],[.092,.139],[i*.802,.222],[i,.347],[i*.963,e-.039],[i,e-.023],[i,e],[i-.009,e+.005],[i-.017,e-.003],[i-.017,e-.036],[i-.022,.341],[i*.69,.235],[.081,.164],[.01,.134]],Hr,48);for(let n of[e-.039,e-.028,e-.011])s.ring(0,n,0,i-.002,.0035,qt,56,5);for(let n=0;n<12;n++){let r=Pt*n/12;s.local(0,0,0,r,()=>s.line([[0,.15,.096],[0,.224,i*.811],[0,.283,i*.912],[0,.333,i*.99]],.0039,D,5))}s.ring(0,.047,0,.053,.008,ft,24,6)}function nb(s){s.rod([0,0,0],[0,.211,.024],.009,qt,12),s.ball(0,.227,.034,.032,.047,.032,pt,16,10)}function sb(s,t){for(let e=0;e<9;e++){let i=(e+.5)*.818-3.681;s.box(0,i,0,y0-.006,.813,.58,t%2?mt:dt,.016),s.box(0,i,.295,1.116,.596,.07,cr,.021);for(let n of[-.54,.54])s.box(n,i,.334,.014,.616,.016,D,.003);for(let n of[-.299,.299])s.box(0,i+n,.335,1.093,.012,.016,D,.003);for(let n of[-.624,.624])s.box(n,i,.298,.034,.81,.044,qt,.008)}s.orient([0,-.143,.389],ut(Tt,ot),()=>{s.drum(0,-.064,0,.535,.093,B,.025,48),s.drum(0,.022,0,.461,.041,Ze,.013,48),ni(s,0,.068,0,.426,32,.107,ft),s.ring(0,.066,0,.338,.008,qt);for(let e=0;e<=t;e++)s.ball(.131*(e-t*.5),.072,0,.044,.028,.044,ft,20,11)});for(let e=0;e<7;e++){let i=(e-3)*.117,n=.98+.177*(3-Math.abs(e-3));s.drum(i,-2.76,.371,.027,n,D,.006,10),s.drum(i,.89,.371,.027,n,D,.006,10)}}var b0=class{constructor(t,e){this.host=t,this.c=e;let{chord:i}=t.ports;e.make("The sounding board",n=>{tb(n),qi(n,i,pt),Si(n,3.54,8.04,-13.898,2.78,.92,.59,mt);for(let r=0;r<13;r++){let o=3.54+(r-6)*.377,a=2.341*Math.sqrt(1-((r-6)*.132)**2);n.drum(o,8.057,-13.865,.064,a,D,.005,12)}n.local(...Vn.toArray(),0,()=>eb(n))}),this.wall=[],this.cups=[],this.strikers=[];for(let n=0;n<4;n++)this.wall.push(e.make("Stone stop "+n,r=>sb(r,n),{motion:!0}));for(let n=0;n<7;n++)this.cups.push(e.make("Resonator "+bl[n],r=>ib(r,n),{motion:!0})),this.strikers.push(e.make("Pivot "+bl[n],nb,{motion:!0,contact:!1}));this.keys=Array(7).fill(0),new x0(e.r,e,this.cups,this.keys),this.reset()}reset(){this.keys.fill(0),this.turn=Array(4).fill(0),this.targets=Array(4).fill(0),this.register=0,this.request=0,this.hint=-1,this.demo=-1,this.echo=-1,this.open=!1,this.notice="",this.paint()}sound(t,e=!1){this.host.fx("glass",Q_(t),e?.114:.19,{n:_0[t],dur:6.11,cat:!0}),this.keys[t]=1,this.host.dirty()}listen(){this.demo=0,this.timer=0,this.hint=-1}press(t){if(t<0||t>6||(this.demo=-1,this.hint=-1,this.sound(t),this.register===15))return;let e=v0(t);e<0?(this.register=0,this.targets.fill(0),this.notice="The pipes settle. Listen for the four gold keys.",this.host.fx("masonry",w(3.54,2,_l),.19,{rate:.787,duration:1.49})):(this.notice="",this.register&1<<e||(this.register|=1<<e,this.targets[e]=1,this.host.fx("masonry",w(Ff+(e+.5)*y0,2,_l),.23,{rate:.842+e*.098,duration:1.614}),this.register===15&&(this.echo=.652)))}release(){if(this.host.atGate([this.host.ports.chord,this.host.ports.echo],2.05)||this.host.app.pose.room==="G")return this.host.say("Come back and clear the doorway first.");this.register=0,this.targets.fill(0),this.echo=-1,this.notice="",this.host.fx("masonry",w(3.54,2,_l),.126,{rate:.855,duration:1.85})}tick(t){let e=!1;if(this.demo>=0&&(this.timer-=t)<=0&&(this.demo<4?(this.hint=_0.indexOf(ys[this.demo++]),this.timer=.814,this.sound(this.hint,!0)):this.hint=this.demo=-1),this.echo>=0&&(this.echo-=t)<0)for(let i=0;i<4;i++)this.host.fx("glass",w(Ff+(i+.5)*y0,3.5,_l),.123,{dur:8.21,n:ys[i]+12,cat:!0});for(let i=0;i<4;i++)this.turn[i]!==this.targets[i]&&(this.turn[i]=fr(this.turn[i],this.targets[i],.582,t),e=!0);for(let i=0;i<7;i++)this.keys[i]>0&&(this.keys[i]=Math.max(0,this.keys[i]-t*1.53),e=!0);e?this.paint():this.aperture()}aperture(){let{chord:t,echo:e}=this.host.ports,i=this.c.contains(t.base.x,2.763),n=this.turn.some(r=>r>.014)&&i;n&&this.host.orchard(),this.open=i&&this.register===15&&this.turn.every(r=>r>=.999),t.enabled=e.enabled=n,t.passable=e.passable=this.open}paint(){for(let t=0;t<7;t++){let e=Vn.x+Of(t),i=this.keys[t],n=(1-i)*Pt,r=.057*G(6*n)*i**2;Ne(this.cups[t],Nn(e,1.184,Vn.z,0).multiply(new gt().makeRotationZ(r)));let o=-.35+.587*nt(1,.899,i)*(1-nt(.874,.398,i));Ne(this.strikers[t],Ke(e,1.218,Vn.z-.235).multiply(new gt().makeRotationX(o)))}for(let t=0;t<4;t++){let e=nt(0,1,this.turn[t]),i=t%2?1:-1,n=Ff+(t+.5)*y0,r=Ke(n,3.68,_l).multiply(Wr([i*e*ot,0,0],11.8));Ne(this.wall[t],r),this.wall[t].userData.part=e<.99994}this.aperture(),this.host.dirty()}get state(){return{mask:this.register,turn:this.turn,open:this.open,hint:this.hint}}};var he=s=>document.getElementById(s),A1=["I","II","III","IV","V","VI","VII"],w0=[["stone","The museum inside the stone","Release a speck of brass into a dark vein of limestone."],["lift","The fourth-dimensional elevator","Turn a meridian dial. Stop between three rooms."],["tide","The inverted ocean","Wind the pool toward its reflection and walk between them."],["screw","The impossible screw","Try two sockets with a single, unchanging thread."],["library","The infinite library","Take a volume from the shelves. Step into the page."],["music","The architecture of sound","Find the four notes that open a hidden court."],["trail","The Wet Trail","Lift a brass ball from the pool. Follow its wet track onto the ceiling."],["garden","Court of four waters","Tap the four crystal springs to play the chord again."]],rb=["M10 19 32 7l21 10 4 27-25 13L8 44Z M10 19l22 11 21-13M32 30v27M16 22l15-8 15 7M14 39l14 8M19 31l9 5v8l-9-5ZM37 32l14-8v9L37 41ZM37 46l14-8","M8 43l24 13 24-13-24-13ZM8 32l24 13 24-13-24-13ZM8 21l24 13 24-13L32 8ZM32 34v22M8 21v22M56 21v22M20 15l24 13M44 15 20 28","M5 19q9-5 18 0t18 0 18 0M5 25q9-5 18 0t18 0 18 0M5 39q9 5 18 0t18 0 18 0M5 45q9 5 18 0t18 0 18 0M31 7v8m0 34v8M31 28a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z","M21 19a12 4 0 1 0 22 0 12 4 0 1 0-22 0ZM21 19v26q10 9 22 0V19M21 26q12 2 22-5M21 32q12 2 22-5M21 38q12 2 22-5M21 44q12 2 22-5M12 36a23 23 0 0 1 35-24l-6 1m6-1-1-6M52 28a23 23 0 0 1-35 24l6-1m-6 1 1 6","M5 14q14-2 27 6 13-8 27-6v35q-14-2-27 5-13-7-27-5ZM32 20v34M10 20q9-1 17 4M10 25q9-1 17 4M10 30q9-1 17 4M10 35q9-1 17 4M38 44V25l15-4v19ZM42 38v-9l7-2v9Z","M6 51h52M10 51V26a4 4 0 0 1 8 0v25m4 0V17a4 4 0 0 1 8 0v34m4 0V31a4 4 0 0 1 8 0v20m4 0V21a4 4 0 0 1 8 0v30M6 41h52M8 55h48","M8 49h43M9 42h26a11 11 0 1 0 0-22h-8M7 54h41M17 27a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM15 30q-4 2-4 6M35 8q-10 12 0 12t0-12ZM48 15q14 9 6 23"],E1=s=>w0.find(t=>t[0]===s),Bf=s=>w0.findIndex(t=>s===t[0]),we=(s,t,e="")=>'<button type="button" id="'+s+'" '+e+">"+t+"</button>",M0=(s,t,e,i)=>'<label class="drive"><span>'+t+'</span><input id="'+s+'" aria-label="'+t+'" type="range" min="0" max="'+e+'" step="'+i+'"><output id="'+s+'Read"></output></label>',br=()=>'<div class="clue" id="tip"></div>',Gn=(...s)=>'<div class="toolRow">'+s.join("")+"</div>",Ni=(s,t)=>{let e=he(s);e&&e.textContent!==t&&(e.textContent=t)},ob=(s,t)=>{he(s)&&(he(s).hidden=!t)};function S0(s,t,e){let i=he(s);i.matches(":active")||(i.value=String(t)),i.setAttribute("aria-valuetext",e),Ni(s+"Read",e)}function ab(s){switch(s){case"trail":return Gn(we("trailRide","Lift & follow"),we("trailAction","Lift only"))+Gn(we("trailFind","Find ball"),we("trailBank","Poolside"),we("trailClear","Reset"))+br();case"stone":return M0("glassPower","Lens",1,.001)+Gn(we("seed","Drop in stone"),we("poolView","See the pool"))+br();case"lift":return M0("sectionW","W",3,.001)+Gn(we("turn1","Machine"),we("turn2","Library"),we("turn3","Organ"))+Gn(we("passLift","Walk in"),we("centreLift","Centre"),we("atDial","Dial"))+br();case"tide":return M0("tideTurn","Tide",1,.001)+Gn(we("wind","Wind up"),we("under","Between"),we("disturb","Ripple"))+br();case"screw":return M0("xw","XW",180,.1)+Gn(we("flip","Turn 180°"),we("leftTap","Try L"),we("rightTap","Try R"))+Gn(we("unscrew","Withdraw"),we("resetTap","Reset"),we("elevator","Lift"))+br();case"library":return Gn(we("openPage","Open"),we("walkPage","Enlarge"),we("pullBook","Next book"))+Gn(we("reader","Read"),we("elevator","Lift"))+br();case"music":return'<div id="glassKeys">'+bl.map((t,e)=>we("pipe"+e,"<b>"+t+"</b><span>"+(e%2?"·":"◆")+"</span>",'aria-label="Play '+t+'"')).join("")+"</div>"+Gn(we("listen","Listen"),we("silence","Reset"),we("walkChord","Cross"),we("elevator","Lift"))+br();case"garden":return Gn(we("reprise","Play the springs"),we("walkEcho","Walk back"))+br()}}var T0=class{constructor(t,e){if(this.ui=t,this.a=t.a,this.action=e,this.folded=!1,this.current="",this.entry=new URLSearchParams(location.search).get("discover")==="trail",this.entry){let r=[[".overline",'<span class="dash"></span>The Fourth Dimension'],["h1","The Wet<br>Trail"],[".length","<span>Discovery VII</span><b>◆</b><span>Follow the ball</span>"],["#discover",'<svg><use href="#play"/></svg>Go to the ten-minute film <b aria-hidden="true">→</b>'],[".take-note span","Take control at any moment"]];this.original=r.map(([o,a])=>{let l=document.querySelector("#cover "+o),c=l.innerHTML;return l.innerHTML=a,[l,c]}),this.pageTitle=document.title,document.title="The Wet Trail · The Fourth Dimension",he("discover").removeAttribute("aria-haspopup"),document.body.classList.add("trail-entry")}he("visits").innerHTML=w0.slice(0,7).map(([r,o,a],l)=>'<button id="to-'+r+'" data-visit="'+r+'"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+rb[l]+'"/></svg><i>'+A1[l]+"</i><strong>"+o+"</strong><small>"+a+"</small></button>").join("");for(let r of he("visits").children)e(r,()=>this.choose(r.dataset.visit));for(let r of["discover","discoverToggle","nextRoom"])e(he(r),()=>this.entry&&r==="discover"?this.a.home():this.index());e(he("indexClose"),()=>this.close());let i=null,n=he("discoveries");n.addEventListener("pointerdown",r=>{i=r.target===n?r.pointerId:null}),n.addEventListener("pointerup",r=>{r.target===n&&r.pointerId===i&&this.close(),i=null}),n.addEventListener("pointercancel",()=>{i=null}),e(he("foldTools"),()=>this.expand(this.folded)),e(he("operate"),()=>this.a.wing.operate(this.a.wing.nearest))}restore(){if(this.entry){document.title=this.pageTitle;for(let[t,e]of this.original)t.innerHTML=e;he("discover").setAttribute("aria-haspopup","dialog"),document.body.classList.remove("trail-entry"),this.entry=!1}}ready(){if(he("discover").disabled=!1,this.entry)return;let t=new URLSearchParams(location.search).get("discover");(t==="all"||Bf(t)>=0&&Bf(t)<7)&&this.index(t)}index(t=""){if(this.ui.panelId==="discoveries"){this.close();return}let e=this.a;if(!e.ready)return;this.backTo=document.activeElement,this.wasPlaying=e.mode==="film",this.wasPlaying&&e.pause(),e.ui.setHidden(!1),e.ui.release(),e.wing.stop(),this.ui.panel("discoveries"),e.wing.prepareWing();let i=e.mode==="cover";he("soundChoice").hidden=!i,he("indexHelp").textContent=i?"Choose an exhibit to enter.":"Return to the film at "+sr(e.t)+" with V.";let n=t&&t!=="all"?t:e.wing.place||"stone";for(let o of he("visits").children)o.classList.toggle("selected",o.dataset.visit===n&&!!(e.wing.on||t&&t!=="all"));let r=he("to-"+n)||he("to-stone");r.focus({preventScroll:!0}),r.scrollIntoView({block:"nearest"})}close(){this.ui.panel(),this.wasPlaying&&this.a.mode==="paused"&&this.a.play(),this.wasPlaying=!1,this.backTo?.focus?.({preventScroll:!0})}choose(t){let e=this.wasPlaying;this.wasPlaying=!1,this.a.wing.visit(t,he("entrySound").checked),e&&(this.a.resumePlaying=!0)}expand(t){this.folded=!t,he("foldTools").setAttribute("aria-expanded",String(t)),he("foldTools").querySelector("b").textContent=t?"−":"+",he("tools").hidden=!t,he("workbench").classList.toggle("small",!t)}key(t){let e=this.ui.panelId==="discoveries",i=t.code;if(i==="KeyJ"&&!t.repeat)return t.preventDefault(),this.index(),!0;if(e){if(i==="Escape")this.close(),t.preventDefault();else if(/^Digit[1-7]$/.test(i)&&!t.repeat)this.choose(w0[+i.at(-1)-1][0]);else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(i)){let n=[...he("visits").children],r=Math.max(0,n.indexOf(document.activeElement)),o=n.filter(l=>l.offsetTop===n[0].offsetTop).length,a=i==="ArrowRight"?1:i==="ArrowLeft"?-1:i==="ArrowUp"?-o:o;n[(r+a+n.length)%n.length].focus(),t.preventDefault()}else if(i==="Tab"){let n=Array.from(he("discoveries").querySelectorAll("button,input")).filter(o=>o.offsetWidth),r=n.indexOf(document.activeElement);n[(r+(t.shiftKey?-1:1)+n.length)%n.length].focus(),t.preventDefault()}return!0}return this.a.mode==="free"&&this.a.wing?.place==="music"&&/^Digit[1-7]$/.test(i)?(t.repeat||this.a.wing.organ.press(+i.at(-1)-1),t.preventDefault(),!0):!1}controls(t){let e=this.a,i=e.wing,n=()=>e.pose.room;he("tools").innerHTML=ab(t);let r=(l,c)=>this.action(he(l),()=>{c(),this.ui.wake(),this.ui.sync(!0)}),o=(l,c)=>{he(l).oninput=h=>{c(+h.target.value),this.ui.wake(),this.ui.sync(!0)},he(l).onpointerup=h=>h.target.blur()};if(t==="trail"){let l=i.trail;r("trailRide",()=>l.play()),r("trailAction",()=>l.action(l.phase==="perched")),r("trailFind",()=>l.look()),r("trailBank",()=>i.position(i.lastPlace==="bank"?"trail":"bank")),r("trailClear",()=>{l.reset(),i.position("trail")})}if(t==="stone"&&(o("glassPower",l=>{e.pose.fov=74-55*l,e.walk.wheel=0}),r("seed",()=>i.quarry.drop()),r("poolView",()=>i.position(e.pose.p.distanceTo(Ai)<2.811?"pool":"stone"))),t==="tide"&&(o("tideTurn",l=>i.tide.set(l)),r("wind",()=>i.tide.set(i.tide.want>.5?0:1)),r("under",()=>{i.atSea?i.stroll("tide"):(i.tide.set(1),i.stroll("surface"))}),r("disturb",()=>i.tide.strike(w(.331,0,.596),this.top=!this.top))),t==="lift"){o("sectionW",l=>i.lift.set(l));for(let l=1;l<=3;l++)r("turn"+l,()=>i.lift.set(l));r("passLift",()=>{if(n()==="C")i.walk("meridian");else{let l=["","screw","library","music"][qh(e.pose.p.x,i.lift.h)];l&&(i.name=l,e.pose.p.z>8.11&&i.stroll(l))}}),r("centreLift",()=>n()==="E"?i.position("chamber"):i.lift.set(1.5)),r("atDial",()=>{n()==="E"?i.walk("dialReturn"):i.lift.set(0)})}if(t==="screw"){let l=i.tap;o("xw",c=>l.angleTo(c*J/180)),r("leftTap",()=>l.try(-1)),r("rightTap",()=>l.try(1)),r("flip",()=>l.flip()),r("unscrew",()=>l.angleTo(l.want)),r("resetTap",()=>l.reset())}if(t==="library"){let l=i.books;r("openPage",()=>l.toggle()),r("walkPage",()=>{l.width<1?l.unfold():e.pose.p.z<0&&i.ports.frontispiece.side(e.pose.p)>0?i.walk("frontispiece"):i.walk("folio")}),r("pullBook",()=>l.next()),r("reader",()=>i.position(l.wantWidth>0||i.lastPlace==="reader"?"library":"reader"))}if(t==="music"){for(let l=0;l<7;l++)r("pipe"+l,()=>i.organ.press(l));r("listen",()=>i.organ.listen()),r("silence",()=>i.organ.release()),r("walkChord",()=>i.walk("chord"))}t==="garden"&&(r("walkEcho",()=>i.walk("echo")),r("reprise",()=>{for(let l=0;l<4;l++)i.fx("glass",w(Math.sin(l*J/2)*1.341,2-.23*l,Math.cos(l*J/2)*1.341),.097,{n:50+l*7,dur:8,cat:!0},"G")})),he("elevator")&&r("elevator",()=>{i.name="lift",this.sync()});let a=he("foldTools");a.querySelector("span").textContent=t==="lift"?"The 4D elevator":E1(t)[1],a.querySelector("i").textContent=A1[Bf(t)]||"◆",this.current=t}sync(){let t=this.a,e=t.wing,i=e?.place,n=t.mode==="free"&&!this.ui.panelId,r=n&&e?.nearest,o=!!r&&r!==i;if(he("operate").hidden=!o,o&&Ni("operate",r==="stone"?"Examine stone":r==="tide"?"Turn winch":"Turn dial"),he("workbench").hidden=!n||!i||!!o,!i||!n||(i!==this.current&&this.controls(i),this.folded))return;let a=t.pose.room==="E",l="";if(i==="trail"){let c=e.trail,h=c.phase;Ni("trailRide",h==="ready"?t.gentle?"Lift & roll":"Lift & follow":"Replay"),Ni("trailAction",c.hold?"Continue":h==="ready"?"Lift only":h==="perched"?"Roll":h==="home"?"Retrieve":"Pause"),Ni("trailFind",c.follow?"Walk":t.gentle?"Wide view":"Find ball"),Ni("trailBank",e.lastPlace==="bank"?"At scoop":"Poolside"),l=c.hold?"The ball is still. Walk along the waterline.":h==="ready"?"Ride with the ball or lift it and walk beside it.":h==="perched"?"Tap Roll to release the ball.":h==="home"?"Back in the pool. Retrieve the same ball.":h==="returning"?"Look beneath the surface.":c.follow?"Move or look to take the controls.":"Follow the wet line through the first door."}else if(i==="stone"){let c=t.pose.p.distanceTo(Ai)<2.811;S0("glassPower",(74-t.pose.fov)/55,(Math.tan(74*J/360)/Math.tan(t.pose.fov*J/360)).toFixed(2)+"×"),Ni("poolView",c?"See the pool":"Back to lens"),l=c?e.quarry.open<.484?"Magnify the vein to part the stone.":"Tap the dark water. Listen behind you.":"The same ball, in the full-size court."}else if(i==="lift"){let{h:c,want:h}=e.lift;S0("sectionW",h,c.toFixed(2));for(let u=1;u<=3;u++)he("turn"+u).classList.toggle("hot",Math.abs(h-u)<.01);he("sectionW").min=a?.57:0,he("passLift").disabled=!e.ports.meridian.passable||!e.ports.meridian.enabled||Math.abs(c-h)>.002,Ni("passLift",a?"Use room":"Walk in"),Ni("centreLift",a?"Wide view":"Halfway"),Ni("atDial",a?"Walk out":"Shut"),l=a?"Stop at 1.50 or 2.50. Walk across the brass cut.":"Drag the dial or choose a room. Then walk in."}else if(i==="tide")S0("tideTurn",e.tide.want,Math.round(e.tide.h*100)+"%"),Ni("wind",e.tide.want>.5?"Unwind":"Wind up"),Ni("under",e.atSea?"Winch":"Walk in"),l=e.atSea?"Tap either surface. One ripple travels across both.":"Drag the winch, then walk between the pools.";else if(i==="screw"){let c=e.tap;S0("xw",c.want*180/J,Math.round(c.angle*180/J)+"°"),Ni("flip",c.want>J*.5?"Turn back":"Turn 180°"),he("leftTap").classList.toggle("hot",!!(c.won&2)),he("rightTap").classList.toggle("hot",!!(c.won&1)),l=c.last||(Math.abs(c.angle-J/2)<.012?"Edge on. The fourth axis has taken the width.":c.phase==="turn"?"Watch the cutaway as the crests mesh.":"Try a socket. Drag the screw through XW. Try again.")}else if(i==="library"){let c=e.books,h=t.pose.p.z<0&&e.ports.frontispiece.side(t.pose.p)>0;Ni("openPage",c.wantWidth?"Reduce":c.wantOpen?"Close":"Open"),Ni("walkPage",c.wantWidth?h?"Walk back":"Walk in":"Enlarge"),Ni("reader",c.wantWidth?"Reframe":e.lastPlace==="reader"?"Pull back":"Read"),he("walkPage").disabled=!!c.wantWidth&&c.width!==1;let u="Tap a spine, or open this volume.";c.wantWidth?c.width<1?u="The page is widening.":h?u=c.depth?"Depth "+c.depth+" · Look back at the binding.":"Walk back through the giant page.":u="Step into the right-hand page.":c.wantOpen&&(u="Enlarge the page to step inside."),l="Vol. "+String(c.book.id).padStart(4,"0")+" / "+c.volumes.length+" · "+u}else if(i==="music"){let c=e.organ;for(let h=0;h<7;h++){let u=he("pipe"+h);u.classList.toggle("hot",h%2===0&&!!(c.register&1<<h/2)),u.classList.toggle("sounding",c.keys[h]>.29||c.hint===h)}ob("walkChord",c.open),l=c.open?"The garden is open. Walk past the instrument.":c.notice||(c.hint>=0?"Listen · "+bl[c.hint]:"Play the four gold notes on the glass or keys 1–7.")}else i==="garden"&&(l=E1(i)[2]);Ni("tip",l)}};var Yt=s=>document.getElementById(s);function Sl(s,t){let e=null,i=-1/0,n=r=>{s.blur(),t(r)};s.addEventListener("pointerdown",r=>{e=r.isPrimary&&r.pointerType==="touch"?[r.pointerId,r.clientX,r.clientY]:null}),s.addEventListener("pointercancel",()=>e=null),s.addEventListener("pointerup",r=>{let o=e;e=null,!(!o||o[0]!==r.pointerId||Math.hypot(r.clientX-o[1],r.clientY-o[2])>11||s.disabled)&&(i=performance.now(),n(r))}),s.addEventListener("click",r=>{r.detail>0&&performance.now()-i<560||n(r)})}var ai=(s,t)=>Sl(Yt(s),t),Ml=(s,t)=>Yt(s).querySelector("use").setAttribute("href","#"+t),Ue=(s,t,e,i)=>s.addEventListener(t,e,i),A0=()=>performance.now(),E0=class{constructor(t){this.a=t,this.last=0,this.syncAt=0,this.keys=new Set,this.stick=[0,0],this.lift=0,this.tracking=new Map,this.wake(),this.timeText=sr,document.body.classList.toggle("tactile",t.touch),Yt("gentle").checked=t.gentle,Yt("list").innerHTML=rr.map(([n,r],o)=>'<button data-idx="'+o+'"><i>'+tm[o]+"</i><span>"+r+"</span><small>"+sr(n)+"</small></button>").join(""),Yt("ticks").innerHTML=rr.slice(1).map(([n])=>'<i style="left:'+n/6+'%"></i>').join("");for(let n of document.querySelectorAll("#list button"))Sl(n,()=>this.go(+n.dataset.idx));for(let n of document.querySelectorAll(".dismiss"))Sl(n,()=>this.panel());ai("start",()=>t.start(!0)),ai("mutedStart",()=>t.start(!1)),ai("homeButton",()=>t.home()),ai("playButton",()=>t.toggle()),ai("paused",()=>t.play()),ai("restart",()=>{this.panel(),t.play(0)}),ai("fs",()=>this.fullscreen()),ai("chapterToggle",()=>this.panel("chapters")),ai("settingsToggle",()=>this.panel("preferences")),ai("helpToggle",()=>this.panel("guide")),ai("shot",()=>t.capture()),ai("explore",()=>t.mode==="free"?t.resume():t.explore()),ai("throw",()=>t.release()),ai("clearBall",()=>t.resetBall()),ai("context",()=>t.interact()),ai("labToggle",()=>this.panel("lab")),ai("mute",()=>this.mute());for(let n of["volume","prefVolume"])Ue(Yt(n),"input",r=>{let o=+r.target.value/100;t.audio.setMute(!o),t.audio.volumeTo(o),this.sync(!0)});Ue(Yt("quality"),"change",n=>t.setQuality(n.target.value));for(let n of["grade","beams","bloom","dof","lamp","music","gentle"])Ue(Yt(n),"change",r=>{let o=r.target.checked;n==="music"?t.audio.setMusic(o):n==="gentle"?t.setGentle(o):t.view&&(t.view.options[n]=o),t.dirty=!0});Ue(window,"resize",()=>t.resize()),Ue(document,"visibilitychange",()=>t.visibilityChange());for(let n of["fullscreenchange","webkitfullscreenchange"])Ue(document,n,()=>{Ml("fs",document.fullscreenElement||document.webkitFullscreenElement?"shrink":"full"),t.resize(),this.wake()});Ue(window,"blur",()=>this.release()),Ue(window,"pointermove",n=>{n.pointerType!=="touch"&&this.wake()}),Ue(window,"keydown",n=>this.key(n)),Ue(window,"keyup",n=>this.keys.delete(n.code)),Ue(window,"pointerdown",n=>{this.wake(),n.pointerType==="touch"&&(t.touch=!0,document.body.classList.add("tactile")),this.panelId&&!n.target.closest(".panel,.furniture")&&this.panelId!=="lab"&&this.panel()},!0);let e=Yt("scrub");Ue(e,"pointerdown",n=>{this.panel(),this.scrubbing=!0,this.wasPlaying=t.mode==="film",t.pause(),document.body.classList.add("scrubbing"),e.setPointerCapture(n.pointerId),this.peek(n)}),Ue(e,"input",()=>{t.seek(+e.value,!1),this.sync(!0)});let i=()=>{this.scrubbing&&(this.scrubbing=!1,document.body.classList.remove("scrubbing"),this.wasPlaying&&t.play(+e.value),e.blur(),this.wake())};for(let n of["pointerup","pointercancel","lostpointercapture"])Ue(e,n,i);Ue(e,"pointermove",n=>this.peek(n)),this.pointing(t),this.lab(t),this.field=new T0(this,Sl)}ready(){Yt("start").disabled=Yt("mutedStart").disabled=!1,this.field.ready(),this.sync(!0)}release(){this.keys.clear(),this.stick=[0,0],this.lift=0,this.tracking.clear(),this.drag=null,Yt("pad").firstElementChild.style.transform=""}wake(){this.last=A0(),document.body.classList.remove("idle")}mode(){let t=this.a,e=t.mode==="free";document.body.dataset.mode=t.mode,Ml("playButton",t.mode==="film"?"pause":"play"),Ml("explore",e?"back":"compass"),Yt("explore").querySelector("span").textContent=e?"Return to film":"Explore",t.mode==="return"?(this.setHidden(!0),this.inReturn=!0):this.inReturn&&(this.inReturn=!1,this.setHidden(!1)),!e&&this.panelId==="lab"&&this.panel(),this.sync(!0)}panel(t){t&&this.panelId===t&&(t=null);for(let i of document.querySelectorAll(".panel"))i.hidden=i.id!==t;let e=t==="lab"!=(this.panelId==="lab");this.panelId=t,document.body.classList.toggle("panelOpen",!!t),document.body.classList.toggle("indexOpen",t==="discoveries"),this.wake(),document.body.classList.toggle("labOpen",t==="lab"),e&&this.a.resize(),t==="lab"&&(this.labSync(),Yt("toast").classList.remove("show")),this.sync(!0)}go(t){this.panel(),this.setHidden(!1);let e=rr[t][0];this.a.seek(e,this.a.mode!=="paused")}setHidden(t){document.body.classList.toggle("clean",t),t||this.wake()}notify(t,e=2150){let i=Yt("toast");i.textContent=t,i.classList.add("show"),clearTimeout(this.announcement),this.announcement=setTimeout(()=>i.classList.remove("show"),e)}mute(){let t=this.a.audio;try{t.setMute(!t.muted),!t.muted&&!t.volume&&t.volumeTo(.63)}catch{this.notify("Audio is unavailable in this browser")}this.sync(!0)}fullscreen(){let t=document,e=t.documentElement;try{(t.fullscreenElement||t.webkitFullscreenElement?(t.exitFullscreen||t.webkitExitFullscreen).call(t):(e.requestFullscreen||e.webkitRequestFullscreen).call(e))?.catch(()=>this.notify("Use the browser fullscreen command"))}catch{this.notify("Use the browser fullscreen command")}}peek(t){let e=Yt("scrubline").getBoundingClientRect(),i=j(t.clientX-e.left,0,e.width),n=i/e.width*600,r=Yt("peek");r.textContent=sr(n)+"  ·  "+rr[Wa(n)][1];let o=Yt("scrubline").clientWidth;r.style.left=j(i*o/Math.max(1,e.width)-r.offsetWidth/2,0,Math.max(o-r.offsetWidth,0))+"px"}key(t){if(t.ctrlKey||t.metaKey)return;let e=this.a,i=t.code;if(!(e.ready&&this.field.key(t))){if(i==="Escape"){this.panelId?this.panel():document.body.classList.contains("clean")?this.setHidden(!1):e.mode==="free"?e.resume():e.mode==="film"&&e.pause(),this.wake();return}if(!(t.target.closest?.("select,input,[role=slider]")&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter","Space","Home","End"].includes(i))&&!(t.target.closest?.("button")&&["Enter","Space"].includes(i))&&e.ready){if(t.key==="?"||i==="Slash"){this.panel("guide");return}if(i==="KeyF"){this.fullscreen();return}if(i==="Backquote"||i==="F3"){t.preventDefault(),Yt("stats").hidden=!Yt("stats").hidden,e.dirty=!0,this.sync(!0);return}if(e.mode==="cover"){(i==="Space"||i==="Enter")&&(t.preventDefault(),e.start(!0));return}if(/^Digit[1-8]$/.test(i)){this.go(Number(i.at(-1))-1);return}if(i==="KeyH"){this.setHidden(!document.body.classList.contains("clean"));return}if(i==="KeyM"){this.mute();return}if(i==="KeyP"){e.capture();return}if(i==="KeyL"&&!t.repeat){let n=e.view.options.lamp=!e.view.options.lamp;Yt("lamp").checked=n,e.dirty=!0,this.notify(n?"Grazing light on":"Grazing light off",1180);return}if(i==="KeyC"){this.panel("chapters");return}if(i==="KeyB"&&!t.repeat){e.release();return}if(i==="KeyR"&&!t.repeat&&e.mode==="free"){e.resetBall();return}if(i==="KeyX"&&!t.repeat){e.interact();return}if(i==="KeyG"&&e.mode==="free"){e.walk.floor();return}if(i==="KeyT"&&!t.repeat&&e.mode==="free"){e.frameLab();return}if(i==="KeyV"&&!t.repeat){e.mode==="free"?e.resume():e.explore();return}if(i==="Space"||i==="Enter"){t.preventDefault(),t.repeat||e.toggle();return}if(i==="Home"){e.play(0);return}if(e.mode!=="free"&&i.startsWith("Arrow")){t.preventDefault(),i==="ArrowUp"||i==="ArrowDown"?(e.audio.setMute(!1),e.audio.volumeTo(j(e.audio.volume+(i==="ArrowUp"?.05:-.05))),this.sync(!0)):e.seek(nn(e.t+(i==="ArrowRight"?5:-5),600));return}/^Key[WASDQE]$/.test(i)&&e.mode!=="free"&&e.explore(),e.mode==="free"&&((i.startsWith("Arrow")||i==="AltLeft")&&t.preventDefault(),this.keys.add(i))}}}input(){let t=e=>+this.keys.has(e);return{forward:j(t("KeyW")-t("KeyS")+this.stick[1],-1,1),side:j(t("KeyD")-t("KeyA")+this.stick[0],-1,1),lift:t("KeyE")-t("KeyQ")+this.lift,pan:t("ArrowLeft")-t("ArrowRight"),tilt:t("ArrowUp")-t("ArrowDown"),fast:t("ShiftLeft")||t("ShiftRight"),slow:t("AltLeft")||t("AltRight")}}pointing(t){let e=t.canvas,i=l=>({x:l.clientX,y:l.clientY}),n=()=>{let[l,c]=Array.from(this.tracking.values());return Math.hypot(l.x-c.x,l.y-c.y)};Ue(e,"pointerdown",l=>{!t.ready||t.mode==="cover"||l.button>0||(document.body.classList.contains("clean")&&this.setHidden(!1),e.setPointerCapture(l.pointerId),this.tracking.set(l.pointerId,i(l)),this.drag={x:l.clientX,y:l.clientY,turned:!1,t:A0(),drive:t.wing.grab(l)},this.tracking.size===2&&(this.pinch=n()))}),Ue(e,"pointermove",l=>{let c=this.tracking.get(l.pointerId);if(!c||!this.drag)return;if(this.tracking.set(l.pointerId,i(l)),this.tracking.size===2){t.mode!=="free"&&t.explore(),this.drag.drive=null;let f=n();t.walk?.zoom((this.pinch-f)*.156),this.pinch=f,this.drag.turned=!0;return}let h=Math.hypot(l.clientX-this.drag.x,l.clientY-this.drag.y);if(!this.drag.turned&&h<4||(t.mode!=="free"&&t.explore(),!this.drag))return;if(this.drag.turned=!0,this.drag.drive){t.wing.stop(),this.drag.drive(l.clientX-this.drag.x,l.clientY-this.drag.y),this.wake();return}let u=l.pointerType==="touch"?2.38:1.27;t.walk?.look((l.clientX-c.x)*u,(l.clientY-c.y)*u)});let r=l=>{this.tracking.delete(l.pointerId)&&l.type==="pointerup"&&this.drag&&!this.drag.turned&&A0()-this.drag.t<340&&(t.mode==="free"?t.wing?.tapAt(l)?this.wake():t.byCase(4.2)?t.toggleCabinet():t.pose.room==="O"&&this.panelId!=="lab"?this.panel("lab"):this.wake():l.pointerType!=="touch"&&t.toggle()),this.tracking.size||(this.drag=null)};for(let l of["pointerup","pointercancel","lostpointercapture"])Ue(e,l,r);Ue(e,"wheel",l=>{t.mode==="free"&&(l.preventDefault(),t.walk.zoom(l.deltaY*.026))},{passive:!1});let o=Yt("pad"),a=l=>{let c=o.getBoundingClientRect(),h=l.clientX-(c.x+c.width/2),u=l.clientY-(c.y+c.height/2),f=c.width*.357,d=Math.max(f,Math.hypot(h,u));this.stick=[h/d,-u/d],o.firstElementChild.style.transform="translate("+h*f/d+"px,"+u*f/d+"px)"};Ue(o,"pointerdown",l=>{o.setPointerCapture(l.pointerId),a(l)}),Ue(o,"pointermove",l=>{o.hasPointerCapture(l.pointerId)&&a(l)}),Ue(o,"lostpointercapture",()=>{this.stick=[0,0],o.firstElementChild.style.transform=""});for(let[l,c]of[["rise",1],["sink",-1]])Ue(Yt(l),"pointerdown",h=>{this.lift=c,Yt(l).setPointerCapture(h.pointerId)}),Ue(Yt(l),"lostpointercapture",()=>this.lift=0)}lab(t){let e=(r,o,a)=>{for(let l of Yt(r).children)Sl(l,()=>{a(l.dataset[o]),this.labSync()})};e("objects","solid",r=>{t.manual.solid=Number(r),t.manual.scale=1.51,t.manual.plan=0}),e("display","style",r=>{t.manual.mode=r,t.manual.section=+(r==="section")}),e("axis","axis",r=>t.manual.axis=+r),ai("labels",()=>{t.manual.labels=!t.manual.labels,this.labSync()}),ai("spin",()=>{t.manual.spin=!t.manual.spin,this.labSync()}),ai("resetLab",()=>t.labReset()),ai("frameLab",()=>t.frameLab()),Ue(Yt("slice"),"pointerup",r=>r.target.blur()),Ue(Yt("slice"),"input",r=>{Object.assign(t.manual,{slice:+r.target.value,section:1,mode:"section"}),this.labSync()});let i=Yt("rotate"),n=r=>{t.manual.spin=!1,t.manual.angle[t.manual.axis]+=r,this.labSync()};Ue(i,"pointerdown",r=>{this.turn=r.clientX,i.setPointerCapture(r.pointerId)}),Ue(i,"pointermove",r=>{i.hasPointerCapture(r.pointerId)&&(n((r.clientX-this.turn)*.013),this.turn=r.clientX)}),Ue(i,"keydown",r=>{(r.key==="ArrowRight"||r.key==="ArrowLeft")&&(r.preventDefault(),n(r.key==="ArrowRight"?.047:-.047))})}labSync(){let t=this.a,e=t.manual;if(e){for(let[i,n,r]of[["objects","solid","solid"],["display","style","mode"],["axis","axis","axis"]])for(let o of Yt(i).children){let a=o.dataset[n]===String(e[r]);o.classList.toggle("on",a),o.setAttribute("aria-pressed",a)}Yt("slice").value=e.slice,Yt("sliceValue").textContent=e.slice.toFixed(2),Yt("spin").textContent=e.spin?"Pause":"Animate",Yt("labels").classList.toggle("on",e.labels),Yt("counts").hidden=!e.labels,Yt("rotate").setAttribute("aria-valuenow",Math.round(nn(e.angle[e.axis],Pt)*180/J))}}sync(t=!1){let e=this.a;if(!e.ready)return;let i=A0();if(!t&&i<this.syncAt)return;this.syncAt=i+81,this.field?.sync();let n=e.t,r=Wa(n);if(this.scrubbing||(Yt("scrub").value=n),Yt("rail").style.setProperty("--time",n/6+"%"),t||this.act!==r){Yt("current").textContent=rr[r][1],this.act=r;for(let o of Yt("list").children)o.classList.toggle("selected",+o.dataset.idx===r)}if(Yt("elapsed").textContent=sr(n),Yt("scrub").setAttribute("aria-valuetext",sr(n)+" · "+rr[r][1]),e.mode==="free"){let o=e.pose.room==="C",a=e.pose.room==="O",l=e.pose.room==="F",c=e.wing?.trail,h=c?.on?c.hold?"Continue":c.phase==="ready"?"Lift & roll":c.phase==="perched"?"Roll ball":c.phase==="home"?"Retrieve":"Pause ball":"Drop ball",u=Yt("throw");u.querySelector("span").textContent!==h&&(u.querySelector("span").textContent=h,u.title=h+" (B)");let f=e.byStudy(),d=e.byCase(5.9),p=o&&e.pose.p.distanceTo(Me)<7;if(Yt("labToggle").hidden=!a,Yt("context").hidden=!!e.wing?.place||!(f||d||p||l),f||d||p||l){let x=f?e.walk.inspect?.dir>0?"Pull back":"Inspect":d?e.shutter>.5?"Close cabinet":"Open cabinet":p?"Make ripple":e.freeFold?"Hold fold":"Fold";Yt("context").querySelector("span").textContent=x,Yt("context").ariaLabel=x,Ml("context",f?"loupe":d?"door":p?"ball":"cube")}if(a&&this.panelId==="lab"&&e.manual?.labels){let x=e.instrument.info;Yt("counts").textContent=x.mode==="section"?x.section[0]+" vertices · "+x.section[1]+" edges · "+x.section[2]+" faces":x.vertices+" vertices · "+x.edges+" edges · perspective"}else!a&&this.panelId==="lab"&&this.panel()}if(t&&(Ml("mute",e.audio.muted||!e.audio.volume?"silent":"sound"),Yt("volume").value=Yt("prefVolume").value=e.audio.volume*100,Yt("quality").value=e.quality,Yt("res").textContent=e.view.size.w+" × "+e.view.size.h+" · "+(e.quality==="auto"?"Adaptive":"Fixed")+" · WebGL 2"),!Yt("stats").hidden){let o=e.state(),a=performance.memory?.usedJSHeapSize,l=e.frametimes.slice().sort((h,u)=>h-u),c=h=>l.length?(l[Math.floor(h*l.length)]*1e3).toFixed(1):"—";Yt("stats").textContent=[o.mode.toUpperCase()+"    "+o.time.toFixed(2)+" / 600    "+o.room+"   "+o.chart,o.w+"×"+o.h+" "+o.display+"    "+o.fps.toFixed(1)+" fps    "+(1e3/(o.fps||60)).toFixed(1)+" ms","p50 / p95 "+c(.5)+" / "+c(.95)+" ms     CPU "+(o.cpuMs||0).toFixed(1)+" ms",o.calls+" draws    "+Math.round(o.triangles*.001)+"k triangles    "+o.views+" portals / "+o.depth+" deep",o.geo+" meshes    "+o.tex+" textures    "+(a?Math.round(a/1048576)+" MiB JS":"JS heap n/a"),(o.mp||0).toFixed(2)+" MP views     ~"+o.framebufferMiB+" MiB targets","sound "+o.audio.decoded.length+" sources · "+o.audio.state+" · rms "+o.audio.rms.toFixed(4)].join(`
`)}!this.panelId&&!this.scrubbing&&i-this.last>(e.mode==="free"?4050:2700)&&(e.mode==="film"||e.mode==="free"&&!e.touch)&&document.body.classList.add("idle")}};var C0=class{constructor(){this.hz=60,this.last=0,this.free=!1,this.quick=0,this.quiet=[]}tick(t,e,i){let n=t-this.last;if(this.last=t,!e||n<4||n>63){this.quiet.length=0,this.free=!1,this.quick=0;return}if(n<.91*1e3/this.hz?(this.quick++,this.quick>=5&&(this.hz=60,this.quiet.length=0,this.quick=0)):this.quick=0,!i){this.quiet.length=0;return}if(!this.free||(this.quiet.push(n),this.quiet.length<12))return;let r=this.quiet.sort((a,l)=>a-l),o=(r[5]+r[6])/2;if(r[1]>o*.96&&r[9]<o*1.04){let a=Math.round(1e3/o);a>=23&&(this.hz=Math.min(60,a))}this.quiet.length=0}limits(t=!1){let e=t?30:this.hz;return{low:t?21:e*(e<=32?.9:5/6),high:t?27.6:e*(e<=32?.97:58.4/60)}}};var ea=w(0,-.273,-4.345),Kr=an(zn,0,Qe+.003),bs=ea.clone().lerp(Kr,.5),_s=ea.clone().sub(bs),C1=s=>bs.clone().add(_s.clone().applyQuaternion(ut(Tt,-J*s))),kf=[-1,1];function lb(s){let t=jt(s,"Twin beds • the well of the pawl",r=>{for(let o of kf){let a=o*.271;r.box(a,-.066,-5.213,.126,.164,.19,B,.007),r.box(a,.014,-5.206,.131,.021,.196,D,.004);for(let l of[-5.27,-5.164])r.drum(a,.027,l,.018,.008,qt,.002,18),r.box(a,.0314,l,.025,.001,.0024,mt);r.rod([a,-.059,-5.205],[a,bs.y,bs.z+.096],.034,B,14);for(let l of[0,.079]){let c=bs.z+l;r.rod([a-o*.117,bs.y,c],[a+o*.046,bs.y,c],.0326,D,20),r.rod([a-o*.119,bs.y,c],[a+o*.051,bs.y,c],.0191,mt,16)}}},{cast:!1}),e=[0,.079].map((r,o)=>{let a=jt(s,"Counterarm "+(o+1),l=>{for(let c of kf){let h=c*(.185+.033*o);l.rod([h,0,0],[h,_s.y,_s.z],.0127,B,12),l.rod([h,0,0],[h,-_s.y*.305,-_s.z*.305],.0171,D,12),l.rod([h,-_s.y*.205,-_s.z*.205],[h,-_s.y*.311,-_s.z*.311],.033,qt,16);for(let u of[w(),_s])l.rod([h-.018,u.y,u.z],[h+.018,u.y,u.z],.0275,D,18),l.rod([h-.019,u.y,u.z],[h+.019,u.y,u.z],.0113,mt,14),l.rod([h-.02,u.y,u.z],[h+.02,u.y,u.z],.0056,ft,10)}},{cast:!1});return a.position.copy(bs),a.position.z+=r,a}),i=jt(s,"Fork • floating parallelogram",r=>{for(let o of kf){let a=o*.157;r.rod([a,0,-.026],[a,0,.107],.013,B,10);for(let l of[0,.079])r.rod([a,0,l],[o*(l===0?.19:.222),0,l],.012,qt,12);r.rod([a,0,.04],[o*.071,-.098,.043],.011,D,10),r.rod([o*.071,-.098,-.088],[o*.071,-.098,.1],.008,qt,12),r.ball(o*.071,-.098,-.089,.009,.01,.009,ft,10)}r.rod([-.157,0,.125],[.157,0,.125],.012,D,14),r.rod([-.158,0,.104],[-.158,0,.125],.011,B,10),r.rod([.158,0,.104],[.158,0,.125],.011,B,10)},{cast:!1}),n=Array.from({length:7},(r,o)=>{let a=jt(s,"Water shed by the fork "+o,l=>l.ball(0,0,0,.006,.011,.006,64,9,6),{cast:!1});return a.visible=!1,a});return{mount:t,arms:e,fork:i,runoff:n}}var R0=class{constructor(t){this.host=t,this.a=t.app,this.r=this.a.rooms.C,this.g=this.a.gates.threshold,this.channel=x1(this.r),Object.assign(this,lb(this.r)),this.fixed=[this.channel,this.fork,this.mount,...this.arms],ms(this.r),this.power(!1)}power(t){if(this.on!==t){this.on=t,this.r.course=t?this:null;for(let e of this.fixed)e.visible=t;if(this.r.redrawSun=!0,t)this.reset();else{this.follow=!1,this.body&&this.a.ball.body===this.body&&this.a.ball.reset(),this.body=null,this.a.memory.prints.course?.clear();for(let e of this.runoff)e.visible=!1;this.a.memory.ribbon?.clear(),this.a.memory.spray?.clear(),this.a.pose?.ribbon!=null&&delete this.a.pose.ribbon}}}frontispiece(){let t=this.a,e=t.canvas.clientWidth/t.canvas.clientHeight;this.setFork(1),this.body.p.copy(Kr);let i=nt(1.16,.63,e),n=w(.233,.186,.369).lerp(w(.319,.293,.526),i),r=Kr.clone().add(n),o=Kr.clone().addScaledVector(w(-.85,0,.53),.093*Math.min(2.38,e)*(1-i)),a=w().crossVectors(n,w(.85,0,-.53)).normalize();return o.addScaledVector(a,-.247*i),{p:r,room:"C",q:gi(r,o),sheet:0,fov:45+24*i,focus:n.length()}}setFork(t){this.fork.position.copy(C1(t));for(let e of this.arms)e.quaternion.setFromAxisAngle(Tt,-J*t)}reset(){let t=this.a;this.phase="ready",this.follow=!1,this.hold=!1,this.nextRoll=!1,this.age=0,this.s=zn,this.speed=0,this.elapsed=0,this.spun=0,this.drained=0,this.exited=!1,this.step=0,this.copy=ye(914),this.written=zn,t.memory.ribbon?.clear(),t.memory.spray?.clear(),t.ball.fallAt(ea,w()),this.body=t.ball.body,Object.assign(this.body,{journey:this,wet:!0,damp:1,rests:!1,contact:!1}),t.resetExperiment=!1,this.setFork(0);for(let e of this.runoff)e.visible=!1;t.ball.present(this.body)}splash(t,e=.64,i=.22){this.a.water.strike(t,this.a.clock,e),this.a.audio.fx("water","C",t,i,{rate:1.083})}mechanical(t,e=.31,i=.81){this.a.audio.fx("pivot","C",t,e,{rate:i})}action(t=!0){if(this.hold){this.pause();return}if(this.phase==="home"){this.follow=!1,this.phase="returning",this.age=0,this.submerged=this.body.p.clone(),this.nextRoll=t,Object.assign(this.body,{journey:this,rests:!1,contact:!1}),this.splash(this.body.p);return}if(this.phase==="ready"){this.phase="lifting",this.age=0,this.nextRoll=t,this.mechanical(ea,.34,.687);return}if(this.phase==="perched"){this.roll();return}this.pause()}pause(){["ready","perched","home"].includes(this.phase)||(this.hold=!this.hold,this.body.freeze=this.hold)}roll(){this.age=0,this.speed=.148,this.phase="running",this.body.contact=!0,this.mechanical(Kr,.22,1.087),this.a.audio.fx("strike","C",Kr,.19,{rate:1.291})}play(){this.reset(),this.host.position(this.a.gentle?"bank":"trail"),this.follow=!this.a.gentle,this.eyeS=null,this.follow&&this.guide(0,!0),this.action(!0),this.a.ui.field?.expand(!1)}look(){if(this.follow){this.follow=!1,this.a.ui.field?.expand(!0);return}if(this.a.gentle||this.phase==="returning"){this.host.position("bank");return}this.anchor(),this.follow=!0,this.a.ui.field?.expand(!1)}anchor(){let t=this.a;this.host.position("trail"),this.eyeS=null,this.follow=!0,this.guide(0,!0),t.walk.data.length=0,t.walk.record(!0)}guide(t,e=!1){let i=this.a,n=i.walk,r=n.pose,o=this.phase,a=this.body,l=o==="falling"||o==="home"||o==="returning",c=o==="lifting"?nt(.11,2.35,this.age):o==="ready"?0:1,h=l?nt(0,1.85,this.drained):0,u=_t(2.054,1.48,nt(xr.mouth-2,xr.mouth+1,this.s))+.174*nt(xr.crown-1,xr.crown+.37,this.s),f=this.s-u-.429*(1-c)+h*.56,d=nt($i-4,$i,this.s),p=.476+.281*d+.154*h,x=1.302-.056*c+.158*nt(1,4,f)-.364*d,m=an(f,p,x),g=vr(f),v=a.p.clone();f<0&&this.exited&&(v=this.g.out.point(v)),v.addScaledVector(g,.166+.193*c-.202*d),(o==="ready"||o==="lifting")&&(v.y+=.111*(1-c)),(o==="ready"||o==="lifting")&&(v.z-=.568*(1-c)),l||v.addScaledVector(w(0,G(Di(this.s)),-st(Di(this.s))),.127*c);let b=gi(m,v,g);if(!e&&f>=0&&this.eyeS<0){let M=this.g.out.point(m);if(!this.g.hit(r.p,M,.031))return this.follow=!1,r;n.atlas=n.atlas.clone().multiply(this.g.out.map),n.gates.push(this.g.id),r.q.premultiply(this.g.rot),n.listener.cross(this.g)}r.p.copy(m),e?r.q.copy(b):r.q.slerp(b,1-Math.exp(-t*(l?9.46:6.67))),f>=0?r.ribbon=f:delete r.ribbon,this.eyeS=f,r.focus=m.distanceTo(v);let _=nt(1.1,.47,i.canvas.clientWidth/i.canvas.clientHeight);return r.fov=55+18*_+5.5*nt(2,8,f)+5*h,n.y=x,n.walking=!0,n.snap=!1,n.vel.set(0,0,0),n.record(),r}runoffAt(t){for(let[e,i]of this.runoff.entries()){let n=.529+e*.114,r=C1(nt(0,2.23,n)),o=t-n;r.x=(e%2?-1:1)*(.044+.01*(e%4)),r.z-=o*.175,r.y-=.079+3.8*o*o;let a=o>=0&&o<.51&&r.y>ze&&r.z>-5.062;i.visible&&!a&&o>0&&o<.6&&r.z>-5.055&&this.a.water.strike(r,this.a.clock,.218),i.visible=a,a&&i.position.copy(r)}}move(t,e,i){let n=this.a;if(this.age+=e,this.elapsed+=e,this.phase==="ready"||this.phase==="perched")return;if(this.phase==="returning"){let p=nt(0,5.34,this.age),x=this.submerged.clone().lerp(ea,p);if(x.y=_t(this.submerged.y,-.272,nt(0,.13,p))+.06*G(J*p),t.v.copy(x).sub(t.p).divideScalar(e),t.p.copy(x),t.q.premultiply(ut(Tt,-e*1.708*G(J*p))),this.age>this.nextWake&&p<.95&&(this.a.water.strike(t.p,i,.34),this.nextWake=this.age+.693),p===1){let m=this.nextRoll;this.age=0,this.s=zn,this.speed=0,this.spun=0,this.drained=0,this.a.memory.ribbon?.clear(),this.a.memory.spray?.clear(),this.written=zn,this.exited=!1,this.phase="ready",this.step=0,t.v.set(0,0,0),t.p.copy(ea),this.follow&&this.host.position("trail"),this.action(m)}return}if(this.phase==="lifting"){this.setFork(nt(0,2.23,this.age));let p=this.fork.position;t.v.copy(p).sub(t.p).divideScalar(e),t.p.y<ze&&p.y>=ze&&this.splash(p,1.29,.497),t.p.copy(p),t.wet=p.y<ze,this.runoffAt(this.age),this.age>=2.23&&(t.v.set(0,0,0),t.wet=!1,this.phase="perched",this.age=0,this.mechanical(Kr,.228,1.107),this.nextRoll&&this.roll());return}if(this.phase!=="running")return;this.age<3.91&&this.setFork(1-nt(1.162,3.88,this.age));let r=this.s,o=Vs(r),a=1.535-.19*nt(.78,1.85,r)+.381*nt(4,5.72,r)-.378*nt(8.38,10.48,r)+.489*nt(14.9,17.34,r)+.184*nt(19.12,20.92,r),l=5/7*(a-.111-this.speed*(.521+.635*this.speed));this.speed=Math.max(.149,this.speed+e*l);let c=this.s=Math.min($i,r+this.speed*e/o.scale),h=Vs(c),u=h.p.clone().addScaledVector(h.normal,Qe);if(r<0&&c>=0){let p=this.g.out.point(u);if(!this.g.hit(t.p,p,.01)){this.s=r,this.speed=0;return}t.p=this.g.point(t.p),t.v=this.g.direction(t.v),t.q=this.g.orientation(t.q),t.sheet^=this.g.flip,t.room=this.g.out.room.id,n.ball.crossings.push(this.g.id),this.exited=!0}let f=u.clone().sub(t.p),d=w().crossVectors(h.normal,f);if(d.lengthSq()>1e-14){let p=d.length()/Qe;t.q.premultiply(ut(d.normalize(),p)).normalize(),this.spun+=p}for(t.v.copy(f).divideScalar(e),t.p.copy(u),t.damp=_t(.994,.263,nt(zn,$i,c));this.written<=c;)n.memory.line(this.written,.853+.147*this.copy()),this.written+=.051;c>=xr.start+.33*this.step&&this.step<9&&(this.step++,n.audio.fx("strike","C",t.p,.046+.031*this.copy(),{rate:.854+.47*this.copy()})),c>=$i&&(this.phase="falling",this.age=0,this.nextWake=.48,t.journey=null,t.contact=!1,t.v.copy(h.tangent).multiplyScalar(this.speed),t.freeSpin=w().crossVectors(h.normal,t.v).divideScalar(Qe),this.mechanical(t.p,.226,.632))}tick(t){!this.on||this.hold||(this.phase==="falling"||this.phase==="home")&&(this.drained+=t,this.phase==="falling"&&this.body.wet&&(this.phase="home",this.landing=this.body.p.clone(),this.body.damp=1,this.body.freeSpin=null),this.follow&&this.drained>3.3&&(this.follow=!1,this.a.ui.wake(),this.a.ui.field?.expand(!0)))}get state(){return{phase:this.phase,paused:this.hold,following:this.follow,s:this.s,finish:$i,eye:this.a.pose.ribbon,spin:this.spun,speed:this.speed,wet:this.body?.damp,marks:this.a.memory.ribbon?.mesh.count??0,prints:this.a.memory.count,landing:this.phase==="home"?this.landing?.toArray():null}}};var Tl=class{constructor(t,e,i,n){this.r=t,this.p=w(...dr[e].p),this.p.y=n,this.axis=i;let r=t.scene.getObjectByName(dr[e].name),o=r.geometry;this.source=r;let[a,l]=r.userData.drive,c=(u,f)=>{let d=new qe;for(let[x,m]of Object.entries(o.attributes))d.setAttribute(x,m);d.setIndex(f);let p=new pe(d,r.material);return p.name=u,p.visible=!1,p.userData={cast:!0,stonework:!0},t.scene.add(p),p},h=Array.from(o.index.array);this.rotor=qr(c("Rotor "+e,h.splice(a,l-a))),this.frame=c("Stator "+e,h),t.shell=null}set(t,e){if(this.frame.visible=this.rotor.visible=t,this.source.visible=!t,t){let i=this.p;Ne(this.rotor,Ke(i.x,i.y,i.z).multiply(new gt().makeRotationAxis(this.axis,e)).multiply(Ke(-i.x,-i.y,-i.z)))}}},cb=zh.replace("p.y+=delta+.0027","p.y-=delta+.0027"),hb=il.slice(0,il.indexOf(" // Refract through")).replace("vec3(g.x,1.,g.y)","vec3(g.x,-1.,g.y)").replace("g+=rim*.21;","g+=rim*.21; g+=.19*ripples(p);")+`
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
}`,ub=el+`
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
}`.replace("FLOAT","M.g"),fb="varying vec3 point;void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}";function R1(s){let t=new ae({vertexShader:fb,fragmentShader:ub,uniforms:s.u,side:Ee,transparent:!0,depthWrite:!1,forceSinglePass:!0}),e=new cs(6.76,1,10.18),i=e.index.array;e.setIndex([...i.slice(0,12),...i.slice(24)]),e.clearGroups();let n=new pe(e,t);return n.name="Hanging water · edge",s.scene.add(n),n.userData.cast=!1,n}var wl=s=>Math.abs(s.x)<3.352&&Math.abs(s.z)<5.04,P0=class{constructor(t){this.host=t,this.train=new bn,this.pawl=new gs;let e=this.r=t.app.rooms.C,i={...e.u,uHasMirror:{value:0},uMirror:{value:e.u.uMirror.value},uMirrorVP:{value:new gt},uMirrorUV:{value:new ce(1,1,0,0)},uMirrorFill:{value:new ie(1,1)}},n=new ae({uniforms:i,vertexShader:cb,fragmentShader:hb,side:Ee}),r=e.upper=new pe(e.lake.geometry,n);e.scene.add(r),r.userData.cast=!1,r.name="Back of the sea",this.line1=R1(e),this.line2=R1(e),this.drive=new Tl(e,1,Tt,1.438);let o=this.host.app.water;o.counter=new zo(e,15),o.counter.group.scale.y=-1,this.power(!1)}power(t){this.on=t,this.h=this.want=0,this.shaft=this.side=0,this.lost=0,this.train.reset(),this.pawl.reset(),this.r.movingFloor=t?e=>wl(e)?this.r.flat:void 0:null,this.paint()}set(t){Math.abs(this.want-t)>.009&&this.host.app.clock-(this.tock??-10)>.528&&(this.tock=this.host.app.clock,this.host.fx("pivot",w(3.99,1.438,4.34),.184,{rate:.744},"C")),this.want=j(t)}paint(){let t=this.r,e=this.h;t.lake.position.y=t.flat=ze+.646*e;let i=Math.abs(this.shaft-e)<.014?this.shaft:e;this.drive.set(this.on,-i*Pt*2.73+this.pawl.x),t.upper.position.y=_t(14.495,3.092,nt(0,1,e)),t.upper.visible=t.inverted=e>.001,this.line2.visible=t.inverted,this.line2.position.y=t.upper.position.y+.217,this.line2.scale.y=.434,this.line1.visible=t.flat>.001,this.line1.position.y=t.flat*.5,this.line1.scale.y=Math.max(.001,t.flat),t.inverted||(this.host.app.water.counter.group.visible=!1)}tick(t){let e=this.host.app,i=e.walk;if(!this.on)return;let n=e.pose.p,r=e.pose.room==="C"&&wl(n),o=.0064,a=Math.sign(this.want-this.h)||this.side,l=this.want+a*o;if(this.h!==this.want||Math.abs(l-this.shaft)>1e-7||this.pawl.x!==0||this.pawl.v!==0){let c=this.r.flat,h=this.h;this.side&&a!==this.side&&(this.lost++,this.pawl.v+=a*.887,this.host.fx("strike",w(4.143,1.421,4.341),.092,{rate:1.395},"C")),this.side=a,this.shaft=j(this.train.advance(this.shaft,l,.359,t,7.2,.27),-o,1+o),this.h=j(j(this.h,this.shaft-o,this.shaft+o)),this.shaft===l&&(this.h=this.want),this.h===this.want&&h!==this.h&&(this.pawl.v+=a*.897,this.host.fx("pivot",w(4.15,1.42,4.34),.152,{rate:.887},"C")),this.pawl.sample(t,0,26,.271),this.paint(),r&&i?.walking&&(n.y+=this.r.flat-c)}r&&this.r.inverted&&(n.y=j(n.y,this.r.flat+.054,this.r.upper.position.y-.056))}strike(t,e=!1){let i=this.r,n=this.host.app,r=w(j(t.x,-3.246,3.246),e&&i.inverted?i.upper.position.y:i.flat,j(t.z,-4.966,4.966));if(n.water.strike(r,n.clock,2.764),this.host.fx("water",r,.676,{rate:e?.847:1.032,aloft:e},"C"),i.inverted){let o=r.clone();o.y=e?i.flat:i.upper.position.y,this.host.fx("water",o,.419,{rate:e?1.168:.714,aloft:!e},"C")}n.lastRipple=n.clock}pick(t){let e=this.r;if(!this.on||!t.direction.y)return;let i=t.direction.y>0;if(i&&!e.inverted)return;let n=((i?e.upper.position.y:e.flat)-t.origin.y)/t.direction.y;if(n<=0||n>32)return;let r=t.at(n,w());if(wl(r))return{d:n,action:()=>this.strike(r,i)}}};var Ui=w(-3.52,1.31,1.36),Mr=.166,Vf=.217,I1=.327,L1=.009,db=5*Mr,ia=1.02,zf=.383;function Gf(s,t,e){let i=Math.abs(nn(s/Mr-e*t/Pt+.5,1)-.5);i=j((.397-i)/.279);let n=.093,r=1/(1-n);return i=i<n?r*i*i/(2*n):i>1-n?1-r*(1-i)*(1-i)/(2*n):r*(i-n*.5),_t(Vf,I1,i)}function P1(s,t,e,i){let n=Gf(s,t,e);return i?n+L1+.019*nt(-.023,0,s):_t(.184,n,nt(0,.093,s)*(1-nt(1.008,1.069,s)))}function D1(s,t=!1,e=1){let i=t?-Mr*6:0,n=t?0:1.076,r=t?.61:0,o=Pt-r,a=t?66:88,l=t?186:217,c=t?-1:1,h=(d,p,x=P1(d,p,e,t))=>[G(p)*x,d,st(p)*x],u=(d,p)=>P1(d,p,e,t),f=new Int32Array((l+1)*(a+1));for(let d=0;d<=l;d++){let p=_t(i,n,d/l);for(let x=0;x<=a;x++){let m=_t(r,o,x/a),g=u(p,m),v=(u(p,m+.001)-u(p,m-.001))/(.002*g),b=(u(p+18e-5,m)-u(p-18e-5,m))/36e-5,_=w(G(m)-v*st(m),-b,st(m)+v*G(m)).normalize().multiplyScalar(c),M=s.vert(h(p,m,g),_.toArray(),t?B:qt,.7+.3*j((g-Vf)/(I1-Vf))),A=d*(a+1)+x;if(f[A]=M,x&&d){let y=f[A-a-2],S=f[A-a-1],I=f[A-1];t?s.idx.push(y,I,M,M,S,y):s.idx.push(y,S,M,M,I,y)}if(t&&d&&(x===0||x===a)){let y=_t(i,n,(d-1)/l);s.quad(h(y,m),h(p,m),h(p,m,.477),h(y,m,.477),Ii,[x?st(m):-st(m),0,x?-G(m):G(m)])}if(t&&x&&(d===0||d===l)){let y=_t(r,o,(x-1)/a);s.quad(h(p,y),h(p,m),h(p,m,.477),h(p,y,.477),qt,[0,d?1:-1,0])}}}}function pb(s,t){let e=Wr([s,0,0],3.45),i=100,n=0;for(let r=0;r<48;r++){let o=r*Pt/48;for(let a=0;a<14;a++){let l=(2+a/14)*Mr,c=Gf(l,o,1),h=w(G(o)*c,l-.599,st(o)*c).applyMatrix4(e),u=Math.hypot(h.x,h.z),f=Gf(h.y+.599,Math.atan2(h.x,h.z),t)+L1;i=Math.min(i,f-u),n=Math.max(n,Math.abs(c-u))}}return{spare:i,runout:n,fits:i>0&&n<.003&&Math.abs(G(s))<1e-5}}function mb(s){D1(s),s.drum(0,0,0,.185,1.094,D,.019,48),s.lathe(0,1.057,0,[[.17,0],[.243,.031],[.25,.044],[.25,.064],[.39,.064],[.412,.088],[.412,.127],[.406,.129],[.406,.147],[.412,.15],[.412,.188],[.391,.207],[.327,.207],[.321,.214],[.314,.217],[.302,.217],[.293,.213],[.276,.213],[.259,.222],[.001,.222]],qt,96);for(let t=0;t<96;t++)s.local(0,1.196,0,t*Pt/96,()=>{s.box(0,0,.411,.009,.083,.009,t%12?D:ft,.001)});for(let t=0;t<8;t++)s.local(0,1.195,0,t*Pt/8,()=>{s.box(0,0,.417,.064,.078,.016,B,.005),s.ball(0,0,.429,.022,.022,.012,t?tl:ts,12,7)});s.ring(0,1.281,0,.221,.004,ft),s.ring(0,1.282,0,.113,.008,B),s.drum(0,1.271,0,.107,.015,Ze,.003,48),s.box(-.039,1.287,0,.015,.008,.114,ft,.002),s.box(-.007,1.287,-.05,.061,.008,.014,ft,.002),s.ball(.049,1.286,.04,.019,.009,.019,ts,16,8)}function gb(s,t){D1(s,!0,t);let e=.61;s.lathe(0,0,0,[[.477,-.996],[.477,-.882],[.444,-.85],[.444,-.255],[.478,-.206],[.478,-.196],[.47,-.192],[.47,-.184],[.478,-.181],[.478,-.024],[.47,0]],D,80,e,Pt-e);for(let i of[-.978,-.966,-.842,-.271,-.146,-.064,-.012])s.ring(0,i,0,i>-.24||i<-.86?.476:.444,.005,ft,60,6,e,Pt-e);for(let i=0;i<3;i++){let n=[];for(let r=0;r<=80;r++){let o=_t(e,Pt-e,r/80);n.push([G(o)*.444,-.719+i*Mr+t*(o-J)*Mr/Pt,st(o)*.444])}s.line(n,.006,ft,5)}for(let i of[-1,1])s.box(.503*i,-.636,0,.14,.744,.262,mt,.018),s.drum(.51*i,-.297,0,.065,.068,qt,.01,24);s.drum(0,-1.185,0,.659,.187,mt,.024,64),s.ring(0,-1.038,0,.661,.009,ft),s.drum(0,-1.29,0,.711,.113,B,.017,48),s.drum(0,-1.312,0,.754,.055,dt,.008,48),s.orient([0,-1.101,.661],ut(Tt,-.24),()=>{s.box(0,0,0,.352,.176,.042,D,.01),s.box(0,0,.022,.334,.154,.014,Ze,.006);for(let n of[-1,1])s.ball(n*.139,0,.033,.009,.009,.006,tl,9,5);let i=t<0?[[[-.038,.052],[-.038,-.052],[.043,-.052]]]:[[[-.036,-.052],[-.036,.052],[.021,.052],[.04,.036],[.04,.017],[.02,.002],[-.036,.002]],[[.006,.002],[.045,-.052]]];for(let n of i)s.line(n.map(([r,o])=>[r,o,.031]),.008,ft,6)})}function xb(s){for(let t of[-1,1]){s.local(t*ia,0,0,0,()=>gb(s,t)),s.drum(t*1.87,-1.31,-.49,.213,3.61,mt,.02);for(let e of[-1.25,-1.08,-.05,1.94,2.18])s.drum(t*1.87,e,-.49,.23,.065,D,.009);s.box(t*1.87,1.038,-.269,.043,1.763,.021,qt,.003);for(let e=0;e<49;e++)s.box(t*1.87,.179+e*.034,-.255,e%6?.026:.041,.003,.005,Ve)}s.box(0,2.364,-.492,4.26,.214,.358,mt,.028);for(let t of[-.379,-.61])s.rod([-2.07,2.182,t],[2.07,2.182,t],.078,qt,24);s.orient([0,1.152,-.933],ut(Tt,ot),()=>{s.drum(0,-.026,0,.877,.039,Ze,.009,96);for(let t of[.625,.743,.786])s.ring(0,.014,0,t,.0027,B,80,5)}),s.orient([0,1.152,-.898],ut(Tt,ot),()=>{for(let t of[.878,1.052])s.ring(0,0,0,t,.018,qt,120,8);ni(s,0,0,0,1.023,96,.106,D);for(let t=0;t<8;t++)s.local(0,0,0,t*Pt/8,()=>s.box(0,0,.962,.041,.024,.186,ft,.006));s.ring(0,0,0,.32,.017,B);for(let t=0;t<4;t++)s.local(0,0,0,J/4+t*ot,()=>s.box(0,0,.602,.025,.026,.55,D,.006))})}var I0=class{constructor(t,e){this.host=t,this.feed=new bn,this.travel=new bn,this.rotor=new bn,this.torsion=new gs,this.c=e,e.make("Sine bar · matched taps",i=>i.local(...Ui.toArray(),0,()=>xb(i))),this.male=e.make("One turned screw",mb,{motion:!0}),this.shaft=e.make("Telescopic drive",i=>i.drum(0,0,0,.053,1,qt,.006,32),{motion:!0}),this.collet=e.make("Three-jaw collet",i=>{i.drum(0,0,0,.079,.066,B,.009,32),i.ring(0,.017,0,.079,.006,ft,36);for(let n=0;n<3;n++)i.local(0,0,0,n*Pt/3,()=>i.box(0,.012,.073,.039,.066,.028,qt,.007))},{motion:!0}),this.rail=e.make("Travelling saddle",i=>{i.box(0,2.173,-.414,.456,.27,.616,D,.044),i.box(0,2.173,-.032,.264,.188,.304,mt,.023),i.drum(0,1.81,0,.069,.285,qt,.01),i.drum(0,1.899,0,.146,.14,B,.022);for(let n=0;n<5;n++)i.ring(0,1.93+n*.018,0,.149,.003,ft);i.drum(0,1.762,0,.1,.059,qt,.007)},{motion:!0}),this.reset()}reset(){this.x=0,this.drag=0,this.feed.reset(),this.travel.reset(),this.rotor.reset(),this.torsion.reset(),this.angle=this.want=0,this.sink=-zf,this.job=0,this.won=0,this.phase="ready",this.notify(),this.paint()}notify(){this.last=""}angleTo(t){this.want=j(t,0,J),this.job=0,this.phase="return",this.last=""}try(t){if(!this.c.contains(Ui.x+t*ia,.48))return this.host.say("Turn the lift further towards the machine room.");this.job=t,this.last="",this.phase="return",this.host.fx("pivot",Ui,.099)}flip(){this.angleTo(this.want>ot?0:J),this.host.fx("pivot",Ui,.12)}tick(t){if(this.phase==="ready"||this.phase==="seated"){(this.torsion.x!==0||this.torsion.v!==0)&&(this.torsion.sample(t,0,26,.384),this.paint());return}let e=this.sink;if(this.phase==="return")this.sink=this.feed.advance(e,-zf,e>0?.719:1.31,t,8.4,.164),this.sink===-zf&&(this.phase="align");else if(this.phase==="align"){if(this.angle=j(this.rotor.advance(this.angle,this.want,2.59,t,7.34),0,J),this.x=j(this.travel.advance(this.x,this.job*ia,1.986,t,8.64),-ia,ia),this.angle===this.want&&this.x===this.job*ia)if(this.job){let i=pb(this.angle,this.job);this.clearance=i.spare,this.phase=i.fits?"turn":"jam"}else this.phase="ready"}else if(this.phase==="turn"||this.phase==="jam"){let i=this.phase==="turn"?db:Math.abs(G(this.angle))>1e-5?-.057:.041,n=Pt*e/Mr;this.drag=nt(-.04,.066,e)*(.211+.31*nt(.471,.836,e)+.064*st(3*n)+.046*G(n));let r=e<-.071?1.061:.639/(1+this.drag*1.301);this.sink=this.feed.advance(e,i,r,t,10.18,.159),this.sink>0&&this.torsion.sample(t,-this.job*this.drag*.144,19,.572),e<=0&&this.sink>0&&this.host.fx("roll",Ui,.073,{rate:1.23,duration:1.74}),this.sink===i&&(this.host.fx("strike",Ui,.139,{rate:this.phase==="jam"?.71:1.18}),this.phase==="jam"?(this.last=i<0?"The axis is still oblique. Try 0° or 180°.":"The crests collide. Try the other socket.",this.phase="bounce",this.torsion.v+=this.job*2.103,this.delay=.33):(this.won|=this.job>0?1:2,this.last=this.won===3?"Both sockets. One screw.":(this.job>0?"Right":"Left")+" thread seated · five full turns",this.phase="seated"))}else this.phase==="bounce"&&(this.delay-=t,this.torsion.sample(t,0,24,.312),this.delay<=0&&(this.job=0,this.phase="return"));(this.phase==="return"||this.phase==="align")&&(this.torsion.sample(t,0,24,.361),this.drag*=Math.exp(-t*11)),this.paint()}paint(){let t=Ke(Ui.x+this.x,Ui.y,Ui.z);Ne(this.rail,t);let e=1.304-this.sink,i=-(st(this.angle)<0?-1:1)*Pt*Math.max(0,this.sink)/Mr;Ne(this.collet,t.clone().multiply(Nn(0,e,0,i+this.torsion.x))),Ne(this.shaft,t.clone().multiply(Ke(0,e,0)).multiply(new gt().makeScale(1,1.849-e,1))),this.male.userData.part=Math.abs(st(this.angle))>1e-6;let n=i;Ne(this.male,t.multiply(Nn(0,.599-this.sink,0,n)).multiply(Wr([this.angle,0,0],3.45)).multiply(Ke(0,-.599,0))),this.host.dirty()}get state(){return{angle:this.angle,want:this.want,sink:this.sink,x:this.x,phase:this.phase,won:this.won,clearance:this.clearance,load:this.drag,feed:this.feed.v,twist:this.torsion.x,last:this.last}}};var Gs=31,na=19,Hf=4,L0=class{constructor(t,e){this.axis=e,this.air=new gs,this.phase=0,this.lastPower=0,this.lastOpen=0,this.lastWidth=0,this.offsets=[],this.random=ye(77);let i=this.g=new qe,n=[],r=[],o=[];for(let a=0;a<Hf;a++){let l=n.length/3;for(let c=0;c<=na;c++){let h=c/na,u=.0019*(this.random()-.5);for(let f=0;f<=Gs;f++){let d=f/Gs,p=c===0||c===na,x=n.length/3;n.push(-e+.172+2.415*d,.071+h*3.197,.037);let m=a===Hf-1&&(f===Gs||p)&&(f+c)%7===1;if(r.push(m?Ii:hr,.301+a*.11,.76+.204*d,p?.934:.762),this.offsets.push([u+this.random()*.0012,p?(this.random()-.5)*.0068:0]),!f||!c||f>2&&f<Gs-1&&c>1&&c<na)continue;let g=x-Gs-2,v=g+1,b=x-1;o.push(g,v,x,g,x,b)}}}i.setIndex(o),i.setAttribute("position",new Be(n,3).setUsage(Gi)),i.setAttribute("normal",new ri(new Float32Array(n.length),3).setUsage(Gi)),i.setAttribute("aStyle",new Be(r,4)),this.meshes=["Cords of the gathering","Cords • triple folio"].map(a=>{let l=new pe(i,t.mat);return l.name=a,l.matrixAutoUpdate=!1,l.frustumCulled=!1,l.userData.cast=!1,t.r.scene.add(l),t.add(l),l})}reset(){this.air.reset(),this.phase=0,this.lastPower=0,this.lastOpen=0,this.lastWidth=0,this.seen=null,this.peak=0}impulse(t){this.air.v=j(this.air.v+t,-3.6,3.6)}step(t,e){let i=t.host.app,n=i.pose,r=e>0?(t.open-this.lastOpen+.584*(t.width-this.lastWidth))/e:0;this.lastOpen=t.open,this.lastWidth=t.width;let o=0;if(n.room==="E"&&t.open>.988&&i.walk)for(let h of[t.p.folio,t.p.frontispiece]){let u=h.center.distanceTo(n.p),f=h.width*1.193;if(u>f)continue;let d=i.walk.vel.dot(h.n);o+=j(d,-2,2)*(1-nt(.18,f,u))*.026}let a=j(r-this.lastPower,-2.4,2.4);if(Math.abs(a)>.021&&this.impulse(a*.443),this.lastPower=r,!(Math.abs(o)>2e-5||Math.abs(this.air.v)>2e-5||Math.abs(this.air.x)>1e-6||r!==0)&&this.seen===t.open)return;this.phase+=e;let c=this.air.sample(e,o+.027*r,17.7,.201);this.peak=Math.max(this.peak,Math.abs(c)),this.deform(t.open,c)}deform(t,e=this.air.x){let i=nt(0,1,t),n=4*i*(1-i),r=this.g.attributes.position,o=0;for(let a=0;a<Hf;a++){let l=J*i-(.117+.165*a)*n;for(let c=0;c<=na;c++){let h=c/na,u=-this.axis+.163*st(l),f=.034+.0037*a+.104*i+.163*G(l);for(let d=0;d<=Gs;d++,o++){let p=d/Gs;if(d){let m=n*((.367-.039*a)*st(p*J*.861)+.04*G(2.4*h+1.4*a)),g=e*(.381+p*p)*G(5.05*p+2.474*h+2.81*a+this.phase*13.17),v=.027*i*G(4.1*p+.66*a)*G(J*h),b=l+m+g+v,_=2.412/Gs+(d===Gs?this.offsets[o][0]:0);u+=st(b)*_,f+=G(b)*_}let x=h*3.197+.072+.0034*a+this.offsets[o][1]+.027*n*p*G(3.471*h+1.38*a);r.setXYZ(o,u,x,f)}}}r.needsUpdate=!0,this.g.computeVertexNormals(),this.seen=t}place(t,e,i){i!==this.seen&&this.deform(i),Ne(this.meshes[0],t),Ne(this.meshes[1],e)}};var vb=[[[.31,0],[.12,.06],[.02,.24],[.02,.76],[.12,.94],[.31,1],[.5,.94],[.6,.76],[.6,.24],[.5,.06],[.31,0]],[[.106,.75],[.36,1],[.36,0],null,[.12,0],[.59,0]],[[.022,.797],[.119,.946],[.34,1],[.518,.935],[.596,.782],[.567,.63],[.02,.019],[.603,.019],[.603,.15]],[[.02,.842],[.132,.973],[.383,1],[.574,.914],[.598,.765],[.481,.577],[.235,.526],[.491,.479],[.609,.296],[.591,.146],[.44,.021],[.166,.018],[.018,.137]],[[.48,0],[.48,1],[.004,.27],[.65,.27]],[[.57,1],[.082,1],[.028,.512],[.158,.582],[.397,.59],[.555,.491],[.61,.302],[.574,.14],[.417,.018],[.164,.006],[.018,.116]],[[.552,.919],[.421,.992],[.206,.966],[.043,.754],[.016,.27],[.088,.089],[.232,.009],[.461,.025],[.6,.196],[.609,.38],[.483,.534],[.272,.562],[.035,.445]],[[.018,.847],[.018,.985],[.599,.985],[.236,.013]],[[.316,.532],[.063,.668],[.024,.845],[.176,.988],[.403,.988],[.592,.868],[.562,.678],[.308,.534],[.055,.373],[.021,.194],[.133,.036],[.365,.009],[.561,.084],[.623,.299],[.476,.433],[.313,.532]],[[.06,.056],[.217,.011],[.417,.039],[.581,.241],[.598,.752],[.523,.924],[.376,.996],[.151,.979],[.018,.837],[.008,.616],[.139,.472],[.347,.444],[.582,.553]]];function N1(s,t,e,i,n,r,o){let a=-1;for(let l of String(t).padStart(4,"0")){a++;let c=e+(a-1.5)*r*.976-r*.308,h;for(let u of vb[+l]){if(!u){h=void 0;continue}let f=[c+u[0]*r,i+u[1]*r,n];h&&s.rod(h,f,r*.029,o,6),h=f}}}function yb(s,t,e,i){let n=4+t%7,r=2+Math.floor(t/97)%4,o=t%109*Pt/109,a=[];for(let l=0;l<=256;l++){let c=l*Pt/256,h=.993+.118*G(c*n+o)+.057*st(c*r+o);a.push([G(c)*h,1.704+st(c)*h,e])}s.line(a,.0064,i,5);for(let l=0;l<n;l++){let c=o+l*Pt/n;s.ball(1.181*G(c),1.704+1.181*st(c),e,.016,.016,.006,i,9,5)}}function U1(s){let t=new on(s);t.local(0,0,0,J,()=>{yb(t,s,.273,ft),N1(t,s,0,.315,.275,.137,ft);for(let i of[-1,1])for(let n of[.17,3.233])t.line([[i*.932,n,.276],[i*1.123,n,.276],[i*1.123,n+(n<1?.213:-.213),.276]],.011,D,6)}),N1(t,s,0,.092,.029,.118,B);let e=ye(s*49+71);for(let i of[-1,1]){for(let n=0;n<13;n++){let r=2.986-n*.037,o=e()>.43?.17:.083;t.box(i*(1.061-o*.5),r,.024,o,.008,.008,B)}for(let n=0;n<3;n++){let r=2.812-n*.072;t.box(i*(.26+.114*e()),r,.028,.303,.014,.013,Ze)}}return t.geometry()}var F1=[ol,cr,Bm,oi],$r=1.376,ss=w(2.72,0,2.18),O1=w(2.72,0,-13.64),_b=new Pn(w(-.489,0,-.57),w(.489,1,.55));function bb(s,t,e,i,n){s.local(t,e,i,n,()=>{s.box(0,1.819,-.298,3.43,3.651,.106,oi),s.box(0,.109,-.02,3.48,.22,.708,oi,.023),s.box(0,.214,.264,3.49,.032,.125,D,.006);for(let r=0;r<9;r++){let o=.264+r*.403;s.box(0,o,-.042,3.46,.042,.587,oi),s.box(0,o+.006,.249,3.46,.028,.036,D)}for(let r of[-1,1])s.box(r*1.704,1.89,0,.115,3.41,.574,oi,.008),s.box(r*1.704,1.89,.292,.041,3.41,.044,D);s.box(0,3.606,-.03,3.51,.18,.766,oi,.018),s.box(0,3.549,.352,3.52,.012,.042,ft),s.box(0,3.623,.352,.57,.102,.035,D,.01);for(let r=-1;r<=1;r++)s.box(r*.097,3.623,.37,.023,.053,.009,Ze)})}function Mb(s,t){let e=new on(s),i=[[-.489,-.57],[-.489,.379],[-.416,.493],[0,.535],[.416,.493],[.489,.379],[.489,-.57]];for(let n=1;n<i.length;n++){let[r,o]=i[n-1],[a,l]=i[n];e.quad([r,0,o],[a,0,l],[a,1,l],[r,1,o],s),e.tri([r,1,o],[a,1,l],[0,1,-.57],hr),e.tri([a,0,l],[r,0,o],[0,0,-.57],s)}for(let n=0;n<2;n++)e.quad([-.48,n,-.569],[.48,n,-.569],[.48,n,-.522],[-.48,n,-.522],s);for(let n of t?[.071,.139,.591,.827,.926]:[.097,.592,.812,.906]){let r=n>.9?.031:.013;e.quad([-.434,n,.543],[.434,n,.543],[.434,n+r,.543],[-.434,n+r,.543],n===.139?B:D)}e.quad([-.376,.621,.543],[.376,.621,.543],[.376,.787,.543],[-.376,.787,.543],t?Ze:oi);for(let n=0;n<3;n++){let r=[.183,.276,.14][n],o=.658+n*.041;e.quad([-r,o,.551],[r,o,.551],[r,o+.012,.551],[-r,o+.012,.551],ft)}return e.quad([-.17,.367,.541],[0,.296,.541],[.17,.367,.541],[0,.438,.541],Ii),e.geometry()}function Sb(s){let t=s.c,e=ye(71709),i=s.volumes=[],n=Array.from({length:8},()=>[]),r=s.stacks=[];t.make("The east and west catalogues",o=>{for(let a of[-1,1]){let l=-a*ot,c=a*9.05;for(let h=0;h<3;h++){let u=h*3.754;for(let f=0;f<7;f++){let d=-10.515+f*3.505;bb(o,c,u,d,l);for(let p=0;p<8;p++){let x=-1.643,m=.236+.079*e(),g=Math.floor(e()*4);for(;x<1.538;){let v=.083+.114*e();if(x+v>1.636)break;let b=e(),_=b<.56?g:Math.floor(e()*4),M=_+(e()<.55?0:4),A=j(m+e()*.073,.191,.351),y=.271+e()*.104,S=w(x+v*.5,.286+.403*p,.017+.052*e()).applyMatrix4(Nn(c,u,d,l)),E={matrix:Nn(...S.toArray(),l+(e()-.5)*.067).scale(w(v,A,y)),center:S,side:a,a:l,id:i.length+1,dye:F1[_],j:n[M].length,bay:f,tier:h,row:p};n[M].push(E),i.push(E),x+=v+.004+e()*.014}}if(h){o.box(a*8.21,u-.079,d,1.977,.17,3.51,oi,.009),o.rod([a*7.32,u+.907,d-1.76],[a*7.32,u+.907,d+1.76],.039,D,10),o.box(a*7.324,u+.238,d,.044,.067,3.52,oi);for(let p=0;p<8;p++){let x=d-1.75+p*.438;o.box(a*7.32,u+.45,x,.036,.923,.036,D),o.box(a*7.32,u+.581,x,.072,.127,.072,oi)}}}o.box(a*9.05,u+3.713,0,1.214,.116,24.786,B,.018)}for(let h=0;h<2;h++){let u=(h?-6.3:6.3)+a*1.71;for(let f=0;f<2;f++)o.rod([a*7.077,.01,u+f*.678],[a*8.584,3.82,u+f*.678],.051,oi);for(let f=0;f<11;f++){let d=.181+f*.327,p=a*(7.077+.395*d);o.rod([p,d,u],[p,d,u+.678],.022,D,8)}}}}),n.forEach((o,a)=>{let l=new Zn(Mb(F1[a%4],a>=4),t.mat,o.length);l.name="The catalogue · case "+(a+1),l.userData.cast=!0,l.userData.volumes=o,o.forEach((c,h)=>{c.stack=l,l.setMatrixAt(h,c.matrix)}),l.computeBoundingSphere(),r.push(l),t.r.scene.add(l),t.add(l,[-9.6,9.6])})}function B1(s,t,e=!1){let i=t;s.box(0,1.706,-.193,2.733,3.47,.146,i,.049);for(let n of[-1,1]){s.box(n*1.318,1.703,-.145,.079,3.396,.116,i,.015);for(let r of[.074,3.314])s.box(n*1.269,r,-.136,.17,.153,.086,D,.019)}for(let n of[-1,1]){s.box(n*1.175,1.655,-.062,.213,3.317,.136,hr,.016),s.box(n*1.084,1.646,.012,.036,3.258,.029,ft,.007),s.box(n*1.122,1.653,.004,.013,3.201,.011,i);for(let r=0;r<17;r++)s.box(n*1.206,.18+r*.181,.008,r%4?.053:.115,.007,.009,D)}if(s.box(0,3.254,-.061,2.411,.174,.136,hr,.012),s.box(0,3.183,.012,2.204,.041,.035,D,.006),s.box(0,0,-.021,2.704,.018,.122,ft,.006),!e){s.box(0,1.655,-.046,2.399,3.258,.126,hr,.023),s.orient([0,1.724,.042],ut(Tt,ot),()=>{for(let n of[.361,.446,.764,.801,.996])s.ring(0,0,0,n,.009,n<.5?B:D,72,5);ni(s,0,0,0,.93,72,.078,B);for(let n=0;n<8;n++)s.local(0,0,0,n*Pt/8,()=>{s.line([[0,0,.297],[.111,0,.443],[0,0,.792],[-.111,0,.443],[0,0,.297]],.009,ft,5),s.box(0,0,.825,.066,.026,.066,i,.009)});s.drum(0,-.008,0,.275,.039,i,.009),s.drum(0,.017,0,.171,.021,D,.005),s.ball(0,.04,0,.113,.045,.113,ts,24,10)});for(let n=0;n<3;n++)s.box(0,.528-.083*n,.027,[.956,1.312,.624][n],.017,.013,B,.002)}s.orient([0,1.707,-.269],ut(Tt,-ot),()=>{for(let n=0;n<3;n++){let r=1.204-.035*n,o=1.577-.035*n;s.line([[-r,0,-o],[r,0,-o],[r,0,o],[-r,0,o],[-r,0,-o]],.006,ft,4)}Li(s,0,0,0,.881,Ii),s.ring(0,0,0,.693,.006,ft,64);for(let n=0;n<4;n++)s.local(0,0,0,n*ot,()=>{s.line([[0,0,.31],[.204,0,.578],[0,0,.966],[-.204,0,.578],[0,0,.31]],.021,ft,6)})})}function wb(s){s.drum(-$r,-.02,0,.137,3.444,B,.044,32);for(let t=0;t<10;t++){let e=.103+t*.352;s.drum(-$r,e,0,.152,.104,qt,.02,24),s.ring(-$r,e+.051,0,.152,.006,ft,26,5)}s.drum(-$r,3.397,0,.106,.038,D)}function Tb(s){s.drum(0,.005,0,.623,.113,dt,.016),s.drum(0,.097,0,.546,.067,D,.009),s.drum(0,.142,0,.31,.717,mt,.029);for(let t=0;t<16;t++)s.local(0,0,0,t*Pt/16,()=>s.rod([0,.161,.313],[0,.861,.313],.008,D,6));s.lathe(0,0,0,[[.298,.763],[.336,.81],[.341,.826],[.427,.854],[.486,.918],[.487,.948]],D,40),s.box(0,.97,0,2.151,.102,.71,oi,.022),s.box(0,.974,0,2.16,.016,.716,ft,.004)}function Ab(s){for(let t=0;t<14;t++)s.box((t-6.5)*.096,3.261,.016,.041,.067,.016,hr)}function Eb(s,t){let e=s.geometry.getAttribute("aStyle"),i=s.userData.hue||ol;for(let n=0;n<e.count;n++)e.getX(n)===i&&e.setX(n,t.dye);e.needsUpdate=!0,s.userData.hue=t.dye}function Cb(s,t){let e=s.geometry,i=e.getAttribute("aStyle"),n=e.getAttribute("position");for(let r=0;r<i.count;r++){let o=Math.round(6.5+n.getX(r)/.096);i.setX(r,t>>o&1?Ze:D)}i.needsUpdate=!0}var Rb=Ke(0,-3e3,0);function k1(s,t){s.stack.setMatrixAt(s.j,t?Rb:s.matrix),s.stack.instanceMatrix.needsUpdate=!0}var D0=class{constructor(t,e){this.host=t,this.c=e,Sb(this),this.desk=e.make("A retracting desk",Tb,{motion:!0}),this.page=e.make("Recto",i=>{B1(i,ol,!0),wb(i)},{motion:!0}),this.flap=e.make("Verso",i=>B1(i,ol),{motion:!0}),this.glyphs=e.make("The register",Ab,{motion:!0,contact:!1}),this.great=[this.page,this.flap,this.glyphs].map(i=>{let n=new pe(i.geometry,i.material);return n.matrixAutoUpdate=!1,n.frustumCulled=!1,n.name=i.name+" · triple folio",n.userData={...i.userData},e.r.scene.add(n),e.add(n),n}),this.marks=[];for(let i=0;i<2;i++){let n=new pe(new qe,e.mat);n.name="Ex libris "+i,n.userData.cast=!1,n.frustumCulled=!1,n.matrixAutoUpdate=!1,this.marks.push(n),e.add(n),e.r.scene.add(n)}this.paper=new L0(e,$r),this.spine=new bn,this.reach=new bn,this.p=t.ports,this.reset()}reset(){this.spine.reset(),this.reach.reset(),this.paper.reset(),this.fly=1,this.width=this.wantWidth=0,this.open=this.wantOpen=0,this.depth=0,this.choose(this.volumes.find(t=>t.side===1&&t.bay===4&&t.tier===0&&t.row===3),!0)}pick(t){let e=1/0,i=null,n=new gt,r=new In,o=w();for(let h of[-1,1]){let u=t.direction.x*h;if(u<=.006)continue;let f=(8.85*h-t.origin.x)/t.direction.x;if(f<-.26||f>43)continue;let d=t.at(f,w()),p=.252/u;for(let x of this.volumes){if(x.side!==h||x===this.book||Math.abs(d.z-x.center.z)>.146+p||Math.abs(d.y-x.center.y)>.382+p||(r.copy(t).applyMatrix4(n.copy(x.matrix).invert()),!r.intersectBox(_b,o))||(o.applyMatrix4(x.matrix),!this.c.contains(o.x)))continue;let m=t.origin.distanceTo(o);m<e&&(i=x,e=m)}}if(!i)return;let a=new Ra(t.origin,t.direction,.008,e-.003),l=this.c.r.scene.children.filter(h=>h.visible&&h.userData.stonework);if(!a.intersectObjects(l,!1).find(({point:h,object:u})=>{let f=u.userData.interval;return!f||h.x>=f.x&&h.x<f.y}))return{d:e,action:()=>{this.choose(i);let h=this.host.app;this.book===i&&!h.gentle&&h.pose.p.distanceTo(ss)>1.78&&this.host.look(ss.clone().add(w(0,1.604,0)))}}}choose(t,e=!1){if(!t||!e&&!this.safe())return;this.book&&k1(this.book,!1),this.book=t,k1(t,!0);for(let n of[this.page,this.flap])Eb(n,t);Cb(this.glyphs,t.id);let i=U1(t.id);for(let n of this.marks)n.geometry!==i&&n.geometry.dispose(),n.geometry=i;e||(this.paper.reset(),this.spine.reset(),this.reach.reset(),this.wantOpen=1,this.open=0,this.fly=0,this.width=this.wantWidth=0,this.host.fx("leaf",t.center,.13,{rate:1.37})),this.paint()}next(){let t=this.volumes.length;for(let e=0;e<t;e++){let i=this.volumes[(this.book.id+761+e)%t];if(this.c.contains(i.center.x)){this.choose(i);break}}}safe(){return this.host.atGate([this.p.folio,this.p.frontispiece],1.16)?(this.host.say("Step clear of the binding first."),!1):this.present()?!0:(this.host.say("Centre the library on the lift dial."),!1)}present(){return this.c.contains(ss.x,1.303)&&this.c.contains(O1.x,3.27)}toggle(){this.safe()&&(this.wantWidth?this.wantWidth=0:this.wantOpen=+!this.wantOpen,this.paper.impulse(this.wantOpen?1.21:-1.18),this.host.fx("leaf",ss,.16))}unfold(){this.safe()&&(this.wantOpen=1,this.wantWidth=1,this.host.fx("masonry",ss,.094,{rate:1.306,duration:1.3}))}tick(t){let e=!0;this.fly<1?this.fly=fr(this.fly,1,.645,t):this.wantWidth<this.width?this.width=j(this.reach.advance(this.width,0,1.131,t,9.1)):this.wantOpen!==this.open?this.open=j(this.spine.advance(this.open,this.wantOpen,1.033,t,7.07)):this.wantWidth>this.width?this.width=j(this.reach.advance(this.width,1,.966,t,8.1)):e=!1,this.paper.step(this,t),e?this.paint():this.apertures()}apertures(){let t=this.present()&&this.open>.019&&this.fly===1,{folio:e,frontispiece:i}=this.p;e.enabled=i.enabled=t,e.passable=i.passable=t&&this.width===1&&this.open===1}paint(){let t=nt(0,1,this.width),e=_t(.328,1,t),i=1.041*(1-t),n=ss.x,r=this.p.folio,o=this.p.frontispiece,a=w(n,i,ss.z),l=nt(0,1,this.fly),c=Ke(n,i,a.z).multiply(al(e));if(l<1){let p=this.book,x=1-l,g=p.center.clone().lerp(a,l);g.y+=G(J*l)*1.84,g.x-=p.side*.55*G(J*Math.sqrt(l)),c=Nn(...g.toArray(),p.a*x-ot*x).multiply(new gt().makeRotationZ(x*.21)).multiply(al(_t(.086,e,l)))}let h=Ke(...O1.toArray()).multiply(al(3)),u=J*(1-nt(0,1,this.open)),f=Ke(-$r,0,.053).multiply(Nn(0,0,0,u)).multiply(Ke(-$r,0,0));this.paper.place(c,h,this.open),Ne(this.page,c),Ne(this.glyphs,c),Ne(this.flap,c.clone().multiply(f)),Ne(this.marks[0],c.clone().multiply(f)),Ne(this.marks[1],h.clone().multiply(f)),Ne(this.great[0],h),Ne(this.great[1],h.clone().multiply(f)),Ne(this.great[2],h);let d=1.072*nt(0,.88,this.width);Ne(this.desk,Ke(n-.376,-d,a.z-.061)),this.desk.userData.part=this.width<.88,ll(r,a.clone().add(w(0,.01*e,0)),2.14*e,3.16*e),lr(r,o),this.apertures(),this.host.dirty()}get state(){return{id:this.book.id,total:this.volumes.length,open:this.open,width:this.width,fly:this.fly,depth:this.depth,ratio:this.p.folio.ratio,passable:this.p.folio.passable,paper:this.paper.air.x,deflection:this.paper.peak}}};var tn=Hh,Qi=Wh;function V1(s){for(let t of[-1,1]){let e=tn*.5+.097;s.box(e*t,Qi*.5,0,.193,Qi,.322,mt,.016),s.box((e-.084)*t,Qi*.5,.002,.022,Qi,.362,D,.005),s.box((e+.058)*t,Qi*.5,.003,.033,Qi-.38,.338,B,.004);for(let i of[.113,Qi-.117])s.box(e*t,i,0,.218,.22,.38,B,.011);for(let i=0;i<41;i++){let n=.285+i*.068;for(let r of[-1,1])s.box(e*t,n,r*.163,i%5?.031:.092,.005,.009,ft)}}s.box(0,Qi+.117,0,tn+.447,.237,.343,mt,.021),s.box(0,Qi+.026,0,tn+.13,.029,.381,ft,.005),s.box(0,Qi+.269,0,tn+.501,.071,.421,B,.007);for(let t of[-1,1])s.orient([0,Qi+.193,.181*t],ut(Tt,t*ot),()=>{s.drum(0,0,0,.217,.042,qt,.006,48),s.drum(0,.039,0,.189,.016,Ze,.006,48);for(let e of[.153,.119,.063])s.ring(0,.058,0,e,.005,ft,36,5);for(let e=0;e<3;e++)s.local(0,.062,0,Pt*e/3,()=>s.ball(0,0,.116,.019,.009,.019,D,12,6))});s.box(0,.005,0,tn+.008,.014,.406,B,.003),s.box(0,.014,.187,tn,.008,.017,ft),s.box(0,.014,-.187,tn,.008,.017,ft)}function z1(s){s.box(0,Qi*.5,0,tn,Qi,.167,ht,.011);for(let t of[-1,1])s.local(0,1.633,0,t<0?J:0,()=>{for(let e of[-.839,-.767,.767,.839])s.box(e,0,.087,.008,3.136,.009,B,.002);for(let e of[-1.487,1.487])s.box(0,e,.087,1.556,.021,.012,D,.002);s.orient([0,0,.094],ut(Tt,ot),()=>{s.drum(0,-.01,0,.582,.033,mt,.006,64),Li(s,0,.031,0,.531,ft);for(let e of[.59,.633,.646])s.ring(0,0,0,e,.004,D,64,5);for(let e of[-1,1])s.box(0,0,e*1.07,.029,.016,.846,ft,.002)})})}function Pb(s){wi(s,-10.706,10.706,-16.064,16.064,0,1.547,1.502,(t,e)=>t===2||t===11||e===1||e===19?mt:ht);for(let t of[-6.01,-5.943,-.112,.112,5.943,6.01])s.box(t,.003,0,.018,.008,31.6,D);for(let t of[-1,1]){for(let e=0;e<9;e++){let i=(e-4)*3.548;s.box(10.809*t,6.382,i,.374,12.754,3.537,ht,.009),s.box(10.494*t,.361,i,.389,.722,3.55,mt,.015),s.box(10.603*t,12.31,i,.743,.434,3.589,pt,.023),s.local(10.616*t,12.512,i,-ot*t,()=>{for(let n of[-1,1])s.box(n*1.674,1.907,0,.202,4.002,.568,ht,.012);Si(s,0,2.221,0,1.465,.261,.197,pt,11),s.box(0,1.87,0,.054,3.766,.082,D),s.box(0,2.211,0,3.091,.054,.082,D)})}for(let e=0;e<5;e++){let i=(e-2)*6.089;Ge(s,6.681*t,0,i,.453,9.561,pt,28,0),e<4&&s.local(6.681*t,9.543,i+3.0445,ot,()=>Si(s,0,0,0,2.68,.726,.436,pt,15))}s.box(t*6.681,12.61,0,1.061,.324,31.908,mt,.022),s.box(t*6.681,12.431,0,1.102,.047,31.943,D,.009),s.box(t*8.912,12.939,0,4.605,.432,32.171,pt,.018);for(let e=0;e<7;e++){let i=(e-3)*4.437;s.box(t*3.069,15.985,i,5.966,.182,.23,B,.019),s.box(t*3.069,16.092,i,5.966,.024,.269,ft,.008)}for(let e=0;e<3;e++)s.box(t*(2.08+1.774*e),16.026,0,.082,.148,32.073,D,.019)}for(let t=0;t<5;t++){let e=(t-2)*6.087;s.arch(0,9.529,e,6.071,6.656,.742,0,J,ht,48);for(let i of[-1,1])s.arch(0,9.529,e+i*.395,6.151,6.233,.073,0,J,D,48);s.box(0,15.774,e,1.134,.715,.952,pt,.023)}for(let t of[-1,1])s.local(0,0,t*16.163,t===1?J:0,()=>{if(t<0)s.box(0,4.923,0,21.822,9.849,.533,ht);else{for(let e of[-1,1])s.box(6.023*e,4.956,0,9.841,9.91,.536,ht);s.box(0,6.647,0,2.347,6.363,.54,pt)}for(let e of[-9,-6,-3,3,6,9])s.box(e,4.948,.316,.314,9.93,.311,pt,.015),s.box(e,4.948,.479,.049,9.931,.024,D,.006);s.box(0,9.856,.23,21.588,.263,1.013,mt,.021),s.box(0,9.713,.573,21.588,.049,.365,ft,.013),s.orient([0,12.546,0],ut(Tt,ot),()=>{for(let e of[1.272,1.426,2.253,2.564])s.ring(0,0,0,e,.052,qt,96,8);for(let e=0;e<24;e++)s.local(0,0,0,e*Pt/24,()=>s.box(0,0,1.329,.037,.107,2.672,B,.007));s.ring(0,.012,0,.499,.067,mt,56,8)});for(let e=0;e<8;e++)s.box((e-3.5)*2.712,13.115,0,.218,6.391,.428,ht,.024)});s.local(...Fo.toArray(),J,()=>V1(s))}function Ib(s){for(let t of[-1,1])for(let e=0;e<3;e++){let i=t*8.708,n=(e-1)*7.643;s.drum(i,0,n,1.305,.431,mt,.053,32),s.drum(i,.384,n,1.026,.19,qt,.022),s.drum(i,.513,n,.676,9.422,dt,.02,32);for(let r=0;r<2;r++){let o=[];for(let a=0;a<=192;a++){let l=t*Pt*a/24+r*J;o.push([i+.858*G(l),.776+a*.043,n+.858*st(l)])}s.line(o,.173,r?B:D,8)}s.drum(i,9.219,n,1.113,.576,B,.039,36);for(let r=0;r<=4;r++)s.ring(i,9.301+r*.096,n,1.12,.019,ft,32)}for(let t=0;t<3;t++){let e=(t-1)*5.77,i=t===1?5.461:3.622,n=-11.743,r=t===1?3.82:2.27;s.orient([e,i,n],ut(Tt,ot),()=>{s.ring(0,0,0,r,.163,B,96,8),s.ring(0,.012,0,r-.236,.048,ft,96,8),s.ring(0,0,0,r*.46,.094,D,64,8);for(let o=0;o<48;o++)s.local(0,0,0,o*Pt/48,()=>{s.box(0,0,r+.205,.128,.349,.216,qt,.009),o%6===0&&s.box(0,0,r*.475,.181,.228,r*.935,mt,.017)});s.drum(0,-3.94,0,.496,4.431,B,.053,44),s.drum(0,.183,0,.682,.178,D,.019)})}s.local(Ui.x,.014,Ui.z,0,()=>{for(let t of[2.276,2.349,2.531])s.ring(0,0,0,t,.012,B,112,5);ni(s,0,0,0,2.53,96,.052,ft)})}var Al=class{constructor(t){this.host=t,this.g=t.ports;let{C:e,E:i}=t.app.rooms;this.r=i,this.parts=[new Bs(i,0),new Bs(i,1),new Bs(i,2),new Bs(i,3)],this.jamb=jt(e,"Meridian · west case",n=>n.local(...ur.toArray(),0,()=>V1(n))),this.slab=qr(jt(e,"Meridian · travelling shutter",z1)),this.cuts=[],this.pointer=new Tl(e,0,Bt,1.118),this.inside=this.parts[0].make("Meridian · inner shutter",z1,{motion:!0});for(let[n,r]of[[this.slab,ur],[this.inside,Fo]]){let o=n.geometry.getAttribute("position");o.setUsage(Gi),n.geometry.computeBoundingBox(),n.geometry.computeBoundingSphere(),n.geometry.userData.opening=o.array.slice(),this.cuts.push({mesh:n,a:o,original:o.array.slice(),p:r}),Ne(n,Ke(...r.toArray())),n.userData.interval=new ie(r.x-tn*.5,r.x+tn*.5)}this.seam=this.parts[0].make("The plane of section",n=>{for(let r of[-.057,.057])n.box(r,.007,0,.014,.016,30.951,ft,.003),n.box(r,15.482,0,.024,.028,30.951,qt,.007);for(let r=-30;r<=30;r++)n.box(0,.01,r*.5,r%4?.064:.164,.008,.021,B)},{motion:!0,contact:!1}),this.loaded=new Set,e.shell=null,this.on=!1,this.h=this.want=0}expand(t){if(this.loaded.has(t))return;let e=this.parts[t];t||(this.r.dormant=!1,this.r.sectionDepth=!0,e.make("Vault of the meridian",Pb)),t===1&&(e.make("Master threads and division plates",Ib),this.tap=new I0(this.host,e)),t===2&&(this.books=new D0(this.host,e)),t===3&&(this.organ=new b0(this.host,e)),this.r.shell=null,this.loaded.add(t),this.parts[t].window(this.h),this.parts[t].sync(),t===2&&this.books.apertures(),t===3&&this.organ.aperture(),this.parts[t].active&&this.host.dirty()}set(t,e=!1){let i=this.host.app.pose?.room==="E"?.57:0;if(!e&&(this.host.app.pose?.room==="G"||this.host.atGate([this.g.meridian,this.g.dialReturn,this.g.folio,this.g.frontispiece,this.g.chord],.753))){this.host.say("Step clear of the threshold to turn the dial.");return}if(this.want=j(t,e?0:i,3),e)this.h=this.want,this.paint();else if(this.host.app.clock-(this.grind??-10)>.842){let n=this.host.app;this.grind=n.clock;let r=n.pose.room==="C";this.host.fx("masonry",r?ur:Fo,.115,{rate:.812,duration:1.9},r?"C":"E")}}power(t){if(this.on=t,this.jamb.visible=this.slab.visible=t,this.pointer.set(t,-this.h*ot),t)this.paint();else{this.h=this.want=0;for(let e of[this.g.meridian,this.g.dialReturn,this.g.folio,this.g.frontispiece,this.g.chord,this.g.echo])e.enabled=!1}this.host.app.rooms.C.redrawSun=!0}tick(t){if(this.on){if(this.h!==this.want){this.host.app.pose.room==="E"&&(this.want=Math.max(.57,this.want));let e=.746-.637*(1-nt(.056,.191,Math.abs(this.h-.5)));this.h=fr(this.h,this.want,e,t),this.paint()}this.parts[1].active&&this.tap?.tick(t),this.parts[2].active&&this.books?.tick(t),this.parts[3].active&&this.organ?.tick(t),this.host.changed&&this.sync()}}paint(){let t=this.h,e=j((.5-t)/Uo,-tn*.5,tn*.5),i=tn*.5-e,n=tn-i,{meridian:r,dialReturn:o}=this.g,a=i>.029&&this.on;if(r.enabled=o.enabled=a,r.passable=o.passable=i>.36,a){this.expand(0);let u=w((e+tn*.5)*.5);ll(r,ur.clone().add(u),i,Qi),ll(o,Fo.clone().add(u),i,Qi),lr(r,o)}if(this.slab.visible=this.inside.userData.part=this.on&&n>5e-4,this.lastCut!==e){for(let{mesh:u,a:f,original:d,p}of this.cuts){for(let x=0;x<f.array.length;x+=3)f.array[x]=Math.min(e,d[x]);f.needsUpdate=!0,u.userData.interval.y=p.x+e+1e-5}this.lastCut=e}this.pointer.set(this.on,-t*ot);let c=(Math.round(t-.5)+.5-t)/Uo;this.seam.userData.part=c>=-10.56&&c<=10.56,Ne(this.seam,Ke(c,0,0));for(let[u,f]of this.parts.entries())f.window(t),u>0&&f.active&&a&&this.expand(u);this.books?.apertures(),this.organ?.aperture(),this.r.instruments=this.parts[3].active&&this.parts[3].contains(Vn.x,1.091);let h=t<1.49?Ui:t<2.49?ss:Vn;this.r.u.uSource.value.copy(h),this.r.u.uSource.value.y=1.56,this.host.dirty(),this.sync(),this.host.app.rooms.C.redrawSun=!0}sync(){for(let t of this.parts)t.sync();this.host.changed=!1}};function Lb(s,t,e,i){let n=ye(31239+i*394),r=1.84+.409*n(),o=(a,l)=>_t(a,l,n());s.local(t,0,e,n()*Pt,()=>{s.lathe(0,0,0,[[.833,0],[.893,.063],[.872,.123],[.741,.143],[.766,.282],[1.02,.851],[1.046,.87],[1.046,.94],[1.019,.966],[.935,.966],[.926,.875],[.005,.875]],oi,40);for(let a of[.224,.73,.876])s.ring(0,a,0,a<.5?.752:a<.8?.97:1.045,.021,D,40,6);s.drum(0,.853,0,.938,.062,Ve,.014,40),s.line([[0,.863,0],[-.075,1.301,.064],[.041,r*.843,.019],[0,r,0]],.143,oi,10);for(let a=0;a<9;a++){let l=2.39996*a,c=o(.981,1.81),h=o(.61,1.11)*(a===0?.15:1),u=w(h*G(l),r+c,h*st(l));a===0&&(u.y+=.54);let f=w(h*.405*G(l+.33),r+c*.44,h*.409*st(l+.33));s.line([[0,r-.084,0],f.toArray(),u.toArray()],.062,oi,7);for(let d=0;d<7;d++){let p=l+d*2.4,x=u.clone().lerp(f,n()*.713),m=w(G(p),o(-.42,1),st(p)).normalize(),g=x.clone().addScaledVector(m,o(.367,.832));if(s.rod(x.toArray(),g.toArray(),.018,oi,5),n()<.642){let v=o(.083,.142);s.rod(g.toArray(),g.clone().add(w(0,-.109,0)).toArray(),.008,ks,4),s.ball(g.x,g.y-.111-v,g.z,v,v*.939,v,pf,10,7),s.ball(g.x,g.y-.111-.039*v,g.z,v*.33,v*.107,v*.33,ks,7,4)}for(let v=0;v<19;v++){let b=g.clone().lerp(x,n()*.78);b.add(w(o(-.167,.167),o(-.119,.21),o(-.131,.131)));let _=w(o(-1,1),o(-.676,1.063),o(-1,1)).normalize(),M=w().crossVectors(_,Bt).normalize(),A=b.clone(),y=b.clone().addScaledVector(_,o(.189,.394)),S=A.clone().lerp(y,.426).add(w(0,.072,0)),I=S.clone().addScaledVector(M,.071),E=S.clone().addScaledVector(M,-.071);S.y+=.039,s.id=n();let R=A.toArray(),N=y.toArray(),k=I.toArray(),L=E.toArray(),O=S.toArray();s.tri(R,k,O,ks),s.tri(R,O,L,ks),s.tri(O,k,N,ks),s.tri(O,N,L,ks)}}}for(let a=0;a<29;a++){let l=n()*Pt,c=o(1.14,2.157);s.local(G(l)*c,.01,st(l)*c,7*l,()=>{s.tri([0,.003,.193],[-.038,0,0],[.057,.005,.063],a%6===0?ft:ks),s.tri([0,.016,-.096],[.057,.005,.063],[-.038,0,0],a%6===0?ft:ks)})}})}function Db(s){s.drum(0,0,0,2.818,.143,mt,.026,88),s.drum(0,.103,0,2.629,.236,pt,.037,88),s.lathe(0,.19,0,[[2.53,0],[2.389,.209],[2.439,.27],[2.444,.316],[2.409,.358],[2.199,.358],[2.168,.302],[2.152,.13]],ht,80),s.drum(0,.287,0,2.195,.169,Hr,.014,88);for(let t of[2.372,2.221,2.25])s.ring(0,.55,0,t,.009,D,120,6);for(let t=0;t<4;t++)s.local(0,0,0,t*ot,()=>{s.drum(0,.435,1.341,.207,1.438-.23*t,mt,.022,32);let e=1.831-.23*t;s.drum(0,e,1.341,.237,.129,qt,.013,32),s.drum(0,e+.109,1.341,.167,.071,Ze,.007,24),s.ball(0,e+.189,1.341,.112,.153,.112,Hr,24,12);for(let n=0;n<=t;n++)s.box((n-t*.5)*.042,e+.073,1.582,.016,.056,.014,ft);let i=[];for(let n=0;n<=21;n++){let r=n/21;i.push([0,_t(e+.201,.452,r)+1.49*r*(1-r),1.341+.627*r])}s.line(i,.014,Fs,6);for(let n=0;n<4;n++)s.ring(0,.459,1.968,.051+.037*n,.005,Fs,24,5)});s.drum(0,.402,0,.528,.638,pt,.022,48),s.drum(0,.981,0,.557,.13,D,.01,48),s.lathe(0,1.101,0,[[.391,0],[.392,.081],[.193,.29],[.103,.499],[.103,.674],[.19,.693]],B,44);for(let t=0;t<4;t++){let e=.979-t*.163;s.orient([0,2.421,0],ut(Bt,J*t/4).multiply(ut(Tt,.739+t*.326)),()=>{s.ring(0,0,0,e,.029,qt,96,10),s.ring(0,0,0,e+.049,.006,ft,96,5),ni(s,0,0,0,e-.022,48,.06,ft),s.ball(0,0,e,.118,.118,.118,t===2?pf:Hr,20,12)})}s.ball(0,2.421,0,.236,.236,.236,Ii,36,20)}function G1(s){let t=s.app.rooms.G,e=s.ports.echo,i=new Bs(t,0);t.dormant=!1,t.sectionDepth=!0,i.make("Court of four waters",r=>{wi(r,-12.24,12.24,-12.24,12.21,0,1.35,1.35,(o,a)=>o===2||o===15||a===2||a===15?mt:pt);for(let o=0;o<4;o++)r.local(0,0,0,o*ot,()=>{let a=o===2;if(!a)r.box(0,3.761,-12.51,24.6,7.522,.63,ht,.019);else{for(let l of[-1,1])r.box(l*7.649,3.761,-12.51,9.581,7.522,.63,ht,.019);r.box(0,8.535,-12.51,6.419,2.203,.63,ht,.019)}for(let l=0;l<=6;l++){let c=(l-3)*3.888;if((!a||Math.abs(c)>3)&&(Ge(r,c,0,-10.874,.389,5.611,pt,24,0),r.box(c,7.498,-12.3,.763,1.184,1.445,pt,.031)),l<6&&(!a||Math.abs(c+1.944)>3)){Si(r,c+1.944,5.61,-10.874,1.62,.71,.437,ht,13),r.box(c+1.944,2.449,-12.092,2.841,4.913,.248,cr,.022),r.box(c+1.944,.286,-11.953,3.027,.579,.508,pt,.019);for(let h=0;h<5;h++)r.box(c+1.944+(h-2)*.513,2.58,-11.915,.037,4.15,.129,D)}}for(let l of[-2.63,2.63])r.box(l,.004,-6.691,.021,.006,8.287,D);r.box(0,7.52,-11.86,24.86,.329,1.334,pt,.035),r.box(0,7.267,-11.344,24.86,.035,.454,ft,.004)});qi(r,e,mt);for(let o of[3.129,3.263,3.669,4.174])r.ring(0,.006,0,o,.011,D,160,5);for(let o=0;o<16;o++)r.local(0,0,0,o*Pt/16,()=>{r.line([[0,.007,3.25],[-.124,.007,3.678],[0,.007,4.143],[.124,.007,3.678],[0,.007,3.25]],.008,B,5)});Db(r)});let n=0;for(let r of[-1,1])for(let o of[-1,1]){let a=++n;i.make("Bitter orange · "+a,l=>Lb(l,r*5.53,o*5.527,a))}return t.u.uSource.value.set(0,2.421,0),t.shell=null,t.redrawSun=!0,i}var Wf=["lift","screw","library","music"],H1=["lift","tide","stone"],W1={trail:["C",[.476,1.302,-2.91],[0,.004,-4.913],56],bank:["C",[-8.732,8.12,2.631],[.166,7.513,.932],84],stone:["C",[-7.253,1.521,-8.395],[-7.26,1.238,-8.602],55],lift:["C",[-4.163,1.891,3.67],[-4.402,1.362,.964],54],tide:["C",[3.197,1.829,6.051],[3.617,1.409,4.082],51],screw:["E",[-3.281,2.204,6.289],[-3.52,1.73,1.394],50],library:["E",[2.061,1.817,5.413],[2.404,1.611,2.191],49],music:["E",[3.54,1.798,6.388],[3.54,1.93,1.589],48],surface:["C",[.421,1.691,4.372],[.062,1.497,-3.662],69],pool:["C",[-1.133,2.099,2.508],[.087,.04,-.018],56],reader:["E",[2.473,1.636,3.562],[2.613,1.535,2.183],46],chamber:["E",[0,1.703,12.275],[0,2.621,-2.866],62]};function Nb(s,t){let[e,i,n,r]=W1[s],o=w(...i),a=w(...n),l=nt(1.18,.47,t);s==="bank"&&(o.lerp(w(-10.096,8.12,3.505),l),a.lerp(w(.166,7.478,.932),l));let c=s==="stone"?.227:s==="tide"?.213:s==="screw"?.441:s==="music"?.368:s==="library"?.19:0;return c&&o.lerp(a,-l*c),{room:e,p:o,q:gi(o,a),fov:s==="bank"?2*Math.atan(Math.max(Math.tan((84-8*l)*J/360),(.91-.085*l)/Math.max(t,.25))/j(Math.pow(1.68/t,.59),.95,1.84))*180/J:r+l*(s==="surface"?9:17),sheet:0,focus:a.distanceTo(o),bearing:-J}}var Qr=(s,t,e,i)=>{let n=s.intersectSphere(new Yn(t,e),w());return n?{d:s.origin.distanceTo(n),action:i}:null},N0=class{constructor(t){this.app=t,this.ports=km(t.rooms),this.on=!1,this.name="",this.bookmark=!1,this.changed=!1}dirty(){this.changed=!0,this.app.rooms.E.redrawSun=!0}prepareWing(){if(this.preparing||this.prepared)return;let t=this.app;this.preparing=!0;let e=n=>{requestAnimationFrame(()=>"requestIdleCallback"in window?window.requestIdleCallback(n,{timeout:130}):setTimeout(n,19))},i=()=>{let n=t.ui.panelId==="discoveries";if(t.lost||!n&&(!this.on||t.mode!=="free"||this.pilot||!this.lift?.on)){this.preparing=!1;return}if(!this.lift)this.lift=new Al(this),this.lift.power(!1);else{let r=this.lift,o=[0,1,2,3].find(a=>!r.loaded.has(a));if(o!==void 0)r.expand(o),r.parts[o].window(r.h),r.sync();else if(!this.garden)this.orchard();else if(!t.rooms.E.shell)ms(t.rooms.E);else if(!t.rooms.G.shell)ms(t.rooms.G);else{t.view.prepareOptics().then(()=>{this.prepared=!t.lost},()=>{this.prepared=!1}).finally(()=>{this.preparing=!1});return}}e(i)};e(i)}say(t,e=2360){this.app.ui.notify(t,e)}fx(t,e,i,n={},r="E"){this.app.audio.fx(t,r,e,i,n)}orchard(){this.garden||(this.garden=G1(this))}get tap(){return this.lift?.tap}get books(){return this.lift?.books}get organ(){return this.lift?.organ}get nearest(){if(this.app.mode!=="free"||this.app.pose.room!=="C")return"";let t=this.app.byStudy();return H1[dr.findIndex(e=>t?.id===e.id)]||""}atGate(t,e=.71){let i=this.app.pose;return t.some(n=>n&&n.enabled&&i.room===n.room.id&&Math.abs(n.side(i.p))<e&&n.contains(i.p,-.311))}load(t,e,i){this.on=!0,this.name=t,i&&(this.bookmark=!0),t==="trail"?(this.tide?.power(!1),this.trail??=new R0(this),this.trail.power(!0)):this.trail?.on&&this.trail.power(!1),t==="stone"&&(this.quarry||(this.quarry=new g0(this)),this.quarry.power(!0)),t==="tide"&&(this.tide||(this.tide=new P0(this)),this.tide.on||this.tide.power(!0)),Wf.includes(t)&&(this.lift||(this.lift=new Al(this)),this.lift.on||this.lift.power(!0),e!=null&&this.lift.set(e,!0),this.prepareWing()),this.app.ui.release(),this.app.ui.field?.expand(!0)}visit(t,e){if(!W1[t])return;let i=this.app;if(!i.ready)return;i.ui.panel(),i.ui.setHidden(!1);let n=i.mode==="cover";if(n){try{i.audio.setMute(!e)}catch{i.audio.muted=!0}i.seek(0,!1)}i.mode!=="free"&&i.explore(),n&&(i.resumePlaying=!0),this.stop();let r=Wf.indexOf(t);this.load(t,r>=0?r:null,!0),this.position(t),i.freeDrop=-100,i.heardFall=!0,i.lastRipple=i.clock,i.ui.notify("",1),i.ui.sync(!0)}position(t){let e=this.app;this.bookmark=!0,this.stop();let i=e.canvas.clientWidth/e.canvas.clientHeight,n=Nb(t,i);e.walk=new ta(e.rooms,n,e.walk.listener),e.pose=e.walk.pose,e.ui.release(),this.lastPlace=t,e.audio.sync(e.pose,e.t,"free"),e.dirty=!0}operate(t){if(!t)return;let e=this.app;e.mode==="free"&&(this.stop(),e.walk.inspect=null,this.load(t,null,!1),t==="stone"&&e.pose.p.distanceTo(Ai)<1.995&&this.look(Ai),t==="lift"&&this.look(ur.clone().add(w(0,1.381,0))),e.ui.sync(!0))}leave(){this.on&&(this.stop(),this.on=!1,this.bookmark=!1,this.name="",this.tide?.power(!1),this.trail?.power(!1),this.quarry?.power(!1),this.app.rooms.E.prism?.free(),this.lift&&(this.tap?.reset(),this.books?.reset(),this.organ?.reset(),this.lift.power(!1)),this.app.ui.field?.expand(!0))}get place(){let t=this.app;if(!this.on||t.mode!=="free")return"";if(t.pose.room==="G")return"garden";if(t.pose.room==="E")return this.name==="lift"?"lift":Wf[qh(t.pose.p.x,this.lift.h)]||"lift";if(t.pose.room==="C"){if(this.trail?.on)return"trail";if(this.name==="stone"&&this.quarry?.on)return"stone";if(this.name==="tide"&&this.tide?.on)return"tide";if(this.name==="lift"&&this.lift?.on)return"lift"}return""}cross(t){if(this.on){if(t.id==="folio"||t.id==="frontispiece"){let e=t.id==="folio";this.books.depth+=e?1:-1,this.books.paper.impulse(e?1.13:-1.22),this.fx("leaf",t.out.center,.228,{cat:!0,rate:e?.701:1.134}),this.name="library"}(t.id==="meridian"||t.id==="dialReturn")&&(this.name="lift"),(t.id==="chord"||t.id==="echo")&&(this.name="music"),t.id==="chord"&&(this.fx("water",w(0,1.66,0),.442,{rate:.813},"G"),this.lastSpring=this.app.clock),this.pilot&&t.id===this.pilot.gate&&(this.pilot.leg++,this.pilot.crossed=!0),this.app.ui.field?.expand(!this.pilot&&!this.trail?.follow)}}stop(){this.trail&&(this.trail.follow=!1),this.pilot=null,this.turn=null}look(t,e){this.stop();let i=this.app;this.turn={t:0,duration:i.gentle?1.82:1.13,from:i.pose.q.clone(),to:gi(i.pose.p,t),done:e}}stroll(t){let e=this.app,i=e.pose.p,n={surface:[w(.421,1.691,4.372),w(.062,1.507,-3.662),1.171,69],tide:[w(3.197,1.829,6.051),w(3.617,1.409,4.082),1.829,51],screw:[w(-3.281,1.835,6.289),w(-3.52,1.715,1.394),1.835,50],library:[w(2.061,1.817,5.413),w(2.404,1.611,2.191),1.817,49],music:[w(3.54,1.798,6.388),w(3.54,1.93,1.589),1.798,48]},[r,o,a,l]=n[t];this.stop(),e.walk.floor();let c=[];t==="tide"&&i.z<5.72&&c.push(w(1.803,1.769,5.991)),t==="surface"&&i.z<4.968&&i.x>3.63&&c.push(w(3.118,1.786,5.371)),c.push(r),this.pilot={gate:t,legs:c,leg:0,crossing:-1,crossed:!1,idle:0,look:o,stand:a,fov:l},e.ui.field?.expand(!1)}walk(t){let e=this.app,i=e.pose.p,n=this.ports[t];if(!n?.enabled||n.passable===!1||e.pose.room!==n.room.id||n.side(i)<=0){this.say("Stand in front of the open doorway first.");return}this.stop(),e.walk.floor();let r=[];if(t==="meridian"&&i.z>1.372&&(i.z>2.92&&r.push(w(-3.669,1.575,2.998)),r.push(w(-3.669,1.575,1.393))),t==="chord"&&i.z>1.304){let h=i.x>3.54?5.74:1.337;i.z>2.968&&r.push(w(h,1.575,3.16)),r.push(w(h,1.575,1.218))}t==="echo"&&i.z<2.97&&Math.abs(i.x)<2.963&&r.push(w(3.221,1.575,3.163)),t==="dialReturn"&&i.z<3.33&&Math.abs(i.x-2.72)<1.347&&r.push(w(-.711,1.575,3.97));let o=t==="frontispiece"?4.715:1.575,a=(h,u)=>n.base.clone().addScaledVector(n.n,h).addScaledVector(Bt,u);r.push(a(Math.min(n.side(i),1.267),o));let l=r.length;r.push(a(-.64,o));let c=n.out.base.clone().addScaledVector(n.out.n,t==="folio"?11.694:t==="frontispiece"?4.577:2.706).addScaledVector(Bt,1.575);t==="folio"&&(c.x=.851),r.push(c),this.pilot={gate:t,legs:r,leg:0,crossing:l,crossed:!1,idle:0},this.app.ui.field?.expand(!1)}guide(t,e){let i=this.app,n=i.walk,r=this.pilot;if(!r&&!this.turn&&!this.trail?.follow)return n.frame(t,e,i.gentle);if(e.forward||e.side||e.lift||e.pan||e.tilt||n.pointer.some(Boolean))return this.stop(),this.app.ui.field?.expand(!0),n.frame(t,e,i.gentle);if(this.trail?.follow)return this.trail.guide(t);let o=n.pose.p,a=n.pose.q;if(this.turn){let b=this.turn;return b.t+=t,a.slerpQuaternions(b.from,b.to,nt(0,b.duration,b.t)),b.t>=b.duration&&(this.turn=null,b.done?.()),n.vel.set(0,0,0),n.record(),n.pose}r.stand&&(n.y=_t(n.y,r.stand,1-Math.exp(-t*3.82)),n.snap=!0,n.pose.fov=_t(n.pose.fov,r.fov,1-Math.exp(-t*2.381)));let l=r.legs[r.leg],c=l.clone().sub(o),h=c.y;c.y=0;let u=c.length();if(r.leg!==r.crossing&&u<.136&&(Math.abs(h)<.127||r.gate!=="frontispiece"||r.crossed)){if(r.leg++,r.idle=0,r.leg===r.legs.length){let b=this.ports[r.gate],_=r.gate;this.stop(),n.vel.set(0,0,0),n.floor(),r.look&&(n.y=r.stand,n.snap=!0,this.lastPlace=_,i.pose.room==="E"&&(this.name=_),this.look(r.look)),(_==="folio"||_==="frontispiece")&&this.look(b.out.center.clone().add(w(_==="folio"?-3.497:-.779,0,0))),_==="meridian"&&(this.name="lift"),_==="chord"&&this.look(w(0,1.311,0)),_==="echo"&&this.look(w(3.54,2,2.213)),this.app.ui.field?.expand(!0)}return n.record(),n.pose}if(u>.03){let b=r.look&&r.leg===r.legs.length-1&&u<6.25?gi(o,r.look):gi(o,l.clone().setY(o.y+(r.crossed?.071:0)));a.slerp(b,1-Math.exp(-(i.gentle?3.04:6.671)*t))}let f=Tt.clone().applyQuaternion(a);f.y=0,f.normalize();let d=w().crossVectors(Bt,f).normalize(),p=c.clone().normalize().multiplyScalar(j(u*1.759)),x=r.gate==="frontispiece"&&!r.crossed;x&&Math.abs(h)>.053&&p.multiplyScalar(.26),x&&r.leg===r.crossing-1&&u<.29&&Math.abs(h)>.129&&p.setScalar(0);let m={side:p.dot(f),forward:p.dot(d),lift:x?j(h*2,-1,1):0,fast:u>4.631&&!i.gentle},g=o.clone(),v=n.frame(t,m,i.gentle);return g.distanceTo(o)<t*.045?r.idle+=t:r.idle=0,r.idle>1.14&&(this.stop(),this.say("Path blocked. Take a step sideways and try again."),this.app.ui.field?.expand(!0)),v}snapshot(){if(!(!this.on||this.bookmark))return[this.lift?.h||0,this.tide?.h||0,this.books?.open||0,this.books?.width||0,...this.organ?.turn||[0,0,0,0],this.tap?.angle||0,this.tap?.x||0,this.tap?.sink??-.383,this.quarry?.open||0]}restore(t){if(!t)return;let e=this.lift,i=this.tide;if(this.quarry?.on&&this.quarry.open!==t[11]&&this.quarry.paint(t[11]),i?.on&&i.h!==t[1]&&(i.h=i.want=t[1],i.paint()),e?.on){e.h!==t[0]&&e.set(t[0],!0);let{books:n,organ:r,tap:o}=e;n&&(n.open!==t[2]||n.width!==t[3])&&(n.open=n.wantOpen=t[2],n.width=n.wantWidth=t[3],n.paint()),r&&r.turn.some((a,l)=>a!==t[4+l])&&(r.turn=t.slice(4,8),r.register=r.turn.every(a=>a>.998)?15:0,r.paint()),o&&(o.angle!==t[8]||o.x!==t[9]||o.sink!==t[10])&&(o.angle=t[8],o.x=t[9],o.sink=t[10],o.paint()),this.changed&&e.sync()}}update(t){if(!this.on)return;let e=this.app;if(e.mode==="return"){this.restore(e.pose.mechanisms);return}if(this.lift?.tick(t),this.tide?.tick(t),this.trail?.tick(t),this.quarry?.tick(t),e.pose.room==="G"&&e.clock-(this.lastSpring||0)>8.28){let i=Math.floor(e.clock/8.28)%4;this.fx("water",w(1.963*G(i*ot),.456,1.963*st(i*ot)),.191,{rate:.781+.093*i},"G"),this.lastSpring=e.clock}}ray(t){let e=this.app,i=e.canvas.getBoundingClientRect(),n=t?2*(t.clientX-i.left)/i.width-1:0,r=t?1-2*(t.clientY-i.top)/i.height:0,o=e.view.cam.projectionMatrix.elements;return new In(e.pose.p.clone(),w((n+o[8])/o[0],(r+o[9])/o[5],-1).normalize().applyQuaternion(e.pose.q))}grab(t){if(!this.on||this.app.mode!=="free")return;let e=this.ray(t),i=this.place,n=(o,a)=>{let l=Qr(e,o,a);return l&&l.d<5.68},r=this.app.touch?Math.min(255,this.app.canvas.clientWidth*.55):293;if(i==="tide"&&n(w(4.106,1.417,4.34),.539)){let o=this.tide.want;return(a,l)=>this.tide.set(o+(a-l)/r)}if(i==="lift"&&this.app.pose.room==="C"&&n(w(-4.46,1.139,2.21),.459)){let o=this.lift.want;return(a,l)=>this.lift.set(o+3*(a-l)/r)}if(i==="screw"){let o=this.tap;if(n(Ui.clone().add(w(o.x,.648-o.sink,0)),.693)){let a=o.want;return(l,c)=>o.angleTo(a+J*(l-c)/r)}}}pick(t){let e=this.app,i=e.pose.room,n=[],r=o=>{o&&o.d>0&&n.push(o)};if(i==="C"){this.trail?.on&&this.trail.body.p.distanceTo(e.pose.p)<6&&r(Qr(t,this.trail.body.p,.186,()=>this.trail.action()));for(let[o,a]of dr.entries()){let l=H1[o];if(l==="stone"&&this.quarry?.on){r(this.quarry.pick(t));continue}let c=w(...a.p);c.y=o===1?1.334:1.122,!(c.distanceTo(e.pose.p)>5.4)&&r(Qr(t,c,o===1?.476:.424,()=>{this.name!==l?this.operate(l):l==="lift"?this.lift.set((Math.round(this.lift.want)+1)%4):l==="tide"&&this.tide.set(this.tide.want>.5?0:1)}))}r(this.tide?.pick(t))}else if(i==="E"){let{tap:o,books:a,organ:l}=this;if(o?.c.active){r(Qr(t,Ui.clone().add(w(o.x,.681-o.sink,0)),.622,()=>o.flip()));for(let c of[-1,1])r(Qr(t,Ui.clone().add(w(c*1.02,-.477,0)),.596,()=>o.try(c)))}if(a?.c.active&&(r(a.pick(t)),r(Qr(t,ss.clone().add(w(0,1.554,0)),a.width>.9?.993:.544,()=>{a.width>.94?this.walk("folio"):a.open>.89?a.unfold():a.toggle()}))),l?.c.active&&Math.abs(t.direction.z)>.03){let c=(Vn.z-t.origin.z)/t.direction.z,h=t.at(c,w()),u=Math.round((h.x-Vn.x)/.443)+3;c<9&&u>=0&&u<7&&h.y>.912&&h.y<=2.154&&l.c.contains(h.x)&&r({d:c,action:()=>l.press(u)})}}else if(i==="G")for(let o=0;o<4;o++)r(Qr(t,w(1.341*G(o*ot),2.02-.23*o,1.341*st(o*ot)),.301,()=>{this.fx("glass",w(1.341*G(o*ot),2-.23*o,1.341*st(o*ot)),.17,{n:50+o*7,dur:6.9,cat:!0},"G")}));return n.sort((o,a)=>o.d-a.d)[0]}tapAt(t){let e=this.pick(this.ray(t));return e?(e.action(),this.app.ui.sync(!0),!0):!1}use(){if(!this.on||!this.place)return!1;if(this.tapAt())return!0;if(this.place==="trail")this.trail.action();else if(this.place==="stone")this.quarry.drop();else if(this.place==="lift")this.lift.set(this.lift.want>=3?.999:Math.round(this.lift.want)+1);else if(this.place==="tide")this.tide.strike(Me);else if(this.place==="screw")this.tap.flip();else if(this.place==="library")this.books.toggle();else if(this.place==="music")this.organ.listen();else return!1;return!0}get atSea(){return this.app.pose.room==="C"&&wl(this.app.pose.p)}get state(){return this.on?{name:this.name,place:this.place,bookmark:this.bookmark,auto:this.pilot?.gate||null,step:this.pilot?.leg,inclusion:this.quarry?.open,h:this.lift?.h,selected:this.lift?.want,tide:this.tide?.h,winch:this.tide?.on?{shaft:this.tide.shaft,lash:this.tide.shaft-this.tide.h,reversals:this.tide.lost}:void 0,trail:this.trail?.on?this.trail.state:void 0,high:this.tide?.r.upper?.position.y,low:this.app.rooms.C.flat,screw:this.tap?.state,library:this.books?.state,music:this.organ?.state,ports:Object.entries(this.ports).filter(([t,e])=>e.enabled).map(([t,e])=>[t,e.width,e.ratio,e.passable!==!1])}:null}};var El=()=>new Promise(s=>{let t=requestAnimationFrame(()=>{clearTimeout(e),s()}),e=setTimeout(()=>{cancelAnimationFrame(t),s()},92)}),Yi=()=>performance.now()/1e3,Ub=["Economy","Balanced","High","Ultra"],q1=s=>Math.max(2,Math.round(s*.5)*2),U0=class{constructor(){this.input={},this.audio=new m0,this.hingeDrive=new bn,this.flexure=new gs,this.mode="cover",this.t=0,this.anchor=0,this.frame=0,this.clock=0,this.exploreAge=0,this.fps=0,this.frametimes=[],this.gentle=matchMedia("(prefers-reduced-motion: reduce)").matches,this.touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0,this.level=this.touch?1:2,this.quality="auto",this.bad=0,this.good=0,this.adaptTime=Yi()+5,this.cycle=0,this.dirty=!0,this.still=0,this.autoScale=1,this.recovery=0,this.lost=!1,this.manual=null,this.snapshot=null,this.visibility=!1,this.debug=!1,this.canvas=document.getElementById("scene"),this.ui=new E0(this),this.pose=_r(a0),this.last=Yi(),this.cadence=new C0,this.ui.mode()}async prepare(){let t=Yi(),e=this.audio.prepare(),i=await fm(),n=this.view=new Yh(this.canvas,i);this.rooms=n.rooms;let{C:r,N:o,O:a,F:l,R1:c,R2:h,R3:u}=this.rooms;this.gates=mm(this.rooms),this.director=new o0(this.gates),this.audio.rooms=this.rooms,this.audio.gates=this.gates,this.audio.director=this.director;let f=Promise.all([r,o,a].map(Gm));this.resize();let d=[()=>Qm(r,this.gates),()=>i1(o,this.gates),()=>r1(a,this.gates),()=>a1(l,this.gates),()=>[c,h,u].forEach((_,M)=>t1(_,M+1))];for(let _ of d)_(),await El();bm(this.rooms,this.gates),this.water=new n0(this.rooms),this.memory=new d0(this),this.ball=new s0(this.rooms,this.water,this.audio),this.instrument=new Qh(a),n.instrumentShadow=this.instrument.target,this.wing=new N0(this),n.init(),await f,this.updateWorld(0),await El();let p=Yi(),x=n.gl;for(let _ of Object.values(this.rooms))ms(_),n.shade(_),n.surroundings(_),await El();let m=n.size;n.resize(352,198);let g=this.pose;this.mode="paused";for(let _ of[0,.45,74.3,149,253,320,352,364,416,466,578])this.t=_,this.pose=this.director.pose(_),this.updateWorld(0),n.draw(this.pose),await El();this.t=0,this.mode="cover",this.pose=g,this.ball.reset(),n.resize(m.w,m.h),this.ui.field.entry&&(this.wing.load("trail",null,!0),this.pose=this.wing.trail.frontispiece(),n.post.meterReset=!0),this.updateWorld(0),n.draw(this.pose),await El();let v,b=new Promise(_=>v=setTimeout(_,14e3));await Promise.race([e,b]),clearTimeout(v),(!this.audio.ready||this.audio.failed.length)&&this.ui.notify("Some audio could not be decoded. Visual playback remains available.",9e3),this.canvas.addEventListener("webglcontextlost",_=>{_.preventDefault(),this.lost=!0,this.visibilityChange(),n.contextLost(),this.ui.notify("Graphics paused · waiting for the context to return",3e4)}),this.canvas.addEventListener("webglcontextrestored",()=>{n.contextReady(),this.lost=!1,this.instrument.last="",this.visibilityChange(),this.ui.notify("Graphics restored"),this.dirty=!0}),document.body.classList.remove("loading"),this.ready=!0,this.ui.ready(),this.ui.sync(!0),this.last=Yi(),this.startup={seconds:this.last-t,warm:this.last-p},this.adaptTime=this.last+6,this.visibility=document.hidden,this.startClock()}startClock(){let t=Yi(),e=n=>{if(this.broken)return;t=Yi(),this.rescue=!1;let r=this.mode==="cover"||this.mode==="paused";this.cadence.tick(n,!this.visibility&&!this.lost,r);let o=this.frame;requestAnimationFrame(e),this.loop(),this.cadence.free=r&&o===this.frame},i=()=>{if(this.broken)return;let n=!this.visibility&&!document.hidden&&!this.lost&&Yi()-t>.4;n&&(this.rescue=!0,this.cadence.free=!1,this.loop()),setTimeout(i,n?33:405)};requestAnimationFrame(e),setTimeout(i,435)}setQuality(t){this.quality=t,this.level=t==="auto"?this.touch?1:2:+t,this.autoScale=1,this.bad=this.good=this.recovery=0,this.adaptTime=Yi()+5,this.resize()}resize(){if(!this.view)return;let t=this.canvas.clientWidth||innerWidth,e=this.canvas.clientHeight||innerHeight,i=devicePixelRatio||1,n=[768*493,1280*800,1920*1200,4096*2304],r=Math.min(this.level===3?Math.max(1,i):i,Math.sqrt(n[this.level]/(t*e)))*this.autoScale;this.view.options.level=this.level,this.view.smallScreen=this.touch&&this.level<2,this.view.resize(q1(t*r),q1(e*r)),this.mode==="paused"&&!this.forced&&(this.pose=this.guide(this.t)),this.dirty=!0,this.ui.sync(!0)}adapt(t){if(t<this.adaptTime||this.quality!=="auto"||this.frametimes.length<54)return;this.adaptTime=t+1.65;let{low:e,high:i}=this.cadence.limits(this.rescue);if(this.bad=this.fps<e?this.bad+1:0,this.good=this.fps>i?this.good+1:0,this.bad>=2){if(this.autoScale>.82)this.autoScale=.81;else if(this.level>0)this.level--,this.autoScale=1;else return;this.bad=this.good=0,this.recovery=Math.min(4,this.recovery+1),this.resize(),this.adaptTime=t+3}else if(this.good>7+this.recovery*3&&(this.level<2||this.autoScale<1)){if(this.autoScale<1)this.autoScale=1;else if(!this.touch||this.level<1)this.level++,this.autoScale=.81;else return;this.bad=this.good=0,this.resize(),this.adaptTime=t+4}}setMode(t){this.mode=t,this.view?.post.temporal.forget(),this.ui.mode(),this.dirty=!0,this.ui.wake(),this.frametimes.length=0,this.adaptTime=Yi()+3,this.last=Yi()}start(t){if(this.ready){if(this.ui.field.entry&&this.mode==="cover"){this.wing.visit("trail",t),this.wing.trail.play();return}try{this.audio.setMute(!t)}catch{this.audio.muted=!0,this.ui.notify("Sound unavailable · starting muted")}this.ui.panel(),this.play(0)}}guide(t){let e=this.gentle?this.director.gentlePose(t):this.director.pose(t),{w:i,h:n}=this.view.size,r=i/n;if(r<1.08){let o=1-nt(1.81,5.1,t)+Ce(t,546.75,550.29,553.63,556.25)+nt(595.76,598.76,t);e.q.premultiply(ut(Bt,.18*o*nt(1.06,.5,r))),e.fov+=o*j((.68-r)*39,0,15)}return e}setGentle(t){this.gentle=t,t&&this.mode==="free"&&this.wing?.trail?.follow&&(this.wing.position("bank"),this.ui.field?.expand(!1)),this.dirty=!0,this.mode==="paused"&&(this.pose=this.guide(this.t))}play(t=this.t){this.ready&&((Math.abs(this.t-t)>.176||this.mode==="cover")&&(this.view.post.meterReset=!0),this.t=nn(t,600),this.anchor=Yi()-this.t,this.clearVisit(),this.setMode("film"),this.pose=this.guide(this.t),this.audio.sync(this.pose,this.t,"film",!0))}pause(){this.mode==="film"&&(this.setMode("paused"),this.audio.sync(this.pose,this.t,"paused"))}toggle(){this.mode==="cover"?this.start(!0):this.mode==="free"?this.resume():this.mode==="return"?this.play():this.mode==="film"?this.pause():this.play()}home(){this.ready&&(this.ui.panel(),this.t=0,this.clearVisit(),this.setMode("cover"),this.audio.sync(this.pose,this.t,"off"),this.pose=_r(a0),this.ui.setHidden(!1))}seek(t,e=this.mode==="film"){if(this.ready){if(t=j(t,0,599.99999),this.view.post.meterReset=!0,e){this.play(t);return}this.clearVisit(),this.t=t,this.setMode("paused"),this.pose=this.guide(t),this.audio.sync(this.pose,this.t,"paused"),this.dirty=!0}}clearVisit(){this.ui.field.restore(),this.wing?.leave(),this.memory?.clear(),this.walk=null,this.manual=null,this.forced=null,this.exploreAge=0,this.water.rings.length=0,this.ball.reset(),this.ui.release()}explore(){if(!(!this.ready||this.mode==="cover"||this.mode==="free")){if(this.ui.panel(),this.mode==="return"){this.pose.atlas&&(this.pose=this.walk.branch(this.pose)),this.shutter=this.door>.5?1:0,this.setMode("free"),this.audio.sync(this.pose,this.t,"free");return}this.resumePlaying=this.mode!=="paused",this.updateWorld(0),this.exploreAge=0,this.walk=new ta(this.rooms,this.pose,{hinge:()=>this.door,mechanisms:()=>this.wing.snapshot(),cross:t=>{this.wing.cross(t),(t.id==="cabinet"||t.id==="keyhole")&&(this.shutter=1),this.audio.fx("pivot",t.out.room.id,t.out.center,.29,{rate:.884}),t.id==="threshold"&&this.audio.play&&this.audio.ctx&&[50,57,64,71].forEach((e,i)=>this.audio.play({name:"glass",n:e,gain:.039,dur:6,music:!0},this.audio.ctx.currentTime+i*.047,0,"free"))},step:t=>{let{p:e,water:i,wet:n}=this.memory.step(t,this.walk);this.audio.fx("heel",t.room,e,i?.091:.23-.041*n,{rate:.8+.22*Math.random()-.052*n,cat:t.room==="C"&&t.p.distanceTo(sn)<4.07,damp:n})}}),this.pose=this.walk.pose,this.manual={...rl(this.t),spin:!0,axis:0},this.manualDoor=!1,this.hingeDrive.reset(),this.flexure.reset(),this.shutter=this.door>.01&&this.byCase(6.1)?1:this.door,this.resetExperiment=!1,this.freeFold=!1,this.freeDrop=this.t>=554?600+yn-this.t:this.t>=_n-3.1&&this.t<=_n+9?_n-this.t:this.t<yn+9?yn-this.t:-100,this.heardFall=this.freeDrop<=0,this.foldElapsed=0,this.exhibitTime=0,this.visitLab=!1,this.foldingTo=Yr(this.t)[0]>.22?-1:1,this.lastRipple=this.clock,this.setMode("free"),this.ui.notify(this.touch?"Left thumb to walk · drag to look":"WASD to walk · drag to look · Q / E height · B ball",3450),this.audio.sync(this.pose,this.t,"free")}}resume(){if(!this.walk)return;if(this.ui.panel(),this.ui.release(),this.forced=null,this.wing.bookmark){this.finishReturn();return}this.wing.stop();let t=this.visitLab||this.foldElapsed>.02||Math.abs(this.door-Ce(this.t,236.45,241.87,489,518))>.1,e=this.walk.returnToFilm(this.gentle,t?1.48:0);if(e<.04){this.finishReturn();return}this.setMode("return"),this.ui.notify("Returning to "+this.ui.timeText(this.t),Math.min(1980,e*960))}finishReturn(){this.resumePlaying?this.play():this.seek(this.t,!1)}release(){if(this.mode!=="free"&&this.explore(),this.mode==="free"){if(this.wing?.trail?.on){this.wing.trail.action(),this.ui.sync(!0);return}if(!this.ball.launch(this.pose)){this.ui.notify("Take a step clear before releasing the ball",1800);return}this.resetExperiment=!1,this.audio.fx("pivot",this.pose.room,this.pose.p,.32,{rate:1.18}),this.ui.notify("Ball released · R to reset",1550),this.ui.sync(!0)}}resetBall(){if(this.wing?.trail?.on){this.wing.trail.reset(),this.ui.notify("Ball returned to the scoop"),this.ui.sync(!0);return}this.resetExperiment=!0,this.ball.reset(),this.ui.notify("Ball reset"),this.ui.sync(!0)}byStudy(){return this.walk?.inspect?.study||dm(this.rooms[this.pose.room],this.pose)}inspect(t){let e=this.walk;if(e.inspect){e.inspect.dir*=-1;return}e.inspect=Ih.start(e,t),this.ui.notify(e.inspect?t.name+" · "+(this.touch?"drag to take control":"X to pull back"):"Move a little clear of the plinth",1780),this.ui.sync(!0)}byCase(t,e=!1){let i=this.pose.room==="C"?this.gates?.cabinet:this.pose.room==="N"?this.gates?.keyhole:null;return!!i&&i.center.distanceTo(this.pose.p)<t&&(!e||i.side(this.pose.p)>0)}toggleCabinet(t=!1){this.mode==="free"&&(this.manualDoor=!t,this.shutter=t||this.shutter<=.5?1:0,this.audio.fx("leaf","C",sn,.72,{rate:this.shutter?.933:1.12,cat:!0}))}interact(){this.mode!=="free"&&this.explore(),!this.wing?.use()&&(this.byStudy()?this.inspect(this.byStudy()):this.pose.room==="O"?this.ui.panel("lab"):this.byCase(5.9)?this.toggleCabinet():this.pose.room==="C"&&this.pose.p.distanceTo(Me)<7?(this.water.strike(Me,this.clock,1.9),this.audio.fx("water","C",Me,1)):this.pose.room==="F"&&(this.freeFold=!this.freeFold))}frameLab(){if(this.pose.room!=="O"||this.mode!=="free")return;let t=document.getElementById("lab"),e=this.canvas.getBoundingClientRect(),i=t.getBoundingClientRect(),n=t.hidden||i.top>=e.bottom||i.left>=e.right?0:j(1-i.left/e.width,0,.33);this.walk.inspect=pm(this.walk,this.manual,n),this.walk.inspect||this.ui.notify("Move clear of the arcade to reframe",1700)}labReset(){this.manual={solid:8,angle:[.47,-.36,.25],slice:0,section:0,mode:"projection",scale:1.51,axis:0,spin:!1,labels:!1,plan:0},this.ui.labSync()}updateWorld(t){let e=this.mode==="free"||this.mode==="return",i=this.mode==="cover",n=this.t;this.view.options.gentle=this.gentle,this.view.options.lightDt=this.mode==="paused"||this.mode==="cover"?0:t;let r=this.rooms,o=e?this.exploreAge:0,a=n+o,l=this.mode==="return"?nt(0,Math.min(2.4,this.walk.duration),this.walk.clock-this.walk.duration+Math.min(2.4,this.walk.duration)):0,c=i?16+this.clock*.64:a;for(let x of Object.values(r))x.u.uTime.value=nn(c,600),x.bob&&Ym(x,e?this.t:c,e?o:0);let h=Ce(n,236.45,241.87,489,518);if(e){this.byCase(6.1)||(this.manualDoor=!1),!this.manualDoor&&this.byCase(this.pose.room==="N"?4.48:3.07,!0)&&this.shutter<.9999&&this.mode==="free"&&this.toggleCabinet(!0);let x=(this.shutter>0&&this.pose.room==="N"?1.163:.839)*(1-.188*Math.sin(this.door*J)),m=j(this.hingeDrive.advance(this.door,this.shutter,x,t,8.71,.317));m!==this.door&&(Mf(this.gates,this.pose,.123,this.door,m)||Mf(this.gates,this.ball.body,.119,this.door,m))&&(m=this.door,this.hingeDrive.reset()),m===this.shutter&&Math.abs(m-this.door)>1e-5&&this.mode==="free"&&this.byCase(6.9)&&this.audio.fx("pivot","C",sn,.192,{rate:m>.4?.74:1.086,cat:m>.5}),h=this.mode==="return"&&this.pose.hinge!=null?this.pose.hinge:_t(m,h,l)}this.gates.keyhole.swing=e&&this.shutter>0&&h<.752,this.door=h,r.N.u.uDoor.value=h,this.gates.cabinet.open=this.gates.keyhole.open=h>.025;let u=e&&this.mode!=="return"?this.flexure.sample(t,j(-181e-6*this.hingeDrive.force,-.00172,.00172),24,.392):0;$m(r.C,h,u),r.N.u.uHinge.value=r.C.u.uHinge.value;let f=this.pose.bearing??-J,d=!1;for(let[x,m]of r.C.rows.entries()){let g=e&&this.pose.rowBits!=null?!!(this.pose.rowBits&1<<x):f>m.theta;m.part.visible!==g&&(d=!0),m.part.visible=g}if(d&&this.mode==="free"&&this.pose.room==="C"&&this.clock>=(this.nextOrderSound||0)){let x=this.pose.p.distanceTo(_e),m=.21*(1-.77*nt(2.07,4.7,x));this.nextOrderSound=this.clock+1.84,this.audio.fx("masonry","C",_e,m,{duration:1.77,rate:.704,filter:813,wet:.47})}if(e1(r.N,c),!this.instrument.last||["N","O","F"].includes(this.pose.room)){if(this.mode==="free"&&this.manual&&this.pose.room==="O"){this.exhibitTime+=t,this.visitLab=!0;let m=this.manual;if(m.spin){let g=nt(0,.8,this.exhibitTime)*(this.gentle?.55:1);for(let v=0;v<3;v++)m.angle[v]+=g*[.141,.081,.079][v]*t}m.scale=_t(m.scale,1.51+.73*m.plan,1-Math.exp(-t*3.11)),m.section>0&&m.section<1&&(m.section=_t(m.section,m.section>.5?1:0,1-Math.exp(-t*4)))}let x=e?this.manual:null;if(x&&l>0){let m=rl(n),g=x,v=M=>_t(g[M],m[M],l),b=g.solid===m.solid,_=b?1:1-Ce(l,.01,.488,.512,.99);x={...b||l<.5?g:m,scale:_*v("scale"),plan:v("plan"),angle:g.angle.map((M,A)=>M+Ha(m.angle[A]-M)*l),slice:v("slice"),section:v("section")}}this.instrument.update(this.view,n,x)}if(["F","O","N"].includes(this.pose.room)||!r.F.fourthKey){this.mode==="free"&&this.freeFold&&this.pose.room==="F"&&(this.foldElapsed+=t*(this.gentle?.55:1));let x=Yr(n),m=x;if(e&&this.foldElapsed>0){let g=this.foldElapsed*.354,v=this.foldingTo,b=v>0?[.532,.188,-.243]:[-.75,.484,.288],_=v<0?[.532,.188,-.243]:[-.75,.484,.288],M=g<J?x:_,A=.5-.5*Math.cos(g);m=M.map((y,S)=>_t(_t(y,b[S],A),x[S],l))}l1(r.F,n,m)}e&&(this.wing?.update(t),this.memory?.update(t));let p=e&&o<=this.freeDrop+9;p&&!this.heardFall&&o>=this.freeDrop&&(this.audio.fx("water","C",Me,.93),this.lastRipple=this.clock,this.heardFall=!0),e&&!this.wing?.on&&!p&&this.pose.room==="C"&&this.clock-this.lastRipple>16.8&&(this.water.strike(Me,this.clock,1.56),this.lastRipple=this.clock,this.audio.fx("water","C",Me,.657)),this.water.update(i?16:a,this.clock,e&&!p),i&&this.ui.field.entry&&this.wing.trail?.on?this.ball.present(this.wing.trail.body):e&&this.ball.body?this.ball.step(t,this.clock):(!e||!this.resetExperiment)&&this.ball.film(i||e&&(n<246||n>366)?0:a)}loop(){if(this.broken||this.visibility||this.lost)return;let t=Yi(),e=t-this.last,i=this.mode==="paused",n=this.level===3?16:this.level>=1?8:1;if(this.dirty&&(this.still=0,this.view.post.temporal.forget()),!this.dirty&&(i&&this.still>=n||this.mode==="cover"&&e<(this.gentle?1.1:.0435)))return;let r=j(e,0,.122);if(this.last=t,this.clock+=r,this.mode==="film"){let c=t-this.anchor;if(c>=600){let h=Math.floor(c/600);this.anchor+=600*h,this.cycle+=h,c-=600*h}this.t=c,this.pose=this.guide(this.t)}else if(this.mode==="free")this.exploreAge+=r,this.pose=this.forced||this.wing.guide(r,this.ui.input());else if(this.mode==="return"){let c=this.walk.unwind(r);if(c)this.pose=c;else{this.finishReturn();return}}else this.mode==="cover"&&(this.pose=this.ui.field.entry?this.wing.trail.frontispiece():_r(a0));this.mode==="paused"&&this.forced&&(this.pose=this.forced),this.updateWorld(r);let o=this.mode==="film"?"film":this.mode==="free"||this.mode==="return"?"free":"paused";this.audio.sync(this.pose,this.t,o),this.audio.carriage(this.ball.body);let a=Yi(),l=i&&n>1?"still":this.level>=2&&this.mode!=="cover"?"live":"centre";this.view.draw(this.pose,l),i&&this.still++,this.cpuMs=(Yi()-a)*1e3,this.frame++,this.dirty=!1,(this.mode==="film"||this.mode==="free")&&e>0&&e<.361&&(this.frametimes.push(e),this.frametimes.length>116&&this.frametimes.shift(),this.fps=this.frametimes.length/this.frametimes.reduce((c,h)=>c+h,0),this.adapt(t)),this.snapshot&&(!i||this.still>=n)&&this.saveFrame(),this.ui.sync(),this.sample?.(t)}visibilityChange(){this.ready&&(this.visibility=document.hidden,this.visibility||this.lost?(this.ui.release(),this.audio.ctx&&this.audio.ctx.suspend().catch(()=>{})):(this.last=Yi(),this.anchor=this.last-this.t,this.dirty=!0,this.audio.ctx?.resume().catch(()=>{}),this.mode==="film"&&this.audio.sync(this.pose,this.t,"film",!0)))}capture(){this.snapshot=!0,this.dirty=!0}saveFrame(){this.snapshot=!1,this.canvas.toBlob(t=>{if(!t){this.ui.notify("Frame unavailable");return}let e=document.createElement("a"),i=URL.createObjectURL(t);e.href=i,e.download="Fourth-Dimension-"+this.pose.room+"-"+this.t.toFixed(2).replace(".","s")+".jpg",e.click(),setTimeout(()=>URL.revokeObjectURL(i),1e4),this.ui.notify("Frame saved")},"image/jpeg",.978)}state(){let t=this.view,e=this.pose;return{ready:!!this.ready,time:this.t,act:Wa(this.t)+1,cycle:this.cycle,mode:this.mode,room:e.room,p:e.p.toArray(),q:e.q.toArray(),fov:e.fov,door:this.door,theta:e.bearing,chart:e.chart,frames:this.frame,targetHz:this.cadence.hz,driver:this.rescue?"watchdog":"rAF",display:Ub[this.level],auto:this.quality==="auto",fps:this.fps,cpuMs:this.cpuMs,...t.size,...t.stat,framebufferMiB:t.framebufferMiB(),probes:Object.values(this.rooms).filter(i=>i.u.uBaked.value).map(i=>i.id),audio:this.audio.status(),lab:this.instrument.info,gates:this.walk?.gates.slice(),ball:this.ball.body?{id:this.ball.body.id,room:this.ball.body.room,p:this.ball.body.p.toArray(),v:this.ball.body.v.toArray(),gates:this.ball.crossings.slice(),scale:this.ball.body.scale,wet:this.ball.body.wet,rests:this.ball.body.rests}:null,discoveries:this.wing?.state,surface:this.memory?{prints:this.memory.count,shoes:this.memory.wet,shore:this.memory.shore}:null,inspecting:this.walk?.inspect?.study?.id||null,drops:this.water.count,options:{...this.view.options,gentle:this.gentle},rowCount:this.rooms.C.rows.filter(i=>i.part.visible).length}}};var rs=new U0,Fb={get ready(){return!!rs.ready},state:()=>rs.state(),seek:s=>rs.seek(s,!1),play:s=>rs.play(s),pause:()=>rs.pause(),setUI:s=>rs.ui.setHidden(!s),explore:()=>rs.explore(),resume:()=>rs.resume()};window.__fourth=Fb;location.hash==="#proof"&&(window.__museum=rs,rs.survey={trace:Lo,contact:or});rs.prepare().catch(s=>{let t=document.getElementById("error");t.hidden=!1,t.textContent="The gallery could not open. Please use a current browser with WebGL 2 and hardware acceleration enabled.",console.error(s)});})();
