var ku=0,wc=1,Gu=2;var Fr=1,Hu=2,Zs=3,dn=0,oi=1,Ii=2,Li=0,Ks=1,Tc=2,Ac=3,Ec=4,_o=5;var cs=100,Vu=101,Wu=102,qu=103,Xu=104,Yu=200,Ur=201,ju=202,Zu=203,Rc=204,Cc=205,Ku=206,Ju=207,$u=208,Qu=209,td=210,ed=211,id=212,nd=213,sd=214,za=0,Ns=1,ka=2,Fs=3,Ga=4,Ha=5,Va=6,Wa=7,Pc=0,rd=1,ad=2,fn=0,Ic=1,Lc=2,Dc=3,Nc=4,Fc=5,Uc=6,Oc=7;var Bc=300,Cn=301,Yn=302,Or=303,Br=304,Yi=1e3,rn=1001,qa=1002,ue=1003,Mo=1004;var zc=1005;var Se=1006,od=1007;var Di=1008;var li=1009,kc=1010,Gc=1011,Js=1012,bo=1013,Ki=1014,Re=1015,ze=1016,So=1017,wo=1018,hs=1020,Hc=35902,Vc=35899,Wc=1021,qc=1022,ke=1023,on=1026,pn=1027,Xc=1028,To=1029,jn=1030,Ao=1031;var Eo=1033,zr=33776,kr=33777,Gr=33778,Hr=33779,Ro=35840,Co=35841,Po=35842,Io=35843,Lo=36196,Do=37492,No=37496,Fo=37488,Uo=37489,Vr=37490,Oo=37491,Bo=37808,zo=37809,ko=37810,Go=37811,Ho=37812,Vo=37813,Wo=37814,qo=37815,Xo=37816,Yo=37817,jo=37818,Zo=37819,Ko=37820,Jo=37821,$o=36492,Qo=36494,tl=36495,el=36283,il=36284,Wr=36285,nl=36286;var mr=2300,Xa=2301,Oa=2302,gc=2303,xc=2400,vc=2401,yc=2402;var ld=3200;var Yc=0,cd=1,Pn="",vi="srgb",gr="srgb-linear",xr="linear",re="srgb";var Ba=7680;var hd=519,ud=512,dd=513,fd=514,jc=515,pd=516,md=517,Zc=518,Kc=519,gd=35044;var mn="300 es",Ai=2e3,vr=2001;function gp(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}var xp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(xp.Float16Array=Float16Array);function vp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function yr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function xd(){let n=yr("canvas");return n.style.display="block",n}var cu={},Us=null;function Jc(...n){let t="THREE."+n.shift();Us?Us("log",t,...n):console.log(t,...n)}function vd(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ot(...n){n=vd(n);let t="THREE."+n.shift();if(Us)Us("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Dt(...n){n=vd(n);let t="THREE."+n.shift();if(Us)Us("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function an(...n){let t=n.join(" ");t in cu||(cu[t]=!0,Ot(...n))}function yd(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var _d={[za]:za,[ka]:Va,[Ga]:Ga,[Fs]:Ha,[Ns]:Ns,[Va]:ka,[Wa]:Wa,[Ha]:Fs},ln=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},ti=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wl=Math.PI/180,Ya=180/Math.PI;function qr(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ti[n&255]+ti[n>>8&255]+ti[n>>16&255]+ti[n>>24&255]+"-"+ti[t&255]+ti[t>>8&255]+"-"+ti[t>>16&15|64]+ti[t>>24&255]+"-"+ti[e&63|128]+ti[e>>8&255]+"-"+ti[e>>16&255]+ti[e>>24&255]+ti[i&255]+ti[i>>8&255]+ti[i>>16&255]+ti[i>>24&255]).toLowerCase()}function jt(n,t,e){return Math.max(t,Math.min(e,n))}function yp(n,t){return(n%t+t)%t}function ql(n,t,e){return(1-e)*n+e*t}function sl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function $c(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function _p(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=$c(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function Mp(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=$c(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}var _t=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(jt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(jt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ri=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],u=i[s+2],f=i[s+3],h=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(f!==x||l!==h||c!==d||u!==p){let g=l*h+c*d+u*p+f*x;g<0&&(h=-h,d=-d,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),T=Math.sin(y);m=Math.sin(m*y)/T,o=Math.sin(o*y)/T,l=l*m+h*o,c=c*m+d*o,u=u*m+p*o,f=f*m+x*o}else{l=l*m+h*o,c=c*m+d*o,u=u*m+p*o,f=f*m+x*o;let y=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=y,c*=y,u*=y,f*=y}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],u=i[s+3],f=r[a],h=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+u*f+l*d-c*h,t[e+1]=l*p+u*h+c*f-o*d,t[e+2]=c*p+u*d+o*h-l*f,t[e+3]=u*p-o*f-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(s/2),f=o(r/2),h=l(i/2),d=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"YXZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"ZXY":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"ZYX":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"YZX":this._x=h*u*f+c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f-h*d*p;break;case"XZY":this._x=h*u*f-c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f+h*d*p;break;default:Ot("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=i+o+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>f){let d=2*Math.sqrt(1+i-o-f);this._w=(u-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-i-f);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+u)/d}else{let d=2*Math.sqrt(1+f-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(jt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-i*c,this._z=r*u+a*c+i*l-s*o,this._w=a*u-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(hu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(hu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),u=2*(o*e-r*s),f=2*(r*i-a*e);return this.x=e+l*c+a*f-o*u,this.y=i+l*u+o*c-r*f,this.z=s+l*f+r*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(jt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Xl.copy(this).projectOnVector(t),this.sub(Xl)}reflect(t){return this.sub(Xl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(jt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Xl=new D,hu=new Ri,Nt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],f=i[7],h=i[2],d=i[5],p=i[8],x=s[0],g=s[3],m=s[6],y=s[1],T=s[4],_=s[7],A=s[2],b=s[5],v=s[8];return r[0]=a*x+o*y+l*A,r[3]=a*g+o*T+l*b,r[6]=a*m+o*_+l*v,r[1]=c*x+u*y+f*A,r[4]=c*g+u*T+f*b,r[7]=c*m+u*_+f*v,r[2]=h*x+d*y+p*A,r[5]=h*g+d*T+p*b,r[8]=h*m+d*_+p*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-i*r*u+i*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=u*a-o*c,h=o*l-u*r,d=c*r-a*l,p=e*f+i*h+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=f*x,t[1]=(s*c-u*i)*x,t[2]=(o*i-s*a)*x,t[3]=h*x,t[4]=(u*e-s*l)*x,t[5]=(s*r-o*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return an("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Yl.makeScale(t,e)),this}rotate(t){return an("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Yl.makeRotation(-t)),this}translate(t,e){return an("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Yl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Yl=new Nt,uu=new Nt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),du=new Nt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bp(){let n={enabled:!0,workingColorSpace:gr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===re&&(s.r=Rn(s.r),s.g=Rn(s.g),s.b=Rn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===re&&(s.r=Ds(s.r),s.g=Ds(s.g),s.b=Ds(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Pn?xr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[gr]:{primaries:t,whitePoint:i,transfer:xr,toXYZ:uu,fromXYZ:du,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:vi},outputColorSpaceConfig:{drawingBufferColorSpace:vi}},[vi]:{primaries:t,whitePoint:i,transfer:re,toXYZ:uu,fromXYZ:du,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:vi}}}),n}var te=bp();function Rn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ds(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var _s,ja=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{_s===void 0&&(_s=yr("canvas")),_s.width=t.width,_s.height=t.height;let s=_s.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=_s}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=yr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Rn(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Rn(e[i]/255)*255):e[i]=Rn(e[i]);return{data:e,width:t.width,height:t.height}}else return Ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Sp=0,Os=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=qr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(jl(s[a].image)):r.push(jl(s[a]))}else r=jl(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function jl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ja.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ot("Texture: Unable to serialize Texture."),{})}var wp=0,Zl=new D,hi=class n extends ln{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=rn,s=rn,r=Se,a=Di,o=ke,l=li,c=n.DEFAULT_ANISOTROPY,u=Pn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wp++}),this.uuid=qr(),this.name="",this.source=new Os(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new _t(0,0),this.repeat=new _t(1,1),this.center=new _t(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Nt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Zl).x}get height(){return this.source.getSize(Zl).y}get depth(){return this.source.getSize(Zl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Ot(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ot(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Bc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Yi:t.x=t.x-Math.floor(t.x);break;case rn:t.x=t.x<0?0:1;break;case qa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Yi:t.y=t.y-Math.floor(t.y);break;case rn:t.y=t.y<0?0:1;break;case qa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};hi.DEFAULT_IMAGE=null;hi.DEFAULT_MAPPING=Bc;hi.DEFAULT_ANISOTROPY=1;var ne=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=jt(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let T=(c+1)/2,_=(d+1)/2,A=(m+1)/2,b=(u+h)/4,v=(f+x)/4,w=(p+g)/4;return T>_&&T>A?T<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(T),s=b/i,r=v/i):_>A?_<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),i=b/s,r=w/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=v/r,s=w/r),this.set(i,s,r,e),this}let y=Math.sqrt((g-p)*(g-p)+(f-x)*(f-x)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(f-x)/y,this.z=(h-u)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this.w=jt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this.w=jt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(jt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Za=class extends ln{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Se,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ne(0,0,t,e),this.scissorTest=!1,this.viewport=new ne(0,0,t,e),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new hi({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Se,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Os(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ai=class extends Za{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},_r=class extends hi{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=ue,this.minFilter=ue,this.wrapR=rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Bs=class extends hi{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=ue,this.minFilter=ue,this.wrapR=rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ae=class n{static{this.prototype.isMatrix4=!0}constructor(t,e,i,s,r,a,o,l,c,u,f,h,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,u,f,h,d,p,x,g)}set(t,e,i,s,r,a,o,l,c,u,f,h,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=u,m[10]=f,m[14]=h,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/Ms.setFromMatrixColumn(t,0).length(),r=1/Ms.setFromMatrixColumn(t,1).length(),a=1/Ms.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let h=a*u,d=a*f,p=o*u,x=o*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=h-x*c,e[9]=-o*l,e[2]=x-h*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){let h=l*u,d=l*f,p=c*u,x=c*f;e[0]=h+x*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=d*o-p,e[6]=x+h*o,e[10]=a*l}else if(t.order==="ZXY"){let h=l*u,d=l*f,p=c*u,x=c*f;e[0]=h-x*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*u,e[9]=x-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let h=a*u,d=a*f,p=o*u,x=o*f;e[0]=l*u,e[4]=p*c-d,e[8]=h*c+x,e[1]=l*f,e[5]=x*c+h,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let h=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*u,e[4]=x-h*f,e[8]=p*f+d,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=d*f+p,e[10]=h-x*f}else if(t.order==="XZY"){let h=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+x,e[5]=a*u,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*u,e[10]=x*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Tp,t,Ap)}lookAt(t,e,i){let s=this.elements;return gi.subVectors(t,e),gi.lengthSq()===0&&(gi.z=1),gi.normalize(),On.crossVectors(i,gi),On.lengthSq()===0&&(Math.abs(i.z)===1?gi.x+=1e-4:gi.z+=1e-4,gi.normalize(),On.crossVectors(i,gi)),On.normalize(),ha.crossVectors(gi,On),s[0]=On.x,s[4]=ha.x,s[8]=gi.x,s[1]=On.y,s[5]=ha.y,s[9]=gi.y,s[2]=On.z,s[6]=ha.z,s[10]=gi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],f=i[5],h=i[9],d=i[13],p=i[2],x=i[6],g=i[10],m=i[14],y=i[3],T=i[7],_=i[11],A=i[15],b=s[0],v=s[4],w=s[8],P=s[12],R=s[1],N=s[5],U=s[9],I=s[13],O=s[2],z=s[6],k=s[10],B=s[14],j=s[3],W=s[7],X=s[11],Q=s[15];return r[0]=a*b+o*R+l*O+c*j,r[4]=a*v+o*N+l*z+c*W,r[8]=a*w+o*U+l*k+c*X,r[12]=a*P+o*I+l*B+c*Q,r[1]=u*b+f*R+h*O+d*j,r[5]=u*v+f*N+h*z+d*W,r[9]=u*w+f*U+h*k+d*X,r[13]=u*P+f*I+h*B+d*Q,r[2]=p*b+x*R+g*O+m*j,r[6]=p*v+x*N+g*z+m*W,r[10]=p*w+x*U+g*k+m*X,r[14]=p*P+x*I+g*B+m*Q,r[3]=y*b+T*R+_*O+A*j,r[7]=y*v+T*N+_*z+A*W,r[11]=y*w+T*U+_*k+A*X,r[15]=y*P+T*I+_*B+A*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15],y=l*d-c*h,T=o*d-c*f,_=o*h-l*f,A=a*d-c*u,b=a*h-l*u,v=a*f-o*u;return e*(x*y-g*T+m*_)-i*(p*y-g*A+m*b)+s*(p*T-x*A+m*v)-r*(p*_-x*b+g*v)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],u=t[10];return e*(a*u-o*c)-i*(r*u-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],y=e*o-i*a,T=e*l-s*a,_=e*c-r*a,A=i*l-s*o,b=i*c-r*o,v=s*c-r*l,w=u*x-f*p,P=u*g-h*p,R=u*m-d*p,N=f*g-h*x,U=f*m-d*x,I=h*m-d*g,O=y*I-T*U+_*N+A*R-b*P+v*w;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/O;return t[0]=(o*I-l*U+c*N)*z,t[1]=(s*U-i*I-r*N)*z,t[2]=(x*v-g*b+m*A)*z,t[3]=(h*b-f*v-d*A)*z,t[4]=(l*R-a*I-c*P)*z,t[5]=(e*I-s*R+r*P)*z,t[6]=(g*_-p*v-m*T)*z,t[7]=(u*v-h*_+d*T)*z,t[8]=(a*U-o*R+c*w)*z,t[9]=(i*R-e*U-r*w)*z,t[10]=(p*b-x*_+m*y)*z,t[11]=(f*_-u*b-d*y)*z,t[12]=(o*P-a*N-l*w)*z,t[13]=(e*N-i*P+s*w)*z,t[14]=(x*T-p*A-g*y)*z,t[15]=(u*A-f*T+h*y)*z,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,u=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+i,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,u=a+a,f=o+o,h=r*c,d=r*u,p=r*f,x=a*u,g=a*f,m=o*f,y=l*c,T=l*u,_=l*f,A=i.x,b=i.y,v=i.z;return s[0]=(1-(x+m))*A,s[1]=(d+_)*A,s[2]=(p-T)*A,s[3]=0,s[4]=(d-_)*b,s[5]=(1-(h+m))*b,s[6]=(g+y)*b,s[7]=0,s[8]=(p+T)*v,s[9]=(g-y)*v,s[10]=(1-(h+x))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Ms.set(s[0],s[1],s[2]).length(),o=Ms.set(s[4],s[5],s[6]).length(),l=Ms.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Hi.copy(this);let c=1/a,u=1/o,f=1/l;return Hi.elements[0]*=c,Hi.elements[1]*=c,Hi.elements[2]*=c,Hi.elements[4]*=u,Hi.elements[5]*=u,Hi.elements[6]*=u,Hi.elements[8]*=f,Hi.elements[9]*=f,Hi.elements[10]*=f,e.setFromRotationMatrix(Hi),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,s,r,a,o=Ai,l=!1){let c=this.elements,u=2*r/(e-t),f=2*r/(i-s),h=(e+t)/(e-t),d=(i+s)/(i-s),p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Ai)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===vr)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=Ai,l=!1){let c=this.elements,u=2/(e-t),f=2/(i-s),h=-(e+t)/(e-t),d=-(i+s)/(i-s),p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Ai)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===vr)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Ms=new D,Hi=new ae,Tp=new D(0,0,0),Ap=new D(1,1,1),On=new D,ha=new D,gi=new D,fu=new ae,pu=new Ri,zs=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],f=s[2],h=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(jt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-jt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(jt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-jt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-jt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:Ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return fu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(fu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return pu.setFromEuler(this),this.setFromQuaternion(pu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zs.DEFAULT_ORDER="XYZ";var ks=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Ep=0,mu=new D,bs=new Ri,bn=new ae,ua=new D,cr=new D,Rp=new D,Cp=new Ri,gu=new D(1,0,0),xu=new D(0,1,0),vu=new D(0,0,1),yu={type:"added"},Pp={type:"removed"},Ss={type:"childadded",child:null},Kl={type:"childremoved",child:null},Jl=!0,$l=!0,cn=class n extends ln{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ep++}),this.uuid=qr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new D,e=new zs,i=new Ri,s=new D(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ae},normalMatrix:{value:new Nt}}),this.matrix=new ae,this.matrixWorld=new ae,this.matrixAutoUpdate=Jl,this.matrixWorldAutoUpdate=$l,this.matrixWorldNeedsUpdate=!1,this.layers=new ks,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return bs.setFromAxisAngle(t,e),this.quaternion.multiply(bs),this}rotateOnWorldAxis(t,e){return bs.setFromAxisAngle(t,e),this.quaternion.premultiply(bs),this}rotateX(t){return this.rotateOnAxis(gu,t)}rotateY(t){return this.rotateOnAxis(xu,t)}rotateZ(t){return this.rotateOnAxis(vu,t)}translateOnAxis(t,e){return mu.copy(t).applyQuaternion(this.quaternion),this.position.add(mu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(gu,t)}translateY(t){return this.translateOnAxis(xu,t)}translateZ(t){return this.translateOnAxis(vu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(bn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ua.copy(t):ua.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),cr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bn.lookAt(cr,ua,this.up):bn.lookAt(ua,cr,this.up),this.quaternion.setFromRotationMatrix(bn),s&&(bn.extractRotation(s.matrixWorld),bs.setFromRotationMatrix(bn),this.quaternion.premultiply(bs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Dt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yu),Ss.child=t,this.dispatchEvent(Ss),Ss.child=null):Dt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Pp),Kl.child=t,this.dispatchEvent(Kl),Kl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(bn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yu),Ss.child=t,this.dispatchEvent(Ss),Ss.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,t,Rp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,Cp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),f=a(t.shapes),h=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),h.length>0&&(i.skeletons=h),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=s,i;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return an('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Jl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){an('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Jl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return an('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),$l}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){an('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),$l=t}};cn.DEFAULT_UP=new D(0,1,0);var En=class extends cn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ip={type:"move"},Gs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new En,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new En,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new En,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,i),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&h>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ip)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new En;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},Md={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vi={h:0,s:0,l:0},is={h:0,s:0,l:0};function Ql(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var ee=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=vi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=te.workingColorSpace){return this.r=t,this.g=e,this.b=i,te.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=te.workingColorSpace){if(t=yp(t,1),e=jt(e,0,1),i=jt(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Ql(a,r,t+1/3),this.g=Ql(a,r,t),this.b=Ql(a,r,t-1/3)}return te.colorSpaceToWorking(this,s),this}setStyle(t,e=vi){function i(r){r!==void 0&&parseFloat(r)<1&&Ot("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ot("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ot("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=vi){let i=Md[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Ot("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Rn(t.r),this.g=Rn(t.g),this.b=Rn(t.b),this}copyLinearToSRGB(t){return this.r=Ds(t.r),this.g=Ds(t.g),this.b=Ds(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=vi){return te.workingToColorSpace(ei.copy(this),t),Math.round(jt(ei.r*255,0,255))*65536+Math.round(jt(ei.g*255,0,255))*256+Math.round(jt(ei.b*255,0,255))}getHexString(t=vi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.workingToColorSpace(ei.copy(this),e);let i=ei.r,s=ei.g,r=ei.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=u<=.5?f/(a+o):f/(2-a-o),a){case i:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-i)/f+2;break;case r:l=(i-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=te.workingColorSpace){return te.workingToColorSpace(ei.copy(this),e),t.r=ei.r,t.g=ei.g,t.b=ei.b,t}getStyle(t=vi){te.workingToColorSpace(ei.copy(this),t);let e=ei.r,i=ei.g,s=ei.b;return t!==vi?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Vi),this.setHSL(Vi.h+t,Vi.s+e,Vi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Vi),t.getHSL(is),Vi.s===0&&(Vi.h=is.h),is.s===0&&(is.h=Vi.h);let i=ql(Vi.h,is.h,e),s=ql(Vi.s,is.s,e),r=ql(Vi.l,is.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ei=new ee;ee.NAMES=Md;var Wi=new D,Sn=new D,tc=new D,wn=new D,ws=new D,Ts=new D,_u=new D,ec=new D,ic=new D,nc=new D,sc=new ne,rc=new ne,ac=new ne,Mr=class n{constructor(t=new D,e=new D,i=new D){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Wi.subVectors(t,e),s.cross(Wi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Wi.subVectors(s,e),Sn.subVectors(i,e),tc.subVectors(t,e);let a=Wi.dot(Wi),o=Wi.dot(Sn),l=Wi.dot(tc),c=Sn.dot(Sn),u=Sn.dot(tc),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let h=1/f,d=(c*l-o*u)*h,p=(a*u-o*l)*h;return r.set(1-d-p,p,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,wn)===null?!1:wn.x>=0&&wn.y>=0&&wn.x+wn.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,wn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,wn.x),l.addScaledVector(a,wn.y),l.addScaledVector(o,wn.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return sc.setScalar(0),rc.setScalar(0),ac.setScalar(0),sc.fromBufferAttribute(t,e),rc.fromBufferAttribute(t,i),ac.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(sc,r.x),a.addScaledVector(rc,r.y),a.addScaledVector(ac,r.z),a}static isFrontFacing(t,e,i,s){return Wi.subVectors(i,e),Sn.subVectors(t,e),Wi.cross(Sn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Wi.subVectors(this.c,this.b),Sn.subVectors(this.a,this.b),Wi.cross(Sn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;ws.subVectors(s,i),Ts.subVectors(r,i),ec.subVectors(t,i);let l=ws.dot(ec),c=Ts.dot(ec);if(l<=0&&c<=0)return e.copy(i);ic.subVectors(t,s);let u=ws.dot(ic),f=Ts.dot(ic);if(u>=0&&f<=u)return e.copy(s);let h=l*f-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),e.copy(i).addScaledVector(ws,a);nc.subVectors(t,r);let d=ws.dot(nc),p=Ts.dot(nc);if(p>=0&&d<=p)return e.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(Ts,o);let g=u*p-d*f;if(g<=0&&f-u>=0&&d-p>=0)return _u.subVectors(r,s),o=(f-u)/(f-u+(d-p)),e.copy(s).addScaledVector(_u,o);let m=1/(g+x+h);return a=x*m,o=h*m,e.copy(i).addScaledVector(ws,a).addScaledVector(Ts,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Gn=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(qi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(qi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=qi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,qi):qi.fromBufferAttribute(r,a),qi.applyMatrix4(t.matrixWorld),this.expandByPoint(qi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),da.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),da.copy(i.boundingBox)),da.applyMatrix4(t.matrixWorld),this.union(da)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,qi),qi.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(hr),fa.subVectors(this.max,hr),As.subVectors(t.a,hr),Es.subVectors(t.b,hr),Rs.subVectors(t.c,hr),!oc(Lp,As,Es,Rs,fa)))return!1;Bn.subVectors(Es,As),zn.subVectors(Rs,Es),ns.subVectors(As,Rs);let e=[0,-Bn.z,Bn.y,0,-zn.z,zn.y,0,-ns.z,ns.y,Bn.z,0,-Bn.x,zn.z,0,-zn.x,ns.z,0,-ns.x,-Bn.y,Bn.x,0,-zn.y,zn.x,0,-ns.y,ns.x,0];return oc(e,As,Es,Rs,fa)?(pa.crossVectors(Bn,zn),e=[pa.x,pa.y,pa.z],oc(e,As,Es,Rs,fa)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,qi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(qi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Tn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Tn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Tn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Tn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Tn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Tn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Tn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Tn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Tn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Tn=[new D,new D,new D,new D,new D,new D,new D,new D],qi=new D,da=new Gn,As=new D,Es=new D,Rs=new D,Bn=new D,zn=new D,ns=new D,hr=new D,fa=new D,pa=new D,ss=new D,Lp=[1,0,0,0,1,0,0,0,1];function oc(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ss.fromArray(n,r);let o=s.x*Math.abs(ss.x)+s.y*Math.abs(ss.y)+s.z*Math.abs(ss.z),l=t.dot(ss),c=e.dot(ss),u=i.dot(ss);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var Ie=new D,ma=new _t,Dp=0,Ei=class extends ln{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Dp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=gd,this.updateRanges=[],this.gpuType=Re,this.version=0,this._normalizationScale=t!==void 0?$c(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ma.fromBufferAttribute(this,e),ma.applyMatrix3(t),this.setXY(e,ma.x,ma.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):_p(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Mp(t,this.array)}};var Hs=class extends Ei{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Vs=class extends Ei{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Jt=class extends Ei{constructor(t,e,i){super(new Float32Array(t),e,i)}},Np=new Gn,ur=new D,lc=new D,os=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Np.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ur.subVectors(t,this.center);let e=ur.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(ur,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(lc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ur.copy(t.center).add(lc)),this.expandByPoint(ur.copy(t.center).sub(lc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Fp=0,Ti=new ae,cc=new cn,Cs=new D,xi=new Gn,dr=new Gn,nn=new D,ga=new D,xa=new D,Ee=class n extends ln{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Fp++}),this.uuid=qr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(gp(t)?Vs:Hs)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Nt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ti.makeRotationFromQuaternion(t),this.applyMatrix4(Ti),this}rotateX(t){return Ti.makeRotationX(t),this.applyMatrix4(Ti),this}rotateY(t){return Ti.makeRotationY(t),this.applyMatrix4(Ti),this}rotateZ(t){return Ti.makeRotationZ(t),this.applyMatrix4(Ti),this}translate(t,e,i){return Ti.makeTranslation(t,e,i),this.applyMatrix4(Ti),this}scale(t,e,i){return Ti.makeScale(t,e,i),this.applyMatrix4(Ti),this}lookAt(t){return cc.lookAt(t),cc.updateMatrix(),this.applyMatrix4(cc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Cs).negate(),this.translate(Cs.x,Cs.y,Cs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(ga.addVectors(this.boundingBox.min,xi.min),xa.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(ga),this.boundingBox.expandByPoint(xa)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Dt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new os);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let i=this.boundingSphere.center;if(xi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];dr.setFromBufferAttribute(o),this.morphTargetsRelative?(ga.addVectors(xi.min,dr.min),xa.addVectors(xi.max,dr.max),xi.expandByPoint(ga),xi.expandByPoint(xa)):(xi.expandByPoint(dr.min),xi.expandByPoint(dr.max))}xi.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)nn.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(nn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)nn.fromBufferAttribute(o,c),l&&(Cs.fromBufferAttribute(t,c),nn.add(Cs)),s=Math.max(s,i.distanceToSquared(nn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Dt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ei(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let P=0;P<i.count;P++)o[P]=new D,l[P]=new D;let u=new D,f=new D,h=new D,d=new _t,p=new _t,x=new _t,g=new D,m=new D;function y(P,R,N){c[P]=c[R]=c[N]=1,u.fromBufferAttribute(i,P),f.fromBufferAttribute(i,R),h.fromBufferAttribute(i,N),d.fromBufferAttribute(r,P),p.fromBufferAttribute(r,R),x.fromBufferAttribute(r,N),f.sub(u),h.sub(u),p.sub(d),x.sub(d);let U=1/(p.x*x.y-x.x*p.y);isFinite(U)&&(g.copy(f).multiplyScalar(x.y).addScaledVector(h,-p.y).multiplyScalar(U),m.copy(h).multiplyScalar(p.x).addScaledVector(f,-x.x).multiplyScalar(U),o[P].add(g),o[R].add(g),o[N].add(g),l[P].add(m),l[R].add(m),l[N].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let P=0,R=T.length;P<R;++P){let N=T[P],U=N.start,I=N.count;for(let O=U,z=Math.min(t.count,U+I);O<z;O+=3)y(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let _=new D,A=new D,b=new D,v=new D;function w(P){b.fromBufferAttribute(s,P),v.copy(b);let R=o[P];_.copy(R),_.sub(b.multiplyScalar(b.dot(R))).normalize(),_.lengthSq()===0&&(Math.abs(v.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(v,_).normalize()),A.crossVectors(v,R);let U=A.dot(l[P])<0?-1:1;a.setXYZW(P,_.x,_.y,_.z,U)}for(let P=0,R=i.count;P<R;++P)c[P]&&w(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Ei(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let h=0,d=i.count;h<d;h++)i.setXYZ(h,0,0,0);let s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,u=new D,f=new D;if(t)for(let h=0,d=t.count;h<d;h+=3){let p=t.getX(h+0),x=t.getX(h+1),g=t.getX(h+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,g),o.add(u),l.add(u),c.add(u),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)nn.fromBufferAttribute(t,e),nn.normalize(),t.setXYZ(e,nn.x,nn.y,nn.z)}toNonIndexed(){function t(o,l){let c=o.array,u=o.itemSize,f=o.normalized,h=new c.constructor(l.length*u),d=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*u;for(let m=0;m<u;m++)h[p++]=c[d++]}return new Ei(h,u,f)}if(this.index===null)return Ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,f=c.length;u<f;u++){let h=c[u],d=t(h,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){let d=c[f];u.push(d.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],f=r[c];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,u=a.length;c<u;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var hc=new D,Up=new D,Op=new Nt,Xi=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=hc.subVectors(i,e).cross(Up.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(hc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Op.getNormalMatrix(t),s=this.coplanarPoint(hc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Bp=0,Hn=class extends ln{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Bp++}),this.uuid=qr(),this.name="",this.type="Material",this.blending=Ks,this.side=dn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rc,this.blendDst=Cc,this.blendEquation=cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ee(0,0,0),this.blendAlpha=0,this.depthFunc=Fs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ba,this.stencilZFail=Ba,this.stencilZPass=Ba,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Ot(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ot(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ee().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Xi().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new _t().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new _t().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var An=new D,uc=new D,va=new D,ya=new D,Ws=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,An)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=An.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(An.copy(this.origin).addScaledVector(this.direction,e),An.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){uc.copy(t).add(e).multiplyScalar(.5),va.copy(e).sub(t).normalize(),ya.copy(this.origin).sub(uc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(va),o=ya.dot(this.direction),l=-ya.dot(va),c=ya.lengthSq(),u=Math.abs(1-a*a),f,h,d,p;if(u>0)if(f=a*l-o,h=a*o-l,p=r*u,f>=0)if(h>=-p)if(h<=p){let x=1/u;f*=x,h*=x,d=f*(f+a*h+2*o)+h*(a*f+h+2*l)+c}else h=r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+c;else h=-r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+c;else h<=-p?(f=Math.max(0,-(-a*r+o)),h=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c):h<=p?(f=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(f=Math.max(0,-(a*r+o)),h=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c);else h=a>0?-r:r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(uc).addScaledVector(va,h),d}intersectSphere(t,e){if(t.radius<0)return null;An.subVectors(t.center,this.origin);let i=An.dot(this.direction),s=An.dot(An)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(i=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(i=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,An)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,f=t.x-a.x,h=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,g=e.z-a.z,m=i.x-a.x,y=i.y-a.y,T=i.z-a.z,_=Math.abs(l),A=Math.abs(c),b=Math.abs(u),v,w,P,R,N,U,I,O,z,k,B,j;if(_>=A&&_>=b?(P=l,U=f,z=p,j=m,l>=0?(v=c,w=u,R=h,N=d,I=x,O=g,k=y,B=T):(v=u,w=c,R=d,N=h,I=g,O=x,k=T,B=y)):A>=b?(P=c,U=h,z=x,j=y,c>=0?(v=u,w=l,R=d,N=f,I=g,O=p,k=T,B=m):(v=l,w=u,R=f,N=d,I=p,O=g,k=m,B=T)):(P=u,U=d,z=g,j=T,u>=0?(v=l,w=c,R=f,N=h,I=p,O=x,k=m,B=y):(v=c,w=l,R=h,N=f,I=x,O=p,k=y,B=m)),P===0)return null;let W=v/P,X=w/P,Q=1/P,ct=R-W*U,Et=N-X*U,Y=I-W*z,st=O-X*z,vt=k-W*j,bt=B-X*j,rt=vt*st-bt*Y,Lt=ct*bt-Et*vt,le=Y*Et-st*ct;if(s){if(rt<0||Lt<0||le<0)return null}else if((rt<0||Lt<0||le<0)&&(rt>0||Lt>0||le>0))return null;let Rt=rt+Lt+le;if(Rt===0)return null;let Zt=Q*(rt*U+Lt*z+le*j);return(Rt>0?Zt<0:Zt>0)?null:this.at(Zt/Rt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ka=class extends Hn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zs,this.combine=Pc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Mu=new ae,rs=new Ws,_a=new os,bu=new D,Ma=new D,ba=new D,Sa=new D,Su=new D,wu=new D,Tu=new D,wa=new _t,Ta=new _t,Aa=new _t,dc=new ne,Ea=new ne,Au=new D,Ra=new D,Ye=class extends cn{constructor(t=new Ee,e=new Ka){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;i.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){Ea.setScalar(0);for(let c=0,u=a.length;c<u;c++){let f=l[c];f!==0&&(dc.fromBufferAttribute(a[c],e),o?Ea.addScaledVector(dc,f):Ea.addScaledVector(dc.sub(i),f))}i.add(Ea)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),_a.copy(i.boundingSphere),_a.applyMatrix4(r),rs.copy(t.ray).recast(t.near),!(_a.containsPoint(rs.origin)===!1&&(rs.intersectSphere(_a,bu)===null||rs.origin.distanceToSquared(bu)>(t.far-t.near)**2))&&(Mu.copy(r).invert(),rs.copy(t.ray).applyMatrix4(Mu),!(i.boundingBox!==null&&rs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,rs)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=h.length;p<x;p++){let g=h[p],m=a[g.materialIndex],y=Math.max(g.start,d.start),T=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let _=y,A=T;_<A;_+=3){let b=o.getX(_),v=o.getX(_+1),w=o.getX(_+2);s=Ca(this,m,t,i,c,u,f,b,v,w),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=o.getX(g),T=o.getX(g+1),_=o.getX(g+2);s=Ca(this,a,t,i,c,u,f,y,T,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=h.length;p<x;p++){let g=h[p],m=a[g.materialIndex],y=Math.max(g.start,d.start),T=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let _=y,A=T;_<A;_+=3){let b=_,v=_+1,w=_+2;s=Ca(this,m,t,i,c,u,f,b,v,w),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=g,T=g+1,_=g+2;s=Ca(this,a,t,i,c,u,f,y,T,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function zp(n,t,e,i,s,r,a,o){let l;if(t.side===oi?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===dn,o),l===null)return null;Ra.copy(o),Ra.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Ra);return c<e.near||c>e.far?null:{distance:c,point:Ra.clone(),object:n}}function Ca(n,t,e,i,s,r,a,o,l,c){n.getVertexAttribute("position",o,Ma),n.getVertexAttribute("position",l,ba),n.getVertexAttribute("position",c,Sa);let u=zp(n,t,e,i,Ma,ba,Sa,Au);if(u){let f=new D;Mr.getBarycoord(Au,Ma,ba,Sa,f),s&&(n.getVertexAttribute("uv",o,wa),n.getVertexAttribute("uv",l,Ta),n.getVertexAttribute("uv",c,Aa),u.uv=new _t().addScaledVector(wa,f.x).addScaledVector(Ta,f.y).addScaledVector(Aa,f.z)),r&&(n.getVertexAttribute("uv1",o,wa),n.getVertexAttribute("uv1",l,Ta),n.getVertexAttribute("uv1",c,Aa),u.uv1=new _t().addScaledVector(wa,f.x).addScaledVector(Ta,f.y).addScaledVector(Aa,f.z)),a&&(n.getVertexAttribute("normal",o,Su),n.getVertexAttribute("normal",l,wu),n.getVertexAttribute("normal",c,Tu),u.normal=new D().addScaledVector(Su,f.x).addScaledVector(wu,f.y).addScaledVector(Tu,f.z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new D,materialIndex:0};Mr.getNormal(Ma,ba,Sa,h.normal),u.face=h,u.barycoord=f}return u}var hn=class extends hi{constructor(t=null,e=1,i=1,s,r,a,o,l,c=ue,u=ue,f,h){super(null,a,o,l,c,u,s,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var as=new os,kp=new _t(.5,.5),Pa=new D,ls=class{constructor(t=new Xi,e=new Xi,i=new Xi,s=new Xi,r=new Xi,a=new Xi){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ai,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],f=r[5],h=r[6],d=r[7],p=r[8],x=r[9],g=r[10],m=r[11],y=r[12],T=r[13],_=r[14],A=r[15];if(s[0].setComponents(c-a,d-u,m-p,A-y).normalize(),s[1].setComponents(c+a,d+u,m+p,A+y).normalize(),s[2].setComponents(c+o,d+f,m+x,A+T).normalize(),s[3].setComponents(c-o,d-f,m-x,A-T).normalize(),i)s[4].setComponents(l,h,g,_).normalize(),s[5].setComponents(c-l,d-h,m-g,A-_).normalize();else if(s[4].setComponents(c-l,d-h,m-g,A-_).normalize(),e===Ai)s[5].setComponents(c+l,d+h,m+g,A+_).normalize();else if(e===vr)s[5].setComponents(l,h,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),as.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),as.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(as)}intersectsSprite(t){as.center.set(0,0,0);let e=kp.distanceTo(t.center);return as.radius=.7071067811865476+e,as.applyMatrix4(t.matrixWorld),this.intersectsSphere(as)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(Pa.x=s.normal.x>0?t.max.x:t.min.x,Pa.y=s.normal.y>0?t.max.y:t.min.y,Pa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Pa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Eu=new ae,Ja=class n{constructor(){this.coordinateSystem=Ai,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Eu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new ls),i[s].setFromProjectionMatrix(Eu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new ls),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new n().copy(this)}};var $a=class extends Hn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ru=new ae,_c=new Ws,Ia=new os,La=new D,br=class extends cn{constructor(t=new Ee,e=new $a){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ia.copy(i.boundingSphere),Ia.applyMatrix4(s),Ia.radius+=r,t.ray.intersectsSphere(Ia)===!1)return;Ru.copy(s).invert(),_c.copy(t.ray).applyMatrix4(Ru);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=i.index,f=i.attributes.position;if(c!==null){let h=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=h,x=d;p<x;p++){let g=c.getX(p);La.fromBufferAttribute(f,g),Cu(La,g,l,s,t,e,this)}}else{let h=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let p=h,x=d;p<x;p++)La.fromBufferAttribute(f,p),Cu(La,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Cu(n,t,e,i,s,r,a){let o=_c.distanceSqToPoint(n);if(o<e){let l=new D;_c.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Sr=class extends hi{constructor(t=[],e=Cn,i,s,r,a,o,l,c,u){super(t,e,i,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Ci=class extends hi{constructor(t,e,i=Ki,s,r,a,o=ue,l=ue,c,u=on,f=1){if(u!==on&&u!==pn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:f};super(h,s,r,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Os(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},wr=class extends Ci{constructor(t,e=Ki,i=Cn,s,r,a=ue,o=ue,l,c=on){let u={width:t,height:t,depth:1},f=[u,u,u,u,u,u];super(t,t,e,i,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Tr=class extends hi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Vn=class n extends Ee{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],f=[],h=0,d=0;p("z","y","x",-1,-1,i,e,t,a,r,0),p("z","y","x",1,-1,i,e,-t,a,r,1),p("x","z","y",1,1,t,i,e,s,a,2),p("x","z","y",1,-1,t,i,-e,s,a,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(u,3)),this.setAttribute("uv",new Jt(f,2));function p(x,g,m,y,T,_,A,b,v,w,P){let R=_/v,N=A/w,U=_/2,I=A/2,O=b/2,z=v+1,k=w+1,B=0,j=0,W=new D;for(let X=0;X<k;X++){let Q=X*N-I;for(let ct=0;ct<z;ct++){let Et=ct*R-U;W[x]=Et*y,W[g]=Q*T,W[m]=O,c.push(W.x,W.y,W.z),W[x]=0,W[g]=0,W[m]=b>0?1:-1,u.push(W.x,W.y,W.z),f.push(ct/v),f.push(1-X/w),B+=1}}for(let X=0;X<w;X++)for(let Q=0;Q<v;Q++){let ct=h+Q+z*X,Et=h+Q+z*(X+1),Y=h+(Q+1)+z*(X+1),st=h+(Q+1)+z*X;l.push(ct,Et,st),l.push(Et,Y,st),j+=6}o.addGroup(d,j,P),d+=j,h+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Ar=class n extends Ee{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let u=[],f=[],h=[],d=[],p=0,x=[],g=i/2,m=0;y(),a===!1&&(t>0&&T(!0),e>0&&T(!1)),this.setIndex(u),this.setAttribute("position",new Jt(f,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(d,2));function y(){let _=new D,A=new D,b=0,v=(e-t)/i;for(let w=0;w<=r;w++){let P=[],R=w/r,N=R*(e-t)+t;for(let U=0;U<=s;U++){let I=U/s,O=I*l+o,z=Math.sin(O),k=Math.cos(O);A.x=N*z,A.y=-R*i+g,A.z=N*k,f.push(A.x,A.y,A.z),_.set(z,v,k).normalize(),h.push(_.x,_.y,_.z),d.push(I,1-R),P.push(p++)}x.push(P)}for(let w=0;w<s;w++)for(let P=0;P<r;P++){let R=x[P][w],N=x[P+1][w],U=x[P+1][w+1],I=x[P][w+1];(t>0||P!==0)&&(u.push(R,N,I),b+=3),(e>0||P!==r-1)&&(u.push(N,U,I),b+=3)}c.addGroup(m,b,0),m+=b}function T(_){let A=p,b=new _t,v=new D,w=0,P=_===!0?t:e,R=_===!0?1:-1;for(let U=1;U<=s;U++)f.push(0,g*R,0),h.push(0,R,0),d.push(.5,.5),p++;let N=p;for(let U=0;U<=s;U++){let O=U/s*l+o,z=Math.cos(O),k=Math.sin(O);v.x=P*k,v.y=g*R,v.z=P*z,f.push(v.x,v.y,v.z),h.push(0,R,0),b.x=z*.5+.5,b.y=k*.5*R+.5,d.push(b.x,b.y),p++}for(let U=0;U<s;U++){let I=A+U,O=N+U;_===!0?u.push(O,O+1,I):u.push(O+1,O,I),w+=3}c.addGroup(m,w,_===!0?1:2),m+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Pi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ot("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let u=i[s],h=i[s+1]-u,d=(a-u)/h;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new _t:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new D,s=[],r=[],a=[],o=new D,l=new ae;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),f=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=c&&(c=u,i.set(1,0,0)),f<=c&&(c=f,i.set(0,1,0)),h<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(jt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(jt(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Er=class extends Pi{constructor(t=0,e=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new _t){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=l-this.aX,d=c-this.aY;l=h*u-d*f+this.aX,c=h*f+d*u+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Qa=class extends Er{constructor(t,e,i,s,r,a){super(t,e,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Qc(){let n=0,t=0,e=0,i=0;function s(r,a,o,l){n=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,u,f){let h=(a-r)/c-(o-r)/(c+u)+(o-a)/u,d=(o-a)/u-(l-a)/(u+f)+(l-o)/f;h*=u,d*=u,s(a,o,h,d)},calc:function(r){let a=r*r,o=a*r;return n+t*r+e*a+i*o}}}var Pu=new D,Iu=new D,fc=new Qc,pc=new Qc,mc=new Qc,qs=class extends Pi{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new D){let i=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,u;this.closed||o>0?c=s[(o-1)%r]:(Iu.subVectors(s[0],s[1]).add(s[0]),c=Iu);let f=s[o%r],h=s[(o+1)%r];if(this.closed||o+2<r?u=s[(o+2)%r]:(Pu.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Pu),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(h),d),g=Math.pow(h.distanceToSquared(u),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),fc.initNonuniformCatmullRom(c.x,f.x,h.x,u.x,p,x,g),pc.initNonuniformCatmullRom(c.y,f.y,h.y,u.y,p,x,g),mc.initNonuniformCatmullRom(c.z,f.z,h.z,u.z,p,x,g)}else this.curveType==="catmullrom"&&(fc.initCatmullRom(c.x,f.x,h.x,u.x,this.tension),pc.initCatmullRom(c.y,f.y,h.y,u.y,this.tension),mc.initCatmullRom(c.z,f.z,h.z,u.z,this.tension));return i.set(fc.calc(l),pc.calc(l),mc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Lu(n,t,e,i,s){let r=(i-t)*.5,a=(s-e)*.5,o=n*n,l=n*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*n+e}function Gp(n,t){let e=1-n;return e*e*t}function Hp(n,t){return 2*(1-n)*n*t}function Vp(n,t){return n*n*t}function fr(n,t,e,i){return Gp(n,t)+Hp(n,e)+Vp(n,i)}function Wp(n,t){let e=1-n;return e*e*e*t}function qp(n,t){let e=1-n;return 3*e*e*n*t}function Xp(n,t){return 3*(1-n)*n*n*t}function Yp(n,t){return n*n*n*t}function pr(n,t,e,i,s){return Wp(n,t)+qp(n,e)+Xp(n,i)+Yp(n,s)}var to=class extends Pi{constructor(t=new _t,e=new _t,i=new _t,s=new _t){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new _t){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(pr(t,s.x,r.x,a.x,o.x),pr(t,s.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},eo=class extends Pi{constructor(t=new D,e=new D,i=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new D){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(pr(t,s.x,r.x,a.x,o.x),pr(t,s.y,r.y,a.y,o.y),pr(t,s.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},io=class extends Pi{constructor(t=new _t,e=new _t){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new _t){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new _t){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},no=class extends Pi{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},so=class extends Pi{constructor(t=new _t,e=new _t,i=new _t){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new _t){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(fr(t,s.x,r.x,a.x),fr(t,s.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Rr=class extends Pi{constructor(t=new D,e=new D,i=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new D){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(fr(t,s.x,r.x,a.x),fr(t,s.y,r.y,a.y),fr(t,s.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Xs=class extends Pi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new _t){let i=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],u=s[a>s.length-2?s.length-1:a+1],f=s[a>s.length-3?s.length-1:a+2];return i.set(Lu(o,l.x,c.x,u.x,f.x),Lu(o,l.y,c.y,u.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new _t().fromArray(s))}return this}},jp=Object.freeze({__proto__:null,ArcCurve:Qa,CatmullRomCurve3:qs,CubicBezierCurve:to,CubicBezierCurve3:eo,EllipseCurve:Er,LineCurve:io,LineCurve3:no,QuadraticBezierCurve:so,QuadraticBezierCurve3:Rr,SplineCurve:Xs});var Cr=class n extends Ee{constructor(t=[new _t(0,-.5),new _t(.5,0),new _t(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=jt(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],u=1/e,f=new D,h=new _t,d=new D,p=new D,x=new D,g=0,m=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,d.x=m*1,d.y=-g,d.z=m*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,d.x=m*1,d.y=-g,d.z=m*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(p)}for(let y=0;y<=e;y++){let T=i+y*u*s,_=Math.sin(T),A=Math.cos(T);for(let b=0;b<=t.length-1;b++){f.x=t[b].x*_,f.y=t[b].y,f.z=t[b].x*A,a.push(f.x,f.y,f.z),h.x=y/e,h.y=b/(t.length-1),o.push(h.x,h.y);let v=l[3*b+0]*_,w=l[3*b+1],P=l[3*b+0]*A;c.push(v,w,P)}}for(let y=0;y<e;y++)for(let T=0;T<t.length-1;T++){let _=T+y*t.length,A=_,b=_+t.length,v=_+t.length+1,w=_+1;r.push(A,b,w),r.push(v,w,b)}this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("uv",new Jt(o,2)),this.setAttribute("normal",new Jt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.points,t.segments,t.phiStart,t.phiLength)}};var Pr=class n extends Ee{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,u=l+1,f=t/o,h=e/l,d=[],p=[],x=[],g=[];for(let m=0;m<u;m++){let y=m*h-a;for(let T=0;T<c;T++){let _=T*f-r;p.push(_,-y,0),x.push(0,0,1),g.push(T/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let T=y+c*m,_=y+c*(m+1),A=y+1+c*(m+1),b=y+1+c*m;d.push(T,_,b),d.push(_,A,b)}this.setIndex(d),this.setAttribute("position",new Jt(p,3)),this.setAttribute("normal",new Jt(x,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var Ir=class n extends Ee{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,u=[],f=new D,h=new D,d=[],p=[],x=[],g=[];for(let m=0;m<=i;m++){let y=[],T=m/i,_=a+T*o,A=t*Math.cos(_),b=Math.sqrt(t*t-A*A),v=0;m===0&&a===0?v=.5/e:m===i&&l===Math.PI&&(v=-.5/e);for(let w=0;w<=e;w++){let P=w/e,R=s+P*r;f.x=-b*Math.cos(R),f.y=A,f.z=b*Math.sin(R),p.push(f.x,f.y,f.z),h.copy(f).normalize(),x.push(h.x,h.y,h.z),g.push(P+v,1-T),y.push(c++)}u.push(y)}for(let m=0;m<i;m++)for(let y=0;y<e;y++){let T=u[m][y+1],_=u[m][y],A=u[m+1][y],b=u[m+1][y+1];(m!==0||a>0)&&d.push(T,_,b),(m!==i-1||l<Math.PI)&&d.push(_,A,b)}this.setIndex(d),this.setAttribute("position",new Jt(p,3)),this.setAttribute("normal",new Jt(x,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ys=class n extends Ee{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],u=[],f=[],h=new D,d=new D,p=new D;for(let x=0;x<=i;x++){let g=a+x/i*o;for(let m=0;m<=s;m++){let y=m/s*r;d.x=(t+e*Math.cos(g))*Math.cos(y),d.y=(t+e*Math.cos(g))*Math.sin(y),d.z=e*Math.sin(g),c.push(d.x,d.y,d.z),h.x=t*Math.cos(y),h.y=t*Math.sin(y),p.subVectors(d,h).normalize(),u.push(p.x,p.y,p.z),f.push(m/s),f.push(x/i)}}for(let x=1;x<=i;x++)for(let g=1;g<=s;g++){let m=(s+1)*x+g-1,y=(s+1)*(x-1)+g-1,T=(s+1)*(x-1)+g,_=(s+1)*x+g;l.push(m,y,_),l.push(y,T,_)}this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(u,3)),this.setAttribute("uv",new Jt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var Lr=class n extends Ee{constructor(t=new Rr(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new D,l=new D,c=new _t,u=new D,f=[],h=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Jt(f,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(d,2));function x(){for(let T=0;T<e;T++)g(T);g(r===!1?e:0),y(),m()}function g(T){u=t.getPointAt(T/e,u);let _=a.normals[T],A=a.binormals[T];for(let b=0;b<=s;b++){let v=b/s*Math.PI*2,w=Math.sin(v),P=-Math.cos(v);l.x=P*_.x+w*A.x,l.y=P*_.y+w*A.y,l.z=P*_.z+w*A.z,l.normalize(),h.push(l.x,l.y,l.z),o.x=u.x+i*l.x,o.y=u.y+i*l.y,o.z=u.z+i*l.z,f.push(o.x,o.y,o.z)}}function m(){for(let T=1;T<=e;T++)for(let _=1;_<=s;_++){let A=(s+1)*(T-1)+(_-1),b=(s+1)*T+(_-1),v=(s+1)*T+_,w=(s+1)*(T-1)+_;p.push(A,b,w),p.push(b,v,w)}}function y(){for(let T=0;T<=e;T++)for(let _=0;_<=s;_++)c.x=T/e,c.y=_/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new jp[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function us(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(Du(s))s.isRenderTargetTexture?(Ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Du(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function ii(n){let t={};for(let e=0;e<n.length;e++){let i=us(n[e]);for(let s in i)t[s]=i[s]}return t}function Du(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Zp(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function th(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}var bd={clone:us,merge:ii},Kp=`void main() {
gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Jp=`void main() {
gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,un=class extends Hn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Kp,this.fragmentShader=Jp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=us(t.uniforms),this.uniformsGroups=Zp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new ee().setHex(s.value);break;case"v2":this.uniforms[i].value=new _t().fromArray(s.value);break;case"v3":this.uniforms[i].value=new D().fromArray(s.value);break;case"v4":this.uniforms[i].value=new ne().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Nt().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ae().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ji=class extends un{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var ro=class extends Hn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ld,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ao=class extends Hn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ps(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Da(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Wn=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},oo=class extends Wn{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:xc,endingEnd:xc}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case vc:r=t,o=2*e-i;break;case yc:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case vc:a=t,l=2*i-e;break;case yc:a=1,l=i+s[1]-s[0];break;default:a=t-1,l=e}let c=(i-e)*.5,u=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(i-e)/(s-e),x=p*p,g=x*p,m=-h*g+2*h*x-h*p,y=(1+h)*g+(-1.5-2*h)*x+(-.5+h)*p+1,T=(-1-d)*g+(1.5+d)*x+.5*p,_=d*g-d*x;for(let A=0;A!==o;++A)r[A]=m*a[u+A]+y*a[c+A]+T*a[l+A]+_*a[f+A];return r}},lo=class extends Wn{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=(i-e)/(s-e),f=1-u;for(let h=0;h!==o;++h)r[h]=a[c+h]*f+a[l+h]*u;return r}},co=class extends Wn{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ho=class extends Wn{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this.inTangents,f=this.outTangents;if(!u||!f){let p=(i-e)/(s-e),x=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*p;return r}let h=o*2,d=t-1;for(let p=0;p!==o;++p){let x=a[c+p],g=a[l+p],m=d*h+p*2,y=f[m],T=f[m+1],_=t*h+p*2,A=u[_],b=u[_+1],v=Qp(i,e,y,A,s);r[p]=Sd(v,x,T,b,g)}return r}};function Sd(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function $p(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function Qp(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=Sd(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let l=$p(r,t,e,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var yi=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ps(e,this.TimeBufferType),this.values=Ps(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Ps(t.times,Array),values:Ps(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),Da(t.settings)&&(i.settings={inTangents:Ps(t.settings.inTangents,Array),outTangents:Ps(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new co(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new lo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new oo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ho(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case mr:e=this.InterpolantFactoryMethodDiscrete;break;case Xa:e=this.InterpolantFactoryMethodLinear;break;case Oa:e=this.InterpolantFactoryMethodSmooth;break;case gc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ot("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return mr;case this.InterpolantFactoryMethodLinear:return Xa;case this.InterpolantFactoryMethodSmooth:return Oa;case this.InterpolantFactoryMethodBezier:return gc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t;Da(this.settings)&&(Nu(this.settings.inTangents,t),Nu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;Da(this.settings)&&(Fu(this.settings.inTangents,t),Fu(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Dt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Dt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Dt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Dt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&vp(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Dt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Oa,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],u=t[o+1];if(c!==u&&(o!==1||c!==t[0]))if(s)l=!0;else{let f=o*i,h=f-i,d=f+i;for(let p=0;p!==i;++p){let x=e[f+p];if(x!==e[h+p]||x!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*i,h=a*i;for(let d=0;d!==i;++d)e[h+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,Da(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Nu(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]+=t}function Fu(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}yi.prototype.ValueTypeName="";yi.prototype.TimeBufferType=Float32Array;yi.prototype.ValueBufferType=Float32Array;yi.prototype.DefaultInterpolation=Xa;var qn=class extends yi{constructor(t,e,i){super(t,e,i)}};qn.prototype.ValueTypeName="bool";qn.prototype.ValueBufferType=Array;qn.prototype.DefaultInterpolation=mr;qn.prototype.InterpolantFactoryMethodLinear=void 0;qn.prototype.InterpolantFactoryMethodSmooth=void 0;var uo=class extends yi{constructor(t,e,i,s){super(t,e,i,s)}};uo.prototype.ValueTypeName="color";var fo=class extends yi{constructor(t,e,i,s){super(t,e,i,s)}};fo.prototype.ValueTypeName="number";var po=class extends Wn{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),c=t*o;for(let u=c+o;c!==u;c+=4)Ri.slerpFlat(r,0,a,c-o,a,c,l);return r}},Dr=class extends yi{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new po(this.times,this.values,this.getValueSize(),t)}};Dr.prototype.ValueTypeName="quaternion";Dr.prototype.InterpolantFactoryMethodSmooth=void 0;var Xn=class extends yi{constructor(t,e,i){super(t,e,i)}};Xn.prototype.ValueTypeName="string";Xn.prototype.ValueBufferType=Array;Xn.prototype.DefaultInterpolation=mr;Xn.prototype.InterpolantFactoryMethodLinear=void 0;Xn.prototype.InterpolantFactoryMethodSmooth=void 0;var mo=class extends yi{constructor(t,e,i,s){super(t,e,i,s)}};mo.prototype.ValueTypeName="vector";var go=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){let f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},wd=new go,xo=class{constructor(t){this.manager=t!==void 0?t:wd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};xo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Na=new D,Fa=new Ri,sn=new D,Zi=class extends cn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ae,this.projectionMatrix=new ae,this.projectionMatrixInverse=new ae,this.coordinateSystem=Ai,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Na,Fa,sn),sn.x===1&&sn.y===1&&sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Na,Fa,sn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let s=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(Na,Fa,sn),sn.x===1&&sn.y===1&&sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Na,Fa,sn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},kn=new D,Uu=new _t,Ou=new _t,ri=class extends Zi{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ya*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ya*2*Math.atan(Math.tan(Wl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(kn.x,kn.y).multiplyScalar(-t/kn.z),kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(kn.x,kn.y).multiplyScalar(-t/kn.z)}getViewSize(t,e){return this.getViewBounds(t,Uu,Ou),e.subVectors(Ou,Uu)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wl*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var vo=class extends Zi{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Is=-90,Ls=1,js=class extends cn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ri(Is,Ls,t,e);s.layers=this.layers,this.add(s);let r=new ri(Is,Ls,t,e);r.layers=this.layers,this.add(r);let a=new ri(Is,Ls,t,e);a.layers=this.layers,this.add(a);let o=new ri(Is,Ls,t,e);o.layers=this.layers,this.add(o);let l=new ri(Is,Ls,t,e);l.layers=this.layers,this.add(l);let c=new ri(Is,Ls,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Ai)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===vr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(f,h,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},yo=class extends ri{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var eh="\\[\\]\\.:\\/",tm=new RegExp("["+eh+"]","g"),ih="[^"+eh+"]",em="[^"+eh.replace("\\.","")+"]",im=/((?:WC+[\/:])*)/.source.replace("WC",ih),nm=/(WCOD+)?/.source.replace("WCOD",em),sm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ih),rm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ih),am=new RegExp("^"+im+nm+sm+rm+"$"),om=["material","materials","bones","map"],Ua=["__proto__","constructor","prototype"],Mc=class{constructor(t,e,i){let s=i||xe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},xe=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(tm,"")}static parseTrackName(t){let e=am.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);om.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ua.includes(i)||Ua.includes(e.objectIndex)||Ua.includes(s)||Ua.includes(r)){Dt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Dt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Dt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Dt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};xe.Composite=Mc;xe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};xe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};xe.prototype.GetterByBindingType=[xe.prototype._getValue_direct,xe.prototype._getValue_array,xe.prototype._getValue_arrayElement,xe.prototype._getValue_toArray];xe.prototype.SetterByBindingTypeAndVersioning=[[xe.prototype._setValue_direct,xe.prototype._setValue_direct_setNeedsUpdate,xe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[xe.prototype._setValue_array,xe.prototype._setValue_array_setNeedsUpdate,xe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[xe.prototype._setValue_arrayElement,xe.prototype._setValue_arrayElement_setNeedsUpdate,xe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[xe.prototype._setValue_fromArray,xe.prototype._setValue_fromArray_setNeedsUpdate,xe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var y2=new Float32Array(1);var Bu=new ae,Nr=class{constructor(t,e,i=0,s=1/0){this.ray=new Ws(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new ks,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Dt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Bu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Bu),this}intersectObject(t,e=!0,i=[]){return bc(t,this,i,e),i.sort(zu),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)bc(t[s],this,i,e);return i.sort(zu),i}};function zu(n,t){return n.distance-t.distance}function bc(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,o=r.length;a<o;a++)bc(r[a],t,e,!0)}}var Sc=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};function nh(n,t,e,i){let s=lm(i);switch(e){case Wc:return n*t;case Xc:return n*t/s.components*s.byteLength;case To:return n*t/s.components*s.byteLength;case jn:return n*t*2/s.components*s.byteLength;case Ao:return n*t*2/s.components*s.byteLength;case qc:return n*t*3/s.components*s.byteLength;case ke:return n*t*4/s.components*s.byteLength;case Eo:return n*t*4/s.components*s.byteLength;case zr:case kr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Gr:case Hr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Co:case Io:return Math.max(n,16)*Math.max(t,8)/4;case Ro:case Po:return Math.max(n,8)*Math.max(t,8)/2;case Lo:case Do:case Fo:case Uo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case No:case Vr:case Oo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Bo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case zo:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case ko:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Go:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ho:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Vo:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Wo:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case qo:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Xo:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case jo:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Zo:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Ko:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Jo:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case $o:case Qo:case tl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case el:case il:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Wr:case nl:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function lm(n){switch(n){case li:case kc:return{byteLength:1,components:1};case Js:case Gc:case ze:return{byteLength:2,components:1};case So:case wo:return{byteLength:2,components:4};case Ki:case bo:case Re:return{byteLength:4,components:1};case Hc:case Vc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Xd(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function xm(n){let t=new WeakMap;function e(l,c){let u=l.array,f=l.usage,h=u.byteLength,d=n.createBuffer();n.bindBuffer(c,d),n.bufferData(c,u,f),l.onUploadCallback();let p;if(u instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=n.HALF_FLOAT;else if(u instanceof Uint16Array)p=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=n.SHORT;else if(u instanceof Uint32Array)p=n.UNSIGNED_INT;else if(u instanceof Int32Array)p=n.INT;else if(u instanceof Int8Array)p=n.BYTE;else if(u instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:d,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:h}}function i(l,c,u){let f=c.array,h=c.updateRanges;if(n.bindBuffer(u,l),h.length===0)n.bufferSubData(u,0,f);else{h.sort(s);let d=0;for(let p=1;p<h.length;p++){let x=h[d],g=h[p];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++d,h[d]=g)}h.length=d+1;for(let p=0,x=h.length;p<x;p++){let g=h[p];n.bufferSubData(u,g.start*f.BYTES_PER_ELEMENT,f,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(n.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=t.get(l);(!f||f.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let u=t.get(l);if(u===void 0)t.set(l,e(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,l,c),u.version=l.version}}return{get:r,remove:a,update:o}}var vm=`#ifdef USE_ALPHAHASH
if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ym=`#ifdef USE_ALPHAHASH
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
#endif`,_m=`#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mm=`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,bm=`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
if ( diffuseColor.a == 0.0 ) discard;
#else
if ( diffuseColor.a < alphaTest ) discard;
#endif
#endif`,Sm=`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,wm=`#ifdef USE_AOMAP
float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
#if defined( STANDARD )
reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
#else
reflectedLight.indirectDiffuse *= ambientOcclusion;
#endif
#if defined( USE_CLEARCOAT )
clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
#endif
#if defined( USE_SHEEN )
sheenSpecularIndirect *= ambientOcclusion;
#endif
#if defined( STANDARD )
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
#endif
#endif`,Tm=`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,Am=`#ifdef USE_BATCHING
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
#endif`,Em=`#ifdef USE_BATCHING
mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Rm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
vPosition = vec3( position );
#endif`,Cm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif`,Pm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Im=`#ifdef USE_IRIDESCENCE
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
#endif`,Lm=`#ifdef USE_BUMPMAP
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
#endif`,Dm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Nm=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fm=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
#endif`,Um=`#if NUM_CLIPPING_PLANES > 0
vClipPosition = - mvPosition.xyz;
#endif`,Om=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
diffuseColor *= vColor;
#endif`,Bm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
varying vec4 vColor;
#endif`,zm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
varying vec4 vColor;
#endif`,km=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Gm=`#define PI 3.141592653589793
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
} // validated`,Hm=`vec3 transformedNormal = objectNormal;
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
#endif`,Vm=`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,Wm=`#ifdef USE_DISPLACEMENTMAP
transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,qm=`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor = sRGBTransferEOTF( emissiveColor );
#endif
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Xm=`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,Ym="gl_FragColor = linearToOutputTexel( gl_FragColor );",jm=`vec4 LinearTransferOETF( in vec4 value ) {
return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Zm=`#ifdef USE_ENVMAP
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
#endif`,Km=`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform mat3 envMapRotation;
uniform samplerCube envMap;
#ifdef ENVMAP_TYPE_PMREM
float roughnessToMip( const in float roughness ) {
float r = clamp( roughness, 0.0, 1.0 );
return ENVMAP_MAX_LOD * r * ( 2.0 - r );
}
#endif
#endif`,Jm=`#ifdef USE_ENVMAP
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
#endif`,$m=`#ifdef USE_ENVMAP
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS

varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,Qm=`#ifdef USE_ENVMAP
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
#endif`,t0=`#ifdef USE_FOG
vFogDepth = - mvPosition.z;
#endif`,e0=`#ifdef USE_FOG
varying float vFogDepth;
#endif`,i0=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
#else
float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
#endif
gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,n0=`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,s0=`#ifdef USE_GRADIENTMAP
uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
float dotNL = dot( normal, lightDirection );
vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
#ifdef USE_GRADIENTMAP
return vec3( textureLod( gradientMap, coord, 0.0 ).r );
#else
vec2 fw = fwidth( coord ) * 0.5;
return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
#endif
}`,r0=`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,a0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,o0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,l0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
float alpha = pow2( roughness );
float t = 2.0 * alpha / ( 1.0 + alpha );
float dotRL = dot( radianceVec, hemiLight.direction );
float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
#if ( NUM_HEMI_LIGHTS > 0 )
vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
#pragma unroll_loop_start
for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
}
#pragma unroll_loop_end
#endif
return radiance;
}
#include <lightprobes_pars_fragment>`,c0=`#ifdef USE_ANISOTROPY
vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
vec3 bentNormal = cross( bitangent, viewDir );
bentNormal = normalize( cross( bentNormal, bitangent ) );
return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
}
#endif
#ifdef USE_ENVMAP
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
return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
#else
return vec3( 0.0 );
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
#ifdef ENVMAP_TYPE_PMREM
return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
#else
return vec3( 0.0 );
#endif
}
#endif
#endif
#endif`,h0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,u0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,d0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,f0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,p0=`PhysicalMaterial material;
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
#endif`,m0=`uniform sampler2D dfgLUT;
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
vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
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
vec4 t1 = textureLod( ltc_1, uv, 0.0 );
vec4 t2 = textureLod( ltc_2, uv, 0.0 );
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
vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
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
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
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
vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
indirectSpecular *= sheenEnergyComp;
#endif
reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
vec3 a = 2.0404 * albedo - 0.3324;
vec3 b = - 4.7951 * albedo + 0.6417;
vec3 c = 2.7552 * albedo + 0.6903;
return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,g0=`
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
material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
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
vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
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
if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
}
#pragma unroll_loop_end
#endif
#endif
#if defined( RE_IndirectSpecular )
#ifdef USE_ANISOTROPY
vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
#else
vec3 radianceNormal = geometryNormal;
#endif
vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
#ifdef USE_RETROREFLECTION
radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
#endif
vec3 clearcoatRadiance = vec3( 0.0 );
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
#endif
#endif`,x0=`#if defined( RE_IndirectDiffuse )
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
irradiance += lightMapIrradiance;
#endif
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
irradiance += getIBLIrradiance( geometryNormal );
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
#endif`,v0=`#if defined( RE_IndirectDiffuse )
RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,y0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
vec3 spacing = ( probesMax - probesMin ) / probesResolution;
vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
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
vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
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
#endif`,_0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,b0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
varying float vFragDepth;
varying float vIsPerspective;
#endif`,S0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
vFragDepth = 1.0 + gl_Position.w;
vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,w0=`#ifdef USE_MAP
vec4 sampledDiffuseColor = texture2D( map, vMapUv );
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
#endif
diffuseColor *= sampledDiffuseColor;
#endif`,T0=`#ifdef USE_MAP
uniform sampler2D map;
#endif`,A0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,E0=`#if defined( USE_POINTS_UV )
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
#endif`,R0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
metalnessFactor *= texelMetalness.b;
#endif`,C0=`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,P0=`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
}
#endif`,I0=`#if defined( USE_MORPHCOLORS )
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
#endif`,L0=`#ifdef USE_MORPHNORMALS
objectNormal *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
}
#endif`,D0=`#ifdef USE_MORPHTARGETS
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
#endif`,N0=`#ifdef USE_MORPHTARGETS
transformed *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
}
#endif`,F0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,U0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,O0=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,B0=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,z0=`#ifndef FLAT_SHADED
vNormal = normalize( transformedNormal );
#ifdef USE_TANGENT
vTangent = normalize( transformedTangent );
vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
#ifdef FLIP_SIDED
vBitangent = - vBitangent;
#endif
#endif
#endif`,k0=`#ifdef USE_NORMALMAP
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
#endif`,G0=`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,H0=`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
clearcoatMapN.xy *= clearcoatNormalScale;
clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,V0=`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,W0=`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,X0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Y0=`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb *= gl_FragColor.a;
#endif`,j0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Z0=`#ifdef DITHERING
gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,K0=`#ifdef DITHERING
vec3 dithering( vec3 color ) {
float grid_position = rand( gl_FragCoord.xy );
vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
return color + dither_shift_RGB;
}
#endif`,J0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
roughnessFactor *= texelRoughness.g;
#endif`,$0=`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,Q0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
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
float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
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
float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
depth = 1.0 - depth;
#endif
shadow = step( dp, depth );
}
return mix( 1.0, shadow, shadowIntensity );
}
#endif
#endif
#endif`,tg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,eg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ig=`float getShadowMask() {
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
}`,ng=`#ifdef USE_SKINNING
mat4 boneMatX = getBoneMatrix( skinIndex.x );
mat4 boneMatY = getBoneMatrix( skinIndex.y );
mat4 boneMatZ = getBoneMatrix( skinIndex.z );
mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sg=`#ifdef USE_SKINNING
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
#endif`,rg=`#ifdef USE_SKINNING
vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
vec4 skinned = vec4( 0.0 );
skinned += boneMatX * skinVertex * skinWeight.x;
skinned += boneMatY * skinVertex * skinWeight.y;
skinned += boneMatZ * skinVertex * skinWeight.z;
skinned += boneMatW * skinVertex * skinWeight.w;
transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ag=`#ifdef USE_SKINNING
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
#endif`,og=`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
specularStrength = texelSpecular.r;
#else
specularStrength = 1.0;
#endif`,lg=`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,cg=`#if defined( TONE_MAPPING )
gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,hg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ug=`#ifdef USE_TRANSMISSION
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
#endif`,dg=`#ifdef USE_TRANSMISSION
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
#endif`,fg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,pg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,mg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
#endif`,xg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,vg=`uniform sampler2D t2D;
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
}`,yg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,_g=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
vec3 d = vec3( 2.0 * uv - 1.0, side );
return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
vec3 a = abs( direction );
int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
vec3 d = direction / max( max( a.x, a.y ), a.z );
float side = d[ axis ];
vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
float size = float( textureSize( envMap, 0 ).x );
vec2 p = uv * size - 0.5;
vec2 i = floor( p );
vec2 f = p - i;
vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
vec2 s0 = 1.0 - s1;
vec2 q = 1.0 - f;
vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
return mix(
mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
s1.y
);
}
#endif
void main() {
#ifdef ENVMAP_TYPE_PMREM
vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
#else
vec3 direction = backgroundRotation * vWorldDirection;
vec4 texColor;
if ( backgroundBlurriness > 0.0 ) {
texColor = sampleBlurred( direction );
} else {
texColor = textureCube( envMap, direction );
}
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,bg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
gl_FragColor = texColor;
gl_FragColor.a *= opacity;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Sg=`#include <common>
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
}`,wg=`#if DEPTH_PACKING == 3200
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
}`,Tg=`#define DISTANCE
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
}`,Ag=`#define DISTANCE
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
}`,Eg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
}`,Rg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
vec3 direction = normalize( vWorldDirection );
vec2 sampleUV = equirectUv( direction );
gl_FragColor = texture2D( tEquirect, sampleUV );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Cg=`uniform float scale;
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
}`,Pg=`uniform vec3 diffuse;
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
}`,Ig=`#include <common>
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
}`,Lg=`uniform vec3 diffuse;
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
}`,Dg=`#define LAMBERT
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
}`,Ng=`#define LAMBERT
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
}`,Fg=`#define MATCAP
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
}`,Ug=`#define MATCAP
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
}`,Og=`#define NORMAL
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
}`,Bg=`#define NORMAL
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
}`,zg=`#define PHONG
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
}`,kg=`#define PHONG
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
}`,Gg=`#define STANDARD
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
}`,Hg=`#define STANDARD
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
}`,Vg=`#define TOON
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
}`,Wg=`#define TOON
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
}`,qg=`uniform float size;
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
}`,Xg=`uniform vec3 diffuse;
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
}`,Yg=`#include <common>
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
}`,jg=`uniform vec3 color;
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
}`,Zg=`uniform float rotation;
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
}`,Kg=`uniform vec3 diffuse;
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
}`,Yt={alphahash_fragment:vm,alphahash_pars_fragment:ym,alphamap_fragment:_m,alphamap_pars_fragment:Mm,alphatest_fragment:bm,alphatest_pars_fragment:Sm,aomap_fragment:wm,aomap_pars_fragment:Tm,batching_pars_vertex:Am,batching_vertex:Em,begin_vertex:Rm,beginnormal_vertex:Cm,bsdfs:Pm,iridescence_fragment:Im,bumpmap_pars_fragment:Lm,clipping_planes_fragment:Dm,clipping_planes_pars_fragment:Nm,clipping_planes_pars_vertex:Fm,clipping_planes_vertex:Um,color_fragment:Om,color_pars_fragment:Bm,color_pars_vertex:zm,color_vertex:km,common:Gm,defaultnormal_vertex:Hm,displacementmap_pars_vertex:Vm,displacementmap_vertex:Wm,emissivemap_fragment:qm,emissivemap_pars_fragment:Xm,colorspace_fragment:Ym,colorspace_pars_fragment:jm,envmap_fragment:Zm,envmap_common_pars_fragment:Km,envmap_pars_fragment:Jm,envmap_pars_vertex:$m,envmap_physical_pars_fragment:c0,envmap_vertex:Qm,fog_vertex:t0,fog_pars_vertex:e0,fog_fragment:i0,fog_pars_fragment:n0,gradientmap_pars_fragment:s0,lightmap_pars_fragment:r0,lights_lambert_fragment:a0,lights_lambert_pars_fragment:o0,lights_pars_begin:l0,lights_toon_fragment:h0,lights_toon_pars_fragment:u0,lights_phong_fragment:d0,lights_phong_pars_fragment:f0,lights_physical_fragment:p0,lights_physical_pars_fragment:m0,lights_fragment_begin:g0,lights_fragment_maps:x0,lights_fragment_end:v0,lightprobes_pars_fragment:y0,logdepthbuf_fragment:_0,logdepthbuf_pars_fragment:M0,logdepthbuf_pars_vertex:b0,logdepthbuf_vertex:S0,map_fragment:w0,map_pars_fragment:T0,map_particle_fragment:A0,map_particle_pars_fragment:E0,metalnessmap_fragment:R0,metalnessmap_pars_fragment:C0,morphinstance_vertex:P0,morphcolor_vertex:I0,morphnormal_vertex:L0,morphtarget_pars_vertex:D0,morphtarget_vertex:N0,normal_fragment_begin:F0,normal_fragment_maps:U0,normal_pars_fragment:O0,normal_pars_vertex:B0,normal_vertex:z0,normalmap_pars_fragment:k0,clearcoat_normal_fragment_begin:G0,clearcoat_normal_fragment_maps:H0,clearcoat_pars_fragment:V0,iridescence_pars_fragment:W0,opaque_fragment:q0,packing:X0,premultiplied_alpha_fragment:Y0,project_vertex:j0,dithering_fragment:Z0,dithering_pars_fragment:K0,roughnessmap_fragment:J0,roughnessmap_pars_fragment:$0,shadowmap_pars_fragment:Q0,shadowmap_pars_vertex:tg,shadowmap_vertex:eg,shadowmask_pars_fragment:ig,skinbase_vertex:ng,skinning_pars_vertex:sg,skinning_vertex:rg,skinnormal_vertex:ag,specularmap_fragment:og,specularmap_pars_fragment:lg,tonemapping_fragment:cg,tonemapping_pars_fragment:hg,transmission_fragment:ug,transmission_pars_fragment:dg,uv_pars_fragment:fg,uv_pars_vertex:pg,uv_vertex:mg,worldpos_vertex:gg,background_vert:xg,background_frag:vg,backgroundCube_vert:yg,backgroundCube_frag:_g,cube_vert:Mg,cube_frag:bg,depth_vert:Sg,depth_frag:wg,distance_vert:Tg,distance_frag:Ag,equirect_vert:Eg,equirect_frag:Rg,linedashed_vert:Cg,linedashed_frag:Pg,meshbasic_vert:Ig,meshbasic_frag:Lg,meshlambert_vert:Dg,meshlambert_frag:Ng,meshmatcap_vert:Fg,meshmatcap_frag:Ug,meshnormal_vert:Og,meshnormal_frag:Bg,meshphong_vert:zg,meshphong_frag:kg,meshphysical_vert:Gg,meshphysical_frag:Hg,meshtoon_vert:Vg,meshtoon_frag:Wg,points_vert:qg,points_frag:Xg,shadow_vert:Yg,shadow_frag:jg,sprite_vert:Zg,sprite_frag:Kg},jr=class extends ai{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Sr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
`},s=new Vn(5,5,5),r=new un({name:"CubemapFromEquirect",uniforms:us(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:oi,blending:Li});r.uniforms.tEquirect.value=e;let a=new Ye(s,r),o=e.minFilter;return e.minFilter===Di&&(e.minFilter=Se),new js(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},ol=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new js(1,10,null),this._boxMesh=new Ye(new Vn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===Cn||t.mapping===Yn?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ad(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Td(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ad(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Td(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ll(n,t,e){return new jr(n,{minFilter:Di,generateMipmaps:t,type:ze,colorSpace:gr,depthBuffer:e})}function Qs(n,t,e){return new un({name:n,uniforms:t,vertexShader:Yt.cube_vert,fragmentShader:e,side:oi,blending:Li,depthTest:!1,depthWrite:!1})}function Td(n){return Qs(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
`)}function Ad(n){return Qs(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

varying vec3 vWorldDirection;

uniform samplerCube envMap;
uniform float flipEnvMap;

void main() {

gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

}
`)}var Jg=256,Ed=256,$g=512,ah=class{constructor(t){this._cubeMapGenerator=new ol(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(sl(6/r),16),Jg),o=Math.min(2*a,Ed),l=2/o,c=2/a,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=ll(a,!1,!1),i.texture.minFilter=Se);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Qg());let h=this._blurMaterial.uniforms;return h.envMap.value=f.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(f.width/o),h.sourceSize.value=o,h.radius.value=a>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Cn||t.mapping===Yn?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(sl(s),Ed),$g);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ll(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Qg(){return Qs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

#include <common>

uniform samplerCube envMap;
uniform float falloff;
uniform float level;
uniform int sourceSize;
uniform int radius;

varying vec3 vWorldDirection;

// The texels of a cube map get smaller towards the edges of a face.
// Taps read a coarser level there, so that they do not skip texels.
vec3 sampleSource( vec3 tap ) {

vec3 a = abs( tap );

float m = max( a.x, max( a.y, a.z ) );

return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

}

void main() {

vec3 direction = normalize( vWorldDirection );
float spacing = 2.0 / float( sourceSize );
vec3 color = vec3( 0.0 );
float weightSum = 0.0;

if ( radius > 0 ) {

vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
vec3 tangent = normalize( cross( up, direction ) );
vec3 bitangent = cross( direction, tangent );

// Weight tangent-plane taps by angular Gaussian and solid angle.
// Uniform bounds prevent loop unrolling.
int radius2 = radius * radius;

for ( int i = - radius; i <= radius; i ++ ) {

int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
float ox = float( i ) * spacing;
vec3 row = direction + ox * tangent;

for ( int j = 0; j <= jMax; j ++ ) {

float oy = float( j ) * spacing;
float r2 = ox * ox + oy * oy;
float theta = atan( sqrt( r2 ) );
float invR = inversesqrt( 1.0 + r2 );
float weight = exp( falloff * theta * theta ) * invR * invR * invR;
vec3 dy = oy * bitangent;

color += weight * sampleSource( row + dy );
weightSum += weight;

// Mirrored taps share Gaussian and solid angle weights.
if ( j > 0 ) {

color += weight * sampleSource( row - dy );
weightSum += weight;

}

}

}

} else {

// Wide blurs pair every texel of the source with its antipode.
for ( int axis = 0; axis < 3; axis ++ ) {

for ( int y = 0; y < sourceSize; y ++ ) {

for ( int x = 0; x < sourceSize; x ++ ) {

vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
float r2 = dot( d, d );
float solidAngle = inversesqrt( r2 * r2 * r2 );
float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
float weight = exp( falloff * theta * theta ) * solidAngle;

color += weight * textureLod( envMap, d, level ).rgb;
weightSum += weight;

theta = PI - theta;
weight = exp( falloff * theta * theta ) * solidAngle;

color += weight * textureLod( envMap, - d, level ).rgb;
weightSum += weight;

}

}

}

}

gl_FragColor = vec4( color / weightSum, 1.0 );

}
`)}var xt={common:{diffuse:{value:new ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Nt}},envmap:{envMap:{value:null},envMapRotation:{value:new Nt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Nt},normalScale:{value:new _t(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ee(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0},uvTransform:{value:new Nt}},sprite:{diffuse:{value:new ee(16777215)},opacity:{value:1},center:{value:new _t(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}}},xn={basic:{uniforms:ii([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:ii([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new ee(0)},envMapIntensity:{value:1}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:ii([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new ee(0)},specular:{value:new ee(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:ii([xt.common,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.roughnessmap,xt.metalnessmap,xt.fog,xt.lights,{emissive:{value:new ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:ii([xt.common,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.gradientmap,xt.fog,xt.lights,{emissive:{value:new ee(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:ii([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:ii([xt.points,xt.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:ii([xt.common,xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:ii([xt.common,xt.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:ii([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:ii([xt.sprite,xt.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Nt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distance:{uniforms:ii([xt.common,xt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distance_vert,fragmentShader:Yt.distance_frag},shadow:{uniforms:ii([xt.lights,xt.fog,{color:{value:new ee(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};xn.physical={uniforms:ii([xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Nt},clearcoatNormalScale:{value:new _t(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Nt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Nt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Nt},sheen:{value:0},sheenColor:{value:new ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Nt},transmissionSamplerSize:{value:new _t},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Nt},attenuationDistance:{value:0},attenuationColor:{value:new ee(0)},specularColor:{value:new ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Nt},anisotropyVector:{value:new _t},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Nt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var rl={r:0,b:0,g:0},t1=new ae,Yd=new Nt;Yd.set(-1,0,0,0,1,0,0,0,1);function e1(n,t,e,i,s,r){let a=new ee(0),o=s===!0?0:1,l,c,u=null,f=0,h=null,d=new WeakMap,p=null;function x(A){let b=A.isScene===!0?A.background:null;if(b&&b.isTexture){let v=b.mapping;(v===Cn||v===Yn||v===Or||v===Br)&&A.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=g(A):b=t.get(b)}return b}function g(A){let b=A.background,v=d.get(A);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},d.set(A,v));let w=A.backgroundBlurriness;if(v.texture!==b||v.version!==b.pmremVersion||v.blurriness!==w){let P=b.image;if(!(P&&(b.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;p===null&&(p=new ah(n)),v.renderTarget=p.fromTexture(b,w,v.renderTarget),v.texture!==b&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),b.addEventListener("dispose",v.onTextureDispose),v.texture=b),v.version=b.pmremVersion,v.blurriness=w}return v.renderTarget.texture}function m(A){let b=!1,v=x(A);v===null?T(a,o):v&&v.isColor&&(T(v,1),b=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(A,b){let v=x(b);v&&v.isCubeTexture?(c===void 0&&(c=new Ye(new Vn(1,1,1),new un({name:"BackgroundCubeMaterial",uniforms:us(xn.backgroundCube.uniforms),vertexShader:xn.backgroundCube.vertexShader,fragmentShader:xn.backgroundCube.fragmentShader,side:oi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,P,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(t1.makeRotationFromEuler(b.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Yd),c.material.toneMapped=te.getTransfer(v.colorSpace)!==re,(u!==v||f!==v.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=v,f=v.version,h=n.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Ye(new Pr(2,2),new un({name:"BackgroundMaterial",uniforms:us(xn.background.uniforms),vertexShader:xn.background.vertexShader,fragmentShader:xn.background.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=te.getTransfer(v.colorSpace)!==re,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||f!==v.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=v,f=v.version,h=n.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function T(A,b){A.getRGB(rl,th(n)),e.buffers.color.setClear(rl.r,rl.g,rl.b,b,r)}function _(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(A,b=1){a.set(A),o=b,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,T(a,o)},render:m,addToRenderList:y,dispose:_}}function i1(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,a=!1;function o(N,U,I,O,z){let k=!1,B=f(N,O,I,U);r!==B&&(r=B,c(r.object)),k=d(N,O,I,z),k&&p(N,O,I,z),z!==null&&t.update(z,n.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,_(N,U,I,O),z!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return n.createVertexArray()}function c(N){return n.bindVertexArray(N)}function u(N){return n.deleteVertexArray(N)}function f(N,U,I,O){let z=O.wireframe===!0,k=i[U.id];k===void 0&&(k={},i[U.id]=k);let B=N.isInstancedMesh===!0?N.id:0,j=k[B];j===void 0&&(j={},k[B]=j);let W=j[I.id];W===void 0&&(W={},j[I.id]=W);let X=W[z];return X===void 0&&(X=h(l()),W[z]=X),X}function h(N){let U=[],I=[],O=[];for(let z=0;z<e;z++)U[z]=0,I[z]=0,O[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:I,attributeDivisors:O,object:N,attributes:{},index:null}}function d(N,U,I,O){let z=r.attributes,k=U.attributes,B=0,j=I.getAttributes();for(let W in j)if(j[W].location>=0){let Q=z[W],ct=k[W];if(ct===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ct=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ct=N.instanceColor)),Q===void 0||Q.attribute!==ct||ct&&Q.data!==ct.data)return!0;B++}return r.attributesNum!==B||r.index!==O}function p(N,U,I,O){let z={},k=U.attributes,B=0,j=I.getAttributes();for(let W in j)if(j[W].location>=0){let Q=k[W];Q===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(Q=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(Q=N.instanceColor));let ct={};ct.attribute=Q,Q&&Q.data&&(ct.data=Q.data),z[W]=ct,B++}r.attributes=z,r.attributesNum=B,r.index=O}function x(){let N=r.newAttributes;for(let U=0,I=N.length;U<I;U++)N[U]=0}function g(N){m(N,0)}function m(N,U){let I=r.newAttributes,O=r.enabledAttributes,z=r.attributeDivisors;I[N]=1,O[N]===0&&(n.enableVertexAttribArray(N),O[N]=1),z[N]!==U&&(n.vertexAttribDivisor(N,U),z[N]=U)}function y(){let N=r.newAttributes,U=r.enabledAttributes;for(let I=0,O=U.length;I<O;I++)U[I]!==N[I]&&(n.disableVertexAttribArray(I),U[I]=0)}function T(N,U,I,O,z,k,B){B===!0?n.vertexAttribIPointer(N,U,I,z,k):n.vertexAttribPointer(N,U,I,O,z,k)}function _(N,U,I,O){x();let z=O.attributes,k=I.getAttributes(),B=U.defaultAttributeValues;for(let j in k){let W=k[j];if(W.location>=0){let X=z[j];if(X===void 0&&(j==="instanceMatrix"&&N.instanceMatrix&&(X=N.instanceMatrix),j==="instanceColor"&&N.instanceColor&&(X=N.instanceColor)),X!==void 0){let Q=X.normalized,ct=X.itemSize,Et=t.get(X);if(Et===void 0)continue;let Y=Et.buffer,st=Et.type,vt=Et.bytesPerElement,bt=st===n.INT||st===n.UNSIGNED_INT||X.gpuType===bo;if(X.isInterleavedBufferAttribute){let rt=X.data,Lt=rt.isInterleavedBuffer===!0?rt.stride:rt.itemSize,le=X.offset;if(rt.isInstancedInterleavedBuffer||rt.isInstancedBufferAttribute){for(let Rt=0;Rt<W.locationSize;Rt++)m(W.location+Rt,rt.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let Rt=0;Rt<W.locationSize;Rt++)g(W.location+Rt);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let Rt=0;Rt<W.locationSize;Rt++)T(W.location+Rt,ct/W.locationSize,st,Q,Lt*vt,(le+ct/W.locationSize*Rt)*vt,bt)}else{if(X.isInstancedBufferAttribute){for(let rt=0;rt<W.locationSize;rt++)m(W.location+rt,X.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let rt=0;rt<W.locationSize;rt++)g(W.location+rt);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let rt=0;rt<W.locationSize;rt++)T(W.location+rt,ct/W.locationSize,st,Q,ct*vt,ct/W.locationSize*rt*vt,bt)}}else if(B!==void 0){let Q=B[j];if(Q!==void 0)switch(Q.length){case 2:n.vertexAttrib2fv(W.location,Q);break;case 3:n.vertexAttrib3fv(W.location,Q);break;case 4:n.vertexAttrib4fv(W.location,Q);break;default:n.vertexAttrib1fv(W.location,Q)}}}}y()}function A(){P();for(let N in i){let U=i[N];for(let I in U){let O=U[I];for(let z in O){let k=O[z];for(let B in k)u(k[B].object),delete k[B];delete O[z]}}delete i[N]}}function b(N){if(i[N.id]===void 0)return;let U=i[N.id];for(let I in U){let O=U[I];for(let z in O){let k=O[z];for(let B in k)u(k[B].object),delete k[B];delete O[z]}}delete i[N.id]}function v(N){for(let U in i){let I=i[U];for(let O in I){let z=I[O];if(z[N.id]===void 0)continue;let k=z[N.id];for(let B in k)u(k[B].object),delete k[B];delete z[N.id]}}}function w(N){for(let U in i){let I=i[U],O=N.isInstancedMesh===!0?N.id:0,z=I[O];if(z!==void 0){for(let k in z){let B=z[k];for(let j in B)u(B[j].object),delete B[j];delete z[k]}delete I[O],Object.keys(I).length===0&&delete i[U]}}}function P(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:R,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfObject:w,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function n1(n,t,e){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),e.update(c,i,u))}function o(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let h=0;for(let d=0;d<u;d++)h+=c[d];e.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function s1(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(v){return!(v!==ke&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){let w=v===ze&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==li&&v!==Re&&!w&&i.convert(v)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(v){if(v==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(Ot("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Ot("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Ot("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),T=n.getParameter(n.MAX_VARYING_VECTORS),_=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),b=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:T,maxFragmentUniforms:_,maxSamples:A,samples:b}}function r1(n){let t=this,e=null,i=0,s=!1,r=!1,a=new Xi,o=new Nt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let d=f.length!==0||h||i!==0||s;return s=h,i=f.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,d){let p=f.clippingPlanes,x=f.clipIntersection,g=f.clipShadows,m=n.get(f);if(!s||p===null||p.length===0||r&&!g)r?u(null):c();else{let y=r?0:i,T=y*4,_=m.clippingState||null;l.value=_,_=u(p,h,T,d);for(let A=0;A!==T;++A)_[A]=e[A];m.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(f,h,d,p){let x=f!==null?f.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,y=h.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let T=0,_=d;T!==x;++T,_+=4)a.copy(f[T]).applyMatrix4(y,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var Rd=256,a1=3,o1=20,jd=256,Zd=16,l1=3,c1=new D,h1=new ee,cl=class n{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ol(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=c1}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,h=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(h1));let g=new js(i,s,u);return g.position.copy(o),g.update(l,t),l.autoClear=f,l.autoClearColor=h,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Rd,sl(t))}_fromTexture(t,e){t.mapping===Cn||t.mapping===Yn?this._setSize(t.image.length===0?Rd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=ll(t,!1,!1),i=Math.log2(t)-a1;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=ll(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=u1(),this._integrationMaterial=d1());let e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Zd);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-l1)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(jd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=f1());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}};function u1(){return Qs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

#define GGX_SAMPLES ${jd}u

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
`)}function d1(){return Qs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Zd}},`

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
`)}function f1(){return Qs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

#define SAMPLES ${o1}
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
`)}function p1(n){let t=new WeakMap,e=new WeakMap,i=null;function s(h,d=!1){return h==null?null:d?a(h):r(h)}function r(h){if(h&&h.isTexture){let d=h.mapping;if(d===Or||d===Br)if(t.has(h)){let p=t.get(h).texture;return o(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let x=new jr(p.height);return x.fromEquirectangularTexture(n,h),t.set(h,x),h.addEventListener("dispose",c),o(x.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let d=h.mapping,p=d===Or||d===Br,x=d===Cn||d===Yn;if(p||x){let g=e.get(h),m=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==m)return i===null&&(i=new cl(n)),g=p?i.fromEquirectangular(h,g):i.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),g.texture;if(g!==void 0)return g.texture;{let y=h.image;return p&&y&&y.height>0||x&&y&&l(y)?(i===null&&(i=new cl(n)),g=p?i.fromEquirectangular(h):i.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function o(h,d){return d===Or?h.mapping=Cn:d===Br&&(h.mapping=Yn),h}function l(h){let d=0,p=6;for(let x=0;x<p;x++)h[x]!==void 0&&d++;return d===p}function c(h){let d=h.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function u(h){let d=h.target;d.removeEventListener("dispose",u);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:f}}function m1(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&an("WebGLRenderer: "+i+" extension not supported."),s}}}function g1(n,t,e,i){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function u(p){let x=p.attributes;for(let g in x)t.update(x[g],n.ARRAY_BUFFER)}function f(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=x!==null?x.count:g.count-1,T=g.count>=65535?Vs:Hs,_=new T(Math.ceil(y/3)*6,1),A=_.array;if(x!==null){let v=x.array;m=x.version;for(let w=0,P=0;w<y;w+=3){let R=v[w+0],N=v[w+1],U=v[w+2];A[P++]=R,A[P++]=N,A[P++]=N,A[P++]=U,A[P++]=U,A[P++]=R}}else{m=g.version;for(let v=0,w=0;v<y;v+=3){let P=v+0,R=v+1,N=v+2;A[w++]=P,A[w++]=R,A[w++]=R,A[w++]=N,A[w++]=N,A[w++]=P}}_.version=m;let b=r.get(p);b&&t.remove(b),r.set(p,_)}function h(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&l(x)}}return{get:c,update:u,getWireframeAttribute:h,dispose:d}}function x1(n,t,e){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,h){n.drawElements(i,h,r,f*a),e.update(h,i,1)}function c(f,h,d){d!==0&&(n.drawElementsInstanced(i,h,r,f*a,d),e.update(h,i,d))}function u(f,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,f,0,d);let x=0;for(let g=0;g<d;g++)x+=h[g];e.update(x,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function v1(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:Dt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function y1(n,t,e){let i=new WeakMap,s=new ne;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0,h=i.get(o);if(h===void 0||h.count!==f){let P=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",P)};h!==void 0&&h.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],T=0;d===!0&&(T=1),p===!0&&(T=2),x===!0&&(T=3);let _=o.attributes.position.count*T,A=1;_>t.maxTextureSize&&(A=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let b=new Float32Array(_*A*4*f),v=new _r(b,_,A,f);v.type=Re,v.needsUpdate=!0;let w=T*4;for(let R=0;R<f;R++){let N=g[R],U=m[R],I=y[R],O=_*A*4*R;for(let z=0;z<N.count;z++){let k=z*w;d===!0&&(s.fromBufferAttribute(N,z),b[O+k+0]=s.x,b[O+k+1]=s.y,b[O+k+2]=s.z,b[O+k+3]=0),p===!0&&(s.fromBufferAttribute(U,z),b[O+k+4]=s.x,b[O+k+5]=s.y,b[O+k+6]=s.z,b[O+k+7]=0),x===!0&&(s.fromBufferAttribute(I,z),b[O+k+8]=s.x,b[O+k+9]=s.y,b[O+k+10]=s.z,b[O+k+11]=I.itemSize===4?s.w:1)}}h={count:f,texture:v,size:new _t(_,A)},i.set(o,h),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function _1(n,t,e,i,s){let r=new WeakMap;function a(c){let u=s.render.frame,f=c.geometry,h=t.get(c,f);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return h}function o(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var M1={[Ic]:"LINEAR_TONE_MAPPING",[Lc]:"REINHARD_TONE_MAPPING",[Dc]:"CINEON_TONE_MAPPING",[Nc]:"ACES_FILMIC_TONE_MAPPING",[Uc]:"AGX_TONE_MAPPING",[Oc]:"NEUTRAL_TONE_MAPPING",[Fc]:"CUSTOM_TONE_MAPPING"};function b1(n,t,e,i,s,r){let a=new ai(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,u=new Ee;u.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Jt([0,2,0,0,2,0],2));let f=new ji({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
}`,depthTest:!1,depthWrite:!1}),h=new Ye(u,f),d=new vo(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,y=null,T=[],_=!1,A=performance.now();this.setSize=function(b,v){a.setSize(b,v),o!==null&&o.setSize(b,v),l!==null&&l.setSize(b,v);for(let w=0;w<T.length;w++){let P=T[w];P.setSize&&P.setSize(b,v)}},this.setEffects=function(b){T=b,_=T.length>0&&T[0].isRenderPass===!0;let v=a.width,w=a.height;T.length>0&&o===null&&(o=new ai(v,w,{type:ze,depthBuffer:!1,stencilBuffer:!1}),l=new ai(v,w,{type:ze,depthBuffer:!1,stencilBuffer:!1}));let P=s===!0&&T.some(R=>R.needsDepthTexture===!0);P!==(a.depthTexture!==null)&&(P===!0&&c===null&&(c=new Ci(v,w),r===!0&&(c.format=pn,c.type=hs)),a.dispose(),a.depthTexture=P?c:null,a.resolveDepthBuffer=P,a.storeMultisampledDepthBuffer=P);for(let R=0;R<T.length;R++){let N=T[R];N.setSize&&N.setSize(v,w),P&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(b,v){if(g||b.toneMapping===fn&&T.length===0)return!1;if(y=v,v!==null){let w=v.width,P=v.height;(a.width!==w||a.height!==P)&&this.setSize(w,P)}return _===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=fn,!0},this.hasRenderPass=function(){return _},this.end=function(b){b.toneMapping=m,g=!0;let v=performance.now(),w=(v-A)/1e3;A=v;let P=a,R=o;for(let N=0;N<T.length;N++){let U=T[N];U.enabled!==!1&&(U.render(b,R,P,w),U.needsSwap!==!1&&(P=R,R=R===o?l:o))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,f.defines={},te.getTransfer(p)===re&&(f.defines.SRGB_TRANSFER="");let N=M1[x];N&&(f.defines[N]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=P.texture,b.setRenderTarget(y),b.render(h,d),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),f.dispose()}}var Kd=new hi,Jd=new Ci(1,1),$d=new wr(1),Qd=new _r,tf=new Bs,ef=new Sr,Cd=[],Pd=[],Id=new Float32Array(16),Ld=new Float32Array(9),Dd=new Float32Array(4);function tr(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Cd[s];if(r===void 0&&(r=new Float32Array(s),Cd[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function Ne(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Fe(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function ul(n,t){let e=Pd[t];e===void 0&&(e=new Int32Array(t),Pd[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function S1(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function w1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ne(e,t))return;n.uniform2fv(this.addr,t),Fe(e,t)}}function T1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ne(e,t))return;n.uniform3fv(this.addr,t),Fe(e,t)}}function A1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ne(e,t))return;n.uniform4fv(this.addr,t),Fe(e,t)}}function E1(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ne(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Fe(e,t)}else{if(Ne(e,i))return;Dd.set(i),n.uniformMatrix2fv(this.addr,!1,Dd),Fe(e,i)}}function R1(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ne(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Fe(e,t)}else{if(Ne(e,i))return;Ld.set(i),n.uniformMatrix3fv(this.addr,!1,Ld),Fe(e,i)}}function C1(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ne(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Fe(e,t)}else{if(Ne(e,i))return;Id.set(i),n.uniformMatrix4fv(this.addr,!1,Id),Fe(e,i)}}function P1(n,t){let e=this.cache;t=Number(t),e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function I1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ne(e,t))return;n.uniform2iv(this.addr,t),Fe(e,t)}}function L1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ne(e,t))return;n.uniform3iv(this.addr,t),Fe(e,t)}}function D1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ne(e,t))return;n.uniform4iv(this.addr,t),Fe(e,t)}}function N1(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function F1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ne(e,t))return;n.uniform2uiv(this.addr,t),Fe(e,t)}}function U1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ne(e,t))return;n.uniform3uiv(this.addr,t),Fe(e,t)}}function O1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ne(e,t))return;n.uniform4uiv(this.addr,t),Fe(e,t)}}function dl(n){return n.version===0&&(n.compareFunction=Kc,n.needsUpdate=!0),n}function B1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=dl(Jd):r=Kd,e.setTexture2D(t||r,s)}function z1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||tf,s)}function k1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=dl($d):r=ef,e.setTextureCube(t||r,s)}function G1(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Qd,s)}function H1(n){switch(n){case 5126:return S1;case 35664:return w1;case 35665:return T1;case 35666:return A1;case 35674:return E1;case 35675:return R1;case 35676:return C1;case 5124:case 35670:return P1;case 35667:case 35671:return I1;case 35668:case 35672:return L1;case 35669:case 35673:return D1;case 5125:return N1;case 36294:return F1;case 36295:return U1;case 36296:return O1;case 35678:case 36198:case 36298:case 36306:case 35682:return B1;case 35679:case 36299:case 36307:return z1;case 35680:case 36300:case 36308:case 36293:return k1;case 36289:case 36303:case 36311:case 36292:return G1}}function V1(n,t){n.uniform1fv(this.addr,t)}function W1(n,t){let e=tr(t,this.size,2);n.uniform2fv(this.addr,e)}function q1(n,t){let e=tr(t,this.size,3);n.uniform3fv(this.addr,e)}function X1(n,t){let e=tr(t,this.size,4);n.uniform4fv(this.addr,e)}function Y1(n,t){let e=tr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function j1(n,t){let e=tr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Z1(n,t){let e=tr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function K1(n,t){n.uniform1iv(this.addr,t)}function J1(n,t){n.uniform2iv(this.addr,t)}function $1(n,t){n.uniform3iv(this.addr,t)}function Q1(n,t){n.uniform4iv(this.addr,t)}function tx(n,t){n.uniform1uiv(this.addr,t)}function ex(n,t){n.uniform2uiv(this.addr,t)}function ix(n,t){n.uniform3uiv(this.addr,t)}function nx(n,t){n.uniform4uiv(this.addr,t)}function sx(n,t,e){let i=this.cache,s=t.length,r=ul(e,s);Ne(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=dl(Jd):a=Kd;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function rx(n,t,e){let i=this.cache,s=t.length,r=ul(e,s);Ne(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||tf,r[a])}function ax(n,t,e){let i=this.cache,s=t.length,r=ul(e,s);Ne(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=dl($d):a=ef;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function ox(n,t,e){let i=this.cache,s=t.length,r=ul(e,s);Ne(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Qd,r[a])}function lx(n){switch(n){case 5126:return V1;case 35664:return W1;case 35665:return q1;case 35666:return X1;case 35674:return Y1;case 35675:return j1;case 35676:return Z1;case 5124:case 35670:return K1;case 35667:case 35671:return J1;case 35668:case 35672:return $1;case 35669:case 35673:return Q1;case 5125:return tx;case 36294:return ex;case 36295:return ix;case 36296:return nx;case 35678:case 36198:case 36298:case 36306:case 35682:return sx;case 35679:case 36299:case 36307:return rx;case 35680:case 36300:case 36308:case 36293:return ax;case 36289:case 36303:case 36311:case 36292:return ox}}var oh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=H1(e.type)}},lh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=lx(e.type)}},ch=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},sh=/(\w+)(\])?(\[|\.)?/g;function Nd(n,t){n.seq.push(t),n.map[t.id]=t}function cx(n,t,e){let i=n.name,s=i.length;for(sh.lastIndex=0;;){let r=sh.exec(i),a=sh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Nd(e,c===void 0?new oh(o,n,t):new lh(o,n,t));break}else{let f=e.map[o];f===void 0&&(f=new ch(o),Nd(e,f)),e=f}}}var $s=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);cx(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function Fd(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var hx=37297,ux=0;function dx(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Ud=new Nt;function fx(n){te._getMatrix(Ud,te.workingColorSpace,n);let t=`mat3( ${Ud.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(n)){case xr:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return Ot("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Od(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+dx(n.getShaderSource(t),o)}else return r}function px(n,t){let e=fx(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var mx={[Ic]:"Linear",[Lc]:"Reinhard",[Dc]:"Cineon",[Nc]:"ACESFilmic",[Uc]:"AgX",[Oc]:"Neutral",[Fc]:"Custom"};function gx(n,t){let e=mx[t];return e===void 0?(Ot("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var al=new D;function xx(){te.getLuminanceCoefficients(al);let n=al.x.toFixed(4),t=al.y.toFixed(4),e=al.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function vx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Yr).join(`
`)}function yx(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function _x(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Yr(n){return n!==""}function Bd(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function zd(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Mx=/^[ \t]*#include +<([\w\d./]+)>/gm;function hh(n){return n.replace(Mx,bx)}function bx(n,t){let e=Yt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return hh(e)}var Sx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kd(n){return n.replace(Sx,wx)}function wx(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gd(n){let t=`precision ${n.precision} float;
precision ${n.precision} int;
precision ${n.precision} sampler2D;
precision ${n.precision} samplerCube;
precision ${n.precision} sampler3D;
precision ${n.precision} sampler2DArray;
precision ${n.precision} sampler2DShadow;
precision ${n.precision} samplerCubeShadow;
precision ${n.precision} sampler2DArrayShadow;
precision ${n.precision} isampler2D;
precision ${n.precision} isampler3D;
precision ${n.precision} isamplerCube;
precision ${n.precision} isampler2DArray;
precision ${n.precision} usampler2D;
precision ${n.precision} usampler3D;
precision ${n.precision} usamplerCube;
precision ${n.precision} usampler2DArray;
`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Tx={[Fr]:"SHADOWMAP_TYPE_PCF",[Zs]:"SHADOWMAP_TYPE_VSM"};function Ax(n){return Tx[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ex={[Yn]:"ENVMAP_MODE_REFRACTION"};function Rx(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Ex[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Cx={[Pc]:"ENVMAP_BLENDING_MULTIPLY",[rd]:"ENVMAP_BLENDING_MIX",[ad]:"ENVMAP_BLENDING_ADD"};function Px(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Cx[n.combine]||"ENVMAP_BLENDING_NONE"}function Ix(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Ax(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Rx(e),f=Px(e),h=vx(e),d=yx(r),p=s.createProgram(),x,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Yr).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Yr).join(`
`),g.length>0&&(g+=`
`)):(x=[Gd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yr).join(`
`),g=[Gd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==fn?"#define TONE_MAPPING":"",e.toneMapping!==fn?Yt.tonemapping_pars_fragment:"",e.toneMapping!==fn?gx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,px("linearToOutputTexel",e.outputColorSpace),xx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Yr).join(`
`)),a=hh(a),a=Bd(a,e),a=zd(a,e),o=hh(o),o=Bd(o,e),o=zd(o,e),a=kd(a),o=kd(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===mn?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===mn?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+x+a,T=m+g+o,_=Fd(s,s.VERTEX_SHADER,y),A=Fd(s,s.FRAGMENT_SHADER,T);s.attachShader(p,_),s.attachShader(p,A),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(R){if(n.debug.checkShaderErrors){let N=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(_)||"",I=s.getShaderInfoLog(A)||"",O=N.trim(),z=U.trim(),k=I.trim(),B=!0,j=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,_,A);else{let W=Od(s,_,"vertex"),X=Od(s,A,"fragment");Dt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+O+`
`+W+`
`+X)}else O!==""?Ot("WebGLProgram: Program Info Log:",O):(z===""||k==="")&&(j=!1);j&&(R.diagnostics={runnable:B,programLog:O,vertexShader:{log:z,prefix:x},fragmentShader:{log:k,prefix:g}})}s.deleteShader(_),s.deleteShader(A),v=new $s(s,p),w=_x(s,p)}let v;this.getUniforms=function(){return v===void 0&&b(this),v};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(p,hx)),P},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ux++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=A,this}var Lx=0,uh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new dh(t),e.set(t,i)),i}},dh=class{constructor(t){this.id=Lx++,this.code=t,this.usedTimes=0}};function Dx(n){return n===jn||n===Vr||n===Wr}function Nx(n,t,e,i,s,r){let a=new ks,o=new uh,l=new Set,c=[],u=new Map,f=i.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return l.add(v),v===0?"uv":`uv${v}`}function p(v,w,P,R,N,U){let I=R.fog,O=N.geometry,z=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?R.environment:null,k=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,B=t.get(v.envMap||z,k),j=h[v.type],W=i.precision;v.precision!==null&&(W=i.getMaxPrecision(v.precision),W!==v.precision&&Ot("WebGLProgram.getParameters:",v.precision,"not supported, using",W,"instead."));let X=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,Q=X!==void 0?X.length:0,ct=0;O.morphAttributes.position!==void 0&&(ct=1),O.morphAttributes.normal!==void 0&&(ct=2),O.morphAttributes.color!==void 0&&(ct=3);let Et,Y,st,vt;if(j){let gt=xn[j];Et=gt.vertexShader,Y=gt.fragmentShader}else{Et=v.vertexShader,Y=v.fragmentShader;let gt=o.getVertexShaderStage(v),Xt=o.getFragmentShaderStage(v);o.update(v,gt,Xt),st=gt.id,vt=Xt.id}let bt=n.getRenderTarget(),rt=n.state.buffers.depth.getReversed(),Lt=N.isInstancedMesh===!0,le=N.isBatchedMesh===!0,Rt=!!v.map,Zt=!!v.matcap,ce=!!B,$t=ce&&B.isPMREMTexture===!0,qe=!!v.aoMap,Te=!!v.lightMap,Mi=!!v.bumpMap&&v.wireframe===!1,_e=!!v.normalMap,zi=!!v.displacementMap,Xe=!!v.emissiveMap,mi=!!v.metalnessMap,bi=!!v.roughnessMap,Si=v.anisotropy>0,F=v.clearcoat>0,wi=v.diffuseRoughness>0,Me=v.dispersion>0,be=v.retroreflectivity>0,ht=v.iridescence>0,Le=v.sheen>0,Ft=v.transmission>0,Ht=Si&&!!v.anisotropyMap,E=F&&!!v.clearcoatMap,M=F&&!!v.clearcoatNormalMap,G=F&&!!v.clearcoatRoughnessMap,tt=wi&&!!v.diffuseRoughnessMap,$=ht&&!!v.iridescenceMap,at=ht&&!!v.iridescenceThicknessMap,ut=Le&&!!v.sheenColorMap,K=Le&&!!v.sheenRoughnessMap,J=!!v.specularMap,ot=!!v.specularColorMap,Mt=!!v.specularIntensityMap,C=Ft&&!!v.transmissionMap,Z=Ft&&!!v.thicknessMap,et=!!v.gradientMap,nt=!!v.alphaMap,pt=v.alphaTest>0,mt=!!v.alphaHash,Ut=!!v.extensions,it=fn;v.toneMapped&&(bt===null||bt.isXRRenderTarget===!0)&&(it=n.toneMapping);let Wt=$t?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,At={shaderID:j,shaderType:v.type,shaderName:v.name,vertexShader:Et,fragmentShader:Y,defines:v.defines,customVertexShaderID:st,customFragmentShaderID:vt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:W,batching:le,batchingColor:le&&N._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&N.instanceColor!==null,instancingMorph:Lt&&N.morphTexture!==null,outputColorSpace:bt===null?n.outputColorSpace:bt.isXRRenderTarget===!0?bt.texture.colorSpace:te.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Rt,matcap:Zt,envMap:ce,envMapMode:ce&&B.mapping,envMapPMREM:$t,envMapMaxLod:$t?Wt.length-1:null,envMapSize:$t?Wt[0].width:null,aoMap:qe,lightMap:Te,bumpMap:Mi,normalMap:_e,displacementMap:zi,emissiveMap:Xe,normalMapObjectSpace:_e&&v.normalMapType===cd,normalMapTangentSpace:_e&&v.normalMapType===Yc,packedNormalMap:_e&&v.normalMapType===Yc&&Dx(v.normalMap.format),metalnessMap:mi,roughnessMap:bi,anisotropy:Si,anisotropyMap:Ht,clearcoat:F,clearcoatMap:E,clearcoatNormalMap:M,clearcoatRoughnessMap:G,diffuseRoughness:wi,diffuseRoughnessMap:tt,dispersion:Me,retroreflection:be,iridescence:ht,iridescenceMap:$,iridescenceThicknessMap:at,sheen:Le,sheenColorMap:ut,sheenRoughnessMap:K,specularMap:J,specularColorMap:ot,specularIntensityMap:Mt,transmission:Ft,transmissionMap:C,thicknessMap:Z,gradientMap:et,opaque:v.transparent===!1&&v.blending===Ks&&v.alphaToCoverage===!1,alphaMap:nt,alphaTest:pt,alphaHash:mt,combine:v.combine,mapUv:Rt&&d(v.map.channel),aoMapUv:qe&&d(v.aoMap.channel),lightMapUv:Te&&d(v.lightMap.channel),bumpMapUv:Mi&&d(v.bumpMap.channel),normalMapUv:_e&&d(v.normalMap.channel),displacementMapUv:zi&&d(v.displacementMap.channel),emissiveMapUv:Xe&&d(v.emissiveMap.channel),metalnessMapUv:mi&&d(v.metalnessMap.channel),roughnessMapUv:bi&&d(v.roughnessMap.channel),anisotropyMapUv:Ht&&d(v.anisotropyMap.channel),clearcoatMapUv:E&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:M&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:$&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:at&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:K&&d(v.sheenRoughnessMap.channel),specularMapUv:J&&d(v.specularMap.channel),specularColorMapUv:ot&&d(v.specularColorMap.channel),specularIntensityMapUv:Mt&&d(v.specularIntensityMap.channel),transmissionMapUv:C&&d(v.transmissionMap.channel),thicknessMapUv:Z&&d(v.thicknessMap.channel),alphaMapUv:nt&&d(v.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(_e||Si),vertexNormals:!!O.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!O.attributes.uv&&(Rt||nt),fog:!!I,useFog:v.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||O.attributes.normal===void 0&&_e===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:rt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:ct,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(gt=>gt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:it,decodeVideoTexture:Rt&&v.map.isVideoTexture===!0&&te.getTransfer(v.map.colorSpace)===re,decodeVideoTextureEmissive:Xe&&v.emissiveMap.isVideoTexture===!0&&te.getTransfer(v.emissiveMap.colorSpace)===re,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Ii,flipSided:v.side===oi,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Ut&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ut&&v.extensions.multiDraw===!0||le)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return At.vertexUv1s=l.has(1),At.vertexUv2s=l.has(2),At.vertexUv3s=l.has(3),l.clear(),At}function x(v){let w=[];if(v.shaderID?w.push(v.shaderID):(w.push(v.customVertexShaderID),w.push(v.customFragmentShaderID)),v.defines!==void 0)for(let P in v.defines)w.push(P),w.push(v.defines[P]);return v.isRawShaderMaterial===!1&&(g(w,v),m(w,v)),w.push(v.customProgramCacheKey),w.join()}function g(v,w){v.push(w.precision),v.push(w.outputColorSpace),v.push(w.envMapMode),v.push(w.envMapPMREM),v.push(w.envMapMaxLod),v.push(w.envMapSize),v.push(w.mapUv),v.push(w.alphaMapUv),v.push(w.lightMapUv),v.push(w.aoMapUv),v.push(w.bumpMapUv),v.push(w.normalMapUv),v.push(w.displacementMapUv),v.push(w.emissiveMapUv),v.push(w.metalnessMapUv),v.push(w.roughnessMapUv),v.push(w.anisotropyMapUv),v.push(w.clearcoatMapUv),v.push(w.clearcoatNormalMapUv),v.push(w.clearcoatRoughnessMapUv),v.push(w.diffuseRoughnessMapUv),v.push(w.iridescenceMapUv),v.push(w.iridescenceThicknessMapUv),v.push(w.sheenColorMapUv),v.push(w.sheenRoughnessMapUv),v.push(w.specularMapUv),v.push(w.specularColorMapUv),v.push(w.specularIntensityMapUv),v.push(w.transmissionMapUv),v.push(w.thicknessMapUv),v.push(w.combine),v.push(w.fogExp2),v.push(w.sizeAttenuation),v.push(w.morphTargetsCount),v.push(w.numSunLights),v.push(w.numDirLights),v.push(w.numPointLights),v.push(w.numSpotLights),v.push(w.numSpotLightMaps),v.push(w.numHemiLights),v.push(w.numRectAreaLights),v.push(w.numSunLightShadows),v.push(w.numDirLightShadows),v.push(w.numPointLightShadows),v.push(w.numSpotLightShadows),v.push(w.numSpotLightShadowsWithMaps),v.push(w.numLightProbeGrids),v.push(w.shadowMapType),v.push(w.toneMapping),v.push(w.numClippingPlanes),v.push(w.numClipIntersection),v.push(w.depthPacking)}function m(v,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function y(v){let w=h[v.type],P;if(w){let R=xn[w];P=bd.clone(R.uniforms)}else P=v.uniforms;return P}function T(v,w){let P=u.get(w);return P!==void 0?++P.usedTimes:(P=new Ix(n,w,v,s),c.push(P),u.set(w,P)),P}function _(v){if(--v.usedTimes===0){let w=c.indexOf(v);c[w]=c[c.length-1],c.pop(),u.delete(v.cacheKey),v.destroy()}}function A(v){o.remove(v)}function b(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:T,releaseProgram:_,releaseShaderCache:A,programs:c,dispose:b}}function Fx(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Ux(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function Hd(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Vd(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function o(h,d,p,x,g,m){let y=n[t];return y===void 0?(y={id:h.id,object:h,geometry:d,material:p,materialVariant:a(h),groupOrder:x,renderOrder:h.renderOrder,z:g,group:m},n[t]=y):(y.id=h.id,y.object=h,y.geometry=d,y.material=p,y.materialVariant=a(h),y.groupOrder=x,y.renderOrder=h.renderOrder,y.z=g,y.group=m),t++,y}function l(h,d,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let T=o(h,d,p,x,g,m);p.transmission>0?i.push(T):p.transparent===!0?s.push(T):e.push(T)}function c(h,d,p,x,g,m){let y=o(h,d,p,x,g,m);p.transmission>0?i.unshift(y):p.transparent===!0?s.unshift(y):e.unshift(y)}function u(h,d){e.length>1&&e.sort(h||Ux),i.length>1&&i.sort(d||Hd),s.length>1&&s.sort(d||Hd)}function f(){for(let h=t,d=n.length;h<d;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:f,sort:u}}function Ox(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new Vd,n.set(i,[a])):s>=r.length?(a=new Vd,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function Bx(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new D,color:new ee};break;case"SpotLight":e={position:new D,direction:new D,color:new ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new ee,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new ee,groundColor:new ee};break;case"RectAreaLight":e={color:new ee,position:new D,halfWidth:new D,halfHeight:new D};break}return n[t.id]=e,e}}}function zx(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var kx=0;function Gx(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Hx(n){let t=new Bx,e=zx(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new ae,a=new ae;function o(c){let u=0,f=0,h=0,d=0,p=0,x=0,g=0,m=0,y=0,T=0,_=0,A=0,b=0,v=0,w=0,P=0;c.sort(Gx);for(let N=0,U=c.length;N<U;N++){let I=c[N],O=I.color,z=I.intensity,k=I.distance,B=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===jn?B=I.shadow.map.texture:B=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=O.r*z,f+=O.g*z,h+=O.b*z;else if(I.isSunLight){let j=t.get(I);if(j.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let W=I.shadow,X=e.get(I);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),i.sunShadow[p]=X,i.sunShadowMap[p]=B;let Q=W.getViewportCount();for(let ct=0;ct<Q;ct++)i.sunShadowMatrix[x+ct]=W.getMatrix(ct),i.sunShadowCascade[x+ct]=W._cascadeData[ct];x+=Q,p++}i.sun[d]=j,d++}else if(I.isDirectionalLight){let j=t.get(I);if(j.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let W=I.shadow,X=e.get(I);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize=W.mapSize,i.directionalShadow[g]=X,i.directionalShadowMap[g]=B,i.directionalShadowMatrix[g]=I.shadow.matrix,A++}i.directional[g]=j,g++}else if(I.isSpotLight){let j=t.get(I);j.position.setFromMatrixPosition(I.matrixWorld),j.color.copy(O).multiplyScalar(z),j.distance=k,j.coneCos=Math.cos(I.angle),j.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),j.decay=I.decay,i.spot[y]=j;let W=I.shadow;if(I.map&&(i.spotLightMap[w]=I.map,w++,W.updateMatrices(I),I.castShadow&&P++),i.spotLightMatrix[y]=W.matrix,I.castShadow){let X=e.get(I);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize=W.mapSize,i.spotShadow[y]=X,i.spotShadowMap[y]=B,v++}y++}else if(I.isRectAreaLight){let j=t.get(I);j.color.copy(O).multiplyScalar(z),j.halfWidth.set(I.width*.5,0,0),j.halfHeight.set(0,I.height*.5,0),i.rectArea[T]=j,T++}else if(I.isPointLight){let j=t.get(I);if(j.color.copy(I.color).multiplyScalar(I.intensity),j.distance=I.distance,j.decay=I.decay,I.castShadow){let W=I.shadow,X=e.get(I);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize=W.mapSize,X.shadowCameraNear=W.camera.near,X.shadowCameraFar=W.camera.far,i.pointShadow[m]=X,i.pointShadowMap[m]=B,i.pointShadowMatrix[m]=I.shadow.matrix,b++}i.point[m]=j,m++}else if(I.isHemisphereLight){let j=t.get(I);j.skyColor.copy(I.color).multiplyScalar(z),j.groundColor.copy(I.groundColor).multiplyScalar(z),i.hemi[_]=j,_++}}T>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xt.LTC_FLOAT_1,i.rectAreaLTC2=xt.LTC_FLOAT_2):(i.rectAreaLTC1=xt.LTC_HALF_1,i.rectAreaLTC2=xt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=h;let R=i.hash;(R.sunLength!==d||R.directionalLength!==g||R.pointLength!==m||R.spotLength!==y||R.rectAreaLength!==T||R.hemiLength!==_||R.numSunShadows!==p||R.numDirectionalShadows!==A||R.numPointShadows!==b||R.numSpotShadows!==v||R.numSpotMaps!==w)&&(i.sun.length=d,i.directional.length=g,i.spot.length=y,i.rectArea.length=T,i.point.length=m,i.hemi.length=_,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+w-P,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=P,R.sunLength=d,R.directionalLength=g,R.pointLength=m,R.spotLength=y,R.rectAreaLength=T,R.hemiLength=_,R.numSunShadows=p,R.numDirectionalShadows=A,R.numPointShadows=b,R.numSpotShadows=v,R.numSpotMaps=w,i.version=kx++)}function l(c,u){let f=0,h=0,d=0,p=0,x=0,g=0,m=u.matrixWorldInverse;for(let y=0,T=c.length;y<T;y++){let _=c[y];if(_.isSunLight){let A=i.sun[f];A.direction.setFromMatrixPosition(_.matrixWorld),A.direction.transformDirection(m),f++}else if(_.isDirectionalLight){let A=i.directional[h];A.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),h++}else if(_.isSpotLight){let A=i.spot[p];A.position.setFromMatrixPosition(_.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),p++}else if(_.isRectAreaLight){let A=i.rectArea[x];A.position.setFromMatrixPosition(_.matrixWorld),A.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),A.halfWidth.set(_.width*.5,0,0),A.halfHeight.set(0,_.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){let A=i.point[d];A.position.setFromMatrixPosition(_.matrixWorld),A.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){let A=i.hemi[g];A.direction.setFromMatrixPosition(_.matrixWorld),A.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:i}}function Wd(n){let t=new Hx(n),e=[],i=[],s=[];function r(f){u.camera=f,e.length=0,i.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):e.push(f)}function o(f){i.push(f)}function l(){t.setup(e),s.sort((f,h)=>f.priority-h.priority||f.id-h.id)}function c(f){t.setupView(e,f)}let u={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Vx(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Wd(n),t.set(s,[o])):r>=a.length?(o=new Wd(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var Wx=`void main() {
gl_Position = vec4( position, 1.0 );
}`,qx=`uniform sampler2D shadow_pass;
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
vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
mean += distribution.x;
squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
#else
float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
mean += depth;
squared_mean += depth * depth;
#endif
}
mean = mean / samples;
squared_mean = squared_mean / samples;
float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Xx=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],Yx=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],qd=new ae,Xr=new D,rh=new D;function jx(n,t,e){let i=new ls,s=new _t,r=new _t,a=new ne,o=new ro,l=new ao,c={},u=e.maxTextureSize,f={[dn]:oi,[oi]:dn,[Ii]:Ii},h=new un({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _t},radius:{value:4}},vertexShader:Wx,fragmentShader:qx}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let p=new Ee;p.setAttribute("position",new Ei(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ye(p,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fr;let m=this.type;this.render=function(b,v,w){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===Hu&&(Ot("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Fr);let P=n.getRenderTarget(),R=n.getActiveCubeFace(),N=n.getActiveMipmapLevel(),U=n.state;U.setBlending(Li),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let I=m!==this.type;I&&v.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(z=>z.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,z=b.length;O<z;O++){let k=b[O],B=k.shadow;if(B===void 0){Ot("WebGLShadowMap:",k,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let j=B.getFrameExtents();s.multiply(j),r.copy(B.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/j.x),s.x=r.x*j.x,B.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/j.y),s.y=r.y*j.y,B.mapSize.y=r.y));let W=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=W,B.map===null||I===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Zs){if(k.isPointLight){Ot("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new ai(s.x,s.y,{format:jn,type:ze,minFilter:Se,magFilter:Se,generateMipmaps:!1}),B.map.texture.name=k.name+".shadowMap",B.map.depthTexture=new Ci(s.x,s.y,Re),B.map.depthTexture.name=k.name+".shadowMapDepth",B.map.depthTexture.format=on,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=ue,B.map.depthTexture.magFilter=ue}else k.isPointLight?(B.map=new jr(s.x),B.map.depthTexture=new wr(s.x,Ki)):(B.map=new ai(s.x,s.y),B.map.depthTexture=new Ci(s.x,s.y,Ki)),B.map.depthTexture.name=k.name+".shadowMap",B.map.depthTexture.format=on,this.type===Fr?(B.map.depthTexture.compareFunction=W?Zc:jc,B.map.depthTexture.minFilter=Se,B.map.depthTexture.magFilter=Se):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=ue,B.map.depthTexture.magFilter=ue);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);let X=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();k.isPointLight!==!0&&B.updateMatrices(k,w);let Q=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:w.layers;for(let ct=0;ct<X;ct++){let Et=B.getCamera(ct);if(k.isPointLight){let Y=B.camera,st=B.matrix,vt=k.distance||Y.far;vt!==Y.far&&(Y.far=vt,Y.updateProjectionMatrix()),Xr.setFromMatrixPosition(k.matrixWorld),Y.position.copy(Xr),rh.copy(Y.position),rh.add(Xx[ct]),Y.up.copy(Yx[ct]),Y.lookAt(rh),Y.updateMatrixWorld(),st.makeTranslation(-Xr.x,-Xr.y,-Xr.z),qd.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),B._frustum.setFromProjectionMatrix(qd,Y.coordinateSystem,Y.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,ct),n.clear();else{ct===0&&(n.setRenderTarget(B.map),n.clear());let Y=B.getViewport(ct);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),U.viewport(a)}i=B.getFrustum(ct),_(v,w,Et,k,Q,this.type)}B.isPointLightShadow!==!0&&this.type===Zs&&y(B,w),B.needsUpdate=!1}m=this.type,g.needsUpdate=!1,n.setRenderTarget(P,R,N)};function y(b,v){let w=t.update(x);h.defines.VSM_SAMPLES!==b.blurSamples&&(h.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new ai(s.x,s.y,{format:jn,type:ze}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),h.uniforms.shadow_pass.value=b.map.depthTexture,h.uniforms.resolution.value.set(b.map.width,b.map.height),h.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(v,null,w,h,x,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(v,null,w,d,x,null)}function T(b,v,w,P){let R=null,N=w.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(N!==void 0)R=N;else if(R=w.isPointLight===!0?l:o,n.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let U=R.uuid,I=v.uuid,O=c[U];O===void 0&&(O={},c[U]=O);let z=O[I];z===void 0&&(z=R.clone(),O[I]=z,v.addEventListener("dispose",A)),R=z}if(R.visible=v.visible,R.wireframe=v.wireframe,P===Zs?R.side=v.shadowSide!==null?v.shadowSide:v.side:R.side=v.shadowSide!==null?v.shadowSide:f[v.side],R.alphaMap=v.alphaMap,R.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,R.map=v.map,R.clipShadows=v.clipShadows,R.clippingPlanes=v.clippingPlanes,R.clipIntersection=v.clipIntersection,R.displacementMap=v.displacementMap,R.displacementScale=v.displacementScale,R.displacementBias=v.displacementBias,R.wireframeLinewidth=v.wireframeLinewidth,R.linewidth=v.linewidth,w.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let U=n.properties.get(R);U.light=w}return R}function _(b,v,w,P,R,N){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&N===Zs)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,b.matrixWorld);let O=t.update(b),z=b.material;if(Array.isArray(z)){let k=O.groups;for(let B=0,j=k.length;B<j;B++){let W=k[B],X=z[W.materialIndex];if(X&&X.visible){let Q=T(b,X,P,N);b.onBeforeShadow(n,b,v,w,O,Q,W),n.renderBufferDirect(w,null,O,Q,b,W),b.onAfterShadow(n,b,v,w,O,Q,W)}}}else if(z.visible){let k=T(b,z,P,N);b.onBeforeShadow(n,b,v,w,O,k,null),n.renderBufferDirect(w,null,O,k,b,null),b.onAfterShadow(n,b,v,w,O,k,null)}}let I=b.children;for(let O=0,z=I.length;O<z;O++)_(I[O],v,w,P,R,N)}function A(b){b.target.removeEventListener("dispose",A);for(let w in c){let P=c[w],R=b.target.uuid;R in P&&(P[R].dispose(),delete P[R])}}}function Zx(n,t){function e(){let C=!1,Z=new ne,et=null,nt=new ne(0,0,0,0);return{setMask:function(pt){et!==pt&&!C&&(n.colorMask(pt,pt,pt,pt),et=pt)},setLocked:function(pt){C=pt},setClear:function(pt,mt,Ut,it,Wt){Wt===!0&&(pt*=it,mt*=it,Ut*=it),Z.set(pt,mt,Ut,it),nt.equals(Z)===!1&&(n.clearColor(pt,mt,Ut,it),nt.copy(Z))},reset:function(){C=!1,et=null,nt.set(-1,0,0,0)}}}function i(){let C=!1,Z=!1,et=null,nt=null,pt=null;return{setReversed:function(mt){if(Z!==mt){let Ut=t.get("EXT_clip_control");mt?Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.ZERO_TO_ONE_EXT):Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.NEGATIVE_ONE_TO_ONE_EXT),Z=mt;let it=pt;pt=null,this.setClear(it)}},getReversed:function(){return Z},setTest:function(mt){mt?rt(n.DEPTH_TEST):Lt(n.DEPTH_TEST)},setMask:function(mt){et!==mt&&!C&&(n.depthMask(mt),et=mt)},setFunc:function(mt){if(Z&&(mt=_d[mt]),nt!==mt){switch(mt){case za:n.depthFunc(n.NEVER);break;case Ns:n.depthFunc(n.ALWAYS);break;case ka:n.depthFunc(n.LESS);break;case Fs:n.depthFunc(n.LEQUAL);break;case Ga:n.depthFunc(n.EQUAL);break;case Ha:n.depthFunc(n.GEQUAL);break;case Va:n.depthFunc(n.GREATER);break;case Wa:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}nt=mt}},setLocked:function(mt){C=mt},setClear:function(mt){pt!==mt&&(pt=mt,Z&&(mt=1-mt),n.clearDepth(mt))},reset:function(){C=!1,et=null,nt=null,pt=null,Z=!1}}}function s(){let C=!1,Z=null,et=null,nt=null,pt=null,mt=null,Ut=null,it=null,Wt=null;return{setTest:function(At){C||(At?rt(n.STENCIL_TEST):Lt(n.STENCIL_TEST))},setMask:function(At){Z!==At&&!C&&(n.stencilMask(At),Z=At)},setFunc:function(At,gt,Xt){(et!==At||nt!==gt||pt!==Xt)&&(n.stencilFunc(At,gt,Xt),et=At,nt=gt,pt=Xt)},setOp:function(At,gt,Xt){(mt!==At||Ut!==gt||it!==Xt)&&(n.stencilOp(At,gt,Xt),mt=At,Ut=gt,it=Xt)},setLocked:function(At){C=At},setClear:function(At){Wt!==At&&(n.clearStencil(At),Wt=At)},reset:function(){C=!1,Z=null,et=null,nt=null,pt=null,mt=null,Ut=null,it=null,Wt=null}}}let r=new e,a=new i,o=new s,l={},c=new WeakMap,u={},f={},h={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,T=null,_=null,A=null,b=null,v=null,w=new ee(0,0,0),P=0,R=!1,N=null,U=null,I=null,O=null,z=null,k=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,j=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(W)[1]),B=j>=1):W.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),B=j>=2);let X=null,Q={},ct=n.getParameter(n.SCISSOR_BOX),Et=n.getParameter(n.VIEWPORT),Y=new ne().fromArray(ct),st=new ne().fromArray(Et);function vt(C,Z,et,nt){let pt=new Uint8Array(4),mt=n.createTexture();n.bindTexture(C,mt),n.texParameteri(C,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(C,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ut=0;Ut<et;Ut++)C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY?n.texImage3D(Z,0,n.RGBA,1,1,nt,0,n.RGBA,n.UNSIGNED_BYTE,pt):n.texImage2D(Z+Ut,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pt);return mt}let bt={};bt[n.TEXTURE_2D]=vt(n.TEXTURE_2D,n.TEXTURE_2D,1),bt[n.TEXTURE_CUBE_MAP]=vt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),bt[n.TEXTURE_2D_ARRAY]=vt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),bt[n.TEXTURE_3D]=vt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),rt(n.DEPTH_TEST),a.setFunc(Fs),_e(!1),zi(wc),rt(n.CULL_FACE),Te(Li);function rt(C){u[C]!==!0&&(n.enable(C),u[C]=!0)}function Lt(C){u[C]!==!1&&(n.disable(C),u[C]=!1)}function le(C,Z){return C===n.FRAMEBUFFER?h[n.DRAW_FRAMEBUFFER]===Z&&h[n.READ_FRAMEBUFFER]===Z?!1:(n.bindFramebuffer(n.FRAMEBUFFER,Z),h[n.DRAW_FRAMEBUFFER]=Z,h[n.READ_FRAMEBUFFER]=Z,!0):h[C]===Z?!1:(n.bindFramebuffer(C,Z),h[C]=Z,!0)}function Rt(C){return C===n.FRAMEBUFFER&&(C=n.DRAW_FRAMEBUFFER),h[C]||null}function Zt(C,Z){let et=p,nt=!1;if(C){et=d.get(Z),et===void 0&&(et=[],d.set(Z,et));let pt=C.textures;if(et.length!==pt.length||et[0]!==n.COLOR_ATTACHMENT0){for(let mt=0,Ut=pt.length;mt<Ut;mt++)et[mt]=n.COLOR_ATTACHMENT0+mt;et.length=pt.length,nt=!0}}else et[0]!==n.BACK&&(et[0]=n.BACK,nt=!0);nt&&n.drawBuffers(et)}function ce(C){return x!==C?(n.useProgram(C),x=C,!0):!1}let $t={[cs]:n.FUNC_ADD,[Vu]:n.FUNC_SUBTRACT,[Wu]:n.FUNC_REVERSE_SUBTRACT};$t[qu]=n.MIN,$t[Xu]=n.MAX;let qe={[Yu]:n.ZERO,[Ur]:n.ONE,[ju]:n.SRC_COLOR,[Rc]:n.SRC_ALPHA,[td]:n.SRC_ALPHA_SATURATE,[$u]:n.DST_COLOR,[Ku]:n.DST_ALPHA,[Zu]:n.ONE_MINUS_SRC_COLOR,[Cc]:n.ONE_MINUS_SRC_ALPHA,[Qu]:n.ONE_MINUS_DST_COLOR,[Ju]:n.ONE_MINUS_DST_ALPHA,[ed]:n.CONSTANT_COLOR,[id]:n.ONE_MINUS_CONSTANT_COLOR,[nd]:n.CONSTANT_ALPHA,[sd]:n.ONE_MINUS_CONSTANT_ALPHA};function Te(C,Z,et,nt,pt,mt,Ut,it,Wt,At){if(C===Li){g===!0&&(Lt(n.BLEND),g=!1);return}if(g===!1&&(rt(n.BLEND),g=!0),C!==_o){if(C!==m||At!==R){if((y!==cs||A!==cs)&&(n.blendEquation(n.FUNC_ADD),y=cs,A=cs),At)switch(C){case Ks:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Tc:n.blendFunc(n.ONE,n.ONE);break;case Ac:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ec:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Dt("WebGLState: Invalid blending: ",C);break}else switch(C){case Ks:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Tc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ac:Dt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ec:Dt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Dt("WebGLState: Invalid blending: ",C);break}T=null,_=null,b=null,v=null,w.set(0,0,0),P=0,m=C,R=At}return}pt=pt||Z,mt=mt||et,Ut=Ut||nt,(Z!==y||pt!==A)&&(n.blendEquationSeparate($t[Z],$t[pt]),y=Z,A=pt),(et!==T||nt!==_||mt!==b||Ut!==v)&&(n.blendFuncSeparate(qe[et],qe[nt],qe[mt],qe[Ut]),T=et,_=nt,b=mt,v=Ut),(it.equals(w)===!1||Wt!==P)&&(n.blendColor(it.r,it.g,it.b,Wt),w.copy(it),P=Wt),m=C,R=!1}function Mi(C,Z){C.side===Ii?Lt(n.CULL_FACE):rt(n.CULL_FACE);let et=C.side===oi;Z&&(et=!et),_e(et),C.blending===Ks&&C.transparent===!1?Te(Li):Te(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let nt=C.stencilWrite;o.setTest(nt),nt&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),mi(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?rt(n.SAMPLE_ALPHA_TO_COVERAGE):Lt(n.SAMPLE_ALPHA_TO_COVERAGE)}function _e(C){N!==C&&(C?n.frontFace(n.CW):n.frontFace(n.CCW),N=C)}function zi(C){C!==ku?(rt(n.CULL_FACE),C!==U&&(C===wc?n.cullFace(n.BACK):C===Gu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Lt(n.CULL_FACE),U=C}function Xe(C){C!==I&&(B&&n.lineWidth(C),I=C)}function mi(C,Z,et){C?(rt(n.POLYGON_OFFSET_FILL),(O!==Z||z!==et)&&(O=Z,z=et,a.getReversed()&&(Z=-Z,et=-et),n.polygonOffset(Z,et))):Lt(n.POLYGON_OFFSET_FILL)}function bi(C){C?rt(n.SCISSOR_TEST):Lt(n.SCISSOR_TEST)}function Si(C){C===void 0&&(C=n.TEXTURE0+k-1),X!==C&&(n.activeTexture(C),X=C)}function F(C,Z,et){et===void 0&&(X===null?et=n.TEXTURE0+k-1:et=X);let nt=Q[et];nt===void 0&&(nt={type:void 0,texture:void 0},Q[et]=nt),(nt.type!==C||nt.texture!==Z)&&(X!==et&&(n.activeTexture(et),X=et),n.bindTexture(C,Z||bt[C]),nt.type=C,nt.texture=Z)}function wi(){let C=Q[X];C!==void 0&&C.type!==void 0&&(n.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function Me(){try{n.compressedTexImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function be(){try{n.compressedTexImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function ht(){try{n.texSubImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function Le(){try{n.texSubImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function Ft(){try{n.compressedTexSubImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function Ht(){try{n.compressedTexSubImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function E(){try{n.texStorage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function M(){try{n.texStorage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function G(){try{n.texImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function tt(){try{n.texImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function $(C){return f[C]!==void 0?f[C]:n.getParameter(C)}function at(C,Z){f[C]!==Z&&(n.pixelStorei(C,Z),f[C]=Z)}function ut(C){Y.equals(C)===!1&&(n.scissor(C.x,C.y,C.z,C.w),Y.copy(C))}function K(C){st.equals(C)===!1&&(n.viewport(C.x,C.y,C.z,C.w),st.copy(C))}function J(C,Z){let et=c.get(Z);et===void 0&&(et=new WeakMap,c.set(Z,et));let nt=et.get(C);nt===void 0&&(nt=n.getUniformBlockIndex(Z,C.name),n.uniformBlockBinding(Z,nt,nt),et.set(C,nt))}function ot(C,Z,et){let pt=c.get(Z).get(C);l[pt]!==et&&(n.bindBufferBase(n.UNIFORM_BUFFER,pt,et),l[pt]=et)}function Mt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},f={},X=null,Q={},h={},l={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,T=null,_=null,A=null,b=null,v=null,w=new ee(0,0,0),P=0,R=!1,N=null,U=null,I=null,O=null,z=null,Y.set(0,0,n.canvas.width,n.canvas.height),st.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:rt,disable:Lt,bindFramebuffer:le,getBoundFramebuffer:Rt,drawBuffers:Zt,useProgram:ce,setBlending:Te,setMaterial:Mi,setFlipSided:_e,setCullFace:zi,setLineWidth:Xe,setPolygonOffset:mi,setScissorTest:bi,activeTexture:Si,bindTexture:F,unbindTexture:wi,compressedTexImage2D:Me,compressedTexImage3D:be,texImage2D:G,texImage3D:tt,pixelStorei:at,getParameter:$,updateUBOMapping:J,uniformBlockBinding:ot,texStorage2D:E,texStorage3D:M,texSubImage2D:ht,texSubImage3D:Le,compressedTexSubImage2D:Ft,compressedTexSubImage3D:Ht,scissor:ut,viewport:K,reset:Mt}}function Kx(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new _t,u=new WeakMap,f=new Set,h,d=new WeakMap,p=new Set,x=new FinalizationRegistry(E=>p.delete(E)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(E,M){return g?new OffscreenCanvas(E,M):yr("canvas")}function y(E,M,G){let tt=1,$=Ht(E);if(($.width>G||$.height>G)&&(tt=G/Math.max($.width,$.height)),tt<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let at=Math.floor(tt*$.width),ut=Math.floor(tt*$.height);h===void 0&&(h=m(at,ut));let K=M?m(at,ut):h;return K.width=at,K.height=ut,K.getContext("2d").drawImage(E,0,0,at,ut),Ot("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+at+"x"+ut+")."),K}else return"data"in E&&Ot("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),E;return E}function T(E){return E.type===Re&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:E.generateMipmaps}function _(E){n.generateMipmap(E)}function A(E){return E.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?n.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(E,M,G,tt,$,at=!1){if(E!==null){if(n[E]!==void 0)return n[E];Ot("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let ut;tt&&(ut=t.get("EXT_texture_norm16"),ut||Ot("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=M;if(M===n.RED&&(G===n.FLOAT&&(K=n.R32F),G===n.HALF_FLOAT&&(K=n.R16F),G===n.UNSIGNED_BYTE&&(K=n.R8),G===n.UNSIGNED_SHORT&&ut&&(K=ut.R16_EXT),G===n.SHORT&&ut&&(K=ut.R16_SNORM_EXT)),M===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(K=n.R8UI),G===n.UNSIGNED_SHORT&&(K=n.R16UI),G===n.UNSIGNED_INT&&(K=n.R32UI),G===n.BYTE&&(K=n.R8I),G===n.SHORT&&(K=n.R16I),G===n.INT&&(K=n.R32I)),M===n.RG&&(G===n.FLOAT&&(K=n.RG32F),G===n.HALF_FLOAT&&(K=n.RG16F),G===n.UNSIGNED_BYTE&&(K=n.RG8),G===n.UNSIGNED_SHORT&&ut&&(K=ut.RG16_EXT),G===n.SHORT&&ut&&(K=ut.RG16_SNORM_EXT)),M===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(K=n.RG8UI),G===n.UNSIGNED_SHORT&&(K=n.RG16UI),G===n.UNSIGNED_INT&&(K=n.RG32UI),G===n.BYTE&&(K=n.RG8I),G===n.SHORT&&(K=n.RG16I),G===n.INT&&(K=n.RG32I)),M===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(K=n.RGB8UI),G===n.UNSIGNED_SHORT&&(K=n.RGB16UI),G===n.UNSIGNED_INT&&(K=n.RGB32UI),G===n.BYTE&&(K=n.RGB8I),G===n.SHORT&&(K=n.RGB16I),G===n.INT&&(K=n.RGB32I)),M===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),G===n.UNSIGNED_INT&&(K=n.RGBA32UI),G===n.BYTE&&(K=n.RGBA8I),G===n.SHORT&&(K=n.RGBA16I),G===n.INT&&(K=n.RGBA32I)),M===n.RGB&&(G===n.UNSIGNED_SHORT&&ut&&(K=ut.RGB16_EXT),G===n.SHORT&&ut&&(K=ut.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(K=n.R11F_G11F_B10F)),M===n.RGBA){let J=at?xr:te.getTransfer($);G===n.FLOAT&&(K=n.RGBA32F),G===n.HALF_FLOAT&&(K=n.RGBA16F),G===n.UNSIGNED_BYTE&&(K=J===re?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&ut&&(K=ut.RGBA16_EXT),G===n.SHORT&&ut&&(K=ut.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&t.get("EXT_color_buffer_float"),K}function v(E,M){let G;return E?M===null||M===Ki||M===hs?G=n.DEPTH24_STENCIL8:M===Re?G=n.DEPTH32F_STENCIL8:M===Js&&(G=n.DEPTH24_STENCIL8,Ot("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Ki||M===hs?G=n.DEPTH_COMPONENT24:M===Re?G=n.DEPTH_COMPONENT32F:M===Js&&(G=n.DEPTH_COMPONENT16),G}function w(E,M){return T(E)===!0||E.isFramebufferTexture&&E.minFilter!==ue&&E.minFilter!==Se?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function P(E){let M=new WeakRef(E);i.get(E).__ref=M,p.add(M),x.register(E,M,M)}function R(E){let M=i.get(E).__ref;M!==void 0&&(p.delete(M),x.unregister(M))}function N(E){I(E.target)}function U(E){O(E.target)}function I(E){E.removeEventListener("dispose",N),R(E),k(E),E.isVideoTexture&&u.delete(E),E.isHTMLTexture&&f.delete(E)}function O(E){E.removeEventListener("dispose",U),R(E),j(E)}function z(){for(let E of p){let M=E.deref();M!==void 0&&(M.isRenderTarget===!0?O(M):I(M))}p.clear(),f.clear()}function k(E){let M=i.get(E);if(M.__webglInit===void 0)return;let G=E.source,tt=d.get(G);if(tt){let $=tt[M.__cacheKey];$.usedTimes--,$.usedTimes===0&&B(E),Object.keys(tt).length===0&&d.delete(G)}i.remove(E)}function B(E){let M=i.get(E);n.deleteTexture(M.__webglTexture);let G=E.source,tt=d.get(G);delete tt[M.__cacheKey],a.memory.textures--}function j(E){let M=i.get(E);M.__depthDisposeCallback&&M.__depthDisposeCallback();let G=E.depthTexture;if(G&&G.renderTarget===E&&I(G),E.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(M.__webglFramebuffer[$]))for(let at=0;at<M.__webglFramebuffer[$].length;at++)n.deleteFramebuffer(M.__webglFramebuffer[$][at]);else n.deleteFramebuffer(M.__webglFramebuffer[$]);M.__webglDepthbuffer&&n.deleteRenderbuffer(M.__webglDepthbuffer[$])}else{if(Array.isArray(M.__webglFramebuffer))for(let $=0;$<M.__webglFramebuffer.length;$++)n.deleteFramebuffer(M.__webglFramebuffer[$]);else n.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&n.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&n.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let $=0;$<M.__webglColorRenderbuffer.length;$++)M.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(M.__webglColorRenderbuffer[$]);M.__webglDepthRenderbuffer&&n.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let tt=E.textures;for(let $=0,at=tt.length;$<at;$++){let ut=i.get(tt[$]);ut.__webglTexture&&(n.deleteTexture(ut.__webglTexture),a.memory.textures--),i.remove(tt[$])}i.remove(E)}let W=0;function X(){W=0}function Q(){return W}function ct(E){W=E}function Et(){let E=W;return E>=s.maxTextures&&Ot("WebGLTextures: Trying to use "+(E+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function Y(E){let M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.mipmapsAutoUpdate),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function st(E,M){let G=i.get(E);if(E.isVideoTexture&&Le(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&G.__version!==E.version){let tt=E.image;if(tt===null)Ot("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)Ot("WebGLRenderer: Texture marked for update but image is incomplete");else{Te(G,E,M);return}}else E.isExternalTexture&&(G.__webglTexture=E.sourceTexture?E.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+M)}function vt(E,M){let G=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&G.__version!==E.version){Te(G,E,M);return}else E.isExternalTexture&&(G.__webglTexture=E.sourceTexture?E.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+M)}function bt(E,M){let G=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&G.__version!==E.version){Te(G,E,M);return}e.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+M)}function rt(E,M){let G=i.get(E);if(E.version>0&&G.__version!==E.version){Mi(G,E,M);return}e.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+M)}let Lt={[Yi]:n.REPEAT,[rn]:n.CLAMP_TO_EDGE,[qa]:n.MIRRORED_REPEAT},le={[ue]:n.NEAREST,[Mo]:n.NEAREST_MIPMAP_NEAREST,[zc]:n.NEAREST_MIPMAP_LINEAR,[Se]:n.LINEAR,[od]:n.LINEAR_MIPMAP_NEAREST,[Di]:n.LINEAR_MIPMAP_LINEAR},Rt={[ud]:n.NEVER,[Kc]:n.ALWAYS,[dd]:n.LESS,[jc]:n.LEQUAL,[fd]:n.EQUAL,[Zc]:n.GEQUAL,[pd]:n.GREATER,[md]:n.NOTEQUAL};function Zt(E,M){let G=M.magFilter,tt=M.minFilter;if(M.type===Re&&M.format!==on&&M.format!==pn&&t.has("OES_texture_float_linear")===!1&&((G!==ue||tt!==ue&&tt!==Mo)&&an("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=ue,tt=tt!==ue&&tt!==Se&&M.mipmaps.length>0?Mo:ue),n.texParameteri(E,n.TEXTURE_WRAP_S,Lt[M.wrapS]),n.texParameteri(E,n.TEXTURE_WRAP_T,Lt[M.wrapT]),(E===n.TEXTURE_3D||E===n.TEXTURE_2D_ARRAY)&&n.texParameteri(E,n.TEXTURE_WRAP_R,Lt[M.wrapR]),n.texParameteri(E,n.TEXTURE_MAG_FILTER,le[G]),n.texParameteri(E,n.TEXTURE_MIN_FILTER,le[tt]),M.compareFunction&&(n.texParameteri(E,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(E,n.TEXTURE_COMPARE_FUNC,Rt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===ue||M.minFilter!==zc&&M.minFilter!==Di||M.type===Re&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||i.get(M).__currentAnisotropy){let $=t.get("EXT_texture_filter_anisotropic");n.texParameterf(E,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),i.get(M).__currentAnisotropy=M.anisotropy}}}function ce(E,M){let G=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",N),P(M));let tt=M.source,$=d.get(tt);$===void 0&&($={},d.set(tt,$));let at=Y(M);if(at!==E.__cacheKey){$[at]===void 0&&($[at]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),$[at].usedTimes++;let ut=$[E.__cacheKey];ut!==void 0&&($[E.__cacheKey].usedTimes--,ut.usedTimes===0&&B(M)),E.__cacheKey=at,E.__webglTexture=$[at].texture}return G}function $t(E,M,G){return Math.floor(Math.floor(E/G)/M)}function qe(E,M,G,tt){let at=E.updateRanges;if(at.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,M.width,M.height,G,tt,M.data);else{at.sort((Mt,C)=>Mt.start-C.start);let ut=0;for(let Mt=1;Mt<at.length;Mt++){let C=at[ut],Z=at[Mt],et=C.start+C.count,nt=$t(Z.start,M.width,4),pt=$t(C.start,M.width,4);Z.start<=et+1&&nt===pt&&$t(Z.start+Z.count-1,M.width,4)===nt?C.count=Math.max(C.count,Z.start+Z.count-C.start):(++ut,at[ut]=Z)}at.length=ut+1;let K=e.getParameter(n.UNPACK_ROW_LENGTH),J=e.getParameter(n.UNPACK_SKIP_PIXELS),ot=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,M.width);for(let Mt=0,C=at.length;Mt<C;Mt++){let Z=at[Mt],et=Math.floor(Z.start/4),nt=Math.ceil(Z.count/4),pt=et%M.width,mt=Math.floor(et/M.width),Ut=nt,it=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,pt),e.pixelStorei(n.UNPACK_SKIP_ROWS,mt),e.texSubImage2D(n.TEXTURE_2D,0,pt,mt,Ut,it,G,tt,M.data)}E.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,K),e.pixelStorei(n.UNPACK_SKIP_PIXELS,J),e.pixelStorei(n.UNPACK_SKIP_ROWS,ot)}}function Te(E,M,G){let tt=n.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(tt=n.TEXTURE_2D_ARRAY),M.isData3DTexture&&(tt=n.TEXTURE_3D);let $=ce(E,M),at=M.source;e.bindTexture(tt,E.__webglTexture,n.TEXTURE0+G);let ut=i.get(at);if(at.version!==ut.__version||$===!0){if(e.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let it=te.getPrimaries(te.workingColorSpace),Wt=M.colorSpace===Pn?null:te.getPrimaries(M.colorSpace),At=M.colorSpace===Pn||it===Wt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,M.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,At)}e.pixelStorei(n.UNPACK_ALIGNMENT,M.unpackAlignment);let J=y(M.image,!1,s.maxTextureSize);J=Ft(M,J);let ot=r.convert(M.format,M.colorSpace),Mt=r.convert(M.type),C=b(M.internalFormat,ot,Mt,M.normalized,M.colorSpace,M.isVideoTexture);Zt(tt,M);let Z,et=M.mipmaps,nt=M.isVideoTexture!==!0,pt=ut.__version===void 0||$===!0,mt=at.dataReady,Ut=w(M,J);if(M.isDepthTexture)C=v(M.format===pn,M.type),pt&&(nt?e.texStorage2D(n.TEXTURE_2D,1,C,J.width,J.height):e.texImage2D(n.TEXTURE_2D,0,C,J.width,J.height,0,ot,Mt,null));else if(M.isDataTexture)if(et.length>0){nt&&pt&&e.texStorage2D(n.TEXTURE_2D,Ut,C,et[0].width,et[0].height);for(let it=0,Wt=et.length;it<Wt;it++)Z=et[it],nt?mt&&e.texSubImage2D(n.TEXTURE_2D,it,0,0,Z.width,Z.height,ot,Mt,Z.data):e.texImage2D(n.TEXTURE_2D,it,C,Z.width,Z.height,0,ot,Mt,Z.data);M.generateMipmaps=!1}else nt?(pt&&e.texStorage2D(n.TEXTURE_2D,Ut,C,J.width,J.height),mt&&qe(M,J,ot,Mt)):e.texImage2D(n.TEXTURE_2D,0,C,J.width,J.height,0,ot,Mt,J.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){nt&&pt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ut,C,et[0].width,et[0].height,J.depth);for(let it=0,Wt=et.length;it<Wt;it++)if(Z=et[it],M.format!==ke)if(ot!==null)if(nt){if(mt)if(M.layerUpdates.size>0){let At=nh(Z.width,Z.height,M.format,M.type);for(let gt of M.layerUpdates){let Xt=Z.data.subarray(gt*At/Z.data.BYTES_PER_ELEMENT,(gt+1)*At/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,gt,Z.width,Z.height,1,ot,Xt)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,Z.width,Z.height,J.depth,ot,Z.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,it,C,Z.width,Z.height,J.depth,0,Z.data,0,0);else Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else nt?mt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,Z.width,Z.height,J.depth,ot,Mt,Z.data):e.texImage3D(n.TEXTURE_2D_ARRAY,it,C,Z.width,Z.height,J.depth,0,ot,Mt,Z.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{nt&&pt&&e.texStorage2D(n.TEXTURE_2D,Ut,C,et[0].width,et[0].height);for(let it=0,Wt=et.length;it<Wt;it++)Z=et[it],M.format!==ke?ot!==null?nt?mt&&e.compressedTexSubImage2D(n.TEXTURE_2D,it,0,0,Z.width,Z.height,ot,Z.data):e.compressedTexImage2D(n.TEXTURE_2D,it,C,Z.width,Z.height,0,Z.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):nt?mt&&e.texSubImage2D(n.TEXTURE_2D,it,0,0,Z.width,Z.height,ot,Mt,Z.data):e.texImage2D(n.TEXTURE_2D,it,C,Z.width,Z.height,0,ot,Mt,Z.data)}else if(M.isDataArrayTexture)if(nt){if(pt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ut,C,J.width,J.height,J.depth),mt)if(M.layerUpdates.size>0){let it=nh(J.width,J.height,M.format,M.type);for(let Wt of M.layerUpdates){let At=J.data.subarray(Wt*it/J.data.BYTES_PER_ELEMENT,(Wt+1)*it/J.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Wt,J.width,J.height,1,ot,Mt,At)}M.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,ot,Mt,J.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,C,J.width,J.height,J.depth,0,ot,Mt,J.data);else if(M.isData3DTexture)nt?(pt&&e.texStorage3D(n.TEXTURE_3D,Ut,C,J.width,J.height,J.depth),mt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,ot,Mt,J.data)):e.texImage3D(n.TEXTURE_3D,0,C,J.width,J.height,J.depth,0,ot,Mt,J.data);else if(M.isFramebufferTexture){if(pt)if(nt)e.texStorage2D(n.TEXTURE_2D,Ut,C,J.width,J.height);else{let it=J.width,Wt=J.height;for(let At=0;At<Ut;At++)e.texImage2D(n.TEXTURE_2D,At,C,it,Wt,0,ot,Mt,null),it>>=1,Wt>>=1}}else if(M.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let it=n.canvas;if(it.getAttribute("content")!=="drawable"&&it.setAttribute("content","drawable"),J.hasAttribute("drawable")||J.setAttribute("drawable",""),J.parentNode!==it){it.appendChild(J),f.add(M),it.onpaint=Xt=>{let Pe=Xt.changedElements;for(let ki of f)Pe.includes(ki.image)&&(ki.needsUpdate=!0)},it.requestPaint();return}let Wt;try{Wt=it.getElementImageDefaultSize(J)}catch(Xt){if(Xt.name!=="InvalidStateError")throw Xt;it.requestPaint();return}let At=Math.ceil(Wt.width),gt=Math.ceil(Wt.height);if(At===0||gt===0)return;(pt||E.__width!==At||E.__height!==gt)&&(e.texImage2D(n.TEXTURE_2D,0,n.RGBA8,At,gt,0,n.RGBA,n.UNSIGNED_BYTE,null),E.__width=At,E.__height=gt),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,J,{width:At,height:gt}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(et.length>0){if(nt&&pt){let it=Ht(et[0]);e.texStorage2D(n.TEXTURE_2D,Ut,C,it.width,it.height)}for(let it=0,Wt=et.length;it<Wt;it++)Z=et[it],nt?mt&&e.texSubImage2D(n.TEXTURE_2D,it,0,0,ot,Mt,Z):e.texImage2D(n.TEXTURE_2D,it,C,ot,Mt,Z);M.generateMipmaps=!1}else if(nt){if(pt){let it=Ht(J);e.texStorage2D(n.TEXTURE_2D,Ut,C,it.width,it.height)}mt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,ot,Mt,J)}else e.texImage2D(n.TEXTURE_2D,0,C,ot,Mt,J);T(M)&&M.mipmapsAutoUpdate===!0&&_(tt),ut.__version=at.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function Mi(E,M,G){if(M.image.length!==6)return;let tt=ce(E,M),$=M.source;e.bindTexture(n.TEXTURE_CUBE_MAP,E.__webglTexture,n.TEXTURE0+G);let at=i.get($);if($.version!==at.__version||tt===!0){e.activeTexture(n.TEXTURE0+G);let ut=te.getPrimaries(te.workingColorSpace),K=M.colorSpace===Pn?null:te.getPrimaries(M.colorSpace),J=M.colorSpace===Pn||ut===K?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,M.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,M.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);let ot=M.isCompressedTexture||M.image[0].isCompressedTexture,Mt=M.image[0]&&M.image[0].isDataTexture,C=[];for(let gt=0;gt<6;gt++)!ot&&!Mt?C[gt]=y(M.image[gt],!0,s.maxCubemapSize):C[gt]=Mt?M.image[gt].image:M.image[gt],C[gt]=Ft(M,C[gt]);let Z=C[0],et=r.convert(M.format,M.colorSpace),nt=r.convert(M.type),pt=b(M.internalFormat,et,nt,M.normalized,M.colorSpace),mt=M.isVideoTexture!==!0,Ut=at.__version===void 0||tt===!0,it=$.dataReady,Wt=w(M,Z);Zt(n.TEXTURE_CUBE_MAP,M);let At;if(M.isDepthTexture){if(pt=v(M.format===pn,M.type),Ut)if(mt)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,pt,Z.width,Z.height);else for(let gt=0;gt<6;gt++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,pt,Z.width,Z.height,0,et,nt,null)}else if(ot){mt&&Ut&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Wt,pt,Z.width,Z.height);for(let gt=0;gt<6;gt++){At=C[gt].mipmaps;for(let Xt=0;Xt<At.length;Xt++){let Pe=At[Xt];M.format!==ke?et!==null?mt?it&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,0,0,Pe.width,Pe.height,et,Pe.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,pt,Pe.width,Pe.height,0,Pe.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):mt?it&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,0,0,Pe.width,Pe.height,et,nt,Pe.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,pt,Pe.width,Pe.height,0,et,nt,Pe.data)}}}else{if(At=M.mipmaps,mt&&Ut){At.length>0&&Wt++;let gt=Ht(C[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Wt,pt,gt.width,gt.height)}for(let gt=0;gt<6;gt++)if(Mt){mt?it&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,C[gt].width,C[gt].height,et,nt,C[gt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,pt,C[gt].width,C[gt].height,0,et,nt,C[gt].data);for(let Xt=0;Xt<At.length;Xt++){let ki=At[Xt].image[gt].image;mt?it&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,0,0,ki.width,ki.height,et,nt,ki.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,pt,ki.width,ki.height,0,et,nt,ki.data)}}else{mt?it&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,et,nt,C[gt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,pt,et,nt,C[gt]);for(let Xt=0;Xt<At.length;Xt++){let Pe=At[Xt];mt?it&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,0,0,et,nt,Pe.image[gt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,pt,et,nt,Pe.image[gt])}}}T(M)&&M.mipmapsAutoUpdate===!0&&_(n.TEXTURE_CUBE_MAP),at.__version=$.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function _e(E,M,G,tt,$,at){let ut=r.convert(G.format,G.colorSpace),K=r.convert(G.type),J=b(G.internalFormat,ut,K,G.normalized,G.colorSpace),ot=i.get(M),Mt=i.get(G);if(Mt.__renderTarget=M,!ot.__hasExternalTextures){let C=Math.max(1,M.width>>at),Z=Math.max(1,M.height>>at);$===n.TEXTURE_3D||$===n.TEXTURE_2D_ARRAY?e.texImage3D($,at,J,C,Z,M.depth,0,ut,K,null):e.texImage2D($,at,J,C,Z,0,ut,K,null)}e.bindFramebuffer(n.FRAMEBUFFER,E),ht(M)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,tt,$,Mt.__webglTexture,0,be(M)):($===n.TEXTURE_2D||$>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,tt,$,Mt.__webglTexture,at),e.bindFramebuffer(n.FRAMEBUFFER,null)}function zi(E,M,G){if(n.bindRenderbuffer(n.RENDERBUFFER,E),M.depthBuffer){let tt=M.depthTexture,$=tt&&tt.isDepthTexture?tt.type:null,at=v(M.stencilBuffer,$),ut=M.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ht(M)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,be(M),at,M.width,M.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,be(M),at,M.width,M.height):n.renderbufferStorage(n.RENDERBUFFER,at,M.width,M.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ut,n.RENDERBUFFER,E)}else{let tt=M.textures;for(let $=0;$<tt.length;$++){let at=tt[$],ut=r.convert(at.format,at.colorSpace),K=r.convert(at.type),J=b(at.internalFormat,ut,K,at.normalized,at.colorSpace);ht(M)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,be(M),J,M.width,M.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,be(M),J,M.width,M.height):n.renderbufferStorage(n.RENDERBUFFER,J,M.width,M.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Xe(E,M,G){let tt=M.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=i.get(M.depthTexture);$.__renderTarget=M;let at=tt?M.depthTexture.image[0]:M.depthTexture.image;(!$.__webglTexture||at.width!==M.width||at.height!==M.height)&&(at.width=M.width,at.height=M.height,M.depthTexture.needsUpdate=!0),tt?rt(M.depthTexture,0):st(M.depthTexture,0);let ut=$.__webglTexture,K=be(M),J=tt?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,ot=M.depthTexture.format===pn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(M.depthTexture.format===on)ht(M)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,J,ut,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,ot,J,ut,0);else if(M.depthTexture.format===pn)ht(M)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,J,ut,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,ot,J,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function mi(E){let M=i.get(E),G=E.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==E.depthTexture){let tt=E.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),tt){let $=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,tt.removeEventListener("dispose",$)};tt.addEventListener("dispose",$),M.__depthDisposeCallback=$}M.__boundDepthTexture=tt}if(E.depthTexture&&!M.__autoAllocateDepthBuffer)if(G)for(let tt=0;tt<6;tt++)Xe(M.__webglFramebuffer[tt],E,tt);else E.texture.mipmaps.length>0?Xe(M.__webglFramebuffer[0],E,0):Xe(M.__webglFramebuffer,E,0);else if(G){M.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer[tt]),M.__webglDepthbuffer[tt]===void 0)M.__webglDepthbuffer[tt]=n.createRenderbuffer(),zi(M.__webglDepthbuffer[tt],E,!1);else{let $=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,at=M.__webglDepthbuffer[tt];n.bindRenderbuffer(n.RENDERBUFFER,at),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,at)}}else if(E.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=n.createRenderbuffer(),zi(M.__webglDepthbuffer,E,!1);else{let $=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,at=M.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,at),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,at)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function bi(E,M,G){let tt=i.get(E);M!==void 0&&_e(tt.__webglFramebuffer,E,E.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&mi(E)}function Si(E){let M=E.texture,G=i.get(E),tt=i.get(M);E.addEventListener("dispose",U),P(E);let $=E.textures,at=E.isWebGLCubeRenderTarget===!0,ut=$.length>1;if(ut||(tt.__webglTexture===void 0&&(tt.__webglTexture=n.createTexture()),tt.__version=M.version,a.memory.textures++),at){G.__webglFramebuffer=[];for(let K=0;K<6;K++)if(M.mipmaps.length>0){G.__webglFramebuffer[K]=[];for(let J=0;J<M.mipmaps.length;J++)G.__webglFramebuffer[K][J]=n.createFramebuffer()}else G.__webglFramebuffer[K]=n.createFramebuffer()}else{if(M.mipmaps.length>0){G.__webglFramebuffer=[];for(let K=0;K<M.mipmaps.length;K++)G.__webglFramebuffer[K]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(ut)for(let K=0,J=$.length;K<J;K++){let ot=i.get($[K]);ot.__webglTexture===void 0&&(ot.__webglTexture=n.createTexture(),a.memory.textures++)}if(E.samples>0&&ht(E)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let K=0;K<$.length;K++){let J=$[K];G.__webglColorRenderbuffer[K]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[K]);let ot=r.convert(J.format,J.colorSpace),Mt=r.convert(J.type),C=b(J.internalFormat,ot,Mt,J.normalized,J.colorSpace,E.isXRRenderTarget===!0),Z=be(E);n.renderbufferStorageMultisample(n.RENDERBUFFER,Z,C,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+K,n.RENDERBUFFER,G.__webglColorRenderbuffer[K])}n.bindRenderbuffer(n.RENDERBUFFER,null),E.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),zi(G.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(at){e.bindTexture(n.TEXTURE_CUBE_MAP,tt.__webglTexture),Zt(n.TEXTURE_CUBE_MAP,M);for(let K=0;K<6;K++)if(M.mipmaps.length>0)for(let J=0;J<M.mipmaps.length;J++)_e(G.__webglFramebuffer[K][J],E,M,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+K,J);else _e(G.__webglFramebuffer[K],E,M,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);T(M)?_(n.TEXTURE_CUBE_MAP):M.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let K=0,J=$.length;K<J;K++){let ot=$[K],Mt=i.get(ot),C=n.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(C=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(C,Mt.__webglTexture),Zt(C,ot),_e(G.__webglFramebuffer,E,ot,n.COLOR_ATTACHMENT0+K,C,0),T(ot)&&_(C)}e.unbindTexture()}else{let K=n.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(K=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(K,tt.__webglTexture),Zt(K,M),M.mipmaps.length>0)for(let J=0;J<M.mipmaps.length;J++)_e(G.__webglFramebuffer[J],E,M,n.COLOR_ATTACHMENT0,K,J);else _e(G.__webglFramebuffer,E,M,n.COLOR_ATTACHMENT0,K,0);T(M)?_(K):M.mipmaps.length>0&&n.texParameteri(K,n.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),e.unbindTexture()}E.depthBuffer&&mi(E)}function F(E){let M=E.textures;for(let G=0,tt=M.length;G<tt;G++){let $=M[G];if(T($)&&$.mipmapsAutoUpdate===!0){let at=A(E),ut=i.get($).__webglTexture;e.bindTexture(at,ut),_(at),e.unbindTexture()}}}let wi=[];function Me(E){if(E.samples>0){if(ht(E)===!1){let M=E.textures,G=E.width,tt=E.height,$=n.COLOR_BUFFER_BIT,at=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ut=i.get(E),K=M.length>1;if(K)for(let ot=0;ot<M.length;ot++)e.bindFramebuffer(n.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ot,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,ut.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ot,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),E.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let ot=0;ot<M.length;ot++){if(E.resolveDepthBuffer&&(E.depthBuffer&&($|=n.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&($|=n.STENCIL_BUFFER_BIT)),K){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ut.__webglColorRenderbuffer[ot]);let Mt=i.get(M[ot]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Mt,0)}n.blitFramebuffer(0,0,G,tt,0,0,G,tt,$,n.NEAREST),l===!0&&(wi.length=0,wi.push(n.COLOR_ATTACHMENT0+ot),E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&wi.push(at),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,wi))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),K)for(let ot=0;ot<M.length;ot++){e.bindFramebuffer(n.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ot,n.RENDERBUFFER,ut.__webglColorRenderbuffer[ot]);let Mt=i.get(M[ot]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,ut.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ot,n.TEXTURE_2D,Mt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&l){let M=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[M])}}}function be(E){return Math.min(s.maxSamples,E.samples)}function ht(E){let M=i.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Le(E){let M=a.render.frame;u.get(E)!==M&&(u.set(E,M),E.update())}function Ft(E,M){let G=E.colorSpace,tt=E.format,$=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||G!==gr&&G!==Pn&&(te.getTransfer(G)===re?(tt!==ke||$!==li)&&Ot("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Dt("WebGLTextures: Unsupported texture color space:",G)),M}function Ht(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=Et,this.resetTextureUnits=X,this.getTextureUnits=Q,this.setTextureUnits=ct,this.setTexture2D=st,this.setTexture2DArray=vt,this.setTexture3D=bt,this.setTextureCube=rt,this.rebindTextures=bi,this.setupRenderTarget=Si,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=Me,this.setupDepthRenderbuffer=mi,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=ht,this.dispose=z}function Jx(n,t){function e(i,s=Pn){let r,a=te.getTransfer(s);if(i===li)return n.UNSIGNED_BYTE;if(i===So)return n.UNSIGNED_SHORT_4_4_4_4;if(i===wo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Hc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Vc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===kc)return n.BYTE;if(i===Gc)return n.SHORT;if(i===Js)return n.UNSIGNED_SHORT;if(i===bo)return n.INT;if(i===Ki)return n.UNSIGNED_INT;if(i===Re)return n.FLOAT;if(i===ze)return n.HALF_FLOAT;if(i===Wc)return n.ALPHA;if(i===qc)return n.RGB;if(i===ke)return n.RGBA;if(i===on)return n.DEPTH_COMPONENT;if(i===pn)return n.DEPTH_STENCIL;if(i===Xc)return n.RED;if(i===To)return n.RED_INTEGER;if(i===jn)return n.RG;if(i===Ao)return n.RG_INTEGER;if(i===Eo)return n.RGBA_INTEGER;if(i===zr||i===kr||i===Gr||i===Hr)if(a===re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===zr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===zr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===kr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Gr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ro||i===Co||i===Po||i===Io)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ro)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Co)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Po)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Io)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Lo||i===Do||i===No||i===Fo||i===Uo||i===Vr||i===Oo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Lo||i===Do)return a===re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===No)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Fo)return r.COMPRESSED_R11_EAC;if(i===Uo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Vr)return r.COMPRESSED_RG11_EAC;if(i===Oo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Bo||i===zo||i===ko||i===Go||i===Ho||i===Vo||i===Wo||i===qo||i===Xo||i===Yo||i===jo||i===Zo||i===Ko||i===Jo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Bo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===zo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ko)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Go)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ho)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Vo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Wo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===qo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Xo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Yo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===jo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Zo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ko)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Jo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===$o||i===Qo||i===tl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===$o)return a===re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Qo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===el||i===il||i===Wr||i===nl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===el)return r.COMPRESSED_RED_RGTC1_EXT;if(i===il)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Wr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===nl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===hs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var $x=`
void main() {

gl_Position = vec4( position, 1.0 );

}`,Qx=`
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

}`,fh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Tr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new un({vertexShader:$x,fragmentShader:Qx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ye(new Pr(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ph=class extends ln{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,f=null,h=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new fh,m={},y=e.getContextAttributes(),T=null,_=null,A=[],b=[],v=new _t,w=null,P=null,R=new ri;R.viewport=new ne;let N=new ri;N.viewport=new ne;let U=[R,N],I=new yo,O=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let st=A[Y];return st===void 0&&(st=new Gs,A[Y]=st),st.getTargetRaySpace()},this.getControllerGrip=function(Y){let st=A[Y];return st===void 0&&(st=new Gs,A[Y]=st),st.getGripSpace()},this.getHand=function(Y){let st=A[Y];return st===void 0&&(st=new Gs,A[Y]=st),st.getHandSpace()};function k(Y){let st=b.indexOf(Y.inputSource);if(st===-1)return;let vt=A[st];vt!==void 0&&(vt.update(Y.inputSource,Y.frame,c||a),vt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function B(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",j);for(let Y=0;Y<A.length;Y++){let st=b[Y];st!==null&&(b[Y]=null,A[Y].disconnect(st))}O=null,z=null,g.reset();for(let Y in m)delete m[Y];if(t.setRenderTarget(T),d=null,h=null,f=null,s=null,_=null,Et.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(v.width,v.height,!1),P!==null){let Y=P.camera;Y.fov=P.fov,Y.zoom=P.zoom,Y.updateProjectionMatrix(),P=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&Ot("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&Ot("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(T=t.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",B),s.addEventListener("inputsourceschange",j),y.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let vt=null,bt=null,rt=null;y.depth&&(rt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,vt=y.stencil?pn:on,bt=y.stencil?hs:Ki);let Lt={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:r};f=this.getBinding(),h=f.createProjectionLayer(Lt),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),_=new ai(h.textureWidth,h.textureHeight,{format:ke,type:li,depthTexture:new Ci(h.textureWidth,h.textureHeight,bt,void 0,void 0,void 0,void 0,void 0,void 0,vt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let vt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,vt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new ai(d.framebufferWidth,d.framebufferHeight,{format:ke,type:li,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Et.setContext(s),Et.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function j(Y){for(let st=0;st<Y.removed.length;st++){let vt=Y.removed[st],bt=b.indexOf(vt);bt>=0&&(b[bt]=null,A[bt].disconnect(vt))}for(let st=0;st<Y.added.length;st++){let vt=Y.added[st],bt=b.indexOf(vt);if(bt===-1){for(let Lt=0;Lt<A.length;Lt++)if(Lt>=b.length){b.push(vt),bt=Lt;break}else if(b[Lt]===null){b[Lt]=vt,bt=Lt;break}if(bt===-1)break}let rt=A[bt];rt&&rt.connect(vt)}}function W(Y,st){st===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(st.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let st=Y.near,vt=Y.far;g.texture!==null&&(g.depthNear>0&&(st=g.depthNear),g.depthFar>0&&(vt=g.depthFar)),I.near=N.near=R.near=st,I.far=N.far=R.far=vt,(O!==I.near||z!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),O=I.near,z=I.far),I.layers.mask=Y.layers.mask|6,R.layers.mask=I.layers.mask&-5,N.layers.mask=I.layers.mask&-3;let bt=Y.parent,rt=I.cameras;W(I,bt);for(let Lt=0;Lt<rt.length;Lt++)W(rt[Lt],bt);I.projectionMatrix.copy(R.projectionMatrix),I.projectionMatrixInverse.copy(R.projectionMatrixInverse),P===null&&Y.isPerspectiveCamera&&(P={camera:Y,fov:Y.fov,zoom:Y.zoom}),X(Y,I,bt)};function X(Y,st,vt){vt===null?Y.matrix.copy(st.matrixWorld):(Y.matrix.copy(vt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(st.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(st.projectionMatrix),Y.projectionMatrixInverse.copy(st.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Ya*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(Y){l=Y,h!==null&&(h.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(I)},this.getCameraTexture=function(Y){return m[Y]};let Q=null;function ct(Y,st){if(u=st.getViewerPose(c||a),p=st,u!==null){let vt=u.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let bt=!1;vt.length!==I.cameras.length&&(I.cameras.length=0,bt=!0);for(let Rt=0;Rt<vt.length;Rt++){let Zt=vt[Rt],ce=null;if(d!==null)ce=d.getViewport(Zt);else{let qe=f.getViewSubImage(h,Zt);ce=qe.viewport,Rt===0&&(t.setRenderTargetTextures(_,qe.colorTexture,qe.depthStencilTexture),t.setRenderTarget(_))}let $t=U[Rt];$t===void 0&&($t=new ri,$t.layers.enable(Rt),$t.viewport=new ne,U[Rt]=$t),$t.matrix.fromArray(Zt.transform.matrix),$t.matrix.decompose($t.position,$t.quaternion,$t.scale),$t.projectionMatrix.fromArray(Zt.projectionMatrix),$t.projectionMatrixInverse.copy($t.projectionMatrix).invert(),$t.viewport.set(ce.x,ce.y,ce.width,ce.height),Rt===0&&(I.matrix.copy($t.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),bt===!0&&I.cameras.push($t)}let rt=s.enabledFeatures;if(rt&&rt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){f=i.getBinding();let Rt=f.getDepthInformation(vt[0]);Rt&&Rt.isValid&&Rt.texture&&g.init(Rt,s.renderState)}if(rt&&rt.includes("camera-access")&&x){t.state.unbindTexture(),f=i.getBinding();for(let Rt=0;Rt<vt.length;Rt++){let Zt=vt[Rt].camera;if(Zt){let ce=m[Zt];ce||(ce=new Tr,m[Zt]=ce);let $t=f.getCameraImage(Zt);ce.sourceTexture=$t}}}}for(let vt=0;vt<A.length;vt++){let bt=b[vt],rt=A[vt];bt!==null&&rt!==void 0&&rt.update(bt,st,c||a)}Q&&Q(Y,st),st.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:st}),p=null}let Et=new Xd;Et.setAnimationLoop(ct),this.setAnimationLoop=function(Y){Q=Y},this.dispose=function(){}}},tv=new ae,nf=new Nt;nf.set(-1,0,0,0,1,0,0,0,1);function ev(n,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,th(n)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,T,_){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),f(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),h(g,m),m.isMeshPhysicalMaterial&&d(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,T):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===oi&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===oi&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),T=y.envMap,_=y.envMapRotation;T&&(g.envMap.value=T,g.envMapRotation.value.setFromMatrix4(tv.makeRotationFromEuler(_)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(nf),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,T){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=T*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function f(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function h(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===oi&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function iv(n,t,e,i){let s={},r={};function a(y,T){let _=T.program;i.uniformBlockBinding(y,_,s[y.id])}function o(y,T){let _=s[y.id];_===void 0&&(p(y),_=l(y),s[y.id]=_,y.addEventListener("dispose",g));let A=T.program;i.updateUBOMapping(y,A);let b=t.render.frame;r[y.id]!==b&&(c(y),r[y.id]=b)}function l(y){let T=n.createBuffer(),_=y.__size,A=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,T),n.bufferData(n.UNIFORM_BUFFER,_,A),n.bindBuffer(n.UNIFORM_BUFFER,null),T}function c(y){let T=s[y.id],_=y.uniforms,A=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,T);for(let b=0,v=_.length;b<v;b++){let w=_[b];if(Array.isArray(w))for(let P=0,R=w.length;P<R;P++)u(w[P],b,P,A);else u(w,b,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(y,T,_,A){if(h(y,T,_,A)===!0){let b=y.__offset,v=y.value;if(Array.isArray(v)){let w=0;for(let P=0;P<v.length;P++){let R=v[P],N=x(R,!0);f(R,y.__data,w),w+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else f(v,y.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,b,y.__data)}}function f(y,T,_){typeof y=="number"||typeof y=="boolean"?T[_]=y:y.isMatrix3?(T[_]=y.elements[0],T[_+1]=y.elements[1],T[_+2]=y.elements[2],T[_+3]=0,T[_+4]=y.elements[3],T[_+5]=y.elements[4],T[_+6]=y.elements[5],T[_+7]=0,T[_+8]=y.elements[6],T[_+9]=y.elements[7],T[_+10]=y.elements[8],T[_+11]=0):ArrayBuffer.isView(y)?T.set(y.subarray(0,T.length-_),_):y.toArray(T,_)}function h(y,T,_,A){let b=y.value,v=T+"_"+_;if(Array.isArray(b)){A[v]===void 0&&(A[v]=[]);let w=A[v],P=!1;for(let R=0;R<b.length;R++)d(b[R],w,R)===!0&&(P=!0);return P}return d(b,A,v)}function d(y,T,_){if(T[_]===void 0)return typeof y=="number"||typeof y=="boolean"?T[_]=y:ArrayBuffer.isView(y)?T[_]=y.slice():T[_]=y.clone(),!0;{let A=T[_];if(typeof y=="number"||typeof y=="boolean"){if(A!==y)return T[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(A.equals(y)===!1)return A.copy(y),!0}}return!1}function p(y){let T=y.uniforms,_=0,A=16;for(let v=0,w=T.length;v<w;v++){let P=Array.isArray(T[v])?T[v]:[T[v]];for(let R=0,N=P.length;R<N;R++){let U=P[R],I=Array.isArray(U.value)?U.value:[U.value],O=Array.isArray(T[v])||Array.isArray(U.value),z=_;for(let B=0,j=I.length;B<j;B++){let W=I[B],X=x(W,O),Q=_%A,ct=Q%X.boundary,Et=Q+ct;_+=ct,Et!==0&&A-Et<X.storage&&(_+=A-Et),B===0&&(z=_),_+=X.storage}let k=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new k((_-z)/Float32Array.BYTES_PER_ELEMENT),U.__offset=z}}let b=_%A;return b>0&&(_+=A-b),y.__size=_,y.__cache={},this}function x(y,T){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?Ot("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):Ot("WebGLRenderer: Unsupported uniform value type.",y),T===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function g(y){let T=y.target;T.removeEventListener("dispose",g),n.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function m(){for(let y in s)n.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:m}}var nv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),gn=null;function sv(){return gn===null&&(gn=new hn(nv,16,16,jn,ze),gn.name="DFG_LUT",gn.minFilter=Se,gn.magFilter=Se,gn.wrapS=rn,gn.wrapT=rn,gn.generateMipmaps=!1,gn.needsUpdate=!0),gn}var hl=class{constructor(t={}){let{canvas:e=xd(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:d=li}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let x=d,g=new Set([Eo,Ao,To]),m=new Set([li,Ki,Js,hs,So,wo]),y=new Uint32Array(4),T=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,b=null,v=[],w=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=fn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,U=null,I=null,O=null,z=null;this._outputColorSpace=vi;let k=0,B=0,j=null,W=-1,X=null,Q=new ne,ct=new ne,Et=null,Y=new ee(0),st=0,vt=e.width,bt=e.height,rt=1,Lt=null,le=null,Rt=new ne(0,0,vt,bt),Zt=new ne(0,0,vt,bt),ce=!1,$t=new ls,qe=new Ja,Te=!1,Mi=!1,_e=new ae,zi=new D,Xe=new ne,mi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},bi=!1;function Si(){return j===null?rt:1}let F=i;function wi(S,L){return e.getContext(S,L)}let Me,be,ht,Le,Ft,Ht,E,M,G,tt,$,at,ut,K,J,ot,Mt,C,Z,et,nt,pt,mt;try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Wt,!1),e.addEventListener("webglcontextrestored",At,!1),e.addEventListener("webglcontextcreationerror",gt,!1),F===null){let L="webgl2";if(F=wi(L,S),F===null)throw wi(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ut()}catch(S){throw e.removeEventListener("webglcontextlost",Wt,!1),e.removeEventListener("webglcontextrestored",At,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),Dt("WebGLRenderer: "+S.message),S}function Ut(){Me=new m1(F),Me.init(),nt=new Jx(F,Me),be=new s1(F,Me,t,nt),ht=new Zx(F,Me),be.reversedDepthBuffer&&h&&ht.buffers.depth.setReversed(!0),I=F.createFramebuffer(),O=F.createFramebuffer(),z=F.createFramebuffer(),Le=new v1(F),Ft=new Fx,Ht=new Kx(F,Me,ht,Ft,be,nt,Le),E=new p1(R),M=new xm(F),pt=new i1(F,M),G=new g1(F,M,Le,pt),tt=new _1(F,G,M,pt,Le),C=new y1(F,be,Ht),J=new r1(Ft),$=new Nx(R,E,Me,be,pt,J),at=new ev(R,Ft),ut=new Ox,K=new Vx(Me),Mt=new e1(R,E,ht,tt,p,l),ot=new jx(R,tt,be),mt=new iv(F,Le,be,ht),Z=new n1(F,Me,Le),et=new x1(F,Me,Le),Le.programs=$.programs,R.capabilities=be,R.extensions=Me,R.properties=Ft,R.renderLists=ut,R.shadowMap=ot,R.state=ht,R.info=Le}x!==li&&(P=new b1(x,e.width,e.height,o,s,r));let it=new ph(R,F);this.xr=it,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let S=Me.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Me.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return rt},this.setPixelRatio=function(S){S===void 0||S===rt||(rt=S,this.setSize(vt,bt,!1))},this.getSize=function(S){return S.set(vt,bt)},this.setSize=function(S,L,q=!0){if(it.isPresenting){Ot("WebGLRenderer: Can't change size while VR device is presenting.");return}vt=S,bt=L,e.width=Math.floor(S*rt),e.height=Math.floor(L*rt),q===!0&&(e.style.width=S+"px",e.style.height=L+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,S,L)},this.getDrawingBufferSize=function(S){return S.set(vt*rt,bt*rt).floor()},this.setDrawingBufferSize=function(S,L,q){vt=S,bt=L,rt=q,e.width=Math.floor(S*q),e.height=Math.floor(L*q),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,S,L)},this.setEffects=function(S){if(x===li){Dt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let L=0;L<S.length;L++)if(S[L].isOutputPass===!0){Ot("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(Q)},this.getViewport=function(S){return S.copy(Rt)},this.setViewport=function(S,L,q,H){S.isVector4?Rt.set(S.x,S.y,S.z,S.w):Rt.set(S,L,q,H),ht.viewport(Q.copy(Rt).multiplyScalar(Si()).round())},this.getScissor=function(S){return S.copy(Zt)},this.setScissor=function(S,L,q,H){S.isVector4?Zt.set(S.x,S.y,S.z,S.w):Zt.set(S,L,q,H),ht.scissor(ct.copy(Zt).multiplyScalar(Si()).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(S){ht.setScissorTest(ce=S)},this.setOpaqueSort=function(S){Lt=S},this.setTransparentSort=function(S){le=S},this.getClearColor=function(S){return S.copy(Mt.getClearColor())},this.setClearColor=function(){Mt.setClearColor(...arguments)},this.getClearAlpha=function(){return Mt.getClearAlpha()},this.setClearAlpha=function(){Mt.setClearAlpha(...arguments)},this.clear=function(S=!0,L=!0,q=!0){let H=0;if(S){let V=!1;if(j!==null){let dt=j.texture.format;V=g.has(dt)}if(V){let dt=j.texture.type,St=m.has(dt),ft=Mt.getClearColor(),yt=Mt.getClearAlpha(),Pt=ft.r,Bt=ft.g,Qt=ft.b;St?(y[0]=Pt,y[1]=Bt,y[2]=Qt,y[3]=yt,F.clearBufferuiv(F.COLOR,0,y)):(T[0]=Pt,T[1]=Bt,T[2]=Qt,T[3]=yt,F.clearBufferiv(F.COLOR,0,T))}else H|=F.COLOR_BUFFER_BIT}L&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),U=S},this.dispose=function(){e.removeEventListener("webglcontextlost",Wt,!1),e.removeEventListener("webglcontextrestored",At,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),P!==null&&P.dispose(),Mt.dispose(),ut.dispose(),K.dispose(),Ht.dispose(),Ft.dispose(),E.dispose(),tt.dispose(),G.dispose(),pt.dispose(),mt.dispose(),$.dispose(),it.dispose(),it.removeEventListener("sessionstart",Qh),it.removeEventListener("sessionend",tu),Qn.stop()};function Wt(S){S.preventDefault(),Jc("WebGLRenderer: Context Lost."),N=!0}function At(){Jc("WebGLRenderer: Context Restored."),N=!1;let S=Le.autoReset,L=ot.enabled,q=ot.autoUpdate,H=ot.needsUpdate,V=ot.type;Ut(),Le.autoReset=S,ot.enabled=L,ot.autoUpdate=q,ot.needsUpdate=H,ot.type=V}function gt(S){Dt("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Xt(S){let L=S.target;L.removeEventListener("dispose",Xt),Pe(L)}function Pe(S){ki(S),Ft.remove(S)}function ki(S){let L=Ft.get(S).programs;L!==void 0&&(L.forEach(function(q){$.releaseProgram(q)}),(S.isShaderMaterial||S.isNodeMaterial)&&$.releaseShaderCache(S))}this.renderBufferDirect=function(S,L,q,H,V,dt){L===null&&(L=mi);let St=V.isMesh&&V.matrixWorld.determinantAffine()<0,ft=fp(S,L,q,H,V);ht.setMaterial(H,St);let yt=q.index,Pt=1;if(H.wireframe===!0){if(yt=G.getWireframeAttribute(q),yt===void 0)return;Pt=2}let Bt=q.drawRange,Qt=q.attributes.position,Tt=Bt.start*Pt,Kt=(Bt.start+Bt.count)*Pt;dt!==null&&(Tt=Math.max(Tt,dt.start*Pt),Kt=Math.min(Kt,(dt.start+dt.count)*Pt)),yt!==null?(Tt=Math.max(Tt,0),Kt=Math.min(Kt,yt.count)):Qt!=null&&(Tt=Math.max(Tt,0),Kt=Math.min(Kt,Qt.count));let Ae=Kt-Tt;if(Ae<0||Ae===1/0)return;pt.setup(V,H,ft,q,yt);let fe,he=Z;if(yt!==null&&(fe=M.get(yt),he=et,he.setIndex(fe)),V.isMesh)H.wireframe===!0?(ht.setLineWidth(H.wireframeLinewidth*Si()),he.setMode(F.LINES)):he.setMode(F.TRIANGLES);else if(V.isLine){let $e=H.linewidth;$e===void 0&&($e=1),ht.setLineWidth($e*Si()),V.isLineSegments?he.setMode(F.LINES):V.isLineLoop?he.setMode(F.LINE_LOOP):he.setMode(F.LINE_STRIP)}else V.isPoints?he.setMode(F.POINTS):V.isSprite&&he.setMode(F.TRIANGLES);if(V.isBatchedMesh)if(Me.get("WEBGL_multi_draw"))he.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let $e=V._multiDrawStarts,wt=V._multiDrawCounts,si=V._multiDrawCount,se=yt?M.get(yt).bytesPerElement:1,ts=Ft.get(H).currentProgram.getUniforms();for(let Qe=0;Qe<si;Qe++)ts.setValue(F,"_gl_DrawID",Qe),he.render($e[Qe]/se,wt[Qe])}else if(V.isInstancedMesh)he.renderInstances(Tt,Ae,V.count);else if(q.isInstancedBufferGeometry){let $e=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,wt=Math.min(q.instanceCount,$e);he.renderInstances(Tt,Ae,wt)}else he.render(Tt,Ae)};function $h(S,L,q,H){U!==null&&S.isNodeMaterial&&U.setObject(H,S),Te===!0&&J.setState(S,q,!1),S.transparent===!0&&S.side===Ii&&S.forceSinglePass===!1?(S.side=oi,S.needsUpdate=!0,lr(S,L,H),S.side=dn,S.needsUpdate=!0,lr(S,L,H),S.side=Ii):lr(S,L,H)}this.compile=function(S,L,q=null){q===null&&(q=S),U!==null&&U.renderStart(S,L,q),b=K.get(q),b.init(L),w.push(b),q.traverseVisible(function(V){V.isLight&&V.layers.test(L.layers)&&(b.pushLight(V),V.castShadow&&b.pushShadow(V))}),S!==q&&S.traverseVisible(function(V){V.isLight&&V.layers.test(L.layers)&&(b.pushLight(V),V.castShadow&&b.pushShadow(V))}),b.setupLights(),U!==null&&U.updateLights(b.state.lightsArray),Mi=this.localClippingEnabled,Te=J.init(this.clippingPlanes,Mi),Te===!0&&J.setGlobalState(this.clippingPlanes,L),U!==null&&ot.render(b.state.shadowsArray,q,L);let H=new Set;return S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let dt=V.material;if(dt)if(Array.isArray(dt))for(let St=0;St<dt.length;St++){let ft=dt[St];$h(ft,q,L,V),H.add(ft)}else $h(dt,q,L,V),H.add(dt)}),b=w.pop(),U!==null&&U.renderEnd(),H},this.compileAsync=function(S,L,q=null){let H=this.compile(S,L,q);return new Promise(V=>{function dt(){if(H.forEach(function(St){let yt=Ft.get(St).currentProgram;(yt===void 0||yt.isReady())&&H.delete(St)}),H.size===0){V(S);return}setTimeout(dt,10)}Me.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let Hl=null;function up(S){Hl&&Hl(S)}function Qh(){Qn.stop()}function tu(){Qn.start()}let Qn=new Xd;Qn.setAnimationLoop(up),typeof self<"u"&&Qn.setContext(self),this.setAnimationLoop=function(S){Hl=S,it.setAnimationLoop(S),S===null?Qn.stop():Qn.start()},it.addEventListener("sessionstart",Qh),it.addEventListener("sessionend",tu),this.render=function(S,L){if(L!==void 0&&L.isCamera!==!0){Dt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(S,L);let q=it.enabled===!0&&it.isPresenting===!0,H=P!==null&&(j===null||q)&&P.begin(R,j);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(L),L=it.getCamera()),S.isScene===!0&&S.onBeforeRender(R,S,L,j),b=K.get(S,w.length),b.init(L),b.state.textureUnits=Ht.getTextureUnits(),w.push(b),_e.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),L.isArrayCamera?qe.setFromArrayCamera(L):$t.setFromProjectionMatrix(_e,Ai,L.reversedDepth),Mi=this.localClippingEnabled,Te=J.init(this.clippingPlanes,Mi),A=ut.get(S,v.length),A.init(),v.push(A),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){let St=R.xr.getDepthSensingMesh();St!==null&&Vl(St,L,-1/0,R.sortObjects)}Vl(S,L,0,R.sortObjects),A.finish(),U!==null&&U.updateLights(b.state.lightsArray),R.sortObjects===!0&&A.sort(Lt,le),bi=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,bi&&Mt.addToRenderList(A,S),this.info.autoReset===!0&&this.info.reset(),Te===!0&&J.beginShadows();let V=b.state.shadowsArray;if(ot.render(V,S,L),Te===!0&&J.endShadows(),(H&&P.hasRenderPass())===!1){let St=A.opaque,ft=A.transmissive;if(b.setupLights(),L.isArrayCamera){let yt=L.cameras;if(ft.length>0)for(let Pt=0,Bt=yt.length;Pt<Bt;Pt++){let Qt=yt[Pt];iu(St,ft,S,Qt)}bi&&Mt.render(S);for(let Pt=0,Bt=yt.length;Pt<Bt;Pt++){let Qt=yt[Pt];eu(A,S,Qt,Qt.viewport)}}else ft.length>0&&iu(St,ft,S,L),bi&&Mt.render(S),eu(A,S,L)}j!==null&&B===0&&(Ht.updateMultisampleRenderTarget(j),Ht.updateRenderTargetMipmap(j)),H&&P.end(R),S.isScene===!0&&S.onAfterRender(R,S,L),pt.resetDefaultState(),W=-1,X=null,w.pop(),w.length>0?(b=w[w.length-1],Ht.setTextureUnits(b.state.textureUnits),Te===!0&&J.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,v.pop(),v.length>0?A=v[v.length-1]:A=null,U!==null&&U.renderEnd()};function Vl(S,L,q,H){if(S.visible===!1)return;if(S.layers.test(L.layers)){if(S.isGroup)q=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(L);else if(S.isLight)b.pushLight(S),S.castShadow&&b.pushShadow(S);else if(S.isSprite){let St=L.isArrayCamera?qe:$t;if(!S.frustumCulled||S.intersectsFrustum(St)){H&&Xe.setFromMatrixPosition(S.matrixWorld).applyMatrix4(_e);let ft=tt.update(S),yt=S.material;yt.visible&&A.push(S,ft,yt,q,Xe.z,null,L)}}else if(S.isMesh||S.isLine||S.isPoints){let St=L.isArrayCamera?qe:$t;if(!S.frustumCulled||S.intersectsFrustum(St)){let ft=tt.update(S),yt=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Xe.copy(S.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Xe.copy(ft.boundingSphere.center)),Xe.applyMatrix4(S.matrixWorld).applyMatrix4(_e)),Array.isArray(yt)){let Pt=ft.groups;for(let Bt=0,Qt=Pt.length;Bt<Qt;Bt++){let Tt=Pt[Bt],Kt=yt[Tt.materialIndex];Kt&&Kt.visible&&A.push(S,ft,Kt,q,Xe.z,Tt,L)}}else yt.visible&&A.push(S,ft,yt,q,Xe.z,null,L)}}}let dt=S.children;for(let St=0,ft=dt.length;St<ft;St++)Vl(dt[St],L,q,H)}function eu(S,L,q,H){let{opaque:V,transmissive:dt,transparent:St}=S;b.setupLightsView(q),Te===!0&&J.setGlobalState(R.clippingPlanes,q),H&&ht.viewport(Q.copy(H)),V.length>0&&la(V,L,q),dt.length>0&&la(dt,L,q),St.length>0&&la(St,L,q),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function iu(S,L,q,H){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[H.id]===void 0){let Tt=Me.has("EXT_color_buffer_half_float")||Me.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[H.id]=new ai(1,1,{generateMipmaps:!0,type:Tt?ze:li,minFilter:Di,samples:Math.max(4,be.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:te.workingColorSpace})}let dt=b.state.transmissionRenderTarget[H.id],St=H.viewport||Q;dt.setSize(St.z*R.transmissionResolutionScale,St.w*R.transmissionResolutionScale);let ft=R.getRenderTarget(),yt=R.getActiveCubeFace(),Pt=R.getActiveMipmapLevel();R.setRenderTarget(dt),R.getClearColor(Y),st=R.getClearAlpha(),st<1&&R.setClearColor(16777215,.5),R.clear(),bi&&Mt.render(q);let Bt=R.toneMapping;R.toneMapping=fn;let Qt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),b.setupLightsView(H),Te===!0&&J.setGlobalState(R.clippingPlanes,H),la(S,q,H),Ht.updateMultisampleRenderTarget(dt),Ht.updateRenderTargetMipmap(dt),Me.has("WEBGL_multisampled_render_to_texture")===!1){let Tt=!1;for(let Kt=0,Ae=L.length;Kt<Ae;Kt++){let fe=L[Kt],{object:he,geometry:$e,material:wt,group:si}=fe;if(wt.side===Ii&&he.layers.test(H.layers)){let se=wt.side;wt.side=oi,wt.needsUpdate=!0,nu(he,q,H,$e,wt,si),wt.side=se,wt.needsUpdate=!0,Tt=!0}}Tt===!0&&(Ht.updateMultisampleRenderTarget(dt),Ht.updateRenderTargetMipmap(dt))}R.setRenderTarget(ft,yt,Pt),R.setClearColor(Y,st),Qt!==void 0&&(H.viewport=Qt),R.toneMapping=Bt}function la(S,L,q){let H=L.isScene===!0?L.overrideMaterial:null;for(let V=0,dt=S.length;V<dt;V++){let St=S[V],{object:ft,geometry:yt,group:Pt}=St,Bt=St.material;Bt.allowOverride===!0&&H!==null&&(Bt=H),ft.layers.test(q.layers)&&nu(ft,L,q,yt,Bt,Pt)}}function nu(S,L,q,H,V,dt){U!==null&&V.isNodeMaterial&&U.setObject(S,V),S.onBeforeRender(R,L,q,H,V,dt),S.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(R,L,q,H,S,dt),V.transparent===!0&&V.side===Ii&&V.forceSinglePass===!1?(V.side=oi,V.needsUpdate=!0,R.renderBufferDirect(q,L,H,V,S,dt),V.side=dn,V.needsUpdate=!0,R.renderBufferDirect(q,L,H,V,S,dt),V.side=Ii):R.renderBufferDirect(q,L,H,V,S,dt),S.onAfterRender(R,L,q,H,V,dt)}function su(S){let L=0;for(let q of S)q.texture!==null&&L++;return L}function lr(S,L,q){L.isScene!==!0&&(L=mi);let H=Ft.get(S),V=b.state.lights,dt=b.state.shadowsArray,St=V.state.version,ft=$.getParameters(S,V.state,dt,L,q,b.state.lightProbeGridArray),yt=$.getProgramCacheKey(ft),Pt=H.programs;H.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?L.environment:null,H.fog=L.fog;let Bt=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;H.envMap=E.get(S.envMap||H.environment,Bt),H.envMapRotation=H.environment!==null&&S.envMap===null?L.environmentRotation:S.envMapRotation,Pt===void 0&&(S.addEventListener("dispose",Xt),Pt=new Map,H.programs=Pt,H.programVariants=new Map);let Qt=Pt.get(yt);if(Qt!==void 0){if(H.currentProgram===Qt&&H.lightsStateVersion===St)return au(S,ft),Qt}else ft.uniforms=$.getUniforms(S),U!==null&&S.isNodeMaterial&&U.build(S,q,ft),S.onBeforeCompile(ft,R),Qt=$.acquireProgram(ft,yt),Pt.set(yt,Qt),H.uniforms=ft.uniforms;let Tt=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Tt.clippingPlanes=J.uniform),au(S,ft),H.needsLights=mp(S),H.lightsStateVersion=St,H.needsLights&&(Tt.ambientLightColor.value=V.state.ambient,Tt.sunLights.value=V.state.sun,Tt.sunLightShadows.value=V.state.sunShadow,Tt.directionalLights.value=V.state.directional,Tt.directionalLightShadows.value=V.state.directionalShadow,Tt.spotLights.value=V.state.spot,Tt.spotLightShadows.value=V.state.spotShadow,Tt.rectAreaLights.value=V.state.rectArea,Tt.ltc_1.value=V.state.rectAreaLTC1,Tt.ltc_2.value=V.state.rectAreaLTC2,Tt.pointLights.value=V.state.point,Tt.pointLightShadows.value=V.state.pointShadow,Tt.hemisphereLights.value=V.state.hemi,Tt.sunShadowMatrix.value=V.state.sunShadowMatrix,Tt.sunShadowCascade.value=V.state.sunShadowCascade,Tt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Tt.spotLightMatrix.value=V.state.spotLightMatrix,Tt.spotLightMap.value=V.state.spotLightMap,Tt.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=su(b.state.lightProbeGridArray),H.currentProgram=Qt,H.uniformsList=null,Qt}function dp(S,L,q,H,V){let dt=Ft.get(S),St=dt.currentProgram.id+","+H+","+V,ft=dt.programVariants.get(St);return ft===void 0?(ft=lr(S,L,q),dt.programVariants.set(St,ft)):(dt.currentProgram=ft,dt.uniformsList=null,dt.outputColorSpace=H,dt.toneMapping=V),ft}function ru(S){if(S.uniformsList===null){let L=S.currentProgram.getUniforms();S.uniformsList=$s.seqWithValue(L.seq,S.uniforms)}return S.uniformsList}function au(S,L){let q=Ft.get(S);q.outputColorSpace=L.outputColorSpace,q.batching=L.batching,q.batchingColor=L.batchingColor,q.instancing=L.instancing,q.instancingColor=L.instancingColor,q.instancingMorph=L.instancingMorph,q.skinning=L.skinning,q.morphTargets=L.morphTargets,q.morphNormals=L.morphNormals,q.morphColors=L.morphColors,q.morphTargetsCount=L.morphTargetsCount,q.numClippingPlanes=L.numClippingPlanes,q.numIntersection=L.numClipIntersection,q.vertexAlphas=L.vertexAlphas,q.vertexTangents=L.vertexTangents,q.toneMapping=L.toneMapping}function fp(S,L,q,H,V){L.isScene!==!0&&(L=mi),Ht.resetTextureUnits();let dt=L.fog,St=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?L.environment:null,ft=j===null?R.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:te.workingColorSpace,yt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Pt=E.get(H.envMap||St,yt),Bt=H.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Qt=!!q.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Tt=!!q.morphAttributes.position,Kt=!!q.morphAttributes.normal,Ae=!!q.morphAttributes.color,fe=fn;H.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(fe=R.toneMapping);let he=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,$e=he!==void 0?he.length:0,wt=Ft.get(H),si=b.state.lights;if(Te===!0&&(Mi===!0||S!==X)){let ge=S===X&&H.id===W;J.setState(H,S,ge)}let se=!1,ts=!1;H.version===wt.__version?wt.needsLights&&wt.lightsStateVersion!==si.state.version||V.isBatchedMesh&&wt.batching===!1||!V.isBatchedMesh&&wt.batching===!0||V.isBatchedMesh&&wt.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&wt.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&wt.instancing===!1||!V.isInstancedMesh&&wt.instancing===!0||V.isSkinnedMesh&&wt.skinning===!1||!V.isSkinnedMesh&&wt.skinning===!0||V.isInstancedMesh&&wt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&wt.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&wt.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&wt.instancingMorph===!1&&V.morphTexture!==null||wt.envMap!==Pt||H.fog===!0&&wt.fog!==dt||wt.numClippingPlanes!==void 0&&(wt.numClippingPlanes!==J.numPlanes||wt.numIntersection!==J.numIntersection)||wt.vertexAlphas!==Bt||wt.vertexTangents!==Qt||wt.morphTargets!==Tt||wt.morphNormals!==Kt||wt.morphColors!==Ae||wt.morphTargetsCount!==$e||wt.numLightProbeGrids!==su(b.state.lightProbeGridArray)?se=!0:(wt.outputColorSpace!==ft||wt.toneMapping!==fe)&&(ts=!0):(se=!0,wt.__version=H.version);let Qe=wt.currentProgram;(se===!0||ts===!0)&&(Qe=ts===!0?dp(H,L,V,ft,fe):lr(H,L,V),U&&H.isNodeMaterial&&U.onUpdateProgram(H,Qe,wt));let ca=!1,Un=!1,es=!1,ie=Qe.getUniforms(),Be=wt.uniforms;if(ht.useProgram(Qe.program)&&(ca=!0,Un=!0,es=!0),H.id!==W&&(W=H.id,Un=!0),ca||X!==S){ht.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),ie.setValue(F,"projectionMatrix",S.projectionMatrix),ie.setValue(F,"viewMatrix",S.matrixWorldInverse);let De=ie.map.cameraPosition;De!==void 0&&De.setValue(F,zi.setFromMatrixPosition(S.matrixWorld)),be.logarithmicDepthBuffer&&ie.setValue(F,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&ie.setValue(F,"isOrthographic",S.isOrthographicCamera===!0),X!==S&&(X=S,Un=!0,es=!0)}if(wt.needsLights&&(si.state.sunShadowMap.length>0&&ie.setValue(F,"sunShadowMap",si.state.sunShadowMap,Ht),si.state.directionalShadowMap.length>0&&ie.setValue(F,"directionalShadowMap",si.state.directionalShadowMap,Ht),si.state.spotShadowMap.length>0&&ie.setValue(F,"spotShadowMap",si.state.spotShadowMap,Ht),si.state.pointShadowMap.length>0&&ie.setValue(F,"pointShadowMap",si.state.pointShadowMap,Ht)),V.isSkinnedMesh){ie.setOptional(F,V,"bindMatrix"),ie.setOptional(F,V,"bindMatrixInverse");let ge=V.skeleton;ge&&(ge.boneTexture===null&&ge.computeBoneTexture(),ie.setValue(F,"boneTexture",ge.boneTexture,Ht))}V.isBatchedMesh&&(ie.setOptional(F,V,"batchingTexture"),ie.setValue(F,"batchingTexture",V._matricesTexture,Ht),ie.setOptional(F,V,"batchingIdTexture"),ie.setValue(F,"batchingIdTexture",V._indirectTexture,Ht),ie.setOptional(F,V,"batchingColorTexture"),V._colorsTexture!==null&&ie.setValue(F,"batchingColorTexture",V._colorsTexture,Ht));let Gi=q.morphAttributes;if((Gi.position!==void 0||Gi.normal!==void 0||Gi.color!==void 0)&&C.update(V,q,Qe),(Un||wt.receiveShadow!==V.receiveShadow)&&(wt.receiveShadow=V.receiveShadow,ie.setValue(F,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&L.environment!==null&&(Be.envMapIntensity.value=L.environmentIntensity),Be.dfgLUT!==void 0&&(Be.dfgLUT.value=sv()),Un){if(ie.setValue(F,"toneMappingExposure",R.toneMappingExposure),wt.needsLights&&pp(Be,es),dt&&H.fog===!0&&at.refreshFogUniforms(Be,dt),at.refreshMaterialUniforms(Be,H,rt,bt,b.state.transmissionRenderTarget[S.id]),wt.needsLights&&wt.numLightProbeGrids>0){let ge=_,De=0;for(let en of b.state.lightProbeGridArray)en.texture!==null&&(ge.textures[De]=en.texture,ge.min[De]=en.boundingBox.min,ge.max[De]=en.boundingBox.max,ge.resolution[De]=en.resolution,ge.intensity[De]=en.intensity,De++);for(let en in ge)ge[en].length=De;Be.probesSH.value=ge.textures,Be.probesMin.value=ge.min,Be.probesMax.value=ge.max,Be.probesResolution.value=ge.resolution,Be.probesIntensity.value=ge.intensity}$s.upload(F,ru(wt),Be,Ht)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&($s.upload(F,ru(wt),Be,Ht),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&ie.setValue(F,"center",V.center),ie.setValue(F,"modelViewMatrix",V.modelViewMatrix),ie.setValue(F,"normalMatrix",V.normalMatrix),ie.setValue(F,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){let ge=H.uniformsGroups;for(let De=0,en=ge.length;De<en;De++){let lu=ge[De];mt.update(lu,Qe),mt.bind(lu,Qe)}}return Qe}function pp(S,L){S.ambientLightColor.needsUpdate=L,S.sunLights.needsUpdate=L,S.sunLightShadows.needsUpdate=L,S.directionalLights.needsUpdate=L,S.directionalLightShadows.needsUpdate=L,S.pointLights.needsUpdate=L,S.pointLightShadows.needsUpdate=L,S.spotLights.needsUpdate=L,S.spotLightShadows.needsUpdate=L,S.rectAreaLights.needsUpdate=L,S.hemisphereLights.needsUpdate=L}function mp(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(S,L,q){let H=Ft.get(S);H.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Ft.get(S.texture).__webglTexture=L,Ft.get(S.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:q,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,L){let q=Ft.get(S);q.__webglFramebuffer=L,q.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(S,L=0,q=0){j=S,k=L,B=q;let H=null,V=!1,dt=!1;if(S){let ft=Ft.get(S);if(ft.__useDefaultFramebuffer!==void 0){ht.bindFramebuffer(F.FRAMEBUFFER,ft.__webglFramebuffer),Q.copy(S.viewport),ct.copy(S.scissor),Et=S.scissorTest,ht.viewport(Q),ht.scissor(ct),ht.setScissorTest(Et),W=-1;return}else if(ft.__webglFramebuffer===void 0)Ht.setupRenderTarget(S);else if(ft.__hasExternalTextures)Ht.rebindTextures(S,Ft.get(S.texture).__webglTexture,Ft.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Bt=S.depthTexture;if(ft.__boundDepthTexture!==Bt){if(Bt!==null&&Ft.has(Bt)&&(S.width!==Bt.image.width||S.height!==Bt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(S)}}let yt=S.texture;(yt.isData3DTexture||yt.isDataArrayTexture||yt.isCompressedArrayTexture)&&(dt=!0);let Pt=Ft.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Pt[L])?H=Pt[L][q]:H=Pt[L],V=!0):S.samples>0&&Ht.useMultisampledRTT(S)===!1?H=Ft.get(S).__webglMultisampledFramebuffer:Array.isArray(Pt)?H=Pt[q]:H=Pt,Q.copy(S.viewport),ct.copy(S.scissor),Et=S.scissorTest}else Q.copy(Rt).multiplyScalar(rt).round(),ct.copy(Zt).multiplyScalar(rt).round(),Et=ce;if(q!==0&&(H=I),ht.bindFramebuffer(F.FRAMEBUFFER,H)&&ht.drawBuffers(S,H),ht.viewport(Q),ht.scissor(ct),ht.setScissorTest(Et),V){let ft=Ft.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+L,ft.__webglTexture,q)}else if(dt){let ft=L;for(let yt=0;yt<S.textures.length;yt++){let Pt=Ft.get(S.textures[yt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+yt,Pt.__webglTexture,q,ft)}}else if(S!==null&&q!==0){let ft=Ft.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ft.__webglTexture,q)}W=-1};function ou(S){let L=Ft.get(S);return(L.__readFormat!==S.format||L.__readType!==S.type)&&(L.__readFormat=S.format,L.__readType=S.type,L.__formatReadable=be.textureFormatReadable(S.format),L.__typeReadable=be.textureTypeReadable(S.type)),L}this.readRenderTargetPixels=function(S,L,q,H,V,dt,St,ft=0){if(!(S&&S.isWebGLRenderTarget)){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Ft.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(yt=yt[St]),Array.isArray(yt)&&(yt=yt[0]),yt){let Pt=ht.getBoundFramebuffer(F.READ_FRAMEBUFFER);ht.bindFramebuffer(F.READ_FRAMEBUFFER,yt);try{let Bt=S.textures[ft],Qt=Bt.format,Tt=Bt.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ft);let Kt=ou(Bt);if(Kt.__formatReadable===!1){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Kt.__typeReadable===!1){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=S.width-H&&q>=0&&q<=S.height-V&&F.readPixels(L,q,H,V,nt.convert(Qt),nt.convert(Tt),dt)}finally{ht.bindFramebuffer(F.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(S,L,q,H,V,dt,St,ft=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Ft.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(yt=yt[St]),Array.isArray(yt)&&(yt=yt[0]),yt)if(L>=0&&L<=S.width-H&&q>=0&&q<=S.height-V){let Pt=ht.getBoundFramebuffer(F.READ_FRAMEBUFFER);ht.bindFramebuffer(F.READ_FRAMEBUFFER,yt);let Bt=S.textures[ft],Qt=Bt.format,Tt=Bt.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ft);let Kt=ou(Bt);if(Kt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Kt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ae=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ae),F.bufferData(F.PIXEL_PACK_BUFFER,dt.byteLength,F.STREAM_READ),F.readPixels(L,q,H,V,nt.convert(Qt),nt.convert(Tt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),ht.bindFramebuffer(F.READ_FRAMEBUFFER,Pt);let fe=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await yd(F,fe,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ae),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,dt),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Ae),F.deleteSync(fe),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,L=null,q=0){let H=Math.pow(2,-q),V=Math.floor(S.image.width*H),dt=Math.floor(S.image.height*H),St=L!==null?L.x:0,ft=L!==null?L.y:0;Ht.setTexture2D(S,0),ht.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,q,0,0,St,ft,V,dt),ht.unbindTexture()},this.copyTextureToTexture=function(S,L,q=null,H=null,V=0,dt=0){let St,ft,yt,Pt,Bt,Qt,Tt,Kt,Ae,fe=S.isCompressedTexture?S.mipmaps[dt]:S.image;if(q!==null)St=q.max.x-q.min.x,ft=q.max.y-q.min.y,yt=q.isBox3?q.max.z-q.min.z:1,Pt=q.min.x,Bt=q.min.y,Qt=q.isBox3?q.min.z:0;else{let ie=Math.pow(2,-V);St=Math.floor(S.width*ie),ft=Math.floor(S.height*ie),S.isDataArrayTexture?yt=fe.depth:S.isData3DTexture?yt=Math.floor(fe.depth*ie):yt=1,Pt=0,Bt=0,Qt=0}H!==null?(Tt=H.x,Kt=H.y,Ae=H.z):(Tt=0,Kt=0,Ae=0);let he=nt.convert(L.format),$e=nt.convert(L.type),wt;L.isData3DTexture?(Ht.setTexture3D(L,0),wt=F.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(Ht.setTexture2DArray(L,0),wt=F.TEXTURE_2D_ARRAY):(Ht.setTexture2D(L,0),wt=F.TEXTURE_2D),ht.activeTexture(F.TEXTURE0),ht.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,L.flipY),ht.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),ht.pixelStorei(F.UNPACK_ALIGNMENT,L.unpackAlignment);let si=ht.getParameter(F.UNPACK_ROW_LENGTH),se=ht.getParameter(F.UNPACK_IMAGE_HEIGHT),ts=ht.getParameter(F.UNPACK_SKIP_PIXELS),Qe=ht.getParameter(F.UNPACK_SKIP_ROWS),ca=ht.getParameter(F.UNPACK_SKIP_IMAGES);ht.pixelStorei(F.UNPACK_ROW_LENGTH,fe.width),ht.pixelStorei(F.UNPACK_IMAGE_HEIGHT,fe.height),ht.pixelStorei(F.UNPACK_SKIP_PIXELS,Pt),ht.pixelStorei(F.UNPACK_SKIP_ROWS,Bt),ht.pixelStorei(F.UNPACK_SKIP_IMAGES,Qt);let Un=S.isDataArrayTexture||S.isData3DTexture,es=L.isDataArrayTexture||L.isData3DTexture;if(S.isDepthTexture){let ie=Ft.get(S),Be=Ft.get(L),Gi=Ft.get(ie.__renderTarget),ge=Ft.get(Be.__renderTarget);ht.bindFramebuffer(F.READ_FRAMEBUFFER,Gi.__webglFramebuffer),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let De=0;De<yt;De++)Un&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ft.get(S).__webglTexture,V,Qt+De),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ft.get(L).__webglTexture,dt,Ae+De)),F.blitFramebuffer(Pt,Bt,Pt+St,Bt+ft,Tt,Kt,Tt+St,Kt+ft,F.DEPTH_BUFFER_BIT,F.NEAREST);ht.bindFramebuffer(F.READ_FRAMEBUFFER,null),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||Ft.has(S)){let ie=Ft.get(S),Be=Ft.get(L);ht.bindFramebuffer(F.READ_FRAMEBUFFER,O),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,z);for(let Gi=0;Gi<yt;Gi++)Un?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ie.__webglTexture,V,Qt+Gi):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ie.__webglTexture,V),es?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Be.__webglTexture,dt,Ae+Gi):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Be.__webglTexture,dt),V!==0?F.blitFramebuffer(Pt,Bt,Pt+St,Bt+ft,Tt,Kt,Tt+St,Kt+ft,F.COLOR_BUFFER_BIT,F.NEAREST):es?F.copyTexSubImage3D(wt,dt,Tt,Kt,Ae+Gi,Pt,Bt,St,ft):F.copyTexSubImage2D(wt,dt,Tt,Kt,Pt,Bt,St,ft);ht.bindFramebuffer(F.READ_FRAMEBUFFER,null),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else es?S.isDataTexture||S.isData3DTexture?F.texSubImage3D(wt,dt,Tt,Kt,Ae,St,ft,yt,he,$e,fe.data):L.isCompressedArrayTexture?F.compressedTexSubImage3D(wt,dt,Tt,Kt,Ae,fe.width,fe.height,yt,he,fe.data):F.texSubImage3D(wt,dt,Tt,Kt,Ae,St,ft,yt,he,$e,fe):S.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,dt,Tt,Kt,St,ft,he,$e,fe.data):S.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,dt,Tt,Kt,fe.width,fe.height,he,fe.data):F.texSubImage2D(F.TEXTURE_2D,dt,Tt,Kt,St,ft,he,$e,fe);ht.pixelStorei(F.UNPACK_ROW_LENGTH,si),ht.pixelStorei(F.UNPACK_IMAGE_HEIGHT,se),ht.pixelStorei(F.UNPACK_SKIP_PIXELS,ts),ht.pixelStorei(F.UNPACK_SKIP_ROWS,Qe),ht.pixelStorei(F.UNPACK_SKIP_IMAGES,ca),dt===0&&L.generateMipmaps===!0&&L.mipmapsAutoUpdate===!0&&F.generateMipmap(wt),ht.unbindTexture()},this.initRenderTarget=function(S){Ft.get(S).__webglFramebuffer===void 0&&Ht.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Ht.setTextureCube(S,0):S.isData3DTexture?Ht.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Ht.setTexture2DArray(S,0):Ht.setTexture2D(S,0),ht.unbindTexture()},this.resetState=function(){k=0,B=0,j=null,ht.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}};var mh=`precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 uv;
const float PI=3.141592653589793, TAU=6.283185307179586;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
uniform vec2 uSize,uTraceSize;
uniform mat3 uView;
uniform vec2 uSpan;
uniform int uMode;
uniform mat4 uK,uP;
uniform vec4 uEye; // r, cos(theta), sin(theta), psi
uniform vec4 uHole; // spin, outer, isco, time
uniform float uStep;
uniform int uLimit;
uniform bool uDisk;
vec3 viewRay(vec2 st) {
if(uMode==1){
float y=2.*st.y-1., l=(st.x-.5)*TAU, b=sqrt(max(0.,1.-y*y));
return vec3(b*sin(l),y,b*cos(l));
}
if(uMode==2){
float p=(st.y-.5)*PI,l=(st.x-.5)*TAU;
return vec3(sin(l)*cos(p),sin(p),cos(l)*cos(p));
}
return normalize(uView*vec3((2.*st-1.)*uSpan,1.));
}
// Initial tangent and Killing covector in KS coordinates.
struct Constants {
float E;
float L;
float K;
float B;
float C;
float b;
float pTheta;
float dv;
};
Constants invariants(vec3 d) {
vec4 k=uK*vec4(d,1.), p=uP*vec4(d,1.);
float r=uEye.x,c=uEye.y,s=uEye.z,a=uHole.x;
float R=sqrt(r*r+a*a);
// Only rotate the initial data, not the metric.
float L=p.y*R*s, E=-p.w, pt=R*c*p.x-r*s*p.z;
float K=pt*pt+sq(L/s-a*E*s), b=a*(a*E-L);
float dv=(r*R*s*k.x+R*R*c*k.z)/(r*r);
return Constants(E,L,K,K-2.*b*E,b*b-a*a*K,b,pt,dv);
}
// The radial quartic has at most one minimum between infinity and
// the first barrier. Its sign determines the separatrix without tracing
// a nearly critical photon until rounding pushes it off its orbit.
bool escapeCone(Constants j){
if(j.E<=0.)return false;
float disc=9.*j.K*j.K+8.*j.C*j.B;
if(disc>0. && j.B>0.){
float v=2.*j.B/(3.*j.K+sqrt(disc));
float f=j.E*j.E+v*v*(-j.B+v*(2.*j.K+j.C*v));
if(f<0. && v*uHole.y<1.)return uEye.x*v>1.;
}
return j.dv<0. && (uEye.x>uHole.y || 2.*uHole.y*j.E>uHole.x*j.L);
}
`;var ds=`// Coordinates of a detector pixel, shared by the trace and photometry.
// In a group of four extra rays the original pixel occupies a 2 by 2
// block. Recover its centre before adding the original subpixel offset.
#ifdef GROUPED
uniform int uTap,uRow;
uniform sampler2D uActive,uDx,uDy,uRows;
#ifdef CAPTURE_RAYS
uniform sampler2D uColumns;
#endif
ivec2 sensorPixel(){
ivec2 p=ivec2(gl_FragCoord.xy);
return uTap>0?p/2:p;
}
int rayIndex(){
ivec2 q=ivec2(gl_FragCoord.xy)&ivec2(1);
return uTap>0?uTap+q.x+2*q.y:0;
}
vec2 sensorPosition(){
return vec2(sensorPixel())+vec2(.5,float(uRow)+.5);
}
vec2 sensorUV(){
ivec2 p=sensorPixel();
vec2 home=uv;
if(uTap<=0){
ivec2 last=ivec2(uSize)-1;
int y=p.y+uRow;
vec4 row=texelFetch(uRows,ivec2(0,min(y,last.y)),0);
home.y=y>last.y?row.y+row.w:row.y;
#ifdef CAPTURE_RAYS
if((last.x&1)==0){
vec4 col=texelFetch(uColumns,ivec2(min(p.x,last.x),0),0);
home.x=p.x>last.x?col.x+col.z:col.x;
}
#endif
}else home=vec2(texelFetch(uDx,p,0).w,texelFetch(uDy,p,0).w);
return home;
}
#else
vec2 sensorPosition(){return gl_FragCoord.xy;}
vec2 sensorUV(){return uv;}
#endif
`;var fl=`uniform int uDetail;
const vec2 taps[8]=vec2[8](vec2(.32,.112),vec2(-.112,.32),vec2(-.32,-.112),vec2(.112,-.32),
vec2(.43,-.277),vec2(.277,.43),vec2(-.43,.277),vec2(-.277,-.43));

struct RayMap {vec4 sky; vec4 front; vec4 back; vec4 third; vec4 fourth; vec4 fifth; float skyTime; vec2 pole;};

// (P - dr/dchi)/Delta = K/(P + dr/dchi). Use the form with no
// cancellation at the horizon for the rays that traverse it.
float ksFactor(float v,float dv,Constants j) {
float a=uHole.x,w=j.E+j.b*v*v;
float delta=1.-2.*v+a*a*v*v;
if(w>=0. && dv<=0.)return j.K*v*v/max(1.e-12,w-dv);
if(delta<0.)return (w+dv)/min(-1.e-10,delta);
return max(0.,w+dv)/max(1.e-10,delta);
}
`;var sf=`// The sign and small magnitude of the minimum of the radial potential
// distinguish capture, a turn, and a long orbit near the critical curve.
// Calculate it for each critical ray from the pixel, before rounding
// the direction. Each pair carries the high part and its signed remainder.
// The ordinary sky, foreground and most subpixel taps skip this work.
uniform mat4 uRayHigh,uRayLow;
uniform vec4 uRayScale;
float leading(float x){
// An explicit rounding boundary keeps the shader compiler from
// combining an expression with its own rounding error.
return uintBitsToFloat(floatBitsToUint(x)&0xfffffffeu);
}
vec2 combine(float a,float b){
float s=leading(a+b);
float e=abs(a)>=abs(b)?(a-s)+b:(b-s)+a;
return vec2(s,e);
}
// The product and the sum of the high words dominate their
// residuals. Preserve the exact difference without sorting the pair.
vec2 pack2(float hi,float tail){
float s=leading(hi+tail);
return vec2(s,(hi-s)+tail);
}
vec2 add2(vec2 a,vec2 b){
vec2 c=combine(a.x,b.x);
return pack2(c.x,c.y+(a.y+b.y));
}
vec2 mul2(vec2 a,vec2 b){
// Split the operands at 12 significant bits so that the high \xD7
// high product fits in one binary32 word.
vec2 hi=uintBitsToFloat(floatBitsToUint(vec2(a.x,b.x))&uvec2(0xfffff000u));
vec2 lo=vec2(a.x,b.x)-hi;
float p=leading(a.x*b.x);
float e=((hi.x*hi.y-p)+hi.x*lo.y+lo.x*hi.y)+lo.x*lo.y;
return pack2(p,e+(a.x*b.y+a.y*b.x));
}
vec2 row2(int i,vec2 x,vec2 y,vec2 w) {
vec4 a=uRayHigh[i],b=uRayLow[i];
vec2 left=add2(mul2(vec2(a.x,b.x),x),mul2(vec2(a.y,b.y),y));
return add2(left,add2(vec2(a.z,b.z),mul2(vec2(a.w,b.w),w)));
}
float quotient(vec2 a,vec2 b){
float q=a.x/b.x;
return q+add2(a,-mul2(vec2(q,0.),b)).x/b.x;
}
void detectorForms(vec2 tap,out vec2 len2,out vec2 norm,
out vec2 energy,out vec2 b,out vec2 polar,out vec2 l){
vec2 h=sensorPosition()-.5*uSize;
vec2 x=combine(h.x,tap.x),y=combine(h.y,tap.y);
len2=add2(vec2(1.,0.),mul2(uRayScale.xy,add2(mul2(x,x),mul2(y,y))));
norm=vec2(sqrt(len2.x),0.);
norm=pack2(norm.x,add2(len2,-mul2(norm,norm)).x*(.5/norm.x));
// E, b, p_theta and L/sin(theta)-a E sin(theta) depend linearly on
// the unnormalised input ray and its length. Normalise only at the end.
// uLimit is at least 100 for every detailed pass. Keeping the
// small loops uniform-bounded prevents expansion of the paired
// arithmetic into many copies in the shader compiler.
vec2 forms[4];
for(int i=0;i<min(4,uLimit);i++)forms[i]=row2(i,x,y,norm);
energy=forms[0];
b=forms[1];
polar=forms[2];
l=forms[3];
}
float criticalDepth(inout float v,vec2 tap,inout Constants j){
vec2 len2,norm,energy,b,polar,l;
detectorForms(tap,len2,norm,energy,b,polar,l);
vec2 K=add2(mul2(polar,polar),mul2(l,l));
// Refine the stationary point once. Also round the angular and
// radial coefficients from the same initial data so the two
// phases stay locked together over many turns.
vec2 B=add2(K,-2.*mul2(b,energy));
vec2 C=add2(mul2(b,b),-mul2(uRayScale.zw,K));
vec2 initial=vec2(v,0.);
vec2 residual=add2(-B,mul2(initial,add2(mul2(vec2(3.,0.),K),2.*mul2(initial,C))));
v-=residual.x/(3.*K.x+4.*v*C.x);
j.E=quotient(energy,norm);
j.b=quotient(b,norm);
j.pTheta=quotient(polar,norm);
j.B=quotient(B,len2);
j.C=quotient(C,len2);
j.K=quotient(K,len2);
vec2 vv=mul2(vec2(v,0.),vec2(v,0.));
vec2 P=add2(energy,mul2(b,vv));
vec2 delta=add2(combine(1.,-2.*v),mul2(uRayScale.zw,vv));
vec2 minimum=add2(mul2(P,P),-mul2(mul2(K,vv),delta));
return quotient(minimum,len2);
}

// Very close to the outer horizon, even the rounded inverse radius
// of an otherwise accurate event is too coarse for the azimuthal log.
// Reconstruct the small gap from the difference of the separated
// radial and polar Mino times. No nearly equal radii are subtracted.
uniform vec4 uRayOrigin;
uniform vec2 uRayCos;
vec2 sq2(vec2 a){return mul2(a,a);}
vec2 div2(vec2 a,vec2 b){
float q=leading(a.x/b.x);
return pack2(q,add2(a,-mul2(vec2(q,0.),b)).x/b.x);
}
vec2 root2(vec2 a){
float q=leading(sqrt(max(0.,a.x)));
return pack2(q,.5*add2(a,-sq2(vec2(q,0.))).x/max(q,1.e-18));
}
// Carlson's symmetric integral RF. Duplication divides the spread
// by four. The mean has only a second-order residual after 9 steps.
vec2 carlson(vec2 x,vec2 y,vec2 z){
for(int i=0;i<min(9,uLimit);i++){
vec2 a=root2(x),b=root2(y),c=root2(z);
vec2 l=add2(mul2(a,add2(b,c)),mul2(b,c));
x=.25*add2(x,l);
y=.25*add2(y,l);
z=.25*add2(z,l);
}
vec2 total=add2(x,add2(y,z));
return div2(root2(mul2(vec2(3.,0.),total)),total);
}
// A panel uses the eight Gauss-Legendre nodes in symmetric pairs.
// A cubic map concentrates evaluations near the radial minimum.
const vec2 gaussX[4]=vec2[4](
vec2(0.1834346354007721,7.094877713109682e-9),
vec2(0.5255324244499207,-1.4533591663479228e-8),
vec2(0.7966665029525757,-2.5538948955627916e-8),
vec2(0.9602898359298706,2.0567665681703318e-8));
const vec2 gaussW[4]=vec2[4](
vec2(0.3626837730407715,1.0337590505837824e-8),
vec2(0.313706636428833,9.449054316768013e-9),
vec2(0.22238104045391083,-6.000536317829486e-9),
vec2(0.10122853517532349,1.1150528139713956e-9));
float horizonGap(vec2 tap,float vc,float raw,int hits){
vec2 len2,norm,E,b,pt,L;
detectorForms(tap,len2,norm,E,b,pt,L);
vec2 K=add2(sq2(pt),sq2(L)),B=add2(K,-2.*mul2(b,E));
vec2 C=add2(sq2(b),-mul2(uRayScale.zw,K)),E2=sq2(E);
vec2 aE=mul2(uRayScale.zw,E2),mu2=sq2(uRayCos);
vec2 pol=add2(sq2(pt),-mul2(mu2,sq2(pt)));
vec2 Q=add2(pol,mul2(mu2,add2(B,mul2(aE,mu2))));
if(Q.x<=0.)return raw;
// z is the squared cosine at the polar turning point.
vec2 z=div2(2.*Q,add2(B,root2(add2(sq2(B),4.*mul2(aE,Q)))));
vec2 A=add2(B,mul2(aE,z)),U=add2(A,mul2(aE,mu2));
// Complete polar quarter-period and the portion between the
// equator and the observer, in the same normalisation as R.
vec2 quarter=carlson(vec2(0.),add2(A,mul2(aE,z)),A);
vec2 initial=mul2(div2(uRayCos.x>=0.?uRayCos:-uRayCos,root2(z)),
carlson(div2(mul2(A,pol),mul2(z,U)),U,A));
bool outward=uRayCos.x*pt.x>0.;
vec2 polar=add2(mul2(vec2(2.*float(hits+(outward?1:0)),0.),quarter),outward?-initial:initial);
vec2 H=uRayOrigin.zw,peak=vec2(vc,0.);
vec2 integral=-polar;
int panels=min(16,uLimit);
for(int side=0;side<min(2,uLimit);side++){
vec2 span=add2(side==0?uRayOrigin.xy:H,-peak);
vec2 sum=vec2(0.);
for(int i=0;i<8*panels;i++){
int k=i%4;
vec2 t=add2(vec2(float(2*(i/8)+1),0.),i%8<4?gaussX[k]:-gaussX[k])*(.5/float(panels));
vec2 t2=sq2(t);
vec2 v=add2(peak,mul2(span,mul2(t,t2)));
vec2 p=add2(-B,mul2(v,add2(2.*K,mul2(v,C))));
vec2 R=add2(E2,mul2(sq2(v),p));
if(R.x<=0.)return raw;
sum=add2(sum,div2(mul2(gaussW[k],t2),root2(R)));
}
integral=add2(integral,(side==0?-1.:1.)*mul2(span,mul2(vec2(1.5/float(panels),0.),sum)));
}
// Taylor expansion back from v = 1/r+ using dv, d\xB2v and d\xB3v.
float dt=integral.x, u=H.x;
float P=E.x+b.x*u*u;
float accel=u*(-B.x+u*(3.*K.x+2.*u*C.x));
float slope=-B.x+u*(6.*K.x+6.*u*C.x);
float gap=dt*(P+dt*(-.5*accel+dt*slope*P/6.));
// An inner branch, a double root or a skipped first event beyond
// the emitting disk can invalidate this monotonic radial segment.
return gap>0. && abs(gap-raw)<.00001?gap:raw;
}
`;var rf=`// Ingoing KS null geodesics in Mino parameter, increasing to the past.
// y = (n_x,n_y,cos(theta),v=1/r). n uses a rotating azimuth so we can
// integrate through either pole. The omitted rotation is integrated below.
// v'^2 = E^2 - B v^2 + 2 K v^3 + C v^4. Its derivative is regular at turns.
vec4 accel(vec4 y, Constants j, float ae2, vec3 radial){
float v=y.w;
vec3 a=-(j.B+ae2*(1.+2.*y.z*y.z))*y.xyz;
a.z+=ae2*y.z;
return vec4(a,v*(radial.x+v*(1.5*radial.y+2.*radial.z*v)));
}
float rootFraction(float l,float r,float dl,float dr) {
float x=sat(l/(l-r));
float c=3.*(r-l)-2.*dl-dr, d=dl+dr-2.*(r-l);
x=sat(x-(l+x*(dl+x*(c+x*d)))/(dl+x*(2.*c+3.*x*d)));
return x;
}
// Approaching the outer horizon from outside along a captured ray,
// w = K v\xB2/(E + b v\xB2 + dv) + 2 dv/Delta. Integrate the smooth first
// term numerically and add the two logarithms of the second only at
// an emission event. Even the last fractional step can cover most of
// the remaining distance to the horizon.
float regularKS(float v,float dv,Constants j,bool split){
return split?j.K*v*v/max(1.e-12,j.E+j.b*v*v+dv):ksFactor(v,dv,j);
}
vec2 poleIntegral(float start,float v,float gap) {
float p=uHole.y,m=2.-p;
float outer=log(max(1.e-12,gap)/(1./p-start));
float inner=log((1.-m*v)/(1.-m*start));
return vec2(2.*(inner-outer)/(p-m),4.*(log(v/start)+(m*inner-p*outer)/(p-m)));
}
// A clock for a source at infinity. The common radial flight time is
// infinite. Along the past ray t_KS + r has a finite limit. Evaluate
// -(d/dchi)(t_KS+r), rationalising E+dv when v tends to zero, so the
// direct and wound images can show different phases of the same event.
float distantRate(float v,float dv,float c,float ks,Constants j){
float radial=dv<0. ? (j.B-v*(2.*j.K+j.C*v))/max(1.e-15,j.E-dv)
: (j.E+dv)/max(1.e-15,v*v);
float w=2.*ks/max(1.e-12,v);
return radial+w+j.E*sq(uHole.x*c);
}
// In the thin higher images use a finer interval than the full-frame
// direction field. Keep this factor in one place for the GPU checks.
const float ringInterval=.53;
// Correct only the last near-horizon hit. Keeping this outside the
// propagation loop allows all detector taps to share one calculation.
void refineTerminal(inout RayMap m,vec2 tap){
if(m.pole.x<=0.)return;
bool fifth=m.pole.y>0.;
float gap=horizonGap(tap,abs(m.pole.y),m.pole.x,fifth?4:3);
float phase=log(gap/m.pole.x)/(uHole.y-1.);
vec4 e=fifth?m.fifth:m.fourth;
e.xy=rot(uHole.x*phase)*e.xy;
e.z+=2.*uHole.y*phase;
if(fifth)m.fifth=e;
else m.fourth=e;
}
void traceKerr(vec3 d,float interval,vec2 tap,out RayMap m) {
m=RayMap(vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),uEye.x,vec2(0.));
Constants j=invariants(d);
bool escape=escapeCone(j);
float a=uHole.x, ae2=sq(a*j.E), c=uEye.y,s=uEye.z;
vec4 y=vec4(s,0.,c,1./uEye.x);
vec4 z=vec4(-c*j.pTheta,-j.L/s,s*j.pTheta,j.dv);
float phi=uEye.w-atan(a*y.w), dt=0.;
int hits=0;
float poleStart=0.;
bool outside=uEye.x>=uHole.y;
// Near an unstable circular photon orbit, direct propagation
// amplifies an O(epsilon) energy error exponentially. Shift to
// x=v-vc, where the exact radial quartic has no linear term:
// (dv/dchi)^2 = minimum + x^2 (A + x (D + x C)).
float centre=0., minimum=0.;
vec3 radial=vec3(-j.B,2.*j.K,j.C);
if(interval<.9 && uMode==0 && j.E>0. && j.B>0.){
float disc=9.*j.K*j.K+8.*j.C*j.B;
if(disc>0.){
float vc=2.*j.B/(3.*j.K+sqrt(disc));
float f=j.E*j.E+vc*vc*(-j.B+vc*(2.*j.K+vc*j.C));
// The prograde capture boundary spreads the fourth and fifth
// images over a wider range of minima at high spin.
float band=.0055+.04*smoothstep(.90,.985,a);
if(abs(f)<band*sq(j.E) && vc*uHole.y<1. && (y.w-vc)*z.w<=0.){
minimum=criticalDepth(vc,tap,j);
centre=vc;
z.x=-c*j.pTheta;
z.z=s*j.pTheta;
ae2=sq(a*j.E);
radial=vec3(j.B+2.*j.C*vc*vc,2.*j.K+4.*j.C*vc,j.C);
float x=y.w-vc;
float d=sq(x)*(radial.x+x*(radial.y+x*radial.z));
if(d+minimum>1.e-7*sq(j.E))z.w=sign(z.w)*sqrt(d+minimum);
escape=minimum<0.?y.w<vc:z.w<0. && (outside || 2.*uHole.y*j.E>a*j.L);
}
}
}
if(!escape && !uDisk)return;
y.w-=centre;
float freq=max(max(abs(j.B)+ae2,j.K*.25),.0001);
// Tighten the step as the infaller approaches the inner horizon.
// A full detector tap already resolves the direction. Choose its
// integration interval from conditioning, not from canvas size.
// Keep the closest approaches and the outgoing horizon branch
// finer. The debris pass supplies its own smaller step.
float width=interval*uStep;
if(uMode==0 && uStep>.1 && interval<.9){
width=.145;
if(centre!=0.){
float q=abs(minimum)/sq(j.E);
width=q<.00048 || (outside && !escape)?.093:.108;
// At high spin the two horizon poles approach each other.
// Small radial errors then produce much larger angular errors.
width*=1.-.5*smoothstep(.90,.985,a);
}
interval=width/.15;
}
float spacing=width*mix(.48,1.,smoothstep(.02,.88,uEye.x-(2.-uHole.y)));
float hScale=spacing*inversesqrt(freq);
bool forbidden=2.*uHole.y*j.E<=a*j.L;
vec4 carry=vec4(0.);
int count=int(float(uLimit)/interval);
for(int i=0;i<count;i++){
float v=y.w+centre;
// Resolve the steep inner radial potential and critical whirls.
float h=min(hScale,spacing*inversesqrt(max(.0001,abs(-j.B+6.*v*(j.K+j.C*v)))));
h=min(h,.68/max(.0001,abs(j.E)));
// Fourth order Runge\u2013Kutta\u2013Nystr\xF6m. The Hermite extension is used
// for equatorial events, infinity and delay quadrature.
vec4 k1=accel(y,j,ae2,radial);
vec4 k2=accel(y+h*(.5*z+.125*h*k1),j,ae2,radial);
vec4 k3=accel(y+h*(z+.5*h*k2),j,ae2,radial);
vec4 move=h*(z+(h/6.)*(k1+2.*k2));
vec4 push=(h/6.)*(k1+4.*k2+k3);
vec4 next=y+move;
vec4 vel=z+push;
if(centre!=0.){
// The polar and radial phases set the distance of a crossing
// from the horizon. Carry the rounding of both between steps.
// Match the phase of the linearised oscillator and the
// exponential radial mode. For y''=k y the RKN step misses
// h^5 k^2 y'/120 in y and overshoots h^5 k^2 y''/480 in y'.
// The mean phase defect is (1/120 - 1/480)/2 = 1/320.
vec2 g=vec2(j.B,radial.x);
vec2 phase=(sq(h*h)*h/320.)*g*g;
carry.xy+=phase*z.zw;
carry.zw+=phase*k1.zw;
vec4 delta=vec4(move.zw,push.zw)+carry;
vec4 start=vec4(y.zw,z.zw);
vec4 finish=uintBitsToFloat(floatBitsToUint(start+delta)&uvec4(0xfffffffeu));
carry=(start-finish)+delta;
next.zw=finish.xy;
vel.zw=finish.zw;
// Project both components onto the same radial integral. At a
// turn adjust the position, on a fast leg adjust the momentum.
// This stays regular where taking a signed square root would
// require a branch change. Keep the small x across steps.
float r=next.w, rr=r*r, dd=vel.w*vel.w;
float f=rr*(radial.x+r*(radial.y+r*radial.z));
float slope=rr*(radial.x+r*(1.5*radial.y+2.*r*radial.z));
float drift=vel.w*carry.w-r*(radial.x+r*(1.5*radial.y+2.*r*radial.z))*carry.y;
float eps=dd+slope>1.e-25?(.5*(dd-f-minimum)+drift)/(dd+slope):0.;
carry.yw+=eps*vec2(r,-vel.w);
}
float relative=next.w;
y.w=v;
next.w+=centre;
if(!outside && forbidden && (next.w*uHole.y<=1. || vel.w>0.))return;
bool far=next.w<=0.;
bool polar=uDisk && (y.z>0.)!=(next.z>0.);
float end=far?rootFraction(v,next.w,h*z.w,h*vel.w):1.;
float x=polar?rootFraction(y.z,next.z,h*z.z,h*vel.z):2.;
vec4 p=h*z,q=3.*(next-y)-h*(2.*z+vel),o=h*(z+vel)+2.*(y-next);
if(centre!=0. && !escape && outside && poleStart==0. && v*uHole.y>.71 && z.w>0. && !forbidden)poleStart=v;
bool split=poleStart>0.;
float w1=regularKS(v,z.w,j,split);
vec4 halfStep=y+.5*(p+.5*(q+.5*o));
float halfVel=z.w+(q.w+.75*o.w)/h;
float w2=regularKS(halfStep.w,halfVel,j,split);
float w3=regularKS(next.w,vel.w,j,split);
float avg=(w1+4.*w2+w3)/6.;
if(escape && !far){
m.skyTime-=h*(distantRate(v,z.w,y.z,w1,j)+4.*distantRate(halfStep.w,halfVel,halfStep.z,w2,j)
+distantRate(next.w,vel.w,next.z,w3,j))/6.;
}
// Integral of the interpolating quadratic at the event.
if(x<end || far) {
float t0=min(x,end);
vec4 hit=y+t0*(p+t0*(q+t0*o));
float w=w1+t0*(2.*w2-.5*w3-1.5*w1+t0*(2./3.)*(w1+w3-2.*w2));
// Do not extrapolate the delay across the outer horizon. An
// unresolved outgoing photon can straddle the pole within a step.
// Re-evaluate the quadrature on the physical part up to the hit.
float u=.5*t0;
vec4 mid=y+u*(p+u*(q+u*o));
float vm=z.w+u*(2.*q.w+3.*u*o.w)/h;
float ve=z.w+t0*(2.*q.w+3.*t0*o.w)/h;
float wm=regularKS(mid.w,vm,j,split),we=regularKS(hit.w,ve,j,split);
if(x<end)w=(w1+4.*wm+we)/6.;
float az=phi+h*t0*a*(j.E-w);
if(x<end && hit.w>1./48. && hit.w<1./(.83*uHole.y) && (hit.w*uHole.y<=1. || !outside) && (outside || !forbidden || hit.w*uHole.y>1.)){
float r=1./hit.w;
// The integral of 1/v^2 for a linear v is h/(v0*v1).
float inv2=r/v+2./3.*(1./sq(mid.w)-4./sq(v+hit.w));
float polarDelay=a*a*(sq(y.z)+4.*sq(mid.z))/6.;
float delay=dt-h*t0*(j.E*(inv2+polarDelay)+(w1/v+4.*wm/mid.w+we*r)/3.);
if(split){
float gap=1./uHole.y-hit.w;
if(gap<.002 && minimum>0. && hits>=3 && uEye.x>uHole.y && j.dv>0.)
m.pole=vec2(gap,hits==4?centre:-centre);
vec2 exact=poleIntegral(poleStart,hit.w,gap);
az-=a*exact.x;
delay-=exact.y;
}
float dv=ve;
vec4 event=vec4(rot(az+atan(a*hit.w))*normalize(hit.xy)*r,delay,dv);
if(hits==0)m.front=event;
else if(hits==1)m.back=event;
else if(hits==2)m.third=event;
else if(hits==3)m.fourth=event;
else if(hits==4)m.fifth=event;
hits++;
}
}
if(far) {
if(escape){
vec3 n=y.xyz+end*(p.xyz+end*(q.xyz+end*o.xyz));
float s0=.5*end;
vec4 center=y+s0*(p+s0*(q+s0*o));
float velocity=z.w+s0*(2.*q.w+3.*s0*o.w)/h;
m.skyTime-=h*end*(distantRate(v,z.w,y.z,w1,j)+4.*distantRate(center.w,velocity,center.z,ksFactor(center.w,velocity,j),j)
+distantRate(0.,-j.E,n.z,0.,j))/6.;
float w=w1+end*(2.*w2-.5*w3-1.5*w1+end*(2./3.)*(w1+w3-2.*w2));
m.sky=vec4(normalize(vec3(rot(phi+h*end*a*(j.E-w))*n.xy,n.z)),1./j.E);
}
return;
}
if(!escape && ((outside && next.w*uHole.y>=1.) || (z.w>0. && v*uHole.y>1.)
|| (!outside && next.w*uHole.y<=1. && 2.*uHole.y*j.E<=uHole.x*j.L)))return;
float midV=v+.5*(p.w+.5*(q.w+.5*o.w));
float midZ=y.z+.5*(p.z+.5*(q.z+.5*o.z));
float invSquare=1./(v*next.w)+2./3.*(1./sq(midV)-4./sq(v+next.w));
dt-=h*(j.E*(invSquare+a*a*(sq(y.z)+4.*sq(midZ)+sq(next.z))/6.)
+(w1/v+4.*w2/midV+w3/next.w)/3.);
phi+=h*a*(j.E-avg);
outside=outside||next.w*uHole.y<1.;
y=next;
y.w=relative;
z=vel;
}
// Only the unresolved sub-pixel critical tail can reach the iteration cap.
if(escape)m.sky=vec4(normalize(vec3(rot(phi)*y.xy,y.z)),1./j.E);
return;
}
`;var af=`// The live pass gets g exactly from the observation direction. Reuse
// the remaining channel for delay. The optical test pass stores g.
uniform bool uSkyTime;
layout(location=0) out vec4 skyMap;
layout(location=1) out vec4 hit1;
layout(location=2) out vec4 hit2;
layout(location=3) out vec4 hit3;
void main(){
vec2 xy=uSize==uTraceSize?uv:(gl_FragCoord.xy-.5)/(uTraceSize-1.);
RayMap ray;
traceKerr(viewRay(xy),1.,vec2(0.),ray);
skyMap=ray.sky;
if(uSkyTime)skyMap.w=ray.sky.w>0.?ray.skyTime:0.;
hit1=ray.front; hit2=ray.back; hit3=ray.third;
}
`;var uv=Math.PI,Ct=uv/180,Kr=80*Ct,kt=366.3,Zn=74.4,pe=.8,Gt=(n,t)=>n[0]*t[0]+n[1]*t[1]+n[2]*t[2],vn=(n,t)=>Gt(n,t)+n[3]*t[3],qt=(n,t,e=1)=>n.map((i,s)=>i+e*t[s]),de=(n,t)=>n.map(e=>e*t),Ge=n=>de(n,1/Math.hypot(...n)),zt=(n,t,e)=>Math.min(e,Math.max(t,n)),ni=([n,t,e],[i,s,r])=>[t*r-e*s,e*i-n*r,n*s-t*i],je=(n,t)=>[Math.sin(n)*Math.cos(t),Math.sin(t),Math.cos(n)*Math.cos(t)],ui=n=>[Math.atan2(n[0],n[2]),Math.atan2(n[1],Math.hypot(n[0],n[2]))],In=(n,t)=>Math.atan2(Math.hypot(...ni(n,t)),Gt(n,t));function He(n=pe){let t=Math.sqrt(1-n*n),e=1+t,i=1-t,s=1+Math.cbrt(1-n*n)*(Math.cbrt(1+n)+Math.cbrt(1-n)),r=Math.sqrt(3*n*n+s*s);return{outer:e,inner:i,omega:n/(2*e),kappa:t/(2*e),isco:3+r-Math.sqrt(Math.max(0,(3-s)*(3+s+2*r))),pro:2+2*Math.cos(2*Math.acos(-n)/3),retro:2+2*Math.cos(2*Math.acos(n)/3)}}function Ze(n,t){let e=Gt(n,n)-t*t;return Math.sqrt(.5*(e+Math.sqrt(e*e+4*t*t*n[2]*n[2])))}function gh(n,t,e,i){let s=Math.hypot(n,i)*Math.sin(t);return[s*Math.cos(e),s*Math.sin(e),n*Math.cos(t)]}function yn(n,t){let e=Ze(n,t),i=e*e+t*t,s=e*e+(t*n[2]/e)**2,r=[(e*n[0]+t*n[1])/i,(e*n[1]-t*n[0])/i,n[2]/e],a=2*e/s,o=[e*n[0]/s,e*n[1]/s,i*n[2]/(e*s)];function l(f){let h=a*(f[3]+Gt(r,f));return[f[0]+h*r[0],f[1]+h*r[1],f[2]+h*r[2],h-f[3]]}function c(f){let h=a*(Gt(r,f)-f[3]);return[f[0]-h*r[0],f[1]-h*r[1],f[2]-h*r[2],h-f[3]]}return{r:e,R:i,S:s,l:r,f:a,grad:o,lower:l,raise:c,inner:(f,h)=>vn(l(f),h)}}function _n(n,t=Kr,e=0,i=pe){let s=gh(n,t,e,i),r=yn(s,i),a=-2*n/(2*n+Math.sqrt(2*n*r.R)),o=r.raise([...de(r.grad,a),-1]),l=[];for(let h of[[...de(s,-1),0],[0,0,1,0],[-s[1],s[0],0,0]]){h=qt(h,o,r.inner(o,h));for(let d of l)h=qt(h,d,-r.inner(d,h));l.push(de(h,1/Math.sqrt(r.inner(h,h))))}let[c,u,f]=l;return{x:s,r:n,theta:t,psi:e,a:i,m:r,u:o,basis:[f,u,c]}}function of(n,t){return t.reduce((e,i,s)=>qt(e,n.basis[s],i),[0,0,0,0])}function _i(n,t){let e=Gt(t,t);if(e<1e-21)return n;if(e>=1)throw new RangeError("A local boost must be subluminal");let i=1/Math.sqrt(1-e),s=of(n,t),r=de(qt(n.u,s),i),a=n.basis.map((o,l)=>qt(qt(o,n.u,i*t[l]),s,i*i/(i+1)*t[l]));return{...n,u:r,basis:a}}function Ln(n,t){let e=-n.m.inner(t,n.u);return n.basis.map(i=>n.m.inner(t,i)/e)}function Mn(n,t){let e=qt(n.u,of(n,t),-1),i=n.m.lower(e);return{k:e,p:i,g:-1/i[3]}}function ml(n,t){let e=-n.m.inner(n.u,t);return n.basis.map(i=>-n.m.inner(i,t)/e)}function lf(n=pe,t=Kr){let{outer:e,omega:i}=He(n),s=_n(e,t,0,n);return ml(s,[0,s.x[0]*i,0,1])}function pl(n,t,e){let i=n*n+t*t,s=Math.sqrt(2*n*i),r=(n*n+t*t*e)/s,a=2*n/(2*n+s);return[-r,-r-a,-t*a/i]}function ci(n=pe,t=Kr,e=64){let i=He(n),{outer:s,inner:r}=i,a=Math.cos(t)**2,o=Math.max(1e-6,r),l=4096,c=[],u=Math.log(e/o)/l;function f(g,m){let y=(m-g.r)/6,T=pl(g.r,n,a),_=pl((m+g.r)/2,n,a),A=pl(m,n,a),b=v=>y*(T[v]+4*_[v]+A[v]);return{r:m,tau:g.tau+b(0),t:g.t+b(1),psi:g.psi+b(2)}}c.push({r:o,tau:0,t:0,psi:0});for(let g=1;g<=l;g++)c.push(f(c[g-1],o*Math.exp(u*g)));let h=g=>f(c[zt(Math.floor(Math.log(g/o)/u),0,l)],g),d=h(s);function p(g){let m=h(zt(g,o,e));return{...m,theta:t,a:n,tau:m.tau-d.tau,t:m.t-d.t,psi:m.psi-d.psi}}function x(g){let m=g+d.tau;if(m>=0)return p(o);if(m<=c[l].tau)return p(e);let y=0,T=l;for(;y<T-1;){let b=y+T>>1;c[b].tau>m?y=b:T=b}let _=c[y],A=_.r+(c[T].r-_.r)*(m-_.tau)/(c[T].tau-_.tau);for(let b=0;b<2;b++)A+=(m-f(_,A).tau)/pl(A,n,a)[0];return p(A)}return{atRadius:p,atTime:x,marks:i,theta:t,a:n,duration:-d.tau}}var oe=n=>({..._n(n.r,n.theta,n.psi,n.a),t:n.t,tau:n.tau});var dv=`precision highp float;
out vec2 uv;
#ifdef GROUPED
uniform highp int uTap;
#endif
void main(){
uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
float z=0.;
#ifdef GROUPED
// The depth mask admits all centres, then four or eight extra rays.
z=uTap==0?-1.:uTap>4?.5:-.5;
#endif
gl_Position=vec4(uv*2.-1.,z,1.);
}`;function Ni(n,t={}){return new ji({glslVersion:mn,uniforms:t,vertexShader:dv,fragmentShader:n,depthTest:!1,depthWrite:!1,blending:Li})}function ve(n,t,e={}){let{filter:i=ue,...s}=e;return new ai(n,t,{type:Re,depthBuffer:!1,magFilter:i,minFilter:i,generateMipmaps:!1,...s})}function Fi(n){return Object.fromEntries(Object.entries(n).map(([t,e])=>[t,{value:e}]))}function er({yaw:n=0,pitch:t=0,roll:e=0}={}){let i=je(n,t),s=[Math.cos(n),0,-Math.sin(n)],r=ni(i,s),a=qt(de(s,Math.cos(e)),r,Math.sin(e));return[a,ni(i,a),i]}function xh(n,t){let e=er(n),i=Math.tan(n.fov*Ct*.5);return{basis:e,sx:i*t,sy:i}}function cf(n,t=!1){let e=[...n.basis.map(r=>de(r,-1)),n.u],i=Math.sin(n.psi),s=Math.cos(n.psi);return new ae().fromArray(e.flatMap(r=>{let[a,o,l,c]=t?n.m.lower(r):r;return[s*a+i*o,s*o-i*a,l,c]}))}function fv(n,t,e,i){let s=t.a,r=t.r,a=Math.sin(t.theta),o=Math.cos(t.theta),l=Math.hypot(r,s),c=n.uP.value.elements,u=[[],[],[],[]];for(let x=0;x<4;x++){let g=-c[4*x+3],m=l*c[4*x+1];u[0].push(g),u[1].push(s*(s*g-a*m)),u[2].push(l*o*c[4*x]-r*a*c[4*x+2]),u[3].push(m-s*a*g)}let f=u.flatMap(x=>[Gt(x,e[0])*i,Gt(x,e[1])*i,Gt(x,e[2]),x[3]]),h=x=>x-Math.fround(x);n.uRayHigh.value.fromArray(f),n.uRayLow.value.fromArray(f.map(h));let d=1/r,p=1/He(s).outer;n.uRayOrigin.value.set(d,h(d),p,h(p)),n.uRayCos.value.set(o,h(o)),n.uRayScale.value.set(i*i,h(i*i),s*s,h(s*s))}var Ke=mh,ir=[ds,fl,sf,rf].join(`
`),gl=class{constructor(t){let e=this.renderer=new hl({canvas:t,powerPreference:"high-performance",alpha:!1,antialias:!1,stencil:!1,depth:!1,preserveDrawingBuffer:!1});if(!(this.gl=e.getContext()).getExtension("EXT_color_buffer_float"))throw new Error("Floating point render targets are unavailable.");this.full=new Ye(new Ee),this.full.geometry.setDrawRange(0,3),this.full.frustumCulled=!1,this.cam=new Zi,this.u=Fi({uK:null,uP:null,uEye:new ne,uHole:new ne,uSpan:new _t,uRayOrigin:new ne,uRayCos:new _t,uRayHigh:new ae,uRayLow:new ae,uRayScale:new ne,uTraceSize:new _t,uView:new Nt,uSize:new _t,uMode:0,uSkyTime:!1,uDisk:!0,uStep:.18,uLimit:150}),this.tracer=Ni([mh,ir,af].join(`
`),this.u),this.map=ve(2,2,{count:4})}draw(t,e=null){this.full.material=t,this.renderer.setRenderTarget(e),this.renderer.render(this.full,this.cam)}bind(t,e,i,s,{mode:r=0,step:a=.18,limit:o=150,disk:l=!0,timed:c=!1}={}){let u=this.u,{outer:f,isco:h}=He(t.a);u.uMode.value=r,u.uSkyTime.value=c,u.uEye.value.set(t.r,Math.cos(t.theta),Math.sin(t.theta),t.psi),u.uHole.value.set(t.a,f,h,t.t||0),u.uK.value=cf(t),u.uP.value=cf(t,!0),u.uSize.value.set(i,s),u.uDisk.value=l,u.uStep.value=a,u.uLimit.value=o;let{basis:d,sx:p,sy:x}=xh(e,i/s);fv(u,t,d,2*x/s),u.uSpan.value.set(p,x),u.uView.value.fromArray(d.flat())}trace(t,e,i=this.map){return this.u.uTraceSize.value.set(t,e),i.setSize(t,e),this.draw(this.tracer,i),i}read(t=this.map,e=0){let{width:i,height:s}=t,r=new Float32Array(i*s*4);return this.renderer.readRenderTargetPixels(t,0,0,i,s,r,void 0,e),r}};var Jr=`uniform highp sampler2D uSkyMap,uHit1,uHit2,uHit3;
// A reduced map uses nodes on pixel boundaries. Reject interpolation
// across a capture boundary, a disk image boundary or rapid angular
// compression. Retrace these pixels at native resolution.
vec4 interpolateCell(sampler2D tex,ivec2 cell,vec2 f,bool sky,inout bool refine){
vec4 a=texelFetch(tex,cell,0), b=texelFetch(tex,cell+ivec2(1,0),0);
vec4 c=texelFetch(tex,cell+ivec2(0,1),0), e=texelFetch(tex,cell+ivec2(1),0);
vec3 dq=a.xyz-e.xyz,dp=b.xyz-c.xyz;
vec2 r2=vec2(dot(dq.xy,dq.xy),dot(dp.xy,dp.xy));
if(sky){
r2+=vec2(sq(dq.z),sq(dp.z));
refine=refine||max(r2.x,r2.y)>sq(.011);
}else{
float r=dot(a.xy,a.xy);
refine=refine||max(r2.x,r2.y)>sq(.022)*r||
dot(a.xy-b.xy,a.xy-b.xy)>sq(.022)*r||max(abs(dq.z),abs(dp.z))>.41;
}
return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
}
// A ray through the centre can miss the entire fifth image while a
// corner of the same pixel crosses it. Test the radial minimum over
// the detector footprint before consulting the coarser direction map.
bool nearRing(Constants j){
if(uMode!=0 || uDetail==0 || !uDisk)return false;
float disc=9.*j.K*j.K+8.*j.C*j.B;
float v=2.*j.B/max(1.e-18,3.*j.K+sqrt(max(0.,disc)));
float f=sq(j.E)+sq(v)*(-j.B+v*(2.*j.K+v*j.C));
float width=fwidth(f);
return j.E>0. && v>0. && v*uHole.y<1. && disc>0. && (1.-uEye.x*v)*j.dv<=0.
&& abs(f)<.84*width+.00015*sq(j.E);
}
void sampleRays(Constants j,bool ring,out RayMap dst,out float stepSize){
stepSize=0.;
dst=RayMap(vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),0.,vec2(0.));
if(uSize==uTraceSize){
ivec2 p=ivec2(sensorPosition());
vec4 sky=texelFetch(uSkyMap,p,0);
float delay=sky.w;
sky.w=dot(sky.xyz,sky.xyz)>.5 && j.E>0.?1./j.E:0.;
dst=RayMap(sky,texelFetch(uHit1,p,0),texelFetch(uHit2,p,0),texelFetch(uHit3,p,0),vec4(0.),vec4(0.),delay,vec2(0.));
if(ring || (uDetail>0 && dst.third.xy!=vec2(0.)))stepSize=ringInterval;
return;
}
bool escape=escapeCone(j);
bool refine=false;
vec2 st=sensorUV()*(uTraceSize-1.);
ivec2 p=ivec2(st);
vec2 f=fract(st);
vec4 sky=interpolateCell(uSkyMap,p,f,true,refine);
float delay=sky.w;
if(escape!=(dot(sky.xyz,sky.xyz)>.5))refine=true;
vec4 a=interpolateCell(uHit1,p,f,false,refine);
vec4 b=interpolateCell(uHit2,p,f,false,refine);
vec4 c=interpolateCell(uHit3,p,f,false,refine);
sky.w=escape?1./j.E:0.;
// The four guaranteed MRT slots hold the sky and the first three
// crossings. More distant orders are sparse. Recover these in place
// with a smaller step, keeping the full path lengths on the ray.
dst=RayMap(sky,a,b,c,vec4(0.),vec4(0.),delay,vec2(0.));
if(ring || (uDetail>0 && c.xy!=vec2(0.)))stepSize=ringInterval;
else if(refine)stepSize=uDetail>0?.72:1.;
}
int sampleCount(bool ring,RayMap map,vec3 widths,vec3 dx,vec3 dy){
// Subdivide only regions of strong angular compression and fine
// disk images. Keep the two footprint axes for the source filters.
float span=max(length(dx),length(dy));
float steep=max(widths.x,max(widths.y,widths.z));
int samples=1;
if(uDetail>0 && uMode==0){
if(span>.043 || steep>.15)samples=5;
if(ring || span>.192 || steep>.55 || map.fourth.xy!=vec2(0.))samples=9;
}
return samples;
}
float fp(vec4 h){
return min(1.,1.85*max(length(dFdx(h.xy)),length(dFdy(h.xy)))/max(.001,length(h.xy)));
}
// The narrow diameter of the projected foreground pixel. The area
// divided by the long diameter keeps vertical wisps visible on a
// grazing ray without aliasing them in an unresolved image.
float transverse(vec4 h){
vec2 dx=dFdx(h.xy),dy=dFdy(h.xy);
float span=length(h.xy)*max(length(dx),length(dy));
return min(1.,1.85*abs(dx.x*dy.y-dx.y*dy.x)/max(1.e-15,span));
}
`;var nr=`uniform vec4 uLamps[12];
uniform float uLampPower[12],uLampEmission[12];
uniform int uLampCount,uLayers;
layout(location=0) out vec4 color;
vec3 lamps(vec3 d,vec3 delay,vec3 transmission,vec2 farTime,vec2 farThrough){
if(uLampCount==0)return vec3(0.);
vec3 xyz=vec3(0.);
for(int i=0;i<uLampCount;i++){
vec4 lamp=uLamps[i];
if(lamp.w<.000001)continue;
float px=uMode==0?2.*uSpan.y/uSize.y:PI/uSize.y;
float w=px*.67;
vec2 delta;
if(uMode==0){
vec3 local=lamp.xyz*uView;
if(local.z<=0.)continue;
delta=(local.xy/local.z-(sensorUV()*2.-1.)*uSpan)/w;
}else delta=vec2(distance(d,lamp.xyz)/w,0.);
float q=length(delta);
if(q>68.)continue;
float psf=exp2(-q*q*1.02);
if(!uTrue){
// A finite-aperture wing and weak diffraction from the aperture
// supports. Normalized in detector pixels, even on the wide lens.
float spike=exp2(-1.73*sq(min(abs(delta.x),abs(delta.y))));
psf+=.0016*exp2(-q*1.31)+.000056*exp2(-q*.55)
+.000091*spike*exp2(-q*.428);
}
vec3 occlusion=mix(vec3(1.),transmission,step(vec3(uLampEmission[i]),delay));
vec2 rear=mix(vec2(1.),farThrough,step(vec2(uLampEmission[i]),farTime));
float power=psf*sq(.00134/w)*uLampPower[i]*occlusion.x*occlusion.y*occlusion.z*rear.x*rear.y;
vec3 source=uTrue?planck(lamp.w*2450.)*1.82e-18:
planck(lamp.w*11300.)+.014*planck(lamp.w*33900.)
+84.*planck(lamp.w*3100.)+1.58e6*planck(lamp.w*1390.);
xyz+=source*power;
}
return displayGamut(xyz)*2.8;
}

struct Cover { vec3 delay; vec3 transparency; vec2 farTime; vec2 farThrough; };
Cover clearRay(){
return Cover(vec3(-1.e10),vec3(1.),vec2(-1.e10),vec2(1.));
}
// Each pixel and all its taps share this foreground transfer. The first
// column is already filtered over its own pixel. Only share it on the
// same continuous piece of gas, even when the background is unresolved.
float layers(RayMap map,Constants j,int tap,float cone,vec3 widths,vec2 rearWidth,
float shortAxis,vec2 centre,bool primaryOnly,bool usePrimary,
inout vec4 primary,inout Cover cover,inout vec3 radiance){
float reuse=1.-smoothstep(.03,.052,widths.x);
float transmission=1.;
for(int layer=0;layer<uLayers;layer++){
vec4 e=layer==0?map.front:layer==1?map.back:layer==2?map.third:layer==3?map.fourth:map.fifth;
float footprint=layer<3?widths[layer]:rearWidth[layer-3];
if(layer>=3)footprint=max(.021,footprint);
// A highly wound background does not increase the resolving
// power of the detector on a smooth foreground sheet.
footprint*=mix(1.,max(.46,cone),smoothstep(.04,.15,footprint));
if(e.xy==vec2(0.)||transmission<.000002)break;
float angular=layer==0?shortAxis:footprint;
#ifdef TIDAL
vec4 gas=tdLight(e,j,footprint);
if(uBaseDisk)gas+=(1.-gas.a)*diskRadiance(e,j,footprint,angular);
#else
float share=layer==0 && tap>0 && dot(e.xy-centre,e.xy-centre)<.0025*dot(centre,centre)?reuse:0.;
if(usePrimary && layer==0)share=1.;
vec4 gas=primary;
if(share<1.)gas=mix(diskRadiance(e,j,footprint,angular),primary,share);
if(layer==0 && tap==0)primary=gas;
#endif
if(primaryOnly)break;
if(tap==0){
if(layer<3){cover.delay[layer]=e.z;cover.transparency[layer]=1.-gas.a;}
else{cover.farTime[layer-3]=e.z;cover.farThrough[layer-3]=1.-gas.a;}
}
radiance+=transmission*gas.rgb;
transmission*=1.-gas.a;
}
return transmission;
}
`;var hf=`// The centre supplies the derivatives and sample count. Later batches
// visit the same taps with the same integration intervals as the loop
// in light.frag. Save widths before the terminal phase correction.
layout(location=0) out vec4 front;
layout(location=1) out vec4 back;
layout(location=2) out vec4 third;
layout(location=3) out vec4 fourth;
layout(location=4) out vec4 fifth;
layout(location=5) out vec4 sky;
layout(location=6) out vec4 extra;
layout(location=7) out vec4 spread;

void main(){
RayMap m;
vec2 offset=vec2(0.);
float retrace=0.;
bool ring=false;
int samples=1;
if(uTap==0){
Constants j=invariants(viewRay(sensorUV()));
ring=nearRing(j);
sampleRays(j,ring,m,retrace);
}else{
samples=int(texelFetch(uActive,sensorPixel(),0).y);
offset=taps[rayIndex()-1];
retrace=samples==9?ringInterval:.72;
}
if(retrace>0.)traceKerr(viewRay(sensorUV()+offset/uSize),retrace,offset,m);
spread=vec4(0.);
vec2 rearWidth=vec2(0.);
if(uTap==0){
vec3 dx=dFdx(m.sky.xyz),dy=dFdy(m.sky.xyz);
vec3 widths=vec3(fp(m.front),fp(m.back),fp(m.third));
spread=vec4(widths,transverse(m.front));
samples=sampleCount(ring,m,widths,dx,dy);
rearWidth=vec2(fp(m.fourth),fp(m.fifth));
}
refineTerminal(m,offset);
front=m.front;back=m.back;third=m.third;fourth=m.fourth;fifth=m.fifth;
sky=m.sky;
extra=vec4(m.skyTime,float(samples),rearWidth);
}
`;var uf=`// Angular filters are tied to the centre ray. Some adjacent fragments
// need no extra taps, so their gradients must be saved before masking.
uniform sampler2D uSky,uExtra;
layout(location=0) out vec4 light;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
vec4 sky=texelFetch(uSky,p,0),extra=texelFetch(uExtra,p,0);
vec3 dx,dy;
if(uTap==0){dx=dFdx(sky.xyz);dy=dFdy(sky.xyz);}
else{dx=texelFetch(uDx,sensorPixel(),0).xyz;dy=texelFetch(uDy,sensorPixel(),0).xyz;}
float cone=inversesqrt(extra.y);
vec3 bg=vec3(0.);
if(sky.w>0.)bg=skyLight(normalize(sky.xyz),sky.w,cone*dx,cone*dy,uHole.w+extra.x);
light=vec4(bg,extra.y);
}
`;var vh=`// uTap = -1 stores only the centre's first layer where the sky or gas
// needs extra taps. The normal centre pass and both groups can reuse it.
uniform sampler2D uFront,uBack,uThird,uFourth,uFifth,uBg;
uniform sampler2D uPrimary,uWidths,uCenterFront;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
ivec2 centrePixel=sensorPixel();
vec4 meta=texelFetch(uActive,centrePixel,0);
int tap=rayIndex();
vec2 st=sensorUV();
vec3 d=viewRay(st);
Constants j=invariants(tap==0?d:viewRay(st+taps[tap-1]/uSize));
RayMap map=RayMap(vec4(0.),texelFetch(uFront,p,0),texelFetch(uBack,p,0),
texelFetch(uThird,p,0),texelFetch(uFourth,p,0),texelFetch(uFifth,p,0),0.,vec2(0.));
vec4 size=texelFetch(uWidths,centrePixel,0);
vec2 centre=texelFetch(uCenterFront,centrePixel,0).xy;
vec4 primary=uTap>=0 && meta.y>1.?texelFetch(uPrimary,centrePixel,0):vec4(0.);
Cover cover=clearRay();
vec3 radiance=vec3(0.);
float transmission=layers(map,j,tap,inversesqrt(meta.y),size.xyz,meta.zw,size.w,centre,
uTap<0,uTap==0 && meta.y>1.,primary,cover,radiance);
if(uTap<0){color=primary;return;}
radiance+=transmission*texelFetch(uBg,p,0).rgb;
// The lamp is a detector response, once per pixel, after attenuation.
// Multiplying by the count cancels the average in the resolve pass.
if(tap==0)radiance+=meta.y*lamps(d,cover.delay,cover.transparency,cover.farTime,cover.farThrough);
color=vec4(radiance,meta.y);
}
`;var df=`// Accumulate the original centre, four inner and four outer samples
// in order. Keep the sum in float until the final scene target.
uniform sampler2D uFirstSum,uFive,uNine;
uniform int uRow;
layout(location=0) out vec4 color;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy)-ivec2(0,uRow);
vec4 sum=texelFetch(uFirstSum,p,0);
if(sum.w>1.){
p*=2;
sum.rgb+=texelFetch(uFive,p,0).rgb;
sum.rgb+=texelFetch(uFive,p+ivec2(1,0),0).rgb;
sum.rgb+=texelFetch(uFive,p+ivec2(0,1),0).rgb;
sum.rgb+=texelFetch(uFive,p+ivec2(1),0).rgb;
if(sum.w>5.){
sum.rgb+=texelFetch(uNine,p,0).rgb;
sum.rgb+=texelFetch(uNine,p+ivec2(1,0),0).rgb;
sum.rgb+=texelFetch(uNine,p+ivec2(0,1),0).rgb;
sum.rgb+=texelFetch(uNine,p+ivec2(1),0).rgb;
}
}
vec3 col=sum.rgb/sum.w;
color=vec4(clamp(col,0.,20000.),1.);
}
`;var $r=class{static supported({renderer:t,gl:e}){if(e.getParameter(e.MAX_DRAW_BUFFERS)<8||e.getParameter(e.MAX_COLOR_ATTACHMENTS)<8||e.getParameter(e.MAX_TEXTURE_SIZE)<8192||e.getParameter(e.MAX_VIEWPORT_DIMS).some(r=>r<8192))return!1;let i=ve(2,2,{count:8}),s=t.getRenderTarget();try{return t.setRenderTarget(i),e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE}catch{return!1}finally{t.setRenderTarget(s),i.dispose()}}constructor(t,{spectrum:e,field:i,ridge:s,variable:r,sky:a,disk:o,tide:l}){this.gpu=t;let c=t.u,u=(...T)=>Ni(T.join(`
`),c),f=(...T)=>{let _=u(...T);return _.defines.GROUPED=1,_.depthTest=!0,_};this.gather=f(Ke,ir,Jr,hf),this.gather.defines.CAPTURE_RAYS=1,this.background=f(Ke,ds,e,i,s,r,a,uf);let h=[Ke,ds,fl,e,i,"uniform bool uTrue;",o];this.illuminate=f(...h,nr,vh),this.tidal=()=>f("#define TIDAL",...h,s,l,nr,vh),this.compose=u(Ke,df),this.rows=ve(1,4096),this.columns=ve(4096,1),this.sensor=u(Ke,`
layout(location=0) out vec4 coord;
void main(){coord=vec4(uv,dFdx(uv.x),dFdy(uv.y));}`);let d=`
void writeMask(ivec2 p){
float n=texelFetch(uActive,p,0).y;
gl_FragDepth=n>5.?1.:n>1.?.5:0.;
}`;this.axesPass=f(Ke,ds,d,`
uniform sampler2D uCenterSky;
layout(location=0) out vec4 xAxis;
layout(location=1) out vec4 yAxis;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
writeMask(p);
vec3 sky=texelFetch(uCenterSky,p,0).xyz;
xAxis=vec4(dFdx(sky),uv.x);
yAxis=vec4(dFdy(sky),texelFetch(uRows,ivec2(0,p.y+uRow),0).y);
}`),this.mask=f(Ke,ds,d,`
layout(location=0) out vec4 unused;
void main(){writeMask(sensorPixel());unused=vec4(0.);}`),this.mask.colorWrite=!1;for(let T of[this.mask,this.axesPass])T.depthWrite=!0,T.depthFunc=Ns;this.shaders=[this.illuminate,this.gather,this.background,this.compose,this.mask,this.axesPass,this.sensor],this.hits=ve(2,2,{count:8}),this.axes=ve(2,2,{count:2}),this.primary=ve(2,2),this.sky=ve(2,2),this.first=ve(2,2),this.extra=ve(2,2,{count:8}),this.subsky=ve(2,2),this.five=ve(2,2),this.nine=ve(2,2),this.center=[this.hits,this.axes,this.primary,this.sky,this.first],this.expanded=[this.extra,this.subsky,this.five,this.nine];let[p,,,,,x,,g]=this.hits.textures,[m,y]=this.axes.textures;Object.assign(c,Fi({uRows:this.rows.texture,uColumns:this.columns.texture,uDx:m,uDy:y,uCenterFront:p,uCenterSky:x,uWidths:g,uFront:null,uBack:null,uThird:null,uFourth:null,uFifth:null,uSky:null,uExtra:null,uTap:0,uRow:0,uActive:null,uPrimary:null,uBg:null,uFirstSum:this.first.texture,uFive:this.five.texture,uNine:this.nine.texture}))}warm(){this.gpu.draw(this.gather,this.hits)}resize(t,e){let i=this.gpu.u.uMode.value===0,s=t*e>4194304?10:12,r=Math.max(65536,Math.ceil(t*e/s)+t),a=i&&r<this.budget/2,o=Math.max(t+(t&1),this.gpu.lamp.env.width,a?0:this.width||0);this.budget=Math.max(a?0:this.budget||0,r);let l=Math.min(4096,2*Math.max(1,Math.floor(this.budget/(o*2))));if(!(this.width===o&&this.height===l)){this.width=o,this.height=l,this.depth?.dispose(),this.moreDepth?.dispose(),this.depth=new Ci(o,l),this.moreDepth=new Ci(2*o,2*l);for(let c of this.center)c.setSize(o,l);for(let c of[this.axes,this.primary])c.depthBuffer=!0,c.depthTexture=this.depth;for(let c of this.expanded)c.setSize(2*o,2*l),c.depthBuffer=!0,c.depthTexture=this.moreDepth}}bindHits({textures:t}){let{u:e}=this.gpu;e.uFront.value=t[0],e.uBack.value=t[1],e.uThird.value=t[2],e.uFourth.value=t[3],e.uFifth.value=t[4],e.uSky.value=t[5],e.uExtra.value=t[6]}draw(t,e){let{gpu:i}=this,{u:s,renderer:r}=i,a=e.width,o=e.height;this.resize(a,o),this.rows.viewport.set(0,0,a,o),i.draw(this.sensor,this.rows),a&1&&(this.columns.viewport.set(0,0,a,o),i.draw(this.sensor,this.columns));let l=s.uMode.value===0&&s.uDetail.value>0,c=r.autoClear;r.autoClear=!1;try{for(let u=0;u<o;u+=this.height){s.uRow.value=u;let f=Math.min(this.height,o-u);for(let h of this.center)h.viewport.set(0,-u,a,o);this.hits.viewport.set(0,-u,a+(a&1),o+(o&1));for(let h of this.expanded)h.viewport.set(0,0,2*a,2*f);this.centerRay(t,l),l&&(s.uTap.value=1,i.draw(this.mask,this.subsky),this.bindHits(this.extra),s.uBg.value=this.subsky.texture,this.group(t,this.five),s.uTap.value=5,this.group(t,this.nine)),e.scissor.set(0,u,a,f),e.scissorTest=!0,i.draw(this.compose,e)}}finally{e.scissorTest=!1,e.scissor.set(0,0,a,o),r.autoClear=c,s.uRow.value=0,s.uTap.value=0}}centerRay(t,e){let{gpu:i}=this,{u:s}=i;s.uTap.value=0,s.uActive.value=null,i.draw(this.gather,this.hits),s.uActive.value=this.hits.textures[6],this.bindHits(this.hits),e&&i.draw(this.axesPass,this.axes),i.draw(this.background,this.sky),s.uBg.value=this.sky.texture,e&&t===this.illuminate&&(s.uTap.value=-1,s.uPrimary.value=null,i.draw(t,this.primary),s.uTap.value=0),s.uPrimary.value=this.primary.texture,i.draw(t,this.first)}group(t,e){let{gpu:i}=this;i.draw(this.gather,this.extra),i.draw(this.background,this.subsky),i.draw(t,e)}};function xl(n,t,e){let i=n[0],s=n[1],r=n[2],a=n[3],o=n[4],l=n[5],c=n[6],u=t*t,f=i*i+s*s+r*r-u,h=Math.sqrt(f*f+4*u*r*r),d=.5*(f+h),p=Math.sqrt(d),x=d+u,g=2*p/h,m=(p*i+t*s)/x,y=(p*s-t*i)/x,T=r/p,_=m*a+y*o+T*l-c,A=g*_,b=1/(A-c);e[0]=(a-A*m)*b,e[1]=(o-A*y)*b,e[2]=(l-A*T)*b;let w=(((i-2*p*m)*a+(s-2*p*y)*o)/x-T*l/p+.5*_*(3/p-4*p/h))/h,P=A*b;return e[3]=P*((p*a-t*o)/x+w*p*i),e[4]=P*((t*a+p*o)/x+w*p*s),e[5]=P*((l-_*u*T/h)/p+w*x*T),e[6]=0,b}function Dn(n,t){return[...n,...t]}function Ui(n,t){return yn(n,t).raise(n.slice(3))}function yh(n,t){return vn(n.slice(3),Ui(n,t))}var Qr=class extends Error{};function Ji(n){let t=new Float64Array(7),e=t.slice(),i=t.slice(),s=t.slice(),r=t.slice();return function(o,l,c=.04,u=!1){let f=o.slice(),h=Math.abs(l),d=Math.sign(l)*c,p=0;for(let x=0;h>1e-13;x++){if(x>3e4)throw new Qr("KS step budget exceeded");u&&(d=Math.sign(l)*c*Math.max(.004,Ze(f,n))),Math.abs(d)>h&&(d=Math.sign(l)*h);let g=xl(f,n,t);for(let _=0;_<6;_++)r[_]=f[_]+d*.5*t[_];r[6]=f[6];let m=xl(r,n,e);for(let _=0;_<6;_++)r[_]=f[_]+d*.5*e[_];let y=xl(r,n,i);for(let _=0;_<6;_++)r[_]=f[_]+d*i[_];let T=xl(r,n,s);for(let _=0;_<6;_++)f[_]+=d/6*(t[_]+2*e[_]+2*i[_]+s[_]);h-=Math.abs(d),p+=d/6*(g+2*m+2*y+T)}return{Y:f,proper:p}}}function vl(n,t,e=.025){let{p:i,g:s}=Mn(n,t);if(s<=0)return null;let r=Ji(n.a),a=Dn(n.x,i);return a=r(a,-Math.max(64,4*n.r),e,!0).Y,Gt(a,a)<100?null:(a=r(a,-2e4,e*2,!0).Y,{n:Ge(de(Ui(a,n.a).slice(0,3),-1)),g:s})}var Oi=vl(_n(1.6),[0,0,-1],.012).n,_h=Ge([Oi[1],-Oi[0],0]),ff=ni(_h,Oi);function fs(n,t,e=[0,0],i=.025){let[s,r]=e,a=1e-5,o=Ge(ni(t,Math.abs(t[2])>.9?[0,1,0]:[0,0,1])),l=ni(o,t);for(let c=0;c<12;c++){let u=je(s,r),f=vl(n,u,i);if(!f)return null;if(In(f.n,t)<1e-7)return{d:u,g:f.g,seed:[s,r]};let h=vl(n,je(s+a,r),i),d=vl(n,je(s,r+a),i);if(!h||!d)return null;let p=qt(h.n,f.n,-1),x=qt(d.n,f.n,-1),g=Gt(p,o)*Gt(x,l)-Gt(p,l)*Gt(x,o),m=a*(Gt(x,l)*Gt(f.n,o)-Gt(x,o)*Gt(f.n,l))/g,y=a*(Gt(p,o)*Gt(f.n,l)-Gt(p,l)*Gt(f.n,o))/g;s-=m,r-=y}return null}var Nn=`precision highp sampler3D;
uniform sampler3D uNoise;
vec4 rnd(vec3 p){
// Make the correction vanish on both sides of an integer. On D3D,
// independent floor/fract can disagree by a cell after FMA fusion.
vec3 f=fract(p);
return textureLod(uNoise,(p+f*(f*(3.-2.*f)-1.)+.5)/64.,0.);
}
float noise3(vec3 p){return rnd(p).x;}
const mat3 turn=mat3(0.,-.8,-.6,.8,.36,-.48,.6,-.48,.64);
float fBm(vec3 p){
float a=.51,f=0.;
for(int i=0;i<7;i++){
f+=a*noise3(p);
p=turn*p*2.03+3.124;
a*=.5;
}
return f;
}
float neb(vec3 p){
float a=.47,f=0.;
for(int i=0;i<6;i++){
f+=a*(1.-abs(noise3(p)-.5)*2.);
p=turn*p*2.092+2.141;
a*=.52;
}
return f;
}
float bell(float x){return exp2(-x*x);}
float fall(float x){return exp2(-abs(x));}
`;var pf=`// A spherically distributed gas field. These two targets contain emission
// measures for six narrow lines and two continua, never display colours.
layout(location=0) out vec4 optical;
layout(location=1) out vec4 ultraviolet;
float peak(vec3 n,vec3 axis,float radius){
vec3 x=n-normalize(axis);
return exp2(-dot(x,x)/(radius*radius));
}
vec2 galaxy(vec3 n,vec3 axis,float size,float tilt) {
vec3 ex=normalize(cross(vec3(0.,1.,0.),axis)), ey=cross(axis,ex);
vec2 p=rot(tilt)*vec2(dot(ex,n),dot(ey,n))/size;
p.y*=3.3;
float r=length(p);
if(r>2.6 || dot(n,axis)<.8)return vec2(0.);
float a=atan(p.y,p.x);
vec3 q=vec3(p*5.,43.);
float grains=fBm(q*5.)-.5;
float phase=2.*a-7.8*log(.14+r)+1.9*(fBm(q)-.5)+.6*grains;
float arm=pow(.5+.5*cos(phase),4.);
float lane=pow(.5+.5*cos(phase+.91+grains*2.),8.);
float dust=exp2(-lane*max(0.,2.4+9.*grains)*smoothstep(.04,.2,r));
float glow=exp2(-3.8*r)*(1.-smoothstep(1.,2.5,r))*dust;
float core=bell(length(vec2(p.x,p.y*.56))*7.);
return vec2(glow*(.45+arm*1.4)+core*3.+8.*fall(r*42.),glow*(.4+arm*5.)*exp2(7.*grains));
}
void main(){
float lon=(uv.x-.5)*TAU,lat=(uv.y-.5)*PI;
vec3 n=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
// The spine of the complex curves across more than a hemisphere.
vec3 base=n*vec3(5.1,5.8,4.7)+vec3(14.3,21.7,33.);
vec3 warp=(rnd(base*.91).xyz-.5)*1.16+(rnd(base*2.31).yzx-.5)*.63;
vec3 q=base*1.7+warp;
vec3 fine=rnd(q*3.6).zyx-.5;
q+=fine*.18;
vec3 folds=vec3(fBm(q),fBm(q+23.),fBm(q-21.5))-.5;
q+=folds*1.42;
float filaments=neb(3.1*q), grains=fBm(q*6.)-.5;
float ridge=n.y-.27*n.x+.062*n.z+.10*sin(n.x*5.1+n.z*2.1)-.08;
ridge+=.11*warp.y+.27*folds.y+.050*grains;
float patchy=peak(n,vec3(.3,.04,1.),.38)+.68*peak(n,vec3(-.7,-.19,.6),.4)+peak(n,vec3(1.,.4,-.3),.52);
float envelope=(.26+patchy*2.5)*exp2(4.2*folds.z);
float front=fall((ridge+.018)/.013);
float shell=fall((ridge-.056)/.075);
float fog=bell((ridge-.03)/.21);
float wisps=fall((filaments-.47+ridge*.76)*42.);
float tendril=fall((folds.x+.38*ridge)*72.);
float thread=exp2((filaments-.52)*7.5+grains*3.6);
// Pillars protruding through the ionization front.
vec3 pillar=vec3(n.x+.28*n.y,n.y,n.z)*vec3(33.,6.,17.);
float dust=fBm(pillar+folds*.74+2.4*warp);
float opaque=smoothstep(.43,.64,dust+grains*.13-.31*ridge);
float shade=exp2(-opaque*(2.6+2.*fog)-max(0.,folds.x+.07)*5.);
float lip=bell((dust-.507-.25*ridge)*43.);
float light=shade*envelope*thread;
// A scalloped shell, split into an ionized skin and an outer ridge.
// The same material is present when its strongest line leaves the eye.
vec3 knot=normalize(vec3(.106,-.092,1.));
float arc=distance(n,knot);
vec3 lace=rnd(n*53.+23.).xyz-.5;
float corrugation=arc+.010*lace.x+.005*grains+.021*folds.z;
float cavity=1.-smoothstep(.053,.093,corrugation);
float shroud=fall((corrugation-.080)/.0036)+.57*fall((corrugation-.065)/.0049);
float lip2=shade*exp2(3.45*lace.y+4.8*grains)*shroud;
light*=1.-.47*cavity;
float ion=light*(.085*fog+.45*shell+1.26*front+.41*shell*wisps+.58*fog*lip+.16*fog*tendril)+.47*lip2;
float veil=light*fog*exp2(folds.y*6.)*(.13+.28*wisps);
float warm=smoothstep(.22,.64,fBm(.85*base+3.2*folds));
float cold=smoothstep(.28,.65,fBm(1.42*base+3.2*folds.zxy));
float m=peak(n,vec3(-.2,.08,1.),.085);
// Dust and stellar glow along a separate, much finer galactic plane.
float band=dot(n,normalize(vec3(.18,1.,-.065)))+.055*warp.x+.08*folds.z;
float milky=fall(band/.076)*exp2(-9.*max(0.,.59-dust)+grains*5.+folds.z*3.6);
float drift=milky*(.38+2.8*fall(band/.012))*(.29+1.2*patchy);
vec2 spiral=
.58*galaxy(n,normalize(vec3(-1.,.31,-.42)),.10,.64);
optical=vec4(.18+warm,.06+cold,.12+cold*.34,.11+warm*.3)*ion+
vec4(.82,.07,.14,.54)*veil;
float mg=ion*(.36+1.4*warm)+veil*(1.2+.4*cold)+.8*m*thread+.32*lip2;
float carbon=ion*(.18+1.3*cold)+veil*1.55+1.8*lip2;
float orange=.22*milky+.13*drift+ion*warm*.08+.025*fog*envelope+.018*fBm(base);
float blue=(.014+.06*fog+.36*cold*shell)*shade*thread+.07*milky+.08*drift+.54*veil+.07*m*thread;
ultraviolet=vec4(mg,carbon,orange+spiral.x*7.,blue+spiral.y*3.7);
}
`;function mf(n){return()=>(n=1664525*n+1013904223>>>0,(n+.5)/4294967296)}function bv(){let n=mf(1187734),t=new Uint8Array(4096*64*4);for(let i=0;i<t.length;i++)t[i]=n()*256;let e=new Bs(t,64,64,64);return e.format=ke,e.minFilter=e.magFilter=Se,e.wrapS=e.wrapT=e.wrapR=Yi,e.needsUpdate=!0,e}function yl(n,t=1){let e=ve(n,n/2,{type:ze,count:t,filter:Se,generateMipmaps:!0,minFilter:Di,wrapS:Yi});for(let i of e.textures)i.generateMipmaps=!0,i.minFilter=Di,i.wrapS=Yi,i.anisotropy=4;return e}function Sv(n,t){let e=yl(t),i=mf(270223),s=()=>Math.sqrt(-2*Math.log(i()))*Math.cos(2*Math.PI*i()),r=[],a=[],o=1.1,l=160,c=t/4,u=[],f=[],h=[];function d([k,B,j]){let W=1/(Math.abs(k)+Math.abs(B)+Math.abs(j)),X=k*W,Q=j*W;return B>=0?[X,Q]:[(1-Math.abs(Q))*(X<0?-1:1),(1-Math.abs(X))*(Q<0?-1:1)]}function p(k,B,j,W,X){let Q=2/(1+Math.abs(k[1])),ct=k[0]*Q/o,Et=k[2]*Q/o;if(Math.hypot(ct,Et)>.494)return;let Y=ct+(k[1]>0?.5:-.5),st=2*Et,vt=Math.PI*.5/o*Q,bt=[0,0,0,0];if(bt[j]=B*(vt*t/4096)**2,u.push(Y,st,2*Math.ceil(W*2.6*vt)+1),f.push(...bt),X)return;let rt=.5*Y+.5,Lt=.5*st+.5,le=4*(Math.floor(rt*2*l)+2*l*Math.floor(Lt*l));for(let Rt=0;;Rt++){let Zt=h[Rt]??=new Float32Array(8*l*l);if(!Zt[le+2]){Zt.set([...d(k),B,j],le);break}Zt[le+3]<4&&(Zt[le+3]+=4)}}let x=896,g=448,m=new Float32Array(x*g*4),y=[],T=[],_=[];function A(k,B,j,W=null){let X=Math.atan2(k[0],k[2])/Math.PI,Q=2*Math.asin(k[1])/Math.PI,ct=i(),Et=ct<.25?0:ct<.62?1:ct<.89?2:3,Y=Math.floor((X*.5+.5)*x),st=Math.floor((Q*.5+.5)*g),vt=4*(Y+st*x);if(!W){if(m[vt+2]>0)return;m.set([...d(k),B,Et],vt)}Math.abs(k[1])>.85&&p(k,B,Et,j,W);let bt=[0,0,0,0];bt[Et]=B/Math.max(.12,Math.sqrt(1-k[1]*k[1]))*Math.pow(t/4096,2);let rt=2*Math.ceil(j*2.6)+1;for(let Lt of Math.abs(X)>1-2*rt/t?[X,X-Math.sign(X)*2]:[X])r.push(Lt,Q,rt),a.push(...bt);if(W){let{i:Lt,x:le,y:Rt}=W,Zt=1/.36;if(Math.max(Math.abs(le),Math.abs(Rt))>.175)return;y.push(Lt%2-.5+le*Zt,Math.floor(Lt/2)-.5+Rt*Zt,5);let ce=[0,0,0,0];ce[Et]=B*(2*Math.PI/4096*(t/4)*Zt)**2,T.push(...ce)}}for(let k=0;k<275e3;k++){let B=i()*2*Math.PI,j=2*i()-1,W=Math.sqrt(1-j*j),X=Math.pow(i(),15),Q=[W*Math.sin(B),j,W*Math.cos(B)],ct=Math.exp(-Math.abs(.18*Q[0]+Q[1]-.065*Q[2])*9);if(i()>.41+.58*ct)continue;let Et=(.009+Math.pow(i(),5)*.36+X*1.95+(i()<.019?i()**6*94:0))*(1+1.3*Math.max(0,Q[2])**6);A(Q,Et,.38+X*.29+Math.min(.43,.005*Et))}for(let[k,B,j,W]of[[[.78,.14,1],38e3,.022,1.25],[[-.9,-.1,.25],12500,.03,.46],[[.186,-.104,1],6200,.014,.74],[[-.28,.34,-1],15500,.045,.7]]){let X=Ge(k),Q=Ge(ni([0,1,0],X)),ct=ni(X,Q),Et=_.length;_.push(new D(...X));for(let Y=0;Y<B;Y++){let st=j*Math.min(28,Math.sqrt(1/i()-1)),vt=st*s(),bt=st*s(),rt=Ge(qt(qt(X,Q,vt),ct,bt)),Lt=W*(.005+i()**7*.25+i()**33*2.1)*(i()<.008?17:1);A(rt,Lt,.43,{i:Et,x:vt,y:bt})}}let b=new hn(m,x,g,ke,Re);b.wrapS=Yi,b.needsUpdate=!0;let v=new Ee;v.setAttribute("position",new Jt(r,3)),v.setAttribute("flux",new Jt(a,4));let w=new ji({glslVersion:mn,transparent:!0,blending:_o,blendSrc:Ur,blendDst:Ur,depthTest:!1,depthWrite:!1,vertexShader:`precision highp float;
in vec3 position; in vec4 flux; out vec4 power;out float size;
void main(){
gl_Position=vec4(position.xy,0.,1.);gl_PointSize=position.z;
size=position.z;power=flux;
}`,fragmentShader:`precision highp float;
in vec4 power; in float size;out vec4 emission;
void main(){
vec2 p=(gl_PointCoord-.5)*size;
float s=(size-1.)/6.8;
emission=power*exp(-.5*dot(p,p)/(s*s))/(6.2831853*s*s);
}`}),P=new br(v,w);P.frustumCulled=!1,n.setRenderTarget(e),n.setClearColor(0,0),n.render(P,new Zi),n.setRenderTarget(null),v.dispose();let R=yl(t/2);R.setSize(t/2,t/2);let N=new Ee;N.setAttribute("position",new Jt(y,3)),N.setAttribute("flux",new Jt(T,4)),P.geometry=N,n.setRenderTarget(R),n.render(P,new Zi),n.setRenderTarget(null),N.dispose();let U=yl(2*c),I=new Ee;I.setAttribute("position",new Jt(u,3)),I.setAttribute("flux",new Jt(f,4)),P.geometry=I,n.setRenderTarget(U),n.render(P,new Zi),n.setRenderTarget(null),I.dispose(),w.dispose();let O=new Float32Array(h.length*h[0].length);h.forEach((k,B)=>O.set(k,B*k.length));let z=new hn(O,l*2,h.length*l,ke,Re);return z.needsUpdate=!0,{rt:e,lookup:b,diffuse:R,centers:_,caps:U,polar:z,capSpan:o,capWidth:l,slots:h.length}}function gf(n,t){if(n.byteLength!==2048*3*16)throw Error("Incomplete spectra");let e=new hn(new Float32Array(n),2048,3,ke,Re);return e.minFilter=e.magFilter=t?Se:ue,e.needsUpdate=!0,e}function xf(n,t=!1){let e=bv(),i=yl(t?1536:3072,2),s=Ni([Ke,Nn,pf].join(`
`),Fi({uNoise:e}));n.draw(s,i),s.dispose();let r=Sv(n.renderer,t?2048:4096),a=new Nt().set(..._h,...ff,...Oi);return{nebula:i,atlas:r,uniforms:Fi({uSpectra:null,uNoise:e,uField:i.textures[0],uUV:i.textures[1],uCatalog:r.rt.texture,uUnresolved:r.diffuse.texture,uStars:r.lookup,uCaps:r.caps.texture,uPolar:r.polar,uCapWidth:r.capWidth,uCapSpan:r.capSpan,uSlots:r.slots,uCenters:r.centers,uPatch:a})}}var ta=new D;function Bi(n,t,e,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;ta.copy(t),ta[i]=0,ta.normalize();let c=.5*a/(a+o),u=1-ta.angleTo(n)/l;return Math.sign(ta[e])===1?u*c:o/(a+o)+c+c*(1-u)}var _l=class n extends Vn{constructor(t=1,e=1,i=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(t/2,e/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:i,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new D,c=new D,u=new D(t,e,i).divideScalar(2).subScalar(r),f=this.attributes.position.array,h=this.attributes.normal.array,d=this.attributes.uv.array,p=f.length/6,x=new D,g=.5/a;for(let m=0,y=0;m<f.length;m+=3,y+=2)switch(l.fromArray(f,m),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),f[m+0]=u.x*Math.sign(l.x)+c.x*r,f[m+1]=u.y*Math.sign(l.y)+c.y*r,f[m+2]=u.z*Math.sign(l.z)+c.z*r,h[m+0]=c.x,h[m+1]=c.y,h[m+2]=c.z,Math.floor(m/p)){case 0:x.set(1,0,0),d[y+0]=Bi(x,c,"z","y",r,i),d[y+1]=1-Bi(x,c,"y","z",r,e);break;case 1:x.set(-1,0,0),d[y+0]=1-Bi(x,c,"z","y",r,i),d[y+1]=1-Bi(x,c,"y","z",r,e);break;case 2:x.set(0,1,0),d[y+0]=1-Bi(x,c,"x","z",r,t),d[y+1]=Bi(x,c,"z","x",r,i);break;case 3:x.set(0,-1,0),d[y+0]=1-Bi(x,c,"x","z",r,t),d[y+1]=1-Bi(x,c,"z","x",r,i);break;case 4:x.set(0,0,1),d[y+0]=1-Bi(x,c,"x","y",r,t),d[y+1]=1-Bi(x,c,"y","x",r,e);break;case 5:x.set(0,0,-1),d[y+0]=Bi(x,c,"x","y",r,t),d[y+1]=1-Bi(x,c,"y","x",r,e);break}}static fromJSON(t){return new n(t.width,t.height,t.depth,t.segments,t.radius)}};function yf(n,t=!1){let e=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new Ee;l.morphTargetsRelative=o;let c=0;for(let u=0;u<n.length;++u){let f=n[u],h=0,d=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in f.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(f.attributes[p]),h++}if(h!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in f.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[p].length!==n[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(f.morphAttributes[p]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=f.index.count;else if(f.attributes.position!==void 0)p=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,u),c+=p}}if(e){let u=0,f=[];for(let h=0;h<n.length;++h){let d=n[h].index;for(let p=0;p<d.count;++p)f.push(d.getX(p)+u);u+=n[h].attributes.position.count}l.setIndex(f)}for(let u in r){let f=vf(r[u]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,f)}for(let u in a){let f=a[u][0].length;if(f!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let h=0;h<f;++h){let d=[];for(let x=0;x<a[u].length;++x)d.push(a[u][x][h]);let p=vf(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(p)}}}return l}function vf(n){let t,e,i,s=-1,r=0;for(let c=0;c<n.length;++c){let u=n[c];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=u.normalized),i!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let f=u.isInterleavedBufferAttribute?Re:u.gpuType;if(s===-1&&(s=f),s!==f)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*e}let a=new t(r),o=new Ei(a,e,i),l=0;for(let c=0;c<n.length;++c){let u=n[c];if(u.isInterleavedBufferAttribute){let f=l/e;for(let h=0,d=u.count;h<d;h++)for(let p=0;p<e;p++){let x=u.getComponent(h,p);o.setComponent(h+f,p,x)}}else a.set(u.array,l);l+=u.count*e}return s!==void 0&&(o.gpuType=s),o}var wv=new Float64Array(1),BM=new Int32Array(wv.buffer);var Mh=`precision highp float;
in vec3 position,normal;
in float alloy;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
out vec3 worldP,obj,objN;
flat out int id;
void main(){
id=int(alloy+.5);
obj=position;
objN=normal;
worldP=(modelMatrix*vec4(position,1.)).xyz;
gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
`;var bh=`in vec3 worldP,obj,objN;
flat in int id;
uniform sampler2D uEnv,uOpaque;
uniform mat4 modelMatrix,viewMatrix;
uniform vec2 uScreen;
uniform float uFocal,uFlicker;
uniform bool uPlain;
layout(location=0) out vec4 color;
vec3 env(vec3 d,float lod){
vec2 st=vec2(atan(d.x,-d.z)/TAU,asin(clamp(d.y,-1.,1.))/PI)+.5;
return textureLod(uEnv,st,lod).rgb;
}
float ellipse(vec2 p,vec2 size){
return (length(p/size)-1.)*min(size.x,size.y);
}
float glyph(vec2 p){
float top=abs(ellipse(p-vec2(0.,.033),vec2(.035,.032)))-.0084;
float bottom=abs(ellipse(p+vec2(0.,.031),vec2(.040,.037)))-.0099;
return min(top,bottom);
}
float fingerprint(vec2 p) {
p=rot(-.53)*p;
p.x+=.02*sin(24.*p.y+sin(38.*p.y));
float r=length(p*vec2(1.24,.79));
float ridge=.5+.5*cos(750.*r+2.4*noise3(vec3(p*39.,2.3)));
return (1.-smoothstep(.067,.104,r))*smoothstep(.12,.71,ridge)*smoothstep(.08,.8,noise3(vec3(p*97.,.2)));
}
void main(){
mat3 M=mat3(modelMatrix);
vec3 V=normalize(-worldP), N=normalize(objN);
if(!gl_FrontFacing)N=-N;
vec3 p=obj;
float theta=atan(p.x,p.z);
float grime=fBm(p*7.4);
float worn=noise3(85.*p);
float pits=noise3(340.*p);
float lathe=noise3(vec3(p.y*990.,p.xz*6.));
vec3 toLamp=vec3(0.,-.044,.0)-p;
float dist=length(toLamp);
vec3 L=normalize(M*toLamp);
vec3 lit=vec3(1.,.384,.094)*uFlicker;
if(id==4) {
color=vec4(vec3(106.,32.,3.4)*uFlicker,0.);
return;
}
if(id==7){
// Hand-blown ripples on the two interfaces. Thin hollow glass shifts
// the transmitted background much less than a solid glass sphere.
vec3 bubbles=rnd(p*85.).xyz-.5;
vec3 ripple=rnd(p*vec3(8.,18.,8.)+rnd(8.*p).xyz).xyz-.5;
float soot=smoothstep(.15,.742,p.y)*(.22+grime*grime);
float thumb=fingerprint((p.xy-vec2(.136,.471))*.89)*smoothstep(.36,.5,p.z);
N=normalize(M*(N+.008*ripple+.0016*bubbles+.004*thumb*bubbles));
float nv=clamp(dot(N,V),.0001,1.);
float F=.042+.958*pow(1.-nv,5.);
vec3 R=reflect(-V,N);
vec3 reflected=env(R,.35+thumb*2.6+soot*1.7);
vec3 outer=refract(-V,N,1./1.51);
vec3 n2=normalize(N+.034*(outer+N*dot(-outer,N)));
vec3 ghost=reflect(outer,n2);
vec3 out2=refract(ghost,-N,1.51);
if(dot(out2,out2)>.1)reflected+=env(out2,1.42)*.55;
float thickness=.027+.006*grime+.012*smoothstep(.47,.82,abs(p.y));
vec3 t=mat3(viewMatrix)*(outer+V);
vec2 offset=t.xy*thickness*(1.16+2.1*pow(1.-nv,2.))*uFocal/length(worldP);
vec3 through=texture(uOpaque,clamp((gl_FragCoord.xy+offset)/uScreen,.001,.999)).rgb;
float smudge=soot+thumb*.39;
through*=exp(-vec3(.2,.183,.15)*(1.05+smudge*4.)/max(.14,nv));
float d=length(cross(normalize(worldP),M*toLamp));
vec3 inner=lit*(.074*fall(7.8*d)+.0026*fall(d*1.2))*(.45+worn);
vec3 lamp=lit*(.32*pow(max(0.,dot(R,L)),42.)+.18*exp2(-sq((p.y+.16)*28.))*sq(1.-nv));
vec3 c=through*(1.-F)+reflected*F*(uPlain?1.:2.65-.58*smudge)+inner+lamp;
c+=smudge*(.016*lit+.018*env(N,6.1));
c+=smoothstep(.922,.972,pits)*.082*(reflected+lit);
color=vec4(c,0.);
return;
}
// Hammered, oxidised and turned material with polished edges.
float rubbed=smoothstep(.23,.68,grime*.79+worn*.21);
float tarnish=(1.-rubbed)*smoothstep(.18,.46,grime+(.5-worn)*.34);
float rough=.14+.25*(1.-rubbed)+.079*worn+.048*lathe;
float milling=.012*(lathe-.5);
float cut=0.;
float stamp=0.;
vec3 alloy=mix(vec3(.37,.217,.072),vec3(.94,.646,.269),rubbed);
alloy=mix(alloy,vec3(.108,.136,.118),tarnish*.62);
if(id==1){alloy=mix(alloy,vec3(.98,.69,.31),.76);rough*=.74;}
if(id==2 || id==8){
alloy=vec3(.133,.108,.087)*(.55+.84*worn);
rough+=.13;
if(id==8){
float printMark=fingerprint((p.xy-vec2(.071,.947))*.93);
alloy*=.45+.55*printMark;
rough+=.10-.32*printMark;
}
}
if(id==3 || id==9){alloy=vec3(.56,.55,.52)*(.57+.4*worn);rough+=id==9?.14:.02;}
if(id==5){
vec2 q=p.xy-vec2(0.,-1.286);
float dist=glyph(q);
float aa=max(fwidth(dist),.00083);
stamp=1.-smoothstep(-aa,aa,dist);
float edge=1.-smoothstep(aa,.003+aa,abs(dist));
alloy=mix(vec3(.11,.066,.026),vec3(.95,.56,.166),stamp);
alloy+=vec3(.42,.29,.155)*edge;
rough=.265;
}
if(id==6){
cut=pow(.5+.5*cos(53.*atan(p.y+1.022,p.z-.219)),3.);
alloy*=.44+.56*cut;
milling+=.08*cut;
}
if(abs(p.x)>.729 && abs(p.y)>.672 && abs(p.y)<.98) {
float striae=sin(716.*p.y+249.*p.x+4.*grime);
cut=smoothstep(.73,.97,striae)*smoothstep(.3,.65,worn);
alloy*=1.-.59*cut;
milling+=.057*cut;
}
float grooves=(1.-smoothstep(.0,.042,abs(noise3(vec3(p.xz*17.,p.y*765.))-.44)))*worn;
alloy*=.903+.092*lathe+.053*pits-.18*grooves;
N=normalize(M*(N+vec3(milling*.6,milling,milling*.7)+(.015+.024*tarnish)*(rnd(p*107.).xyz-.5)));
vec3 R=reflect(-V,N),H=normalize(L+V);
float nv=clamp(dot(N,V),0.,1.),nl=max(.0,dot(N,L));
vec3 F=mix(alloy,vec3(.98),pow(1.-nv,5.));
vec3 spec=env(R,rough*7.4);
vec3 ambient=env(N,6.3);
vec3 broad=env(R,5.1);
float bounce=1./(.27+dist*dist);
float exponent=2./max(.005,sq(rough*rough));
float highlight=pow(max(0.,dot(N,H)),exponent)*(.018*exponent+1.);
float occlusion=.61+.29*smoothstep(.18,.95,abs(p.x))+.1*worn;
vec3 c=F*(spec*(.56-rough*.43)+broad*.19)+alloy*ambient*.32;
c+=lit*(alloy*(nl*.38+.019)+F*highlight*.37)*bounce;
c+=vec3(.022,.018,.017)*alloy;
if(id==5)c+=vec3(.29,.18,.061)*stamp*(.7+.3*worn);
color=vec4(c*occlusion,0.);
}
`;var ea={yaw:-86*Ct,pitch:5*Ct,fov:40,roll:0},wh=Math.PI,sr=2*wh,rr=(n,t,e)=>new D(n,t,e),Sh=([n,t,e])=>rr(n,t,-e),Ue=0,Ve=1,Oe=2,_f=3,Mf=4,Ev=5,Rv=6,bf=7,Cv=8,Pv=9;function Iv(){let n=[],t=[];function e(h,d=Ue,p=0,x=0,g=0,m=0,y=0,T=0){h.rotateX(m),h.rotateY(y),h.rotateZ(T),h.translate(p,x,g);let _=h.index?h.toNonIndexed():h;return _.deleteAttribute("uv"),_.setAttribute("alloy",new Jt(new Float32Array(_.attributes.position.count).fill(d),1)),(d===bf?t:n).push(_),h}function i(h,d=Ue,p=!1,x=144){let g=h.map(([y,T])=>new _t(y,T)),m=p?new Xs(g).getPoints(92):g;e(new Cr(m,x),d)}function s(h,d,p,x=Ve){e(new Ys(d,p,10,136),x,0,h,0,wh/2)}function r(h,d,p,x=.012,g=0,m=0,y=0){e(new _l(...p,2,x),h,...d,g,m,y)}function a(h,d,p,x,g=12){let m=rr(...d),y=rr(...p),T=m.clone().lerp(y,.5),_=new Ar(x,x,m.distanceTo(y),g);_.applyQuaternion(new Ri().setFromUnitVectors(rr(0,1,0),y.sub(m).normalize())),e(_,h,T.x,T.y,T.z)}function o(h,d,p,x=36,g=9){let m=new qs(d.map(y=>rr(...y)));e(new Lr(m,x,p,g,!1),h)}function l(h,d,p,x,g=.03,m=.82){let y=new Ir(g,22,14);y.scale(1,1,m),e(y,h,d,p,x)}i([[0,-1.61],[.63,-1.61],[.686,-1.603],[.697,-1.576],[.698,-1.54],[.676,-1.51],[.69,-1.48],[.69,-1.44],[.665,-1.425],[.666,-1.397],[.684,-1.384],[.69,-1.34],[.693,-1.203],[.69,-1.187],[.667,-1.179],[.673,-1.155],[.72,-1.137],[.738,-1.104],[.736,-1.072],[.69,-1.04],[.646,-1.03],[.569,-.985],[.532,-.94],[.42,-.913],[0,-.913]]);for(let[h,d,p,x]of[[-1.58,.689,.022,Ue],[-1.49,.694,.015,Ve],[-1.423,.672,.016,Oe],[-1.395,.671,.012,Ve],[-1.184,.685,.011,Oe],[-1.114,.73,.014,Ve],[-1.057,.7,.014,Ve],[-.978,.561,.015,Oe],[-.943,.535,.014,Ve]])s(h,d,p,x);for(let h=0;h<84;h++){let d=sr*h/84;r(Oe,[.696*Math.sin(d),-1.524,.696*Math.cos(d)],[.012,.037,.009],.003,0,d)}r(Oe,[0,-1.286,.698],[.49,.245,.056],.045),r(Ve,[0,-1.286,.719],[.46,.222,.042],.035),r(Ev,[0,-1.286,.735],[.427,.196,.026],.025);for(let h of[-1,1])l(Ve,h*.163,-1.285,.753,.023,.49),r(Oe,[h*.163,-1.285,.763],[.033,.005,.003],.001,0,0,h*.67);i([[.05,-.93],[.483,-.931],[.494,-.89],[.474,-.864],[.443,-.83],[.416,-.822],[.404,-.796],[.41,-.768],[.323,-.73],[.301,-.713],[.298,-.684],[.263,-.673],[.22,-.66],[.176,-.613],[.159,-.575],[.16,-.54],[.12,-.523],[0,-.52]],Oe);for(let h of[-.8,-.771,-.733])s(h,h===-.733?.325:.411,.013,Ue);for(let h=0;h<38;h++){let d=sr*h/38;r(Ue,[.274*Math.sin(d),-.684,.274*Math.cos(d)],[.015,.104,.03],.006,0,d)}s(-.638,.254,.016,Ve),s(-.575,.175,.016,Ue),i([[0,.815],[.435,.815],[.473,.843],[.524,.851],[.535,.871],[.54,.904],[.52,.928],[.566,.946],[.567,.977],[.542,.99],[.466,1.017],[.433,1.059],[.4,1.08],[0,1.08]],Cv);for(let[h,d,p,x]of[[.839,.495,.016,Oe],[.88,.534,.018,Ve],[.923,.535,.017,Oe],[.976,.56,.013,Ue],[1.055,.427,.015,Ve],[1.095,.417,.018,Ue],[1.29,.418,.016,Ve]])s(h,d,p,x);i([[.27,1.05],[.345,1.058],[.35,1.118],[.349,1.31],[.3,1.327]],Oe);for(let h=0;h<32;h++){let d=sr*h/32;r(Ue,[.41*Math.sin(d),1.193,.41*Math.cos(d)],[.043,.203,.039],.012,0,d)}i([[0,1.268],[.407,1.27],[.437,1.302],[.455,1.328],[.562,1.366],[.608,1.381],[.614,1.393],[.613,1.417],[.55,1.455],[.408,1.522],[.33,1.549],[.258,1.566],[.217,1.586],[.215,1.605],[.16,1.62],[.102,1.625],[.08,1.65],[0,1.65]],Ue),s(1.406,.608,.015,Ve),s(1.542,.34,.012,Oe),s(1.614,.177,.015,Ve),e(new Ys(.117,.025,14,50),Ue,0,1.735,0),i([[.345,-.825],[.468,-.8],[.568,-.711],[.675,-.552],[.746,-.382],[.766,-.169],[.747,-.019],[.688,.143],[.586,.308],[.485,.448],[.446,.571],[.454,.68],[.488,.819],[.488,.9]],bf,!0,160);for(let h of[-1,1]){let d=h*.816;o(Ue,[[.56*h,-1.12,0],[.733*h,-.962,0],[.813*h,-.735,0],[d,-.03,0],[.775*h,.715,0],[.659*h,.932,0],[.508*h,1.017,0]],.052,62,15),o(Oe,[[.595*h,-1.12,-.02],[.797*h,-.97,-.02],[.867*h,-.73,-.02],[.87*h,.135,-.02],[.812*h,.736,-.02],[.566*h,1.026,-.02]],.019),r(Ue,[h*.785,.777,0],[.146,.27,.159],.03,0,0,h*.086),a(Oe,[h*.788,.839,-.115],[h*.788,.839,.107],.079,24),l(Ve,.788*h,.839,.102,.057,.52),r(Oe,[h*.788,.839,.132],[.084,.012,.005],.002,0,0,-.33*h);for(let p=0;p<3;p++){let x=-.94+p*.097;a(p===1?Oe:Ue,[h*.775,x,.074],[h*.775,x+.082,.074],.064,22)}a(_f,[h*.775,-.979,.074],[h*.775,-.651,.074],.022),l(Ve,h*.775,-.96,.074,.037)}let c=[];for(let h=0;h<=48;h++){let d=wh*h/48;c.push([.8*Math.cos(d),.84+1.45*Math.pow(Math.sin(d),.75),-.05-.236*Math.sin(d)])}o(Oe,c,.023,112,12);for(let h of[-1,1])o(Ue,[[h*.787,.834,.051],[h*.803,1.16,.013],[h*.72,1.731,-.083],[h*.44,2.086,-.141]],.012);for(let h=0;h<6;h++){let d=sr*(h+.5)/6,p=(x,g)=>[Math.sin(d)*g,x,Math.cos(d)*g];o(h%2?Ue:Oe,[p(-1.055,.65),p(-.78,.772),p(-.329,.806),p(.2,.731),p(.67,.598),p(.969,.553)],.017,36,9),l(Ve,...p(-1.08,.73),.034),l(Ue,...p(.967,.562),.028)}s(-.74,.781,.014,Oe),s(.61,.637,.013,Ue),a(Ue,[.42,-1.006,.11],[.881,-1.022,.219],.03),a(Rv,[.859,-1.022,.219],[.958,-1.022,.219],.127,48),l(Ve,.956,-1.022,.219,.059);for(let h=0;h<17;h++){let d=h*2.4;l(Pv,-.804+.017*Math.cos(d),-.574+h*.011,.037+.009*Math.sin(d),.028+.006*Math.sin(d))}for(let h of[-1,1])o(Oe,[[h*.079,-.58,0],[h*.094,-.358,0],[h*.081,-.2,0],[h*.041,-.164,0]],.009),a(_f,[h*.078,-.516,0],[h*.086,-.35,0],.016),o(Mf,[[h*.041,-.164,0],[h*.049,-.069,0],[h*.034,.043,0],[h*.003,.129,0]],.0067);let u=[];for(let h=0;h<=126;h++){let d=h/126,p=.049*Math.pow(1-d,.64)+.003;u.push([Math.sin(d*sr*9)*p,-.155+d*.288,Math.cos(d*sr*9)*p])}o(Mf,u,.0043,186,6);function f(h){let d=yf(h);for(let p of h)p.dispose();return d}return[f(n),f(t)]}var Sf=`precision highp float;
precision highp int;
precision highp sampler2D;
const float PI=3.14159265359, TAU=6.28318530718;
float sq(float x){return x*x;}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
`,Ml=class{constructor(t,e){this.engine=t;let i=e?512:1024;this.env=ve(i,i/2,{type:ze,filter:Se,wrapS:Yi,generateMipmaps:!0,minFilter:Di}),this.env.texture.generateMipmaps=!0,this.traceMap=ve(i,i/2,{count:4}),this.copy=ve(1,1,{type:ze,filter:Se}),this.u=Fi({uEnv:this.env.texture,uNoise:t.u.uNoise.value,uOpaque:this.copy.texture,uScreen:new _t,uFocal:0,uFlicker:1,uPlain:!1});let[s,r]=Iv(),a=new ji({glslVersion:mn,uniforms:this.u,vertexShader:Mh,fragmentShader:Sf+Nn+bh,side:Ii,blending:Li});this.metal=new Ye(s,a);let o=new ji({glslVersion:mn,uniforms:this.u,vertexShader:Mh,fragmentShader:Sf+Nn+bh,side:dn,depthWrite:!1,blending:Li});this.glass=new Ye(r,o),this.eye=new ri(40,1,.05,20),this.eye.matrixAutoUpdate=!1,this.lastCapture=""}visible(t,e,i=0){let[s,r,a]=er(t),o=je(ea.yaw+i,ea.pitch),l=Gt(a,o),c=Math.tan(t.fov*Ct/2);return l>-.28&&Math.abs(Gt(s,o))<l*c*e+.48*Math.hypot(c*e,1)&&Math.abs(Gt(r,o))<l*c+.48*Math.hypot(c,1)}covers(t){let e=this.ray??=new Nr;return e.set(rr(0,0,0),Sh(t)),e.intersectObject(this.glass,!1).length>0||e.intersectObject(this.metal,!1).length>0}capture(t){let{F:e,trueLight:i,grid:s,disk:r,lamps:a=[],pulse:o}=t,l=[e.r,e.theta,e.psi,...e.u,Math.round(e.t*33),i,s,r,Math.round((o||0)*8),a.length].join(":");if(l===this.lastCapture)return;let c=this.engine,u=this.env;c.bind(e,ea,u.width,u.height,{mode:2,step:.215,limit:103,disk:r,timed:!0}),c.u.uTraceSize.value.set(u.width,u.height),c.trace(u.width,u.height,this.traceMap),c.useMap(this.traceMap),c.illuminate(c.light,u),c.useMap(c.map),c.renderer.setRenderTarget(null),this.lastCapture=l}draw({camera:t,w:e,h:i,F:s,trueLight:r,time:a=0,companionYaw:o=0}){let{renderer:l,sceneColor:c}=this.engine,[u,f,h]=er(t).map(Sh),d=this.eye;d.fov=t.fov,d.aspect=e/i,d.updateProjectionMatrix(),d.matrix.makeBasis(u,f,h.negate()),d.matrixWorldNeedsUpdate=!0;let p=Sh(je(ea.yaw+o,ea.pitch)),x=this.metal;x.position.copy(p).multiplyScalar(6.7),x.lookAt(0,0,0),x.rotateY(.208+.112*Math.sin(.059*a)),x.rotateX(-.104+.065*Math.sin(.081*a)),x.rotateZ(-.048+.013*Math.cos(.076*a)),this.glass.position.copy(x.position),this.glass.quaternion.copy(x.quaternion),this.u.uScreen.value.set(e,i),this.u.uFocal.value=i/(2*Math.tan(t.fov*Ct/2)),this.u.uPlain.value=!!r,this.u.uFlicker.value=1+.033*Math.sin(13.17*a)*Math.cos(9.7*a)+.016*Math.cos(21.41*a),l.autoClear=!1,l.setRenderTarget(c),l.clearDepth(),l.render(x,d),this.copy.setSize(e,i),l.initRenderTarget(this.copy),l.copyTextureToTexture(c.texture,this.copy.texture),l.setRenderTarget(c),l.render(this.glass,d),l.autoClear=!0}};var Th=[[1,0,.35],[1.7,.3,.15],[2.4,.3,-.2],[3.1,0,-.4],[3.8,-.3,-.25],[4.5,-.33,.1],[5.2,.12,-.05]];function ar(n,t,e=0){let{omega:i,outer:s}=He(n),[r,a,o]=Th[t],l=_i(_n(s,Kr,-i*r+e,n),[o,a,0]),c=Dn(l.x,l.m.lower(l.u)),u={X:c,t:-r,a:n};if(-c[6]<.97){let f=Ji(n),h=c,d=s;for(let p=0;p<365;p++){let x=f(h,-1,.019,!0).Y,g=Ze(x,n);if(g<=d){let m=-p-1,y=-p+1;for(let T=0;T<25;T++){let _=(m+y)*.5,A=f(c,_,.012,!0).Y;Gt(yn(A,n).grad,Ui(A,n))>0?m=_:y=_}u.launch=u.t+(m+y)*.5;break}d=g,h=x}}return u}function Lv(n,t,e,i){let s=Gt(n,ni(t,e));return[Gt(i,ni(t,e))/s,Gt(n,ni(i,e))/s,Gt(n,ni(t,i))/s]}function $i(n,t,e,i={}){let{h:s=.024,tol:r=1e-8,limit:a=12,adaptive:o=!0}=i,{a:l,t:c}=n,u=Ji(l),[f,h,d]=e,p=0,x=y=>u(t.X,y-t.t,s,o),g=(y,T,_)=>u(Dn(n.x,Mn(n,je(y,T)).p),_-c,s,o).Y,m=1/0;for(let y=0;y<=a;y++){let{Y:T,proper:_}=x(d),A=g(f,h,d),b=qt(T.slice(0,3),A,-1),v=Math.hypot(...b);if(v<r&&d<c){let j=Ui(T,l),W=-1/vn(A.slice(3),j);if(!(W>0))return null;let X=yn(T,l),Q=i.beamStep||1e-6,ct=(bt,rt)=>[...de(qt(g(f+bt,h+rt,d).slice(0,3),g(f-bt,h-rt,d),-1),.5/Q),0],Et=ct(Q,0),Y=ct(0,Q),st=Math.sqrt(Math.max(0,X.inner(Et,Et)*X.inner(Y,Y)-X.inner(Et,Y)**2)),vt=Math.max(1e-12,st/Math.max(1e-8,Math.abs(Math.cos(h))));return{d:je(f,h),g:W,beam:vt,seed:[f,h,d],em:d,proper:_,r:Ze(T,l),error:v,nullError:Math.abs(yh(A,l)),massError:Math.abs(1+yh(T,l)),iterations:y}}if(!isFinite(v)||v>m*20||d>=c||v>m*1.02&&++p>2)return null;m=Math.min(m,v);let w=2e-6,P=de(qt(g(f+w,h,d),A,-1),1/w),R=de(qt(g(f,h+w,d),A,-1),1/w),N=Ui(A,l),U=Ui(T,l),I=qt(de(N,1/N[3]),U,-1/U[3]),[O,z,k]=Lv(P,R,I,b),B=1/Math.max(1,Math.abs(O)/.28,Math.abs(z)/.28,Math.abs(k)/Math.max(.15,(c-d)*.55));f+=O*B,h+=z*B,d+=k*B}return null}var wf=n=>Math.max(...n.flatMap(t=>n.map(e=>In(t.d,e.d))))/Ct;function Dv(n=pe){let t=ui(lf(n));return Th.map(([e])=>[...t,-e])}function Ah(n,t={}){let{a:e=pe,offset:i=0,index:s=0}=t,r=ci(e),a=Th.map((u,f)=>ar(e,f,f===s?i:0)),o=Dv(e),l=[],c=null;for(let u of n){let f=oe(r.atTime(u)),h=[],d=f.r<.38?{...t,h:Math.min(t.h??.024,.1*f.r+.009),limit:20}:t;for(let p=0;p<7;p++){let x=o[p];if(c&&l.length>=2){let y=l.at(-2),T=(u-c.tau)/(c.tau-y.tau);x=qt(x,qt(x,y.pt[p].seed,-1),T)}let g=a[p];if(c&&c.pt[p].g===0&&u<c.tau){h.push(c.pt[p]);continue}let m=$i(f,g,x,d)||$i(f,g,o[p],d);if(!m)throw new Error("No retarded root for lantern "+(p+1)+" at tau = "+u*kt+" s, r = "+f.r+" from "+x);m.em<g.launch&&(m.g=0),o[p]=m.seed,h.push(m)}l.push(c={tau:u,pt:h,r:f.r})}return l}function or(n,t="hover"){let{r:e,m:i,a:s,x:r}=n;if(t==="fall")return n;if(e<=He(s).outer+1e-5)throw Error("Hovering is impossible at or below the horizon.");let a=[-r[1],r[0],0,0],o=[0,0,0,1],l=-i.inner(a,o)/i.inner(a,a),c=t==="orbit"?1/(e**1.5+s):l,u=qt(o,a,c);i.inner(u,u)>-1e-9&&(c=l,u=qt(o,a,c));let f=de(u,1/Math.sqrt(-i.inner(u,u)));return{..._i(n,Ln(n,f)),omega:c}}function Nv(n,t,e){let i=Ze(n,e),s=Math.acos(zt(n[2]/i,-.999999999,.999999999)),r={r:i,theta:s,psi:Math.atan2(n[1],n[0]),t,a:e},a=oe(r),o=Ln(a,Ui(n,e));return{..._i(a,o),speed:Math.sqrt(Gt(o,o))}}var ia=n=>Dn(n.x,n.m.lower(n.u));function Eh(n,t,e){let i=de(Ge(t),Math.tanh(e)),s=_i(n,i),r=oe(n),a=Ln(r,s.u),o=Math.sqrt(Gt(a,a)),l=o>.9995?de(a,.9995/o):a;return{..._i(r,l),speed:Math.min(o,.9995)}}function Fv(n,t,e=!1){let i=Ji(n.a),s=ia(n),r=t*n.u[3],a=e?.027:.012,o=i(s,r,a,!0);for(let l=0;l<(e?1:3)&&Math.abs(o.proper-t)>1e-11;l++)r+=(t-o.proper)*Ui(o.Y,n.a)[3],o=i(s,r,a,!0);return Nv(o.Y,n.t+r,n.a)}function Af(n,t,e=null){let i=Math.max(.05,He(n.a).inner),s=t,r=e?.rate>0?.006/e.rate:.0045;for(let a=0;a<4096&&s>1e-12&&n.r>i;a++){let o=Math.min(s,.0045,r,n.r*.04/(Math.abs(Gt(n.u,n.m.grad))+.1)),l=u=>Fv(e?Eh(n,e.dir,u*e.rate*.5):n,u),c=l(o);if(c.r<=i){let u=0,f=o;for(let d=0;d<34;d++){let p=.5*(f+u);l(p).r>i?u=p:f=p}let h=l(u);return{F:e?Eh(h,e.dir,u*e.rate*.5):h,elapsed:t-s+u,ended:!0}}n=e?Eh(c,e.dir,o*e.rate*.5):c,s-=o}return{F:n,elapsed:t-s,ended:n.r<=i}}function Ch(n){let{inner:t,outer:e}=He(n.a);if(n.r>e+1e-9)return 1/0;let i=Math.max(.05,t),s=0,r=Ji(n.a),a=ia(n);for(let o=0;o<6e3;o++){let l=Ze(a,n.a);if(l<=i+1e-6)break;let c=Math.min(.045,.032*l),{Y:u,proper:f}=r(a,c,.025,!0),h=l-Ze(u,n.a);if(!isFinite(h)||h<=1e-10)break;if(Ze(u,n.a)<=i){let d=0,p=c;for(let x=0;x<18;x++){let g=(d+p)/2;Ze(r(a,g,.016,!0).Y,n.a)>i?d=g:p=g}return s+r(a,d,.016,!0).proper}s+=f,a=u}return s}function Kn(n,t,e){let i=Mn(n,e.d).k,s=-t.m.inner(t.u,i);return{...e,d:ml(t,i),g:e.g*s,beam:e.beam*s*s}}function Ef(n,t){let e=_i(n,[.035*Math.cos(t*2.4),.02*Math.sin(t*2.4),.2]);return{a:n.a,t:n.t,X:ia(e),n:t,seed:[0,0,n.t]}}function Uv(n,t){let e=t.psi-n.psi,i=n.psi+.5*Math.atan2(Math.sin(e),Math.cos(e)),s=.5*(n.t+t.t);if(t.omega==null&&n.omega==null){let a=de(qt(n.x,t.x),.5),o=Ze(a,t.a);if(o>Math.max(.05,He(t.a).inner))return oe({r:o,theta:Math.acos(zt(a[2]/o,-.999999999,.999999999)),psi:Math.atan2(a[1],a[0]),a:t.a,t:s})}let r=oe({r:.5*(n.r+t.r),theta:.5*(n.theta+t.theta),psi:i,a:t.a,t:s});if(t.omega!=null&&n.omega!=null){let a=t.omega,o=Math.abs(1/(t.r**1.5+t.a)-a)<1e-9;return or(r,o?"orbit":"hover")}return r}function Ov(n,t,e){let i=zt(e/(t.t-n.t),0,1.14);return t.seed.map((s,r)=>s+i*(s-n.seed[r]))}function Rh(n,t,e,i,s){let r=t.lastRoot,a=t.prevRoot;if(r?.t===n.t)return r.image;let o=r?n.t-r.t:0,l=a&&o>0&&r.t>a.t&&o<4?Ov(a,r,o):e,c=$i(n,t,l,i);if(!c&&l!==e&&(c=$i(n,t,e,i)),!c&&r&&o>0){let[u,f,h]=r.seed,d=Mn(r.F,je(u,f)).k,p=n.basis.map(x=>-n.m.inner(d,x));c=$i(n,t,[...ui(p),h],i)}if(!c&&s&&o>1e-4&&o<=4&&r){let u=Rh(Uv(r.F,n),t,r.seed,i,s-1);return u&&(c=Rh(n,t,u.seed,i,s-1)),c}return c&&(t.prevRoot=r,t.lastRoot={F:n,t:n.t,seed:c.seed,image:c}),c}function bl(n,t,e,i,s=n){if(t.exhausted)return null;try{let r=t.lastRoot?.image,a=r&&r.g<.001&&n.r>He(n.a).outer?0:3,o=Rh(n,t,e,i,a),l=He(n.a).outer;return o&&n.r>l&&o.g<15e-5&&Math.abs(o.r-l)<.0018&&Kn(n,s,o).g*33900<400?(t.exhausted=!0,null):o}catch(r){if(r instanceof Qr)return null;throw r}}function Tf(n,t){let i=Ji(n.a)(t.X,n.t-t.t,.016,!0).Y,s=[...qt(i.slice(0,3),n.x,-1),0],r=Ui(i,n.a),a=n.m.inner(r,s),o=a-Math.sqrt(Math.max(0,a*a+n.m.inner(s,s))),l=ml(n,de(qt(s,r,o),-1));return[...ui(l),n.t+o*r[3]]}function Rf(n,t){if(n.t<=t.t||t.exhausted)return null;let e=oe(n),i=t.seed,s=n.t-t.t,r={h:.026,limit:10,tol:2e-8};if((i[2]<=t.t+1e-9||i[2]>=n.t)&&(i=s<.22?Tf(e,t):[0,0,t.t+s*.7]),!t.lastRoot&&s>=.22&&n.omega!=null){let o=$i(n,t,[0,0,t.t+s*.7],r);if(o&&o.em>t.t){let l=Kn(n,e,o);i=[...ui(l.d),l.em]}}let a=bl(e,t,i,r,n);return!a&&s<.22&&(a=bl(e,t,Tf(e,t),r,n)),a&&a.em>t.t?(t.seed=a.seed,{...Kn(e,n,a),n:t.n}):null}function Jn(n,t){let{p:e,k:i,g:s}=Mn(n,t);if(s<=0)return 0;let{r,a,x:o,theta:l,psi:c,m:u}=n,f=Math.sin(l),h=Math.cos(l),d=Math.hypot(r,a),p=-e[3],x=o[0]*e[1]-o[1]*e[0],g=d*h*(e[0]*Math.cos(c)+e[1]*Math.sin(c))-r*f*e[2],m=g*g+(x/f-a*p*f)**2,y=a*(a*p-x),T=m-2*y*p,_=y*y-a*a*m,A=9*m*m+8*_*T,b=He(a).outer;if(A>0&&T>0){let v=2*T/(3*m+Math.sqrt(A));if(v*b<1&&p*p+v*v*(-T+v*(2*m+_*v))<0)return r*v>1?s:0}return Gt(u.grad,i)<0&&(r>b||2*b*p>a*x)?s:0}function Cf(n=pe,t=!1){let e=ci(n),i=e.atRadius(54).tau,s=[0],r=[0],a=Math.min(e.duration,e.atRadius(Math.max(.05,e.marks.inner)).tau),o=t?6:1.5;for(let x=o;x<a*kt;){s.push(x/kt);let g=e.atTime(x/kt).r;x+=Math.min(o,.6+.034*(a*kt-x),g<.38?Math.max(.011,34*g**2.25):o)}s.push(a);for(let x=-o;x>i*kt;x-=Math.max(o,-x*.028))r.push(x/kt);r.push(i);let l={a:n,h:t?.046:.014,tol:t?2e-7:1e-9},c=Ah(r,l).reverse().slice(0,-1).concat(Ah(s,l)),u=0,f,h=[Math.PI,0],d=[];for(let x of c){let g=oe(e.atTime(x.tau)),m=fs(g,Oi,h,t?.052:.024);m&&(h=m.seed);let y=m?.g??f?.pg??.5;f&&(u+=.5*(y+f.pg)*(x.tau-f.tau)),d.push([x.tau,y,u,...x.pt.flatMap(T=>[...T.d,T.g,T.em,T.beam,T.proper])]),f={tau:x.tau,pg:y}}let p=d.find(x=>x[0]===0)[2];for(let x of d)x[2]-=p;return d}function di(n,t){if(!n||t<n[0][0]-1e-5||t>n.at(-1)[0]+1e-5)return null;let e=0,i=n.length-1;for(;e<i-1;){let h=e+i>>1;n[h][0]>t?i=h:e=h}let s=n[e],r=n[i],a=n[Math.max(e-1,0)],o=n[Math.min(i+1,n.length-1)],l=r[0]-s[0],c=zt((t-s[0])/l,0,1);function u(h){let d=(r[h]-a[h])*l/(r[0]-a[0]),p=(o[h]-s[h])*l/(o[0]-s[0]);return s[h]+c*(d+c*(3*(r[h]-s[h])-2*d-p+c*(2*(s[h]-r[h])+d+p)))}let f=[];for(let h=3;h<s.length;h+=7){if(!s[h+3])continue;let d=a[h+3]?u(h+3):s[h+3]+c*(r[h+3]-s[h+3]);f.push({index:(h-3)/7,d:Ge([u(h),u(h+1),u(h+2)]),g:d,em:u(h+4),beam:Math.max(1e-12,u(h+5)),proper:u(h+6)})}return{pg:u(1),phase:u(2),lamps:f}}function Sl(n,t=52){let e=new Float64Array(n);if(e.length%t!==0)throw new Error("Invalid photon table");return Array.from({length:e.length/t},(i,s)=>e.subarray(s*t,(s+1)*t))}var Ph=ci().atRadius(8.23),We=ci().atRadius(8.65);function na(n){let t=[0,0,0,1/Math.sqrt(1-n.m.f)];return _i(n,Ln(n,t))}function ps(n=We.t){return na(oe({...We,t:n}))}function Pf(){return{X:ia(_n(1.6)),a:pe,t:0}}var we=n=>(n=zt(n,0,1),n*n*(3-2*n)),Fn=(n,t,e)=>n+(t-n)*e,Vt=(n,t,e,i=0)=>({yaw:n*Ct,pitch:t*Ct,fov:e,roll:i*Ct}),sa=n=>Math.atan2(Math.sin(n),Math.cos(n));function Ih(n,t,e){return{yaw:n.yaw+sa(t.yaw-n.yaw)*e,pitch:Fn(n.pitch,t.pitch,e),roll:Fn(n.roll,t.roll,e),fov:Fn(n.fov,t.fov,e)}}function If(n,t,e,i){let s=t>=660?11.8:12.5,r=n(t),a=0,o=0,l=0,c=0,u;for(let h=-16;h<=16;h++){let d=h/16,p=n(zt(t+s*d,e,i)),x=.09+.91*(1-d*d)**2,g=u==null?p.yaw:u+sa(p.yaw-u);o+=x*g,l+=x*p.pitch,c+=x*Math.log(p.fov),a+=x,u=g}let f=Math.max(we((4-Math.abs(t-28))/3),we((25-Math.abs(t-416))/11),we((t-707)/8));return{...Ih({yaw:o/a,pitch:l/a,fov:Math.exp(c/a),roll:0},r,f),roll:0}}function Je(n,t){let e=0;for(;e<n.length-2&&n[e+1][0]<t;)e++;let i=n[e],s=n[e+1],r=n[e-1],a=n[e+2],o=s[0]-i[0],l=zt((t-i[0])/o,0,1);return i.slice(1).map((c,u)=>{let f=u+1,h=(m,y)=>(y[f]-m[f])/(y[0]-m[0]),d=(m,y)=>m*y>0?2*m*y/(m+y):0,p=h(i,s),x=r?d(h(r,i),p):0,g=a?d(h(s,a),p):0;return c+we(l)*(s[f]-c)+o*l*(1-l)*((1-l)*x-l*g)})}var Tl={dual:"Two clocks",alignment:"Move the seven",escape:"Try to escape",tide:"Sacrifice a star"},fi=n=>["dual","alignment","escape"].includes(n),gs=40,ms=56,Al=90,Lh=30,Df=1.312,Nf=[0,0,-1],Qi=n=>n<1.16,Bv=n=>Qi(n)?n*2:n/2,zv=ps().u[3];function Dh(n,t,e){let i=n.atRadius(n.marks.inner),s=Je([[0,1.26],[6,2.44],[18,8.62],[30,12.43],[gs,-We.t],[ms,i.t-We.t],[60,15.9],[68,21.8],[78,30.2],[85,35.64],[90,38.75]],e)[0],r=We.t+s,a=i.r,o=We.r;for(let f=0;f<38;f++){let h=(a+o)/2;n.atRadius(h).t>r?a=h:o=h}let l=e>=ms?i:n.atRadius(e===gs?n.marks.outer:(a+o)/2),c=di(t,s).lamps[7],u=n.atTime(c.proper);return{event:l,t:r,lag:s,light:c,emitted:u,ended:e>=ms,crossing:(0-We.tau)*kt,station:s*kt/zv,falling:(l.tau-We.tau)*kt,received:(c.proper-We.tau)*kt}}var Lf=(n,t)=>Math.min(122,2*Math.atan(Math.tan(.5*n*Ct)/Math.min(1,t))/Ct);function Nh(n){let t=n.t,e=Bv(n.aspect),i=n.cutout?.signal??.5,s=[t,e,n.comfort,i].join(",");if(n.test.cache?.key===s)return n.test.cache;let r=Dh(n.fall,n.tables.station,t),{light:a,event:o}=r,[l,c]=ui(a.d),u=Je([[0,76],[17,67],[37,53],[56,40],[66,30],[76,17],[81,9.2],[83,9.2],[86,23],[90,68]],t)[0],f=we((t-82)/8),h=Lf(u,e),d=Math.atan((1-2*i)*Math.tan(.5*h*Ct)),p={yaw:l*(1-f),pitch:(c-d)*(1-f),fov:h,roll:0},x=Je([[0,-86.1,3.6,49],[8,-82,3.2,55],[23,-75,4.5,70],[39,-74,5.2,72],[45,-75,4.6,69],[54,-81.5,3.6,59],[56,-81.5,3.6,59]],t),g=Vt(x[0],x[1],Lf(x[2],e)),m=ps(r.t),y=oe(o);return n.test.cache={key:s,F:y,clock:r,camera:g,remote:p,station:m}}var wl=class{constructor(){this.delta=Array(7).fill(0),this.sources=Array(7).fill(null),this.selected=0}adjust(t,e){if(!Number.isInteger(t)||t<0||t>6||!Number.isFinite(e))return;let i=Math.round(zt(e,-5,5)*10)/10;this.delta[t]!==i&&(this.delta[t]=i,this.sources[t]=i?ar(pe,t,i*Ct):null,this.cache=this.meeting=this.envelope=null)}reset(){for(let t=0;t<7;t++)this.adjust(t,0)}solve(t,e){let i=(e-420)/kt,s=oe(t.fall.atTime(i)),r=di(t.defaultRows,i),a=r.lamps.map(c=>{let u=this.sources[c.index];if(!u)return c;let f=[...ui(c.d),c.em],h=$i(s,u,f,{h:.015,tol:1e-9})||$i(s,u,f,{h:.009,tol:1e-10,limit:22});if(!h)throw Error("No light path found for lantern "+(c.index+1));return{...h,index:c.index}}),o=a.map(c=>ui(c.d)),l=[0,1].map(c=>{let u=o.map(d=>d[c]),f=Math.min(...u),h=Math.max(...u);return[(f+h)*.5,(h-f)/Ct]});return{F:s,base:r,lamps:a,angle:wf(a),bounds:l}}view(t){let{t:e,aspect:i,cutout:s}=t;if(this.cache?.t===e&&this.cache.aspect===i&&this.cache.cutout===s)return this.cache;this.meeting??=this.solve(t,420);let r=e===420?this.meeting:this.solve(t,e);if(!this.envelope){let x=[this.meeting,...t.range.map(g=>this.solve(t,g))].map(g=>g.bounds);this.envelope=[0,1].map(g=>Math.max(...x.map(m=>m[g][1])))}let[a,o]=this.envelope,[l,c]=r.bounds,{center:u=.471,room:f=.51}=s??{},h=zt(Math.max((a+.2)*1.38/i,(o+.15)*1.37/f),2.99,122),d=Math.atan((1-2*u)*Math.tan(.5*h*Ct)),p={yaw:l[0],pitch:c[0]-d,fov:h,roll:0};return this.cache={...r,camera:p,t:e,aspect:i,cutout:s,meeting:this.meeting.angle}}};function Ff(n,t){let e=n.m.grad,i=Gt(n.u,e),s=i+Math.hypot(...n.basis.map(r=>Gt(r,e)));return{dr:i,cone:s,beta:n.speed??0,baseline:t}}var Uf=`uniform sampler2D uSpectra;
// D65 XYZ to linear display RGB. Signed values are kept until the spectra
// from all sources have been summed, then out-of-gamut values are mapped.
vec3 rgb(vec3 xyz){
return mat3(3.2404542,-.9692660,.0556434,-1.5371385,1.8760108,-.2040259,-.4985314,.0415560,1.0572252)*xyz;
}
// Manual linear interpolation also works on phones that lack
// OES_texture_float_linear. All rows store uncompressed XYZ.
vec3 cie(float x,int row){
#ifdef LINEAR_XYZ
return textureLod(uSpectra,(vec2(x,float(row))+.5)/vec2(2048.,3.),0.).rgb;
#else
int i=int(floor(x));
return mix(texelFetch(uSpectra,ivec2(i,row),0).rgb,
texelFetch(uSpectra,ivec2(min(2047,i+1),row),0).rgb,fract(x));
#endif
}
vec3 planck(float kelvin){
float s=log(clamp(kelvin/400.,1.,12500.))/log(12500.);
return cie(s*2047.,0);
}
vec3 balmer(float g){
if(g<.0005 || g>=1.024)return vec3(0.);
return cie(g*2000.-1.,2);
}
vec3 lineXYZ(float nm,float g){
float l=nm/g;
if(l<360. || l>830.)return vec3(0.);
return cie(l-360.,1);
}
vec3 displayGamut(vec3 xyz) {
vec3 c=rgb(xyz);
float m=min(c.r,min(c.g,c.b));
// Bring chromaticities outside the display triangle towards D65
// while preserving luminance.
if(m<0.)c=mix(vec3(xyz.y),c,.965*xyz.y/max(1.e-12,xyz.y-m));
return max(c,0.);
}
`;var El=`uniform sampler2D uField,uUV,uCatalog,uStars,uUnresolved;
uniform sampler2D uCaps,uPolar;
uniform int uCapWidth,uSlots;
uniform float uCapSpan;
uniform vec3 uCenters[4];
vec3 starDirection(vec2 q){
vec3 xyz=vec3(q.x,1.-abs(q.x)-abs(q.y),q.y);
xyz.xz+=(1.-2.*step(vec2(0.),xyz.xz))*max(0.,-xyz.y);
return normalize(xyz);
}
vec4 pointFlux(vec2 st,vec2 gx,vec2 gy,float c,vec3 n,vec3 nx,vec3 ny){
vec4 mean=vec4(0.);
vec2 cells=vec2(896.,448.);
bool polar=c<.385;
if(c>.385)mean=textureGrad(uCatalog,st,gx,gy);
if(c<.465){
// Stereographic projection is conformal. Divide the two projected
// pixel axes by the same local magnification when filtering stars.
float k=2./(1.+abs(n.y));
vec2 plane=n.xz*k;
vec2 cap=(plane/uCapSpan+.5)*vec2(.5,1.)+vec2(n.y>0.?.5:0.,0.);
vec2 span=vec2(2.,1.)*uCapSpan/k;
vec2 x=(nx.xz-.5*plane*sign(n.y)*nx.y)/span;
vec2 y=(ny.xz-.5*plane*sign(n.y)*ny.y)/span;
mean=mix(textureGrad(uCaps,cap,x,y),mean,smoothstep(.385,.465,c));
if(polar){
st=cap;
cells=vec2(2.,1.)*float(uCapWidth);
}
}
// The chart only locates the source. Evaluate the point spread
// function in one angular tangent plane on both sides of a seam.
vec3 right=normalize(cross(abs(n.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.),n));
vec3 up=cross(n,right);
vec2 dx=vec2(dot(nx,right),dot(nx,up)),dy=vec2(dot(ny,right),dot(ny,up));
float pixel=max(length(dx),length(dy));
float blend=smoothstep(.0012,.0025,pixel);
if(blend>.999)return mean;
vec4 sum=vec4(0.);
for(int k=0;k<min(4,uLimit);k++){
vec3 axis=uCenters[k];
if(dot(n,axis)<.96)continue;
vec3 r=normalize(cross(vec3(0.,1.,0.),axis)),u=cross(axis,r);
vec2 xy=vec2(dot(n,r),dot(n,u))/dot(n,axis);
float w=1.-smoothstep(.15,.177,max(abs(xy.x),abs(xy.y)));
vec2 tile=vec2(float(k%2),float(k/2));
vec2 p=.5*(tile+.5+xy/.36);
sum+=w*textureGrad(uUnresolved,p,vec2(dot(nx,r),dot(nx,u))/.72,vec2(dot(ny,r),dot(ny,u))/.72);
}
vec2 cell=floor(st*cells)+.5;
// Convolve an unresolved disk with the local, anisotropic footprint
// of one pixel. Flux follows the inverse determinant of the sky map.
float a=dot(vec2(dx.x,dy.x),vec2(dx.x,dy.x))*.32;
float b=dot(vec2(dx.y,dy.y),vec2(dx.y,dy.y))*.32;
float ab=.32*(dx.x*dx.y+dy.x*dy.y);
for(int i=-1;i<min(uLimit,2);i++)for(int j=-1;j<min(uLimit,2);j++){
vec2 key=cell+vec2(float(i),float(j));
for(int k=0;k<(polar?uSlots:1);k++){
vec4 star=polar?texelFetch(uPolar,ivec2(key)+ivec2(0,k*uCapWidth),0):
textureLod(uStars,key/cells,0.);
if(star.z==0.)break;
vec3 delta=starDirection(star.xy)-n;
vec2 d=vec2(dot(delta,right),dot(delta,up));
float spread=sq(.000061+.000028*sqrt(star.z));
float det=(a+spread)*(b+spread)-ab*ab;
float q=((b+spread)*d.x*d.x-2.*ab*d.x*d.y+(a+spread)*d.y*d.y)/max(1.e-20,det);
if(q<=24.){
float energy=star.z*sq(TAU/4096.)/(TAU*sqrt(max(1.e-20,det)));
float psf=exp(-.5*q)+.012*exp(-.17*q);
sum[int(star.w)%4]+=energy*psf;
}
if(star.w<4.)break;
}
}
return mix(sum,mean,blend);
}
uniform mat3 uPatch;
uniform float uPulse;
uniform bool uTrue,uGrid;
// At r=52 the two equatorial cusps of the primary critical curve
// map to 169.87128 and 169.87602 degrees. A finite emitter straddles
// both. Its shape in the image is entirely a property of the incoming ray.
vec3 bentStar(vec3 n,float g,float pixel) {
const vec3 pos=vec3(-.98442242,.17581953,0.);
float r=distance(n,pos), radius=.0039;
float width=max(.00008,pixel*.67);
if(r>.06+pixel)return vec3(0.);
float ball=(1.-smoothstep(radius-width,radius+width,r))*
min(1.,sq(radius/max(.0001,width)));
float limb=.64+.36*sqrt(sat(1.-sq(r/radius)));
float corona=.0036*exp2(-abs(r-radius)*288.)+.000014*exp2(-r*46.);
return planck(g*14100.)*(1.13*ball*limb+corona);
}
vec3 skyLight(vec3 n,float g,vec3 dnX,vec3 dnY,float emission){
vec3 v=uPatch*n;
vec3 dx=uPatch*dnX,dy=uPatch*dnY;
float c=max(.005,length(v.xz));
vec2 st=vec2(atan(v.x,v.z)/TAU,asin(clamp(v.y,-1.,1.))/PI)+.5;
vec3 du=vec3(v.z,0.,-v.x)/(TAU*c*c), dv=vec3(-v.x*v.y,c*c,-v.z*v.y)/(PI*c);
vec2 gx=vec2(dot(dx,du),dot(dx,dv)),gy=vec2(dot(dy,du),dot(dy,dv));
vec4 opt=textureGrad(uField,st,gx,gy);
vec4 lines=textureGrad(uUV,st,gx,gy);
vec4 starlight=pointFlux(st,gx,gy,c,v,dx,dy);
// Extra detail on a magnified section of the gas. Every physical
// filament shares the same angular coordinates at every frequency.
vec3 gasSpace=v*226.+rnd(v*53.).xyz*1.18;
float freq=max(length(dx),length(dy));
float textureFine=(noise3(gasSpace)-.5)*(1.-smoothstep(.002,.006,freq));
float textureDust=(noise3(gasSpace*3.7)-.5)*(1.-smoothstep(.0008,.0019,freq));
float cirrus=(noise3(gasSpace*.49)-.5)*.9+textureFine*.68+textureDust*.43;
float fil=exp2(cirrus*1.93);
opt*=fil;
lines.xy*=fil;
lines.zw*=sqrt(fil);
float g4=sq(sq(g));
vec3 ionized=opt.x*lineXYZ(656.3,g)*.86+opt.y*lineXYZ(500.7,g)*.44+
opt.z*lineXYZ(486.1,g)*.36+opt.w*lineXYZ(672.,g)*.6+
lines.x*lineXYZ(279.8,g)*1.3+lines.y*lineXYZ(154.9,g)*5.;
vec3 diffuse=lines.z*planck(g*4800.)*.060+lines.w*planck(g*25200.)*.00084;
vec3 gas=diffuse+.026*g4*ionized+rampart(v,g,freq)+island(v,g,freq);
vec3 stars=starlight.x*planck(g*3550.)*6.4+starlight.y*planck(g*5600.)*.67+
starlight.z*planck(g*8900.)*.093+starlight.w*planck(g*22500.)*.0078;
// The two emitting caps are disjoint. Evaluate only the candidate
// on this ray, sharing the photosphere and gas-bridge calculation.
vec3 primary=normalize(vec3(-.23,.0895,1.));
vec3 second=normalize(vec3(-.665,-.09,1.));
bool first=dot(v,primary)>.98;
float orbit=first?TAU*(emission+356.42)/65.39:TAU*(emission-1.71)/37.4;
float background;
vec3 binary=closePair(v,first?primary:second,orbit,first?1.:.472,g,freq,first,background);
vec3 events=breakout(v,normalize(vec3(.123,-.10,1.)),emission+358.23,g,freq,.89);
events+=breakout(v,normalize(vec3(-.117,-.067,1.)),emission+4.84,g,freq,.52);
gas+=spiralJets(v,g,freq,emission);
float b=length(v.xy);
float pulsar=(v.z>0.?exp2(-sq(b/.00119))*65.+.18*exp2(-b/.005):0.);
vec2 poles=rot(.58)*v.xy;
float jets=v.z>0.?fall(abs(poles.y)/.0104)*bell(poles.x/(.00038+.042*abs(poles.y))):0.;
vec3 pulse=planck(g*30500.)*(.033*pulsar*(.086+uPulse)+.058*jets*(.012+uPulse));
vec3 xyz=background*((uTrue?.08:1.)*gas+(uTrue?.21:1.)*(stars+events)+pulse+bentStar(n,g,freq))+binary;
if(uGrid){
vec2 grid=st*vec2(24.,12.);
vec2 width=abs(fract(grid-.5)-.5)/max((abs(gx)+abs(gy))*vec2(24.,12.),vec2(.0002));
xyz+=vec3(.18,.21,.23)*(1.-sat(min(width.x,width.y)));
}
return displayGamut(xyz);
}
`;var Rl=`// Variable sources in the same celestial sphere as the line catalogue.
// 'epoch' is the incoming null coordinate t_KS + r at infinity. Every
// image sees its own epoch. Orbital periods and radii describe authored
// sources, in geometric time units and apparent angles respectively.
vec3 photosphere(vec3 n,vec3 axis,float radius,float temp,float g,float phase,
float pixel,out float coverage){
float r=distance(n,axis)/radius;
float w=max(.009,pixel*.56/radius);
coverage=(1.-smoothstep(1.-w,1.+w,r))*min(1.,1./sq(w));
if(r>13.+w)return vec3(0.);
float mu=sqrt(sat(1.-r*r));
float intensity=1., fil=1., rim=0., heat=1.;
if(r<2.8 && w<.81){
vec3 surface=(n-axis)/radius-axis*mu;
vec3 p=surface;
p.xz=rot(phase+.23*surface.y*surface.y)*p.xz;
vec3 v=p*6.4+vec3(3.9,17.,6.);
vec3 curl=rnd(v*1.54).xyz-.5;
float cell=wisp(v*1.7+1.92*curl+sin(phase*3.1)*.43);
float granule=wisp(v*5.7+cell*3.4+curl+.67*cos(phase*5.27));
float spot=smoothstep(.145,.285,wisp(v*.37+curl*.34)+cell*.46);
float penumbra=smoothstep(.02,.285,wisp(v*.37+curl*.34)+cell*.46);
float vein=bell((cell+.21*granule-.035)*48.);
float detail=1.-smoothstep(.025,.68,w);
float small=1.-smoothstep(.004,.09,w);
intensity=mix(1.,clamp(.83+cell*2.47+small*(granule*1.97+vein*.35),.105,1.95)*(1.-.91*spot),detail);
heat=1.+detail*(.19*cell+.08*small*granule-.17*penumbra);
vec3 radial=normalize(n-axis+vec3(0.,0.,1.e-8));
float plume=wisp(radial*8.7+surface*1.8+phase*.53);
fil=exp2(detail*(6.*plume+1.8*cell+2.91*granule*small));
float limb=r-1.-.12*plume-.02*cell;
rim=bell(limb/(.018+w))*.10*fil;
}
float edge=exp2(-max(.0,r-1.)*3.6)*(.65*fil+.35);
float veil=.005*exp2(-r*.51)*(1.-smoothstep(9.,13.,r));
return planck(g*temp*heat)*(coverage*(.056+.944*mu)*intensity)
+planck(g*temp)*(.048*edge+rim+veil);
}
// Inclined circular orbit. At conjunction the front photosphere masks
// the far component. The stream is evaluated on the same projected orbit.
vec3 closePair(vec3 n,vec3 center,float phase,float scale,float g,float px,
bool mainPair,out float visible){
visible=1.;
if(dot(n,center)<1.-.019*scale*scale)return vec3(0.);
vec3 ex=normalize(cross(vec3(0.,1.,0.),center));
vec3 ey=cross(center,ex);
vec2 axis=rot(mainPair?-.245:.911)*vec2(cos(phase),(mainPair?.054:.095)*sin(phase));
vec3 slope=.02285*scale*(axis.x*ex+axis.y*ey);
vec3 orange=normalize(center-slope),blue=normalize(center+slope);
float r1=scale*.00865,r2=scale*.00496;
float c1=0.,c2=0.;
vec3 fire=vec3(0.),ice=vec3(0.);
for(int k=0;k<min(2,uLimit);k++){
bool warm=k==0;
float temp=warm?(mainPair?3680.:5400.):(mainPair?17100.:11300.);
float coverage;
vec3 colour=photosphere(n,warm?orange:blue,warm?r1:r2,temp,g,phase*(warm?.827:1.17),px,coverage);
if(warm){fire=colour*(mainPair?29.:11.);c1=coverage;}
else{ice=colour*(mainPair?.158:.46);c2=coverage;}
}
fire+=planck(g*7390.)*.136*exp2(-sq(distance(n,orange)/(.007*scale)));
visible=(1.-c1)*(1.-c2);
vec3 pair=sin(phase)<0.?fire+(1.-c1)*ice:ice+(1.-c2)*fire;
if(!mainPair)return pair;
vec3 delta=blue-orange;
float m=sat(dot(n-orange,delta)/max(1.e-8,dot(delta,delta)));
vec3 spine=mix(orange,blue,m)+ey*(.024*m*(1.-m)*cos(phase));
float distanceToStream=distance(n,spine);
float filament=exp2(-sq(distanceToStream/(.00145+.012*sq(m-.52)+px*.3)));
if(filament>.0004){
vec3 align=normalize(delta);
vec3 up=cross(center,align);
float spin=m*14.7-phase*2.1;
float bend=(.58+.48*sin(PI*m))*(sin(spin)+.23*cos(spin*2.4));
float u=dot(n-spine,up)*1060.;
vec3 q=vec3(m*9.-phase*2.,u+.48*bend,dot(n-spine,center)*1124.);
float tendril=bell((u-1.07*bend)*3.)+.71*bell((u+.83*bend)*4.3);
float lane=wisp(q+1.46*rnd(q*.57).xyz);
float wire=wisp(q*3.5+lane);
filament*=exp2(5.4*lane+3.6*wire)*(.13+.52*tendril+.19*bell((m-.47)*2.6));
}
return pair+planck(g*8700.)*.42*filament*visible*smoothstep(.05,.42,length(axis));
}
// Two separate stellar explosions. Prompt luminous shock, expanding
// and cooling photosphere, long cooling tail. No looping on the film.
vec3 breakout(vec3 n,vec3 center,float age,float g,float px,float strength){
float dist=distance(n,center);
if(age<=0. || dist>.043+px)return vec3(0.);
float front=smoothstep(.0,.64,age);
float shock=front*exp2(-age*.97),tail=front*exp2(-age*.020);
float width=.00063+.00147*(1.-exp2(-age*.084));
float radius=width+.48*px;
float source=bell(dist/radius)*sq(width/radius);
float hot=8040.+18800.*exp2(-age*.29);
float veil=.0037*exp2(-dist/.0049)+.082*exp2(-dist/(.00123+width));
return strength*(source+veil)*(planck(g*hot)*(.37*tail+1.24*shock)+planck(g*37800.)*.16*shock);
}
// The spiral's bipolar outflow. Knots brighten at successive shocks.
// The opposite cone is partly extinguished by dust in the host.
vec3 spiralJets(vec3 n,float g,float px,float epoch){
vec3 ax=normalize(vec3(.314,.105,1.));
if(dot(n,ax)<.982)return vec3(0.);
vec3 ex=normalize(cross(vec3(0.,1.,0.),ax));
vec2 p=rot(-.42)*vec2(dot(n,ex),dot(n,cross(ax,ex)));
float z=abs(p.y);
if(z>.145 || abs(p.x)>.03)return vec3(0.);
float dir=sign(p.y),d=dir*.004*sin(z*44.)+dir*.0012*sin(z*97.);
float width=.00079+.033*z;
float crossJet=p.x-d;
float u=crossJet/(width+.48*px);
float window=(1.-smoothstep(.088,.145,z))*smoothstep(.003,.013,z);
float thread=wisp(vec3(p.x*633.,p.y*178.,1.21+epoch*.00078));
float ridge=bell((abs(u+thread*.66)-.71)/.38);
float shock=bell((z-.028)/.0023)+.87*bell((z-.051)/.004)+.58*bell((z-.089)/.005);
float knot=(ridge*.44+bell(u)*.76)*(.22+shock*1.8)*exp2(4.9*thread);
float light=(knot+.037*bell(u/3.8))*window*(p.y<0.?.18:1.)*width/(width+px);
return light*(.00324*planck(g*31400.)+sq(sq(g))*(.059*lineXYZ(500.7,g)+.42*lineXYZ(279.8,g)));
}
`;var Cl=`// A foreground ionization front seen in projection. The edge is cut by
// dense columns of colder gas. Longitudinal noise and transverse folds
// have distinct physical scales, so the lanes fork rather than repeat.
float wisp(vec3 p){
vec3 u=vec3(p.xy*.71,p.z*.51);
return .47*(noise3(u)-.5)+.26*(noise3(turn*u*2.13)-.5)+.16*(noise3(u*4.85)-.5)+.10*(noise3(turn*u*9.68)-.5)+.06*(noise3(u*19.1)-.5);
}
vec3 rampart(vec3 n,float g,float footprint){
if(n.z<.28)return vec3(0.);
vec2 p=n.xy/n.z;
float u=p.x+.24*p.y, v=p.y-.23*p.x;
float front=.128-.64*sq(u-.09)+.045*sin(6.*u-1.3);
float band=v-front;
float window=bell(u/.49)*bell((band+.009)/.229);
if(window<.002)return vec3(0.);
vec3 z=vec3(u*7.,v*9.,16.);
vec3 curl=(rnd(z*.84).xyz-.5)+.34*(rnd(z*2.94).xyz-.5);
vec3 q=vec3(z.xy+curl.xy*.59,5.1+curl.z*.43);
vec3 distort=rnd(q*3.27).xyz-.5;
q+=.142*distort;
float crag=wisp(q*vec3(6.,2.3,1.7));
float ripples=wisp(q*9.+6.*crag);
float grains=wisp(q*37.+9.54*crag);
float grainFade=1.-smoothstep(.001,.0039,footprint);
grains*=grainFade;
float warp=band+.16*crag+.023*ripples+.02*curl.x+.0048*grains;
// Spectrally cold silhouette of a finger of dust inside the shell.
float fingers=wisp(vec3(u*51.+.8*curl.x+.36*distort.y,v*9.3,17.));
float point=warp+.187*fingers;
float whorls=exp2(ripples*3.3+crag*2.8+grains*3.);
float slope=smoothstep(-.035,.059,point);
float shade=exp2(-4.1*smoothstep(.0,.09,point)*max(.0,.7+fingers));
float wall=fall(warp/.041)*shade+.41*fall(point/.011)+.11*fall((warp-.039)/.015);
float cloud=(.14*bell(warp/.16)+.6*wall)*whorls;
float membrane=fall((point+.008)/.0017)+1.5*fall((warp+.004)/.0013)+.24*fall((warp+.012)/.0027);
float edge=(membrane+.74*fall(warp/.009))*whorls*exp2(3.5*fingers);
float frost=bell((point+.053)/.103)*exp2(4.7*ripples+grains*3.)*fall((warp+.047)/.082);
float warm=smoothstep(-.25,.21,.7*curl.y+crag+grains*.5);
vec3 ions=lineXYZ(279.8,g)*(.36+.72*warm)+lineXYZ(154.9,g)*3.6+
lineXYZ(656.3,g)*.28+lineXYZ(500.7,g)*.048+lineXYZ(486.1,g)*.11;
vec3 cold=planck(31500.*g), pale=planck(15700.*g);
vec3 dustLight=cold*(.00041*cloud+.00025*frost*(1.-slope))+
pale*(.0019*cloud+.0017*edge)*(1.+warm);
return window*(sq(sq(g))*ions*(.122*cloud+.42*edge)+dustLight);
}
// Spiral host, tilted to expose the near dust lanes. Evaluate only on the
// correct great-circle patch. The core and arms are different populations.
vec3 island(vec3 n,float g,float footprint) {
vec3 axis=normalize(vec3(.314,.105,1.));
if(dot(n,axis)<.93)return vec3(0.);
vec3 ex=normalize(cross(vec3(0.,1.,0.),axis)),ey=cross(axis,ex);
vec2 p=rot(-.42)*vec2(dot(ex,n),dot(ey,n))/.095;
vec2 face=p*vec2(1.,3.42);
float r=length(face);
if(r>2.28)return vec3(0.);
vec3 q=vec3(face,4.12)*11.;
float grains=wisp(q*5.21)*(1.-smoothstep(.001,.005,footprint));
float fog=wisp(q*.87);
float phi=atan(face.y,face.x);
float arm=phi*2.-8.54*log(.125+r)+1.19*fog;
float fil=pow(.5+.5*cos(arm+.75*grains),3.8);
float ray=pow(.5+.5*cos(arm*2.6-phi*1.2+5.*fog),3.);
float near=1.-smoothstep(-.21,-.05,p.y);
float lane=pow(.5+.5*cos(arm-.82+1.1*grains),7.);
float dust=exp2(-max(0.,lane*(4.4+grains*13.)+ray*.76+near*(.36+1.72*fog))*smoothstep(.056,.22,r));
float mantle=fall(3.64*r)*(1.-smoothstep(1.,2.25,r));
float core=fall(12.7*length(p*vec2(1.,1.85)));
float bulge=bell(length(p*vec2(1.,2.4))*5.6);
float knots=exp2(7.1*grains+1.9*fog);
float old=mantle*(.17+.42*fil)*sqrt(knots)+bulge*.37+1.95*core;
float young=mantle*(fil+.23*ray+.11)*knots;
vec3 glow=old*planck(10400.*g)*.34+young*planck(31400.*g)*.0057;
glow+=core*core*planck(14400.*g)*.064;
return glow*dust;
}
`;var Of=`// A shearing sheet. Density is advected in overlapping local orbit
// intervals. Renewal bounds the shear without resetting the material.
float diskShift(float r,float dv,Constants j){
float a=uHole.x, ri=uHole.z, w=sqrt(max(r,ri));
float den=sqrt(max(.000001,w*w*w*(w*w*w-3.*w+2.*a)));
if(r>=ri)return den/(j.E*(w*w*w+a)-j.L);
// ISCO energy and angular momentum continue into a ballistic plunge.
float e=(w*w*w-2.*w+a)/den;
float l=(w*w*w*w-2.*a*w+a*a)/den;
float q=sq(l-a*e)+r*r;
float p=e*(r*r+a*a)-a*l, delta=r*r-2.*r+a*a;
float vr=-sqrt(max(0.,p*p-delta*q))/(r*r);
float b=q/(p-r*r*vr);
float vt=e+2.*b/r, vp=(l-a*e+a*b)/(r*r);
float pr=ksFactor(1./r,dv,j)-j.E;
float emitted=j.E*vt-j.L*vp-pr*vr;
return emitted>0.?1./emitted:0.;
}
float diskNoise(vec3 p,float width){
float w=1.-smoothstep(.27,1.45,width);
return (noise3(p)-.5)*w;
}
vec3 flows(vec2 dir,float r,float lr,float phase,float life,float footprint,float layer) {
float t=fract(phase+layer);
float age=t-.5;
float seed=floor(phase+layer)+layer;
// An exact circular frequency in KS time, plus differential shear.
float om=1./(sqrt(r)*r+uHole.x);
vec2 s=rot(-age*life*om+.18*lr)*dir;
vec3 p=vec3(lr*3.8,s*2.8+vec2(17.,9.)*seed);
float large=diskNoise(p,.8*footprint);
float lane=diskNoise(vec3(p.x*4.,p.yz*1.78)+large*.79,footprint*2.);
vec3 b=vec3(37.*lr+large*1.42+lane*.55,s*7.+vec2(27.,15.)*seed);
float filament=diskNoise(b,footprint*9.);
float knot=diskNoise(b*vec3(1.8,4.,4.)+filament,footprint*17.);
float twist=sin(63.*lr+2.1*filament+5.*large+dot(s,vec2(9.,8.)));
float braid=twist*(.65+.65*knot);
vec3 f=vec3(136.*lr+2.8*large+.7*lane+filament*1.42+.37*braid,b.yz*2.4);
float fine=diskNoise(f,footprint*34.);
float strand=bell(19.*(fine+.06*braid+.17*knot))*(1.-smoothstep(.16,1.,footprint*38.));
float sparks=0.;
if(uDetail>0){
float hair=diskNoise(f*vec3(3.4,2.,2.)+fine*1.32,footprint*100.);
float pin=diskNoise(f*vec3(8.3,8.2,8.2)+hair*2.1,footprint*240.);
fine+=hair*.63+pin*.34;
sparks=pow(max(0.,knot+pin*1.4+.35),6.);
}
float activity=1.-smoothstep(.05,.74,abs(age));
float spot=exp2(11.*(knot+.51*filament-.49))*activity;
float flow=large*.79+lane*.78+filament*.51+knot*.34+fine*.34;
return vec3(flow,strand*.25+spot*.11+sparks*.22,filament*.54+large*.61+.25*knot);
}
// Local transfer within one thin equatorial layer. All positions are in
// (log radius, longitude, height/r); the tangent is the direction of the
// SAME KS geodesic that supplied this equatorial event. Heights are samples
// of a shearing photosphere. No post-projection displacement is used.
vec2 orbitCoord(float lr,vec2 xy,float omega,float t) {
return vec2(lr,atan(xy.y,xy.x)-omega*t);
}
float heightField(vec2 p,float key,vec3 band) {
vec2 axis=vec2(cos(p.y),sin(p.y));
vec3 q=vec3(p.x*54.,axis*23.+key*vec2(12.,17.));
vec3 w=rnd(q).rgb;
w=(w-.5)*band.x+.5;
float low=w.r-.5;
float hill=(noise3(q*2.47+w.zxy*.64)-.5)*band.y;
float crag=(noise3(q*vec3(7.9,5.1,5.1)+1.03*hill+.9*w)-.5)*band.z;
// Long tilted ridges carry finer convective ridges on both faces.
vec3 ring=vec3(p.x*14.7,axis*9.3+key*vec2(32.,9.));
float floorLevel=noise3(ring+.28*w)-.5;
float fold=1.-abs(2.*noise3(ring*vec3(2.12,1.58,1.58)+hill*.54)-1.);
float cusp=mix(.28,pow(fold,3.),.26+.74*band.x)*smoothstep(-.44,.37,floorLevel+low*.64);
return clamp(.0178+.018*floorLevel+.017*low+.0077*hill+.0037*crag+.016*cusp,.003,.052);
}
// The resolved layer extends down to a few times 10^-5 r. A hierarchy
// of distorted sheet coordinates gives filaments within convection cells.
vec2 plasma(vec3 p,float fp){
vec3 swash=rnd(p*.58).xyz-.5;
vec3 a=p*vec3(2.4,1.5,1.5)+swash*2.05;
float low=1.-smoothstep(.0006,.0025,fp);
float med=1.-smoothstep(.00016,.00089,fp);
float high=1.-smoothstep(.000038,.00027,fp);
vec3 u=rnd(a).xyz-.5;
vec3 b=a*3.08+2.18*u+swash*.53;
vec3 v=rnd(b).xyz-.5;
vec3 c=b*2.64+v*1.51+u*.79;
vec3 t=rnd(c).xyz-.5;
float pin=diskNoise(c*2.79+1.71*t,fp*5600.);
float vein=u.x+.36*v.x*med+.175*t.x*high+.094*pin;
float current=bell((vein-.073)*17.);
float edge=bell((v.z+.28*t.y+.14*pin)*9.7);
float eddies=1.-abs(v.x*2.+t.z*.92*high);
float cell=low*(.52*u.y+.21*current-.042)+med*(.46*v.y+.23*(eddies-.5))
+high*(.46*t.z+.21*edge+.22*pin-.047);
float jet=low*current*exp2(3.9*u.z)*(med*(.6+edge*3.2)*exp2(3.5*v.y)+.3);
return vec2(cell,jet);
}
// Integrate a Gaussian strand over the segment's closest approach.
// Resolving the normal part of the ray within the sample prevents thin
// filaments from breaking into a dotted string on an oblique view.
float rope(vec2 delta,vec2 deriv,float dz,float width){
float l2=dot(deriv,deriv)+1.e-10;
float h=clamp(-dot(delta,deriv)/l2,-.5*dz,.5*dz);
vec2 closest=delta+h*deriv;
return exp2(-dot(closest,closest)/sq(width))*min(1.,width*1.44/(dz*sqrt(l2)));
}
// Insert arcade model
struct Weather {float par; float diffuse; float arches; float low; float knots; float sparks; vec3 eruption;};
Weather column(vec2 xy,float lr,float r,float time,float mu,float g,float dv,float rotRay,
float clockRate,float footprint){
float initialHeight=.012+.014*noise3(vec3(8.*xy,lr*11.));
Weather w=Weather(initialHeight/max(.17,mu),1.,0.,0.,0.,0.,vec3(0.));
float visible=1.-smoothstep(.0045,.017,footprint);
if(visible<=0.||lr<-.06||r>36.)return w;
float a=uHole.x;
float omega=1./(sqrt(r)*r+a);
float cycle=72., phase=time/cycle;
float aspect=max(.091,mu);
// The fixed-height slab uses the local limit of the separated
// equations. Keep it thin at grazing incidence.
vec2 scale=g*vec2(dv,-rotRay);
float blend=sq(sin(PI*phase));
vec2 seed=floor(phase+vec2(0.,.5))+vec2(0.,.5);
vec2 age=(phase-seed+vec2(-.5,.5))*cycle;
vec2 ca=orbitCoord(lr,xy,omega,age.x);
vec2 cb=orbitCoord(lr,xy,omega,age.y);
vec2 stretch=1.5*age*omega*(1.-omega*a);
float advection=scale.y-omega*clockRate*g;
// At a grazing skim the eye may be lower than the highest arch.
// Truncate the local transfer at the actual time of reception.
float nearest=max(0.,(uHole.w-time)/max(1.e-6,clockRate*g));
vec2 rayA=vec2(scale.x,advection+stretch.x*scale.x);
vec2 rayB=vec2(scale.x,advection+stretch.y*scale.x);
float depth=0.,sum=0.,trans=1.;
// Grazing rays cross many narrow ridges at once. Low-pass their
// heights before composing opacity to avoid sampling terraces.
float width=max(footprint,.00126*max(length(rayA),length(rayB))/aspect);
vec3 band=vec3(1.)-smoothstep(vec3(.0047,.00175,.00046),vec3(.019,.0094,.0038),vec3(width));
// At low resolution integrate the same column with fewer, broader
// samples. Keep its relief, occlusion and the large reconnection sites.
int slices=uDetail>0?24:8, shadows=uDetail>0?5:3;
float stepHeight=.05232/float(slices);
float feather=(uDetail>0?.0042:.0069)+.35*min(.019,width);
float meanSquare=0.;
// Integrate the opacity from the near face inward. Finite support
// in height suppresses both self-intersection and layer popping.
for(int k=0;k<slices;k++){
float z=.0523-float(k)*stepHeight;
float s=z/aspect;
if(s>nearest)continue;
float h=mix(heightField(cb+rayB*s,seed.y,band),heightField(ca+rayA*s,seed.x,band),blend);
float alpha=smoothstep(-feather,1.29*feather,h-z)*smoothstep(0.,stepHeight,(nearest-s)*aspect);
meanSquare+=alpha*trans*s*s;
sum+=s*alpha*trans;
trans*=1.-alpha;
if(trans<.001)break;
}
depth=sum;
ca+=rayA*depth;
cb+=rayB*depth;
float par=depth*aspect;
float zenith=mix(heightField(cb,seed.y,band),heightField(ca,seed.x,band),blend);
// Sample the horizon of the central illumination over two widening
// cones. A high ridge interrupts inward light. Eddies on the far face
// still receive scattered light from less obscured neighbours.
float horizon=-1.8, cavity=0.;
vec2 radial=vec2(-1.,.126);
for(int k=0;k<shadows;k++){
float l=(.0032+.4*width)*exp2((float(k)*4./float(shadows-1))*(1.18-21.*min(.017,width)));
vec2 side=vec2(0.,l*(k%2==0?.079:-.117));
vec2 toA=radial*l+side-vec2(0.,l*stretch.x);
vec2 toB=radial*l+side-vec2(0.,l*stretch.y);
float z=mix(heightField(cb+toB,seed.y,band),heightField(ca+toA,seed.x,band),blend);
horizon=max(horizon,(z-zenith)/l);
cavity+=sat((z-zenith+.001)/(.011+.24*l))/float(shadows);
}
float shadow=smoothstep(-.40,.84,horizon);
float exposure=smoothstep(.003,.047,zenith);
float spread=sqrt(max(.0,meanSquare-depth*depth))*aspect;
float shade=(.49+1.58*exposure)*(1.22-.94*shadow)*(1.-.65*cavity);
shade+=.15*sat(spread*212.);
w.diffuse=mix(1.,clamp(shade,.089,2.29),visible*(.75+.25*band.x));
w.par=mix(w.par,depth,visible);
// Erupting bundles of arched field lines. At each sample, choose
// the cell *at that height*, including cells beyond a foreground ridge.
// Each arch fits inside its cell, with support fading before the seam.
float arc=0.,pedestal=0.;
float activeBand=smoothstep(-.012,.085,lr)*(1.-smoothstep(12.,23.,r))*
(1.-smoothstep(.00155,.009,footprint))*smoothstep(.056,.23,mu);
if(uDetail>0 && activeBand>0.)for(int event=0;event<min(2,uLimit);event++){
float key=seed[event];
float present=event==0?blend:1.-blend;
if(present<.022)continue;
vec2 tangent=event==0?rayA:rayB;
vec2 origin=(event==0?ca:cb)-depth*tangent;
vec2 size=vec2(11.,46./TAU);
vec2 ray=tangent/aspect;
const float dz=.00149;
float rayLength=length(ray);
float strength=0.;
for(int k=0;k<min(38,uLimit);k++){
float height=dz*(float(k)+4.5);
float transmission=smoothstep(-.002,.003,height-par)*smoothstep(.0,.003,nearest*aspect-height);
if(transmission<.001)continue;
vec2 field=(origin+ray*height)*size;
vec2 cell=floor(field);
vec2 code=vec2(cell.x,mod(cell.y,46.));
vec4 dice=textureLod(uNoise,(vec3(code,key*2.)+.5)/64.,0.);
if(dice.z<.482)continue;
vec2 p=(field-cell-(.337+.326*dice.xy))/size;
if(dot(p,p)>.0026)continue;
float pulse=sat(.5+(phase-seed[event]-(event==0?.5:-.5))*1.69+.33*(dice.w-.52));
float growth=sq(sin(PI*pulse));
float reach=.009+.024*dice.w, rise=.006+(.010+.024*dice.x)*growth;
mat2 orient=rot(1.18*(dice.y-.5));
p=orient*p;
if(abs(p.x)>.024)continue;
float h=height-.017;
float local=present*smoothstep(.482,.94,dice.z)*transmission;
local*=1.-smoothstep(.015,.023,abs(p.x));
vec3 place=vec3(p*169.,h*175.+key*3.);
vec3 ruffle=rnd(place*.36).xyz-.5;
vec3 plume=rnd(place+ruffle*.7).xyz-.5;
vec3 jet=rnd(place*3.4+1.2*plume).xyz-.5;
vec2 radius=vec2(p.y*rise/reach,h);
float latitude=atan(h,radius.x);
float q=length(radius)-rise;
vec2 rayP=orient*ray;
vec2 dr=vec2(rayP.y*rise/reach,1.);
float da=dot(vec2(-radius.y,radius.x),dr)/max(1.e-9,dot(radius,radius));
float lean=.003+.011*(.5-dice.x);
float d=p.x-lean*sin(latitude)-.0041*ruffle.y-.00105*plume.z;
float turns=1.34+3.5*dice.w;
float braid=latitude*turns+4.*dice.w+plume.x*.57+6.3*pulse;
vec2 side=vec2(d,q+.004*ruffle.x+.0014*plume.y+.00036*jet.z);
vec2 slope=vec2(rayP.x-lean*cos(latitude)*da,dot(normalize(radius),dr));
float breadth=.00074+.00189*dice.y;
vec2 strand=breadth*vec2(sin(braid),cos(braid));
vec2 ds=vec2(strand.y,-strand.x)*turns*da;
float width=.000218+.161*footprint;
float wire=rope(side+strand,slope+ds,dz,width)+rope(side-strand,slope-ds,dz,width);
vec2 streamer=vec2(-strand.y,strand.x)*1.63;
vec2 slope3=slope+vec2(-ds.y,ds.x)*1.63;
wire+=.39*rope(side+streamer,slope3,dz,width*1.23);
float u=dot(side,vec2(sin(braid*.47),cos(braid*.47)));
float ridge=bell((u+.00038*jet.x)/.00059);
float glow=rope(side,slope,dz,.00351+.26*footprint)*(.25+ridge*1.34);
float flick=exp2(3.87*plume.x+4.13*jet.y+ruffle.z*2.71);
float head=fall(h/.004)*bell(p.x/.011)*bell((abs(p.y)-reach)/.012);
pedestal+=local*head*.34;
strength+=local*flick*(.0014*wire/width+.129*glow);
}
arc+=strength;
}
w.arches=arc*activeBand;
if(mu>.045 && footprint<.015 && r<19. && r>3.8)
w.eruption=arcade(xy,lr,r,time,par,nearest*aspect,footprint,scale/aspect,clockRate*g/aspect)
*smoothstep(.045,.103,mu)*visible;
w.low=pedestal*activeBand;
if(uDetail==0)return w;
// Nested, storm-sized cells resolved only as the disk approaches.
vec3 q=vec3(ca.x*426.,156.*vec2(cos(ca.y),sin(ca.y))+seed.x*13.);
vec3 b=vec3(cb.x*426.,156.*vec2(cos(cb.y),sin(cb.y))+seed.y*13.);
vec3 curl=mix(rnd(b).yzx,rnd(q).yzx,blend);
float grain=mix(diskNoise(b*2.61+curl,footprint*315.),diskNoise(q*2.61+curl,footprint*315.),blend);
vec2 convect=mix(plasma(b,footprint),plasma(q,footprint),blend);
w.knots=(curl.g-.5+grain*.86)*(1.-smoothstep(.00067,.004,footprint))*.71+convect.x*1.24;
w.sparks=convect.y;
return w;
}
// Advect fine lanes in local frames as well. A longitude of omega * t
// without a finite lifetime would wind these wisps to sub-pixel widths.
float crest(vec2 xy,float lr,float om,float phase,float seed,float gas,float footprint) {
float age=(fract(phase+seed)-.5)*46.;
vec2 co=rot(-age*om)*xy;
vec2 key=vec2(4.,13.)*(floor(phase+seed)+seed);
float bend=noise3(vec3(co*8.+key,lr*46.))-.5;
float shear=lr+.0165*bend+.0083*gas;
float folds=diskNoise(vec3(82.*shear,co*7.+key),footprint*23.);
float wires=diskNoise(vec3(257.*shear+.91*folds,co*13.+key),footprint*71.);
float dust=diskNoise(vec3(747.*shear+1.6*wires,co*21.+key),footprint*184.);
return folds*.69+wires*.47+dust*.42;
}
// Hot gas on the illuminated sides of the ridges. A nearly tangent
// ray sees through several shearing structures. Integrate through
// cylindrical shells, so the narrow dimension of a feature is height
// above the disk, independent of the large radial pixel footprint.
vec2 curtain(vec2 dir,float lr,float om,float time,float h,float seed,float span){
float phase=time/12.+seed;
float age=12.*(fract(phase)-.5);
vec2 s=rot(.19*lr-om*age+1.35*h)*dir;
vec2 key=(floor(phase)+seed)*vec2(21.,39.);
vec3 broad=vec3(62.*s+key,lr*9.+h*157.);
vec3 warp=rnd(broad).xyz-.5;
vec3 q=vec3(208.*s+key,lr*11.+h*504.)+2.63*warp;
vec3 swell=rnd(q).xyz-.5;
vec3 plume=vec3(0.),cloud=vec3(0.);
if(uDetail>0){
plume=rnd(q*2.37+swell*2.27+warp*1.42).xyz-.5;
cloud=rnd(q*6.21+2.4*plume+swell).xyz-.5;
}
float low=1.-smoothstep(.0011,.0062,span);
float mid=uDetail>0?1.-smoothstep(.00041,.0026,span):0.;
float fine=1.-smoothstep(.00011,.00099,span);
float field=warp.x*.72+low*swell.x*.87+mid*plume.z*.45+fine*cloud.y*.29;
float arc=bell((.09+field)*9.5)*low+.71*bell((swell.z+.27*plume.y)*9.)*mid;
return (1.-smoothstep(.0025,.011,span))*vec2(field,arc);
}
vec2 rimGas(vec2 dir,float r,float lr,float time,float mu,float g,float dv,
float rotation,float clockRate,float fp,float angular){
float phase=floor(lr*16.);
float slope=max(.14,-dv*g);
vec2 light=vec2(0.);
float total=.062;
float width=max(angular,fp*(mu/slope+.005));
if(width>=.011)return light;
for(int k=0;k<6;k++){
float l=(phase-float(k))*.0625;
float ratio=exp(l-lr);
float s=(1.-ratio)/slope;
float h=mu*s/ratio;
float weight=smoothstep(.0,.0029,h)*(1.-smoothstep(.0068,.0143,h))
*(1.-smoothstep(.18,.36,s))*smoothstep(-.07,.06,l);
float dt=s*g*clockRate;
weight*=smoothstep(0.,.03,uHole.w-time-dt)*(1.-smoothstep(.25,.375,lr-l));
if(weight<.001)continue;
float R=r*ratio;
vec2 xy=rot(-s*g*rotation/ratio)*dir;
float om=1./(sqrt(R)*R+uHole.x);
float t=time+dt;
vec2 knots=mix(curtain(xy,l,om,t,h,.5,width),curtain(xy,l,om,t,h,.0,width),sq(sin(PI*t/12.)));
light+=weight*knots;
total+=weight;
}
return light/total;
}
vec4 diskRadiance(vec4 event,Constants j,float footprint,float angular) {
float r=length(event.xy);
if(!uDisk || r<.83*uHole.y || r>46.)return vec4(0.);
float g=diskShift(r,event.w,j), ri=uHole.z,a=uHole.x;
if(g<=.00001)return vec4(0.);
vec2 dir=event.xy/r;
float time=uHole.w+event.z;
float mu=sat(g*sqrt(max(.000001,j.K-sq(j.L-a*j.E)))/r);
float lr=log(r/ri);
float life=38.;
float phase=time/life;
// Finite photospheric depth. Evaluate the first corrugation at an
// offset along the ray, measured in local scale heights.
float rotRay=(a*j.E-j.L-a*ksFactor(1./r,event.w,j))/r+a*event.w*r/(r*r+a*a);
float clockRate=j.E*r+2.*ksFactor(1./r,event.w,j);
Weather cloud=column(dir,lr,r,time,mu,g,event.w,rotRay,clockRate,footprint);
float par=cloud.par;
float offset=clamp(event.w*g*par,-.097,.097);
vec2 xy=rot(clamp(-par*g*rotRay,-.07,.07))*dir;
float logR=lr+offset;
vec3 pat=flows(xy,r,logR,phase,life,footprint,0.);
vec3 other=flows(xy,r,logR,phase,life,footprint,.5);
vec3 gas=mix(other,pat,sq(sin(PI*phase)));
// Thin bright braids and cooler absorption lanes survive below the
// scale at which individual knots are resolved.
float local=time/46.,omega=1./(sqrt(r)*r+a);
float thread=mix(crest(xy,logR,omega,local,.5,gas.x,footprint),
crest(xy,logR,omega,local,0.,gas.x,footprint),
sq(sin(PI*local)))+.63*cloud.knots;
float inner=lr+gas.z*.025+.011*thread;
float dense=smoothstep(-.016,.04,inner)*(1.-smoothstep(12.,29.5,r));
// Narrow optically thin streams, advected through the ISCO.
float rr=logR-.12*gas.z;
vec2 sw=rot(1.48*rr-time/(sqrt(ri)*ri+a))*xy;
float plume=pow(sat((noise3(vec3(sw*16.,rr*3.))-.34)*1.69),4.);
// Substructure follows the plunge. Filaments nearly tangent to the
// velocity field can stay sharp in a magnified primary image.
vec3 strandCoord=vec3(sw*154.,rr*7.);
float wake=diskNoise(strandCoord,.18*footprint*120.);
float wake2=diskNoise(strandCoord*3.4+vec3(.65*wake),.21*footprint*400.);
float vort=diskNoise(strandCoord*8.9+.89*wake2,footprint*160.);
float hair=bell(27.*(wake+.31*wake2+.098*vort))*(1.-smoothstep(.0006,.006,footprint));
float flame=exp2(wake*4.9+wake2*3.4+vort*1.4)*(.14+hair*3.7);
float stream=plume*bell((lr+.025)/.285)*.012*flame*smoothstep(.84*uHole.y,uHole.y,r)*(1.-smoothstep(-.02,.14,lr));
float clumps=exp2(2.52*gas.x+.95*gas.z+1.24*thread);
// The more distant, cooler gas has a lower column density.
float opacity=mix(7.1,3.54,smoothstep(4.3,10.7,r));
float opaque=(dense*dense*sqrt(clumps)*opacity+stream*clumps*1.60)/max(.23,mu);
float alpha=1.-exp2(-opaque);
float hot=pow(ri/max(ri,r),.48)*pow(.19+1.65*sqrt(sat(1.-ri/r)),.25);
float physical=uTrue?51500.:3450.;
float temp=physical*hot*clamp(1.+.21*gas.x+.076*gas.z+.192*thread,.64,1.37);
float shadow=exp2(-max(0.,-gas.z-.033)*3.92);
float flux=(.89+.55*smoothstep(.95,1.85,cloud.diffuse))*cloud.diffuse*(1.+cloud.low*1.76)*shadow*(.85+gas.y*1.14)*exp2(gas.x*1.17+thread*3.31)*(uTrue?1.:4.9);
vec3 xyz=planck(g*temp)*flux;
xyz+=.045*gas.y*planck(g*temp*1.52);
// A hotter, low-column layer has a different radial fall-off. In
// particular this illuminates the receding side without a colour ramp.
float coronal=pow(ri/max(r,ri),1.18)*(.62+.95*(gas.y+exp2(3.6*thread)*.45));
xyz+=planck(g*(uTrue?120000.:7300.)*pow(hot,.28))*(mix(.056,.048,float(uTrue))*coronal*shadow);
// Scattered light from hotter neighbouring inclines. The corona is
// optically thin, making subphotospheric filaments visible through it.
xyz+=planck(g*(uTrue?63000.:4710.)*pow(hot,.24))*
((.196+.58*smoothstep(7.,18.,r))*coronal*exp2(2.61*thread+gas.x*1.48)*shadow*mix(.58,1.12,cloud.diffuse));
xyz*=mix(.084,1.28,smoothstep(.10,1.62,cloud.diffuse));
// Reconnection heats dilute arches above the dense photosphere.
xyz+=planck(g*physical*1.89*pow(hot,.46))*(.014*cloud.low+.0059*cloud.sparks);
xyz+=planck(g*physical*2.27*pow(hot,.47))*.157*cloud.arches;
xyz+=planck(g*physical*1.15*pow(hot,.35))*.73*sqrt(cloud.arches);
// A sparse, hot skin. In redshifted directions the main thermal
// surface can drop entirely below the visible band. This layer has
// the same footprint, surface shadow and Doppler factor as the gas.
float scatter=exp2(clamp(2.47*gas.x+3.33*thread,-5.,3.5));
float lace=.23+.52*scatter*shadow+.28*sqrt(max(.0,gas.y));
// The slant path through an optically thin corona is longer at
// grazing incidence. Cap it at a finite horizontal extent.
float slant=1.-exp(-.022/max(mu,.016));
float skin=(.00016+.0052*slant)*pow(ri/max(ri,r),.72)*lace*(.27+.72*cloud.diffuse);
xyz+=planck(g*(uTrue?153000.:20700.)*pow(hot,.105))*skin;
// Finite grazing column of ionized material above the film
// photosphere. The exposed, inward-facing ridges radiate into
// the open cavity. Both continua move with the gas.
if(!uTrue){
float angle=1.-exp(-.024/sqrt(sq(mu)+.00015));
float inward=smoothstep(.10,.8,-event.w*g);
float coverage=2.98*angle*angle*exp(-16.*mu)*pow(ri/max(ri,r),1.51)*(.001+.999*inward);
vec2 structure=vec2(0.);
if(coverage>.0009 && inward>0. && footprint<.15)
structure=rimGas(dir,r,lr,time,mu,g,event.w,rotRay,clockRate,footprint,angular)*
smoothstep(.0009,.009,coverage)*inward*(1.-smoothstep(.04,.15,footprint));
float variation=.18+exp2(.77*gas.x+1.02*thread+.61*gas.z)*sqrt(shadow);
float ridges=(.61+.36*cloud.diffuse)*(.90+gas.y*.51);
float heat=clamp(5.31*structure.x,-3.82,2.64);
float turbulent=exp2(heat)*(.49+1.14*structure.y)+.17;
vec3 source=.27*balmer(g)+.89*planck(g*(13000.+684.*heat));
xyz+=source*coverage*variation*ridges*turbulent;
}
// A low density ionized skin also radiates in two strong UV lines.
// A drop in frequency may put these inside the visible interval.
xyz+=(uTrue?1.:.18)*sq(sq(g))*lace*((1.39+1.7*slant)*lineXYZ(154.9,g)+.058*lineXYZ(279.8,g));
vec3 heat=cloud.eruption;
float veil=exp2(-.88*heat.y-.22*heat.x);
xyz=xyz*veil+planck(g*physical*1.7*pow(hot,.31))*(heat.y*.20+heat.x*.13)
+planck(g*physical*2.51*pow(hot,.46))*(heat.x*.079+heat.z*.42);
// Limb darkening in the comoving frame.
return vec4(displayGamut(xyz)*(.45+mu*.95)*alpha,alpha);
}
`;var Bf=`// An arcade is specified on the gas, never in the camera. Two sheared
// arches twist towards one another. At the contact their four feet pair
// differently. A short loop sinks, an upper loop and a bright knot lift.
// Integrate a Gaussian bundle in the local ray column at each disk hit.
// This is an emission and opacity model, not a plasma dynamics solver.
vec3 arcade(vec2 xy,float lr,float r,float time,float foot,float top,float fp,
vec2 path,float dtime){
if(top<foot+.002 || fp>.015)return vec3(0.);
vec3 result=vec3(0.);
// (orbital radius, longitude at contact, contact time, scale)
const vec4 sites[4]=vec4[4](
vec4(13.25,-.081,-132.6,1.04),vec4(11.42,-.04,-114.,.62),
vec4(8.12,-.086,-95.,.88),vec4(5.8,.68,3.9,.72));
for(int i=0;i<min(uLimit,4);i++){
vec4 ref=sites[i];
float size=ref.w, period=86.+float(i)*13.;
float now=mod(time-ref.z+.5*period,period)-.5*period;
float orbit=1./(ref.x*sqrt(ref.x)+uHole.x);
float z0=foot-.001,z1=min(top,.017+.158*size);
float phase=now/(size*15.8);
if(z1<=z0 || abs(phase)>1.85)continue;
vec2 P=vec2(log(r/ref.x),mod(atan(xy.y,xy.x)-ref.y-orbit*now+PI,TAU)-PI);
vec2 D=path-vec2(0.,orbit*dtime);
// Differential rotation across the bases pulls the two arcades apart.
float shear=1.5*orbit*now*(1.-uHole.x*orbit);
D.y+=shear*D.x;
P.y+=shear*P.x;
float closest=clamp(-dot(P,D)/max(.000001,dot(D,D)),z0,z1);
if(length(P+D*closest)>.187*size)continue;
mat2 pose=rot(i==0?-1.2:i==1?1.46:i==2?.86:-.42);
P=pose*P/size;
D=pose*D/size;
float reach=i==0?.124:i==1?.076:.101;
float closeup=1.-smoothstep(.003,.015,fp);
float line=0.,haze=0.,knot=0.;
// Clip the integral to the lateral extent of the emitting volume.
float hz=sqrt(max(0.,sq(.185)-dot(P+D*closest,P+D*closest))/max(.00001,dot(D,D)));
z0=max(z0,closest-hz);z1=min(z1,closest+hz);
if(z1<=z0)continue;
int N=uDetail>0?38:16;
float dz=(z1-z0)/float(N);
for(int k=0;k<min(N,uLimit);k++){
float z=z0+(float(k)+.5)*dz;
vec2 p=P+z*D;
if(abs(p.x)>reach+.024 || abs(p.y)>.069)continue;
float t=(now+dtime*z)/(size*15.8);
float start=smoothstep(-1.1,-.32,t);
float life=start*(1.-smoothstep(.29,.91,t));
if(life<=.0001)continue;
float height=(z-.016)/size;
float roof=(.036+.061*start)*(i==1?.69:1.);
float contact=smoothstep(-.26,.019,t);
float split=smoothstep(.0,.46,t);
float flash=bell(t/.068);
float ax=p.x/reach;
float trough=abs(ax)*.047;
float occ=smoothstep(foot-.001,foot+.005,z)*(1.-smoothstep(top-.007,top,z));
float fade=life*occ*(1.-smoothstep(1.04,1.18,abs(ax)));
if(fade<.002)continue;
vec3 field=vec3(p,height);
vec3 noise=rnd(57.*field+vec3(18.4*t,float(i)*4.2,-3.1*t)).xyz-.5;
vec3 ribbon=rnd(261.*field+1.51*noise+5.6*t).xyz-.5;
float scatter=exp2(2.36*noise.y+2.5*ribbon.x);
// Heating in the common sheet and a knot that rises after contact.
vec3 plasmoid=vec3(p.x,p.y-.019*split,height-roof-.047*split);
float core=exp2(-dot(plasmoid,plasmoid)/sq(.005+.011*split));
knot+=fade*scatter*core*(flash+.41*contact)*dz/size;
for(int j=0;j<min(2,uLimit);j++){
float pol=j==0?1.:-1.;
float rise=roof+pol*(.017*(1.-contact)+.046*split);
rise=max(.005,rise-.029*split);
float tilt=.009*sin(9.*t+ax*1.97)*(.36+.64*start);
float side=pol*mix(.047*ax,sqrt(sq(trough)+sq(.012*split)),step(.0,t));
float dx=pol*.047*mix(1.,ax/max(.01,sqrt(ax*ax+sq(.255*split))),step(.0,t))/reach;
float depth=p.y-side-tilt;
if(abs(depth)>.032)continue;
vec2 q=vec2(p.x*rise/reach,height);
float a=atan(q.y,q.x);
vec2 v=vec2(D.x*rise/reach,1./size);
vec2 slope=vec2(D.y-(dx+.017*cos(9.*t+ax*1.97)/reach)*D.x,dot(q,v)/max(.00001,length(q)));
float change=dot(vec2(-q.y,q.x),v)/max(.000001,dot(q,q));
vec2 dist=vec2(depth,length(q)-rise);
dist+=.0046*noise.xz+.00121*ribbon.yz;
float twisting=4.7*a+9.2*t+pol*mix(2.44,PI,flash)+.45*noise.y;
vec2 twist=vec2(sin(twisting),cos(twisting))*(.0039+.0012*noise.x);
vec2 dt=vec2(twist.y,-twist.x)*4.7*change;
float width=.00051+.13*fp/size;
float threads=rope(dist+twist,slope+dt,dz,width)+rope(dist-twist,slope-dt,dz,width);
float glow=rope(dist,slope,dz,.0044+width);
float ratio=dz/size;
line+=ratio*fade*scatter*threads*.0012/width;
haze+=ratio*fade*scatter*glow*(.55+bell((ribbon.x+.31*noise.y)*4.5));
}
}
result+=closeup*vec3(line*293.,haze*35.,knot*375.);
}
return max(vec3(0.),result);
}
`;var Fh=`// The stellar experiment uses the same equatorial ray events as the
// photosphere. Each event queries an independent grid of timelike
// geodesics at its *own* retarded Kerr-Schild time.
uniform sampler2D uTissue;
uniform bool uBaseDisk;
const float stellarR=.063325531;
const int rowEnd=1868;
vec4 tdGet(int i,int row){
return texelFetch(uTissue,ivec2(i,row),0);
}
vec4 tdParcel(int i,int row,float s){
vec4 a=tdGet(i,row),b=tdGet(i,row+1);
vec2 v=mix(a.zw,b.zw,s);
vec2 d=b.xy-a.xy;
// Hermite interpolation over 0.5 M, with coordinate velocities.
vec2 p=a.xy+s*(d*s*(3.-2.*s)+.5*(1.-s)*((1.-s)*a.zw-s*b.zw));
return vec4(p,v);
}
float tdHeat(int i,int row,float s){
int c=258+i/4, j=i%4;
return mix(tdGet(c,row)[j],tdGet(c,row+1)[j],s);
}
bool tdInside(int i,int row,vec2 xy,float pad){
vec4 box=tdGet(i,row);
return all(greaterThanEqual(xy,box.xy-pad))&&all(lessThanEqual(xy,box.zw+pad));
}
struct TDFrame{mat2 lift;vec2 ell;vec2 p;float f;float E;};
TDFrame tdBasis(vec4 hit,Constants j){
float a=uHole.x,r=length(hit.xy),R=sqrt(r*r+a*a);
vec2 rad=hit.xy/r,tanDir=vec2(-rad.y,rad.x);
mat2 lift=(r/R)*outerProduct(rad,rad)+(R/r)*outerProduct(tanDir,tanDir);
vec2 ell=(r*rad-a*tanDir)/R;
float b=ksFactor(1./r,hit.w,j);
float kt=j.E+2.*b/r;
float angular=(j.L-a*j.E+a*b)/(r*r)-a*hit.w/(R*R);
vec2 k=rad*(hit.w*r/R)+tanDir*(angular*R);
vec2 p=k+ell*(2./r)*(kt+dot(ell,k));
return TDFrame(lift,ell,p,2./r,j.E);
}
// Physical screen distance at emission. Project the displacement onto
// the two-plane orthogonal to both photon and emitter. The contractions
// also give the Doppler and gravitational shift without a colour ramp.
mat2 tdProject(TDFrame m,vec2 velocity,out float g){
vec2 v=m.lift*velocity;
float b=1.+dot(m.ell,v);
float norm=1.-dot(v,v)-m.f*b*b;
if(norm<=0.||m.E<=dot(m.p,v)){g=0.;return mat2(1.);}
float ut=inversesqrt(norm);
g=1./(ut*(m.E-dot(m.p,v)));
vec2 u=ut*(v+m.f*b*m.ell);
vec2 n=g*m.p-u;
mat2 h=mat2(1.)+m.f*outerProduct(m.ell,m.ell)+outerProduct(u,u)-outerProduct(n,n);
return m.lift*h*m.lift;
}
struct TDFilament{
float rho;
float shift;
float q;
float heated;
float stretch;
float radius;
vec2 offset;
};
void tdPiece(int i,int nextI,vec4 p,vec4 endP,TDFrame m,vec2 xy,int row,float s,float fp,inout TDFilament best){
// No straight interpolation across the capture separatrix.
if(i==63&&row>433)return;
if(length(p.xy)<=uHole.y&&length(endP.xy)<=uHole.y)return;
vec2 delta=endP.xy-p.xy;
float d2=dot(delta,delta);
float u=sat(dot(xy-p.xy,delta)/max(1.e-18,d2));
vec4 parcel=mix(p,endP,u);
if(length(parcel.xy)<uHole.y)return;
float g;
mat2 plane=tdProject(m,parcel.zw,g);
if(g<=0.)return;
u=sat(dot(xy-p.xy,plane*delta)/max(1.e-19,dot(delta,plane*delta)));
parcel=mix(p,endP,u);
vec2 center=parcel.xy;
float r=mix(length(p.xy),length(endP.xy),u);
if(d2>.00002)center*=r/length(center);
vec2 off=xy-center;
float distanceSq=max(0.,dot(off,plane*off));
float qa=tdGet(i,rowEnd+1).x,qb=tdGet(nextI,rowEnd+1).x;
float q=mix(qa,qb,u);
float density=sqrt(max(.001,1.-q*q));
float heat=mix(tdHeat(i,row,s),tdHeat(nextI,row,s),u);
float stretch=sqrt(d2)/max(1.e-7,(qb-qa)*stellarR);
float width=stellarR*(.51+.49*inversesqrt(max(1.,stretch)));
width*=mix(.57,1.,density)*(1.+2.13*log2(1.+min(heat,6.)));
float rho=distanceSq/(width*width+fp*fp);
if(rho<best.rho)best=TDFilament(rho,g,q,heat,stretch,width,off);
}
// Hot gas left by the second crossing. The ten tracer packets
// represent successive points on one swept shock, not ten flashes.
vec4 tdWind(TDFrame m,vec2 xy,float t,int row,float s,float fp){
if(t<752.||!tdInside(418,row,xy,3.85))return vec4(0.);
float best=100.,age=0.,shift=0.,abscissa=0.;
vec4 a=tdParcel(408,row,s);
float width=.08;
vec2 offset=vec2(0.);
for(int k=0;k<min(9,uLimit);k++){
float ta=tdGet(408+k,rowEnd+1).x;
float tb=tdGet(409+k,rowEnd+1).x;
if(t<ta)break;
bool front=t<tb;
vec4 b=front?tdGet(409+k,row+1):tdParcel(409+k,row,s);
vec2 diff=b.xy-a.xy;
float f=sat((t-ta)/(tb-ta));
float x=clamp(dot(xy-a.xy,diff)/max(1.e-8,dot(diff,diff)),0.,f);
float g;
mat2 H=tdProject(m,mix(a.zw,b.zw,x),g);
x=clamp(dot(xy-a.xy,H*diff)/max(1.e-8,dot(diff,H*diff)),0.,f);
float r=mix(length(a.xy),length(b.xy),x);
vec2 off=xy-r*normalize(a.xy+x*diff);
float d=max(0.,dot(off,H*off));
if(g>0.&&d<best){
best=d;offset=off;
age=t-mix(ta,tb,x);shift=g;abscissa=float(k)+x;
width=.056+.95*(1.-exp2(-age*.146));
}
a=b;
}
if(best>12.*(width*width+fp*fp)||shift<=0.)return vec4(0.);
float r=length(xy);
vec2 radial=xy/r;
vec2 tangent=vec2(-radial.y,radial.x);
float u=dot(offset,radial)/width;
float h=sqrt(best/(width*width+fp*fp));
float v=abscissa+.7*dot(offset,tangent);
// Cooling clumps expand around the moving centerline. Structure is
// advected in packet coordinates with no modification of the ray.
vec3 p=vec3(v*1.47,u*1.1,age*.072);
float coarse=wisp(p);
vec3 curl=rnd(p*1.76+coarse).xyz-.5;
float cloud=wisp(3.2*p+1.6*curl);
float gas=neb(7.2*p+cloud*3.23+3.*curl)-.506;
float fine=wisp(31.*p+cloud*3.6+gas*2.2)*(1.-smoothstep(.022,.18,fp/width));
float q=coarse*.97+cloud*.92+gas*.71+fine*.54;
float envelope=bell(h*1.68*clamp(1.-.97*q,.54,1.76))*(1.-smoothstep(2.5,3.4,h));
float compression=bell((h-.87-.51*q)*6.4);
float ions=exp2(5.22*q)*envelope;
float T=shift*(6200.+13100.*exp2(-age*.112))*clamp(1.+.52*q,.61,1.48);
float cooling=exp2(-.082*age)*smoothstep(.0,.68,t-752.);
float weight=cooling*width/sqrt(width*width+fp*fp);
vec3 emission=planck(T)*(.022*ions+.009*compression*ions);
emission+=planck(.67*T)*(.21*compression+.098)*ions;
return vec4(displayGamut(emission)*weight,sat(.89*ions*weight));
}
vec4 tdLight(vec4 hit,Constants j,float footprint) {
if(hit.z>=0.)return vec4(0.);
float t=uHole.w+hit.z;
if(t< -60.||t>=874.)return vec4(0.);
vec2 xy=hit.xy;
float r=length(xy);
if(r<=uHole.y||r>33.)return vec4(0.);
float at=2.*(t+60.);
int row=int(floor(at));
float s=fract(at);
float fp=min(1.,footprint*r*.235);
float pad=1.09+fp*1.7;
bool nearby=tdInside(407,row,xy,pad);
if(!nearby&&t<752.)return vec4(0.);
TDFrame m=tdBasis(hit,j);
vec4 wind=tdWind(m,xy,t,row,s,fp);
if(!nearby)return wind;
vec4 center=tdParcel(257,row,s);
vec2 v=xy-center.xy;
float centralG;
mat2 plane=tdProject(m,center.zw,centralG);
TDFilament closest=TDFilament(1.e8,1.,0.,0.,1.,stellarR,v);
// The initial stellar ball becomes a tube as the elements separate.
// Traverse coarse to fine, rejecting all but nearby worldline segments.
// A projected ellipsoid resolves the early photosphere as one
// continuous surface. Its long axis is the integrated rest diameter.
// Hand over to the bent tube once curvature becomes significant.
float deform=smoothstep(118.,146.,t);
if(deform>0.){
for(int g=0;g<min(4,uLimit);g++){
if(!tdInside(403+g,row,xy,pad))continue;
for(int h=g*4;h<g*4+min(4,uLimit);h++){
if(!tdInside(387+h,row,xy,pad))continue;
for(int k=h*4;k<h*4+min(4,uLimit);k++){
if(!tdInside(323+k,row,xy,pad))continue;
vec4 a=tdParcel(k*4,row,s);
for(int i=k*4;i<k*4+min(4,uLimit);i++){
vec4 b=tdParcel(i+1,row,s);
tdPiece(i,i+1,a,b,m,xy,row,s,fp,closest);
a=b;
}
}
}
}
}
if(deform<1.){
vec2 halfChord=.5*(tdParcel(256,row,s).xy-tdParcel(0,row,s).xy);
float stretch=max(1.,length(m.lift*halfChord)/stellarR);
float radius=stellarR*(.51+.49*inversesqrt(stretch));
float det=sqrt(max(0.,determinant(plane)));
mat2 screen=(plane+mat2(det))*inversesqrt(max(1.e-7,plane[0][0]+plane[1][1]+2.*det));
vec2 diam=screen*halfChord;
vec2 axis=normalize(diam);
vec2 disp=screen*v;
float visible=sat(dot(diam,diam)/sq(stretch*stellarR));
float len=sqrt(mix(radius*radius,sq(stretch*stellarR),visible));
float along=dot(disp,axis);
vec2 transverse=disp-axis*along;
float depth=along/len;
float surface=dot(transverse,transverse)/(sq(radius)+fp*fp)+sq(along)/(sq(len)+fp*fp);
closest.rho=mix(surface,closest.rho,deform);
closest.shift=mix(centralG,closest.shift,deform);
closest.offset=mix(transverse+axis*depth*radius,closest.offset,deform);
closest.q=mix(clamp(depth,-1.,1.),closest.q,deform);
closest.stretch=mix(stretch,closest.stretch,deform);
closest.radius=mix(radius,closest.radius,deform);
}
float u=sqrt(closest.rho);
if(u>4.3)return wind;
float compress=pow(26.634/max(2.,r),.762);
float shock=log2(1.+closest.heated);
float R=closest.radius,g=closest.shift;
float vis=R/sqrt(R*R+fp*fp);
float limb=sqrt(sat(1.-u*u));
vec2 rel=closest.offset/R;
float q=closest.q;
vec3 coord=vec3(rel,t*.017+limb*.48);
if(t>90.){
vec2 axis=vec2(-xy.y,xy.x)/r;
coord=mix(coord,vec3(dot(axis,rel),dot(xy/r,rel),q*(1.+8.*smoothstep(108.,175.,t))+t*.023+limb*.47),smoothstep(90.,156.,t));
}
// Resolve smaller, advected structure in the highly stretched tails.
vec2 drift=xy-closest.offset;
float elongation=smoothstep(11.,160.,closest.stretch);
float irregular=wisp(vec3(drift,1.6*q)*2.15+vec3(0.,0.,t*.047))*elongation;
coord.xy+=.42*vec2(irregular,-irregular);
coord.z+=elongation*dot(drift,vec2(.93,.62));
float wide=wisp(coord*2.63);
float plasma=wisp(coord*9.31+wide*1.9)*(1.-smoothstep(.03,.29,fp/R));
float fine=wisp(coord*33.4+plasma*2.72)*(1.-smoothstep(.01,.09,fp/R));
// Corrugated convection cells and narrow dark intergranular lanes.
float cell=neb(coord*16.9+wide*3.1+plasma*1.42)-.49;
float fold=bell((cell+.078)*12.)*(1.-smoothstep(.041,.31,fp/R));
float boiling=wide*.76+plasma*.65+fine*.53-.171*fold+.72*irregular;
float limbWidth=clamp(.015+1.14*fp/R,.023,.97);
float eddies=(.042+.59*deform)*boiling;
float ball=1.-smoothstep(1.-limbWidth,1.+limbWidth,u-eddies);
float gas=bell(max(0.,u-1.)*2.23);
float thread=bell((u-.76+.31*boiling)*7.)*(.23+.64*deform);
float activity=exp2(5.5*boiling);
float heat=1.+mix(1.19,.21,smoothstep(1.,3.6,compress))*min(1.,shock)+.04*max(0.,shock-1.);
float temperature=mix(3170.,3480.,deform)*compress*heat*clamp(1.+.43*boiling,.64,1.54);
float stretch=max(1.,closest.stretch);
float density=pow(stretch,-.106)*mix(1.,sqrt(max(.021,1.-q*q)),deform);
float power=vis*density*(uTrue?1.:2.71)*exp2(-1.49*max(0.,compress-2.16)*smoothstep(40.,890.,stretch)+.57*irregular);
vec3 source=planck(g*temperature)*power*(ball*(.15+.85*limb)*(.6+.38*activity)+.039*gas*activity+thread*.35);
float veil=bell(u/(1.52+.21*shock));
source+=planck(g*temperature*1.48)*power*veil*(.00085+.0023*shock)*activity;
float alpha=vis*(ball+.035*gas)*mix(1.,.97*sqrt(density),deform);
float boundary=1.-smoothstep(2.84,4.23,u);
return wind+(1.-wind.a)*vec4(displayGamut(source),sat(alpha))*boundary;
}
`;var Uh=`// Single-pass route for devices without eight floating-point outputs.
void main(){
vec3 d=viewRay(uv);
Constants j=invariants(d);
RayMap map;
float retrace;
bool ring=nearRing(j);
sampleRays(j,ring,map,retrace);
if(retrace>0.)traceKerr(d,retrace,vec2(0.),map);
vec3 dx=dFdx(map.sky.xyz),dy=dFdy(map.sky.xyz);
vec3 widths=vec3(fp(map.front),fp(map.back),fp(map.third));
float shortAxis=transverse(map.front);
vec2 rearWidth=vec2(fp(map.fourth),fp(map.fifth));
int samples=sampleCount(ring,map,widths,dx,dy);
float cone=inversesqrt(float(samples));
vec3 radiance=vec3(0.);
Cover cover=clearRay();
vec4 primary=vec4(0.);
vec2 centre=map.front.xy;
for(int tap=0;tap<samples;tap++){
if(tap>0) {
vec3 ray=viewRay(uv+taps[tap-1]/uSize);
traceKerr(ray,samples==9?ringInterval:.72,taps[tap-1],map);
j=invariants(ray);
}
refineTerminal(map,tap==0?vec2(0.):taps[tap-1]);
vec4 sky=map.sky;
vec3 bg=vec3(0.);
if(sky.w>0.)bg=skyLight(normalize(sky.xyz),sky.w,cone*dx,cone*dy,uHole.w+map.skyTime);
float transmission=layers(map,j,tap,cone,widths,rearWidth,shortAxis,centre,
false,false,primary,cover,radiance);
radiance+=transmission*bg;
}
vec3 col=radiance/float(samples)+lamps(d,cover.delay,cover.transparency,cover.farTime,cover.farThrough);
color=vec4(clamp(col,0.,20000.),1.);
}
`;var zf=`// A monochrome chart of the actual title rays while the spectral
// integrator compiles. Trace equatorial radii and celestial meridians.
// Line width and antialiasing come from the local magnification.
uniform sampler2D uSkyMap,uHit1,uHit2,uHit3;
layout(location=0) out vec4 color;
float ruling(float x){
float w=max(.0001,fwidth(x));
float d=abs(fract(x-.5)-.5);
return exp2(-sq(d/(.68*w)))*(1.-smoothstep(.15,.57,w));
}
vec2 sheet(vec4 hit,Constants j) {
float r=max(length(hit.xy),.0001);
float base=uHole.z;
float x=log(r/base);
float contour=ruling(x*14.)+.51*ruling(x*42.);
float angle=atan(hit.y,hit.x+.00001);
float radial=ruling(24.*angle/TAU);
float envelope=smoothstep(-.003,.03,x)*(1.-smoothstep(10.,26.,r));
float root=sqrt(max(base,r)),p=root*root*root;
float g=sqrt(p*max(p-3.*root+2.*uHole.x,0.))/max(.01,j.E*(p+uHole.x)-j.L);
float light=mix(.21,.91,smoothstep(.49,1.46,g));
float field=light*(.172+.64*contour+.24*radial+.46*exp2(-abs(x)*3.));
return vec2(field,1.)*envelope;
}
void main(){
Constants j=invariants(viewRay(uv));
vec4 path=texture(uSkyMap,uv);
vec3 n=path.xyz;
float v=asin(clamp(n.z,-1.,1.))*12./PI;
float u=atan(n.y,n.x+.00001)*24./TAU;
float grid=ruling(u)+ruling(v);
float sky=path.w>0.?(.068+.18*grid):0.;
vec2 front=sheet(texture(uHit1,uv),j);
vec2 back=sheet(texture(uHit2,uv),j);
vec2 inner=sheet(texture(uHit3,uv),j);
float total=front.x+(1.-front.y)*(back.x+(1.-back.y)*inner.x);
sky*=(1.-front.y)*(1.-back.y)*(1.-inner.y);
vec3 gold=vec3(1.,.79,.57),ink=vec3(.022,.024,.036);
vec3 lines=ink+vec3(.49,.69,.99)*sky+gold*total;
color=vec4(lines,1.);
}
`;var kf=`uniform sampler2D uImage;
uniform bool uFirst;
uniform vec2 uPixel;
layout(location=0) out vec4 color;
vec4 getCol(vec2 p){
vec4 data=texture(uImage,p);
if(!uFirst)return data;
vec3 c=data.rgb;
float b=max(c.r,max(c.g,c.b));
float logExposure=log2(1.+dot(c,vec3(.2126,.7152,.0722)));
return vec4(c*smoothstep(.08,1.42,b)/(1.+b*.018),logExposure);
}
void main(){
vec2 x=vec2(uPixel.x,0),y=vec2(0,uPixel.y);
vec4 c=getCol(uv)*4.+getCol(uv-x)+getCol(uv+x)+getCol(uv-y)+getCol(uv+y);
c+=2.*(getCol(uv-.5*(x+y))+getCol(uv+.5*(x+y))+getCol(uv-.5*(x-y))+getCol(uv+.5*(x-y)));
color=c/16.;
}
`;var Gf=`uniform sampler2D uScene,uB0,uB1,uB2,uB3,uB4,uB5;
uniform float uBloom,uExposure,uFade;
uniform vec2 uFocus;
uniform bool uTrue;
layout(location=0) out vec4 color;
vec3 soft(vec3 x){
return x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
}
vec3 encode(vec3 x){
return mix(12.92*x,1.055*pow(max(x,0.),vec3(1./2.4))-.055,step(.0031308,x));
}
// Reconstruction from the glare pyramid. A four-bilinear B-spline
// keeps the coarsest levels free of square edges through a pan.
vec4 spline(sampler2D image,vec2 coord){
vec2 size=vec2(textureSize(image,0));
vec2 q=coord*size-.5, f=fract(q);
vec2 a=(1.-f)*(1.-f)*(1.-f)/6., d=f*f*f/6.;
vec2 b=(4.-6.*f*f+3.*f*f*f)/6., c=1.-a-b-d;
vec2 g=a+b;
vec2 left=(floor(q)+.5-a/g)/size, right=(floor(q)+1.5+d/(c+d))/size;
return mix(mix(texture(image,right),texture(image,vec2(left.x,right.y)),g.x),
mix(texture(image,vec2(right.x,left.y)),texture(image,left),g.x),g.y);
}
void main(){
vec4 picture=texture(uScene,uv);
vec3 hdr=picture.rgb;
vec2 sceneSize=vec2(textureSize(uScene,0));
float radius=sceneSize.y*.012*mix(uFocus.y,uFocus.x,picture.a);
if(!uTrue && radius>.2) {
vec2 d=vec2(1.,0.);
float weight=1.;
for(int k=0;k<36;k++){
d=rot(2.39996323)*d;
vec4 p=texture(uScene,uv+d*(radius*sqrt((float(k)+.5)/36.))/sceneSize);
float w=1.-uFocus.x*picture.a*(1.-p.a);
hdr+=p.rgb*w;
weight+=w;
}
hdr/=weight;
}
vec4 b2=spline(uB2,uv), b3=spline(uB3,uv), b4=spline(uB4,uv), b5=spline(uB5,uv);
vec3 glare=.039*texture(uB0,uv).rgb+.042*texture(uB1,uv).rgb+.034*b2.rgb
+.029*b3.rgb+.024*b4.rgb+.021*b5.rgb;
vec2 p=uv*2.-1.;
vec3 q=(hdr+uBloom*glare)*uExposure;
vec3 c;
if(uTrue)c=log2(1.+.86*hdr)/12.;
else{
// The local surround raises the adaptation threshold. Treat broad
// areas of a hot disk differently from an isolated point source.
float surround=dot(b4.rgb*.5+b5.rgb*.5,vec3(.2126,.7152,.0722));
float localStops=dot(vec4(b2.a,b3.a,b4.a,b5.a),vec4(.21,.29,.31,.19));
float broad=1.+1.31*pow(max(.0,surround),.81);
float eye=exp2(localStops*.95);
q*=1./max(broad,eye*1.41-.49);
// Adapt to the faint end too. The same monotone response applies
// at every location and time. An unilluminated ray still gives zero.
float dim=2.15/(1.+32.*dot(q,vec3(.2126,.7152,.0722)));
q*=1.+dim/(1.+54.*localStops+13.*surround);
q*=1.-.14*dot(p,p);
float l=dot(q,vec3(.2126,.7152,.0722));
vec3 compressed=q/(1.+.082*q);
c=mix(soft(compressed),q*(soft(vec3(l/(1.+.082*l))).x/max(1.e-8,l)),.41);
c=pow(max(c,0.),vec3(.9));
}
vec3 srgb=encode(c);
float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
srgb+=(noise-.5)*(uTrue?.0039:.0064);
color=vec4(clamp(srgb,0.,1.)*uFade,1.);
}
`;var Oh=Of.replace("// Insert arcade model",Bf),Jv=[46,108,294,132,179,210,224,16400],Pl=class extends gl{chart({F:t,camera:e},i,s){let[r,a,o,l]=this.map.textures,c=Ni(Ke+zf,{...this.u,...Fi({uSkyMap:r,uHit1:a,uHit2:o,uHit3:l})});this.renderer.setSize(i,s,!1),this.bind(t,e,i,s),this.trace(i,s),this.draw(c),c.dispose()}prepare(){this.lastRayKey=null,this.stillKey=null,this.tides=null;let t=this.linear=this.renderer.extensions.has("OES_texture_float_linear"),e=this.u,[i,s,r,a]=this.map.textures;Object.assign(e,Fi({uSkyMap:i,uHit1:s,uHit2:r,uHit3:a,uTrue:!1,uGrid:!1,uPulse:1,uDetail:1,uLayers:5,uLampCount:0,uLampPower:new Float32Array(12),uLampEmission:new Float32Array(12),uLamps:Array.from({length:12},()=>new ne(0,0,0,0)),uScene:null,uExposure:1,uBloom:1,uFade:1,uFocus:new _t,uFirst:!0,uImage:null,uPixel:new _t})),this.spectrum=(t?`#define LINEAR_XYZ
`:"")+Uf,this.pipeline=$r.supported(this)?new $r(this,{spectrum:this.spectrum,field:Nn,ridge:Cl,variable:Rl,sky:El,disk:Oh,tide:Fh}):null,this.light=this.pipeline?.illuminate??Ni([Ke,ir,this.spectrum,Nn,Cl,Rl,El,Oh,Jr,nr,Uh].join(`
`),e);let o={type:ze,filter:Se};return this.baseColor=ve(2,2,o),this.sceneColor=this.baseColor,this.lampColor=ve(2,2,{...o,depthBuffer:!0}),this.bloom=Array.from({length:6},()=>ve(2,2,o)),this.reduce=Ni(Ke+kf,e),this.grade=Ni(Ke+Gf,e),this.still=ve(2,2,{type:li}),e.uStill={value:this.still.texture},this.present=Ni(Ke+`
uniform sampler2D uStill;
layout(location=0) out vec4 pixel;
void main(){pixel=texelFetch(uStill,ivec2(gl_FragCoord.xy),0);}`,e),this.bloom.forEach((l,c)=>e["uB"+c]={value:l.texture}),e.uScene.value=this.sceneColor.texture,this.compilePasses([...this.pipeline?.shaders??[this.light],this.tracer,this.grade,this.reduce,this.present])}async init(t=!1,e=null,i=this.prepare(),s){await new Promise(o=>setTimeout(o,0)),this.firmament=xf(this,t),Object.assign(this.u,this.firmament.uniforms),this.lamp=new Ml(this,t);let r=this.compilePasses([this.lamp.metal.material]);this.pipeline&&e&&this.pipeline.warm(),s?.();let[a]=await Promise.all([e,i,r]);a&&(this.spectrumData=a["spectra.f32"]),this.u.uSpectra.value=gf(this.spectrumData,this.linear)}async compilePasses(t){if(!this.renderer.extensions.has("KHR_parallel_shader_compile"))return;let e=new En;for(let i of t)e.add(new Ye(this.full.geometry,i));await this.renderer.compileAsync(e,this.cam)}initTide({atlas:t,width:e,height:i}){this.stillKey=null;let s=new hn(t,e,i,ke,Re);s.needsUpdate=!0,Object.assign(this.u,Fi({uTissue:s,uBaseDisk:!1})),this.tides=this.pipeline?.tidal()??Ni(["#define TIDAL",Ke,ir,this.spectrum,Nn,Cl,Rl,El,Oh,Fh,Jr,nr,Uh].join(`
`),this.u)}illuminate(t,e){this.pipeline?this.pipeline.draw(t,e):this.draw(t,e)}useMap(t){let[e,i,s,r]=t.textures,a=this.u;a.uSkyMap.value=e,a.uHit1.value=i,a.uHit2.value=s,a.uHit3.value=r}render(t){let{F:e,camera:i,w:s,h:r,step:a=.16,limit:o=164,disk:l=!0,trueLight:c=!1,grid:u=!1,detail:f=1,lamps:h=[],pulse:d=1,exposure:p=1,bloom:x=1,fade:g=1}=t,m=this.u;if(!t.viewport&&(this.renderer.domElement.width!==s||this.renderer.domElement.height!==r)&&this.renderer.setSize(s,r,!1),t.remote){let I=Qi(s/r),O=I?s:Math.floor(s/2),z=I?Math.floor(r/2):r,k={w:O,h:z,step:a,limit:o,detail:f,stride:t.stride};this.render({...t,...k,remote:null,viewport:[0,r-z,O,z]}),this.render({...t.remote,...k,viewport:I?[0,0,s,r-z]:[O,0,s-O,r]});return}let y=t.companion!==!1&&this.lamp.visible(i,s/r,t.companionYaw);m.uTrue.value=c,m.uGrid.value=u,m.uDetail.value=f,m.uLampCount.value=Math.min(12,h.length),m.uLayers.value=f>0?5:3,m.uPulse.value=d,m.uExposure.value=p,m.uBloom.value=x,m.uFade.value=g,m.uFocus.value.set(t.focus??0,t.defocus??0),m.uLamps.value.forEach((I,O)=>{let z=h[O];if(!z){I.set(0,0,0,0);return}I.set(...z.d,z.g),m.uLampEmission.value[O]=(z.em??e.t)-e.t;let k=z.area??(z.n?1.6:Jv[z.index??O]??1);m.uLampPower.value[O]=(z.amp??1)*(c?1:k)/Math.max(z.n?.09:1e-4,z.beam??1)}),y&&this.lamp.capture({...t,disk:l});let T=!!t.tidal;T&&!this.tides&&this.initTide(t.tidal),T&&(m.uBaseDisk.value=l);let _=l||T,A=T?Math.min(.068,a):a,b=T?Math.max(384,o):o;this.bind(e,i,s,r,{step:A,limit:b,disk:_,timed:!0});let v=t.stride??(s*r>45e4?2:1),w=v>1?Math.ceil(s/v)+1:s,P=v>1?Math.ceil(r/v)+1:r;m.uTraceSize.value.set(w,P);let R=[s,r,w,P,e.a,e.r,e.theta,e.psi,...e.u,...e.basis.flat(),i.yaw,i.pitch,i.roll,i.fov,A,b,_].join("|"),N=t.still&&!t.viewport?JSON.stringify([R,e.t,T,l,c,u,f,d,p,x,g,t.focus,t.defocus,y,y&&[t.time,t.companionYaw],m.uLampCount.value,m.uLampPower.value,m.uLampEmission.value,m.uLamps.value]):null;if(N&&this.stillKey===N){this.draw(this.present);return}this.stillKey=null,R!==this.lastRayKey&&(this.trace(w,P),this.lastRayKey=R);let U=y&&s*r<=24e5&&f>0?4:0;this.sceneColor=y?this.lampColor:this.baseColor,m.uScene.value=this.sceneColor.texture,this.sceneColor.samples!==U&&(this.sceneColor.dispose(),this.sceneColor.samples=U),this.sceneColor.setSize(s,r),this.illuminate(T?this.tides:this.light,this.sceneColor),y&&this.lamp.draw(t),N?(this.still.setSize(s,r),this.finish(s,r,null,this.still),this.stillKey=N,this.draw(this.present)):this.finish(s,r,t.viewport)}finish(t,e,i,s=null){let r=this.u;if(!r.uTrue.value){let a=this.sceneColor;for(let o of this.bloom)o.setSize(Math.max(2,a.width>>1),Math.max(2,a.height>>1)),r.uPixel.value.set(1.35/a.width,1.35/a.height),r.uImage.value=a.texture,r.uFirst.value=a===this.sceneColor,this.draw(this.reduce,o),a=o}if(i){let a=this.renderer;a.setRenderTarget(null),a.setViewport(...i),a.setScissor(...i),a.setScissorTest(!0),this.draw(this.grade),a.setScissorTest(!1),a.setViewport(0,0,a.domElement.width,a.domElement.height)}else this.draw(this.grade,s)}};var Bh=[[0,52,90,-19.7],[13,52,90,-17.7],[17,52,90,-14.3],[22,52,90,-10.67],[25,52,90,-9.46],[28,52,90,-9.2],[31,52,90,-8.94],[36,52,90,-5.28],[43,52,90,-3.12],[70,52,90,-3.12],[90,45.5,88.1,9.6],[103,41,87.3,17],[132,41,87.3,17],[146,32,83.2,12.9],[161,19.2,81,6.3],[177,12.8,85.13,3.2],[188,10.9,86.8,-.52],[199,9.7,85.83,-5.81],[211,8.81,82,-8.55],[220,We.r,80,We.psi/Ct]],zh=ci(),kh=ps().u[3],Il=Ph.tau-We.tau,qf=We.t-Il*kh,Xf=.59,$v=qf-Xf*56,ra=(n,t)=>{let e=zt(n/t,0,1);return t*e**3*(1-.5*e)+Math.max(0,n-t)},Hf=n=>$v+(n-220)*1.58+1.37*(ra(n-69,6)-ra(n-148,12)-82),Vf=n=>{let[t,e,i]=Je(Bh,n);if(n>86&&n<148){let r=we(Math.min(n-86,148-n)/6);for(let a of[-3,-2,-1,1,2,3]){let o=[0,.226,.109,.035][Math.abs(a)]*r,l=Je(Bh,n),c=Je(Bh,n+a);t+=(c[0]-l[0])*o,e+=(c[1]-l[1])*o,i+=(c[2]-l[2])*o}}let s=Hf(n);return n<70&&(s=Hf(70)+(n-70)*.124+4.46*(i+3.12)+2.2*(ra(n-31,10)-ra(39,10))+1.8*(n-ra(n,12)-6)),{r:t,theta:e*Ct,psi:i*Ct,a:pe,t:s}};function Wf(n){if(n<220){let t=Vf(n),e=oe(t),i=a=>{let o=Vf(a);return[...gh(o.r,o.theta,o.psi,o.a),o.t]},s=qt(i(n+.001),i(n-.001),-1),r=-e.m.inner(s,s);if(!(r>0))throw Error("Exterior camera exceeded light speed at "+n);return _i(e,Ln(e,de(s,1/Math.sqrt(r))))}if(n<276)return ps(qf+Xf*(n-276));if(n<290){let t=(n-276)/14,e=zh.atTime(We.tau+Il*t*t);e.t-=Il*kh*(1-t)**2;let i=oe(e),s=qt(de(i.u,t),[0,0,0,kh],1-t),r=de(s,1/Math.sqrt(-i.m.inner(s,s)));return _i(i,Ln(i,r))}return oe(zh.atTime(Qv(n)))}function Qv(n){if(n>=360)return(n-420)/kt;let t=70,e=(n-290)/t,i=Ph.tau,s=-60/kt,r=Il*2/14*t,a=t/kt;return i+(s-i)*e**3*(10-15*e+6*e*e)+r*e*(1-e)**3*(1+3*e)-a*e**3*(1-e)*(1+3*(1-e))}var Ll=46.8;function t2(n){return Je([[660,15.8],[662,16.4],[670,21.2],[678,26.9],[686,32.3],[690,34.75],[693,36.65],[704,40.5],[720,41.23]],n)[0]}var e2=[[0,-87,2,14,-7],[4,-86.72,3.7,15.8,-5],[10,-85.8,3.6,29,-2],[14,-69,1.6,48,0],[19,6,.3,48,0],[22,11,0,44,0],[28,12.12,0,42.5,0],[34,12.1,0,48,0],[39,9.5,-1,58,-1],[44,52,1,70,-3],[51,150,9,57,-2],[55,170.1,14.2,21,-.5],[58.7,172.8,14.74,10.9,0],[60.2,173.11,14.77,11.1,0],[62.5,175.1,13.96,17,0],[66,185.963998,10.114174,38,0],[69,185.963998,10.114174,38,0],[72,194,10.25,51,0],[81,292,5,65,-1],[90,359,1,48,-4],[103,362.15,.5,28.6,-10],[115,362.1,.5,27.1,-12],[131,362.05,.5,26.9,-12.3],[141,357,.6,31,-5],[150,356,0,34,7],[160,345,-2,44,1],[166,331,-11,48,-2],[172,330,-19.5,50,-4],[179,323,-22,37,-6],[184,329,-23,34,-6],[188,336,-17,40,-6],[194,352,-5,51,-6],[205,372,6,67,3],[215,373,4,64,2],[220,367,0,55,1],[228,354,0,36,0],[238,358,1,32,0],[247,363,1,39,0],[253,369,2,47,0],[258,348,3,65,0],[266,273,2,86,0],[274,249,-3.2,84,0],[285,280,-2,87,0],[290,293,-2,79,0],[300,301,-.5,76,0],[313,314,0,73,0],[325,339,3,75,-3],[336,357,1,87,-7],[350,364,2,103,-8],[360,357,1,109,-6]],i2=[[490,182,1,52,0],[496,180,.5,51,0],[506,194,6,48,2],[518,212,10,55,3],[529,229,11,57,4],[540,248,8,60,2],[552,272,5,49,0],[561,274.4,3.6,27,0],[568,274.8,-5.75,13,0],[573,274.66,-5.9,12.4,0],[582,288,3.5,49,-2],[591,309,6,73,-6],[604,340,3,89,-7],[615,364,1,105,-5],[627,371,2,106,-4],[643,375,4,111,-1],[651,378,4,115,0],[660,375,4,117,0]],n2=[[660,-14.4,.8,39,.8],[664,-12,.4,34,1],[670,-7,-.5,28,1],[677,.25,-.35,23,1],[681,6.6,.31,16,0],[685,14.36,1.41,9.4,0],[688,17.15,2.17,5.5,0],[690,18.77,2.79,5.5,0],[692.5,20.86,3.83,5.5,0],[696,30,5.1,16,0],[700,57,5.6,39,1],[705,112,5.4,58,2],[710,166,1.8,41,0],[713,179.900044,.311509,34.052851,-.124571],[720,179.900044,.311509,34.052851,-.124571]];function Yf(n,t){if(n>=660)return Vt(...Je(n2,n));if(n<360){let e=Je(e2,n);return n>70&&(e[0]-=360),Vt(...e)}return Vt(...Je(t.concat(i2),n))}function jf(n,t,e){let i,s,r,a,o,l,c;if(e<290){if(i=Wf(e),s=di(t.approach,e)?.lamps??[],e>=220&&e<=276){let u=i.t-We.t+Ll,f=di(t.station,u)?.lamps[7];if(f){l=f.proper*4.75;let h=(.5+.5*Math.cos(2*Math.PI*l))**8;s.push({...f,previous:!0,em:f.em-Ll,area:9260,amp:we((f.proper+4.928)/.49)*(.28+h)})}}r=290-e,c="UNTIL RELEASE"}else if(e<660){i=Wf(e);let u=di(n,i.tau);s=u?.lamps??[],a=u?.pg,o=u?.phase*kt,r=(zh.duration-i.tau)*kt}else{let u=t2(e);i=ps(We.t+u),s=di(t.station,u)?.lamps??[],a=i.u[3],o=a*(e-660),r=720-e,c="TO END"}if(e<360){let u=di(n,-60/kt),f=Math.min(1,(360-e)/70);a=u.pg+(1-u.pg)*we(f),o=u.phase*kt+(e-360)+(1-u.pg)*70*(f-f*f*f+.5*f*f*f*f)}return{F:i,lamps:s,left:r,pg:a,phase:o,clock:c,beat8:l}}function Gh(n){return{companion:n<660,companionYaw:-64*Ct*we((n-185)/35)*(1-we((n-291)/54)),focus:n<13.6?1-we((n-8.9)/4.7):0,defocus:we((n-9.2)/4.8)*(1-we((n-14.4)/5.6)),fade:n<660?we(n/2.85):we((n-661.15)/1.25)*(1-we((n-717.5)/2.5))}}var aa={r:45,theta:59,psi:60,rows:[[12,-38.4461067,-7.748043,28.9898199,1.0816221,-35.2980074],[12.5,-38.4181223,-7.7812806,28.9612775,1.0816917,-34.748825],[13,-38.3896494,-7.8145182,28.932485,1.0817588,-34.1995884],[13.5,-38.3606852,-7.8477552,28.9034418,1.0818234,-33.6502986],[14,-38.3312266,-7.880991,28.8741477,1.0818853,-33.1009565],[14.5,-38.3012705,-7.914225,28.8446022,1.0819446,-32.551563],[15,-38.2708141,-7.9474565,28.8148049,1.0820012,-32.0021192],[15.5,-38.2398542,-7.980685,28.7847554,1.0820551,-31.4526262],[16,-38.2083877,-8.0139098,28.7544534,1.0821063,-30.9030849],[16.5,-38.1764115,-8.0471302,28.7238983,1.0821546,-30.3534964],[17,-38.1439224,-8.0803455,28.6930899,1.0822002,-29.8038617],[17.5,-38.1109174,-8.1135551,28.6620277,1.0822429,-29.254182],[18,-38.0773933,-8.1467582,28.6307113,1.0822827,-28.7044583],[18.5,-38.0433468,-8.1799543,28.5991402,1.0823195,-28.1546918],[19,-38.0087747,-8.2131424,28.5673142,1.0823534,-27.6048836],[19.5,-37.9736737,-8.2463219,28.5352327,1.0823842,-27.0550348],[20,-37.9380406,-8.279492,28.5028955,1.0824121,-26.5051467],[20.5,-37.9018721,-8.3126519,28.4703019,1.0824368,-25.9552204],[21,-37.8651649,-8.3458009,28.4374517,1.0824583,-25.4052571],[21.5,-37.8279155,-8.3789382,28.4043445,1.0824767,-24.8552581],[22,-37.7901207,-8.4120628,28.3709798,1.0824919,-24.3052246],[22.5,-37.751777,-8.4451741,28.3373571,1.0825038,-23.7551579],[23,-37.7128811,-8.4782711,28.3034762,1.0825124,-23.2050592],[23.5,-37.6734293,-8.5113529,28.2693365,1.0825177,-22.6549299],[24,-37.6334184,-8.5444187,28.2349376,1.0825195,-22.1047713],[24.5,-37.5928448,-8.5774676,28.2002792,1.0825179,-21.5545848],[25,-37.5517049,-8.6104986,28.1653608,1.0825128,-21.0043716],[25.5,-37.5099953,-8.6435109,28.130182,1.0825042,-20.4541333],[26,-37.4677123,-8.6765034,28.0947424,1.082492,-19.9038712],[26.5,-37.4248524,-8.7094751,28.0590415,1.0824762,-19.3535867],[27,-37.381412,-8.7424252,28.0230789,1.0824567,-18.8032814],[27.5,-37.3373873,-8.7753525,27.9868542,1.0824335,-18.2529566],[28,-37.2927749,-8.808256,27.950367,1.0824065,-17.7026139],[28.5,-37.2475709,-8.8411347,27.9136168,1.0823757,-17.1522549],[29,-37.2017717,-8.8739876,27.8766033,1.082341,-16.6018809],[29.5,-37.1553734,-8.9068134,27.8393259,1.0823023,-16.0514937],[30,-37.1083725,-8.9396111,27.8017844,1.0822597,-15.5010949],[30.5,-37.060765,-8.9723796,27.7639782,1.0822131,-14.9506859],[31,-37.0125473,-9.0051177,27.7259069,1.0821623,-14.4002686],[31.5,-36.9637153,-9.0378243,27.6875701,1.0821075,-13.8498445],[32,-36.9142654,-9.070498,27.6489673,1.0820484,-13.2994153],[32.5,-36.8641936,-9.1031378,27.6100982,1.0819851,-12.7489828],[33,-36.8134961,-9.1357424,27.5709624,1.0819175,-12.1985486],[33.5,-36.7621689,-9.1683104,27.5315593,1.0818455,-11.6481147],[34,-36.710208,-9.2008406,27.4918886,1.0817691,-11.0976827],[34.5,-36.6576096,-9.2333318,27.4519498,1.0816882,-10.5472544],[35,-36.6043696,-9.2657825,27.4117425,1.0816028,-9.9968318],[35.5,-36.5504841,-9.2981914,27.3712663,1.0815128,-9.4464168],[36,-36.4959489,-9.3305571,27.3305208,1.0814181,-8.8960111],[36.5,-36.4407601,-9.3628782,27.2895055,1.0813187,-8.3456167],[37,-36.3849136,-9.3951532,27.24822,1.0812145,-7.7952357],[37.5,-36.3284053,-9.4273808,27.2066639,1.0811055,-7.24487],[38,-36.2712311,-9.4595593,27.1648368,1.0809915,-6.6945215],[38.5,-36.2133869,-9.4916874,27.1227382,1.0808726,-6.1441924],[39,-36.1548685,-9.5237634,27.0803677,1.0807487,-5.5938848],[39.5,-36.0956717,-9.5557857,27.037725,1.0806196,-5.0436007],[40,-36.0357924,-9.5877529,26.9948095,1.0804854,-4.4933423],[40.5,-35.9752264,-9.6196632,26.9516208,1.080346,-3.9431117],[41,-35.9139694,-9.6515149,26.9081587,1.0802012,-3.3929112],[41.5,-35.8520173,-9.6833065,26.8644225,1.0800511,-2.8427429],[42,-35.7893656,-9.7150362,26.8204119,1.0798955,-2.2926092],[42.5,-35.7260103,-9.7467022,26.7761266,1.0797344,-1.7425124],[43,-35.6619469,-9.7783028,26.731566,1.0795677,-1.1924547],[43.5,-35.5971712,-9.8098362,26.6867298,1.0793954,-.6424385],[44,-35.5316789,-9.8413005,26.6416176,1.0792173,-.0924663],[44.5,-35.4654656,-9.8726939,26.596229,1.0790334,.4574595],[45,-35.398527,-9.9040145,26.5505635,1.0788436,1.0073366],[45.5,-35.3308587,-9.9352603,26.5046207,1.0786479,1.5571622],[46,-35.2624564,-9.9664293,26.4584003,1.0784461,2.1069341],[46.5,-35.1933156,-9.9975196,26.4119018,1.0782382,2.6566495],[47,-35.123432,-10.0285292,26.3651249,1.0780242,3.2063058],[47.5,-35.0528011,-10.059456,26.3180692,1.0778038,3.7559005],[48,-34.9814185,-10.0902978,26.2707342,1.0775771,4.3054307],[48.5,-34.9092799,-10.1210525,26.2231196,1.077344,4.8548939],[49,-34.8363807,-10.151718,26.175225,1.0771044,5.4042873],[49.5,-34.7627165,-10.1822921,26.1270499,1.0768582,5.953608],[50,-34.6882829,-10.2127725,26.0785942,1.0766052,6.5028532],[50.5,-34.6130754,-10.2431569,26.0298572,1.0763456,7.0520201],[51,-34.5370895,-10.2734431,25.9808387,1.076079,7.6011058],[51.5,-34.4603208,-10.3036286,25.9315383,1.0758056,8.1501072],[52,-34.3827648,-10.3337111,25.8819557,1.0755251,8.6990214],[52.5,-34.304417,-10.3636881,25.8320904,1.0752375,9.2478454],[53,-34.2252729,-10.3935571,25.7819421,1.0749426,9.7965761],[53.5,-34.1453282,-10.4233157,25.7315105,1.0746405,10.3452103],[54,-34.0645782,-10.4529614,25.6807951,1.074331,10.893745],[54.5,-33.9830185,-10.4824914,25.6297957,1.0740141,11.4421769],[55,-33.9006446,-10.5119032,25.5785119,1.0736895,11.9905027],[55.5,-33.8174522,-10.5411941,25.5269433,1.0733573,12.5387193],[56,-33.7334366,-10.5703613,25.4750897,1.0730174,13.0868232],[56.5,-33.6485934,-10.5994022,25.4229506,1.0726696,13.634811],[57,-33.5629183,-10.628314,25.3705258,1.0723138,14.1826795],[57.5,-33.4764066,-10.6570937,25.317815,1.07195,14.730425],[58,-33.3890541,-10.6857385,25.2648177,1.071578,15.278044],[58.5,-33.3008563,-10.7142454,25.2115338,1.0711978,15.8255331],[59,-33.2118087,-10.7426116,25.1579628,1.0708092,16.3728886],[59.5,-33.121907,-10.7708338,25.1041046,1.0704122,16.9201069],[60,-33.0311468,-10.7989092,25.0499588,1.0700066,17.4671842],[60.5,-32.9395237,-10.8268346,24.995525,1.0695924,18.0141169],[61,-32.8470334,-10.8546068,24.9408032,1.0691694,18.560901],[61.5,-32.7536715,-10.8822226,24.8857928,1.0687376,19.1075329],[62,-32.6594338,-10.9096788,24.8304938,1.0682967,19.6540085],[62.5,-32.5643159,-10.936972,24.7749057,1.0678468,20.2003239],[63,-32.4683137,-10.964099,24.7190285,1.0673877,20.7464752],[63.5,-32.3714228,-10.9910563,24.6628617,1.0669193,21.2924583],[64,-32.2736391,-11.0178405,24.6064052,1.0664415,21.8382691],[64.5,-32.1749584,-11.044448,24.5496587,1.0659542,22.3839034],[65,-32.0753765,-11.0708754,24.492622,1.0654573,22.9293571],[65.5,-31.9748894,-11.0971191,24.435295,1.0649506,23.4746259],[66,-31.8734929,-11.1231754,24.3776772,1.064434,24.0197055],[66.5,-31.7711831,-11.1490406,24.3197687,1.0639075,24.5645915],[67,-31.667956,-11.174711,24.2615691,1.0633709,25.1092795],[67.5,-31.5638076,-11.2001828,24.2030782,1.0628241,25.6537651],[68,-31.4587339,-11.2254521,24.144296,1.062267,26.1980438],[68.5,-31.3527312,-11.2505151,24.0852222,1.0616994,26.7421109],[69,-31.2457956,-11.2753679,24.0258567,1.0611213,27.2859619],[69.5,-31.1379234,-11.3000063,23.9661992,1.0605325,27.829592],[70,-31.0291108,-11.3244264,23.9062498,1.0599329,28.3729966],[70.5,-30.9193543,-11.348624,23.8460081,1.0593224,28.9161707],[71,-30.8086501,-11.3725951,23.7854742,1.0587008,29.4591097],[71.5,-30.6969948,-11.3963354,23.7246479,1.0580681,30.0018084],[72,-30.584385,-11.4198406,23.6635291,1.0574241,30.5442621],[72.5,-30.4708171,-11.4431065,23.6021176,1.0567687,31.0864656],[73,-30.3562879,-11.4661287,23.5404135,1.0561018,31.6284139],[73.5,-30.2407941,-11.4889027,23.4784166,1.0554232,32.1701018],[74,-30.1243325,-11.5114241,23.416127,1.0547328,32.7115241],[74.5,-30.0069,-11.5336884,23.3535444,1.0540305,33.2526756],[75,-29.8884936,-11.5556909,23.290669,1.0533162,33.793551],[75.5,-29.7691103,-11.5774272,23.2275007,1.0525897,34.3341448],[76,-29.6487472,-11.5988924,23.1640394,1.0518508,34.8744516],[76.5,-29.5274016,-11.6200819,23.1002852,1.0510996,35.414466],[77,-29.4050707,-11.6409908,23.0362381,1.0503358,35.9541823],[77.5,-29.281752,-11.6616144,22.9718981,1.0495593,36.493595],[78,-29.1574429,-11.6819477,22.9072653,1.04877,37.0326983],[78.5,-29.0321411,-11.7019858,22.8423396,1.0479678,37.5714866],[79,-28.9058443,-11.7217238,22.7771213,1.0471524,38.1099539],[79.5,-28.7785503,-11.7411564,22.7116103,1.0463239,38.6480945],[80,-28.650257,-11.7602788,22.6458068,1.045482,39.1859024],[80.5,-28.5209624,-11.7790857,22.5797108,1.0446266,39.7233717],[81,-28.3906646,-11.7975718,22.5133225,1.0437576,40.2604962],[81.5,-28.2593621,-11.8157321,22.4466421,1.0428748,40.7972698],[82,-28.127053,-11.8335611,22.3796696,1.0419781,41.3336865],[82.5,-27.993736,-11.8510535,22.3124053,1.0410675,41.8697399],[83,-27.8594098,-11.8682039,22.2448494,1.0401427,42.4054237],[83.5,-27.724073,-11.885007,22.177002,1.0392035,42.9407315],[84,-27.5877246,-11.9014571,22.1088633,1.03825,43.4756571],[84.5,-27.4503637,-11.9175487,22.0404337,1.0372819,44.0101937],[85,-27.3119894,-11.9332763,21.9717134,1.0362991,44.544335],[85.5,-27.1726012,-11.9486342,21.9027026,1.0353015,45.0780742],[86,-27.0321986,-11.9636168,21.8334016,1.0342889,45.6114048],[86.5,-26.8907811,-11.9782183,21.7638108,1.0332612,46.1443199],[87,-26.7483486,-11.992433,21.6939304,1.0322182,46.6768127],[87.5,-26.6049011,-12.0062551,21.6237608,1.0311599,47.2088764],[88,-26.4604388,-12.0196786,21.5533024,1.0300861,47.7405041],[88.5,-26.3149619,-12.0326978,21.4825556,1.0289966,48.2716887],[89,-26.168471,-12.0453067,21.4115207,1.0278913,48.8024232],[89.5,-26.0209668,-12.0574993,21.3401981,1.0267701,49.3327005],[90,-25.87245,-12.0692697,21.2685884,1.0256329,49.8625134],[90.5,-25.7229217,-12.0806117,21.196692,1.0244795,50.3918546],[91,-25.5723833,-12.0915194,21.1245094,1.0233097,50.9207169],[91.5,-25.420836,-12.1019866,21.052041,1.0221235,51.4490929],[92,-25.2682815,-12.1120072,20.9792874,1.0209207,51.9769751],[92.5,-25.1147217,-12.1215751,20.9062492,1.0197012,52.5043561],[93,-24.9601585,-12.130684,20.8329268,1.0184648,53.0312283],[93.5,-24.8045942,-12.1393276,20.759321,1.0172115,53.5575842],[94,-24.6480313,-12.1474999,20.6854323,1.015941,54.083416],[94.5,-24.4904725,-12.1551944,20.6112613,1.0146533,54.6087159],[95,-24.3319205,-12.162405,20.5368087,1.0133482,55.1334763],[95.5,-24.1723786,-12.1691252,20.4620753,1.0120256,55.6576893],[96,-24.0118501,-12.1753488,20.3870616,1.0106853,56.181347],[96.5,-23.8503385,-12.1810694,20.3117685,1.0093273,56.7044414],[97,-23.6878477,-12.1862807,20.2361966,1.0079515,57.2269644],[97.5,-23.5243817,-12.1909762,20.1603468,1.0065575,57.7489081],[98,-23.3599449,-12.1951496,20.0842199,1.0051455,58.2702642],[98.5,-23.1945417,-12.1987945,20.0078167,1.0037152,58.7910246],[99,-23.0281769,-12.2019045,19.931138,1.0022665,59.3111811],[99.5,-22.8608556,-12.2044731,19.8541848,1.0007993,59.8307253],[100,-22.6925832,-12.2064941,19.7769579,.9993135,60.3496489],[100.5,-22.5233651,-12.2079609,19.6994583,.9978089,60.8679435],[101,-22.3532071,-12.2088672,19.621687,.9962854,61.3856006],[101.5,-22.1821155,-12.2092065,19.5436449,.994743,61.9026117],[102,-22.0100965,-12.2089725,19.465333,.9931815,62.4189682],[102.5,-21.8371568,-12.2081588,19.3867524,.9916007,62.9346616],[103,-21.6633032,-12.2067591,19.3079042,.9900007,63.4496832],[103.5,-21.4885431,-12.2047669,19.2287895,.9883811,63.9640242],[104,-21.3128839,-12.202176,19.1494094,.9867421,64.4776759],[104.5,-21.1363332,-12.19898,19.069765,.9850834,64.9906296],[105,-20.9588993,-12.1951726,18.9898576,.9834049,65.5028762],[105.5,-20.7805904,-12.1907477,18.9096883,.9817066,66.014407],[106,-20.6014151,-12.1856988,18.8292585,.9799883,66.525213],[106.5,-20.4213824,-12.1800199,18.7485694,.9782499,67.0352853],[107,-20.2405015,-12.1737049,18.6676222,.9764913,67.5446147],[107.5,-20.058782,-12.1667474,18.5864185,.9747125,68.0531922],[108,-19.8762336,-12.1591415,18.5049595,.9729133,68.5610087],[108.5,-19.6928665,-12.1508812,18.4232466,.9710936,69.0680551],[109,-19.5086912,-12.1419604,18.3412812,.9692534,69.5743222],[109.5,-19.3237183,-12.1323732,18.259065,.9673926,70.0798007],[110,-19.1379589,-12.1221137,18.1765993,.9655109,70.5844813],[110.5,-18.9514244,-12.1111761,18.0938856,.9636085,71.0883549],[111,-18.7641265,-12.0995546,18.0109257,.9616851,71.591412],[111.5,-18.5760771,-12.0872435,17.927721,.9597408,72.0936432],[112,-18.3872885,-12.0742371,17.8442732,.9577754,72.5950392],[112.5,-18.1977734,-12.0605299,17.760584,.9557888,73.0955906],[113,-18.0075447,-12.0461165,17.6766552,.9537809,73.5952878],[113.5,-17.8166155,-12.0309912,17.5924883,.9517518,74.0941215],[114,-17.6249996,-12.015149,17.5080853,.9497012,74.592082],[114.5,-17.4327106,-11.9985843,17.423448,.9476292,75.0891598],[115,-17.2397629,-11.9812922,17.3385782,.9455357,75.5853454],[115.5,-17.0461709,-11.9632675,17.2534778,.9434205,76.0806292],[116,-16.8519494,-11.9445051,17.1681487,.9412837,76.5750015],[116.5,-16.6571136,-11.9250003,17.0825929,.9391251,77.0684528],[117,-16.4616788,-11.9047483,16.9968125,.9369447,77.5609732],[117.5,-16.2656609,-11.8837442,16.9108094,.9347425,78.0525533],[118,-16.069076,-11.8619836,16.8245858,.9325183,78.5431832],[118.5,-15.8719403,-11.839462,16.7381438,.9302722,79.0328533],[119,-15.6742706,-11.8161749,16.6514856,.928004,79.5215538],[119.5,-15.4760839,-11.7921182,16.5646134,.9257138,80.009275],[120,-15.2773975,-11.7672877,16.4775294,.9234013,80.4960071],[120.5,-15.0782289,-11.7416794,16.3902359,.9210667,80.9817403],[121,-14.878596,-11.7152894,16.3027353,.9187099,81.4664649],[121.5,-14.6785172,-11.6881139,16.2150299,.9163307,81.9501711],[122,-14.4780108,-11.6601493,16.1271222,.9139292,82.432849],[122.5,-14.2770957,-11.6313922,16.0390147,.9115054,82.9144889],[123,-14.0757909,-11.601839,15.9507099,.9090591,83.3950808],[123.5,-13.8741158,-11.5714866,15.8622103,.9065903,83.8746151],[124,-13.67209,-11.540332,15.7735185,.904099,84.3530818],[124.5,-13.4697336,-11.5083721,15.6846372,.9015852,84.8304711],[125,-13.2670667,-11.4756042,15.5955692,.8990488,85.3067732],[125.5,-13.0641099,-11.4420256,15.5063171,.8964898,85.7819783],[126,-12.8608838,-11.4076337,15.4168838,.8939081,86.2560764],[126.5,-12.6574095,-11.3724264,15.3272721,.8913038,86.7290577],[127,-12.4537083,-11.3364013,15.2374849,.8886767,87.2009125],[127.5,-12.2498018,-11.2995564,15.1475252,.8860268,87.6716308],[128,-12.0457117,-11.2618899,15.057396,.8833542,88.1412028],[128.5,-11.8414602,-11.2233999,14.9671004,.8806588,88.6096186],[129,-11.6370695,-11.1840851,14.8766414,.8779405,89.0768685],[129.5,-11.4325622,-11.1439439,14.7860223,.8751993,89.5429426],[130,-11.2279611,-11.1029751,14.6952462,.8724353,90.0078311],[130.5,-11.0232891,-11.0611778,14.6043165,.8696483,90.4715241],[131,-10.8185696,-11.0185509,14.5132366,.8668384,90.9340118],[131.5,-10.6138259,-10.9750938,14.4220097,.8640055,91.3952845],[132,-10.4090819,-10.9308059,14.3306394,.8611496,91.8553324],[132.5,-10.2043613,-10.8856868,14.2391292,.8582707,92.3141455],[133,-9.9996882,-10.8397364,14.1474827,.8553687,92.7717143],[133.5,-9.795087,-10.7929545,14.0557036,.8524437,93.2280288],[134,-9.5905822,-10.7453414,13.9637955,.8494955,93.6830794],[134.5,-9.3861985,-10.6968974,13.8717623,.8465242,94.1368563],[135,-9.1819606,-10.6476229,13.7796077,.8435298,94.5893497],[135.5,-8.9778937,-10.5975186,13.6873358,.8405122,95.0405499],[136,-8.7740229,-10.5465854,13.5949506,.8374714,95.4904473],[136.5,-8.5703737,-10.4948243,13.502456,.8344073,95.9390321],[137,-8.3669716,-10.4422365,13.4098562,.83132,96.3862945],[137.5,-8.1638424,-10.3888234,13.3171554,.8282095,96.832225],[138,-7.9610117,-10.3345865,13.224358,.8250756,97.2768139],[138.5,-7.7585057,-10.2795276,13.1314683,.8219184,97.7200516],[139,-7.5563505,-10.2236486,13.0384907,.8187378,98.1619283],[139.5,-7.3545724,-10.1669515,12.9454297,.8155338,98.6024345],[140,-7.1531976,-10.1094387,12.8522901,.8123065,99.0415605],[140.5,-6.9522529,-10.0511125,12.7590764,.8090556,99.4792968],[141,-6.7517646,-9.9919756,12.6657935,.8057813,99.9156339],[141.5,-6.5517597,-9.9320307,12.5724462,.8024835,100.350562],[142,-6.3522649,-9.8712809,12.4790395,.7991622,100.7840718],[142.5,-6.1533071,-9.8097292,12.3855785,.7958172,101.2161535],[143,-5.9549135,-9.7473789,12.2920683,.7924487,101.6467979],[143.5,-5.757111,-9.6842335,12.1985141,.7890565,102.0759952],[144,-5.5599269,-9.6202967,12.1049214,.7856406,102.5037361],[144.5,-5.3633884,-9.5555722,12.0112955,.782201,102.9300111],[145,-5.1675229,-9.490064,11.917642,.7787377,103.3548107],[145.5,-4.9723578,-9.4237762,11.8239665,.7752505,103.7781255],[146,-4.7779204,-9.3567132,11.7302749,.7717396,104.1999461],[146.5,-4.5842384,-9.2888793,11.636573,.7682047,104.6202631],[147,-4.3913392,-9.2202792,11.5428669,.764646,105.039067],[147.5,-4.1992504,-9.1509176,11.4491625,.7610632,105.4563486],[148,-4.0079996,-9.0807995,11.3554661,.7574565,105.8720984],[148.5,-3.8176146,-9.00993,11.2617842,.7538258,106.2863072],[149,-3.6281229,-8.9383141,11.1681231,.7501709,106.6989656],[149.5,-3.4395523,-8.8659574,11.0744894,.746492,107.1100643],[150,-3.2519304,-8.7928654,10.9808899,.7427889,107.5195941],[150.5,-3.065285,-8.7190436,10.8873314,.7390615,107.9275458],[151,-2.8796437,-8.6444979,10.7938209,.7353099,108.33391],[151.5,-2.6950344,-8.5692342,10.7003656,.731534,108.7386776],[152,-2.5114846,-8.4932587,10.6069726,.7277338,109.1418394],[152.5,-2.3290221,-8.4165774,10.5136495,.7239092,109.5433863],[153,-2.1476745,-8.3391968,10.4204037,.7200601,109.9433091],[153.5,-1.9674695,-8.2611233,10.327243,.7161867,110.3415987],[154,-1.7884346,-8.1823635,10.2341752,.7122887,110.7382461],[154.5,-1.6105974,-8.1029241,10.1412083,.7083662,111.1332422],[155,-1.4339855,-8.0228119,10.0483505,.7044191,111.526578],[155.5,-1.2586263,-7.9420339,9.9556101,.7004474,111.9182445],[156,-1.0845472,-7.8605972,9.8629955,.6964512,112.3082329],[156.5,-.9117755,-7.7785089,9.7705155,.6924302,112.6965341],[157,-.7403385,-7.6957763,9.6781788,.6883847,113.0831394],[157.5,-.5702634,-7.6124068,9.5859944,.6843144,113.4680399],[158,-.4015774,-7.5284078,9.4939715,.6802195,113.8512269],[158.5,-.2343073,-7.4437869,9.4021193,.6760998,114.2326917],[159,-.0684802,-7.3585519,9.3104475,.6719555,114.6124256],[159.5,.0958773,-7.2727103,9.2189657,.6677865,114.9904201],[160,.2587383,-7.1862701,9.1276837,.6635928,115.3666665],[160.5,.4200765,-7.0992392,9.0366116,.6593744,115.7411564],[161,.5798653,-7.0116256,8.9457596,.6551314,116.1138815],[161.5,.7380786,-6.9234372,8.8551381,.6508639,116.4848334],[162,.8946902,-6.8346822,8.7647578,.6465718,116.8540038],[162.5,1.0496743,-6.7453688,8.6746295,.6422552,117.2213847],[163,1.2030051,-6.6555051,8.584764,.6379142,117.586968],[163.5,1.3546572,-6.5650994,8.4951726,.6335489,117.9507457],[164,1.5046052,-6.47416,8.4058667,.6291594,118.3127099],[164.5,1.652824,-6.3826952,8.3168577,.6247457,118.672853],[165,1.7992889,-6.2907132,8.2281575,.620308,119.0311673],[165.5,1.9439752,-6.1982224,8.1397779,.6158464,119.3876454],[166,2.0868588,-6.1052311,8.0517311,.6113612,119.7422799],[166.5,2.2279156,-6.0117476,7.9640294,.6068523,120.0950636],[167,2.367122,-5.9177801,7.8766852,.6023202,120.4459894],[167.5,2.5044546,-5.8233368,7.7897113,.5977648,120.7950506],[168,2.6398906,-5.7284259,7.7031205,.5931866,121.1422403],[168.5,2.7734074,-5.6330554,7.6169257,.5885857,121.4875521],[169,2.9049828,-5.5372333,7.5311402,.5839624,121.8309797],[169.5,3.0345951,-5.4409674,7.4457774,.579317,122.1725169],[170,3.1622232,-5.3442655,7.3608507,.5746498,122.512158],[170.5,3.2878462,-5.247135,7.2763739,.5699613,122.8498971],[171,3.411444,-5.1495833,7.1923607,.5652516,123.185729],[171.5,3.5329968,-5.0516175,7.1088252,.5605214,123.5196484],[172,3.6524857,-4.9532445,7.0257813,.5557709,123.8516505],[172.5,3.7698921,-4.8544708,6.9432434,.5510007,124.1817308],[173,3.8851983,-4.7553026,6.8612258,.5462113,124.5098849],[173.5,3.9983872,-4.6557459,6.7797429,.5414032,124.8361089],[174,4.1094423,-4.555806,6.6988091,.5365769,125.1603991],[174.5,4.2183481,-4.4554878,6.6184392,.5317332,125.4827524],[175,4.3250897,-4.3547959,6.5386478,.5268726,125.8031657],[175.5,4.4296531,-4.253734,6.4594495,.5219957,126.1216366],[176,4.5320252,-4.1523053,6.3808591,.5171035,126.4381629],[176.5,4.6321938,-4.0505121,6.3028914,.5121965,126.752743],[177,4.7301476,-3.9483562,6.2255612,.5072756,127.0653755],[177.5,4.8258761,-3.8458382,6.148883,.5023418,127.3760597],[178,4.9193702,-3.7429577,6.0728717,.4973957,127.6847952],[178.5,5.0106214,-3.6397134,5.9975419,.4924385,127.9915822],[179,5.0996225,-3.5361024,5.922908,.4874712,128.2964214],[179.5,5.1863672,-3.4321209,5.8489845,.4824947,128.599314],[180,5.2708503,-3.3277631,5.7757857,.4775101,128.9002617],[180.5,5.3530678,-3.2230219,5.7033256,.4725187,129.1992668],[181,5.4330164,-3.1178882,5.6316183,.4675216,129.4963325],[181.5,5.5106941,-3.012351,5.5606774,.4625202,129.7914621],[182,5.5860999,-2.9063969,5.4905164,.4575156,130.0846599],[182.5,5.6592336,-2.8000102,5.4211484,.4525093,130.3759308],[183,5.7300958,-2.6931725,5.3525864,.4475028,130.6652803],[183.5,5.798688,-2.5858625,5.2848429,.4424975,130.9527148],[184,5.8650124,-2.4780556,5.21793,.437495,131.2382412],[184.5,5.9290714,-2.3697238,5.1518596,.432497,131.5218674],[185,5.990868,-2.2608351,5.0866428,.4275051,131.803602],[185.5,6.0504052,-2.1513534,5.0222905,.4225213,132.0834546],[186,6.1076858,-2.041238,4.9588131,.4175472,132.3614353],[186.5,6.162712,-1.930443,4.8962203,.412585,132.6375555],[187,6.2154854,-1.818917,4.8345213,.4076365,132.9118275],[187.5,6.2660061,-1.7066029,4.7737248,.402704,133.1842644],[188,6.3142724,-1.5934365,4.7138385,.3977896,133.4548806],[188.5,6.3602803,-1.4793469,4.6548697,.3928957,133.7236916],[189,6.4040225,-1.3642552,4.5968249,.3880247,133.990714],[189.5,6.4454881,-1.2480736,4.5397099,.3831792,134.2559657],[190,6.484661,-1.1307056,4.4835295,.3783618,134.519466],[190.5,6.5215195,-1.0120439,4.428288,.3735754,134.7812358],[191,6.5560346,-.8919703,4.3739884,.3688229,135.0412973],[191.5,6.5881687,-.7703546,4.3206331,.3641076,135.2996746],[192,6.617874,-.647053,4.2682236,.3594327,135.5563937],[192.5,6.6450906,-.5219074,4.2167602,.3548018,135.8114826],[193,6.6697441,-.3947435,4.1662424,.3502187,136.0649715],[193.5,6.6917432,-.26537,4.1166685,.3456875,136.3168931],[194,6.7109765,-.1335762,4.0680359,.3412125,136.5672831],[194.5,6.7273094,8692e-7,4.0203407,.3367985,136.8161799],[195,6.7405791,.1382207,3.9735781,.3324506,137.0636256],[195.5,6.7505906,.2787575,3.9277419,.3281743,137.3096662],[196,6.7571106,.4227866,3.8828248,.3239759,137.554352],[196.5,6.7598602,.5706449,3.8388182,.3198622,137.7977386],[197,6.7585072,.7227022,3.795712,.3158408,138.0398871],[197.5,6.7526558,.8793645,3.7534951,.3119203,138.2808654],[198,6.7418346,1.0410766,3.7121546,.3081103,138.5207493],[198.5,6.7254818,1.2083257,3.6716761,.3044219,138.7596235],[199,6.7029274,1.3816442,3.6320435,.300868,138.9975834],[199.5,6.6733709,1.5616125,3.5932391,.2974634,139.2347371],[200,6.6358538,1.7488607,3.5552428,.2942258,139.4712076],[200.5,6.5892252,1.944069,3.5180326,.291176,139.7071363],[201,6.5320999,2.1479649,3.4815836,.2883393,139.9426866],[201.5,6.4628039,2.3613168,3.4458683,.2857462,140.1780487],[202,6.3793078,2.5849202,3.4108553,.2834345,140.4134466],[202.5,6.2791421,2.8195731,3.3765095,.2814512,140.6491458],[203,6.1592904,3.0660342,3.3427902,.2798557,140.8854645],[203.5,6.0160569,3.3249541,3.309651,.2787238,141.1227889],[204,5.8449007,3.5967661,3.277037,.2781538,141.3615921],[204.5,5.640236,3.8815126,3.2448836,.2782751,141.6024624],[205,5.3951953,4.1785749,3.2131126,.2792602,141.8461409],[205.5,5.1013698,4.4862553,3.1816284,.2813436,142.0935759],[206,4.74856,4.8011414,3.1503117,.2848483,142.3460009],[206.5,4.3246204,5.117154,3.1190103,.2902285,142.6050489],[207,3.8155772,5.4241692,3.087527,.298133,142.8729244],[207.5,3.2063617,5.7061282,3.0556004,.3095055,143.1526635],[208,2.4827715,5.9387105,3.0228774,.3257373,143.448536],[208.5,1.6355842,6.0871118,2.9888745,.3488945,143.7666684],[209,.6678377,6.105504,2.952924,.3820193,144.1159981],[209.5,-.3946858,5.9414272,2.9141148,.4294072,144.5096635],[210,-1.4931727,5.5495206,2.8712597,.4964313,144.9667508],[210.5,-2.5350105,4.9157503,2.8230017,.5877155,145.5135803],[211,-3.4138445,4.0812371,2.7682829,.7016256,146.1818601],[211.5,-4.047638,3.1415617,2.7073845,.8211981,146.9986972],[212,-4.4074717,2.2094248,2.6431138,.9111105,147.9660772],[212.5,-4.5135184,1.3685801,2.5806373,.9360922,149.0421876],[213,-4.4123205,.6571459,2.5250957,.8909813,150.1499033],[213.5,-4.1591624,.0787617,2.4790525,.8033347,151.2142883],[214,-3.8063414,-.3807794,2.4422683,.7056388,152.192399],[214.5,-3.3952141,-.7414051,2.4131258,.6164418,153.0732188],[215,-2.954384,-1.0221645,2.3898416,.5415109,153.8632592],[215.5,-2.5021339,-1.2388423,2.3709461,.4804771,154.5749411],[216,-2.0497082,-1.4037733,2.3553455,.4310832,155.2209886],[216.5,-1.6038979,-1.5264121,2.3422513,.3909268,155.8125009],[217,-1.1687495,-1.6139997,2.331097,.3579799,156.3586083],[217.5,-.7466248,-1.6721248,2.321471,.3306569,156.8666671],[218,-.3388455,-1.7051467,2.31307,.3077516,157.3425811],[218.5,.0539134,-1.7165047,2.3056665,.2883514,157.7911057],[219,.4313804,-1.7089403,2.2990871,.2717636,158.2160999],[219.5,.7935353,-1.6846582,2.2931974,.2574585,158.6207233],[220,1.1405114,-1.6454431,2.2878918,.2450269,159.0075875],[220.5,1.4725327,-1.5927462,2.283086,.2341493,159.3788717],[221,1.789871,-1.5277483,2.2787123,.2245738,159.7364115],[221.5,2.092818,-1.4514079,2.274715,.2160997,160.0817667],[222,2.3816647,-1.3644969,2.2710486,.208566,160.4162745],[222.5,2.6566864,-1.2676275,2.267675,.2018419,160.7410909],[223,2.9181319,-1.1612725,2.2645622,.1958208,161.0572233],[223.5,3.1662131,-1.0457807,2.2616833,.1904152,161.3655569],[224,3.4010962,-.921387,2.2590152,.1855528,161.6668761],[224.5,3.6228925,-.7882206,2.2565383,.1811741,161.9618812],[225,3.8316487,-.6463093,2.2542355,.1772296,162.2512037],[225.5,4.0273349,-.4955818,2.2520921,.1736788,162.5354179],[226,4.2098313,-.3358677,2.2500952,.1704883,162.8150517],[226.5,4.3789106,-.166896,2.2482337,.1676316,163.0905957],[227,4.5342165,.0117089,2.2464975,.1650879,163.3625121],[227.5,4.6752366,.2004315,2.244878,.1628422,163.6312425],[228,4.8012674,.3998714,2.2433676,.1608847,163.8972159],[228.5,4.9113683,.6107493,2.2419593,.1592116,164.160857],[229,5.0043034,.8339126,2.240647,.1578253,164.4225955],[229.5,5.0784638,1.0703376,2.2394255,.1567352,164.6828765],[230,5.131766,1.3211264,2.2382899,.1559594,164.9421733],[230.5,5.1615168,1.5874918,2.2372359,.1555269,165.201003],[231,5.1642354,1.8707203,2.2362598,.1554812,165.4599477],[231.5,5.1354146,2.1720989,2.2353583,.1558852,165.7196825],[232,5.0692059,2.4927747,2.2345286,.156829,165.9810143],[232.5,4.9580055,2.8335042,2.2337684,.1584425,166.2449386],[233,4.7919213,3.1942088,2.2330758,.1609142,166.5127208],[233.5,4.5581202,3.5732077,2.2324499,.164523,166.786022],[234,4.2401055,3.9659089,2.2318905,.1696912,167.0670942],[234.5,3.8171187,4.3626253,2.231399,.1770755,167.3590955],[235,3.2642002,4.7450644,2.2309791,.1877317,167.6666186],[235.5,2.5541695,5.0810864,2.2306392,.203417,167.9966058],[236,1.6641032,5.3180985,2.2303961,.2271602,168.3599894],[236.5,.5904226,5.3783103,2.2302857,.2643143,168.7746914],[237,-.6245356,5.1659034,2.2303861,.3242802,169.271018],[237.5,-1.8639821,4.6039947,2.2308758,.4219721,169.9001819],[238,-2.9431938,3.7061879,2.2321631,.5724119,170.7412791],[238.5,-3.6893842,2.6246715,2.2350706,.7612009,171.8808718],[239,-4.0420125,1.5769982,2.2407214,.9069523,173.3242985],[239.5,-4.0560166,.7020058,2.2496232,.9276866,174.9152762],[240,-3.8317648,.0246048,2.2610072,.8484758,176.4428162],[240.5,-3.4647092,-.4851774,2.2736422,.741287,177.7973962],[241,-3.0236255,-.8663647,2.2866941,.6446854,178.9701197],[241.5,-2.550159,-1.151101,2.2997816,.5672004,179.9897944],[242,-2.0675974,-1.3627482,2.3127733,.5068183,180.8887693],[242.5,-1.5886611,-1.5178022,2.3256467,.4596871,181.6935702],[243,-1.1202628,-1.6279949,2.3384215,.4224628,182.4242766],[243.5,-.6661171,-1.7018344,2.3511318,.3926401,183.0958478],[244,-.2281463,-1.7456307,2.3638149,.368413,183.7194978],[244.5,.1927519,-1.7641649,2.3765069,.3484848,184.3037517],[245,.5962741,-1.7611292,2.3892412,.3319157,184.8551979],[245.5,.982463,-1.7394224,2.4020488,.3180154,185.3790126],[246,1.3515608,-1.7013511,2.4149579,.3062688,185.879327],[246.5,1.7039209,-1.6487709,2.4279946,.2962856,186.3594861],[247,2.0399525,-1.5831865,2.4411832,.2877662,186.8222357],[247.5,2.3600863,-1.5058249,2.4545466,.2804772,187.2698571],[248,2.6647523,-1.4176884,2.4681066,.2742348,187.7042681],[248.5,2.9543646,-1.3195952,2.4818841,.2688929,188.1270973],[249,3.2293118,-1.2122094,2.4958994,.2643341,188.5397424],[249.5,3.4899495,-1.0960643,2.5101726,.2604636,188.9434136],[250,3.7365946,-.9715795,2.5247234,.257204,189.3391683]]};var Zf=[[0,44.08,0,0,.36,0,1],[5,48.4,0,0,.33,0,1],[11,65.5,0,0,.46,0,1],[17,95,0,0,.62,-4,1],[24,136,0,0,.68,-8,1],[30,170,0,0,.91,-14,1],[34,188,0,0,2.31,-8,1],[37,199,4.1,1.1,10,-6,.4],[40,209,.8,0,18,-5,0],[46,240,.6,0,20,-5,0],[51,266,.6,0,25,-4,0],[60,338,.2,-3,43,-1,0],[67,447,0,-9,63,3,0],[72,503,0,-6,58,6,0],[76,541,-9,10.1,29,-4,0],[80,559,-13.2,16.1,6.1,-5,0],[82,562,-13.7,15.9,4.1,-5,0],[85,573,-15.3,15.1,8.55,-4,0],[92,664,-3.1,-4,53,-2,0],[99,767,.84,-1,31,-6,0],[103,795,.65,-.2,22,-5,0],[107,803,-1.2,-2.7,12,-4,0],[110,806,.1,-3.1,10,-3,0],[114,814,1.3,-.3,17,-3,0],[120,847,.6,-1,34,-3,0]],Hh=120;function Vh(n){let[t,e,i,s,r,a]=Je(Zf,n),[o,l,c,u,f]=Je(aa.rows,t),h=Vt(Fn(e,o,a),Fn(i,l,a),s,r),d=na(_n(aa.r,aa.theta*Ct,aa.psi*Ct,pe));return d.t=t,{F:d,camera:h,tracking:a,r:c,g:u,em:f,hours:(t-Zf[0][1])*kt/3600/d.u[3]}}function Kf(n){return n<16?"Orange giant":n<35?"Tidal stretch":n<57?"First passage":n<74?"Debris stream":n<88?"Outer crossing":n<108?"The return":"Inner crossing"}async function Wh(n){let t=new Worker("./stellar.js?v="+n,{type:"module"});try{return await new Promise((e,i)=>{t.onmessage=s=>e(s.data),t.onerror=()=>i(Error("Could not load the stellar model."))})}finally{t.terminate()}}var Jf=[[360,-3,1,109,-6],[365,-17,2,96,-5],[373,-68,6,69,-3],[380,-87,6,44,0],[383,-86,4,35,0],[388,-56,4,53,2],[392,-28,.4,37,1],[395,-20,-1.1,17,0],[398,-19.04,-1.44,6.05,0],[400,-18.81,-1.43,2.81,0],[402,-18.62,-1.428,1.83,0],[406,-18.236,-1.419,1.83,0],[410,-17.842,-1.411,1.83,0],[415,-17.352,-1.394,1.83,0],[419,-16.95,-1.382,1.83,0],[421,-16.748,-1.376,1.83,0],[425,-16.34,-1.366,1.83,0],[430,-15.816,-1.345,1.83,0],[433,-15.5,-1.31,3.7,0],[436,-15,-1.1,9.5,0],[440,-9,-.6,29,0],[445,13,2,69,-1],[450,61,5,85,-3],[458,125,7,77,-3],[468,176,2,68,0],[480,181,2,59,0]],Xh=["The Bent Star","The Far Side","Skimming","The Seven","Letting Go","One Minute","Four Minutes","From the Station"],xs=[0,70,150,220,290,360,420,660],Yh=n=>xs.findLastIndex(t=>n>=t);function pi(n,t=0){let e=10**t,i=t?Math.round(Math.abs(n)*e):Math.floor(Math.abs(n)+1e-7),s=Math.floor(i/(60*e)),r=i%(60*e)/e;return String(s).padStart(2,"0")+":"+r.toFixed(t).padStart(t?t+3:2,"0")}function Dl(n,t){if(!n?.length)return Vt(0,0,76);let e=Ge(n.reduce((a,o)=>qt(a,o.d),[0,0,0])),[i,s]=ui(e),r=Math.max(...n.map(a=>In(a.d,e)))/Ct;return{yaw:i,pitch:s,fov:t??zt(3.2*r,5.3,104),roll:0}}function oa(n,t,e){let i=t<1.08,r={...n.atRadius(47),psi:(112+.42*Math.sin(e*.043))*Ct,theta:(87.3+.16*Math.cos(e*.076))*Ct},a=oe(r);a.t+=e*.024;let o=i?Vt(-.4,-5.5,Math.max(31,22/t),-12):Vt(-Math.min(9.12,3.76*t),1.59,18.35,-13);return{F:a,camera:o,exposure:1.67,time:e,disk:!0,lamps:[],pulse:.1,fade:1}}var qh=(n,t)=>({pg:n,beat:t*1.125+.18,pulse:.014+Math.pow(.5+.5*Math.cos(2*Math.PI*(1.125*t+.18)),34)}),Nl=class{constructor(t,e={}){this.tables=e,this.defaultRows=t,this.rows=t,this.fall=ci(),this.t=360,this.mass=Zn,this.spin=pe,this.mode="crossing",this.playing=!1,this.speed=1,this.look=null,this.turn=null,this.free=null,this.trueLight=!1,this.glow=!0,this.grid=!1,this.disk=!0,this.comfort=!1,this.readout=!1,this.engine=1,this.customDrops=[],this.serial=9,this.camera=Vt(0,0,90),this.aspect=16/9,this.elapsed=0}get scale(){return this.mass/Zn}get special(){return this.mode==="tide"||fi(this.mode)}get range(){return this.mode==="dual"?[0,Al]:this.mode==="alignment"?[420-Lh,420+Lh]:this.mode==="escape"?[420+this.fall.atRadius(Df).tau*kt,420+this.fall.duration*kt]:this.mode==="tide"?[0,Hh]:this.mode==="crossing"?[360,480]:this.mode==="lab"?[420+this.fall.atRadius(54).tau*kt,420+this.fall.atRadius(Math.max(this.fall.marks.inner,.05)).tau*kt]:[0,720]}fraction(t){let[e,i]=this.range;if(this.mode!=="lab")return zt((t-e)/(i-e),0,1);let s=Math.asinh((t-420)/45);return zt(.61+(s<0?.61*s/Math.asinh((420-e)/45):.39*s/Math.asinh((i-420)/45)),0,1)}scrubTime(t){let[e,i]=this.range;return this.mode!=="lab"?e+t*(i-e):420+45*Math.sinh((t-.61)*(t<.61?Math.asinh((420-e)/45)/.61:Math.asinh((i-420)/45)/.39))}get progress(){return this.fraction(this.t)}setSpin(t){let e=this.scene().F;this.spinTables||(this.spinTables=new Map([[pe,this.defaultRows]])),t!==pe&&!this.spinTables.has(t)&&this.spinTables.set(t,Cf(t,!0)),this.spinTables.size>5&&this.spinTables.delete(this.spinTables.keys().next().value),this.spin=t,this.fall=ci(t),this.rows=t===pe?this.defaultRows:this.spinTables.get(t),this.setRadius(Math.max(this.fall.marks.inner+.003,e.r))}setRadius(t){this.special&&this.closeEncounter(),this.mode!=="lab"&&(this.anchor={mode:this.mode,t:this.t,playing:this.playing,speed:this.speed});let e=this.fall.atRadius(zt(t,Math.max(.05,this.fall.marks.inner+1e-4),54));this.look||(this.look={...this.camera}),this.turn=null,this.mode="lab",this.follow=null,this.ended=!1,this.free=null,this.customDrops=[],this.t=420+e.tau*kt,this.playing=!1}setMass(t){this.mass=t}get proper(){return(this.t-420)/kt}get nominal(){return this.fall.atTime(this.proper)}get inFlight(){return this.free?.mode==="ship"}start(t,e){if(t==="tide"||fi(t)?(this.special||(this.beforeStar={...this}),t!==this.mode&&(this.disk=t!=="tide")):(this.beforeStar&&(this.disk=this.beforeStar.disk,this.engine=this.beforeStar.engine),this.beforeStar=null),this.test=t==="alignment"?this.mode===t?this.test:new wl:{},this.anchor=null,this.mode=t,this.free=null,this.look=this.turn=this.follow=null,this.customDrops=[],t!=="lab"&&(this.spin=pe,this.mass=Zn,this.fall=ci(),this.rows=this.defaultRows),this.t=zt(e??(t==="lab"||t==="alignment"?420:this.range[0]),...this.range),this.playing=!0,this.speed=1,this.ended=!1,t==="escape"){this.t=this.range[0],this.camera=this.guide(),this.engine=5,this.fork("ship");let i=this.free;this.test={baseline:(this.fall.duration-this.proper)*kt,peak:0,firing:!1,burnTime:0,trace:[[0,i.F.r]],initial:i.F.r}}}closeEncounter(){let t=this.beforeStar;if(this.test=null,t){let{aspect:e,trueLight:i,grid:s,glow:r,comfort:a,readout:o}=this;Object.assign(this,t,{aspect:e,trueLight:i,grid:s,glow:r,comfort:a,readout:o,beforeStar:null}),this.updateLook(0)}else this.start("crossing",420)}seek(t){this.mode!=="escape"&&(this.free=null,this.customDrops=[],this.ended=!1,this.t=zt(t,...this.range))}guide(){if(this.mode==="dual")return Nh(this).camera;if(this.mode==="alignment")return this.test.view(this).camera;if(this.mode==="escape")return Vt(180,0,this.aspect<1?82:68);if(this.mode==="tide"){let s=Vh(this.t).camera;return this.comfort&&(s.roll=0),this.aspect<1&&(s.fov=Math.min(122,2*Math.atan(Math.tan(s.fov*.5*Ct)/this.aspect)/Ct)),s}let t=s=>this.mode==="film"?Yf(s,Jf):Vt(...Je(Jf,s)),e=this.mode==="film",i=this.comfort?If(t,this.t,e?this.t>=660?660:0:360,e?this.t>=660?720:659.999:480):t(this.t);if(this.aspect<1.24){let s=1.24-this.aspect;i.fov=zt(i.fov*(1+s*(.46+.49*(1-we(i.fov/31)))),Math.min(122,1.44/this.aspect),122)}return i}view(t){if(this.mode==="alignment"&&t==="seven"||this.mode==="dual"&&t==="lamp"||this.mode==="escape"&&(t==="lamp"||t==="out")){this.target();return}if(this.mode==="tide"&&(t==="lamp"||t==="seven")){this.target();return}let e=this.scene(),i=e.F,s={in:Vt(0,0,zt(2*Math.atan(3.65/i.r)/Ct*1.17,16,108)),around:Vt(-71,5,69),out:Vt(180,2.8,64),lamp:Vt(-86,3.4,47),rim:Vt(-40,6,47),seven:Dl(e.lamps?.filter(a=>a.index<7)),hinge:Vt(-92.7,-1,10),plate:Vt(-85,-6.7,9)};t==="in"&&i.r>4&&(s.in.fov=zt(2*Math.atan(6.2/i.r)/Ct,14,95)),t==="lamp"&&e.companion===!1&&(s.lamp=Dl(e.lamps.filter(a=>a.index===7),20));let r=s[t];r&&(this.mode==="film"&&["lamp","plate","hinge"].includes(t)&&(r.yaw+=Gh(this.t).companionYaw),this.aspect<1&&["lamp","around","out"].includes(t)&&(r.fov*=1.18),this.aspect<1&&t==="seven"&&(r.fov=Math.min(124,2*Math.atan(Math.tan(.5*r.fov*Ct)/this.aspect)/Ct)),this.target(r),(t==="seven"||t==="lamp")&&(this.follow=t))}followTarget(){let t=this.scene();if(this.follow==="lamp")return t.companion===!1?Dl(t.lamps.filter(i=>i.index===7),20):Vt(-86+(t.companionYaw??0)/Ct,3.4,this.aspect<1?55.46:47);let e=Dl(t.lamps.filter(i=>i.index<7));return this.aspect<1&&(e.fov=Math.min(124,2*Math.atan(Math.tan(.5*e.fov*Ct)/this.aspect)/Ct)),e}target(t=null,e=!1){this.follow=null;let i={...this.camera},s=t||this.guide();if(e){this.look=t,this.turn=null,this.camera={...s};return}let r=In(je(i.yaw,i.pitch),je(s.yaw,s.pitch));this.look={...i},this.turn={from:i,to:s,guide:!t,yaw:i.yaw+sa(s.yaw-i.yaw),elapsed:0,duration:this.comfort?1.1+r*2.27:.74+r*.48}}move(t,e,i=1){this.follow=this.turn=null,this.look||(this.look={...this.camera}),this.look.yaw+=t,this.look.pitch=zt(this.look.pitch+e,-1.569,1.569),this.look.fov=zt(this.look.fov*i,.12,125)}updateLook(t){let e=this.turn;if(this.follow){let i=this.followTarget();e?e.to=i:this.look=i}if(e){e.elapsed+=t;let i=we(e.elapsed/e.duration),s=e.guide?this.guide():e.to;e.yaw+=sa(s.yaw-e.yaw),this.look=Ih(e.from,s,i),this.look.yaw=Fn(e.from.yaw,e.yaw,i),this.look.fov=Math.exp(Fn(Math.log(e.from.fov),Math.log(s.fov),i)),i>=1&&(e.guide&&(this.look=null),this.turn=null)}this.camera=this.look?{...this.look}:this.guide()}fork(t){if(this.special&&!(this.mode==="escape"&&t==="ship"&&!this.free))throw Error("Leave this experiment first.");let e=this.scene(),i=e.F,{outer:s,isco:r}=this.fall.marks;if(t==="orbit"&&i.r<r)throw Error("A stable circular orbit starts at r = "+r.toFixed(3)+".");(t==="hover"||t==="orbit")&&(i=or(oe(i),t)),t==="fall"&&(i=oe(i)),this.look||(this.look={...this.camera});let a=e.lamps.filter(p=>!p.n).map((p,x)=>({...Kn(e.F,i,p),index:p.index??x})),o=a.map(p=>{if(p.index<7)return ar(i.a,p.index);let x=Pf();return p.previous&&(x.t-=Ll),x}),l=this.free?.star?.seed??[Math.PI,0],c=t==="ship"||t==="fall"?oe(i):i,u=a.map(p=>[...ui(Kn(i,c,p).d),p.em]);for(let[p,x]of o.entries())x.lastRoot={F:c,t:c.t,seed:u[p]};let f=fs(i,Oi,l,.039),h=i.r<=s?Ch(i)*kt:null;this.follow=null;let d=this.free?.departure??{r:i.r,camera:{...this.camera}};this.free={F:i,mode:t,departure:d,elapsed:0,left:h,at:0,images:a,sources:o,initial:u,star:f,phase:(e.beat-.18)/1.125,pg:f?.g??e.pg,starAt:0,start:e.time},this.ended=!1}release(){this.customDrops=[],this.free=null,this.target(),this.ended=!1}addDrop(){if(this.special)throw Error("Leave this experiment to release lanterns.");if(this.scene().F.r<=this.fall.marks.outer)throw Error("Drop a lantern outside the outer horizon.");this.free||this.fork("fall");let t=this.free.F,e=Ef(t,this.serial++);return this.customDrops.push(e),this.customDrops.length>4&&this.customDrops.shift(),this.playing=!0,e.n}advance(t,e){if(this.updateLook(t),!this.playing)return;let i=t*this.speed/this.scale;if(!this.free){let[l,c]=this.range;this.t+=i,(this.t>=c||this.t<l)&&(this.t=zt(this.t,l,c),this.playing=!1,this.ended=!0);return}let s=this.free,r=s.F,a=i/kt;if(s.mode==="orbit"||s.mode==="hover"){let l=r.t+a*r.u[3];s.F=or(oe({...r,t:l,psi:r.psi+(l-r.t)*r.omega}),s.mode)}else{let l=Af(r,a,e?{dir:e,rate:this.engine*24}:null);s.F=l.F,i=l.elapsed*kt,(l.ended||s.F.r>63)&&(this.playing=!1,this.ended=!0)}if(s.elapsed+=i,this.mode==="escape"){let l=this.test;l.firing=!!e&&!this.ended,e&&(l.burnTime+=i),l.peak=Math.max(l.peak,s.F.speed??0);let c=l.trace.at(-1);(this.ended||s.elapsed-c[0]>.25||Math.abs(s.F.r-c[1])>.018)&&l.trace.push([s.elapsed,s.F.r])}let o=s.pg;if(s.elapsed-s.starAt>.18||e){let l=fs(s.F,Oi,s.star?.seed??[Math.PI,0],.039);l&&(s.star=l,s.pg=l.g),s.starAt=s.elapsed}s.phase+=.5*(o+s.pg)*i,this.ended&&s.F.r<=this.fall.marks.outer?(s.left=0,s.at=s.elapsed):s.F.r<=this.fall.marks.outer&&(e||s.elapsed-s.at>.25||s.left==null)&&(s.left=Ch(s.F)*kt,s.at=s.elapsed)}scene(){let t=this.mode==="film",e=this.t;if(this.mode==="tide")return this.stellarScene(e);if(this.mode==="dual")return this.comparison();if(this.mode==="alignment")return this.constellation();let i=t&&!this.free?jf(this.rows,this.tables,e):null,s=this.free?.F??i?.F??this.nominal,r=this.free?.F??i?.F??oe(s),a=this.free,o=a?.F??r,l=a?null:i??di(this.rows,s.tau),c=l?.lamps||[];if(a){a.elapsed<1e-5?c=a.images.slice():c=this.liveLamps(o);for(let p of this.customDrops){let x=Rf(o,p);x&&c.push(x)}}let u=a?a.start+a.elapsed:this.t,f=a?.pg??l?.pg??Jn(o,[0,0,-1]),h=a?.phase??i?.phase??(l?.phase??s.tau)*kt,d=a?a.left===null?NaN:(a.left-(a.elapsed-a.at))*this.scale:(i?.left??(this.fall.duration-s.tau)*kt)*this.scale;return{F:o,lamps:c,time:u,left:d,camera:this.camera,exposure:t?1.02+1.15*we((e-81)/22)*(1-we((e-135)/21)):1.02,bloom:this.glow?1:0,trueLight:this.trueLight,disk:this.disk,grid:this.grid,fade:1,...qh(f,h),...t?{...Gh(e),clock:i?.clock,beat8:i?.beat8}:{},...a?{focus:0,defocus:0,clock:null,fade:this.ended&&o.r<=this.fall.marks.outer?0:1}:{},...this.mode==="escape"&&a?{companion:!1,flight:Ff(o,this.test.baseline)}:{},behind:Jn(o,[0,0,-1])}}constellation(){let t=this.test.view(this);return{F:t.F,lamps:t.lamps,time:this.t,camera:this.camera,angles:t,companion:!0,left:(this.fall.duration-t.F.tau)*kt,exposure:.98,bloom:this.glow?1:0,fade:1,trueLight:this.trueLight,disk:this.disk,grid:this.grid,...qh(t.base.pg,t.base.phase*kt),behind:Jn(t.F,[0,0,-1])}}comparison(){let{F:t,station:e,clock:i,camera:s,remote:r}=Nh(this),{light:a,ended:o}=i,l={time:560+this.t,bloom:this.glow?1:0,trueLight:this.trueLight,disk:this.disk,grid:this.grid,lamps:[],pulse:.106};return{...l,F:t,compare:i,camera:this.camera,exposure:1.02,companion:!o,pg:1,beat:0,beat8:a.proper*4.75,left:Math.max(0,(this.fall.duration-t.tau)*kt),behind:Jn(t,[0,0,-1]),fade:o?0:1,remote:{...l,F:e,camera:r,companion:!1,lamps:[a],fade:1,exposure:1.06}}}stellarScene(t){let{F:e,hours:i}=Vh(t);return{F:e,camera:this.camera,lamps:[],time:t,companion:!1,tidal:this.star,exposure:1.05,bloom:this.glow?1:0,fade:1,disk:this.disk,grid:this.grid,trueLight:this.trueLight,clock:"TO END",left:Hh-t,hours:i,...qh(e.u[3],t*e.u[3]),behind:Jn(e,[0,0,-1])}}liveLamps(t){let e=this.free,i=e.images;if(!i.length)return[];if(e.snaps&&e.snaps.frame===t)return e.snaps.list.slice();let s=[],r=e.snaps?.seeds||e.initial,a=e.mode==="ship"||e.mode==="fall"?oe(t):t;for(let o=0;o<i.length;o++){let l=i[o],c=bl(a,e.sources[o],r[o],{h:.029,limit:12,tol:1e-7},t);if(c){if(r[o]=c.seed,c.em<e.sources[o].launch)continue;let u=l.previous?.28+(.5+.5*Math.cos(2*Math.PI*c.proper*4.75))**8:1;s.push({...Kn(a,t,c),index:l.index,previous:l.previous,area:l.area,amp:u})}}return e.snaps={frame:t,list:s,seeds:r},s.slice()}};var Fl=.06332553084439704;function $f(n,t,e,{atlas:i,width:s}){let r=yn(n,t),a=r.r;if(e<-60||e>=874||a<=1.6||a>33)return;let o=Math.hypot(a,t),l=n[0]*a/o,c=n[1]*a/o,u=Math.floor((e+60)*2),f=(e+60)*2-u,h=_=>i[4*(s*1869+_)];function d(_){let A=4*(u*s+_),b=A+4*s,v=w=>{let P=i[A+w],R=i[b+w];return P+f*((R-P)*f*(3-2*f)+.5*(1-f)*((1-f)*i[A+w+2]-f*i[b+w+2]))};return[v(0),v(1),i[A+2]*(1-f)+i[b+2]*f,i[A+3]*(1-f)+i[b+3]*f]}let p=n.slice(3);function x(_,A){let b=(l*_+c*A)/a,v=(l*A-c*_)/(a*a);return[l*b/o-n[1]*v,c*b/o+n[0]*v,0,0]}function g(_,A,b){let v=x(_[2],_[3]);v[3]=1;let w=de(v,1/Math.sqrt(-r.inner(v,v))),P=-1/vn(p,w);if(!(P>0))return;let R=x(l-_[0],c-_[1]),N=r.inner(w,R),U=r.inner(R,R)+N*N-(P*vn(p,R)-N)**2;if(U<=A*A)return{g:P,type:b,r:a,projected:U/(A*A)}}if(e<118){let _=d(257),A=d(0),b=d(256),v=(b[0]-A[0])*.5,w=(b[1]-A[1])*.5,P=v*v+w*w,R=Math.max(1,Math.sqrt(P)/Fl),N=1-(.51+.49/Math.sqrt(R))**2/(R*R),U=((l-_[0])*v+(c-_[1])*w)/P*N;return g([_[0]+U*v,_[1]+U*w,_[2],_[3]],Fl*(.51+.49/Math.sqrt(R))*Math.sqrt(Math.max(0,1-U*U)),"GIANT")}let m=_=>{let A=(u*s+258)*4+_;return i[A]*(1-f)+i[A+s*4]*f},y;function T(_,A=!1){if(_===63&&u>433||A&&e<h(_))return;let b=d(_),v=d(_+1),w=Math.hypot(b[0],b[1]),P=Math.hypot(v[0],v[1]);if(Math.min(w,P)>a+2||Math.max(w,P)<a-2||w<=1.6&&P<=1.6)return;let R=qt(v,b,-1),N=R[0]**2+R[1]**2,U=zt(((l-b[0])*R[0]+(c-b[1])*R[1])/Math.max(1e-18,N),0,1),I=qt(b,R,U),O=(w+(P-w)*U)/Math.max(1e-12,Math.hypot(I[0],I[1]));if(I[0]*=O,I[1]*=O,Math.abs(I[0]-l)>3||Math.abs(I[1]-c)>3)return;let z;if(A){let B=e-h(_)-U*(h(_+1)-h(_));if(B<0||B>37)return;z=.056+.95*(1-2**(-B*.146))}else{let B=Math.sqrt(N)/Math.max(1e-7,(h(_+1)-h(_))*Fl),j=Math.sqrt(Math.max(.001,1-(h(_)*(1-U)+h(_+1)*U)**2));z=Fl*(.51+.49/Math.sqrt(Math.max(1,B)))*(.57+.43*j)*(1+2.13*Math.log2(1+Math.min(6,(1-U)*m(_)+U*m(_+1))))}let k=g(I,z,A?"SHOCK":"STREAM");k&&(!y||k.projected<y.projected)&&(y=k)}if(e>=752)for(let _=408;_<417;_++)T(_,!0);for(let _=0;_<256;_++)T(_);return y}function r2(n,t){let e=Ze(n,t),i=He(t).isco,s=Math.sqrt(Math.max(e,i)),r=Math.sqrt(s**3*(s**3-3*s+2*t)),a=(s**3+t)/r,o=1/r,l=0;if(e<i){let u=(s**3-2*s+t)/r,f=(s**4-2*t*s+t*t)/r,h=u*(e*e+t*t)-t*f,d=e*e-2*e+t*t,p=(f-t*u)**2+e*e;l=-Math.sqrt(Math.max(0,h*h-d*p))/(e*e);let x=p/(h-e*e*l);a=u+2*x/e,o=(f-t*u+t*x)/(e*e)}let c=yn(n,t).l;return[c[0]*l-o*n[1],c[1]*l+o*n[0],0,a]}function a2(n,t,e=1/0,i=null,s=!0){let r=n.a,a=Ji(r),o=Dn(n.x,Mn(n,t).p),{outer:l,isco:c}=He(r),u=0,f=n.r;for(let h=0;h<1400&&u<e;h++){let d=Math.min(.012*f,e-u),p=a(o,-d,d).Y;if(o[2]>0!=p[2]>0){let g=0,m=d;for(let _=0;_<25;_++){let A=(g+m)*.5;a(o,-A,A).Y[2]>0==o[2]>0?g=A:m=A}let y=a(o,-m,m).Y,T=Ze(y,r);if(i){let _=$f(y,r,n.t-u-m,i);if(_)return{..._,time:u+m}}if(s&&T>=c*.98&&T<29.5){let _=r2(y,r),A=-1/vn(y.slice(3),_);if(A>0)return{g:A,r:T,time:u+m,type:"DISK"}}}let x=Ze(p,r);if(x>48&&x>f||Math.abs(x-l)<1e-7&&Math.abs(x-f)<1e-9)break;o=p,f=x,u+=d}return null}function Qf(n,t,e){let i=null,s=4*e;for(let o of n.lamps){let l=In(o.d,t);l<s&&(i=o,s=l)}if(i)return{type:"LANTERN "+(i.n??(i.previous?"\xB7 EARLY":i.index+1)),g:i.g};let{F:r}=n;if(n.disk||n.tidal){let o=a2(r,t,1/0,n.tidal,n.disk);if(o)return o}let a=Jn(r,t);return{type:a>0?"SKY":"NO SKY RAY",g:a}}var o2={lab:"M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M7 14h10 M10 17h.1m4-1h.1",clocks:"M13 6A8 8 0 1 0 9 20 M9 7v5l2 2 M22 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M16 12v3l2 1",lock:"M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3",back:"M20 12H4 M11 5l-7 7 7 7",forward:"M4 12h16 M13 5l7 7-7 7",play:"M6 3.5 L20 12 6 20.5 Z",pause:"M6 4h3v16H6zM15 4h3v16h-3z",speaker:"M3 9v6h4l5 4V5L7 9H3z M16 8q4 4 0 8 M19 5q7 7 0 14",mute:"M3 9v6h4l5 4V5L7 9H3z M16 9l6 6m-6 0l6-6",full:"M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5",collapse:"M8 4v5H3m18 0h-5V4M8 20v-5H3m18 0h-5v5",close:"M5 5l14 14m0-14L5 19",burn:"M11.5 21C-1 19 8 11 7 8l2 2c1-2 5-6 4-8 7 5 10 17-1.5 19z M12 20c-3-1-3-4 1-7 2 3 2 5-1 7z",lamp:"M6 8h12l-3-3H9L6 8zM10 5a2 2 0 0 1 4 0 M7 8l-1 9h12l-1-9M6 20h12 M12 11v3",film:"M3 4h18v16H3z M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4",chapters:"M3 5h3v3H3z M3 11h3v3H3z M3 17h3v3H3z M10 6.5h11M10 12.5h11M10 18.5h11",sliders:"M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11 M8 4v4h4V4H8z M14 10v4h4v-4h-4z M6 16v4h4v-4H6z",sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19 M19 5l-1.5 1.5m-11 11L5 19 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",return:"M4 5v6h6 M5 11a8 8 0 1 1 1 6",compass:"M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M16.6 7.4l-2.7 6.5-6.5 2.7 2.7-6.5z",help:"M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.82q-1 .36-1 2.2 M12 17.3v.01",in:"M4 4l6 6M7 10h3V7 M20 20l-6-6m3 0h-3v3 M4 20l6-6m-3 0h3v3M20 4l-6 6m3 0h-3V7",out:"M10 10L4 4m0 5V4h5M14 14l6 6m0-5v5h-5M10 14l-6 6m0-5v5h5M14 10l6-6m0 5V4h-5",around:"M4 8a10 5 0 1 1 1 8M5 13l-.5 3.8L1 15 M12 5v14",points:"M4 11h.5m3-4h.5m3.6 5h.5m4-6h.5m2 6h.5M9 17h.5m6 1h.5",camera:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",link:"M8 10l-3 3a4.24 4.24 0 0 0 6 6l3-3 M16 14l3-3a4.24 4.24 0 0 0-6-6l-3 3M9 15l6-6"};function jh(n){return'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(["pause","play"].includes(n)?"currentColor":"none")+'" stroke="currentColor" stroke-width="'+(n==="points"?2.5:1.55)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+o2[n]+'"/></svg>'}function tp(){for(let n of document.querySelectorAll("[data-icon]"))n.innerHTML=jh(n.dataset.icon)}var lt=n=>document.getElementById(n),Ce=n=>Array.from(document.querySelectorAll(n)),It=(n,t)=>{lt(n).textContent!==t&&(lt(n).textContent=t)},ye=(n,t)=>{lt(n).hidden===t&&(lt(n).hidden=!t)},tn=(n,t)=>{n.getAttribute("aria-pressed")!==String(t)&&n.setAttribute("aria-pressed",String(t))};var l2={dual:"Both cameras show lantern 8. The station receives a delayed, redshifted image.",alignment:"Each change rotates a lantern\u2019s whole trajectory. The images come from solving for the light that reaches you.",escape:"At maximum thrust, the ship can reach 99.95% of light speed relative to nearby free fall."},Zh=n=>String(Math.floor(n/3600)).padStart(2,"0")+":"+pi(n%3600),Ul=n=>n<0?"\u2212":n>0?"+":"",ep=n=>n<5e-6?"0.00\xB0":n.toFixed(n<.01?5:n<1?3:2)+"\xB0",c2=n=>n.map(([t,e],i)=>(i?"L":"M")+t.toFixed(2)+" "+e.toFixed(2)).join(" "),Ol=(n,t)=>lt(n).setAttribute("d",c2(t)),Bl=class{constructor(t){this.c=t;let e=this.v=t.v,i=r=>a=>{r(a),a.currentTarget.blur(),t.wake()};for(let r of Ce("[data-trial]"))r.onclick=i(()=>t.run(r.dataset.trial,void 0,r.dataset.trial==="dual"));for(let r of Ce("[data-clock]"))r.onclick=i(()=>{let a=+r.dataset.clock;this.seek(a,a===0)});this.buttons=[];for(let r=0;r<7;r++){let a=document.createElement("button");this.buttons.push(a),a.textContent=r+1,a.onclick=i(()=>{e.test.selected=r,this.alignSync()}),lt("lantern-picker").appendChild(a)}let s=r=>{e.test.adjust(e.test.selected,r),e.target(null,!0),this.alignSync(),t.wake()};lt("offset").oninput=r=>s(+r.target.value),lt("five").onclick=i(()=>s(5)),lt("zero").onclick=i(()=>{e.test.reset(),s(0)}),lt("meet").onclick=i(()=>this.seek(420,!1)),lt("approach").onclick=i(()=>this.seek(e.range[0],!0)),lt("sustain").onclick=i(()=>{e.mode!=="escape"||e.ended||(this.locked=!this.locked,this.locked&&this.ignite(),this.lockUI())}),lt("reset-engine").onclick=i(()=>t.run("escape",void 0,!1)),this.locked=!1}seek(t,e){let{c:i,v:s}=this;s.seek(t),s.target(null,!0),s.playing=e,i.app.last=null,i.audio.reset(),e&&!i.audio.muted&&i.audio.start().catch(()=>i.sound(!1))}ignite(){let{c:t,v:e}=this;e.mode==="escape"&&(e.playing||(t.audio.muted||t.audio.start().catch(()=>t.sound(!1)),e.playing=!0,t.app.last=null),t.wake())}stop(){this.locked=!1,this.c.burn=0;for(let t of["w","a","s","d","q","e"])this.c.keys.delete(t);this.lockUI()}lockUI(){tn(lt("sustain"),this.locked),It("sustain-text",this.locked?"Cut power":"Max outward")}sync(){let{mode:t,aspect:e}=this.v,i=fi(t),s=document.body;s.classList.toggle("trial",i),s.dataset.trial=i?t:"",s.classList.toggle("stacked",t==="dual"&&Qi(e)),ye("pair",t==="dual"),ye("flight",t==="escape"),ye("alignment",t==="alignment"),ye("trial-note",i),It("trial-desc",l2[t]||""),It("normal-rate",t==="dual"?"1\xD7 \xB7 time lapse":"Real time"),It("trial-name",t==="dual"?"Two clocks \xB7 time lapse":Tl[t]||""),It("burn-text",t==="escape"?"Hold thrust":"Thrust");for(let r of Ce("[data-details]"))r.hidden=i&&r.dataset.details!==t;for(let r of Ce("[data-trial]"))tn(r,r.dataset.trial===t);lt("scrub").disabled=t==="escape",lt("scrub").setAttribute("aria-label",i?"Scrub the experiment":"Scrub the film"),It("label-option",t==="alignment"?"Number the lanterns":"Label lanterns and pulsar"),t==="alignment"&&this.alignSync(),this.lockUI()}resize(){let t=this.v,e=t.mode;if(!this.c.hidden)if(e==="alignment"){let i=document.querySelector("#alignment .instrument-strip").getBoundingClientRect().bottom,s=document.querySelector("#alignment .editor").getBoundingClientRect().top,r=parseFloat(getComputedStyle(document.documentElement).fontSize)*.72,a=s-i>236,o=s-(a?r*3.15:0);o>i+40&&(t.cutout={center:(i+o)*.5/innerHeight,room:(o-i)/innerHeight,top:i,bottom:o,font:r,ruler:a}),ye("angle-scale",a),lt("angle-scale").style.top=s-2.72*r+"px"}else if(e==="dual"){document.body.classList.toggle("stacked",Qi(t.aspect));let i=document.querySelector(".station .watch").getBoundingClientRect().bottom,s=document.querySelector(Qi(t.aspect)?"#dual-actions":".station .transmission").getBoundingClientRect().top,r=Qi(t.aspect)?innerHeight*.5:0;t.cutout={signal:Math.min(.5,Math.max(.38,((i+s)*.5-r)/(innerHeight-r)))}}else t.cutout=null}alignSync(){let{delta:t,selected:e}=this.v.test;for(let[s,r]of this.buttons.entries()){let a=Ul(t[s])+Math.abs(t[s]).toFixed(1)+"\xB0";r.title="Lantern "+(s+1)+" \xB7 "+a,r.setAttribute("aria-label",r.title),tn(r,s===e),r.classList.toggle("shifted",!!t[s])}It("launch-label","Launch "+(e+1));let i=t[e];It("delta",Ul(i)+Math.abs(i).toFixed(1)+"\xB0"),lt("offset").value=i,lt("offset").setAttribute("aria-valuetext",i.toFixed(1)+" degrees"),lt("five").title="Rotate lantern "+(e+1)+" by five degrees"}diagram(t){let e=this.v,i=(r,a)=>[8+324*r/38.75,10+99*(8.65-a)/(8.65-1.6)];if(!this.signal){let r=[i(0,8.65)],a=[[0,i(0,8.65)]];for(let o=0;o<=Al*2;o++){let l=Dh(e.fall,e.tables.station,o/2);o<=2*ms&&r.push(i(l.lag,l.event.r)),a.push([l.lag,i(l.lag,l.emitted.r)])}this.signal=a,Ol("path-local",r)}let s=i(t.lag,t.emitted.r);Ol("path-signal",this.signal.filter(r=>r[0]<t.lag).map(r=>r[1]).concat([s])),lt("signal-dot").setAttribute("cx",s[0]),lt("signal-dot").setAttribute("cy",s[1])}clocks(t){let{v:e}=this,i=t.compare;document.body.classList.toggle("stacked",Qi(e.aspect));let s=i.ended?"Inner horizon":Math.abs(e.t-gs)<.06?"Outer horizon":e.t<gs?"Outside":"Inside";It("fall-time",Zh(i.falling)),It("station-time",Zh(i.station)),It("sent-time",Zh(i.received)),It("fall-r","r = "+i.event.r.toFixed(3)+" \xB7 "+s),It("station-g",(100*i.light.g).toFixed(1)+"% of emitted frequency"),It("sent-r","r = "+i.emitted.r.toFixed(3)),ye("after-fall",i.ended),i.ended&&this.lag!==i.lag&&this.diagram(i),this.lag=i.lag;for(let r of Ce("[data-clock]"))tn(r,Math.abs(+r.dataset.clock-e.t)<.06)}flightReport(){let{test:t,fall:e,free:i}=this.v;if(this.finished===t)return;this.finished=t;let{baseline:s,trace:r,initial:a}=t,o=i.elapsed,l=([h,d])=>[5+348*h/Math.max(o,s),9+96*(a-d)/(a-e.marks.inner)],c=e.atRadius(a),u=Array.from({length:128},(h,d)=>{let p=d*s/127;return l([p,e.atTime(c.tau+p/kt).r])});Ol("flight-actual",r.map(l)),Ol("flight-free",u);let f=o-s;It("comparison","Flight "+pi(o,1)+" \xB7 Free fall "+pi(s,1)),It("end-line",Math.abs(f)<.05?"Your watch matched free fall.":"You "+(f>0?"gained ":"lost ")+Math.abs(f).toFixed(1)+" seconds. Peak speed "+(100*t.peak).toFixed(2)+"% of light speed.")}flight(t){let{v:e,c:i}=this,s=t.flight,r=e.test.firing&&e.playing;It("beta",(s.beta*100).toFixed(2)+"% c"),It("ship-r",t.F.r.toFixed(4)),It("cutoff",pi(Math.max(0,t.left),1)),It("radial-rate","dr/d\u03C4  "+Ul(s.dr)+(Math.abs(s.dr)/kt).toFixed(5)+" / s"),It("thrust-label",r?this.locked?"Max outward thrust":"Max thrust":e.playing?"Coasting":e.free.elapsed>0?"Paused":"Engine ready"),lt("inward").classList.toggle("hot",r),lt("speed-track").firstChild.style.transform="scaleX("+s.beta+")",e.ended&&((this.locked||i.burn)&&this.stop(),this.flightReport())}update(t){let{v:e}=this;if(e.mode==="dual"&&this.clocks(t),e.mode==="escape"&&this.flight(t),e.mode==="alignment"){if(e.cutout?.ruler){let i=.5*innerHeight/Math.tan(e.camera.fov*Ct/2),s=parseFloat(lt("angle-scale").style.top)-innerHeight*.5,r=Math.hypot(i,s),a=c=>2*r*Math.tan(.5*c*Ct),o=[60,30,15,10,5,2,1,.5,.25,.1,.05,.02,.01,.005].find(c=>a(c)<=Math.min(innerWidth*.23,165))??.005;lt("angle-scale").style.width=a(o)+"px";let l=o+"\xB0";lt("angle-scale").firstChild.textContent!==l&&(lt("angle-scale").firstChild.textContent=l)}It("gap",ep(t.angles.angle)),It("until",Math.abs(e.t-420)<.005?"00:00.00":Ul(e.t-420)+pi(e.t-420,2)),It("meeting-gap",ep(t.angles.meeting))}}};function ip(n,t,e,i,s,r,a){let o=[];for(let u of n){let f=u.x*t,h=u.y*e,d=o.find(p=>Math.hypot(p.x-f,p.y-h)<r*.76);d?(d.ids.push(u.id),d.x+=(f-d.x)/d.ids.length,d.y+=(h-d.y)/d.ids.length,d.radius=Math.max(d.radius,Math.hypot(d.x-f,d.y-h))):o.push({x:f,y:h,ids:[u.id],radius:0})}let l=n.map(u=>({x:u.x*t,y:u.y*e,w:r*.72,h:r*.72})),c=[];for(let{x:u,y:f,ids:h,radius:d}of o){let x=h.length>2&&h.at(-1)-h[0]+1===h.length?h[0]+"\u2013"+h.at(-1):h.join("\xB7"),g=(x.length*.32+.45)*r,m=r*.85,y=1/0,T,_=u<t/2?-1:1;for(let P of[1.69,2.61,3.76,5.1,6.4])for(let R of[0,2,-2,-1,1,-3,3,4]){let N=R*Math.PI/4,U=_*Math.cos(N),I=Math.sin(N),O=r*P+d,z=u+(O+g*.64)*U,k=f+O*I,B={x:z,y:k,w:g+2,h:m+1},j=P+.17*Math.abs(R);if(j>=y||z-g<5||z+g>t-5||k-m<i+3||k+m>s-3||l.some(Q=>Math.abs(Q.x-z)<Q.w+g&&Math.abs(Q.y-k)<Q.h+m))continue;let W=z-u,X=k-f;n.some(Q=>{if(h.includes(Q.id))return!1;let ct=Q.x*t-u,Et=Q.y*e-f,Y=Math.max(0,Math.min(1,(ct*W+Et*X)/(W*W+X*X)));return Math.hypot(ct-Y*W,Et-Y*X)<r*.74})||(y=j,T=B)}if(!T)continue;l.push(T);let A=T.x-u,b=T.y-f,v=Math.hypot(A,b),w=Math.atan2(b,A);c.push({label:x,x:u,y:f,left:T.x,top:T.y,theta:w,length:v,active:h.includes(a)})}return c}function np(n){return n.map(t=>'<i style="left:'+t.x+"px;top:"+t.y+"px;width:"+t.length+"px;transform:rotate("+t.theta+'rad)"></i><b class="tag'+(t.active?" selected":"")+'" style="left:'+t.left+"px;top:"+t.top+'px"><span>'+t.label+"</span></b>").join("")}var zl=(n,t,e)=>{lt(n).dataset.current!==t&&(lt(n).dataset.current=t,lt(n).innerHTML=jh(t),e&&(lt(n).title=e,lt(n).setAttribute("aria-label",e)))},h2=(n,t)=>{n.style.width=t*100+"%"},vs=(n,t)=>"<div><span>"+n+"</span>"+t+"</div>",sp={experiments:"Experiments",about:"About the fall",help:"Controls",instruments:"Lab",chapters:"Chapters"},kl=class{constructor(t){this.app=t,this.v=t.v,this.audio=t.audio,tp(),this.panel=null,this.tab="observe",this.pointers=new Map,this.mouse={x:.5,y:.5},this.keys=new Set,this.pad={},this.activeAt=performance.now(),this.probe=!1,this.labels=!1,this.stats=!1,this.hidden=!1,this.burn=0,this.touch=!1;let e=this.v;this.trials=new Bl(this),e.comfort=matchMedia("(prefers-reduced-motion: reduce)").matches,lt("comfort").checked=e.comfort;let i=(a,o)=>lt(a).addEventListener("click",l=>{this.wake(),o(l),l.currentTarget.blur()}),s=(a,o)=>lt(a).addEventListener("input",l=>{o(l.target.value),this.wake()});i("short",()=>this.run("crossing")),i("long",()=>this.run("film")),i("menu",()=>this.home()),i("explore",()=>{this.run("crossing",420,!1),e.look=Vt(0,0,103),e.readout=!0,this.note("Drag to look around. Open Lab to fly.")}),i("exit-film",()=>this.home()),i("again",()=>{e.mode==="escape"?this.run("escape",void 0,!1):e.free||e.mode==="lab"?this.rejoin():this.run(e.mode,e.range[0])}),i("more",()=>{e.free||e.mode==="lab"||e.special?this.rejoin():e.mode==="crossing"?this.run("film",480):this.run("crossing")}),i("audible",()=>this.sound(!0)),i("silent",()=>this.sound(!1)),i("play",()=>this.toggle()),i("full",()=>this.fullscreen()),i("light",()=>this.change("trueLight")),i("sound",()=>this.sound(this.audio.muted)),i("close",()=>this.open(null)),i("rejoin",()=>this.rejoin()),i("face-out",()=>{e.view("out"),this.wake()}),i("drop",()=>this.drop()),i("follow",()=>e.target());for(let a of Ce("[data-giant]"))a.onclick=()=>this.beginGiant();for(let a of Ce("[data-return]"))a.onclick=()=>this.rejoin();for(let a of Ce("[data-tidal-time]"))a.onclick=()=>this.run("tide",+a.dataset.tidalTime);i("escape",()=>this.escape()),i("reset-fly",()=>this.rejoin()),i("image",()=>this.save()),i("link",()=>this.copyLink()),i("cross",()=>{e.setRadius(e.fall.marks.outer),this.sync(),this.note("Outer horizon")}),i("calibrate",()=>{e.setSpin(pe),e.setMass(Zn),this.sync()});for(let a of Ce("[data-open]"))a.onclick=()=>this.open(this.panel===a.dataset.open?null:a.dataset.open);for(let a of Ce("[data-tab]"))a.onclick=()=>this.tabTo(a.dataset.tab);for(let a of Ce("[data-view]"))a.onclick=()=>{e.view(a.dataset.view),a.blur(),this.wake()};for(let a of Ce("[data-bind]"))a.onchange=()=>this.change(a.dataset.bind,a.checked);for(let a of Ce("[data-frame]"))a.onclick=()=>this.travel(a.dataset.frame);for(let a of Ce("[data-burn]")){let o=()=>{e.ended||!e.inFlight||(e.mode==="escape"&&(this.trials.stop(),this.trials.ignite()),this.burn=a.dataset.burn==="forward"?1:-1,e.playing=!0)};a.onpointerdown=l=>{a.setPointerCapture(l.pointerId),o()},a.onpointerup=a.onlostpointercapture=a.onpointercancel=a.onblur=()=>{this.burn=0},a.onkeydown=l=>{(l.key===" "||l.key==="Enter")&&!l.repeat&&(l.preventDefault(),o())},a.onkeyup=l=>{(l.key===" "||l.key==="Enter")&&(this.burn=0)}}s("quality",a=>{t.quality=a,t.rescale()}),s("rate",a=>{e.speed=+a}),s("radius",a=>{e.setRadius(this.minR()*(54/this.minR())**a),this.sync()}),s("mass",a=>{e.setMass(Zn*10**a),this.sync()}),s("spin",a=>{It("spin-val",(+a).toFixed(2))}),lt("spin").onchange=()=>{try{e.setSpin(+lt("spin").value),this.sync()}catch{e.setSpin(pe),this.sync(),this.note("Could not find the light path for this spin.")}},s("thrust",a=>{e.engine=+a,this.sync()}),s("probe",()=>{this.probe=lt("probe").checked,this.sync()}),s("labels",()=>{this.labels=lt("labels").checked});for(let[a,o]of["music","air","events"].entries())s(o,l=>{this.audio.levels[a]=+l});let r=lt("scrub");r.onpointerdown=a=>{this.seeking=!0,r.setPointerCapture(a.pointerId)},r.onpointerup=r.onlostpointercapture=r.onpointercancel=()=>{this.seeking=!1,r.blur(),this.wake()},r.onpointermove=a=>{let o=r.getBoundingClientRect(),l=zt((a.clientX-o.left)/o.width,0,1),[c,u]=e.range;lt("scrub-label").style.left=zt(l,.04,.96)*100+"%",It("scrub-label",e.mode==="lab"?pi((u-e.scrubTime(l))*e.scale)+" left":pi(l*(u-c)))},s("scrub",a=>{let[o,l]=e.range;e.seek(e.scrubTime(+a)),this.audio.reset(),this.app.renderNow=!0}),this.input(),this.makeBookmarks(),this.sync()}get title(){return this.app.title}minR(){return Math.max(.05,this.v.fall.marks.inner+1e-4)}note(t){It("notice",t),lt("notice").classList.add("show"),clearTimeout(this.messageTimer),this.messageTimer=setTimeout(()=>lt("notice").classList.remove("show"),2500)}wake(){this.activeAt=performance.now(),this.hidden=!1,document.body.classList.remove("quiet"),this.app.renderNow=!0}run(t,e,i=!0){clearTimeout(this.messageTimer),lt("notice").classList.remove("show"),this.v.special||(this.returnTitle=this.app.title,this.returnLabels=this.labels),t==="alignment"&&this.v.mode!==t&&(this.labels=lt("labels").checked=!0),this.v.mode==="alignment"&&t!=="alignment"&&(this.labels=lt("labels").checked=!!this.returnLabels),this.trials.stop(),fi(t)&&this.tabTo("observe"),this.audio.muted||this.audio.start().catch(()=>this.sound(!1)),this.wake(),this.open(null),this.app.title=!1,document.body.classList.remove("title"),this.v.start(t,e),this.v.playing=i,this.v.updateLook(0),this.audio.reset(),this.app.last=null,this.sync(),this.app.renderNow=!0,this.app.rescale(),this.v.updateLook(0),lt("sky").focus({preventScroll:!0})}async beginGiant(){let{v:t,app:e}=this;if(e.frozen||t.mode==="tide")return;this.audio.muted||this.audio.start().catch(()=>this.sound(!1)),this.open(null),this.audio.update(0,!1,0,1),this.keys.clear(),this.burn=0;let i=t.playing;e.frozen=!0,lt("stage").inert=!0,It("star-progress","Releasing the star"),ye("preparing",!0);try{await e.prepareGiant(),It("star-progress","Tracing the debris"),await new Promise(s=>requestAnimationFrame(()=>requestAnimationFrame(s))),this.run("tide",0,!1),e.draw(t.scene()),e.flush(),t.playing=!0}catch(s){t.mode==="tide"&&t.closeEncounter(),t.playing=i,this.note("The stellar model could not load. Try again."),e.giantReady=null,console.warn(s)}finally{lt("stage").inert=!1,ye("preparing",!1),this.sync(),e.frozen=!1,e.last=null,this.wake(),lt("sky").focus({preventScroll:!0})}}home(){this.open(null),this.trials.stop(),this.v.mode==="alignment"&&(this.labels=lt("labels").checked=!!this.returnLabels),this.v.special&&this.v.closeEncounter(),this.v.playing=this.v.ended=!1,this.sync(),this.audio.update(0,!1,0,1),this.app.title=!0,document.body.classList.add("title"),this.wake(),ye("finish",!1),this.app.rescale()}rejoin(){this.open(null);let t=this.v;if(t.special){if(this.trials.stop(),t.mode==="alignment"&&(this.labels=lt("labels").checked=!!this.returnLabels),this.returnTitle&&fi(t.mode)){this.home();return}t.closeEncounter(),this.audio.reset(),this.app.last=null,this.sync(),this.wake();return}if(t.mode==="lab"){let e=zt(t.t,360,659.98),i=t.camera,s=t.anchor;this.run(s?.mode??(e<=480?"crossing":"film"),s?.t??e,s?.playing??t.playing),s&&(t.speed=s.speed),t.camera=i}t.release(),this.sync(),this.wake()}toggle(){if(this.title){this.run("crossing");return}if(this.v.ended){this.v.mode==="escape"?this.run("escape",void 0,!1):this.v.free||this.v.mode==="lab"?this.rejoin():this.run(this.v.mode,this.v.range[0]);return}this.v.playing=!this.v.playing,!this.v.playing&&this.v.mode==="escape"&&this.trials.stop(),!this.audio.muted&&this.v.playing&&this.audio.start().catch(()=>this.sound(!1)),this.wake()}sound(t){this.audio.muted=!t,t&&!this.title&&this.audio.start().catch(()=>this.sound(!1)),this.sync()}fullscreen(){let t=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();t?t.catch(()=>this.note("Use the browser\u2019s fullscreen command.")):this.note("Use the browser\u2019s fullscreen command.")}change(t,e=!this.v[t]){this.v[t]=e,t==="comfort"&&!this.v.look&&this.v.target(),this.sync(),this.wake(),t==="trueLight"&&this.note(e?"True Light \xB7 fixed exposure":"Film light \xB7 adaptive exposure")}travel(t){try{this.v.fork(t),this.v.readout=!0,this.v.playing=!0,this.sync(),this.open(null),this.note({fall:"Free fall",orbit:"Circular orbit",hover:"Hover \xB7 zero angular momentum",ship:"Hold W or Thrust to fire the engine"}[t])}catch(e){this.note(e.message)}}escape(){this.run("escape",void 0,!1)}drop(){try{let t=this.v.addDrop();this.open(null),this.v.target(Vt(0,0,74)),this.note("Lantern "+t+" released")}catch(t){this.note(t.message)}}open(t){t&&this.v.mode==="escape"&&(this.trials.stop(),this.v.playing=!1),this.wake(),this.panel=t,ye("panel",!!t);for(let e in sp)ye(e,e===t);t&&(It("panel-heading",sp[t]),lt("panel").scrollTop=0,this.tabTo(this.tab),this.sync(),lt("close").focus({preventScroll:!0})),lt("panel").inert=!t}tabTo(t){this.tab=t;for(let e of Ce("[data-tab]")){let i=e.dataset.tab===t;ye(e.dataset.tab,i),tn(e,i)}this.sync()}sync(){let t=this.v;this.trials.sync();for(let s of Ce("[data-bind]"))s.checked=!!t[s.dataset.bind];for(let s of Ce("[data-frame]"))tn(s,t.free?.mode===s.dataset.frame);tn(lt("light"),t.trueLight),tn(lt("audible"),!this.audio.muted),tn(lt("silent"),this.audio.muted),zl("sound",this.audio.muted?"mute":"speaker",this.audio.muted?"Enable sound (M)":"Mute (M)"),zl("full",document.fullscreenElement?"collapse":"full","Fullscreen (F)");let e=t.mode==="tide";document.body.classList.toggle("stellar",e),It("return-text",t.special?"Leave experiment":"Rejoin film"),lt("rejoin").title=t.special?"Leave experiment (R)":"Rejoin the film (R)",lt("glow").disabled=t.trueLight,lt("thrust").value=t.engine,lt("spin").value=t.spin,lt("mass").value=Math.log10(t.scale),lt("rate").value=String(t.speed).replace(/^0\./,"."),lt("quality").value=this.app.quality,It("spin-val",t.spin.toFixed(2)),It("power",t.engine.toFixed(2)+"\xD7"),It("mass-val",t.mass.toFixed(2)+" M\u2609 \xD7 10\u2076");let i=t.mode+"-"+t.spin;if(this.marks!==i){this.marks=i;let[s,r]=t.range,a=t.mode==="dual"?[gs,ms,79]:t.mode==="escape"?[]:e?[38,78,103]:t.mode==="crossing"?[420]:t.mode==="film"?xs.slice(1):[420];lt("divisions").innerHTML=a.map(o=>'<span style="left:'+100*t.fraction(o)+'%"></span>').join("")}if(this.panel==="chapters"){It("link-label",t.free?"Copy link to departure":"Copy link to this view");for(let s of Ce("[data-chapter]"))s.classList.toggle("current",!t.special&&+s.dataset.chapter===Yh(t.t))}}makeBookmarks(){lt("jump").innerHTML=xs.map((e,i)=>'<button data-chapter="'+i+'"><small>'+pi(e)+"</small>"+Xh[i]+"</button>").join("");for(let e of Ce("[data-chapter]"))e.onclick=()=>this.run("film",xs[+e.dataset.chapter]);let t=[["Outer horizon",420,"in"],["The Seven",374,"seven"],["Lantern glass",409,Vt(-86,4,20)],["Stamped 8",432,"plate"],["Pulsar",420,"out"],["Blue rim",446,"rim"],["Disk off",420,"in"],["Star cluster",420,Vt(-108,11,15)],["Bent star",28],["The far side",116],["Warm magnesium",420,Vt(184,1.7,29)],["Carbon violet",654,Vt(180,2,58)],["The last light",674],["At release",290],["Binary stars",420,Vt(154.12,9.35,11)],["Dust lanes",463,Vt(217.095,12.515,19)],["Stellar eclipse",56,Vt(172.865,14.765,6)],["Supernova",65.25,Vt(192.829,4.482,12)],["Galaxy jets",66,Vt(203.609,15.257,17)],["Second pair",420,Vt(122.377,-7.986,5)],["Afterglow",420,Vt(166.705,-8.256,7)],["Last ember",686],["Magnetic loops",171],["The return",713],["Disk underside",610.5838351137936,Vt(-126.4508406445384,-48.45782651757175,66)],["Fifth image",420,Vt(-10.759842079032298,10.437476799841626,.12),8]];for(let[e,i,s,r]of t){let a=document.createElement("button");a.textContent=e,a.onclick=()=>{let o=this.v;this.run(i>=360&&i<=480?"crossing":"film",i,!1),r!=null&&o.setRadius(r),o.disk=e!=="Disk off",typeof s=="string"?o.view(s):s&&o.target(s,r!=null),this.sync()},lt("bookmarks").append(a)}}save(){this.app.captureFrame().then(t=>{let e=document.createElement("a"),i=URL.createObjectURL(t);e.href=i,e.download="Event-Horizon-"+this.v.t.toFixed(2)+".png",e.click(),setTimeout(()=>URL.revokeObjectURL(i),15e3),this.note("Frame saved")})}async copyLink(){let t=new URL(location.pathname,location.href),e=this.v,i=e.free?.departure,s=i?.camera??e.camera;t.searchParams.set("mode",e.mode),t.searchParams.set("t",e.t.toFixed(3)),e.mode==="alignment"&&(t.searchParams.set("angles",e.test.delta.join(",")),t.searchParams.set("lamp",String(e.test.selected+1))),(!fi(e.mode)||e.look)&&t.searchParams.set("view",[s.yaw/Ct,s.pitch/Ct,s.fov,s.roll/Ct].map(r=>r.toFixed(s.fov<1?8:4)).join(",")),e.trueLight&&t.searchParams.set("light","true"),e.mode==="tide"?e.disk&&t.searchParams.set("disk","on"):e.disk||t.searchParams.set("disk","off"),e.grid&&t.searchParams.set("grid","on"),e.glow||t.searchParams.set("glow","off"),e.mode==="lab"&&(t.searchParams.set("r",(i?.r??e.scene().F.r).toFixed(7)),t.searchParams.set("spin",e.spin)),!e.special&&e.mass!==Zn&&t.searchParams.set("mass",e.mass);try{await navigator.clipboard.writeText(t.href),this.note(i?"Departure copied. Flight and drops stay local.":"View link copied")}catch{window.prompt("Copy this link",t.href)}}input(){let t=lt("sky"),e=this.v,i=()=>{let[r,a]=this.pointers.values();return a?{x:(r.x+a.x)/2,y:(r.y+a.y)/2,r:Math.hypot(r.x-a.x,r.y-a.y)}:{...r,r:0}};t.onpointerdown=r=>{if(this.panel){this.open(null);return}this.title||(this.mouse={x:r.clientX/innerWidth,y:r.clientY/innerHeight},t.setPointerCapture(r.pointerId),this.touch=r.pointerType==="touch",this.pointers.set(r.pointerId,{x:r.clientX,y:r.clientY}),this.lastPointer=i(),this.wake())},document.addEventListener("pointermove",r=>{if(this.mouse.x=r.clientX/innerWidth,this.mouse.y=r.clientY/innerHeight,this.hidden?this.pointers.size&&(this.app.renderNow=!0):this.wake(),!this.pointers.has(r.pointerId))return;this.pointers.set(r.pointerId,{x:r.clientX,y:r.clientY});let a=i(),o=this.lastPointer,l=Math.tan(.5*e.camera.fov*Ct)*2/innerHeight*(e.mode==="dual"&&Qi(e.aspect)?2:1);e.move((o.x-a.x)*l,(a.y-o.y)*l,a.r>2&&o.r>2?o.r/a.r:1),this.lastPointer=a}),t.onpointerup=t.onlostpointercapture=t.onpointercancel=r=>{this.pointers.delete(r.pointerId),this.pointers.size&&(this.lastPointer=i())},t.addEventListener("wheel",r=>{this.title||(r.preventDefault(),e.move(0,0,Math.exp(zt(r.deltaY,-200,200)*.00145)),this.wake())},{passive:!1}),t.ondblclick=()=>this.fullscreen(),document.addEventListener("fullscreenchange",()=>this.sync()),document.addEventListener("keydown",r=>{let a=r.key.toLowerCase();if(!this.app.ready||this.app.frozen||r.metaKey||r.altKey||r.ctrlKey)return;if(a==="escape"){this.panel?this.open(null):fi(e.mode)?this.rejoin():e.ended?this.home():this.title||this.wake();return}if(/^(select|input)$/i.test(r.target.tagName)&&(a.startsWith("arrow")||["home","end","pageup","pagedown"].includes(a))||a===" "&&(r.target.tagName==="BUTTON"&&r.target.matches(":focus-visible")||r.target.type==="checkbox"))return;if([" ","arrowleft","arrowright","arrowup","arrowdown"].includes(a)&&r.preventDefault(),a==="h"&&!this.title&&!r.repeat){this.hidden=!this.hidden,this.hidden?this.activeAt=0:this.wake();return}if(this.wake(),this.keys.add(a),r.repeat&&![".",","].includes(a)||(a==="x"&&this.open(this.panel==="experiments"?null:"experiments"),a==="?"&&this.open(this.panel==="help"?null:"help"),a==="f"&&this.fullscreen(),a==="m"&&this.sound(this.audio.muted),a===" "&&this.toggle(),this.title||e.ended&&!fi(e.mode)))return;let o={1:"in",2:"around",3:"out",4:"lamp",5:"seven",6:"rim"};if(o[a]&&e.view(o[a]),a==="r"){this.rejoin();return}a==="l"&&this.change("trueLight"),a==="g"&&this.change("grid"),a==="b"&&this.change("glow"),a==="i"&&this.change("readout"),a==="k"&&(lt("labels").checked=this.labels=!this.labels),a==="t"&&this.open(this.panel==="instruments"?null:"instruments"),a==="c"&&this.open(this.panel==="chapters"?null:"chapters"),a==="n"&&this.save(),a==="j"&&this.drop(),a==="`"&&(this.stats=!this.stats),e.mode!=="escape"&&(a===","||a===".")&&(e.playing=!1,e.seek(e.t+(a==="."?.01:-.01)))}),document.addEventListener("keyup",r=>this.keys.delete(r.key.toLowerCase()));let s=()=>{this.keys.clear(),this.pointers.clear(),this.trials.stop(),e.mode==="escape"&&(e.playing=!1,this.app.renderNow=!0)};window.addEventListener("blur",s),document.addEventListener("visibilitychange",()=>{document.hidden&&s()}),t.addEventListener("webglcontextlost",s)}inputStep(t){let e=this.v,i=this.keys,s=x=>Number(i.has(x)),r=navigator.getGamepads?.()?.find?.(Boolean);r||(this.pad={});let a=0,o=0,l=0,c=0,u=0;if(r){let x=m=>{let y=r.buttons[m]?.pressed,T=y&&!this.pad[m];return this.pad[m]=y,T},g=m=>Math.abs(r.axes[m])>.16?r.axes[m]:0;if(x(0)&&this.toggle(),!this.title){x(1)&&this.rejoin();for(let[m,y]of[[12,"in"],[13,"out"],[14,"around"],[15,"lamp"]])x(m)&&e.view(y);a=g(2),o=g(3),l=g(0),c=g(1),u=(r.buttons[6]?.value||0)-(r.buttons[7]?.value||0)}}if(this.title)return;let f=e.camera.fov*Ct*t*(e.comfort?.42:.93),h=s("arrowright")-s("arrowleft")+a,d=s("arrowup")-s("arrowdown")-o;if(u+=s("-")-s("="),(h||d||u)&&(e.move(h*f,d*f,Math.exp(t*u)),this.wake()),e.mode==="escape"&&this.panel)return;if(e.mode==="escape"&&this.trials.locked&&e.playing&&!e.ended)return Nf;let p=[s("d")-s("a")+l,s("e")-s("q"),s("w")-s("s")+this.burn-c];if(p.some(Boolean)&&e.inFlight&&!e.ended)return e.playing||this.trials.ignite(),e.playing||(e.playing=!0),this.wake(),Ge(p.reduce((x,g,m)=>qt(x,er(e.camera)[m],g),[0,0,0]))}update(t,e){let i=this.v,s=t.F,r=i.camera;if(this.title)return;this.marks!==i.mode+"-"+i.spin&&this.sync();let a=fi(i.mode),o=!this.panel&&(this.hidden||!a&&(i.playing||t.fade>.1)&&!this.pointers.size&&!this.seeking&&e-this.activeAt>(i.playing?this.touch?3500:3e3:5500));document.body.classList.toggle("quiet",o),ye("hud",!a&&(i.readout||this.probe)),a&&this.trials.update(t);let l=i.mode==="tide";ye("return-row",!a&&(l||!!i.look||!!i.free||i.mode==="lab")),ye("drive",!!i.inFlight&&!this.panel);let c=i.ended&&(!a||i.mode==="escape");ye("finish",c),ye("flight-log",c&&i.mode==="escape"),c&&i.mode==="escape"?(It("end-title","Inner horizon"),It("more","Leave experiment"),ye("again",!0)):c&&(It("end-title",l?"Tidal disruption":i.free?"End of flight":i.mode==="crossing"?"One minute inside":i.mode==="lab"?"Inner horizon":"From the Station"),It("end-line",i.free?"Your film is still waiting.":i.mode==="crossing"?"Three minutes remain on your watch.":""),It("more",l?"Leave experiment":i.free||i.mode==="lab"?"Rejoin film":i.mode==="crossing"?"Continue the fall":"Watch the crossing"),ye("again",!i.free&&i.mode!=="lab"));let[u,f]=i.range;this.seeking||(lt("scrub").value=i.progress),lt("scrub").setAttribute("aria-valuetext",pi(i.t-u)),h2(lt("elapsed"),i.progress),It("clock",pi(i.mode==="escape"?i.free.elapsed:i.mode==="lab"?Math.max(0,(f-i.t)*i.scale):i.t-u)),It("length",i.mode==="escape"?" aboard":i.mode==="lab"?" left":" / "+pi(f-u)),It("chapter-title",a?Tl[i.mode]:l?Kf(i.t):i.mode==="film"?Xh[Yh(i.t)]:i.mode==="lab"?"Free look":"The crossing"),i.ended&&a?zl("play","return","Replay (Space)"):zl("play",i.playing?"pause":"play",i.playing?"Pause (Space)":"Play (Space)");let h=[l?"GIANT  \xB7  "+t.hours.toFixed(1)+" h":"",i.trueLight?"TRUE LIGHT":"",i.free?{ship:"ENGINE",orbit:"ORBIT",hover:"HOVER",fall:"FREE FALL"}[i.free.mode]:"",i.speed!==1?i.speed+"\xD7":""].filter(Boolean).join("   \xB7   ");ye("status-line",!a&&!!h),It("status-line",h);let d=xh(r,i.aspect);if(ye("crosshair",!a&&this.probe&&!this.panel),!a&&(i.readout||this.probe)){It("read-r",s.r.toFixed(4));let x=t.behind,g="LIGHT FROM BEHIND";if(this.probe){let{x:y,y:T}=this.mouse,[_,A,b]=d.basis,v=Ge(qt(qt(b,_,(2*y-1)*d.sx),A,(1-2*T)*d.sy)),w=this.app.gpu.lamp;if(t.companion!==!1&&w.visible(r,i.aspect,t.companionYaw)&&w.covers(v))x=1,g="LOCAL SURFACE";else{let P=Qf(t,v,2*d.sy/innerHeight);x=P.g,g=P.type}lt("crosshair").style.left=y*100+"%",lt("crosshair").style.top=T*100+"%"}It("read-g",x>0?x.toFixed(this.probe?5:3)+"\xD7":"\u2014"),It("g-label",g);let m=t.left;It("read-time",Number.isFinite(m)?pi(Math.max(0,m),1):"\u2014"),It("clock-label",i.inFlight?"COAST TO INNER":t.clock||"TO INNER HORIZON")}let p=t.lamps.filter(x=>x.n||this.labels).map(x=>({...x,name:x.n??(x.previous?"EARLY":x.index+1)}));if(this.labels&&!i.ended&&!a){let x=fs(s,Oi,this.starSeed??[Math.PI,0],.036);x?(this.starSeed=x.seed,p.push({d:x.d,name:"PULSAR",star:!0})):this.starSeed=null}if(ye("marker",p.length>0),p.length){let[x,g,m]=d.basis,y=[],T=[];for(let _ of p){let A=Gt(m,_.d);if(A<=0)continue;let b=.5*(1+Gt(_.d,x)/(A*d.sx)),v=.5*(1-Gt(_.d,g)/(A*d.sy));if(b<0||b>1||v<0||v>1)continue;if(i.mode==="alignment"){T.push({x:b,y:v,id:_.index+1});continue}let w=y.find(P=>!_.star&&Math.abs(P.x-b)*innerWidth<41&&Math.abs(P.y-v)*innerHeight<30);w?(w.x+=(b-w.x)/(w.names.length+1),w.y+=(v-w.y)/(w.names.length+1),w.names.push(_.name)):y.push({x:b,y:v,names:[_.name]})}if(i.mode==="alignment"){let _=i.cutout,A=np(ip(T,innerWidth,innerHeight,_?.top??0,_?.bottom??innerHeight,_?.font??11,i.test.selected+1));this.lastLabels!==A&&(lt("marker").innerHTML=A,this.lastLabels=A)}else this.lastLabels=null,lt("marker").innerHTML=y.map(_=>{let A=_.names.join("\xB7")==="1\xB72\xB73\xB74\xB75\xB76\xB77"?"1\u20137":_.names.join("\xB7");return'<b class="'+(_.x>.7?"flip":"")+'" style="left:'+100*_.x+"%;top:"+100*_.y+'%"><span>'+A+"</span></b>"}).join("")}if(this.panel==="instruments"){let{inner:x,outer:g,isco:m}=i.fall.marks;lt("radius").value=zt(Math.log(s.r/this.minR())/Math.log(54/this.minR()),0,1),It("radius-val",s.r.toFixed(4));let y=1.47662504*i.mass*1e6,T=2*.002*299792.458**2/(s.r**3*y**2)*1e3;lt("measurements").innerHTML=vs("Outer \xB7 inner",g.toFixed(3)+" \xB7 "+x.toFixed(3))+vs("Stable orbit",m.toFixed(3))+vs("GM/c\xB3",(kt*i.scale).toFixed(2)+" s")+vs("Outer radius",(y*g/1e6).toFixed(1)+" M km")+vs("Tide over 2 m \u2248",T.toExponential(2)+" m/s\xB2"),lt("travel-stat").innerHTML=vs("Radius",s.r.toFixed(4))+vs("Region",s.r<g?"Inside":"Exterior"),It("travel-help",s.r<g?"Every future direction leads inward. Turn to face out and hold Thrust. The watch estimates remaining coast time.":"Hover holds your radius while frame dragging carries you around. Orbit starts at the innermost stable circular orbit. Select Engine for free flight.")}ye("diagnostics",this.stats),this.stats&&It("diagnostics",this.app.diagnostics())}};var u2=[8,8,12,12,6,.75,.25],d2=[[38,45,50,53,64],[34,41,50,57,60],[36,43,50,55,64],[31,43,50,58,62],[38,45,52,53,60],[41,48,53,57,67],[34,46,50,53,60],[33,45,52,55,62]],f2=[0,2,1,0,3,2,6,7,0,1,2,4,5,2,6,7,3,4,1,5,0,6,3,7,4,0,2,1,4,3,6,0,0,2,3,4,7,4,0,0,0,0,1,3,2,6,4,0,1,3,6,4,2,4,0,1,6,0,3,1,4,7,0,0,0,0,0,2,1,3,4,0],rp=[74,69,76,77,64,65,72,67,69,62,64,69,65,62,57,62],p2=n=>Math.pow(2,n/12),$n=n=>(n=zt(n,0,1),n*n*(3-2*n));function m2(n,t){for(let e=1;e<t.length;e++){if(n>t[e][0])continue;let[i,s]=t[e-1],[r,a]=t[e];return s+(a-s)*$n((n-i)/(r-i))}return t.at(-1)[1]}function g2(){let n=[],t=(e,i,s,r,a,o,l,c)=>n.push({start:e,length:i,instrument:s,amp:a,p:o,attack:l,release:c,rate:p2(r-[45,50,0,0,69][s])});for(let e=0;e<72;e++){let i=e*10,s=d2[f2[e]];if(!(i>=390&&i<430||i===650)){for(let r=0;r<5;r++){let a=[-.16,.25,-.44,.56,.18][r]*(e%3===1?-1:1),o=e>3&&e<33&&r>=2&&r<=3||e>44&&e<61&&r===2,l=[.2,.127,.103,.067,.044][r];t(i+r*.39,15.7-r*.28,o?1:0,s[r],l,a,4.3+r*.39,6.7)}if(e%4!==2&&e<63&&e!==38){let r=rp[e%16];t(i+3.05,5.6,4,r,.057,-.37,.09,3.3),e%3===1&&t(i+6.9,6.7,4,r-5,.032,.58,.09,3.9)}}}t(384,53,0,50,.094,0,11,9),t(393,28,1,57,.024,-.19,10,13),t(425,26,1,50,.055,.27,9,11);for(let e=0;e<4;e++)t(670+e*10.4,7,4,rp[e],.053,.24*Math.sin(e),.16,4);return n}var ap=g2();function op(n){let t=new Int16Array(n);if(t.length!==24e3*47)throw new Error("Instrument bank incomplete");return t}var Gl=class{constructor(t){this.data=t,this.muted=!1,this.levels=[.87,.62,.72],this.tracks=new Map,this.events=new Set}prepare(t=!1){if(!this.ctx){let e=this.ctx=new AudioContext({latencyHint:"interactive"});t&&e.state==="running"&&e.suspend().catch(()=>{}),this.master=e.createGain(),this.master.gain.value=0;let i=this.guard=e.createDynamicsCompressor();i.threshold.value=-7,i.ratio.value=5,i.attack.value=.006,i.release.value=.35,this.master.connect(i),i.connect(e.destination);let s=this.room=e.createConvolver(),r=e.sampleRate*3,a=e.createBuffer(2,r,e.sampleRate),o=322;for(let u=0;u<2;u++){let f=a.getChannelData(u);for(let h=0;h<r;h++)o=Math.imul(o,1664525)+1013904223>>>0,f[h]=(o/2147483648-1)*Math.exp(-6*h/r)*$n(h/700)}s.buffer=a;let l=this.wet=e.createGain();l.gain.value=.31,s.connect(l).connect(this.master),this.buses=this.levels.map(()=>{let u=e.createGain();return u.gain.value=0,u.connect(this.master),u.connect(s),u});let c=0;this.pcm=u2.map(u=>{let f=e.createBuffer(1,u*24e3,24e3),h=f.getChannelData(0);for(let d=0;d<h.length;d++)h[d]=this.data[c++]/32768;return f})}}get audioTap(){return this.tap||(this.tap=this.ctx.createMediaStreamDestination(),this.guard.connect(this.tap)),this.tap}async start(){this.prepare(),this.ctx.state!=="running"&&await this.ctx.resume()}voice(t,e,i,s,r,a=0,o=!1){let l=this.ctx,c=l.createBufferSource(),u=l.createGain(),f=l.createStereoPanner();c.buffer=this.pcm[t],c.loop=o,c.playbackRate.value=i,u.gain.value=r,f.pan.value=s,c.connect(u).connect(f).connect(this.buses[e]),c.start(0,(a%c.buffer.duration+c.buffer.duration)%c.buffer.duration);let h={src:c,gain:u};return e===2&&this.events.add(h),c.onended=()=>{this.events.delete(h),c.disconnect(),u.disconnect(),f.disconnect()},h}reset(){for(let{src:t,gain:e}of[...this.tracks.values(),...this.events])e.gain.setTargetAtTime(0,this.ctx.currentTime,.02),t.stop(this.ctx.currentTime+.12);if(this.events.clear(),this.tracks.clear(),this.wet){let t=this.ctx.currentTime;this.wet.gain.cancelScheduledValues(t),this.wet.gain.setTargetAtTime(0,t,.018),this.wet.gain.setTargetAtTime(.31,t+.4,.37)}this.lastBeacon=this.lastBeat=this.lastTick=void 0}update(t,e,i,s,r=!1,a){if(!this.ctx)return;let o=this.ctx.currentTime,l=!e||this.muted||r||t>=660&&t<661,c=t>=660&&t<=720?$n((720-t)/1.86):1;if(this.master.gain.setTargetAtTime(l?0:1.53*c,o,.023),l){(this.tracks.size||this.events.size)&&this.reset();return}Math.abs(t-(this.lastT??t))>.44&&this.reset(),this.lastT=t;let u=m2(t,[[0,.19],[15,.6],[66,.95],[100,.82],[186,1.12],[254,.57],[308,.93],[358,.72],[385,.51],[409,.22],[419,.094],[422,.094],[447,.57],[511,.72],[573,.61],[622,.4],[649,.19],[659,0],[662,0],[676,.72],[686,.38],[691,.055],[696,.07],[704,.47],[713,.17],[718,0],[720,0]]),f=$n((Math.abs(t-420)-1.4)/17)*$n(Math.abs(t-660)/4)*(.055+.945*$n((Math.abs(t-692)-1.4)/7));this.buses[0].gain.setTargetAtTime(u*this.levels[0],o,.09),this.buses[1].gain.setTargetAtTime(.165*f*this.levels[1],o,.15),this.buses[2].gain.setTargetAtTime(this.levels[2],o,.07),this.tracks.has(-1)||(this.tracks.set(-1,this.voice(2,1,1,-.84,1,t,!0)),this.tracks.set(-2,this.voice(3,1,1,.84,1,t,!0)));for(let x=0;x<ap.length;x++){let g=ap[x],m=t-g.start,y=this.tracks.get(x);if(m<0||m>g.length){y&&(y.gain.gain.setTargetAtTime(0,o,.03),y.src.stop(o+.13),this.tracks.delete(x));continue}y||(y=this.voice(g.instrument,0,g.rate,g.p,0,m*g.rate,g.instrument<2),this.tracks.set(x,y)),y.gain.gain.setTargetAtTime(g.amp*$n(m/g.attack)*$n((g.length-m)/g.release),o,.03)}let h=Math.floor(i),d=Math.floor(t*1.02);this.lastBeat!==void 0&&h!==this.lastBeat&&f>.01&&this.voice(5,2,zt(s,.03,18),.11,.114*f),this.lastTick!==void 0&&d!==this.lastTick&&Math.abs(t-420)>.6&&t<660&&this.voice(6,2,.88,-.28,.011*(1-.6*f));let p=a==null?null:Math.floor(a);p!=null&&this.lastBeacon!=null&&p!==this.lastBeacon&&this.voice(6,2,.63,.38,.052),this.lastBeacon=p,this.lastBeat=h,this.lastTick=d}};var lp=[{file:"geodesics.f64",Type:globalThis.BigUint64Array,stride:52,order:6},{file:"approach.f64",Type:globalThis.BigUint64Array,stride:52,order:5},{file:"station.f64",Type:globalThis.BigUint64Array,stride:59,order:6},{file:"spectra.f32",Type:Uint32Array,stride:4,order:3},{file:"instrument.pcm",Type:Uint16Array,stride:1,order:4}];function x2(n){let t=new Uint8Array(n),e=new DataView(n),i=0,s={};for(let{file:r,Type:a,stride:o,order:l}of lp){let c=a.BYTES_PER_ELEMENT*o,u=e.getUint32(i,!0);if(i+=4,!u||i+u*c>t.length)throw Error("Incomplete "+r);let f=new Uint8Array(u*c);for(let d=0;d<c;d++)for(let p=0;p<u;p++)f[p*c+d]=t[i++];let h=new a(f.buffer);if(a===Uint16Array)for(let d=0;d<h.length;d++)h[d]=h[d]>>>1^-(h[d]&1);for(let d=0;d<l;d++)for(let p=o;p<h.length;p++)h[p]+=h[p-o];s[r]=f.buffer}if(i!==t.length)throw Error("Unknown data format");return s}async function cp(n){if(typeof DecompressionStream=="function"&&globalThis.BigUint64Array)try{let e=await fetch("./flight.bin?v="+n);if(e.ok){let i=e.body.pipeThrough(new DecompressionStream("gzip"));return x2(await new Response(i).arrayBuffer())}}catch{}let t=await Promise.all(lp.map(async({file:e})=>{let i=await fetch("./"+e+(e==="spectra.f32"?"?v=3":""));if(!i.ok)throw Error("Unavailable data file "+e);return[e,await i.arrayBuffer()]}));return Object.fromEntries(t)}var me=new URLSearchParams(location.search),hp=me.has("inspect"),ys=document.getElementById("sky"),Kh=n=>{ys.inert=!1,document.body.classList.remove("loading","chart"),document.getElementById("failure-text").textContent=n.message||"WebGL 2 with hardware acceleration is required.",document.getElementById("failure").hidden=!1,console.error(n)},Jh=class{constructor(t,e,i,s){this.v=new Nl(t,s),this.audio=e,this.gpu=i,this.build=document.body.dataset.build,this.stats=[],this.title=!0,this.last=null,this.lost=!1,this.renderNow=!0,this.frozen=!1,this.quality="auto",this.factor=1,this.sample=[],this.lastRender=0,this.seconds=0,this.ready=!1,this.rows=t,this.controls=new kl(this);let r=i.gl,a=r.getExtension("WEBGL_debug_renderer_info");this.device=a?r.getParameter(a.UNMASKED_RENDERER_WEBGL):"WebGL 2",this.constrained=/SwiftShader|llvmpipe|Adreno|Mali|Apple A/i.test(this.device)||window.innerWidth<630,this.factor=this.constrained?.78:1,this.rescale(),window.addEventListener("resize",()=>{this.rescale(),this.controls.wake()});let o=l=>{this.last=null,this.renderNow=!0,(document.hidden||l.type==="freeze"||l.type==="pagehide")&&this.audio.update(0,!1,0,1)};for(let l of["visibilitychange","freeze","resume"])document.addEventListener(l,o);for(let l of["pagehide","pageshow"])window.addEventListener(l,o);ys.addEventListener("webglcontextlost",l=>{l.preventDefault(),this.lost=!0,this.last=null,this.audio.update(0,!1,0,1)}),ys.addEventListener("webglcontextrestored",async()=>{try{await this.gpu.init(this.constrained),this.lost=!1,this.renderNow=!0,this.last=null}catch(l){Kh(l)}}),this.animate=this.animate.bind(this)}rescale(){let t=innerWidth/Math.max(1,innerHeight);this.v.aspect=t,this.controls.trials.resize();let e=this.quality,i={lite:640,hd:1080,ultra:2160,auto:this.constrained?780:1080}[e],s=e==="auto"?Math.min(devicePixelRatio,2)*this.factor:1,r=i*i*16/9,a=Math.round(Math.min(innerHeight*s,Math.sqrt(r/t),4096/t,2880));this.h=Math.max(2,a),this.w=Math.max(2,Math.round(a*t)),this.renderNow=!0,this.sample=[]}adapt(t){if(this.quality!=="auto"||this.title||!this.v.playing||this.controls.seeking)return;let e=this.sample;if(e.push(t),e.length<100)return;let i=e.sort((o,l)=>o-l),s=i[50],r=i[90];this.sample=[];let a=this.factor;(s>22||r>36)&&(this.factor=Math.max(.51,a-.11)),s<17.4&&r<19.3&&(this.factor=Math.min(1,a+.035)),a!==this.factor&&this.rescale()}config(){let e=!(this.v.mode==="lab"&&!this.v.playing&&this.v.camera.fov<=.2)&&(this.quality==="lite"||this.quality==="auto"&&this.factor<.85);return{w:this.w,h:this.h,detail:e?0:1,limit:e?100:184,step:this.quality==="ultra"?.115:e?.219:.15}}draw(t,e=!0){let i=e&&!this.v.playing&&!this.v.turn&&!this.controls.seeking;this.gpu.render({...t,...this.config(),still:i}),this.scene=t,this.renderNow=!1,this.lastRender=performance.now()}diagnostics(){let t=this.stats.slice(-180).sort((i,s)=>i-s),e=i=>t[Math.floor(t.length*i)]?.toFixed(2)??"\u2014";return[this.build+"  \xB7  "+this.w+" \xD7 "+this.h,this.device.slice(0,62),"median "+e(.5)+"   p95 "+e(.95)+" ms","yaw "+(this.v.camera.yaw/Ct).toFixed(1)+"\xB0   fov "+this.v.camera.fov.toFixed(2)+"\xB0",this.gpu.renderer.info.memory.textures+" textures"].join(`
`)}animate(t){if(this.lost||this.frozen||document.hidden){this.last=null,requestAnimationFrame(this.animate);return}let e=Math.max(0,(t-(this.last??t))*.001);this.last=t;let i=this.v,s=this.controls;try{let r=s.inputStep(Math.min(e,.12));if(this.seconds+=e,this.title)(this.renderNow||!i.comfort&&t-this.lastRender>=55)&&this.draw(oa(i.fall,i.aspect,this.seconds),!1);else{e>0&&i.playing&&!s.seeking&&((hp||s.stats)&&this.stats.push(e*1e3),this.stats.length>13e4&&this.stats.splice(0,1e3),this.adapt(e*1e3));let a=!!i.turn;s.seeking?i.updateLook(0):i.advance(e,r),i.look||i.updateLook(0);let o=i.scene();(i.playing||a||s.seeking||this.renderNow||i.ended&&!this.wasEnded)&&this.draw(o),this.wasEnded=i.ended,s.update(o,t),this.audio.update(o.time,i.playing&&!s.seeking,o.beat,o.pg,i.trueLight,o.beat8)}requestAnimationFrame(this.animate)}catch(r){Kh(r)}}captureFrame(){return new Promise((t,e)=>{this.draw(this.v.scene()),ys.toBlob(i=>i?t(i):e(new Error("Screenshot unavailable")),"image/png")})}async prepareGiant(){if(this.v.star)return;let t=await(this.giantReady??=Wh(this.build));this.gpu.tides||(document.getElementById("star-progress").textContent="Tracing the debris",this.gpu.initTide(t),await this.gpu.compilePasses([this.gpu.tides])),this.v.star=t}async direct(){let t=Number(me.get("chapter")),e=["crossing","film","lab","tide","dual","alignment","escape"].includes(me.get("mode"))?me.get("mode"):null;if(!e&&!(t>=1&&t<=8&&Number.isInteger(t)))return;let i=me.has("t")?Number(me.get("t")):NaN;if(e==="tide"&&(document.getElementById("load-line").textContent="Tracing the debris",await this.prepareGiant()),this.controls.sound(!1),this.controls.run(e||"film",Number.isFinite(i)?zt(i,e==="crossing"?360:0,e==="crossing"?480:720):xs[t-1],!1),e==="alignment"){(me.get("angles")||"").split(",").slice(0,7).forEach((o,l)=>this.v.test.adjust(l,Number(o)));let a=Number(me.get("lamp"))-1;Number.isInteger(a)&&a>=0&&a<7&&(this.v.test.selected=a)}e==="lab"&&(me.has("spin")&&Number.isFinite(+me.get("spin"))&&this.v.setSpin(Math.round(100*zt(+me.get("spin"),0,.99))/100),me.has("r")&&Number.isFinite(+me.get("r"))&&this.v.setRadius(zt(+me.get("r"),.05,54))),!this.v.special&&me.has("mass")&&Number.isFinite(+me.get("mass"))&&this.v.setMass(zt(+me.get("mass"),7.44,744));let s=(me.get("view")||"").split(",").map(Number);s.length===4&&s.every(Number.isFinite)?this.v.target(Vt(s[0]%360,zt(s[1],-89.99,89.99),zt(s[2],.12,125),s[3]%360),!0):e==="lab"&&this.v.target(Vt(0,0,104),!0),this.v.grid=me.get("grid")==="on",this.v.glow=me.get("glow")!=="off",this.v.trueLight=me.get("light")==="true",this.v.disk=e==="tide"?me.get("disk")==="on":me.get("disk")!=="off",this.v.updateLook(0),this.controls.sync(),fi(e)||this.controls.note("Press play to continue from this view.")}flush(){let t=this.gpu.gl;t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4))}async boot(){document.getElementById("load-line").textContent="Focusing the lantern",await this.direct(),this.draw({...oa(this.v.fall,this.v.aspect,0),camera:Vt(-86,3.4,47)},!1),this.title?this.draw(oa(this.v.fall,this.v.aspect,0),!1):this.draw(this.v.scene()),this.flush(),document.body.classList.remove("loading","chart"),ys.inert=!1,this.ready=!0,hp&&(window.player=this,window.universe=this.gpu,window.shot=({r:t=1.6,yaw:e=0,pitch:i=0,fov:s=78,w:r=1280,h:a=720,roll:o=0,...l}={})=>{let c=this.v.fall.atRadius(t),u=oe({...c,theta:(l.theta||80)*Ct,psi:l.psi!=null?l.psi*Ct:c.psi});l.frame==="fixed"&&(u=na(u)),(l.frame==="orbit"||l.frame==="hover")&&(u=or(u,l.frame)),l.ks!=null&&(u.t=l.ks);let f=l.frame||l.theta||l.psi?[]:di(this.v.rows,c.tau)?.lamps??[];return this.gpu.render({F:u,camera:Vt(e,i,s,o),w:r,h:a,lamps:f,...l}),ys.toDataURL("image/png")},window.ready=!0),requestAnimationFrame(this.animate)}};async function v2(){let n=document.body.dataset.build,t=cp(n),e=new Pl(ys),i=e.prepare(),r=(me.get("mode")==="tide"?Wh(n):null)?.then(async d=>(e.initTide(d),await e.compilePasses([e.tides]),d)),a=innerWidth/Math.max(1,innerHeight),o=Math.max(2,Math.round(Math.min(innerHeight*devicePixelRatio,1600/a,1440,Math.sqrt((innerWidth<630?62e4:144e4)/a))));e.chart(oa(ci(),a,0),Math.max(2,Math.round(o*a)),o),document.body.classList.add("chart"),document.getElementById("load-line").textContent="Mapping the stars";let l=t.then(d=>{let p=new Gl(op(d["instrument.pcm"]));if(!me.has("mode")&&!me.has("chapter")&&!document.hidden)try{p.prepare(!0)}catch{p.ctx?.close().catch(()=>{}),p.ctx=null}return p}),[c,u,f]=await Promise.all([t,r,l,e.init(innerWidth<630||navigator.deviceMemory<4,t,i,()=>{document.getElementById("load-line").textContent="Preparing the lens"})]),h=new Jh(Sl(c["geodesics.f64"]),f,e,{approach:Sl(c["approach.f64"]),station:Sl(c["station.f64"],59)});u&&(h.v.star=u),await h.boot()}v2().catch(Kh);
