var Pu=0,gc=1,Lu=2;var Pr=1,Du=2,Ys=3,li=0,an=1,Cn=2,In=0,js=1,xc=2,vc=3,yc=4,po=5;var cs=100,Nu=101,Fu=102,Uu=103,Ou=104,Bu=200,Lr=201,zu=202,ku=203,_c=204,Mc=205,Gu=206,Hu=207,Vu=208,Wu=209,qu=210,Xu=211,Yu=212,ju=213,Zu=214,La=0,Da=1,Na=2,Ds=3,Fa=4,Ua=5,Oa=6,Ba=7,bc=0,Ku=1,Ju=2,ci=0,Sc=1,wc=2,Tc=3,Ac=4,Ec=5,Rc=6,Cc=7;var Ic=300,Ei=301,qi=302,Dr=303,Nr=304,Vn=1e3,ei=1001,za=1002,ue=1003,mo=1004;var Pc=1005;var Me=1006,$u=1007;var Pn=1008;var vn=1009,Lc=1010,Dc=1011,Zs=1012,go=1013,Xn=1014,Ee=1015,Be=1016,xo=1017,vo=1018,hs=1020,Nc=35902,Fc=35899,Uc=1021,Oc=1022,ze=1023,ii=1026,hi=1027,Bc=1028,yo=1029,Xi=1030,_o=1031;var Mo=1033,Fr=33776,Ur=33777,Or=33778,Br=33779,bo=35840,So=35841,wo=35842,To=35843,Ao=36196,Eo=37492,Ro=37496,Co=37488,Io=37489,zr=37490,Po=37491,Lo=37808,Do=37809,No=37810,Fo=37811,Uo=37812,Oo=37813,Bo=37814,zo=37815,ko=37816,Go=37817,Ho=37818,Vo=37819,Wo=37820,qo=37821,Xo=36492,Yo=36494,jo=36495,Zo=36283,Ko=36284,kr=36285,Jo=36286;var ur=2300,ka=2301,Ia=2302,lc=2303,cc=2400,hc=2401,uc=2402;var Qu=3200;var zc=0,td=1,Ri="",gn="srgb",dr="srgb-linear",fr="linear",re="srgb";var Pa=7680;var ed=519,nd=512,id=513,sd=514,kc=515,rd=516,ad=517,Gc=518,Hc=519,od=35044;var ui="300 es",Tn=2e3,pr=2001;function sp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var rp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(rp.Float16Array=Float16Array);function ap(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function mr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ld(){let i=mr("canvas");return i.style.display="block",i}var tu={},Ns=null;function Vc(...i){let t="THREE."+i.shift();Ns?Ns("log",t,...i):console.log(t,...i)}function cd(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ot(...i){i=cd(i);let t="THREE."+i.shift();if(Ns)Ns("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Dt(...i){i=cd(i);let t="THREE."+i.shift();if(Ns)Ns("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function ni(...i){let t=i.join(" ");t in tu||(tu[t]=!0,Ot(...i))}function hd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var ud={[La]:La,[Na]:Oa,[Fa]:Fa,[Ds]:Ua,[Da]:Da,[Oa]:Na,[Ba]:Ba,[Ua]:Ds},si=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},$e=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ul=Math.PI/180,Ga=180/Math.PI;function Gr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return($e[i&255]+$e[i>>8&255]+$e[i>>16&255]+$e[i>>24&255]+"-"+$e[t&255]+$e[t>>8&255]+"-"+$e[t>>16&15|64]+$e[t>>24&255]+"-"+$e[e&63|128]+$e[e>>8&255]+"-"+$e[e>>16&255]+$e[e>>24&255]+$e[n&255]+$e[n>>8&255]+$e[n>>16&255]+$e[n>>24&255]).toLowerCase()}function jt(i,t,e){return Math.max(t,Math.min(e,i))}function op(i,t){return(i%t+t)%t}function Ol(i,t,e){return(1-e)*i+e*t}function $o(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Wc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function lp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Wc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function cp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Wc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var _t=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},En=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],u=n[s+2],d=n[s+3],h=r[a+0],f=r[a+1],p=r[a+2],v=r[a+3];if(d!==v||l!==h||c!==f||u!==p){let g=l*h+c*f+u*p+d*v;g<0&&(h=-h,f=-f,p=-p,v=-v,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),A=Math.sin(y);m=Math.sin(m*y)/A,o=Math.sin(o*y)/A,l=l*m+h*o,c=c*m+f*o,u=u*m+p*o,d=d*m+v*o}else{l=l*m+h*o,c=c*m+f*o,u=u*m+p*o,d=d*m+v*o;let y=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=y,c*=y,u*=y,d*=y}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],u=n[s+3],d=r[a],h=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+u*d+l*f-c*h,t[e+1]=l*p+u*h+c*d-o*f,t[e+2]=c*p+u*f+o*h-l*d,t[e+3]=u*p-o*d-l*h-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(s/2),d=o(r/2),h=l(n/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=h*u*d+c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d-h*f*p;break;case"YXZ":this._x=h*u*d+c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d+h*f*p;break;case"ZXY":this._x=h*u*d-c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d-h*f*p;break;case"ZYX":this._x=h*u*d-c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d+h*f*p;break;case"YZX":this._x=h*u*d+c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d-h*f*p;break;case"XZY":this._x=h*u*d-c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d+h*f*p;break;default:Ot("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],d=e[10],h=n+o+d;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(u-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(jt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-s*o,this._w=a*u-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(eu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(eu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),u=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*u,this.y=n+l*u+o*c-r*d,this.z=s+l*d+r*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Bl.copy(this).projectOnVector(t),this.sub(Bl)}reflect(t){return this.sub(Bl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Bl=new D,eu=new En,Nt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],d=n[7],h=n[2],f=n[5],p=n[8],v=s[0],g=s[3],m=s[6],y=s[1],A=s[4],_=s[7],T=s[2],b=s[5],x=s[8];return r[0]=a*v+o*y+l*T,r[3]=a*g+o*A+l*b,r[6]=a*m+o*_+l*x,r[1]=c*v+u*y+d*T,r[4]=c*g+u*A+d*b,r[7]=c*m+u*_+d*x,r[2]=h*v+f*y+p*T,r[5]=h*g+f*A+p*b,r[8]=h*m+f*_+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-n*r*u+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],d=u*a-o*c,h=o*l-u*r,f=c*r-a*l,p=e*d+n*h+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=d*v,t[1]=(s*c-u*n)*v,t[2]=(o*n-s*a)*v,t[3]=h*v,t[4]=(u*e-s*l)*v,t[5]=(s*r-o*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return ni("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(zl.makeScale(t,e)),this}rotate(t){return ni("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(zl.makeRotation(-t)),this}translate(t,e){return ni("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(zl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zl=new Nt,nu=new Nt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),iu=new Nt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function hp(){let i={enabled:!0,workingColorSpace:dr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===re&&(s.r=Ti(s.r),s.g=Ti(s.g),s.b=Ti(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===re&&(s.r=Ls(s.r),s.g=Ls(s.g),s.b=Ls(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ri?fr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[dr]:{primaries:t,whitePoint:n,transfer:fr,toXYZ:nu,fromXYZ:iu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:t,whitePoint:n,transfer:re,toXYZ:nu,fromXYZ:iu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),i}var te=hp();function Ti(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ls(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ys,Ha=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ys===void 0&&(ys=mr("canvas")),ys.width=t.width,ys.height=t.height;let s=ys.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=ys}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=mr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ti(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ti(e[n]/255)*255):e[n]=Ti(e[n]);return{data:e,width:t.width,height:t.height}}else return Ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},up=0,Fs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:up++}),this.uuid=Gr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(kl(s[a].image)):r.push(kl(s[a]))}else r=kl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function kl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ha.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ot("Texture: Unable to serialize Texture."),{})}var dp=0,Gl=new D,ln=class i extends si{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ei,s=ei,r=Me,a=Pn,o=ze,l=vn,c=i.DEFAULT_ANISOTROPY,u=Ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=Gr(),this.name="",this.source=new Fs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new _t(0,0),this.repeat=new _t(1,1),this.center=new _t(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Nt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Gl).x}get height(){return this.source.getSize(Gl).y}get depth(){return this.source.getSize(Gl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ot(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ot(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ic)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Vn:t.x=t.x-Math.floor(t.x);break;case ei:t.x=t.x<0?0:1;break;case za:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Vn:t.y=t.y-Math.floor(t.y);break;case ei:t.y=t.y<0?0:1;break;case za:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ln.DEFAULT_IMAGE=null;ln.DEFAULT_MAPPING=Ic;ln.DEFAULT_ANISOTROPY=1;var ie=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=jt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],u=l[4],d=l[8],h=l[1],f=l[5],p=l[9],v=l[2],g=l[6],m=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-v)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+v)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let A=(c+1)/2,_=(f+1)/2,T=(m+1)/2,b=(u+h)/4,x=(d+v)/4,w=(p+g)/4;return A>_&&A>T?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=b/n,r=x/n):_>T?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=b/s,r=w/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=x/r,s=w/r),this.set(n,s,r,e),this}let y=Math.sqrt((g-p)*(g-p)+(d-v)*(d-v)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(d-v)/y,this.z=(h-u)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this.w=jt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this.w=jt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Va=class extends si{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Me,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ie(0,0,t,e),this.scissorTest=!1,this.viewport=new ie(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new ln({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Me,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Fs(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},rn=class extends Va{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},gr=class extends ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ue,this.minFilter=ue,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Us=class extends ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ue,this.minFilter=ue,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ae=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,l,c,u,d,h,f,p,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,u,d,h,f,p,v,g)}set(t,e,n,s,r,a,o,l,c,u,d,h,f,p,v,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=u,m[10]=d,m[14]=h,m[3]=f,m[7]=p,m[11]=v,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/_s.setFromMatrixColumn(t,0).length(),r=1/_s.setFromMatrixColumn(t,1).length(),a=1/_s.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let h=a*u,f=a*d,p=o*u,v=o*d;e[0]=l*u,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=h-v*c,e[9]=-o*l,e[2]=v-h*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){let h=l*u,f=l*d,p=c*u,v=c*d;e[0]=h+v*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*d,e[5]=a*u,e[9]=-o,e[2]=f*o-p,e[6]=v+h*o,e[10]=a*l}else if(t.order==="ZXY"){let h=l*u,f=l*d,p=c*u,v=c*d;e[0]=h-v*o,e[4]=-a*d,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*u,e[9]=v-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let h=a*u,f=a*d,p=o*u,v=o*d;e[0]=l*u,e[4]=p*c-f,e[8]=h*c+v,e[1]=l*d,e[5]=v*c+h,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let h=a*l,f=a*c,p=o*l,v=o*c;e[0]=l*u,e[4]=v-h*d,e[8]=p*d+f,e[1]=d,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=f*d+p,e[10]=h-v*d}else if(t.order==="XZY"){let h=a*l,f=a*c,p=o*l,v=o*c;e[0]=l*u,e[4]=-d,e[8]=c*u,e[1]=h*d+v,e[5]=a*u,e[9]=f*d-p,e[2]=p*d-f,e[6]=o*u,e[10]=v*d+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(fp,t,pp)}lookAt(t,e,n){let s=this.elements;return pn.subVectors(t,e),pn.lengthSq()===0&&(pn.z=1),pn.normalize(),Fi.crossVectors(n,pn),Fi.lengthSq()===0&&(Math.abs(n.z)===1?pn.x+=1e-4:pn.z+=1e-4,pn.normalize(),Fi.crossVectors(n,pn)),Fi.normalize(),ia.crossVectors(pn,Fi),s[0]=Fi.x,s[4]=ia.x,s[8]=pn.x,s[1]=Fi.y,s[5]=ia.y,s[9]=pn.y,s[2]=Fi.z,s[6]=ia.z,s[10]=pn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],d=n[5],h=n[9],f=n[13],p=n[2],v=n[6],g=n[10],m=n[14],y=n[3],A=n[7],_=n[11],T=n[15],b=s[0],x=s[4],w=s[8],I=s[12],R=s[1],N=s[5],U=s[9],P=s[13],O=s[2],G=s[6],H=s[10],B=s[14],j=s[3],W=s[7],X=s[11],Q=s[15];return r[0]=a*b+o*R+l*O+c*j,r[4]=a*x+o*N+l*G+c*W,r[8]=a*w+o*U+l*H+c*X,r[12]=a*I+o*P+l*B+c*Q,r[1]=u*b+d*R+h*O+f*j,r[5]=u*x+d*N+h*G+f*W,r[9]=u*w+d*U+h*H+f*X,r[13]=u*I+d*P+h*B+f*Q,r[2]=p*b+v*R+g*O+m*j,r[6]=p*x+v*N+g*G+m*W,r[10]=p*w+v*U+g*H+m*X,r[14]=p*I+v*P+g*B+m*Q,r[3]=y*b+A*R+_*O+T*j,r[7]=y*x+A*N+_*G+T*W,r[11]=y*w+A*U+_*H+T*X,r[15]=y*I+A*P+_*B+T*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],d=t[6],h=t[10],f=t[14],p=t[3],v=t[7],g=t[11],m=t[15],y=l*f-c*h,A=o*f-c*d,_=o*h-l*d,T=a*f-c*u,b=a*h-l*u,x=a*d-o*u;return e*(v*y-g*A+m*_)-n*(p*y-g*T+m*b)+s*(p*A-v*T+m*x)-r*(p*_-v*b+g*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],u=t[10];return e*(a*u-o*c)-n*(r*u-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],d=t[9],h=t[10],f=t[11],p=t[12],v=t[13],g=t[14],m=t[15],y=e*o-n*a,A=e*l-s*a,_=e*c-r*a,T=n*l-s*o,b=n*c-r*o,x=s*c-r*l,w=u*v-d*p,I=u*g-h*p,R=u*m-f*p,N=d*g-h*v,U=d*m-f*v,P=h*m-f*g,O=y*P-A*U+_*N+T*R-b*I+x*w;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/O;return t[0]=(o*P-l*U+c*N)*G,t[1]=(s*U-n*P-r*N)*G,t[2]=(v*x-g*b+m*T)*G,t[3]=(h*b-d*x-f*T)*G,t[4]=(l*R-a*P-c*I)*G,t[5]=(e*P-s*R+r*I)*G,t[6]=(g*_-p*x-m*A)*G,t[7]=(u*x-h*_+f*A)*G,t[8]=(a*U-o*R+c*w)*G,t[9]=(n*R-e*U-r*w)*G,t[10]=(p*b-v*_+m*y)*G,t[11]=(d*_-u*b-f*y)*G,t[12]=(o*I-a*N-l*w)*G,t[13]=(e*N-n*I+s*w)*G,t[14]=(v*A-p*T-g*y)*G,t[15]=(u*T-d*A+h*y)*G,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+n,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,u=a+a,d=o+o,h=r*c,f=r*u,p=r*d,v=a*u,g=a*d,m=o*d,y=l*c,A=l*u,_=l*d,T=n.x,b=n.y,x=n.z;return s[0]=(1-(v+m))*T,s[1]=(f+_)*T,s[2]=(p-A)*T,s[3]=0,s[4]=(f-_)*b,s[5]=(1-(h+m))*b,s[6]=(g+y)*b,s[7]=0,s[8]=(p+A)*x,s[9]=(g-y)*x,s[10]=(1-(h+v))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=_s.set(s[0],s[1],s[2]).length(),o=_s.set(s[4],s[5],s[6]).length(),l=_s.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Bn.copy(this);let c=1/a,u=1/o,d=1/l;return Bn.elements[0]*=c,Bn.elements[1]*=c,Bn.elements[2]*=c,Bn.elements[4]*=u,Bn.elements[5]*=u,Bn.elements[6]*=u,Bn.elements[8]*=d,Bn.elements[9]*=d,Bn.elements[10]*=d,e.setFromRotationMatrix(Bn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=Tn,l=!1){let c=this.elements,u=2*r/(e-t),d=2*r/(n-s),h=(e+t)/(e-t),f=(n+s)/(n-s),p,v;if(l)p=r/(a-r),v=a*r/(a-r);else if(o===Tn)p=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===pr)p=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Tn,l=!1){let c=this.elements,u=2/(e-t),d=2/(n-s),h=-(e+t)/(e-t),f=-(n+s)/(n-s),p,v;if(l)p=1/(a-r),v=a/(a-r);else if(o===Tn)p=-2/(a-r),v=-(a+r)/(a-r);else if(o===pr)p=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},_s=new D,Bn=new ae,fp=new D(0,0,0),pp=new D(1,1,1),Fi=new D,ia=new D,pn=new D,su=new ae,ru=new En,Os=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],d=s[2],h=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(jt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-jt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(jt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-jt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-jt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return su.makeRotationFromQuaternion(t),this.setFromRotationMatrix(su,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ru.setFromEuler(this),this.setFromQuaternion(ru,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Os.DEFAULT_ORDER="XYZ";var Bs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},mp=0,au=new D,Ms=new En,yi=new ae,sa=new D,rr=new D,gp=new D,xp=new En,ou=new D(1,0,0),lu=new D(0,1,0),cu=new D(0,0,1),hu={type:"added"},vp={type:"removed"},bs={type:"childadded",child:null},Hl={type:"childremoved",child:null},Vl=!0,Wl=!0,ri=class i extends si{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mp++}),this.uuid=Gr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new D,e=new Os,n=new En,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ae},normalMatrix:{value:new Nt}}),this.matrix=new ae,this.matrixWorld=new ae,this.matrixAutoUpdate=Vl,this.matrixWorldAutoUpdate=Wl,this.matrixWorldNeedsUpdate=!1,this.layers=new Bs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ms.setFromAxisAngle(t,e),this.quaternion.multiply(Ms),this}rotateOnWorldAxis(t,e){return Ms.setFromAxisAngle(t,e),this.quaternion.premultiply(Ms),this}rotateX(t){return this.rotateOnAxis(ou,t)}rotateY(t){return this.rotateOnAxis(lu,t)}rotateZ(t){return this.rotateOnAxis(cu,t)}translateOnAxis(t,e){return au.copy(t).applyQuaternion(this.quaternion),this.position.add(au.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ou,t)}translateY(t){return this.translateOnAxis(lu,t)}translateZ(t){return this.translateOnAxis(cu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(yi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?sa.copy(t):sa.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),rr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yi.lookAt(rr,sa,this.up):yi.lookAt(sa,rr,this.up),this.quaternion.setFromRotationMatrix(yi),s&&(yi.extractRotation(s.matrixWorld),Ms.setFromRotationMatrix(yi),this.quaternion.premultiply(Ms.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Dt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(hu),bs.child=t,this.dispatchEvent(bs),bs.child=null):Dt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(vp),Hl.child=t,this.dispatchEvent(Hl),Hl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),yi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),yi.multiply(t.parent.matrixWorld)),t.applyMatrix4(yi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(hu),bs.child=t,this.dispatchEvent(bs),bs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rr,t,gp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rr,xp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),d=a(t.shapes),h=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),d.length>0&&(n.shapes=d),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Vl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Vl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Wl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Wl=t}};ri.DEFAULT_UP=new D(0,1,0);var wi=class extends ri{constructor(){super(),this.isGroup=!0,this.type="Group"}},yp={type:"move"},zs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new wi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new wi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new wi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,n),m=this._getHandJoint(c,v);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&h>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(yp)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new wi;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},dd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},zn={h:0,s:0,l:0},ns={h:0,s:0,l:0};function ql(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var ee=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=gn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=te.workingColorSpace){return this.r=t,this.g=e,this.b=n,te.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=te.workingColorSpace){if(t=op(t,1),e=jt(e,0,1),n=jt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ql(a,r,t+1/3),this.g=ql(a,r,t),this.b=ql(a,r,t-1/3)}return te.colorSpaceToWorking(this,s),this}setStyle(t,e=gn){function n(r){r!==void 0&&parseFloat(r)<1&&Ot("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ot("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ot("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=gn){let n=dd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ot("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ti(t.r),this.g=Ti(t.g),this.b=Ti(t.b),this}copyLinearToSRGB(t){return this.r=Ls(t.r),this.g=Ls(t.g),this.b=Ls(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=gn){return te.workingToColorSpace(Qe.copy(this),t),Math.round(jt(Qe.r*255,0,255))*65536+Math.round(jt(Qe.g*255,0,255))*256+Math.round(jt(Qe.b*255,0,255))}getHexString(t=gn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.workingToColorSpace(Qe.copy(this),e);let n=Qe.r,s=Qe.g,r=Qe.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=u<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=te.workingColorSpace){return te.workingToColorSpace(Qe.copy(this),e),t.r=Qe.r,t.g=Qe.g,t.b=Qe.b,t}getStyle(t=gn){te.workingToColorSpace(Qe.copy(this),t);let e=Qe.r,n=Qe.g,s=Qe.b;return t!==gn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(zn),this.setHSL(zn.h+t,zn.s+e,zn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(zn),t.getHSL(ns),zn.s===0&&(zn.h=ns.h),ns.s===0&&(ns.h=zn.h);let n=Ol(zn.h,ns.h,e),s=Ol(zn.s,ns.s,e),r=Ol(zn.l,ns.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qe=new ee;ee.NAMES=dd;var kn=new D,_i=new D,Xl=new D,Mi=new D,Ss=new D,ws=new D,uu=new D,Yl=new D,jl=new D,Zl=new D,Kl=new ie,Jl=new ie,$l=new ie,xr=class i{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),kn.subVectors(t,e),s.cross(kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){kn.subVectors(s,e),_i.subVectors(n,e),Xl.subVectors(t,e);let a=kn.dot(kn),o=kn.dot(_i),l=kn.dot(Xl),c=_i.dot(_i),u=_i.dot(Xl),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let h=1/d,f=(c*l-o*u)*h,p=(a*u-o*l)*h;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Mi)===null?!1:Mi.x>=0&&Mi.y>=0&&Mi.x+Mi.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Mi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Mi.x),l.addScaledVector(a,Mi.y),l.addScaledVector(o,Mi.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return Kl.setScalar(0),Jl.setScalar(0),$l.setScalar(0),Kl.fromBufferAttribute(t,e),Jl.fromBufferAttribute(t,n),$l.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Kl,r.x),a.addScaledVector(Jl,r.y),a.addScaledVector($l,r.z),a}static isFrontFacing(t,e,n,s){return kn.subVectors(n,e),_i.subVectors(t,e),kn.cross(_i).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return kn.subVectors(this.c,this.b),_i.subVectors(this.a,this.b),kn.cross(_i).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Ss.subVectors(s,n),ws.subVectors(r,n),Yl.subVectors(t,n);let l=Ss.dot(Yl),c=ws.dot(Yl);if(l<=0&&c<=0)return e.copy(n);jl.subVectors(t,s);let u=Ss.dot(jl),d=ws.dot(jl);if(u>=0&&d<=u)return e.copy(s);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),e.copy(n).addScaledVector(Ss,a);Zl.subVectors(t,r);let f=Ss.dot(Zl),p=ws.dot(Zl);if(p>=0&&f<=p)return e.copy(r);let v=f*c-l*p;if(v<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(ws,o);let g=u*p-f*d;if(g<=0&&d-u>=0&&f-p>=0)return uu.subVectors(r,s),o=(d-u)/(d-u+(f-p)),e.copy(s).addScaledVector(uu,o);let m=1/(g+v+h);return a=v*m,o=h*m,e.copy(n).addScaledVector(Ss,a).addScaledVector(ws,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},zi=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Gn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Gn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Gn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Gn):Gn.fromBufferAttribute(r,a),Gn.applyMatrix4(t.matrixWorld),this.expandByPoint(Gn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ra.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ra.copy(n.boundingBox)),ra.applyMatrix4(t.matrixWorld),this.union(ra)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Gn),Gn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(ar),aa.subVectors(this.max,ar),Ts.subVectors(t.a,ar),As.subVectors(t.b,ar),Es.subVectors(t.c,ar),!Ql(_p,Ts,As,Es,aa)))return!1;Ui.subVectors(As,Ts),Oi.subVectors(Es,As),is.subVectors(Ts,Es);let e=[0,-Ui.z,Ui.y,0,-Oi.z,Oi.y,0,-is.z,is.y,Ui.z,0,-Ui.x,Oi.z,0,-Oi.x,is.z,0,-is.x,-Ui.y,Ui.x,0,-Oi.y,Oi.x,0,-is.y,is.x,0];return Ql(e,Ts,As,Es,aa)?(oa.crossVectors(Ui,Oi),e=[oa.x,oa.y,oa.z],Ql(e,Ts,As,Es,aa)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Gn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Gn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(bi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),bi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),bi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),bi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),bi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),bi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),bi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),bi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(bi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},bi=[new D,new D,new D,new D,new D,new D,new D,new D],Gn=new D,ra=new zi,Ts=new D,As=new D,Es=new D,Ui=new D,Oi=new D,is=new D,ar=new D,aa=new D,oa=new D,ss=new D,_p=[1,0,0,0,1,0,0,0,1];function Ql(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ss.fromArray(i,r);let o=s.x*Math.abs(ss.x)+s.y*Math.abs(ss.y)+s.z*Math.abs(ss.z),l=t.dot(ss),c=e.dot(ss),u=n.dot(ss);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var Ie=new D,la=new _t,Mp=0,An=class extends si{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Mp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=od,this.updateRanges=[],this.gpuType=Ee,this.version=0,this._normalizationScale=t!==void 0?Wc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)la.fromBufferAttribute(this,e),la.applyMatrix3(t),this.setXY(e,la.x,la.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):lp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):cp(t,this.array)}};var ks=class extends An{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Gs=class extends An{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Jt=class extends An{constructor(t,e,n){super(new Float32Array(t),e,n)}},bp=new zi,or=new D,tc=new D,os=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):bp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;or.subVectors(t,this.center);let e=or.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(or,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(tc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(or.copy(t.center).add(tc)),this.expandByPoint(or.copy(t.center).sub(tc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Sp=0,wn=new ae,ec=new ri,Rs=new D,mn=new zi,lr=new zi,Qn=new D,ca=new D,ha=new D,Ae=class i extends si{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=Gr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(sp(t)?Gs:ks)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Nt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return wn.makeRotationFromQuaternion(t),this.applyMatrix4(wn),this}rotateX(t){return wn.makeRotationX(t),this.applyMatrix4(wn),this}rotateY(t){return wn.makeRotationY(t),this.applyMatrix4(wn),this}rotateZ(t){return wn.makeRotationZ(t),this.applyMatrix4(wn),this}translate(t,e,n){return wn.makeTranslation(t,e,n),this.applyMatrix4(wn),this}scale(t,e,n){return wn.makeScale(t,e,n),this.applyMatrix4(wn),this}lookAt(t){return ec.lookAt(t),ec.updateMatrix(),this.applyMatrix4(ec.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new zi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];mn.setFromBufferAttribute(r),this.morphTargetsRelative?(ca.addVectors(this.boundingBox.min,mn.min),ha.addVectors(this.boundingBox.max,mn.max),this.boundingBox.expandByPoint(ca),this.boundingBox.expandByPoint(ha)):(this.boundingBox.expandByPoint(mn.min),this.boundingBox.expandByPoint(mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Dt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new os);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];lr.setFromBufferAttribute(o),this.morphTargetsRelative?(ca.addVectors(mn.min,lr.min),ha.addVectors(mn.max,lr.max),mn.expandByPoint(ca),mn.expandByPoint(ha)):(mn.expandByPoint(lr.min),mn.expandByPoint(lr.max))}mn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Qn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Qn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Qn.fromBufferAttribute(o,c),l&&(Rs.fromBufferAttribute(t,c),Qn.add(Rs)),s=Math.max(s,n.distanceToSquared(Qn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Dt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new An(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new D,l[I]=new D;let u=new D,d=new D,h=new D,f=new _t,p=new _t,v=new _t,g=new D,m=new D;function y(I,R,N){c[I]=c[R]=c[N]=1,u.fromBufferAttribute(n,I),d.fromBufferAttribute(n,R),h.fromBufferAttribute(n,N),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,R),v.fromBufferAttribute(r,N),d.sub(u),h.sub(u),p.sub(f),v.sub(f);let U=1/(p.x*v.y-v.x*p.y);isFinite(U)&&(g.copy(d).multiplyScalar(v.y).addScaledVector(h,-p.y).multiplyScalar(U),m.copy(h).multiplyScalar(p.x).addScaledVector(d,-v.x).multiplyScalar(U),o[I].add(g),o[R].add(g),o[N].add(g),l[I].add(m),l[R].add(m),l[N].add(m))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let I=0,R=A.length;I<R;++I){let N=A[I],U=N.start,P=N.count;for(let O=U,G=Math.min(t.count,U+P);O<G;O+=3)y(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let _=new D,T=new D,b=new D,x=new D;function w(I){b.fromBufferAttribute(s,I),x.copy(b);let R=o[I];_.copy(R),_.sub(b.multiplyScalar(b.dot(R))).normalize(),_.lengthSq()===0&&(Math.abs(x.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(x,_).normalize()),T.crossVectors(x,R);let U=T.dot(l[I])<0?-1:1;a.setXYZW(I,_.x,_.y,_.z,U)}for(let I=0,R=n.count;I<R;++I)c[I]&&w(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new An(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);let s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,u=new D,d=new D;if(t)for(let h=0,f=t.count;h<f;h+=3){let p=t.getX(h+0),v=t.getX(h+1),g=t.getX(h+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,g),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),o.add(u),l.add(u),c.add(u),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,f=e.count;h<f;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,r),d.subVectors(s,r),u.cross(d),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Qn.fromBufferAttribute(t,e),Qn.normalize(),t.setXYZ(e,Qn.x,Qn.y,Qn.z)}toNonIndexed(){function t(o,l){let c=o.array,u=o.itemSize,d=o.normalized,h=new c.constructor(l.length*u),f=0,p=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*u;for(let m=0;m<u;m++)h[p++]=c[f++]}return new An(h,u,d)}if(this.index===null)return Ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,d=c.length;u<d;u++){let h=c[u],f=t(h,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let f=c[d];u.push(f.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],d=r[c];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,u=a.length;c<u;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var nc=new D,wp=new D,Tp=new Nt,Hn=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=nc.subVectors(n,e).cross(wp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(nc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Tp.getNormalMatrix(t),s=this.coplanarPoint(nc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Ap=0,ki=class extends si{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ap++}),this.uuid=Gr(),this.name="",this.type="Material",this.blending=js,this.side=li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_c,this.blendDst=Mc,this.blendEquation=cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ee(0,0,0),this.blendAlpha=0,this.depthFunc=Ds,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ed,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Pa,this.stencilZFail=Pa,this.stencilZPass=Pa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ot(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ot(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ee().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Hn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new _t().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new _t().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Si=new D,ic=new D,ua=new D,da=new D,Hs=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Si)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Si.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Si.copy(this.origin).addScaledVector(this.direction,e),Si.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ic.copy(t).add(e).multiplyScalar(.5),ua.copy(e).sub(t).normalize(),da.copy(this.origin).sub(ic);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ua),o=da.dot(this.direction),l=-da.dot(ua),c=da.lengthSq(),u=Math.abs(1-a*a),d,h,f,p;if(u>0)if(d=a*l-o,h=a*o-l,p=r*u,d>=0)if(h>=-p)if(h<=p){let v=1/u;d*=v,h*=v,f=d*(d+a*h+2*o)+h*(a*d+h+2*l)+c}else h=r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*l)+c;else h<=-p?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c):h<=p?(d=0,h=Math.min(Math.max(-r,-l),r),f=h*(h+2*l)+c):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(ic).addScaledVector(ua,h),f}intersectSphere(t,e){if(t.radius<0)return null;Si.subVectors(t.center,this.origin);let n=Si.dot(this.direction),s=Si.dot(Si)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-h.z)*d,l=(t.max.z-h.z)*d):(o=(t.max.z-h.z)*d,l=(t.min.z-h.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Si)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,d=t.x-a.x,h=t.y-a.y,f=t.z-a.z,p=e.x-a.x,v=e.y-a.y,g=e.z-a.z,m=n.x-a.x,y=n.y-a.y,A=n.z-a.z,_=Math.abs(l),T=Math.abs(c),b=Math.abs(u),x,w,I,R,N,U,P,O,G,H,B,j;if(_>=T&&_>=b?(I=l,U=d,G=p,j=m,l>=0?(x=c,w=u,R=h,N=f,P=v,O=g,H=y,B=A):(x=u,w=c,R=f,N=h,P=g,O=v,H=A,B=y)):T>=b?(I=c,U=h,G=v,j=y,c>=0?(x=u,w=l,R=f,N=d,P=g,O=p,H=A,B=m):(x=l,w=u,R=d,N=f,P=p,O=g,H=m,B=A)):(I=u,U=f,G=g,j=A,u>=0?(x=l,w=c,R=d,N=h,P=p,O=v,H=m,B=y):(x=c,w=l,R=h,N=d,P=v,O=p,H=y,B=m)),I===0)return null;let W=x/I,X=w/I,Q=1/I,ct=R-W*U,Et=N-X*U,Y=P-W*G,st=O-X*G,vt=H-W*j,bt=B-X*j,rt=vt*st-bt*Y,Lt=ct*bt-Et*vt,le=Y*Et-st*ct;if(s){if(rt<0||Lt<0||le<0)return null}else if((rt<0||Lt<0||le<0)&&(rt>0||Lt>0||le>0))return null;let Rt=rt+Lt+le;if(Rt===0)return null;let Zt=Q*(rt*U+Lt*G+le*j);return(Rt>0?Zt<0:Zt>0)?null:this.at(Zt/Rt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Wa=class extends ki{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Os,this.combine=bc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},du=new ae,rs=new Hs,fa=new os,fu=new D,pa=new D,ma=new D,ga=new D,pu=new D,mu=new D,gu=new D,xa=new _t,va=new _t,ya=new _t,sc=new ie,_a=new ie,xu=new D,Ma=new D,Xe=class extends ri{constructor(t=new Ae,e=new Wa){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){_a.setScalar(0);for(let c=0,u=a.length;c<u;c++){let d=l[c];d!==0&&(sc.fromBufferAttribute(a[c],e),o?_a.addScaledVector(sc,d):_a.addScaledVector(sc.sub(n),d))}n.add(_a)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fa.copy(n.boundingSphere),fa.applyMatrix4(r),rs.copy(t.ray).recast(t.near),!(fa.containsPoint(rs.origin)===!1&&(rs.intersectSphere(fa,fu)===null||rs.origin.distanceToSquared(fu)>(t.far-t.near)**2))&&(du.copy(r).invert(),rs.copy(t.ray).applyMatrix4(du),!(n.boundingBox!==null&&rs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,rs)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,v=h.length;p<v;p++){let g=h[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),A=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let _=y,T=A;_<T;_+=3){let b=o.getX(_),x=o.getX(_+1),w=o.getX(_+2);s=ba(this,m,t,n,c,u,d,b,x,w),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let g=p,m=v;g<m;g+=3){let y=o.getX(g),A=o.getX(g+1),_=o.getX(g+2);s=ba(this,a,t,n,c,u,d,y,A,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,v=h.length;p<v;p++){let g=h[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),A=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let _=y,T=A;_<T;_+=3){let b=_,x=_+1,w=_+2;s=ba(this,m,t,n,c,u,d,b,x,w),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=p,m=v;g<m;g+=3){let y=g,A=g+1,_=g+2;s=ba(this,a,t,n,c,u,d,y,A,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Ep(i,t,e,n,s,r,a,o){let l;if(t.side===an?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===li,o),l===null)return null;Ma.copy(o),Ma.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Ma);return c<e.near||c>e.far?null:{distance:c,point:Ma.clone(),object:i}}function ba(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,pa),i.getVertexAttribute("position",l,ma),i.getVertexAttribute("position",c,ga);let u=Ep(i,t,e,n,pa,ma,ga,xu);if(u){let d=new D;xr.getBarycoord(xu,pa,ma,ga,d),s&&(i.getVertexAttribute("uv",o,xa),i.getVertexAttribute("uv",l,va),i.getVertexAttribute("uv",c,ya),u.uv=new _t().addScaledVector(xa,d.x).addScaledVector(va,d.y).addScaledVector(ya,d.z)),r&&(i.getVertexAttribute("uv1",o,xa),i.getVertexAttribute("uv1",l,va),i.getVertexAttribute("uv1",c,ya),u.uv1=new _t().addScaledVector(xa,d.x).addScaledVector(va,d.y).addScaledVector(ya,d.z)),a&&(i.getVertexAttribute("normal",o,pu),i.getVertexAttribute("normal",l,mu),i.getVertexAttribute("normal",c,gu),u.normal=new D().addScaledVector(pu,d.x).addScaledVector(mu,d.y).addScaledVector(gu,d.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new D,materialIndex:0};xr.getNormal(pa,ma,ga,h.normal),u.face=h,u.barycoord=d}return u}var ai=class extends ln{constructor(t=null,e=1,n=1,s,r,a,o,l,c=ue,u=ue,d,h){super(null,a,o,l,c,u,s,r,d,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var as=new os,Rp=new _t(.5,.5),Sa=new D,ls=class{constructor(t=new Hn,e=new Hn,n=new Hn,s=new Hn,r=new Hn,a=new Hn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Tn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],d=r[5],h=r[6],f=r[7],p=r[8],v=r[9],g=r[10],m=r[11],y=r[12],A=r[13],_=r[14],T=r[15];if(s[0].setComponents(c-a,f-u,m-p,T-y).normalize(),s[1].setComponents(c+a,f+u,m+p,T+y).normalize(),s[2].setComponents(c+o,f+d,m+v,T+A).normalize(),s[3].setComponents(c-o,f-d,m-v,T-A).normalize(),n)s[4].setComponents(l,h,g,_).normalize(),s[5].setComponents(c-l,f-h,m-g,T-_).normalize();else if(s[4].setComponents(c-l,f-h,m-g,T-_).normalize(),e===Tn)s[5].setComponents(c+l,f+h,m+g,T+_).normalize();else if(e===pr)s[5].setComponents(l,h,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),as.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),as.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(as)}intersectsSprite(t){as.center.set(0,0,0);let e=Rp.distanceTo(t.center);return as.radius=.7071067811865476+e,as.applyMatrix4(t.matrixWorld),this.intersectsSphere(as)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Sa.x=s.normal.x>0?t.max.x:t.min.x,Sa.y=s.normal.y>0?t.max.y:t.min.y,Sa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Sa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},vu=new ae,qa=class i{constructor(){this.coordinateSystem=Tn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];vu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ls),n[s].setFromProjectionMatrix(vu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new ls),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Xa=class extends ki{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},yu=new ae,dc=new Hs,wa=new os,Ta=new D,vr=class extends ri{constructor(t=new Ae,e=new Xa){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),wa.copy(n.boundingSphere),wa.applyMatrix4(s),wa.radius+=r,t.ray.intersectsSphere(wa)===!1)return;yu.copy(s).invert(),dc.copy(t.ray).applyMatrix4(yu);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let h=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=h,v=f;p<v;p++){let g=c.getX(p);Ta.fromBufferAttribute(d,g),_u(Ta,g,l,s,t,e,this)}}else{let h=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let p=h,v=f;p<v;p++)Ta.fromBufferAttribute(d,p),_u(Ta,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function _u(i,t,e,n,s,r,a){let o=dc.distanceSqToPoint(i);if(o<e){let l=new D;dc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var yr=class extends ln{constructor(t=[],e=Ei,n,s,r,a,o,l,c,u){super(t,e,n,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Ai=class extends ln{constructor(t,e,n=Xn,s,r,a,o=ue,l=ue,c,u=ii,d=1){if(u!==ii&&u!==hi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:d};super(h,s,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Fs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},_r=class extends Ai{constructor(t,e=Xn,n=Ei,s,r,a=ue,o=ue,l,c=ii){let u={width:t,height:t,depth:1},d=[u,u,u,u,u,u];super(t,t,e,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Mr=class extends ln{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Gi=class i extends Ae{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],d=[],h=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,s,a,2),p("x","z","y",1,-1,t,n,-e,s,a,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(u,3)),this.setAttribute("uv",new Jt(d,2));function p(v,g,m,y,A,_,T,b,x,w,I){let R=_/x,N=T/w,U=_/2,P=T/2,O=b/2,G=x+1,H=w+1,B=0,j=0,W=new D;for(let X=0;X<H;X++){let Q=X*N-P;for(let ct=0;ct<G;ct++){let Et=ct*R-U;W[v]=Et*y,W[g]=Q*A,W[m]=O,c.push(W.x,W.y,W.z),W[v]=0,W[g]=0,W[m]=b>0?1:-1,u.push(W.x,W.y,W.z),d.push(ct/x),d.push(1-X/w),B+=1}}for(let X=0;X<w;X++)for(let Q=0;Q<x;Q++){let ct=h+Q+G*X,Et=h+Q+G*(X+1),Y=h+(Q+1)+G*(X+1),st=h+(Q+1)+G*X;l.push(ct,Et,st),l.push(Et,Y,st),j+=6}o.addGroup(f,j,I),f+=j,h+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var br=class i extends Ae{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let u=[],d=[],h=[],f=[],p=0,v=[],g=n/2,m=0;y(),a===!1&&(t>0&&A(!0),e>0&&A(!1)),this.setIndex(u),this.setAttribute("position",new Jt(d,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(f,2));function y(){let _=new D,T=new D,b=0,x=(e-t)/n;for(let w=0;w<=r;w++){let I=[],R=w/r,N=R*(e-t)+t;for(let U=0;U<=s;U++){let P=U/s,O=P*l+o,G=Math.sin(O),H=Math.cos(O);T.x=N*G,T.y=-R*n+g,T.z=N*H,d.push(T.x,T.y,T.z),_.set(G,x,H).normalize(),h.push(_.x,_.y,_.z),f.push(P,1-R),I.push(p++)}v.push(I)}for(let w=0;w<s;w++)for(let I=0;I<r;I++){let R=v[I][w],N=v[I+1][w],U=v[I+1][w+1],P=v[I][w+1];(t>0||I!==0)&&(u.push(R,N,P),b+=3),(e>0||I!==r-1)&&(u.push(N,U,P),b+=3)}c.addGroup(m,b,0),m+=b}function A(_){let T=p,b=new _t,x=new D,w=0,I=_===!0?t:e,R=_===!0?1:-1;for(let U=1;U<=s;U++)d.push(0,g*R,0),h.push(0,R,0),f.push(.5,.5),p++;let N=p;for(let U=0;U<=s;U++){let O=U/s*l+o,G=Math.cos(O),H=Math.sin(O);x.x=I*H,x.y=g*R,x.z=I*G,d.push(x.x,x.y,x.z),h.push(0,R,0),b.x=G*.5+.5,b.y=H*.5*R+.5,f.push(b.x,b.y),p++}for(let U=0;U<s;U++){let P=T+U,O=N+U;_===!0?u.push(O,O+1,P):u.push(O+1,O,P),w+=3}c.addGroup(m,w,_===!0?1:2),m+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Rn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ot("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let u=n[s],h=n[s+1]-u,f=(a-u)/h;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new _t:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new D,s=[],r=[],a=[],o=new D,l=new ae;for(let f=0;f<=t;f++){let p=f/t;s[f]=this.getTangentAt(p,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),d=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),h<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(jt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(jt(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Sr=class extends Rn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new _t){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),d=Math.sin(this.aRotation),h=l-this.aX,f=c-this.aY;l=h*u-f*d+this.aX,c=h*d+f*u+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ya=class extends Sr{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function qc(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,u,d){let h=(a-r)/c-(o-r)/(c+u)+(o-a)/u,f=(o-a)/u-(l-a)/(u+d)+(l-o)/d;h*=u,f*=u,s(a,o,h,f)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Mu=new D,bu=new D,rc=new qc,ac=new qc,oc=new qc,Vs=class extends Rn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,u;this.closed||o>0?c=s[(o-1)%r]:(bu.subVectors(s[0],s[1]).add(s[0]),c=bu);let d=s[o%r],h=s[(o+1)%r];if(this.closed||o+2<r?u=s[(o+2)%r]:(Mu.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Mu),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(h),f),g=Math.pow(h.distanceToSquared(u),f);v<1e-4&&(v=1),p<1e-4&&(p=v),g<1e-4&&(g=v),rc.initNonuniformCatmullRom(c.x,d.x,h.x,u.x,p,v,g),ac.initNonuniformCatmullRom(c.y,d.y,h.y,u.y,p,v,g),oc.initNonuniformCatmullRom(c.z,d.z,h.z,u.z,p,v,g)}else this.curveType==="catmullrom"&&(rc.initCatmullRom(c.x,d.x,h.x,u.x,this.tension),ac.initCatmullRom(c.y,d.y,h.y,u.y,this.tension),oc.initCatmullRom(c.z,d.z,h.z,u.z,this.tension));return n.set(rc.calc(l),ac.calc(l),oc.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Su(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function Cp(i,t){let e=1-i;return e*e*t}function Ip(i,t){return 2*(1-i)*i*t}function Pp(i,t){return i*i*t}function cr(i,t,e,n){return Cp(i,t)+Ip(i,e)+Pp(i,n)}function Lp(i,t){let e=1-i;return e*e*e*t}function Dp(i,t){let e=1-i;return 3*e*e*i*t}function Np(i,t){return 3*(1-i)*i*i*t}function Fp(i,t){return i*i*i*t}function hr(i,t,e,n,s){return Lp(i,t)+Dp(i,e)+Np(i,n)+Fp(i,s)}var ja=class extends Rn{constructor(t=new _t,e=new _t,n=new _t,s=new _t){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new _t){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(hr(t,s.x,r.x,a.x,o.x),hr(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Za=class extends Rn{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(hr(t,s.x,r.x,a.x,o.x),hr(t,s.y,r.y,a.y,o.y),hr(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ka=class extends Rn{constructor(t=new _t,e=new _t){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new _t){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new _t){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ja=class extends Rn{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},$a=class extends Rn{constructor(t=new _t,e=new _t,n=new _t){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new _t){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(cr(t,s.x,r.x,a.x),cr(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},wr=class extends Rn{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(cr(t,s.x,r.x,a.x),cr(t,s.y,r.y,a.y),cr(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ws=class extends Rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new _t){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],u=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(Su(o,l.x,c.x,u.x,d.x),Su(o,l.y,c.y,u.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new _t().fromArray(s))}return this}},Up=Object.freeze({__proto__:null,ArcCurve:Ya,CatmullRomCurve3:Vs,CubicBezierCurve:ja,CubicBezierCurve3:Za,EllipseCurve:Sr,LineCurve:Ka,LineCurve3:Ja,QuadraticBezierCurve:$a,QuadraticBezierCurve3:wr,SplineCurve:Ws});var Tr=class i extends Ae{constructor(t=[new _t(0,-.5),new _t(.5,0),new _t(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=jt(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],u=1/e,d=new D,h=new _t,f=new D,p=new D,v=new D,g=0,m=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,f.x=m*1,f.y=-g,f.z=m*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:v.normalize(),l.push(v.x,v.y,v.z);break;default:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(p)}for(let y=0;y<=e;y++){let A=n+y*u*s,_=Math.sin(A),T=Math.cos(A);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*_,d.y=t[b].y,d.z=t[b].x*T,a.push(d.x,d.y,d.z),h.x=y/e,h.y=b/(t.length-1),o.push(h.x,h.y);let x=l[3*b+0]*_,w=l[3*b+1],I=l[3*b+0]*T;c.push(x,w,I)}}for(let y=0;y<e;y++)for(let A=0;A<t.length-1;A++){let _=A+y*t.length,T=_,b=_+t.length,x=_+t.length+1,w=_+1;r.push(T,b,w),r.push(x,w,b)}this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("uv",new Jt(o,2)),this.setAttribute("normal",new Jt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var Ar=class i extends Ae{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,u=l+1,d=t/o,h=e/l,f=[],p=[],v=[],g=[];for(let m=0;m<u;m++){let y=m*h-a;for(let A=0;A<c;A++){let _=A*d-r;p.push(_,-y,0),v.push(0,0,1),g.push(A/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let A=y+c*m,_=y+c*(m+1),T=y+1+c*(m+1),b=y+1+c*m;f.push(A,_,b),f.push(_,T,b)}this.setIndex(f),this.setAttribute("position",new Jt(p,3)),this.setAttribute("normal",new Jt(v,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var Er=class i extends Ae{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,u=[],d=new D,h=new D,f=[],p=[],v=[],g=[];for(let m=0;m<=n;m++){let y=[],A=m/n,_=a+A*o,T=t*Math.cos(_),b=Math.sqrt(t*t-T*T),x=0;m===0&&a===0?x=.5/e:m===n&&l===Math.PI&&(x=-.5/e);for(let w=0;w<=e;w++){let I=w/e,R=s+I*r;d.x=-b*Math.cos(R),d.y=T,d.z=b*Math.sin(R),p.push(d.x,d.y,d.z),h.copy(d).normalize(),v.push(h.x,h.y,h.z),g.push(I+x,1-A),y.push(c++)}u.push(y)}for(let m=0;m<n;m++)for(let y=0;y<e;y++){let A=u[m][y+1],_=u[m][y],T=u[m+1][y],b=u[m+1][y+1];(m!==0||a>0)&&f.push(A,_,b),(m!==n-1||l<Math.PI)&&f.push(_,T,b)}this.setIndex(f),this.setAttribute("position",new Jt(p,3)),this.setAttribute("normal",new Jt(v,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var qs=class i extends Ae{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],u=[],d=[],h=new D,f=new D,p=new D;for(let v=0;v<=n;v++){let g=a+v/n*o;for(let m=0;m<=s;m++){let y=m/s*r;f.x=(t+e*Math.cos(g))*Math.cos(y),f.y=(t+e*Math.cos(g))*Math.sin(y),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),h.x=t*Math.cos(y),h.y=t*Math.sin(y),p.subVectors(f,h).normalize(),u.push(p.x,p.y,p.z),d.push(m/s),d.push(v/n)}}for(let v=1;v<=n;v++)for(let g=1;g<=s;g++){let m=(s+1)*v+g-1,y=(s+1)*(v-1)+g-1,A=(s+1)*(v-1)+g,_=(s+1)*v+g;l.push(m,y,_),l.push(y,A,_)}this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(u,3)),this.setAttribute("uv",new Jt(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var Rr=class i extends Ae{constructor(t=new wr(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new D,l=new D,c=new _t,u=new D,d=[],h=[],f=[],p=[];v(),this.setIndex(p),this.setAttribute("position",new Jt(d,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(f,2));function v(){for(let A=0;A<e;A++)g(A);g(r===!1?e:0),y(),m()}function g(A){u=t.getPointAt(A/e,u);let _=a.normals[A],T=a.binormals[A];for(let b=0;b<=s;b++){let x=b/s*Math.PI*2,w=Math.sin(x),I=-Math.cos(x);l.x=I*_.x+w*T.x,l.y=I*_.y+w*T.y,l.z=I*_.z+w*T.z,l.normalize(),h.push(l.x,l.y,l.z),o.x=u.x+n*l.x,o.y=u.y+n*l.y,o.z=u.z+n*l.z,d.push(o.x,o.y,o.z)}}function m(){for(let A=1;A<=e;A++)for(let _=1;_<=s;_++){let T=(s+1)*(A-1)+(_-1),b=(s+1)*A+(_-1),x=(s+1)*A+_,w=(s+1)*(A-1)+_;p.push(T,b,w),p.push(b,x,w)}}function y(){for(let A=0;A<=e;A++)for(let _=0;_<=s;_++)c.x=A/e,c.y=_/s,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new Up[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function us(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(wu(s))s.isRenderTargetTexture?(Ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(wu(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function tn(i){let t={};for(let e=0;e<i.length;e++){let n=us(i[e]);for(let s in n)t[s]=n[s]}return t}function wu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Op(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Xc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}var fd={clone:us,merge:tn},Bp=`void main() {
gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,zp=`void main() {
gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,oi=class extends ki{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Bp,this.fragmentShader=zp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=us(t.uniforms),this.uniformsGroups=Op(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new ee().setHex(s.value);break;case"v2":this.uniforms[n].value=new _t().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ie().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Nt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ae().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Wn=class extends oi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Qa=class extends ki{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},to=class extends ki{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Cs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Aa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Hi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},eo=class extends Hi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:cc,endingEnd:cc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case hc:r=t,o=2*e-n;break;case uc:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case hc:a=t,l=2*n-e;break;case uc:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,f=this._weightNext,p=(n-e)/(s-e),v=p*p,g=v*p,m=-h*g+2*h*v-h*p,y=(1+h)*g+(-1.5-2*h)*v+(-.5+h)*p+1,A=(-1-f)*g+(1.5+f)*v+.5*p,_=f*g-f*v;for(let T=0;T!==o;++T)r[T]=m*a[u+T]+y*a[c+T]+A*a[l+T]+_*a[d+T];return r}},no=class extends Hi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=(n-e)/(s-e),d=1-u;for(let h=0;h!==o;++h)r[h]=a[c+h]*d+a[l+h]*u;return r}},io=class extends Hi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},so=class extends Hi{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this.inTangents,d=this.outTangents;if(!u||!d){let p=(n-e)/(s-e),v=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*v+a[l+g]*p;return r}let h=o*2,f=t-1;for(let p=0;p!==o;++p){let v=a[c+p],g=a[l+p],m=f*h+p*2,y=d[m],A=d[m+1],_=t*h+p*2,T=u[_],b=u[_+1],x=Gp(n,e,y,T,s);r[p]=pd(x,v,A,b,g)}return r}};function pd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function kp(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Gp(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=pd(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=kp(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var xn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Cs(e,this.TimeBufferType),this.values=Cs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Cs(t.times,Array),values:Cs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Aa(t.settings)&&(n.settings={inTangents:Cs(t.settings.inTangents,Array),outTangents:Cs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new io(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new no(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new eo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new so(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ur:e=this.InterpolantFactoryMethodDiscrete;break;case ka:e=this.InterpolantFactoryMethodLinear;break;case Ia:e=this.InterpolantFactoryMethodSmooth;break;case lc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ot("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ur;case this.InterpolantFactoryMethodLinear:return ka;case this.InterpolantFactoryMethodSmooth:return Ia;case this.InterpolantFactoryMethodBezier:return lc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Aa(this.settings)&&(Tu(this.settings.inTangents,t),Tu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Aa(this.settings)&&(Au(this.settings.inTangents,t),Au(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Dt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Dt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Dt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Dt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&ap(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Dt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ia,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],u=t[o+1];if(c!==u&&(o!==1||c!==t[0]))if(s)l=!0;else{let d=o*n,h=d-n,f=d+n;for(let p=0;p!==n;++p){let v=e[d+p];if(v!==e[h+p]||v!==e[f+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,h=a*n;for(let f=0;f!==n;++f)e[h+f]=e[d+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Aa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Tu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Au(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}xn.prototype.ValueTypeName="";xn.prototype.TimeBufferType=Float32Array;xn.prototype.ValueBufferType=Float32Array;xn.prototype.DefaultInterpolation=ka;var Vi=class extends xn{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=ur;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var ro=class extends xn{constructor(t,e,n,s){super(t,e,n,s)}};ro.prototype.ValueTypeName="color";var ao=class extends xn{constructor(t,e,n,s){super(t,e,n,s)}};ao.prototype.ValueTypeName="number";var oo=class extends Hi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let u=c+o;c!==u;c+=4)En.slerpFlat(r,0,a,c-o,a,c,l);return r}},Cr=class extends xn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new oo(this.times,this.values,this.getValueSize(),t)}};Cr.prototype.ValueTypeName="quaternion";Cr.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends xn{constructor(t,e,n){super(t,e,n)}};Wi.prototype.ValueTypeName="string";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=ur;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var lo=class extends xn{constructor(t,e,n,s){super(t,e,n,s)}};lo.prototype.ValueTypeName="vector";var co=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=c.length;d<h;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},md=new co,ho=class{constructor(t){this.manager=t!==void 0?t:md,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};ho.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ea=new D,Ra=new En,ti=new D,qn=class extends ri{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ae,this.projectionMatrix=new ae,this.projectionMatrixInverse=new ae,this.coordinateSystem=Tn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ea,Ra,ti),ti.x===1&&ti.y===1&&ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ea,Ra,ti.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Ea,Ra,ti),ti.x===1&&ti.y===1&&ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ea,Ra,ti.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Bi=new D,Eu=new _t,Ru=new _t,sn=class extends qn{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ga*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ul*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ga*2*Math.atan(Math.tan(Ul*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Bi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Bi.x,Bi.y).multiplyScalar(-t/Bi.z),Bi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Bi.x,Bi.y).multiplyScalar(-t/Bi.z)}getViewSize(t,e){return this.getViewBounds(t,Eu,Ru),e.subVectors(Ru,Eu)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ul*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var uo=class extends qn{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Is=-90,Ps=1,Xs=class extends ri{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new sn(Is,Ps,t,e);s.layers=this.layers,this.add(s);let r=new sn(Is,Ps,t,e);r.layers=this.layers,this.add(r);let a=new sn(Is,Ps,t,e);a.layers=this.layers,this.add(a);let o=new sn(Is,Ps,t,e);o.layers=this.layers,this.add(o);let l=new sn(Is,Ps,t,e);l.layers=this.layers,this.add(l);let c=new sn(Is,Ps,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Tn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,d=t.getRenderTarget(),h=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(d,h,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},fo=class extends sn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Yc="\\[\\]\\.:\\/",Hp=new RegExp("["+Yc+"]","g"),jc="[^"+Yc+"]",Vp="[^"+Yc.replace("\\.","")+"]",Wp=/((?:WC+[\/:])*)/.source.replace("WC",jc),qp=/(WCOD+)?/.source.replace("WCOD",Vp),Xp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",jc),Yp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",jc),jp=new RegExp("^"+Wp+qp+Xp+Yp+"$"),Zp=["material","materials","bones","map"],Ca=["__proto__","constructor","prototype"],fc=class{constructor(t,e,n){let s=n||ge.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ge=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Hp,"")}static parseTrackName(t){let e=jp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Zp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ca.includes(n)||Ca.includes(e.objectIndex)||Ca.includes(s)||Ca.includes(r)){Dt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Dt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Dt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Dt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ge.Composite=fc;ge.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ge.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ge.prototype.GetterByBindingType=[ge.prototype._getValue_direct,ge.prototype._getValue_array,ge.prototype._getValue_arrayElement,ge.prototype._getValue_toArray];ge.prototype.SetterByBindingTypeAndVersioning=[[ge.prototype._setValue_direct,ge.prototype._setValue_direct_setNeedsUpdate,ge.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_array,ge.prototype._setValue_array_setNeedsUpdate,ge.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_arrayElement,ge.prototype._setValue_arrayElement_setNeedsUpdate,ge.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_fromArray,ge.prototype._setValue_fromArray_setNeedsUpdate,ge.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var $v=new Float32Array(1);var Cu=new ae,Ir=class{constructor(t,e,n=0,s=1/0){this.ray=new Hs(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Bs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Dt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Cu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Cu),this}intersectObject(t,e=!0,n=[]){return pc(t,this,n,e),n.sort(Iu),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)pc(t[s],this,n,e);return n.sort(Iu),n}};function Iu(i,t){return i.distance-t.distance}function pc(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)pc(r[a],t,e,!0)}}var mc=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function Zc(i,t,e,n){let s=Kp(n);switch(e){case Uc:return i*t;case Bc:return i*t/s.components*s.byteLength;case yo:return i*t/s.components*s.byteLength;case Xi:return i*t*2/s.components*s.byteLength;case _o:return i*t*2/s.components*s.byteLength;case Oc:return i*t*3/s.components*s.byteLength;case ze:return i*t*4/s.components*s.byteLength;case Mo:return i*t*4/s.components*s.byteLength;case Fr:case Ur:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Or:case Br:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case So:case To:return Math.max(i,16)*Math.max(t,8)/4;case bo:case wo:return Math.max(i,8)*Math.max(t,8)/2;case Ao:case Eo:case Co:case Io:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ro:case zr:case Po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Lo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Do:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case No:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Uo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Oo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Bo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case zo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ko:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Go:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ho:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Vo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Wo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case qo:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Xo:case Yo:case jo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Zo:case Ko:return Math.ceil(i/4)*Math.ceil(t/4)*8;case kr:case Jo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Kp(i){switch(i){case vn:case Lc:return{byteLength:1,components:1};case Zs:case Dc:case Be:return{byteLength:2,components:1};case xo:case vo:return{byteLength:2,components:4};case Xn:case go:case Ee:return{byteLength:4,components:1};case Nc:case Fc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Od(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function rm(i){let t=new WeakMap;function e(l,c){let u=l.array,d=l.usage,h=u.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,u,d),l.onUploadCallback();let p;if(u instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=i.HALF_FLOAT;else if(u instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=i.SHORT;else if(u instanceof Uint32Array)p=i.UNSIGNED_INT;else if(u instanceof Int32Array)p=i.INT;else if(u instanceof Int8Array)p=i.BYTE;else if(u instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:h}}function n(l,c,u){let d=c.array,h=c.updateRanges;if(i.bindBuffer(u,l),h.length===0)i.bufferSubData(u,0,d);else{h.sort(s);let f=0;for(let p=1;p<h.length;p++){let v=h[f],g=h[p];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++f,h[f]=g)}h.length=f+1;for(let p=0,v=h.length;p<v;p++){let g=h[p];i.bufferSubData(u,g.start*d.BYTES_PER_ELEMENT,d,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=t.get(l);(!d||d.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let u=t.get(l);if(u===void 0)t.set(l,e(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,c),u.version=l.version}}return{get:r,remove:a,update:o}}var am=`#ifdef USE_ALPHAHASH
if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,om=`#ifdef USE_ALPHAHASH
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
#endif`,lm=`#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cm=`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,hm=`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
if ( diffuseColor.a == 0.0 ) discard;
#else
if ( diffuseColor.a < alphaTest ) discard;
#endif
#endif`,um=`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,dm=`#ifdef USE_AOMAP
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
#endif`,fm=`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,pm=`#ifdef USE_BATCHING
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
#endif`,mm=`#ifdef USE_BATCHING
mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
vPosition = vec3( position );
#endif`,xm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif`,vm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ym=`#ifdef USE_IRIDESCENCE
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
#endif`,_m=`#ifdef USE_BUMPMAP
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
#endif`,Mm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,bm=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Sm=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
vClipPosition = - mvPosition.xyz;
#endif`,Tm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
diffuseColor *= vColor;
#endif`,Am=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
varying vec4 vColor;
#endif`,Em=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
varying vec4 vColor;
#endif`,Rm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Cm=`#define PI 3.141592653589793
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
} // validated`,Im=`vec3 transformedNormal = objectNormal;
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
#endif`,Pm=`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,Lm=`#ifdef USE_DISPLACEMENTMAP
transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Dm=`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor = sRGBTransferEOTF( emissiveColor );
#endif
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Nm=`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,Fm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Um=`vec4 LinearTransferOETF( in vec4 value ) {
return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Om=`#ifdef USE_ENVMAP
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
#endif`,Bm=`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform mat3 envMapRotation;
uniform samplerCube envMap;
#ifdef ENVMAP_TYPE_PMREM
float roughnessToMip( const in float roughness ) {
float r = clamp( roughness, 0.0, 1.0 );
return ENVMAP_MAX_LOD * r * ( 2.0 - r );
}
#endif
#endif`,zm=`#ifdef USE_ENVMAP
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
#endif`,km=`#ifdef USE_ENVMAP
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS

varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,Gm=`#ifdef USE_ENVMAP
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
#endif`,Hm=`#ifdef USE_FOG
vFogDepth = - mvPosition.z;
#endif`,Vm=`#ifdef USE_FOG
varying float vFogDepth;
#endif`,Wm=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
#else
float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
#endif
gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,qm=`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,Xm=`#ifdef USE_GRADIENTMAP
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
}`,Ym=`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,jm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Zm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Km=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Jm=`#ifdef USE_ANISOTROPY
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
#endif`,$m=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Qm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,t0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,e0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,n0=`PhysicalMaterial material;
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
#endif`,i0=`uniform sampler2D dfgLUT;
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
}`,s0=`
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
#endif`,r0=`#if defined( RE_IndirectDiffuse )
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
#endif`,a0=`#if defined( RE_IndirectDiffuse )
RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,o0=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,l0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,c0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,h0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
varying float vFragDepth;
varying float vIsPerspective;
#endif`,u0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
vFragDepth = 1.0 + gl_Position.w;
vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,d0=`#ifdef USE_MAP
vec4 sampledDiffuseColor = texture2D( map, vMapUv );
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
#endif
diffuseColor *= sampledDiffuseColor;
#endif`,f0=`#ifdef USE_MAP
uniform sampler2D map;
#endif`,p0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,m0=`#if defined( USE_POINTS_UV )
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
#endif`,g0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
metalnessFactor *= texelMetalness.b;
#endif`,x0=`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,v0=`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
}
#endif`,y0=`#if defined( USE_MORPHCOLORS )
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
#endif`,_0=`#ifdef USE_MORPHNORMALS
objectNormal *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
}
#endif`,M0=`#ifdef USE_MORPHTARGETS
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
#endif`,b0=`#ifdef USE_MORPHTARGETS
transformed *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
}
#endif`,S0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,w0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,T0=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,A0=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,E0=`#ifndef FLAT_SHADED
vNormal = normalize( transformedNormal );
#ifdef USE_TANGENT
vTangent = normalize( transformedTangent );
vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
#ifdef FLIP_SIDED
vBitangent = - vBitangent;
#endif
#endif
#endif`,R0=`#ifdef USE_NORMALMAP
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
#endif`,C0=`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,I0=`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
clearcoatMapN.xy *= clearcoatNormalScale;
clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,P0=`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,L0=`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,D0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,N0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,F0=`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb *= gl_FragColor.a;
#endif`,U0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,O0=`#ifdef DITHERING
gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,B0=`#ifdef DITHERING
vec3 dithering( vec3 color ) {
float grid_position = rand( gl_FragCoord.xy );
vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
return color + dither_shift_RGB;
}
#endif`,z0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
roughnessFactor *= texelRoughness.g;
#endif`,k0=`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,G0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,H0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,V0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,W0=`float getShadowMask() {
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
}`,q0=`#ifdef USE_SKINNING
mat4 boneMatX = getBoneMatrix( skinIndex.x );
mat4 boneMatY = getBoneMatrix( skinIndex.y );
mat4 boneMatZ = getBoneMatrix( skinIndex.z );
mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,X0=`#ifdef USE_SKINNING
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
#endif`,Y0=`#ifdef USE_SKINNING
vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
vec4 skinned = vec4( 0.0 );
skinned += boneMatX * skinVertex * skinWeight.x;
skinned += boneMatY * skinVertex * skinWeight.y;
skinned += boneMatZ * skinVertex * skinWeight.z;
skinned += boneMatW * skinVertex * skinWeight.w;
transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,j0=`#ifdef USE_SKINNING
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
#endif`,Z0=`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
specularStrength = texelSpecular.r;
#else
specularStrength = 1.0;
#endif`,K0=`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,J0=`#if defined( TONE_MAPPING )
gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Q0=`#ifdef USE_TRANSMISSION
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
#endif`,tg=`#ifdef USE_TRANSMISSION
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
#endif`,eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ng=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
#endif`,rg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ag=`uniform sampler2D t2D;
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
}`,og=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,lg=`uniform float backgroundBlurriness;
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
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,hg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
gl_FragColor = texColor;
gl_FragColor.a *= opacity;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,ug=`#include <common>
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
}`,dg=`#if DEPTH_PACKING == 3200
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
}`,fg=`#define DISTANCE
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
}`,pg=`#define DISTANCE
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
}`,mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
}`,gg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
vec3 direction = normalize( vWorldDirection );
vec2 sampleUV = equirectUv( direction );
gl_FragColor = texture2D( tEquirect, sampleUV );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,xg=`uniform float scale;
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
}`,vg=`uniform vec3 diffuse;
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
}`,yg=`#include <common>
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
}`,_g=`uniform vec3 diffuse;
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
}`,Mg=`#define LAMBERT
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
}`,bg=`#define LAMBERT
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
}`,Sg=`#define MATCAP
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
}`,wg=`#define MATCAP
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
}`,Tg=`#define NORMAL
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
}`,Ag=`#define NORMAL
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
}`,Eg=`#define PHONG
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
}`,Rg=`#define PHONG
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
}`,Cg=`#define STANDARD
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
}`,Ig=`#define STANDARD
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
}`,Pg=`#define TOON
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
}`,Lg=`#define TOON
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
}`,Dg=`uniform float size;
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
}`,Ng=`uniform vec3 diffuse;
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
}`,Fg=`#include <common>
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
}`,Ug=`uniform vec3 color;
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
}`,Og=`uniform float rotation;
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
}`,Bg=`uniform vec3 diffuse;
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
}`,Yt={alphahash_fragment:am,alphahash_pars_fragment:om,alphamap_fragment:lm,alphamap_pars_fragment:cm,alphatest_fragment:hm,alphatest_pars_fragment:um,aomap_fragment:dm,aomap_pars_fragment:fm,batching_pars_vertex:pm,batching_vertex:mm,begin_vertex:gm,beginnormal_vertex:xm,bsdfs:vm,iridescence_fragment:ym,bumpmap_pars_fragment:_m,clipping_planes_fragment:Mm,clipping_planes_pars_fragment:bm,clipping_planes_pars_vertex:Sm,clipping_planes_vertex:wm,color_fragment:Tm,color_pars_fragment:Am,color_pars_vertex:Em,color_vertex:Rm,common:Cm,defaultnormal_vertex:Im,displacementmap_pars_vertex:Pm,displacementmap_vertex:Lm,emissivemap_fragment:Dm,emissivemap_pars_fragment:Nm,colorspace_fragment:Fm,colorspace_pars_fragment:Um,envmap_fragment:Om,envmap_common_pars_fragment:Bm,envmap_pars_fragment:zm,envmap_pars_vertex:km,envmap_physical_pars_fragment:Jm,envmap_vertex:Gm,fog_vertex:Hm,fog_pars_vertex:Vm,fog_fragment:Wm,fog_pars_fragment:qm,gradientmap_pars_fragment:Xm,lightmap_pars_fragment:Ym,lights_lambert_fragment:jm,lights_lambert_pars_fragment:Zm,lights_pars_begin:Km,lights_toon_fragment:$m,lights_toon_pars_fragment:Qm,lights_phong_fragment:t0,lights_phong_pars_fragment:e0,lights_physical_fragment:n0,lights_physical_pars_fragment:i0,lights_fragment_begin:s0,lights_fragment_maps:r0,lights_fragment_end:a0,lightprobes_pars_fragment:o0,logdepthbuf_fragment:l0,logdepthbuf_pars_fragment:c0,logdepthbuf_pars_vertex:h0,logdepthbuf_vertex:u0,map_fragment:d0,map_pars_fragment:f0,map_particle_fragment:p0,map_particle_pars_fragment:m0,metalnessmap_fragment:g0,metalnessmap_pars_fragment:x0,morphinstance_vertex:v0,morphcolor_vertex:y0,morphnormal_vertex:_0,morphtarget_pars_vertex:M0,morphtarget_vertex:b0,normal_fragment_begin:S0,normal_fragment_maps:w0,normal_pars_fragment:T0,normal_pars_vertex:A0,normal_vertex:E0,normalmap_pars_fragment:R0,clearcoat_normal_fragment_begin:C0,clearcoat_normal_fragment_maps:I0,clearcoat_pars_fragment:P0,iridescence_pars_fragment:L0,opaque_fragment:D0,packing:N0,premultiplied_alpha_fragment:F0,project_vertex:U0,dithering_fragment:O0,dithering_pars_fragment:B0,roughnessmap_fragment:z0,roughnessmap_pars_fragment:k0,shadowmap_pars_fragment:G0,shadowmap_pars_vertex:H0,shadowmap_vertex:V0,shadowmask_pars_fragment:W0,skinbase_vertex:q0,skinning_pars_vertex:X0,skinning_vertex:Y0,skinnormal_vertex:j0,specularmap_fragment:Z0,specularmap_pars_fragment:K0,tonemapping_fragment:J0,tonemapping_pars_fragment:$0,transmission_fragment:Q0,transmission_pars_fragment:tg,uv_pars_fragment:eg,uv_pars_vertex:ng,uv_vertex:ig,worldpos_vertex:sg,background_vert:rg,background_frag:ag,backgroundCube_vert:og,backgroundCube_frag:lg,cube_vert:cg,cube_frag:hg,depth_vert:ug,depth_frag:dg,distance_vert:fg,distance_frag:pg,equirect_vert:mg,equirect_frag:gg,linedashed_vert:xg,linedashed_frag:vg,meshbasic_vert:yg,meshbasic_frag:_g,meshlambert_vert:Mg,meshlambert_frag:bg,meshmatcap_vert:Sg,meshmatcap_frag:wg,meshnormal_vert:Tg,meshnormal_frag:Ag,meshphong_vert:Eg,meshphong_frag:Rg,meshphysical_vert:Cg,meshphysical_frag:Ig,meshtoon_vert:Pg,meshtoon_frag:Lg,points_vert:Dg,points_frag:Ng,shadow_vert:Fg,shadow_frag:Ug,sprite_vert:Og,sprite_frag:Bg},Wr=class extends rn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new yr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
`},s=new Gi(5,5,5),r=new oi({name:"CubemapFromEquirect",uniforms:us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:an,blending:In});r.uniforms.tEquirect.value=e;let a=new Xe(s,r),o=e.minFilter;return e.minFilter===Pn&&(e.minFilter=Me),new Xs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},el=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Xs(1,10,null),this._boxMesh=new Xe(new Gi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ei||t.mapping===qi?(this._cubemapMaterial===null&&(this._cubemapMaterial=xd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=gd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function nl(i,t,e){return new Wr(i,{minFilter:Pn,generateMipmaps:t,type:Be,colorSpace:dr,depthBuffer:e})}function Js(i,t,e){return new oi({name:i,uniforms:t,vertexShader:Yt.cube_vert,fragmentShader:e,side:an,blending:In,depthTest:!1,depthWrite:!1})}function gd(i){return Js(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
`)}function xd(i){return Js(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

varying vec3 vWorldDirection;

uniform samplerCube envMap;
uniform float flipEnvMap;

void main() {

gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

}
`)}var zg=256,vd=256,kg=512,$c=class{constructor(t){this._cubeMapGenerator=new el(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max($o(6/r),16),zg),o=Math.min(2*a,vd),l=2/o,c=2/a,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=nl(a,!1,!1),n.texture.minFilter=Me);let d=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Gg());let h=this._blurMaterial.uniforms;return h.envMap.value=d.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(d.width/o),h.sourceSize.value=o,h.radius.value=a>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Ei||t.mapping===qi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max($o(s),vd),kg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=nl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Gg(){return Js("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
`)}var xt={common:{diffuse:{value:new ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Nt}},envmap:{envMap:{value:null},envMapRotation:{value:new Nt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Nt},normalScale:{value:new _t(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ee(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0},uvTransform:{value:new Nt}},sprite:{diffuse:{value:new ee(16777215)},opacity:{value:1},center:{value:new _t(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}}},fi={basic:{uniforms:tn([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:tn([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new ee(0)},envMapIntensity:{value:1}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:tn([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new ee(0)},specular:{value:new ee(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:tn([xt.common,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.roughnessmap,xt.metalnessmap,xt.fog,xt.lights,{emissive:{value:new ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:tn([xt.common,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.gradientmap,xt.fog,xt.lights,{emissive:{value:new ee(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:tn([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:tn([xt.points,xt.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:tn([xt.common,xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:tn([xt.common,xt.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:tn([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:tn([xt.sprite,xt.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Nt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distance:{uniforms:tn([xt.common,xt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distance_vert,fragmentShader:Yt.distance_frag},shadow:{uniforms:tn([xt.lights,xt.fog,{color:{value:new ee(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};fi.physical={uniforms:tn([fi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Nt},clearcoatNormalScale:{value:new _t(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Nt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Nt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Nt},sheen:{value:0},sheenColor:{value:new ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Nt},transmissionSamplerSize:{value:new _t},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Nt},attenuationDistance:{value:0},attenuationColor:{value:new ee(0)},specularColor:{value:new ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Nt},anisotropyVector:{value:new _t},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Nt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var Qo={r:0,b:0,g:0},Hg=new ae,Bd=new Nt;Bd.set(-1,0,0,0,1,0,0,0,1);function Vg(i,t,e,n,s,r){let a=new ee(0),o=s===!0?0:1,l,c,u=null,d=0,h=null,f=new WeakMap,p=null;function v(T){let b=T.isScene===!0?T.background:null;if(b&&b.isTexture){let x=b.mapping;(x===Ei||x===qi||x===Dr||x===Nr)&&T.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=g(T):b=t.get(b)}return b}function g(T){let b=T.background,x=f.get(T);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},f.set(T,x));let w=T.backgroundBlurriness;if(x.texture!==b||x.version!==b.pmremVersion||x.blurriness!==w){let I=b.image;if(!(I&&(b.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new $c(i)),x.renderTarget=p.fromTexture(b,w,x.renderTarget),x.texture!==b&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),b.addEventListener("dispose",x.onTextureDispose),x.texture=b),x.version=b.pmremVersion,x.blurriness=w}return x.renderTarget.texture}function m(T){let b=!1,x=v(T);x===null?A(a,o):x&&x.isColor&&(A(x,1),b=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(T,b){let x=v(b);x&&x.isCubeTexture?(c===void 0&&(c=new Xe(new Gi(1,1,1),new oi({name:"BackgroundCubeMaterial",uniforms:us(fi.backgroundCube.uniforms),vertexShader:fi.backgroundCube.vertexShader,fragmentShader:fi.backgroundCube.fragmentShader,side:an,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Hg.makeRotationFromEuler(b.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Bd),c.material.toneMapped=te.getTransfer(x.colorSpace)!==re,(u!==x||d!==x.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,h=i.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Xe(new Ar(2,2),new oi({name:"BackgroundMaterial",uniforms:us(fi.background.uniforms),vertexShader:fi.background.vertexShader,fragmentShader:fi.background.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=te.getTransfer(x.colorSpace)!==re,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=x,d=x.version,h=i.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function A(T,b){T.getRGB(Qo,Xc(i)),e.buffers.color.setClear(Qo.r,Qo.g,Qo.b,b,r)}function _(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(T,b=1){a.set(T),o=b,A(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,A(a,o)},render:m,addToRenderList:y,dispose:_}}function Wg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,a=!1;function o(N,U,P,O,G){let H=!1,B=d(N,O,P,U);r!==B&&(r=B,c(r.object)),H=f(N,O,P,G),H&&p(N,O,P,G),G!==null&&t.update(G,i.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,_(N,U,P,O),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return i.createVertexArray()}function c(N){return i.bindVertexArray(N)}function u(N){return i.deleteVertexArray(N)}function d(N,U,P,O){let G=O.wireframe===!0,H=n[U.id];H===void 0&&(H={},n[U.id]=H);let B=N.isInstancedMesh===!0?N.id:0,j=H[B];j===void 0&&(j={},H[B]=j);let W=j[P.id];W===void 0&&(W={},j[P.id]=W);let X=W[G];return X===void 0&&(X=h(l()),W[G]=X),X}function h(N){let U=[],P=[],O=[];for(let G=0;G<e;G++)U[G]=0,P[G]=0,O[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:P,attributeDivisors:O,object:N,attributes:{},index:null}}function f(N,U,P,O){let G=r.attributes,H=U.attributes,B=0,j=P.getAttributes();for(let W in j)if(j[W].location>=0){let Q=G[W],ct=H[W];if(ct===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ct=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ct=N.instanceColor)),Q===void 0||Q.attribute!==ct||ct&&Q.data!==ct.data)return!0;B++}return r.attributesNum!==B||r.index!==O}function p(N,U,P,O){let G={},H=U.attributes,B=0,j=P.getAttributes();for(let W in j)if(j[W].location>=0){let Q=H[W];Q===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(Q=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(Q=N.instanceColor));let ct={};ct.attribute=Q,Q&&Q.data&&(ct.data=Q.data),G[W]=ct,B++}r.attributes=G,r.attributesNum=B,r.index=O}function v(){let N=r.newAttributes;for(let U=0,P=N.length;U<P;U++)N[U]=0}function g(N){m(N,0)}function m(N,U){let P=r.newAttributes,O=r.enabledAttributes,G=r.attributeDivisors;P[N]=1,O[N]===0&&(i.enableVertexAttribArray(N),O[N]=1),G[N]!==U&&(i.vertexAttribDivisor(N,U),G[N]=U)}function y(){let N=r.newAttributes,U=r.enabledAttributes;for(let P=0,O=U.length;P<O;P++)U[P]!==N[P]&&(i.disableVertexAttribArray(P),U[P]=0)}function A(N,U,P,O,G,H,B){B===!0?i.vertexAttribIPointer(N,U,P,G,H):i.vertexAttribPointer(N,U,P,O,G,H)}function _(N,U,P,O){v();let G=O.attributes,H=P.getAttributes(),B=U.defaultAttributeValues;for(let j in H){let W=H[j];if(W.location>=0){let X=G[j];if(X===void 0&&(j==="instanceMatrix"&&N.instanceMatrix&&(X=N.instanceMatrix),j==="instanceColor"&&N.instanceColor&&(X=N.instanceColor)),X!==void 0){let Q=X.normalized,ct=X.itemSize,Et=t.get(X);if(Et===void 0)continue;let Y=Et.buffer,st=Et.type,vt=Et.bytesPerElement,bt=st===i.INT||st===i.UNSIGNED_INT||X.gpuType===go;if(X.isInterleavedBufferAttribute){let rt=X.data,Lt=rt.isInterleavedBuffer===!0?rt.stride:rt.itemSize,le=X.offset;if(rt.isInstancedInterleavedBuffer||rt.isInstancedBufferAttribute){for(let Rt=0;Rt<W.locationSize;Rt++)m(W.location+Rt,rt.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let Rt=0;Rt<W.locationSize;Rt++)g(W.location+Rt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Rt=0;Rt<W.locationSize;Rt++)A(W.location+Rt,ct/W.locationSize,st,Q,Lt*vt,(le+ct/W.locationSize*Rt)*vt,bt)}else{if(X.isInstancedBufferAttribute){for(let rt=0;rt<W.locationSize;rt++)m(W.location+rt,X.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let rt=0;rt<W.locationSize;rt++)g(W.location+rt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let rt=0;rt<W.locationSize;rt++)A(W.location+rt,ct/W.locationSize,st,Q,ct*vt,ct/W.locationSize*rt*vt,bt)}}else if(B!==void 0){let Q=B[j];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(W.location,Q);break;case 3:i.vertexAttrib3fv(W.location,Q);break;case 4:i.vertexAttrib4fv(W.location,Q);break;default:i.vertexAttrib1fv(W.location,Q)}}}}y()}function T(){I();for(let N in n){let U=n[N];for(let P in U){let O=U[P];for(let G in O){let H=O[G];for(let B in H)u(H[B].object),delete H[B];delete O[G]}}delete n[N]}}function b(N){if(n[N.id]===void 0)return;let U=n[N.id];for(let P in U){let O=U[P];for(let G in O){let H=O[G];for(let B in H)u(H[B].object),delete H[B];delete O[G]}}delete n[N.id]}function x(N){for(let U in n){let P=n[U];for(let O in P){let G=P[O];if(G[N.id]===void 0)continue;let H=G[N.id];for(let B in H)u(H[B].object),delete H[B];delete G[N.id]}}}function w(N){for(let U in n){let P=n[U],O=N.isInstancedMesh===!0?N.id:0,G=P[O];if(G!==void 0){for(let H in G){let B=G[H];for(let j in B)u(B[j].object),delete B[j];delete G[H]}delete P[O],Object.keys(P).length===0&&delete n[U]}}}function I(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:R,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfObject:w,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:g,disableUnusedAttributes:y}}function qg(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function o(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let f=0;f<u;f++)h+=c[f];e.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Xg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==ze&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let w=x===Be&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==vn&&x!==Ee&&!w&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(Ot("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Ot("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Ot("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:A,maxFragmentUniforms:_,maxSamples:T,samples:b}}function Yg(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Hn,o=new Nt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||n!==0||s;return s=h,n=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){e=u(d,h,0)},this.setState=function(d,h,f){let p=d.clippingPlanes,v=d.clipIntersection,g=d.clipShadows,m=i.get(d);if(!s||p===null||p.length===0||r&&!g)r?u(null):c();else{let y=r?0:n,A=y*4,_=m.clippingState||null;l.value=_,_=u(p,h,A,f);for(let T=0;T!==A;++T)_[T]=e[T];m.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(d,h,f,p){let v=d!==null?d.length:0,g=null;if(v!==0){if(g=l.value,p!==!0||g===null){let m=f+v*4,y=h.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let A=0,_=f;A!==v;++A,_+=4)a.copy(d[A]).applyMatrix4(y,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}var yd=256,jg=3,Zg=20,zd=256,kd=16,Kg=3,Jg=new D,$g=new ee,il=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new el(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=Jg}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,h=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor($g));let g=new Xs(n,s,u);return g.position.copy(o),g.update(l,t),l.autoClear=d,l.autoClearColor=h,l.autoClearDepth=f,l.autoClearStencil=p,t.background=v,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(yd,$o(t))}_fromTexture(t,e){t.mapping===Ei||t.mapping===qi?this._setSize(t.image.length===0?yd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=nl(t,!1,!1),n=Math.log2(t)-jg;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=nl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Qg(),this._integrationMaterial=t1());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/kd);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Kg)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(zd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=e1());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function Qg(){return Js("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

#define GGX_SAMPLES ${zd}u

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
`)}function t1(){return Js("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:kd}},`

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
`)}function e1(){return Js("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

#define SAMPLES ${Zg}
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
`)}function n1(i){let t=new WeakMap,e=new WeakMap,n=null;function s(h,f=!1){return h==null?null:f?a(h):r(h)}function r(h){if(h&&h.isTexture){let f=h.mapping;if(f===Dr||f===Nr)if(t.has(h)){let p=t.get(h).texture;return o(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let v=new Wr(p.height);return v.fromEquirectangularTexture(i,h),t.set(h,v),h.addEventListener("dispose",c),o(v.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let f=h.mapping,p=f===Dr||f===Nr,v=f===Ei||f===qi;if(p||v){let g=e.get(h),m=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==m)return n===null&&(n=new il(i)),g=p?n.fromEquirectangular(h,g):n.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),g.texture;if(g!==void 0)return g.texture;{let y=h.image;return p&&y&&y.height>0||v&&y&&l(y)?(n===null&&(n=new il(i)),g=p?n.fromEquirectangular(h):n.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function o(h,f){return f===Dr?h.mapping=Ei:f===Nr&&(h.mapping=qi),h}function l(h){let f=0,p=6;for(let v=0;v<p;v++)h[v]!==void 0&&f++;return f===p}function c(h){let f=h.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(h){let f=h.target;f.removeEventListener("dispose",u);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function i1(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ni("WebGLRenderer: "+n+" extension not supported."),s}}}function s1(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),e.memory.geometries++),v}function u(p){let v=p.attributes;for(let g in v)t.update(v[g],i.ARRAY_BUFFER)}function d(p){let v=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=v!==null?v.count:g.count-1,A=g.count>=65535?Gs:ks,_=new A(Math.ceil(y/3)*6,1),T=_.array;if(v!==null){let x=v.array;m=v.version;for(let w=0,I=0;w<y;w+=3){let R=x[w+0],N=x[w+1],U=x[w+2];T[I++]=R,T[I++]=N,T[I++]=N,T[I++]=U,T[I++]=U,T[I++]=R}}else{m=g.version;for(let x=0,w=0;x<y;x+=3){let I=x+0,R=x+1,N=x+2;T[w++]=I,T[w++]=R,T[w++]=R,T[w++]=N,T[w++]=N,T[w++]=I}}_.version=m;let b=r.get(p);b&&t.remove(b),r.set(p,_)}function h(p){let v=r.get(p);if(v){let g=p.index;g!==null&&v.version<g.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in s){let v=s[p].deref();v!==void 0&&l(v)}}return{get:c,update:u,getWireframeAttribute:h,dispose:f}}function r1(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,h){i.drawElements(n,h,r,d*a),e.update(h,n,1)}function c(d,h,f){f!==0&&(i.drawElementsInstanced(n,h,r,d*a,f),e.update(h,n,f))}function u(d,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,d,0,f);let v=0;for(let g=0;g<f;g++)v+=h[g];e.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function a1(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Dt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function o1(i,t,e){let n=new WeakMap,s=new ie;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,h=n.get(o);if(h===void 0||h.count!==d){let I=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",I)};h!==void 0&&h.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],A=0;f===!0&&(A=1),p===!0&&(A=2),v===!0&&(A=3);let _=o.attributes.position.count*A,T=1;_>t.maxTextureSize&&(T=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let b=new Float32Array(_*T*4*d),x=new gr(b,_,T,d);x.type=Ee,x.needsUpdate=!0;let w=A*4;for(let R=0;R<d;R++){let N=g[R],U=m[R],P=y[R],O=_*T*4*R;for(let G=0;G<N.count;G++){let H=G*w;f===!0&&(s.fromBufferAttribute(N,G),b[O+H+0]=s.x,b[O+H+1]=s.y,b[O+H+2]=s.z,b[O+H+3]=0),p===!0&&(s.fromBufferAttribute(U,G),b[O+H+4]=s.x,b[O+H+5]=s.y,b[O+H+6]=s.z,b[O+H+7]=0),v===!0&&(s.fromBufferAttribute(P,G),b[O+H+8]=s.x,b[O+H+9]=s.y,b[O+H+10]=s.z,b[O+H+11]=P.itemSize===4?s.w:1)}}h={count:d,texture:x,size:new _t(_,T)},n.set(o,h),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function l1(i,t,e,n,s){let r=new WeakMap;function a(c){let u=s.render.frame,d=c.geometry,h=t.get(c,d);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function o(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var c1={[Sc]:"LINEAR_TONE_MAPPING",[wc]:"REINHARD_TONE_MAPPING",[Tc]:"CINEON_TONE_MAPPING",[Ac]:"ACES_FILMIC_TONE_MAPPING",[Rc]:"AGX_TONE_MAPPING",[Cc]:"NEUTRAL_TONE_MAPPING",[Ec]:"CUSTOM_TONE_MAPPING"};function h1(i,t,e,n,s,r){let a=new rn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,u=new Ae;u.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Jt([0,2,0,0,2,0],2));let d=new Wn({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
}`,depthTest:!1,depthWrite:!1}),h=new Xe(u,d),f=new uo(-1,1,1,-1,0,1),p=null,v=null,g=!1,m,y=null,A=[],_=!1,T=performance.now();this.setSize=function(b,x){a.setSize(b,x),o!==null&&o.setSize(b,x),l!==null&&l.setSize(b,x);for(let w=0;w<A.length;w++){let I=A[w];I.setSize&&I.setSize(b,x)}},this.setEffects=function(b){A=b,_=A.length>0&&A[0].isRenderPass===!0;let x=a.width,w=a.height;A.length>0&&o===null&&(o=new rn(x,w,{type:Be,depthBuffer:!1,stencilBuffer:!1}),l=new rn(x,w,{type:Be,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&A.some(R=>R.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new Ai(x,w),r===!0&&(c.format=hi,c.type=hs)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let R=0;R<A.length;R++){let N=A[R];N.setSize&&N.setSize(x,w),I&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(b,x){if(g||b.toneMapping===ci&&A.length===0)return!1;if(y=x,x!==null){let w=x.width,I=x.height;(a.width!==w||a.height!==I)&&this.setSize(w,I)}return _===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=ci,!0},this.hasRenderPass=function(){return _},this.end=function(b){b.toneMapping=m,g=!0;let x=performance.now(),w=(x-T)/1e3;T=x;let I=a,R=o;for(let N=0;N<A.length;N++){let U=A[N];U.enabled!==!1&&(U.render(b,R,I,w),U.needsSwap!==!1&&(I=R,R=R===o?l:o))}if(p!==b.outputColorSpace||v!==b.toneMapping){p=b.outputColorSpace,v=b.toneMapping,d.defines={},te.getTransfer(p)===re&&(d.defines.SRGB_TRANSFER="");let N=c1[v];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=I.texture,b.setRenderTarget(y),b.render(h,f),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Gd=new ln,Hd=new Ai(1,1),Vd=new _r(1),Wd=new gr,qd=new Us,Xd=new yr,_d=[],Md=[],bd=new Float32Array(16),Sd=new Float32Array(9),wd=new Float32Array(4);function $s(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=_d[s];if(r===void 0&&(r=new Float32Array(s),_d[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function De(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ne(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function rl(i,t){let e=Md[t];e===void 0&&(e=new Int32Array(t),Md[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function u1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function d1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;i.uniform2fv(this.addr,t),Ne(e,t)}}function f1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(De(e,t))return;i.uniform3fv(this.addr,t),Ne(e,t)}}function p1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;i.uniform4fv(this.addr,t),Ne(e,t)}}function m1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(De(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ne(e,t)}else{if(De(e,n))return;wd.set(n),i.uniformMatrix2fv(this.addr,!1,wd),Ne(e,n)}}function g1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(De(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ne(e,t)}else{if(De(e,n))return;Sd.set(n),i.uniformMatrix3fv(this.addr,!1,Sd),Ne(e,n)}}function x1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(De(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ne(e,t)}else{if(De(e,n))return;bd.set(n),i.uniformMatrix4fv(this.addr,!1,bd),Ne(e,n)}}function v1(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function y1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;i.uniform2iv(this.addr,t),Ne(e,t)}}function _1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;i.uniform3iv(this.addr,t),Ne(e,t)}}function M1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;i.uniform4iv(this.addr,t),Ne(e,t)}}function b1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function S1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;i.uniform2uiv(this.addr,t),Ne(e,t)}}function w1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;i.uniform3uiv(this.addr,t),Ne(e,t)}}function T1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;i.uniform4uiv(this.addr,t),Ne(e,t)}}function al(i){return i.version===0&&(i.compareFunction=Hc,i.needsUpdate=!0),i}function A1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=al(Hd):r=Gd,e.setTexture2D(t||r,s)}function E1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||qd,s)}function R1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=al(Vd):r=Xd,e.setTextureCube(t||r,s)}function C1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Wd,s)}function I1(i){switch(i){case 5126:return u1;case 35664:return d1;case 35665:return f1;case 35666:return p1;case 35674:return m1;case 35675:return g1;case 35676:return x1;case 5124:case 35670:return v1;case 35667:case 35671:return y1;case 35668:case 35672:return _1;case 35669:case 35673:return M1;case 5125:return b1;case 36294:return S1;case 36295:return w1;case 36296:return T1;case 35678:case 36198:case 36298:case 36306:case 35682:return A1;case 35679:case 36299:case 36307:return E1;case 35680:case 36300:case 36308:case 36293:return R1;case 36289:case 36303:case 36311:case 36292:return C1}}function P1(i,t){i.uniform1fv(this.addr,t)}function L1(i,t){let e=$s(t,this.size,2);i.uniform2fv(this.addr,e)}function D1(i,t){let e=$s(t,this.size,3);i.uniform3fv(this.addr,e)}function N1(i,t){let e=$s(t,this.size,4);i.uniform4fv(this.addr,e)}function F1(i,t){let e=$s(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function U1(i,t){let e=$s(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function O1(i,t){let e=$s(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function B1(i,t){i.uniform1iv(this.addr,t)}function z1(i,t){i.uniform2iv(this.addr,t)}function k1(i,t){i.uniform3iv(this.addr,t)}function G1(i,t){i.uniform4iv(this.addr,t)}function H1(i,t){i.uniform1uiv(this.addr,t)}function V1(i,t){i.uniform2uiv(this.addr,t)}function W1(i,t){i.uniform3uiv(this.addr,t)}function q1(i,t){i.uniform4uiv(this.addr,t)}function X1(i,t,e){let n=this.cache,s=t.length,r=rl(e,s);De(n,r)||(i.uniform1iv(this.addr,r),Ne(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=al(Hd):a=Gd;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Y1(i,t,e){let n=this.cache,s=t.length,r=rl(e,s);De(n,r)||(i.uniform1iv(this.addr,r),Ne(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||qd,r[a])}function j1(i,t,e){let n=this.cache,s=t.length,r=rl(e,s);De(n,r)||(i.uniform1iv(this.addr,r),Ne(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=al(Vd):a=Xd;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Z1(i,t,e){let n=this.cache,s=t.length,r=rl(e,s);De(n,r)||(i.uniform1iv(this.addr,r),Ne(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Wd,r[a])}function K1(i){switch(i){case 5126:return P1;case 35664:return L1;case 35665:return D1;case 35666:return N1;case 35674:return F1;case 35675:return U1;case 35676:return O1;case 5124:case 35670:return B1;case 35667:case 35671:return z1;case 35668:case 35672:return k1;case 35669:case 35673:return G1;case 5125:return H1;case 36294:return V1;case 36295:return W1;case 36296:return q1;case 35678:case 36198:case 36298:case 36306:case 35682:return X1;case 35679:case 36299:case 36307:return Y1;case 35680:case 36300:case 36308:case 36293:return j1;case 36289:case 36303:case 36311:case 36292:return Z1}}var Qc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=I1(e.type)}},th=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=K1(e.type)}},eh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Kc=/(\w+)(\])?(\[|\.)?/g;function Td(i,t){i.seq.push(t),i.map[t.id]=t}function J1(i,t,e){let n=i.name,s=n.length;for(Kc.lastIndex=0;;){let r=Kc.exec(n),a=Kc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Td(e,c===void 0?new Qc(o,i,t):new th(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new eh(o),Td(e,d)),e=d}}}var Ks=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);J1(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Ad(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var $1=37297,Q1=0;function tx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Ed=new Nt;function ex(i){te._getMatrix(Ed,te.workingColorSpace,i);let t=`mat3( ${Ed.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(i)){case fr:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return Ot("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Rd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+tx(i.getShaderSource(t),o)}else return r}function nx(i,t){let e=ex(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var ix={[Sc]:"Linear",[wc]:"Reinhard",[Tc]:"Cineon",[Ac]:"ACESFilmic",[Rc]:"AgX",[Cc]:"Neutral",[Ec]:"Custom"};function sx(i,t){let e=ix[t];return e===void 0?(Ot("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var tl=new D;function rx(){te.getLuminanceCoefficients(tl);let i=tl.x.toFixed(4),t=tl.y.toFixed(4),e=tl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ax(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Vr).join(`
`)}function ox(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function lx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Vr(i){return i!==""}function Cd(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Id(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var cx=/^[ \t]*#include +<([\w\d./]+)>/gm;function nh(i){return i.replace(cx,hx)}function hx(i,t){let e=Yt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return nh(e)}var ux=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pd(i){return i.replace(ux,dx)}function dx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ld(i){let t=`precision ${i.precision} float;
precision ${i.precision} int;
precision ${i.precision} sampler2D;
precision ${i.precision} samplerCube;
precision ${i.precision} sampler3D;
precision ${i.precision} sampler2DArray;
precision ${i.precision} sampler2DShadow;
precision ${i.precision} samplerCubeShadow;
precision ${i.precision} sampler2DArrayShadow;
precision ${i.precision} isampler2D;
precision ${i.precision} isampler3D;
precision ${i.precision} isamplerCube;
precision ${i.precision} isampler2DArray;
precision ${i.precision} usampler2D;
precision ${i.precision} usampler3D;
precision ${i.precision} usamplerCube;
precision ${i.precision} usampler2DArray;
`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var fx={[Pr]:"SHADOWMAP_TYPE_PCF",[Ys]:"SHADOWMAP_TYPE_VSM"};function px(i){return fx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var mx={[qi]:"ENVMAP_MODE_REFRACTION"};function gx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":mx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var xx={[bc]:"ENVMAP_BLENDING_MULTIPLY",[Ku]:"ENVMAP_BLENDING_MIX",[Ju]:"ENVMAP_BLENDING_ADD"};function vx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":xx[i.combine]||"ENVMAP_BLENDING_NONE"}function yx(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=px(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=gx(e),d=vx(e),h=ax(e),f=ox(r),p=s.createProgram(),v,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Vr).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Vr).join(`
`),g.length>0&&(g+=`
`)):(v=[Ld(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Vr).join(`
`),g=[Ld(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ci?"#define TONE_MAPPING":"",e.toneMapping!==ci?Yt.tonemapping_pars_fragment:"",e.toneMapping!==ci?sx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,nx("linearToOutputTexel",e.outputColorSpace),rx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Vr).join(`
`)),a=nh(a),a=Cd(a,e),a=Id(a,e),o=nh(o),o=Cd(o,e),o=Id(o,e),a=Pd(a),o=Pd(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",e.glslVersion===ui?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ui?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+v+a,A=m+g+o,_=Ad(s,s.VERTEX_SHADER,y),T=Ad(s,s.FRAGMENT_SHADER,A);s.attachShader(p,_),s.attachShader(p,T),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(R){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(_)||"",P=s.getShaderInfoLog(T)||"",O=N.trim(),G=U.trim(),H=P.trim(),B=!0,j=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,_,T);else{let W=Rd(s,_,"vertex"),X=Rd(s,T,"fragment");Dt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+O+`
`+W+`
`+X)}else O!==""?Ot("WebGLProgram: Program Info Log:",O):(G===""||H==="")&&(j=!1);j&&(R.diagnostics={runnable:B,programLog:O,vertexShader:{log:G,prefix:v},fragmentShader:{log:H,prefix:g}})}s.deleteShader(_),s.deleteShader(T),x=new Ks(s,p),w=lx(s,p)}let x;this.getUniforms=function(){return x===void 0&&b(this),x};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,$1)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Q1++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=T,this}var _x=0,ih=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new sh(t),e.set(t,n)),n}},sh=class{constructor(t){this.id=_x++,this.code=t,this.usedTimes=0}};function Mx(i){return i===Xi||i===zr||i===kr}function bx(i,t,e,n,s,r){let a=new Bs,o=new ih,l=new Set,c=[],u=new Map,d=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,w,I,R,N,U){let P=R.fog,O=N.geometry,G=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?R.environment:null,H=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,B=t.get(x.envMap||G,H),j=h[x.type],W=n.precision;x.precision!==null&&(W=n.getMaxPrecision(x.precision),W!==x.precision&&Ot("WebGLProgram.getParameters:",x.precision,"not supported, using",W,"instead."));let X=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,Q=X!==void 0?X.length:0,ct=0;O.morphAttributes.position!==void 0&&(ct=1),O.morphAttributes.normal!==void 0&&(ct=2),O.morphAttributes.color!==void 0&&(ct=3);let Et,Y,st,vt;if(j){let gt=fi[j];Et=gt.vertexShader,Y=gt.fragmentShader}else{Et=x.vertexShader,Y=x.fragmentShader;let gt=o.getVertexShaderStage(x),Xt=o.getFragmentShaderStage(x);o.update(x,gt,Xt),st=gt.id,vt=Xt.id}let bt=i.getRenderTarget(),rt=i.state.buffers.depth.getReversed(),Lt=N.isInstancedMesh===!0,le=N.isBatchedMesh===!0,Rt=!!x.map,Zt=!!x.matcap,ce=!!B,$t=ce&&B.isPMREMTexture===!0,We=!!x.aoMap,we=!!x.lightMap,_n=!!x.bumpMap&&x.wireframe===!1,ve=!!x.normalMap,Fn=!!x.displacementMap,qe=!!x.emissiveMap,fn=!!x.metalnessMap,Mn=!!x.roughnessMap,bn=x.anisotropy>0,F=x.clearcoat>0,Sn=x.diffuseRoughness>0,ye=x.dispersion>0,_e=x.retroreflectivity>0,ht=x.iridescence>0,Pe=x.sheen>0,Ft=x.transmission>0,Ht=bn&&!!x.anisotropyMap,E=F&&!!x.clearcoatMap,M=F&&!!x.clearcoatNormalMap,z=F&&!!x.clearcoatRoughnessMap,tt=Sn&&!!x.diffuseRoughnessMap,$=ht&&!!x.iridescenceMap,at=ht&&!!x.iridescenceThicknessMap,ut=Pe&&!!x.sheenColorMap,K=Pe&&!!x.sheenRoughnessMap,J=!!x.specularMap,ot=!!x.specularColorMap,Mt=!!x.specularIntensityMap,C=Ft&&!!x.transmissionMap,Z=Ft&&!!x.thicknessMap,et=!!x.gradientMap,it=!!x.alphaMap,pt=x.alphaTest>0,mt=!!x.alphaHash,Ut=!!x.extensions,nt=ci;x.toneMapped&&(bt===null||bt.isXRRenderTarget===!0)&&(nt=i.toneMapping);let Wt=$t?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,At={shaderID:j,shaderType:x.type,shaderName:x.name,vertexShader:Et,fragmentShader:Y,defines:x.defines,customVertexShaderID:st,customFragmentShaderID:vt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:W,batching:le,batchingColor:le&&N._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&N.instanceColor!==null,instancingMorph:Lt&&N.morphTexture!==null,outputColorSpace:bt===null?i.outputColorSpace:bt.isXRRenderTarget===!0?bt.texture.colorSpace:te.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Rt,matcap:Zt,envMap:ce,envMapMode:ce&&B.mapping,envMapPMREM:$t,envMapMaxLod:$t?Wt.length-1:null,envMapSize:$t?Wt[0].width:null,aoMap:We,lightMap:we,bumpMap:_n,normalMap:ve,displacementMap:Fn,emissiveMap:qe,normalMapObjectSpace:ve&&x.normalMapType===td,normalMapTangentSpace:ve&&x.normalMapType===zc,packedNormalMap:ve&&x.normalMapType===zc&&Mx(x.normalMap.format),metalnessMap:fn,roughnessMap:Mn,anisotropy:bn,anisotropyMap:Ht,clearcoat:F,clearcoatMap:E,clearcoatNormalMap:M,clearcoatRoughnessMap:z,diffuseRoughness:Sn,diffuseRoughnessMap:tt,dispersion:ye,retroreflection:_e,iridescence:ht,iridescenceMap:$,iridescenceThicknessMap:at,sheen:Pe,sheenColorMap:ut,sheenRoughnessMap:K,specularMap:J,specularColorMap:ot,specularIntensityMap:Mt,transmission:Ft,transmissionMap:C,thicknessMap:Z,gradientMap:et,opaque:x.transparent===!1&&x.blending===js&&x.alphaToCoverage===!1,alphaMap:it,alphaTest:pt,alphaHash:mt,combine:x.combine,mapUv:Rt&&f(x.map.channel),aoMapUv:We&&f(x.aoMap.channel),lightMapUv:we&&f(x.lightMap.channel),bumpMapUv:_n&&f(x.bumpMap.channel),normalMapUv:ve&&f(x.normalMap.channel),displacementMapUv:Fn&&f(x.displacementMap.channel),emissiveMapUv:qe&&f(x.emissiveMap.channel),metalnessMapUv:fn&&f(x.metalnessMap.channel),roughnessMapUv:Mn&&f(x.roughnessMap.channel),anisotropyMapUv:Ht&&f(x.anisotropyMap.channel),clearcoatMapUv:E&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:M&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:$&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:at&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:K&&f(x.sheenRoughnessMap.channel),specularMapUv:J&&f(x.specularMap.channel),specularColorMapUv:ot&&f(x.specularColorMap.channel),specularIntensityMapUv:Mt&&f(x.specularIntensityMap.channel),transmissionMapUv:C&&f(x.transmissionMap.channel),thicknessMapUv:Z&&f(x.thicknessMap.channel),alphaMapUv:it&&f(x.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(ve||bn),vertexNormals:!!O.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!O.attributes.uv&&(Rt||it),fog:!!P,useFog:x.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||O.attributes.normal===void 0&&ve===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:rt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:ct,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(gt=>gt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:Rt&&x.map.isVideoTexture===!0&&te.getTransfer(x.map.colorSpace)===re,decodeVideoTextureEmissive:qe&&x.emissiveMap.isVideoTexture===!0&&te.getTransfer(x.emissiveMap.colorSpace)===re,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Cn,flipSided:x.side===an,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Ut&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ut&&x.extensions.multiDraw===!0||le)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return At.vertexUv1s=l.has(1),At.vertexUv2s=l.has(2),At.vertexUv3s=l.has(3),l.clear(),At}function v(x){let w=[];if(x.shaderID?w.push(x.shaderID):(w.push(x.customVertexShaderID),w.push(x.customFragmentShaderID)),x.defines!==void 0)for(let I in x.defines)w.push(I),w.push(x.defines[I]);return x.isRawShaderMaterial===!1&&(g(w,x),m(w,x)),w.push(x.customProgramCacheKey),w.join()}function g(x,w){x.push(w.precision),x.push(w.outputColorSpace),x.push(w.envMapMode),x.push(w.envMapPMREM),x.push(w.envMapMaxLod),x.push(w.envMapSize),x.push(w.mapUv),x.push(w.alphaMapUv),x.push(w.lightMapUv),x.push(w.aoMapUv),x.push(w.bumpMapUv),x.push(w.normalMapUv),x.push(w.displacementMapUv),x.push(w.emissiveMapUv),x.push(w.metalnessMapUv),x.push(w.roughnessMapUv),x.push(w.anisotropyMapUv),x.push(w.clearcoatMapUv),x.push(w.clearcoatNormalMapUv),x.push(w.clearcoatRoughnessMapUv),x.push(w.diffuseRoughnessMapUv),x.push(w.iridescenceMapUv),x.push(w.iridescenceThicknessMapUv),x.push(w.sheenColorMapUv),x.push(w.sheenRoughnessMapUv),x.push(w.specularMapUv),x.push(w.specularColorMapUv),x.push(w.specularIntensityMapUv),x.push(w.transmissionMapUv),x.push(w.thicknessMapUv),x.push(w.combine),x.push(w.fogExp2),x.push(w.sizeAttenuation),x.push(w.morphTargetsCount),x.push(w.numSunLights),x.push(w.numDirLights),x.push(w.numPointLights),x.push(w.numSpotLights),x.push(w.numSpotLightMaps),x.push(w.numHemiLights),x.push(w.numRectAreaLights),x.push(w.numSunLightShadows),x.push(w.numDirLightShadows),x.push(w.numPointLightShadows),x.push(w.numSpotLightShadows),x.push(w.numSpotLightShadowsWithMaps),x.push(w.numLightProbeGrids),x.push(w.shadowMapType),x.push(w.toneMapping),x.push(w.numClippingPlanes),x.push(w.numClipIntersection),x.push(w.depthPacking)}function m(x,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let w=h[x.type],I;if(w){let R=fi[w];I=fd.clone(R.uniforms)}else I=x.uniforms;return I}function A(x,w){let I=u.get(w);return I!==void 0?++I.usedTimes:(I=new yx(i,w,x,s),c.push(I),u.set(w,I)),I}function _(x){if(--x.usedTimes===0){let w=c.indexOf(x);c[w]=c[c.length-1],c.pop(),u.delete(x.cacheKey),x.destroy()}}function T(x){o.remove(x)}function b(){o.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:y,acquireProgram:A,releaseProgram:_,releaseShaderCache:T,programs:c,dispose:b}}function Sx(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function wx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Dd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Nd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function o(h,f,p,v,g,m){let y=i[t];return y===void 0?(y={id:h.id,object:h,geometry:f,material:p,materialVariant:a(h),groupOrder:v,renderOrder:h.renderOrder,z:g,group:m},i[t]=y):(y.id=h.id,y.object=h,y.geometry=f,y.material=p,y.materialVariant=a(h),y.groupOrder=v,y.renderOrder=h.renderOrder,y.z=g,y.group=m),t++,y}function l(h,f,p,v,g,m,y){y.reversedDepth===!0&&(g=-g);let A=o(h,f,p,v,g,m);p.transmission>0?n.push(A):p.transparent===!0?s.push(A):e.push(A)}function c(h,f,p,v,g,m){let y=o(h,f,p,v,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):e.unshift(y)}function u(h,f){e.length>1&&e.sort(h||wx),n.length>1&&n.sort(f||Dd),s.length>1&&s.sort(f||Dd)}function d(){for(let h=t,f=i.length;h<f;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:u}}function Tx(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Nd,i.set(n,[a])):s>=r.length?(a=new Nd,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ax(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new D,color:new ee};break;case"SpotLight":e={position:new D,direction:new D,color:new ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new ee,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new ee,groundColor:new ee};break;case"RectAreaLight":e={color:new ee,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Ex(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Rx=0;function Cx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Ix(i){let t=new Ax,e=Ex(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new ae,a=new ae;function o(c){let u=0,d=0,h=0,f=0,p=0,v=0,g=0,m=0,y=0,A=0,_=0,T=0,b=0,x=0,w=0,I=0;c.sort(Cx);for(let N=0,U=c.length;N<U;N++){let P=c[N],O=P.color,G=P.intensity,H=P.distance,B=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Xi?B=P.shadow.map.texture:B=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)u+=O.r*G,d+=O.g*G,h+=O.b*G;else if(P.isSunLight){let j=t.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let W=P.shadow,X=e.get(P);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[p]=X,n.sunShadowMap[p]=B;let Q=W.getViewportCount();for(let ct=0;ct<Q;ct++)n.sunShadowMatrix[v+ct]=W.getMatrix(ct),n.sunShadowCascade[v+ct]=W._cascadeData[ct];v+=Q,p++}n.sun[f]=j,f++}else if(P.isDirectionalLight){let j=t.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let W=P.shadow,X=e.get(P);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize=W.mapSize,n.directionalShadow[g]=X,n.directionalShadowMap[g]=B,n.directionalShadowMatrix[g]=P.shadow.matrix,T++}n.directional[g]=j,g++}else if(P.isSpotLight){let j=t.get(P);j.position.setFromMatrixPosition(P.matrixWorld),j.color.copy(O).multiplyScalar(G),j.distance=H,j.coneCos=Math.cos(P.angle),j.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),j.decay=P.decay,n.spot[y]=j;let W=P.shadow;if(P.map&&(n.spotLightMap[w]=P.map,w++,W.updateMatrices(P),P.castShadow&&I++),n.spotLightMatrix[y]=W.matrix,P.castShadow){let X=e.get(P);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize=W.mapSize,n.spotShadow[y]=X,n.spotShadowMap[y]=B,x++}y++}else if(P.isRectAreaLight){let j=t.get(P);j.color.copy(O).multiplyScalar(G),j.halfWidth.set(P.width*.5,0,0),j.halfHeight.set(0,P.height*.5,0),n.rectArea[A]=j,A++}else if(P.isPointLight){let j=t.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),j.distance=P.distance,j.decay=P.decay,P.castShadow){let W=P.shadow,X=e.get(P);X.shadowIntensity=W.intensity,X.shadowBias=W.bias,X.shadowNormalBias=W.normalBias,X.shadowRadius=W.radius,X.shadowMapSize=W.mapSize,X.shadowCameraNear=W.camera.near,X.shadowCameraFar=W.camera.far,n.pointShadow[m]=X,n.pointShadowMap[m]=B,n.pointShadowMatrix[m]=P.shadow.matrix,b++}n.point[m]=j,m++}else if(P.isHemisphereLight){let j=t.get(P);j.skyColor.copy(P.color).multiplyScalar(G),j.groundColor.copy(P.groundColor).multiplyScalar(G),n.hemi[_]=j,_++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xt.LTC_FLOAT_1,n.rectAreaLTC2=xt.LTC_FLOAT_2):(n.rectAreaLTC1=xt.LTC_HALF_1,n.rectAreaLTC2=xt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=d,n.ambient[2]=h;let R=n.hash;(R.sunLength!==f||R.directionalLength!==g||R.pointLength!==m||R.spotLength!==y||R.rectAreaLength!==A||R.hemiLength!==_||R.numSunShadows!==p||R.numDirectionalShadows!==T||R.numPointShadows!==b||R.numSpotShadows!==x||R.numSpotMaps!==w)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=A,n.point.length=m,n.hemi.length=_,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+w-I,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=I,R.sunLength=f,R.directionalLength=g,R.pointLength=m,R.spotLength=y,R.rectAreaLength=A,R.hemiLength=_,R.numSunShadows=p,R.numDirectionalShadows=T,R.numPointShadows=b,R.numSpotShadows=x,R.numSpotMaps=w,n.version=Rx++)}function l(c,u){let d=0,h=0,f=0,p=0,v=0,g=0,m=u.matrixWorldInverse;for(let y=0,A=c.length;y<A;y++){let _=c[y];if(_.isSunLight){let T=n.sun[d];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(m),d++}else if(_.isDirectionalLight){let T=n.directional[h];T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),h++}else if(_.isSpotLight){let T=n.spot[p];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),p++}else if(_.isRectAreaLight){let T=n.rectArea[v];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),T.halfWidth.set(_.width*.5,0,0),T.halfHeight.set(0,_.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),v++}else if(_.isPointLight){let T=n.point[f];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){let T=n.hemi[g];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function Fd(i){let t=new Ix(i),e=[],n=[],s=[];function r(d){u.camera=d,e.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):e.push(d)}function o(d){n.push(d)}function l(){t.setup(e),s.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function c(d){t.setupView(e,d)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Px(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Fd(i),t.set(s,[o])):r>=a.length?(o=new Fd(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Lx=`void main() {
gl_Position = vec4( position, 1.0 );
}`,Dx=`uniform sampler2D shadow_pass;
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
}`,Nx=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],Fx=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Ud=new ae,Hr=new D,Jc=new D;function Ux(i,t,e){let n=new ls,s=new _t,r=new _t,a=new ie,o=new Qa,l=new to,c={},u=e.maxTextureSize,d={[li]:an,[an]:li,[Cn]:Cn},h=new oi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _t},radius:{value:4}},vertexShader:Lx,fragmentShader:Dx}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let p=new Ae;p.setAttribute("position",new An(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Xe(p,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Pr;let m=this.type;this.render=function(b,x,w){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===Du&&(Ot("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Pr);let I=i.getRenderTarget(),R=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),U=i.state;U.setBlending(In),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let P=m!==this.type;P&&x.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(G=>G.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,G=b.length;O<G;O++){let H=b[O],B=H.shadow;if(B===void 0){Ot("WebGLShadowMap:",H,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let j=B.getFrameExtents();s.multiply(j),r.copy(B.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/j.x),s.x=r.x*j.x,B.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/j.y),s.y=r.y*j.y,B.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(B.camera._reversedDepth=W,B.map===null||P===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Ys){if(H.isPointLight){Ot("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new rn(s.x,s.y,{format:Xi,type:Be,minFilter:Me,magFilter:Me,generateMipmaps:!1}),B.map.texture.name=H.name+".shadowMap",B.map.depthTexture=new Ai(s.x,s.y,Ee),B.map.depthTexture.name=H.name+".shadowMapDepth",B.map.depthTexture.format=ii,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=ue,B.map.depthTexture.magFilter=ue}else H.isPointLight?(B.map=new Wr(s.x),B.map.depthTexture=new _r(s.x,Xn)):(B.map=new rn(s.x,s.y),B.map.depthTexture=new Ai(s.x,s.y,Xn)),B.map.depthTexture.name=H.name+".shadowMap",B.map.depthTexture.format=ii,this.type===Pr?(B.map.depthTexture.compareFunction=W?Gc:kc,B.map.depthTexture.minFilter=Me,B.map.depthTexture.magFilter=Me):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=ue,B.map.depthTexture.magFilter=ue);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);let X=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();H.isPointLight!==!0&&B.updateMatrices(H,w);let Q=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:w.layers;for(let ct=0;ct<X;ct++){let Et=B.getCamera(ct);if(H.isPointLight){let Y=B.camera,st=B.matrix,vt=H.distance||Y.far;vt!==Y.far&&(Y.far=vt,Y.updateProjectionMatrix()),Hr.setFromMatrixPosition(H.matrixWorld),Y.position.copy(Hr),Jc.copy(Y.position),Jc.add(Nx[ct]),Y.up.copy(Fx[ct]),Y.lookAt(Jc),Y.updateMatrixWorld(),st.makeTranslation(-Hr.x,-Hr.y,-Hr.z),Ud.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),B._frustum.setFromProjectionMatrix(Ud,Y.coordinateSystem,Y.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)i.setRenderTarget(B.map,ct),i.clear();else{ct===0&&(i.setRenderTarget(B.map),i.clear());let Y=B.getViewport(ct);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),U.viewport(a)}n=B.getFrustum(ct),_(x,w,Et,H,Q,this.type)}B.isPointLightShadow!==!0&&this.type===Ys&&y(B,w),B.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(I,R,N)};function y(b,x){let w=t.update(v);h.defines.VSM_SAMPLES!==b.blurSamples&&(h.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new rn(s.x,s.y,{format:Xi,type:Be}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),h.uniforms.shadow_pass.value=b.map.depthTexture,h.uniforms.resolution.value.set(b.map.width,b.map.height),h.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(x,null,w,h,v,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(x,null,w,f,v,null)}function A(b,x,w,I){let R=null,N=w.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(N!==void 0)R=N;else if(R=w.isPointLight===!0?l:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let U=R.uuid,P=x.uuid,O=c[U];O===void 0&&(O={},c[U]=O);let G=O[P];G===void 0&&(G=R.clone(),O[P]=G,x.addEventListener("dispose",T)),R=G}if(R.visible=x.visible,R.wireframe=x.wireframe,I===Ys?R.side=x.shadowSide!==null?x.shadowSide:x.side:R.side=x.shadowSide!==null?x.shadowSide:d[x.side],R.alphaMap=x.alphaMap,R.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,R.map=x.map,R.clipShadows=x.clipShadows,R.clippingPlanes=x.clippingPlanes,R.clipIntersection=x.clipIntersection,R.displacementMap=x.displacementMap,R.displacementScale=x.displacementScale,R.displacementBias=x.displacementBias,R.wireframeLinewidth=x.wireframeLinewidth,R.linewidth=x.linewidth,w.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let U=i.properties.get(R);U.light=w}return R}function _(b,x,w,I,R,N){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&N===Ys)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,b.matrixWorld);let O=t.update(b),G=b.material;if(Array.isArray(G)){let H=O.groups;for(let B=0,j=H.length;B<j;B++){let W=H[B],X=G[W.materialIndex];if(X&&X.visible){let Q=A(b,X,I,N);b.onBeforeShadow(i,b,x,w,O,Q,W),i.renderBufferDirect(w,null,O,Q,b,W),b.onAfterShadow(i,b,x,w,O,Q,W)}}}else if(G.visible){let H=A(b,G,I,N);b.onBeforeShadow(i,b,x,w,O,H,null),i.renderBufferDirect(w,null,O,H,b,null),b.onAfterShadow(i,b,x,w,O,H,null)}}let P=b.children;for(let O=0,G=P.length;O<G;O++)_(P[O],x,w,I,R,N)}function T(b){b.target.removeEventListener("dispose",T);for(let w in c){let I=c[w],R=b.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function Ox(i,t){function e(){let C=!1,Z=new ie,et=null,it=new ie(0,0,0,0);return{setMask:function(pt){et!==pt&&!C&&(i.colorMask(pt,pt,pt,pt),et=pt)},setLocked:function(pt){C=pt},setClear:function(pt,mt,Ut,nt,Wt){Wt===!0&&(pt*=nt,mt*=nt,Ut*=nt),Z.set(pt,mt,Ut,nt),it.equals(Z)===!1&&(i.clearColor(pt,mt,Ut,nt),it.copy(Z))},reset:function(){C=!1,et=null,it.set(-1,0,0,0)}}}function n(){let C=!1,Z=!1,et=null,it=null,pt=null;return{setReversed:function(mt){if(Z!==mt){let Ut=t.get("EXT_clip_control");mt?Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.ZERO_TO_ONE_EXT):Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.NEGATIVE_ONE_TO_ONE_EXT),Z=mt;let nt=pt;pt=null,this.setClear(nt)}},getReversed:function(){return Z},setTest:function(mt){mt?rt(i.DEPTH_TEST):Lt(i.DEPTH_TEST)},setMask:function(mt){et!==mt&&!C&&(i.depthMask(mt),et=mt)},setFunc:function(mt){if(Z&&(mt=ud[mt]),it!==mt){switch(mt){case La:i.depthFunc(i.NEVER);break;case Da:i.depthFunc(i.ALWAYS);break;case Na:i.depthFunc(i.LESS);break;case Ds:i.depthFunc(i.LEQUAL);break;case Fa:i.depthFunc(i.EQUAL);break;case Ua:i.depthFunc(i.GEQUAL);break;case Oa:i.depthFunc(i.GREATER);break;case Ba:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}it=mt}},setLocked:function(mt){C=mt},setClear:function(mt){pt!==mt&&(pt=mt,Z&&(mt=1-mt),i.clearDepth(mt))},reset:function(){C=!1,et=null,it=null,pt=null,Z=!1}}}function s(){let C=!1,Z=null,et=null,it=null,pt=null,mt=null,Ut=null,nt=null,Wt=null;return{setTest:function(At){C||(At?rt(i.STENCIL_TEST):Lt(i.STENCIL_TEST))},setMask:function(At){Z!==At&&!C&&(i.stencilMask(At),Z=At)},setFunc:function(At,gt,Xt){(et!==At||it!==gt||pt!==Xt)&&(i.stencilFunc(At,gt,Xt),et=At,it=gt,pt=Xt)},setOp:function(At,gt,Xt){(mt!==At||Ut!==gt||nt!==Xt)&&(i.stencilOp(At,gt,Xt),mt=At,Ut=gt,nt=Xt)},setLocked:function(At){C=At},setClear:function(At){Wt!==At&&(i.clearStencil(At),Wt=At)},reset:function(){C=!1,Z=null,et=null,it=null,pt=null,mt=null,Ut=null,nt=null,Wt=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,u={},d={},h={},f=new WeakMap,p=[],v=null,g=!1,m=null,y=null,A=null,_=null,T=null,b=null,x=null,w=new ee(0,0,0),I=0,R=!1,N=null,U=null,P=null,O=null,G=null,H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,j=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(W)[1]),B=j>=1):W.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),B=j>=2);let X=null,Q={},ct=i.getParameter(i.SCISSOR_BOX),Et=i.getParameter(i.VIEWPORT),Y=new ie().fromArray(ct),st=new ie().fromArray(Et);function vt(C,Z,et,it){let pt=new Uint8Array(4),mt=i.createTexture();i.bindTexture(C,mt),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ut=0;Ut<et;Ut++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(Z,0,i.RGBA,1,1,it,0,i.RGBA,i.UNSIGNED_BYTE,pt):i.texImage2D(Z+Ut,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pt);return mt}let bt={};bt[i.TEXTURE_2D]=vt(i.TEXTURE_2D,i.TEXTURE_2D,1),bt[i.TEXTURE_CUBE_MAP]=vt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),bt[i.TEXTURE_2D_ARRAY]=vt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),bt[i.TEXTURE_3D]=vt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),rt(i.DEPTH_TEST),a.setFunc(Ds),ve(!1),Fn(gc),rt(i.CULL_FACE),we(In);function rt(C){u[C]!==!0&&(i.enable(C),u[C]=!0)}function Lt(C){u[C]!==!1&&(i.disable(C),u[C]=!1)}function le(C,Z){return C===i.FRAMEBUFFER?h[i.DRAW_FRAMEBUFFER]===Z&&h[i.READ_FRAMEBUFFER]===Z?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Z),h[i.DRAW_FRAMEBUFFER]=Z,h[i.READ_FRAMEBUFFER]=Z,!0):h[C]===Z?!1:(i.bindFramebuffer(C,Z),h[C]=Z,!0)}function Rt(C){return C===i.FRAMEBUFFER&&(C=i.DRAW_FRAMEBUFFER),h[C]||null}function Zt(C,Z){let et=p,it=!1;if(C){et=f.get(Z),et===void 0&&(et=[],f.set(Z,et));let pt=C.textures;if(et.length!==pt.length||et[0]!==i.COLOR_ATTACHMENT0){for(let mt=0,Ut=pt.length;mt<Ut;mt++)et[mt]=i.COLOR_ATTACHMENT0+mt;et.length=pt.length,it=!0}}else et[0]!==i.BACK&&(et[0]=i.BACK,it=!0);it&&i.drawBuffers(et)}function ce(C){return v!==C?(i.useProgram(C),v=C,!0):!1}let $t={[cs]:i.FUNC_ADD,[Nu]:i.FUNC_SUBTRACT,[Fu]:i.FUNC_REVERSE_SUBTRACT};$t[Uu]=i.MIN,$t[Ou]=i.MAX;let We={[Bu]:i.ZERO,[Lr]:i.ONE,[zu]:i.SRC_COLOR,[_c]:i.SRC_ALPHA,[qu]:i.SRC_ALPHA_SATURATE,[Vu]:i.DST_COLOR,[Gu]:i.DST_ALPHA,[ku]:i.ONE_MINUS_SRC_COLOR,[Mc]:i.ONE_MINUS_SRC_ALPHA,[Wu]:i.ONE_MINUS_DST_COLOR,[Hu]:i.ONE_MINUS_DST_ALPHA,[Xu]:i.CONSTANT_COLOR,[Yu]:i.ONE_MINUS_CONSTANT_COLOR,[ju]:i.CONSTANT_ALPHA,[Zu]:i.ONE_MINUS_CONSTANT_ALPHA};function we(C,Z,et,it,pt,mt,Ut,nt,Wt,At){if(C===In){g===!0&&(Lt(i.BLEND),g=!1);return}if(g===!1&&(rt(i.BLEND),g=!0),C!==po){if(C!==m||At!==R){if((y!==cs||T!==cs)&&(i.blendEquation(i.FUNC_ADD),y=cs,T=cs),At)switch(C){case js:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xc:i.blendFunc(i.ONE,i.ONE);break;case vc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case yc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Dt("WebGLState: Invalid blending: ",C);break}else switch(C){case js:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case vc:Dt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case yc:Dt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Dt("WebGLState: Invalid blending: ",C);break}A=null,_=null,b=null,x=null,w.set(0,0,0),I=0,m=C,R=At}return}pt=pt||Z,mt=mt||et,Ut=Ut||it,(Z!==y||pt!==T)&&(i.blendEquationSeparate($t[Z],$t[pt]),y=Z,T=pt),(et!==A||it!==_||mt!==b||Ut!==x)&&(i.blendFuncSeparate(We[et],We[it],We[mt],We[Ut]),A=et,_=it,b=mt,x=Ut),(nt.equals(w)===!1||Wt!==I)&&(i.blendColor(nt.r,nt.g,nt.b,Wt),w.copy(nt),I=Wt),m=C,R=!1}function _n(C,Z){C.side===Cn?Lt(i.CULL_FACE):rt(i.CULL_FACE);let et=C.side===an;Z&&(et=!et),ve(et),C.blending===js&&C.transparent===!1?we(In):we(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let it=C.stencilWrite;o.setTest(it),it&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),fn(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?rt(i.SAMPLE_ALPHA_TO_COVERAGE):Lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function ve(C){N!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),N=C)}function Fn(C){C!==Pu?(rt(i.CULL_FACE),C!==U&&(C===gc?i.cullFace(i.BACK):C===Lu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Lt(i.CULL_FACE),U=C}function qe(C){C!==P&&(B&&i.lineWidth(C),P=C)}function fn(C,Z,et){C?(rt(i.POLYGON_OFFSET_FILL),(O!==Z||G!==et)&&(O=Z,G=et,a.getReversed()&&(Z=-Z,et=-et),i.polygonOffset(Z,et))):Lt(i.POLYGON_OFFSET_FILL)}function Mn(C){C?rt(i.SCISSOR_TEST):Lt(i.SCISSOR_TEST)}function bn(C){C===void 0&&(C=i.TEXTURE0+H-1),X!==C&&(i.activeTexture(C),X=C)}function F(C,Z,et){et===void 0&&(X===null?et=i.TEXTURE0+H-1:et=X);let it=Q[et];it===void 0&&(it={type:void 0,texture:void 0},Q[et]=it),(it.type!==C||it.texture!==Z)&&(X!==et&&(i.activeTexture(et),X=et),i.bindTexture(C,Z||bt[C]),it.type=C,it.texture=Z)}function Sn(){let C=Q[X];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function ye(){try{i.compressedTexImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function _e(){try{i.compressedTexImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function ht(){try{i.texSubImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function Pe(){try{i.texSubImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function Ft(){try{i.compressedTexSubImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function Ht(){try{i.compressedTexSubImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function E(){try{i.texStorage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function M(){try{i.texStorage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function z(){try{i.texImage2D(...arguments)}catch(C){Dt("WebGLState:",C)}}function tt(){try{i.texImage3D(...arguments)}catch(C){Dt("WebGLState:",C)}}function $(C){return d[C]!==void 0?d[C]:i.getParameter(C)}function at(C,Z){d[C]!==Z&&(i.pixelStorei(C,Z),d[C]=Z)}function ut(C){Y.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),Y.copy(C))}function K(C){st.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),st.copy(C))}function J(C,Z){let et=c.get(Z);et===void 0&&(et=new WeakMap,c.set(Z,et));let it=et.get(C);it===void 0&&(it=i.getUniformBlockIndex(Z,C.name),i.uniformBlockBinding(Z,it,it),et.set(C,it))}function ot(C,Z,et){let pt=c.get(Z).get(C);l[pt]!==et&&(i.bindBufferBase(i.UNIFORM_BUFFER,pt,et),l[pt]=et)}function Mt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},d={},X=null,Q={},h={},l={},f=new WeakMap,p=[],v=null,g=!1,m=null,y=null,A=null,_=null,T=null,b=null,x=null,w=new ee(0,0,0),I=0,R=!1,N=null,U=null,P=null,O=null,G=null,Y.set(0,0,i.canvas.width,i.canvas.height),st.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:rt,disable:Lt,bindFramebuffer:le,getBoundFramebuffer:Rt,drawBuffers:Zt,useProgram:ce,setBlending:we,setMaterial:_n,setFlipSided:ve,setCullFace:Fn,setLineWidth:qe,setPolygonOffset:fn,setScissorTest:Mn,activeTexture:bn,bindTexture:F,unbindTexture:Sn,compressedTexImage2D:ye,compressedTexImage3D:_e,texImage2D:z,texImage3D:tt,pixelStorei:at,getParameter:$,updateUBOMapping:J,uniformBlockBinding:ot,texStorage2D:E,texStorage3D:M,texSubImage2D:ht,texSubImage3D:Pe,compressedTexSubImage2D:Ft,compressedTexSubImage3D:Ht,scissor:ut,viewport:K,reset:Mt}}function Bx(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new _t,u=new WeakMap,d=new Set,h,f=new WeakMap,p=new Set,v=new FinalizationRegistry(E=>p.delete(E)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(E,M){return g?new OffscreenCanvas(E,M):mr("canvas")}function y(E,M,z){let tt=1,$=Ht(E);if(($.width>z||$.height>z)&&(tt=z/Math.max($.width,$.height)),tt<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let at=Math.floor(tt*$.width),ut=Math.floor(tt*$.height);h===void 0&&(h=m(at,ut));let K=M?m(at,ut):h;return K.width=at,K.height=ut,K.getContext("2d").drawImage(E,0,0,at,ut),Ot("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+at+"x"+ut+")."),K}else return"data"in E&&Ot("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),E;return E}function A(E){return E.type===Ee&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:E.generateMipmaps}function _(E){i.generateMipmap(E)}function T(E){return E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?i.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(E,M,z,tt,$,at=!1){if(E!==null){if(i[E]!==void 0)return i[E];Ot("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let ut;tt&&(ut=t.get("EXT_texture_norm16"),ut||Ot("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=M;if(M===i.RED&&(z===i.FLOAT&&(K=i.R32F),z===i.HALF_FLOAT&&(K=i.R16F),z===i.UNSIGNED_BYTE&&(K=i.R8),z===i.UNSIGNED_SHORT&&ut&&(K=ut.R16_EXT),z===i.SHORT&&ut&&(K=ut.R16_SNORM_EXT)),M===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(K=i.R8UI),z===i.UNSIGNED_SHORT&&(K=i.R16UI),z===i.UNSIGNED_INT&&(K=i.R32UI),z===i.BYTE&&(K=i.R8I),z===i.SHORT&&(K=i.R16I),z===i.INT&&(K=i.R32I)),M===i.RG&&(z===i.FLOAT&&(K=i.RG32F),z===i.HALF_FLOAT&&(K=i.RG16F),z===i.UNSIGNED_BYTE&&(K=i.RG8),z===i.UNSIGNED_SHORT&&ut&&(K=ut.RG16_EXT),z===i.SHORT&&ut&&(K=ut.RG16_SNORM_EXT)),M===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(K=i.RG8UI),z===i.UNSIGNED_SHORT&&(K=i.RG16UI),z===i.UNSIGNED_INT&&(K=i.RG32UI),z===i.BYTE&&(K=i.RG8I),z===i.SHORT&&(K=i.RG16I),z===i.INT&&(K=i.RG32I)),M===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(K=i.RGB8UI),z===i.UNSIGNED_SHORT&&(K=i.RGB16UI),z===i.UNSIGNED_INT&&(K=i.RGB32UI),z===i.BYTE&&(K=i.RGB8I),z===i.SHORT&&(K=i.RGB16I),z===i.INT&&(K=i.RGB32I)),M===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),z===i.UNSIGNED_INT&&(K=i.RGBA32UI),z===i.BYTE&&(K=i.RGBA8I),z===i.SHORT&&(K=i.RGBA16I),z===i.INT&&(K=i.RGBA32I)),M===i.RGB&&(z===i.UNSIGNED_SHORT&&ut&&(K=ut.RGB16_EXT),z===i.SHORT&&ut&&(K=ut.RGB16_SNORM_EXT),z===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),M===i.RGBA){let J=at?fr:te.getTransfer($);z===i.FLOAT&&(K=i.RGBA32F),z===i.HALF_FLOAT&&(K=i.RGBA16F),z===i.UNSIGNED_BYTE&&(K=J===re?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT&&ut&&(K=ut.RGBA16_EXT),z===i.SHORT&&ut&&(K=ut.RGBA16_SNORM_EXT),z===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&t.get("EXT_color_buffer_float"),K}function x(E,M){let z;return E?M===null||M===Xn||M===hs?z=i.DEPTH24_STENCIL8:M===Ee?z=i.DEPTH32F_STENCIL8:M===Zs&&(z=i.DEPTH24_STENCIL8,Ot("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Xn||M===hs?z=i.DEPTH_COMPONENT24:M===Ee?z=i.DEPTH_COMPONENT32F:M===Zs&&(z=i.DEPTH_COMPONENT16),z}function w(E,M){return A(E)===!0||E.isFramebufferTexture&&E.minFilter!==ue&&E.minFilter!==Me?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function I(E){let M=new WeakRef(E);n.get(E).__ref=M,p.add(M),v.register(E,M,M)}function R(E){let M=n.get(E).__ref;M!==void 0&&(p.delete(M),v.unregister(M))}function N(E){P(E.target)}function U(E){O(E.target)}function P(E){E.removeEventListener("dispose",N),R(E),H(E),E.isVideoTexture&&u.delete(E),E.isHTMLTexture&&d.delete(E)}function O(E){E.removeEventListener("dispose",U),R(E),j(E)}function G(){for(let E of p){let M=E.deref();M!==void 0&&(M.isRenderTarget===!0?O(M):P(M))}p.clear(),d.clear()}function H(E){let M=n.get(E);if(M.__webglInit===void 0)return;let z=E.source,tt=f.get(z);if(tt){let $=tt[M.__cacheKey];$.usedTimes--,$.usedTimes===0&&B(E),Object.keys(tt).length===0&&f.delete(z)}n.remove(E)}function B(E){let M=n.get(E);i.deleteTexture(M.__webglTexture);let z=E.source,tt=f.get(z);delete tt[M.__cacheKey],a.memory.textures--}function j(E){let M=n.get(E);M.__depthDisposeCallback&&M.__depthDisposeCallback();let z=E.depthTexture;if(z&&z.renderTarget===E&&P(z),E.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(M.__webglFramebuffer[$]))for(let at=0;at<M.__webglFramebuffer[$].length;at++)i.deleteFramebuffer(M.__webglFramebuffer[$][at]);else i.deleteFramebuffer(M.__webglFramebuffer[$]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[$])}else{if(Array.isArray(M.__webglFramebuffer))for(let $=0;$<M.__webglFramebuffer.length;$++)i.deleteFramebuffer(M.__webglFramebuffer[$]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let $=0;$<M.__webglColorRenderbuffer.length;$++)M.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[$]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let tt=E.textures;for(let $=0,at=tt.length;$<at;$++){let ut=n.get(tt[$]);ut.__webglTexture&&(i.deleteTexture(ut.__webglTexture),a.memory.textures--),n.remove(tt[$])}n.remove(E)}let W=0;function X(){W=0}function Q(){return W}function ct(E){W=E}function Et(){let E=W;return E>=s.maxTextures&&Ot("WebGLTextures: Trying to use "+(E+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function Y(E){let M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.mipmapsAutoUpdate),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function st(E,M){let z=n.get(E);if(E.isVideoTexture&&Pe(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&z.__version!==E.version){let tt=E.image;if(tt===null)Ot("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)Ot("WebGLRenderer: Texture marked for update but image is incomplete");else{we(z,E,M);return}}else E.isExternalTexture&&(z.__webglTexture=E.sourceTexture?E.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+M)}function vt(E,M){let z=n.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){we(z,E,M);return}else E.isExternalTexture&&(z.__webglTexture=E.sourceTexture?E.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+M)}function bt(E,M){let z=n.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){we(z,E,M);return}e.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+M)}function rt(E,M){let z=n.get(E);if(E.version>0&&z.__version!==E.version){_n(z,E,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+M)}let Lt={[Vn]:i.REPEAT,[ei]:i.CLAMP_TO_EDGE,[za]:i.MIRRORED_REPEAT},le={[ue]:i.NEAREST,[mo]:i.NEAREST_MIPMAP_NEAREST,[Pc]:i.NEAREST_MIPMAP_LINEAR,[Me]:i.LINEAR,[$u]:i.LINEAR_MIPMAP_NEAREST,[Pn]:i.LINEAR_MIPMAP_LINEAR},Rt={[nd]:i.NEVER,[Hc]:i.ALWAYS,[id]:i.LESS,[kc]:i.LEQUAL,[sd]:i.EQUAL,[Gc]:i.GEQUAL,[rd]:i.GREATER,[ad]:i.NOTEQUAL};function Zt(E,M){let z=M.magFilter,tt=M.minFilter;if(M.type===Ee&&M.format!==ii&&M.format!==hi&&t.has("OES_texture_float_linear")===!1&&((z!==ue||tt!==ue&&tt!==mo)&&ni("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=ue,tt=tt!==ue&&tt!==Me&&M.mipmaps.length>0?mo:ue),i.texParameteri(E,i.TEXTURE_WRAP_S,Lt[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,Lt[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,Lt[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,le[z]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,le[tt]),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,Rt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===ue||M.minFilter!==Pc&&M.minFilter!==Pn||M.type===Ee&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let $=t.get("EXT_texture_filter_anisotropic");i.texParameterf(E,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function ce(E,M){let z=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",N),I(M));let tt=M.source,$=f.get(tt);$===void 0&&($={},f.set(tt,$));let at=Y(M);if(at!==E.__cacheKey){$[at]===void 0&&($[at]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,z=!0),$[at].usedTimes++;let ut=$[E.__cacheKey];ut!==void 0&&($[E.__cacheKey].usedTimes--,ut.usedTimes===0&&B(M)),E.__cacheKey=at,E.__webglTexture=$[at].texture}return z}function $t(E,M,z){return Math.floor(Math.floor(E/z)/M)}function We(E,M,z,tt){let at=E.updateRanges;if(at.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,z,tt,M.data);else{at.sort((Mt,C)=>Mt.start-C.start);let ut=0;for(let Mt=1;Mt<at.length;Mt++){let C=at[ut],Z=at[Mt],et=C.start+C.count,it=$t(Z.start,M.width,4),pt=$t(C.start,M.width,4);Z.start<=et+1&&it===pt&&$t(Z.start+Z.count-1,M.width,4)===it?C.count=Math.max(C.count,Z.start+Z.count-C.start):(++ut,at[ut]=Z)}at.length=ut+1;let K=e.getParameter(i.UNPACK_ROW_LENGTH),J=e.getParameter(i.UNPACK_SKIP_PIXELS),ot=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let Mt=0,C=at.length;Mt<C;Mt++){let Z=at[Mt],et=Math.floor(Z.start/4),it=Math.ceil(Z.count/4),pt=et%M.width,mt=Math.floor(et/M.width),Ut=it,nt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,pt),e.pixelStorei(i.UNPACK_SKIP_ROWS,mt),e.texSubImage2D(i.TEXTURE_2D,0,pt,mt,Ut,nt,z,tt,M.data)}E.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,K),e.pixelStorei(i.UNPACK_SKIP_PIXELS,J),e.pixelStorei(i.UNPACK_SKIP_ROWS,ot)}}function we(E,M,z){let tt=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(tt=i.TEXTURE_3D);let $=ce(E,M),at=M.source;e.bindTexture(tt,E.__webglTexture,i.TEXTURE0+z);let ut=n.get(at);if(at.version!==ut.__version||$===!0){if(e.activeTexture(i.TEXTURE0+z),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let nt=te.getPrimaries(te.workingColorSpace),Wt=M.colorSpace===Ri?null:te.getPrimaries(M.colorSpace),At=M.colorSpace===Ri||nt===Wt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,At)}e.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment);let J=y(M.image,!1,s.maxTextureSize);J=Ft(M,J);let ot=r.convert(M.format,M.colorSpace),Mt=r.convert(M.type),C=b(M.internalFormat,ot,Mt,M.normalized,M.colorSpace,M.isVideoTexture);Zt(tt,M);let Z,et=M.mipmaps,it=M.isVideoTexture!==!0,pt=ut.__version===void 0||$===!0,mt=at.dataReady,Ut=w(M,J);if(M.isDepthTexture)C=x(M.format===hi,M.type),pt&&(it?e.texStorage2D(i.TEXTURE_2D,1,C,J.width,J.height):e.texImage2D(i.TEXTURE_2D,0,C,J.width,J.height,0,ot,Mt,null));else if(M.isDataTexture)if(et.length>0){it&&pt&&e.texStorage2D(i.TEXTURE_2D,Ut,C,et[0].width,et[0].height);for(let nt=0,Wt=et.length;nt<Wt;nt++)Z=et[nt],it?mt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,Z.width,Z.height,ot,Mt,Z.data):e.texImage2D(i.TEXTURE_2D,nt,C,Z.width,Z.height,0,ot,Mt,Z.data);M.generateMipmaps=!1}else it?(pt&&e.texStorage2D(i.TEXTURE_2D,Ut,C,J.width,J.height),mt&&We(M,J,ot,Mt)):e.texImage2D(i.TEXTURE_2D,0,C,J.width,J.height,0,ot,Mt,J.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){it&&pt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ut,C,et[0].width,et[0].height,J.depth);for(let nt=0,Wt=et.length;nt<Wt;nt++)if(Z=et[nt],M.format!==ze)if(ot!==null)if(it){if(mt)if(M.layerUpdates.size>0){let At=Zc(Z.width,Z.height,M.format,M.type);for(let gt of M.layerUpdates){let Xt=Z.data.subarray(gt*At/Z.data.BYTES_PER_ELEMENT,(gt+1)*At/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,gt,Z.width,Z.height,1,ot,Xt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,Z.width,Z.height,J.depth,ot,Z.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,C,Z.width,Z.height,J.depth,0,Z.data,0,0);else Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else it?mt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,Z.width,Z.height,J.depth,ot,Mt,Z.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,C,Z.width,Z.height,J.depth,0,ot,Mt,Z.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{it&&pt&&e.texStorage2D(i.TEXTURE_2D,Ut,C,et[0].width,et[0].height);for(let nt=0,Wt=et.length;nt<Wt;nt++)Z=et[nt],M.format!==ze?ot!==null?it?mt&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,Z.width,Z.height,ot,Z.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,C,Z.width,Z.height,0,Z.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?mt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,Z.width,Z.height,ot,Mt,Z.data):e.texImage2D(i.TEXTURE_2D,nt,C,Z.width,Z.height,0,ot,Mt,Z.data)}else if(M.isDataArrayTexture)if(it){if(pt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ut,C,J.width,J.height,J.depth),mt)if(M.layerUpdates.size>0){let nt=Zc(J.width,J.height,M.format,M.type);for(let Wt of M.layerUpdates){let At=J.data.subarray(Wt*nt/J.data.BYTES_PER_ELEMENT,(Wt+1)*nt/J.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Wt,J.width,J.height,1,ot,Mt,At)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,ot,Mt,J.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,C,J.width,J.height,J.depth,0,ot,Mt,J.data);else if(M.isData3DTexture)it?(pt&&e.texStorage3D(i.TEXTURE_3D,Ut,C,J.width,J.height,J.depth),mt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,ot,Mt,J.data)):e.texImage3D(i.TEXTURE_3D,0,C,J.width,J.height,J.depth,0,ot,Mt,J.data);else if(M.isFramebufferTexture){if(pt)if(it)e.texStorage2D(i.TEXTURE_2D,Ut,C,J.width,J.height);else{let nt=J.width,Wt=J.height;for(let At=0;At<Ut;At++)e.texImage2D(i.TEXTURE_2D,At,C,nt,Wt,0,ot,Mt,null),nt>>=1,Wt>>=1}}else if(M.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let nt=i.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),J.hasAttribute("drawable")||J.setAttribute("drawable",""),J.parentNode!==nt){nt.appendChild(J),d.add(M),nt.onpaint=Xt=>{let Ce=Xt.changedElements;for(let Un of d)Ce.includes(Un.image)&&(Un.needsUpdate=!0)},nt.requestPaint();return}let Wt;try{Wt=nt.getElementImageDefaultSize(J)}catch(Xt){if(Xt.name!=="InvalidStateError")throw Xt;nt.requestPaint();return}let At=Math.ceil(Wt.width),gt=Math.ceil(Wt.height);if(At===0||gt===0)return;(pt||E.__width!==At||E.__height!==gt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,At,gt,0,i.RGBA,i.UNSIGNED_BYTE,null),E.__width=At,E.__height=gt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,J,{width:At,height:gt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(et.length>0){if(it&&pt){let nt=Ht(et[0]);e.texStorage2D(i.TEXTURE_2D,Ut,C,nt.width,nt.height)}for(let nt=0,Wt=et.length;nt<Wt;nt++)Z=et[nt],it?mt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,ot,Mt,Z):e.texImage2D(i.TEXTURE_2D,nt,C,ot,Mt,Z);M.generateMipmaps=!1}else if(it){if(pt){let nt=Ht(J);e.texStorage2D(i.TEXTURE_2D,Ut,C,nt.width,nt.height)}mt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ot,Mt,J)}else e.texImage2D(i.TEXTURE_2D,0,C,ot,Mt,J);A(M)&&M.mipmapsAutoUpdate===!0&&_(tt),ut.__version=at.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function _n(E,M,z){if(M.image.length!==6)return;let tt=ce(E,M),$=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+z);let at=n.get($);if($.version!==at.__version||tt===!0){e.activeTexture(i.TEXTURE0+z);let ut=te.getPrimaries(te.workingColorSpace),K=M.colorSpace===Ri?null:te.getPrimaries(M.colorSpace),J=M.colorSpace===Ri||ut===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);let ot=M.isCompressedTexture||M.image[0].isCompressedTexture,Mt=M.image[0]&&M.image[0].isDataTexture,C=[];for(let gt=0;gt<6;gt++)!ot&&!Mt?C[gt]=y(M.image[gt],!0,s.maxCubemapSize):C[gt]=Mt?M.image[gt].image:M.image[gt],C[gt]=Ft(M,C[gt]);let Z=C[0],et=r.convert(M.format,M.colorSpace),it=r.convert(M.type),pt=b(M.internalFormat,et,it,M.normalized,M.colorSpace),mt=M.isVideoTexture!==!0,Ut=at.__version===void 0||tt===!0,nt=$.dataReady,Wt=w(M,Z);Zt(i.TEXTURE_CUBE_MAP,M);let At;if(M.isDepthTexture){if(pt=x(M.format===hi,M.type),Ut)if(mt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,pt,Z.width,Z.height);else for(let gt=0;gt<6;gt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,pt,Z.width,Z.height,0,et,it,null)}else if(ot){mt&&Ut&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Wt,pt,Z.width,Z.height);for(let gt=0;gt<6;gt++){At=C[gt].mipmaps;for(let Xt=0;Xt<At.length;Xt++){let Ce=At[Xt];M.format!==ze?et!==null?mt?nt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,0,0,Ce.width,Ce.height,et,Ce.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,pt,Ce.width,Ce.height,0,Ce.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,0,0,Ce.width,Ce.height,et,it,Ce.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt,pt,Ce.width,Ce.height,0,et,it,Ce.data)}}}else{if(At=M.mipmaps,mt&&Ut){At.length>0&&Wt++;let gt=Ht(C[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Wt,pt,gt.width,gt.height)}for(let gt=0;gt<6;gt++)if(Mt){mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,C[gt].width,C[gt].height,et,it,C[gt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,pt,C[gt].width,C[gt].height,0,et,it,C[gt].data);for(let Xt=0;Xt<At.length;Xt++){let Un=At[Xt].image[gt].image;mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,0,0,Un.width,Un.height,et,it,Un.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,pt,Un.width,Un.height,0,et,it,Un.data)}}else{mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,et,it,C[gt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,pt,et,it,C[gt]);for(let Xt=0;Xt<At.length;Xt++){let Ce=At[Xt];mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,0,0,et,it,Ce.image[gt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Xt+1,pt,et,it,Ce.image[gt])}}}A(M)&&M.mipmapsAutoUpdate===!0&&_(i.TEXTURE_CUBE_MAP),at.__version=$.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function ve(E,M,z,tt,$,at){let ut=r.convert(z.format,z.colorSpace),K=r.convert(z.type),J=b(z.internalFormat,ut,K,z.normalized,z.colorSpace),ot=n.get(M),Mt=n.get(z);if(Mt.__renderTarget=M,!ot.__hasExternalTextures){let C=Math.max(1,M.width>>at),Z=Math.max(1,M.height>>at);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?e.texImage3D($,at,J,C,Z,M.depth,0,ut,K,null):e.texImage2D($,at,J,C,Z,0,ut,K,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),ht(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,$,Mt.__webglTexture,0,_e(M)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,$,Mt.__webglTexture,at),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Fn(E,M,z){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer){let tt=M.depthTexture,$=tt&&tt.isDepthTexture?tt.type:null,at=x(M.stencilBuffer,$),ut=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ht(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(M),at,M.width,M.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(M),at,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,at,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ut,i.RENDERBUFFER,E)}else{let tt=M.textures;for(let $=0;$<tt.length;$++){let at=tt[$],ut=r.convert(at.format,at.colorSpace),K=r.convert(at.type),J=b(at.internalFormat,ut,K,at.normalized,at.colorSpace);ht(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(M),J,M.width,M.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(M),J,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,J,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function qe(E,M,z){let tt=M.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=n.get(M.depthTexture);$.__renderTarget=M;let at=tt?M.depthTexture.image[0]:M.depthTexture.image;(!$.__webglTexture||at.width!==M.width||at.height!==M.height)&&(at.width=M.width,at.height=M.height,M.depthTexture.needsUpdate=!0),tt?rt(M.depthTexture,0):st(M.depthTexture,0);let ut=$.__webglTexture,K=_e(M),J=tt?i.TEXTURE_CUBE_MAP_POSITIVE_X+z:i.TEXTURE_2D,ot=M.depthTexture.format===hi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(M.depthTexture.format===ii)ht(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,J,ut,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,ot,J,ut,0);else if(M.depthTexture.format===hi)ht(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,J,ut,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,ot,J,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function fn(E){let M=n.get(E),z=E.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==E.depthTexture){let tt=E.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),tt){let $=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,tt.removeEventListener("dispose",$)};tt.addEventListener("dispose",$),M.__depthDisposeCallback=$}M.__boundDepthTexture=tt}if(E.depthTexture&&!M.__autoAllocateDepthBuffer)if(z)for(let tt=0;tt<6;tt++)qe(M.__webglFramebuffer[tt],E,tt);else E.texture.mipmaps.length>0?qe(M.__webglFramebuffer[0],E,0):qe(M.__webglFramebuffer,E,0);else if(z){M.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[tt]),M.__webglDepthbuffer[tt]===void 0)M.__webglDepthbuffer[tt]=i.createRenderbuffer(),Fn(M.__webglDepthbuffer[tt],E,!1);else{let $=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=M.__webglDepthbuffer[tt];i.bindRenderbuffer(i.RENDERBUFFER,at),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,at)}}else if(E.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),Fn(M.__webglDepthbuffer,E,!1);else{let $=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,at),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,at)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Mn(E,M,z){let tt=n.get(E);M!==void 0&&ve(tt.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&fn(E)}function bn(E){let M=E.texture,z=n.get(E),tt=n.get(M);E.addEventListener("dispose",U),I(E);let $=E.textures,at=E.isWebGLCubeRenderTarget===!0,ut=$.length>1;if(ut||(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=M.version,a.memory.textures++),at){z.__webglFramebuffer=[];for(let K=0;K<6;K++)if(M.mipmaps.length>0){z.__webglFramebuffer[K]=[];for(let J=0;J<M.mipmaps.length;J++)z.__webglFramebuffer[K][J]=i.createFramebuffer()}else z.__webglFramebuffer[K]=i.createFramebuffer()}else{if(M.mipmaps.length>0){z.__webglFramebuffer=[];for(let K=0;K<M.mipmaps.length;K++)z.__webglFramebuffer[K]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(ut)for(let K=0,J=$.length;K<J;K++){let ot=n.get($[K]);ot.__webglTexture===void 0&&(ot.__webglTexture=i.createTexture(),a.memory.textures++)}if(E.samples>0&&ht(E)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let K=0;K<$.length;K++){let J=$[K];z.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[K]);let ot=r.convert(J.format,J.colorSpace),Mt=r.convert(J.type),C=b(J.internalFormat,ot,Mt,J.normalized,J.colorSpace,E.isXRRenderTarget===!0),Z=_e(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Z,C,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,z.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Fn(z.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(at){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),Zt(i.TEXTURE_CUBE_MAP,M);for(let K=0;K<6;K++)if(M.mipmaps.length>0)for(let J=0;J<M.mipmaps.length;J++)ve(z.__webglFramebuffer[K][J],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,J);else ve(z.__webglFramebuffer[K],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);A(M)?_(i.TEXTURE_CUBE_MAP):M.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let K=0,J=$.length;K<J;K++){let ot=$[K],Mt=n.get(ot),C=i.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(C=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(C,Mt.__webglTexture),Zt(C,ot),ve(z.__webglFramebuffer,E,ot,i.COLOR_ATTACHMENT0+K,C,0),A(ot)&&_(C)}e.unbindTexture()}else{let K=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(K=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(K,tt.__webglTexture),Zt(K,M),M.mipmaps.length>0)for(let J=0;J<M.mipmaps.length;J++)ve(z.__webglFramebuffer[J],E,M,i.COLOR_ATTACHMENT0,K,J);else ve(z.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,K,0);A(M)?_(K):M.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),e.unbindTexture()}E.depthBuffer&&fn(E)}function F(E){let M=E.textures;for(let z=0,tt=M.length;z<tt;z++){let $=M[z];if(A($)&&$.mipmapsAutoUpdate===!0){let at=T(E),ut=n.get($).__webglTexture;e.bindTexture(at,ut),_(at),e.unbindTexture()}}}let Sn=[];function ye(E){if(E.samples>0){if(ht(E)===!1){let M=E.textures,z=E.width,tt=E.height,$=i.COLOR_BUFFER_BIT,at=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=n.get(E),K=M.length>1;if(K)for(let ot=0;ot<M.length;ot++)e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),E.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let ot=0;ot<M.length;ot++){if(E.resolveDepthBuffer&&(E.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ut.__webglColorRenderbuffer[ot]);let Mt=n.get(M[ot]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Mt,0)}i.blitFramebuffer(0,0,z,tt,0,0,z,tt,$,i.NEAREST),l===!0&&(Sn.length=0,Sn.push(i.COLOR_ATTACHMENT0+ot),E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&Sn.push(at),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Sn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let ot=0;ot<M.length;ot++){e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.RENDERBUFFER,ut.__webglColorRenderbuffer[ot]);let Mt=n.get(M[ot]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ut.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.TEXTURE_2D,Mt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&l){let M=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function _e(E){return Math.min(s.maxSamples,E.samples)}function ht(E){let M=n.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Pe(E){let M=a.render.frame;u.get(E)!==M&&(u.set(E,M),E.update())}function Ft(E,M){let z=E.colorSpace,tt=E.format,$=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||z!==dr&&z!==Ri&&(te.getTransfer(z)===re?(tt!==ze||$!==vn)&&Ot("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Dt("WebGLTextures: Unsupported texture color space:",z)),M}function Ht(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=Et,this.resetTextureUnits=X,this.getTextureUnits=Q,this.setTextureUnits=ct,this.setTexture2D=st,this.setTexture2DArray=vt,this.setTexture3D=bt,this.setTextureCube=rt,this.rebindTextures=Mn,this.setupRenderTarget=bn,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=ye,this.setupDepthRenderbuffer=fn,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=ht,this.dispose=G}function zx(i,t){function e(n,s=Ri){let r,a=te.getTransfer(s);if(n===vn)return i.UNSIGNED_BYTE;if(n===xo)return i.UNSIGNED_SHORT_4_4_4_4;if(n===vo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Nc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Fc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Lc)return i.BYTE;if(n===Dc)return i.SHORT;if(n===Zs)return i.UNSIGNED_SHORT;if(n===go)return i.INT;if(n===Xn)return i.UNSIGNED_INT;if(n===Ee)return i.FLOAT;if(n===Be)return i.HALF_FLOAT;if(n===Uc)return i.ALPHA;if(n===Oc)return i.RGB;if(n===ze)return i.RGBA;if(n===ii)return i.DEPTH_COMPONENT;if(n===hi)return i.DEPTH_STENCIL;if(n===Bc)return i.RED;if(n===yo)return i.RED_INTEGER;if(n===Xi)return i.RG;if(n===_o)return i.RG_INTEGER;if(n===Mo)return i.RGBA_INTEGER;if(n===Fr||n===Ur||n===Or||n===Br)if(a===re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Fr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ur)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Fr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ur)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Or)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Br)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===bo||n===So||n===wo||n===To)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===bo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===So)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===wo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===To)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ao||n===Eo||n===Ro||n===Co||n===Io||n===zr||n===Po)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ao||n===Eo)return a===re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ro)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Co)return r.COMPRESSED_R11_EAC;if(n===Io)return r.COMPRESSED_SIGNED_R11_EAC;if(n===zr)return r.COMPRESSED_RG11_EAC;if(n===Po)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Lo||n===Do||n===No||n===Fo||n===Uo||n===Oo||n===Bo||n===zo||n===ko||n===Go||n===Ho||n===Vo||n===Wo||n===qo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Lo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Do)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===No)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Uo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Oo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Bo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===zo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ko)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Go)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ho)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Vo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Wo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Xo||n===Yo||n===jo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Xo)return a===re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Yo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===jo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Zo||n===Ko||n===kr||n===Jo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Zo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ko)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===kr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Jo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var kx=`
void main() {

gl_Position = vec4( position, 1.0 );

}`,Gx=`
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

}`,rh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Mr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new oi({vertexShader:kx,fragmentShader:Gx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Xe(new Ar(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ah=class extends si{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,d=null,h=null,f=null,p=null,v=typeof XRWebGLBinding<"u",g=new rh,m={},y=e.getContextAttributes(),A=null,_=null,T=[],b=[],x=new _t,w=null,I=null,R=new sn;R.viewport=new ie;let N=new sn;N.viewport=new ie;let U=[R,N],P=new fo,O=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let st=T[Y];return st===void 0&&(st=new zs,T[Y]=st),st.getTargetRaySpace()},this.getControllerGrip=function(Y){let st=T[Y];return st===void 0&&(st=new zs,T[Y]=st),st.getGripSpace()},this.getHand=function(Y){let st=T[Y];return st===void 0&&(st=new zs,T[Y]=st),st.getHandSpace()};function H(Y){let st=b.indexOf(Y.inputSource);if(st===-1)return;let vt=T[st];vt!==void 0&&(vt.update(Y.inputSource,Y.frame,c||a),vt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function B(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",j);for(let Y=0;Y<T.length;Y++){let st=b[Y];st!==null&&(b[Y]=null,T[Y].disconnect(st))}O=null,G=null,g.reset();for(let Y in m)delete m[Y];if(t.setRenderTarget(A),f=null,h=null,d=null,s=null,_=null,Et.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(x.width,x.height,!1),I!==null){let Y=I.camera;Y.fov=I.fov,Y.zoom=I.zoom,Y.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Ot("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&Ot("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(A=t.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",B),s.addEventListener("inputsourceschange",j),y.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let vt=null,bt=null,rt=null;y.depth&&(rt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,vt=y.stencil?hi:ii,bt=y.stencil?hs:Xn);let Lt={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Lt),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),_=new rn(h.textureWidth,h.textureHeight,{format:ze,type:vn,depthTexture:new Ai(h.textureWidth,h.textureHeight,bt,void 0,void 0,void 0,void 0,void 0,void 0,vt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let vt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,vt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new rn(f.framebufferWidth,f.framebufferHeight,{format:ze,type:vn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Et.setContext(s),Et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function j(Y){for(let st=0;st<Y.removed.length;st++){let vt=Y.removed[st],bt=b.indexOf(vt);bt>=0&&(b[bt]=null,T[bt].disconnect(vt))}for(let st=0;st<Y.added.length;st++){let vt=Y.added[st],bt=b.indexOf(vt);if(bt===-1){for(let Lt=0;Lt<T.length;Lt++)if(Lt>=b.length){b.push(vt),bt=Lt;break}else if(b[Lt]===null){b[Lt]=vt,bt=Lt;break}if(bt===-1)break}let rt=T[bt];rt&&rt.connect(vt)}}function W(Y,st){st===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(st.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let st=Y.near,vt=Y.far;g.texture!==null&&(g.depthNear>0&&(st=g.depthNear),g.depthFar>0&&(vt=g.depthFar)),P.near=N.near=R.near=st,P.far=N.far=R.far=vt,(O!==P.near||G!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),O=P.near,G=P.far),P.layers.mask=Y.layers.mask|6,R.layers.mask=P.layers.mask&-5,N.layers.mask=P.layers.mask&-3;let bt=Y.parent,rt=P.cameras;W(P,bt);for(let Lt=0;Lt<rt.length;Lt++)W(rt[Lt],bt);P.projectionMatrix.copy(R.projectionMatrix),P.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&Y.isPerspectiveCamera&&(I={camera:Y,fov:Y.fov,zoom:Y.zoom}),X(Y,P,bt)};function X(Y,st,vt){vt===null?Y.matrix.copy(st.matrixWorld):(Y.matrix.copy(vt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(st.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(st.projectionMatrix),Y.projectionMatrixInverse.copy(st.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Ga*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function(Y){l=Y,h!==null&&(h.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(P)},this.getCameraTexture=function(Y){return m[Y]};let Q=null;function ct(Y,st){if(u=st.getViewerPose(c||a),p=st,u!==null){let vt=u.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let bt=!1;vt.length!==P.cameras.length&&(P.cameras.length=0,bt=!0);for(let Rt=0;Rt<vt.length;Rt++){let Zt=vt[Rt],ce=null;if(f!==null)ce=f.getViewport(Zt);else{let We=d.getViewSubImage(h,Zt);ce=We.viewport,Rt===0&&(t.setRenderTargetTextures(_,We.colorTexture,We.depthStencilTexture),t.setRenderTarget(_))}let $t=U[Rt];$t===void 0&&($t=new sn,$t.layers.enable(Rt),$t.viewport=new ie,U[Rt]=$t),$t.matrix.fromArray(Zt.transform.matrix),$t.matrix.decompose($t.position,$t.quaternion,$t.scale),$t.projectionMatrix.fromArray(Zt.projectionMatrix),$t.projectionMatrixInverse.copy($t.projectionMatrix).invert(),$t.viewport.set(ce.x,ce.y,ce.width,ce.height),Rt===0&&(P.matrix.copy($t.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),bt===!0&&P.cameras.push($t)}let rt=s.enabledFeatures;if(rt&&rt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=n.getBinding();let Rt=d.getDepthInformation(vt[0]);Rt&&Rt.isValid&&Rt.texture&&g.init(Rt,s.renderState)}if(rt&&rt.includes("camera-access")&&v){t.state.unbindTexture(),d=n.getBinding();for(let Rt=0;Rt<vt.length;Rt++){let Zt=vt[Rt].camera;if(Zt){let ce=m[Zt];ce||(ce=new Mr,m[Zt]=ce);let $t=d.getCameraImage(Zt);ce.sourceTexture=$t}}}}for(let vt=0;vt<T.length;vt++){let bt=b[vt],rt=T[vt];bt!==null&&rt!==void 0&&rt.update(bt,st,c||a)}Q&&Q(Y,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),p=null}let Et=new Od;Et.setAnimationLoop(ct),this.setAnimationLoop=function(Y){Q=Y},this.dispose=function(){}}},Hx=new ae,Yd=new Nt;Yd.set(-1,0,0,0,1,0,0,0,1);function Vx(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Xc(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,A,_){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),d(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),h(g,m),m.isMeshPhysicalMaterial&&f(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),v(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,A):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===an&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===an&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),A=y.envMap,_=y.envMapRotation;A&&(g.envMap.value=A,g.envMapRotation.value.setFromMatrix4(Hx.makeRotationFromEuler(_)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Yd),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,A){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=A*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function h(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===an&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function v(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Wx(i,t,e,n){let s={},r={};function a(y,A){let _=A.program;n.uniformBlockBinding(y,_,s[y.id])}function o(y,A){let _=s[y.id];_===void 0&&(p(y),_=l(y),s[y.id]=_,y.addEventListener("dispose",g));let T=A.program;n.updateUBOMapping(y,T);let b=t.render.frame;r[y.id]!==b&&(c(y),r[y.id]=b)}function l(y){let A=i.createBuffer(),_=y.__size,T=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,_,T),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function c(y){let A=s[y.id],_=y.uniforms,T=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let b=0,x=_.length;b<x;b++){let w=_[b];if(Array.isArray(w))for(let I=0,R=w.length;I<R;I++)u(w[I],b,I,T);else u(w,b,0,T)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(y,A,_,T){if(h(y,A,_,T)===!0){let b=y.__offset,x=y.value;if(Array.isArray(x)){let w=0;for(let I=0;I<x.length;I++){let R=x[I],N=v(R,!0);d(R,y.__data,w),w+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,y.__data)}}function d(y,A,_){typeof y=="number"||typeof y=="boolean"?A[_]=y:y.isMatrix3?(A[_]=y.elements[0],A[_+1]=y.elements[1],A[_+2]=y.elements[2],A[_+3]=0,A[_+4]=y.elements[3],A[_+5]=y.elements[4],A[_+6]=y.elements[5],A[_+7]=0,A[_+8]=y.elements[6],A[_+9]=y.elements[7],A[_+10]=y.elements[8],A[_+11]=0):ArrayBuffer.isView(y)?A.set(y.subarray(0,A.length-_),_):y.toArray(A,_)}function h(y,A,_,T){let b=y.value,x=A+"_"+_;if(Array.isArray(b)){T[x]===void 0&&(T[x]=[]);let w=T[x],I=!1;for(let R=0;R<b.length;R++)f(b[R],w,R)===!0&&(I=!0);return I}return f(b,T,x)}function f(y,A,_){if(A[_]===void 0)return typeof y=="number"||typeof y=="boolean"?A[_]=y:ArrayBuffer.isView(y)?A[_]=y.slice():A[_]=y.clone(),!0;{let T=A[_];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return A[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function p(y){let A=y.uniforms,_=0,T=16;for(let x=0,w=A.length;x<w;x++){let I=Array.isArray(A[x])?A[x]:[A[x]];for(let R=0,N=I.length;R<N;R++){let U=I[R],P=Array.isArray(U.value)?U.value:[U.value],O=Array.isArray(A[x])||Array.isArray(U.value),G=_;for(let B=0,j=P.length;B<j;B++){let W=P[B],X=v(W,O),Q=_%T,ct=Q%X.boundary,Et=Q+ct;_+=ct,Et!==0&&T-Et<X.storage&&(_+=T-Et),B===0&&(G=_),_+=X.storage}let H=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new H((_-G)/Float32Array.BYTES_PER_ELEMENT),U.__offset=G}}let b=_%T;return b>0&&(_+=T-b),y.__size=_,y.__cache={},this}function v(y,A){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?Ot("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):Ot("WebGLRenderer: Unsupported uniform value type.",y),A===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function g(y){let A=y.target;A.removeEventListener("dispose",g),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function m(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:m}}var qx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),di=null;function Xx(){return di===null&&(di=new ai(qx,16,16,Xi,Be),di.name="DFG_LUT",di.minFilter=Me,di.magFilter=Me,di.wrapS=ei,di.wrapT=ei,di.generateMipmaps=!1,di.needsUpdate=!0),di}var sl=class{constructor(t={}){let{canvas:e=ld(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=vn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let v=f,g=new Set([Mo,_o,yo]),m=new Set([vn,Xn,Zs,hs,xo,vo]),y=new Uint32Array(4),A=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,b=null,x=[],w=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ci,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,U=null,P=null,O=null,G=null;this._outputColorSpace=gn;let H=0,B=0,j=null,W=-1,X=null,Q=new ie,ct=new ie,Et=null,Y=new ee(0),st=0,vt=e.width,bt=e.height,rt=1,Lt=null,le=null,Rt=new ie(0,0,vt,bt),Zt=new ie(0,0,vt,bt),ce=!1,$t=new ls,We=new qa,we=!1,_n=!1,ve=new ae,Fn=new D,qe=new ie,fn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Mn=!1;function bn(){return j===null?rt:1}let F=n;function Sn(S,L){return e.getContext(S,L)}let ye,_e,ht,Pe,Ft,Ht,E,M,z,tt,$,at,ut,K,J,ot,Mt,C,Z,et,it,pt,mt;try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Wt,!1),e.addEventListener("webglcontextrestored",At,!1),e.addEventListener("webglcontextcreationerror",gt,!1),F===null){let L="webgl2";if(F=Sn(L,S),F===null)throw Sn(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ut()}catch(S){throw e.removeEventListener("webglcontextlost",Wt,!1),e.removeEventListener("webglcontextrestored",At,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),Dt("WebGLRenderer: "+S.message),S}function Ut(){ye=new i1(F),ye.init(),it=new zx(F,ye),_e=new Xg(F,ye,t,it),ht=new Ox(F,ye),_e.reversedDepthBuffer&&h&&ht.buffers.depth.setReversed(!0),P=F.createFramebuffer(),O=F.createFramebuffer(),G=F.createFramebuffer(),Pe=new a1(F),Ft=new Sx,Ht=new Bx(F,ye,ht,Ft,_e,it,Pe),E=new n1(R),M=new rm(F),pt=new Wg(F,M),z=new s1(F,M,Pe,pt),tt=new l1(F,z,M,pt,Pe),C=new o1(F,_e,Ht),J=new Yg(Ft),$=new bx(R,E,ye,_e,pt,J),at=new Vx(R,Ft),ut=new Tx,K=new Px(ye),Mt=new Vg(R,E,ht,tt,p,l),ot=new Ux(R,tt,_e),mt=new Wx(F,Pe,_e,ht),Z=new qg(F,ye,Pe),et=new r1(F,ye,Pe),Pe.programs=$.programs,R.capabilities=_e,R.extensions=ye,R.properties=Ft,R.renderLists=ut,R.shadowMap=ot,R.state=ht,R.info=Pe}v!==vn&&(I=new h1(v,e.width,e.height,o,s,r));let nt=new ah(R,F);this.xr=nt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let S=ye.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=ye.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return rt},this.setPixelRatio=function(S){S===void 0||S===rt||(rt=S,this.setSize(vt,bt,!1))},this.getSize=function(S){return S.set(vt,bt)},this.setSize=function(S,L,q=!0){if(nt.isPresenting){Ot("WebGLRenderer: Can't change size while VR device is presenting.");return}vt=S,bt=L,e.width=Math.floor(S*rt),e.height=Math.floor(L*rt),q===!0&&(e.style.width=S+"px",e.style.height=L+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,S,L)},this.getDrawingBufferSize=function(S){return S.set(vt*rt,bt*rt).floor()},this.setDrawingBufferSize=function(S,L,q){vt=S,bt=L,rt=q,e.width=Math.floor(S*q),e.height=Math.floor(L*q),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,S,L)},this.setEffects=function(S){if(v===vn){Dt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let L=0;L<S.length;L++)if(S[L].isOutputPass===!0){Ot("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(Q)},this.getViewport=function(S){return S.copy(Rt)},this.setViewport=function(S,L,q,k){S.isVector4?Rt.set(S.x,S.y,S.z,S.w):Rt.set(S,L,q,k),ht.viewport(Q.copy(Rt).multiplyScalar(bn()).round())},this.getScissor=function(S){return S.copy(Zt)},this.setScissor=function(S,L,q,k){S.isVector4?Zt.set(S.x,S.y,S.z,S.w):Zt.set(S,L,q,k),ht.scissor(ct.copy(Zt).multiplyScalar(bn()).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(S){ht.setScissorTest(ce=S)},this.setOpaqueSort=function(S){Lt=S},this.setTransparentSort=function(S){le=S},this.getClearColor=function(S){return S.copy(Mt.getClearColor())},this.setClearColor=function(){Mt.setClearColor(...arguments)},this.getClearAlpha=function(){return Mt.getClearAlpha()},this.setClearAlpha=function(){Mt.setClearAlpha(...arguments)},this.clear=function(S=!0,L=!0,q=!0){let k=0;if(S){let V=!1;if(j!==null){let dt=j.texture.format;V=g.has(dt)}if(V){let dt=j.texture.type,St=m.has(dt),ft=Mt.getClearColor(),yt=Mt.getClearAlpha(),It=ft.r,Bt=ft.g,Qt=ft.b;St?(y[0]=It,y[1]=Bt,y[2]=Qt,y[3]=yt,F.clearBufferuiv(F.COLOR,0,y)):(A[0]=It,A[1]=Bt,A[2]=Qt,A[3]=yt,F.clearBufferiv(F.COLOR,0,A))}else k|=F.COLOR_BUFFER_BIT}L&&(k|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(k|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&F.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),U=S},this.dispose=function(){e.removeEventListener("webglcontextlost",Wt,!1),e.removeEventListener("webglcontextrestored",At,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),I!==null&&I.dispose(),Mt.dispose(),ut.dispose(),K.dispose(),Ht.dispose(),Ft.dispose(),E.dispose(),tt.dispose(),z.dispose(),pt.dispose(),mt.dispose(),$.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Wh),nt.removeEventListener("sessionend",qh),Qi.stop()};function Wt(S){S.preventDefault(),Vc("WebGLRenderer: Context Lost."),N=!0}function At(){Vc("WebGLRenderer: Context Restored."),N=!1;let S=Pe.autoReset,L=ot.enabled,q=ot.autoUpdate,k=ot.needsUpdate,V=ot.type;Ut(),Pe.autoReset=S,ot.enabled=L,ot.autoUpdate=q,ot.needsUpdate=k,ot.type=V}function gt(S){Dt("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Xt(S){let L=S.target;L.removeEventListener("dispose",Xt),Ce(L)}function Ce(S){Un(S),Ft.remove(S)}function Un(S){let L=Ft.get(S).programs;L!==void 0&&(L.forEach(function(q){$.releaseProgram(q)}),(S.isShaderMaterial||S.isNodeMaterial)&&$.releaseShaderCache(S))}this.renderBufferDirect=function(S,L,q,k,V,dt){L===null&&(L=fn);let St=V.isMesh&&V.matrixWorld.determinantAffine()<0,ft=ep(S,L,q,k,V);ht.setMaterial(k,St);let yt=q.index,It=1;if(k.wireframe===!0){if(yt=z.getWireframeAttribute(q),yt===void 0)return;It=2}let Bt=q.drawRange,Qt=q.attributes.position,Tt=Bt.start*It,Kt=(Bt.start+Bt.count)*It;dt!==null&&(Tt=Math.max(Tt,dt.start*It),Kt=Math.min(Kt,(dt.start+dt.count)*It)),yt!==null?(Tt=Math.max(Tt,0),Kt=Math.min(Kt,yt.count)):Qt!=null&&(Tt=Math.max(Tt,0),Kt=Math.min(Kt,Qt.count));let Te=Kt-Tt;if(Te<0||Te===1/0)return;pt.setup(V,k,ft,q,yt);let fe,he=Z;if(yt!==null&&(fe=M.get(yt),he=et,he.setIndex(fe)),V.isMesh)k.wireframe===!0?(ht.setLineWidth(k.wireframeLinewidth*bn()),he.setMode(F.LINES)):he.setMode(F.TRIANGLES);else if(V.isLine){let Ke=k.linewidth;Ke===void 0&&(Ke=1),ht.setLineWidth(Ke*bn()),V.isLineSegments?he.setMode(F.LINES):V.isLineLoop?he.setMode(F.LINE_LOOP):he.setMode(F.LINE_STRIP)}else V.isPoints?he.setMode(F.POINTS):V.isSprite&&he.setMode(F.TRIANGLES);if(V.isBatchedMesh)if(ye.get("WEBGL_multi_draw"))he.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Ke=V._multiDrawStarts,wt=V._multiDrawCounts,nn=V._multiDrawCount,se=yt?M.get(yt).bytesPerElement:1,ts=Ft.get(k).currentProgram.getUniforms();for(let Je=0;Je<nn;Je++)ts.setValue(F,"_gl_DrawID",Je),he.render(Ke[Je]/se,wt[Je])}else if(V.isInstancedMesh)he.renderInstances(Tt,Te,V.count);else if(q.isInstancedBufferGeometry){let Ke=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,wt=Math.min(q.instanceCount,Ke);he.renderInstances(Tt,Te,wt)}else he.render(Tt,Te)};function Vh(S,L,q,k){U!==null&&S.isNodeMaterial&&U.setObject(k,S),we===!0&&J.setState(S,q,!1),S.transparent===!0&&S.side===Cn&&S.forceSinglePass===!1?(S.side=an,S.needsUpdate=!0,sr(S,L,k),S.side=li,S.needsUpdate=!0,sr(S,L,k),S.side=Cn):sr(S,L,k)}this.compile=function(S,L,q=null){q===null&&(q=S),U!==null&&U.renderStart(S,L,q),b=K.get(q),b.init(L),w.push(b),q.traverseVisible(function(V){V.isLight&&V.layers.test(L.layers)&&(b.pushLight(V),V.castShadow&&b.pushShadow(V))}),S!==q&&S.traverseVisible(function(V){V.isLight&&V.layers.test(L.layers)&&(b.pushLight(V),V.castShadow&&b.pushShadow(V))}),b.setupLights(),U!==null&&U.updateLights(b.state.lightsArray),_n=this.localClippingEnabled,we=J.init(this.clippingPlanes,_n),we===!0&&J.setGlobalState(this.clippingPlanes,L),U!==null&&ot.render(b.state.shadowsArray,q,L);let k=new Set;return S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let dt=V.material;if(dt)if(Array.isArray(dt))for(let St=0;St<dt.length;St++){let ft=dt[St];Vh(ft,q,L,V),k.add(ft)}else Vh(dt,q,L,V),k.add(dt)}),b=w.pop(),U!==null&&U.renderEnd(),k},this.compileAsync=function(S,L,q=null){let k=this.compile(S,L,q);return new Promise(V=>{function dt(){if(k.forEach(function(St){let yt=Ft.get(St).currentProgram;(yt===void 0||yt.isReady())&&k.delete(St)}),k.size===0){V(S);return}setTimeout(dt,10)}ye.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let Nl=null;function Qf(S){Nl&&Nl(S)}function Wh(){Qi.stop()}function qh(){Qi.start()}let Qi=new Od;Qi.setAnimationLoop(Qf),typeof self<"u"&&Qi.setContext(self),this.setAnimationLoop=function(S){Nl=S,nt.setAnimationLoop(S),S===null?Qi.stop():Qi.start()},nt.addEventListener("sessionstart",Wh),nt.addEventListener("sessionend",qh),this.render=function(S,L){if(L!==void 0&&L.isCamera!==!0){Dt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(S,L);let q=nt.enabled===!0&&nt.isPresenting===!0,k=I!==null&&(j===null||q)&&I.begin(R,j);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(L),L=nt.getCamera()),S.isScene===!0&&S.onBeforeRender(R,S,L,j),b=K.get(S,w.length),b.init(L),b.state.textureUnits=Ht.getTextureUnits(),w.push(b),ve.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),L.isArrayCamera?We.setFromArrayCamera(L):$t.setFromProjectionMatrix(ve,Tn,L.reversedDepth),_n=this.localClippingEnabled,we=J.init(this.clippingPlanes,_n),T=ut.get(S,x.length),T.init(),x.push(T),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let St=R.xr.getDepthSensingMesh();St!==null&&Fl(St,L,-1/0,R.sortObjects)}Fl(S,L,0,R.sortObjects),T.finish(),U!==null&&U.updateLights(b.state.lightsArray),R.sortObjects===!0&&T.sort(Lt,le),Mn=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,Mn&&Mt.addToRenderList(T,S),this.info.autoReset===!0&&this.info.reset(),we===!0&&J.beginShadows();let V=b.state.shadowsArray;if(ot.render(V,S,L),we===!0&&J.endShadows(),(k&&I.hasRenderPass())===!1){let St=T.opaque,ft=T.transmissive;if(b.setupLights(),L.isArrayCamera){let yt=L.cameras;if(ft.length>0)for(let It=0,Bt=yt.length;It<Bt;It++){let Qt=yt[It];Yh(St,ft,S,Qt)}Mn&&Mt.render(S);for(let It=0,Bt=yt.length;It<Bt;It++){let Qt=yt[It];Xh(T,S,Qt,Qt.viewport)}}else ft.length>0&&Yh(St,ft,S,L),Mn&&Mt.render(S),Xh(T,S,L)}j!==null&&B===0&&(Ht.updateMultisampleRenderTarget(j),Ht.updateRenderTargetMipmap(j)),k&&I.end(R),S.isScene===!0&&S.onAfterRender(R,S,L),pt.resetDefaultState(),W=-1,X=null,w.pop(),w.length>0?(b=w[w.length-1],Ht.setTextureUnits(b.state.textureUnits),we===!0&&J.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,x.pop(),x.length>0?T=x[x.length-1]:T=null,U!==null&&U.renderEnd()};function Fl(S,L,q,k){if(S.visible===!1)return;if(S.layers.test(L.layers)){if(S.isGroup)q=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(L);else if(S.isLight)b.pushLight(S),S.castShadow&&b.pushShadow(S);else if(S.isSprite){let St=L.isArrayCamera?We:$t;if(!S.frustumCulled||S.intersectsFrustum(St)){k&&qe.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ve);let ft=tt.update(S),yt=S.material;yt.visible&&T.push(S,ft,yt,q,qe.z,null,L)}}else if(S.isMesh||S.isLine||S.isPoints){let St=L.isArrayCamera?We:$t;if(!S.frustumCulled||S.intersectsFrustum(St)){let ft=tt.update(S),yt=S.material;if(k&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),qe.copy(S.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),qe.copy(ft.boundingSphere.center)),qe.applyMatrix4(S.matrixWorld).applyMatrix4(ve)),Array.isArray(yt)){let It=ft.groups;for(let Bt=0,Qt=It.length;Bt<Qt;Bt++){let Tt=It[Bt],Kt=yt[Tt.materialIndex];Kt&&Kt.visible&&T.push(S,ft,Kt,q,qe.z,Tt,L)}}else yt.visible&&T.push(S,ft,yt,q,qe.z,null,L)}}}let dt=S.children;for(let St=0,ft=dt.length;St<ft;St++)Fl(dt[St],L,q,k)}function Xh(S,L,q,k){let{opaque:V,transmissive:dt,transparent:St}=S;b.setupLightsView(q),we===!0&&J.setGlobalState(R.clippingPlanes,q),k&&ht.viewport(Q.copy(k)),V.length>0&&ea(V,L,q),dt.length>0&&ea(dt,L,q),St.length>0&&ea(St,L,q),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function Yh(S,L,q,k){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[k.id]===void 0){let Tt=ye.has("EXT_color_buffer_half_float")||ye.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[k.id]=new rn(1,1,{generateMipmaps:!0,type:Tt?Be:vn,minFilter:Pn,samples:Math.max(4,_e.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:te.workingColorSpace})}let dt=b.state.transmissionRenderTarget[k.id],St=k.viewport||Q;dt.setSize(St.z*R.transmissionResolutionScale,St.w*R.transmissionResolutionScale);let ft=R.getRenderTarget(),yt=R.getActiveCubeFace(),It=R.getActiveMipmapLevel();R.setRenderTarget(dt),R.getClearColor(Y),st=R.getClearAlpha(),st<1&&R.setClearColor(16777215,.5),R.clear(),Mn&&Mt.render(q);let Bt=R.toneMapping;R.toneMapping=ci;let Qt=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),b.setupLightsView(k),we===!0&&J.setGlobalState(R.clippingPlanes,k),ea(S,q,k),Ht.updateMultisampleRenderTarget(dt),Ht.updateRenderTargetMipmap(dt),ye.has("WEBGL_multisampled_render_to_texture")===!1){let Tt=!1;for(let Kt=0,Te=L.length;Kt<Te;Kt++){let fe=L[Kt],{object:he,geometry:Ke,material:wt,group:nn}=fe;if(wt.side===Cn&&he.layers.test(k.layers)){let se=wt.side;wt.side=an,wt.needsUpdate=!0,jh(he,q,k,Ke,wt,nn),wt.side=se,wt.needsUpdate=!0,Tt=!0}}Tt===!0&&(Ht.updateMultisampleRenderTarget(dt),Ht.updateRenderTargetMipmap(dt))}R.setRenderTarget(ft,yt,It),R.setClearColor(Y,st),Qt!==void 0&&(k.viewport=Qt),R.toneMapping=Bt}function ea(S,L,q){let k=L.isScene===!0?L.overrideMaterial:null;for(let V=0,dt=S.length;V<dt;V++){let St=S[V],{object:ft,geometry:yt,group:It}=St,Bt=St.material;Bt.allowOverride===!0&&k!==null&&(Bt=k),ft.layers.test(q.layers)&&jh(ft,L,q,yt,Bt,It)}}function jh(S,L,q,k,V,dt){U!==null&&V.isNodeMaterial&&U.setObject(S,V),S.onBeforeRender(R,L,q,k,V,dt),S.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(R,L,q,k,S,dt),V.transparent===!0&&V.side===Cn&&V.forceSinglePass===!1?(V.side=an,V.needsUpdate=!0,R.renderBufferDirect(q,L,k,V,S,dt),V.side=li,V.needsUpdate=!0,R.renderBufferDirect(q,L,k,V,S,dt),V.side=Cn):R.renderBufferDirect(q,L,k,V,S,dt),S.onAfterRender(R,L,q,k,V,dt)}function Zh(S){let L=0;for(let q of S)q.texture!==null&&L++;return L}function sr(S,L,q){L.isScene!==!0&&(L=fn);let k=Ft.get(S),V=b.state.lights,dt=b.state.shadowsArray,St=V.state.version,ft=$.getParameters(S,V.state,dt,L,q,b.state.lightProbeGridArray),yt=$.getProgramCacheKey(ft),It=k.programs;k.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?L.environment:null,k.fog=L.fog;let Bt=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;k.envMap=E.get(S.envMap||k.environment,Bt),k.envMapRotation=k.environment!==null&&S.envMap===null?L.environmentRotation:S.envMapRotation,It===void 0&&(S.addEventListener("dispose",Xt),It=new Map,k.programs=It,k.programVariants=new Map);let Qt=It.get(yt);if(Qt!==void 0){if(k.currentProgram===Qt&&k.lightsStateVersion===St)return Jh(S,ft),Qt}else ft.uniforms=$.getUniforms(S),U!==null&&S.isNodeMaterial&&U.build(S,q,ft),S.onBeforeCompile(ft,R),Qt=$.acquireProgram(ft,yt),It.set(yt,Qt),k.uniforms=ft.uniforms;let Tt=k.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Tt.clippingPlanes=J.uniform),Jh(S,ft),k.needsLights=ip(S),k.lightsStateVersion=St,k.needsLights&&(Tt.ambientLightColor.value=V.state.ambient,Tt.sunLights.value=V.state.sun,Tt.sunLightShadows.value=V.state.sunShadow,Tt.directionalLights.value=V.state.directional,Tt.directionalLightShadows.value=V.state.directionalShadow,Tt.spotLights.value=V.state.spot,Tt.spotLightShadows.value=V.state.spotShadow,Tt.rectAreaLights.value=V.state.rectArea,Tt.ltc_1.value=V.state.rectAreaLTC1,Tt.ltc_2.value=V.state.rectAreaLTC2,Tt.pointLights.value=V.state.point,Tt.pointLightShadows.value=V.state.pointShadow,Tt.hemisphereLights.value=V.state.hemi,Tt.sunShadowMatrix.value=V.state.sunShadowMatrix,Tt.sunShadowCascade.value=V.state.sunShadowCascade,Tt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Tt.spotLightMatrix.value=V.state.spotLightMatrix,Tt.spotLightMap.value=V.state.spotLightMap,Tt.pointShadowMatrix.value=V.state.pointShadowMatrix),k.numLightProbeGrids=Zh(b.state.lightProbeGridArray),k.currentProgram=Qt,k.uniformsList=null,Qt}function tp(S,L,q,k,V){let dt=Ft.get(S),St=dt.currentProgram.id+","+k+","+V,ft=dt.programVariants.get(St);return ft===void 0?(ft=sr(S,L,q),dt.programVariants.set(St,ft)):(dt.currentProgram=ft,dt.uniformsList=null,dt.outputColorSpace=k,dt.toneMapping=V),ft}function Kh(S){if(S.uniformsList===null){let L=S.currentProgram.getUniforms();S.uniformsList=Ks.seqWithValue(L.seq,S.uniforms)}return S.uniformsList}function Jh(S,L){let q=Ft.get(S);q.outputColorSpace=L.outputColorSpace,q.batching=L.batching,q.batchingColor=L.batchingColor,q.instancing=L.instancing,q.instancingColor=L.instancingColor,q.instancingMorph=L.instancingMorph,q.skinning=L.skinning,q.morphTargets=L.morphTargets,q.morphNormals=L.morphNormals,q.morphColors=L.morphColors,q.morphTargetsCount=L.morphTargetsCount,q.numClippingPlanes=L.numClippingPlanes,q.numIntersection=L.numClipIntersection,q.vertexAlphas=L.vertexAlphas,q.vertexTangents=L.vertexTangents,q.toneMapping=L.toneMapping}function ep(S,L,q,k,V){L.isScene!==!0&&(L=fn),Ht.resetTextureUnits();let dt=L.fog,St=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?L.environment:null,ft=j===null?R.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:te.workingColorSpace,yt=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,It=E.get(k.envMap||St,yt),Bt=k.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Qt=!!q.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Tt=!!q.morphAttributes.position,Kt=!!q.morphAttributes.normal,Te=!!q.morphAttributes.color,fe=ci;k.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(fe=R.toneMapping);let he=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Ke=he!==void 0?he.length:0,wt=Ft.get(k),nn=b.state.lights;if(we===!0&&(_n===!0||S!==X)){let me=S===X&&k.id===W;J.setState(k,S,me)}let se=!1,ts=!1;k.version===wt.__version?wt.needsLights&&wt.lightsStateVersion!==nn.state.version||V.isBatchedMesh&&wt.batching===!1||!V.isBatchedMesh&&wt.batching===!0||V.isBatchedMesh&&wt.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&wt.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&wt.instancing===!1||!V.isInstancedMesh&&wt.instancing===!0||V.isSkinnedMesh&&wt.skinning===!1||!V.isSkinnedMesh&&wt.skinning===!0||V.isInstancedMesh&&wt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&wt.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&wt.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&wt.instancingMorph===!1&&V.morphTexture!==null||wt.envMap!==It||k.fog===!0&&wt.fog!==dt||wt.numClippingPlanes!==void 0&&(wt.numClippingPlanes!==J.numPlanes||wt.numIntersection!==J.numIntersection)||wt.vertexAlphas!==Bt||wt.vertexTangents!==Qt||wt.morphTargets!==Tt||wt.morphNormals!==Kt||wt.morphColors!==Te||wt.morphTargetsCount!==Ke||wt.numLightProbeGrids!==Zh(b.state.lightProbeGridArray)?se=!0:(wt.outputColorSpace!==ft||wt.toneMapping!==fe)&&(ts=!0):(se=!0,wt.__version=k.version);let Je=wt.currentProgram;(se===!0||ts===!0)&&(Je=ts===!0?tp(k,L,V,ft,fe):sr(k,L,V),U&&k.isNodeMaterial&&U.onUpdateProgram(k,Je,wt));let na=!1,Ni=!1,es=!1,ne=Je.getUniforms(),Oe=wt.uniforms;if(ht.useProgram(Je.program)&&(na=!0,Ni=!0,es=!0),k.id!==W&&(W=k.id,Ni=!0),na||X!==S){ht.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),ne.setValue(F,"projectionMatrix",S.projectionMatrix),ne.setValue(F,"viewMatrix",S.matrixWorldInverse);let Le=ne.map.cameraPosition;Le!==void 0&&Le.setValue(F,Fn.setFromMatrixPosition(S.matrixWorld)),_e.logarithmicDepthBuffer&&ne.setValue(F,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&ne.setValue(F,"isOrthographic",S.isOrthographicCamera===!0),X!==S&&(X=S,Ni=!0,es=!0)}if(wt.needsLights&&(nn.state.sunShadowMap.length>0&&ne.setValue(F,"sunShadowMap",nn.state.sunShadowMap,Ht),nn.state.directionalShadowMap.length>0&&ne.setValue(F,"directionalShadowMap",nn.state.directionalShadowMap,Ht),nn.state.spotShadowMap.length>0&&ne.setValue(F,"spotShadowMap",nn.state.spotShadowMap,Ht),nn.state.pointShadowMap.length>0&&ne.setValue(F,"pointShadowMap",nn.state.pointShadowMap,Ht)),V.isSkinnedMesh){ne.setOptional(F,V,"bindMatrix"),ne.setOptional(F,V,"bindMatrixInverse");let me=V.skeleton;me&&(me.boneTexture===null&&me.computeBoneTexture(),ne.setValue(F,"boneTexture",me.boneTexture,Ht))}V.isBatchedMesh&&(ne.setOptional(F,V,"batchingTexture"),ne.setValue(F,"batchingTexture",V._matricesTexture,Ht),ne.setOptional(F,V,"batchingIdTexture"),ne.setValue(F,"batchingIdTexture",V._indirectTexture,Ht),ne.setOptional(F,V,"batchingColorTexture"),V._colorsTexture!==null&&ne.setValue(F,"batchingColorTexture",V._colorsTexture,Ht));let On=q.morphAttributes;if((On.position!==void 0||On.normal!==void 0||On.color!==void 0)&&C.update(V,q,Je),(Ni||wt.receiveShadow!==V.receiveShadow)&&(wt.receiveShadow=V.receiveShadow,ne.setValue(F,"receiveShadow",V.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&L.environment!==null&&(Oe.envMapIntensity.value=L.environmentIntensity),Oe.dfgLUT!==void 0&&(Oe.dfgLUT.value=Xx()),Ni){if(ne.setValue(F,"toneMappingExposure",R.toneMappingExposure),wt.needsLights&&np(Oe,es),dt&&k.fog===!0&&at.refreshFogUniforms(Oe,dt),at.refreshMaterialUniforms(Oe,k,rt,bt,b.state.transmissionRenderTarget[S.id]),wt.needsLights&&wt.numLightProbeGrids>0){let me=_,Le=0;for(let $n of b.state.lightProbeGridArray)$n.texture!==null&&(me.textures[Le]=$n.texture,me.min[Le]=$n.boundingBox.min,me.max[Le]=$n.boundingBox.max,me.resolution[Le]=$n.resolution,me.intensity[Le]=$n.intensity,Le++);for(let $n in me)me[$n].length=Le;Oe.probesSH.value=me.textures,Oe.probesMin.value=me.min,Oe.probesMax.value=me.max,Oe.probesResolution.value=me.resolution,Oe.probesIntensity.value=me.intensity}Ks.upload(F,Kh(wt),Oe,Ht)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Ks.upload(F,Kh(wt),Oe,Ht),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&ne.setValue(F,"center",V.center),ne.setValue(F,"modelViewMatrix",V.modelViewMatrix),ne.setValue(F,"normalMatrix",V.normalMatrix),ne.setValue(F,"modelMatrix",V.matrixWorld),k.uniformsGroups!==void 0){let me=k.uniformsGroups;for(let Le=0,$n=me.length;Le<$n;Le++){let Qh=me[Le];mt.update(Qh,Je),mt.bind(Qh,Je)}}return Je}function np(S,L){S.ambientLightColor.needsUpdate=L,S.sunLights.needsUpdate=L,S.sunLightShadows.needsUpdate=L,S.directionalLights.needsUpdate=L,S.directionalLightShadows.needsUpdate=L,S.pointLights.needsUpdate=L,S.pointLightShadows.needsUpdate=L,S.spotLights.needsUpdate=L,S.spotLightShadows.needsUpdate=L,S.rectAreaLights.needsUpdate=L,S.hemisphereLights.needsUpdate=L}function ip(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(S,L,q){let k=Ft.get(S);k.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Ft.get(S.texture).__webglTexture=L,Ft.get(S.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:q,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,L){let q=Ft.get(S);q.__webglFramebuffer=L,q.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(S,L=0,q=0){j=S,H=L,B=q;let k=null,V=!1,dt=!1;if(S){let ft=Ft.get(S);if(ft.__useDefaultFramebuffer!==void 0){ht.bindFramebuffer(F.FRAMEBUFFER,ft.__webglFramebuffer),Q.copy(S.viewport),ct.copy(S.scissor),Et=S.scissorTest,ht.viewport(Q),ht.scissor(ct),ht.setScissorTest(Et),W=-1;return}else if(ft.__webglFramebuffer===void 0)Ht.setupRenderTarget(S);else if(ft.__hasExternalTextures)Ht.rebindTextures(S,Ft.get(S.texture).__webglTexture,Ft.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Bt=S.depthTexture;if(ft.__boundDepthTexture!==Bt){if(Bt!==null&&Ft.has(Bt)&&(S.width!==Bt.image.width||S.height!==Bt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(S)}}let yt=S.texture;(yt.isData3DTexture||yt.isDataArrayTexture||yt.isCompressedArrayTexture)&&(dt=!0);let It=Ft.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(It[L])?k=It[L][q]:k=It[L],V=!0):S.samples>0&&Ht.useMultisampledRTT(S)===!1?k=Ft.get(S).__webglMultisampledFramebuffer:Array.isArray(It)?k=It[q]:k=It,Q.copy(S.viewport),ct.copy(S.scissor),Et=S.scissorTest}else Q.copy(Rt).multiplyScalar(rt).round(),ct.copy(Zt).multiplyScalar(rt).round(),Et=ce;if(q!==0&&(k=P),ht.bindFramebuffer(F.FRAMEBUFFER,k)&&ht.drawBuffers(S,k),ht.viewport(Q),ht.scissor(ct),ht.setScissorTest(Et),V){let ft=Ft.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+L,ft.__webglTexture,q)}else if(dt){let ft=L;for(let yt=0;yt<S.textures.length;yt++){let It=Ft.get(S.textures[yt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+yt,It.__webglTexture,q,ft)}}else if(S!==null&&q!==0){let ft=Ft.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ft.__webglTexture,q)}W=-1};function $h(S){let L=Ft.get(S);return(L.__readFormat!==S.format||L.__readType!==S.type)&&(L.__readFormat=S.format,L.__readType=S.type,L.__formatReadable=_e.textureFormatReadable(S.format),L.__typeReadable=_e.textureTypeReadable(S.type)),L}this.readRenderTargetPixels=function(S,L,q,k,V,dt,St,ft=0){if(!(S&&S.isWebGLRenderTarget)){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Ft.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(yt=yt[St]),Array.isArray(yt)&&(yt=yt[0]),yt){let It=ht.getBoundFramebuffer(F.READ_FRAMEBUFFER);ht.bindFramebuffer(F.READ_FRAMEBUFFER,yt);try{let Bt=S.textures[ft],Qt=Bt.format,Tt=Bt.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ft);let Kt=$h(Bt);if(Kt.__formatReadable===!1){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Kt.__typeReadable===!1){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=S.width-k&&q>=0&&q<=S.height-V&&F.readPixels(L,q,k,V,it.convert(Qt),it.convert(Tt),dt)}finally{ht.bindFramebuffer(F.READ_FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(S,L,q,k,V,dt,St,ft=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Ft.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(yt=yt[St]),Array.isArray(yt)&&(yt=yt[0]),yt)if(L>=0&&L<=S.width-k&&q>=0&&q<=S.height-V){let It=ht.getBoundFramebuffer(F.READ_FRAMEBUFFER);ht.bindFramebuffer(F.READ_FRAMEBUFFER,yt);let Bt=S.textures[ft],Qt=Bt.format,Tt=Bt.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ft);let Kt=$h(Bt);if(Kt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Kt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Te=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Te),F.bufferData(F.PIXEL_PACK_BUFFER,dt.byteLength,F.STREAM_READ),F.readPixels(L,q,k,V,it.convert(Qt),it.convert(Tt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),ht.bindFramebuffer(F.READ_FRAMEBUFFER,It);let fe=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await hd(F,fe,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Te),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,dt),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Te),F.deleteSync(fe),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,L=null,q=0){let k=Math.pow(2,-q),V=Math.floor(S.image.width*k),dt=Math.floor(S.image.height*k),St=L!==null?L.x:0,ft=L!==null?L.y:0;Ht.setTexture2D(S,0),ht.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,q,0,0,St,ft,V,dt),ht.unbindTexture()},this.copyTextureToTexture=function(S,L,q=null,k=null,V=0,dt=0){let St,ft,yt,It,Bt,Qt,Tt,Kt,Te,fe=S.isCompressedTexture?S.mipmaps[dt]:S.image;if(q!==null)St=q.max.x-q.min.x,ft=q.max.y-q.min.y,yt=q.isBox3?q.max.z-q.min.z:1,It=q.min.x,Bt=q.min.y,Qt=q.isBox3?q.min.z:0;else{let ne=Math.pow(2,-V);St=Math.floor(S.width*ne),ft=Math.floor(S.height*ne),S.isDataArrayTexture?yt=fe.depth:S.isData3DTexture?yt=Math.floor(fe.depth*ne):yt=1,It=0,Bt=0,Qt=0}k!==null?(Tt=k.x,Kt=k.y,Te=k.z):(Tt=0,Kt=0,Te=0);let he=it.convert(L.format),Ke=it.convert(L.type),wt;L.isData3DTexture?(Ht.setTexture3D(L,0),wt=F.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(Ht.setTexture2DArray(L,0),wt=F.TEXTURE_2D_ARRAY):(Ht.setTexture2D(L,0),wt=F.TEXTURE_2D),ht.activeTexture(F.TEXTURE0),ht.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,L.flipY),ht.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),ht.pixelStorei(F.UNPACK_ALIGNMENT,L.unpackAlignment);let nn=ht.getParameter(F.UNPACK_ROW_LENGTH),se=ht.getParameter(F.UNPACK_IMAGE_HEIGHT),ts=ht.getParameter(F.UNPACK_SKIP_PIXELS),Je=ht.getParameter(F.UNPACK_SKIP_ROWS),na=ht.getParameter(F.UNPACK_SKIP_IMAGES);ht.pixelStorei(F.UNPACK_ROW_LENGTH,fe.width),ht.pixelStorei(F.UNPACK_IMAGE_HEIGHT,fe.height),ht.pixelStorei(F.UNPACK_SKIP_PIXELS,It),ht.pixelStorei(F.UNPACK_SKIP_ROWS,Bt),ht.pixelStorei(F.UNPACK_SKIP_IMAGES,Qt);let Ni=S.isDataArrayTexture||S.isData3DTexture,es=L.isDataArrayTexture||L.isData3DTexture;if(S.isDepthTexture){let ne=Ft.get(S),Oe=Ft.get(L),On=Ft.get(ne.__renderTarget),me=Ft.get(Oe.__renderTarget);ht.bindFramebuffer(F.READ_FRAMEBUFFER,On.__webglFramebuffer),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let Le=0;Le<yt;Le++)Ni&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ft.get(S).__webglTexture,V,Qt+Le),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ft.get(L).__webglTexture,dt,Te+Le)),F.blitFramebuffer(It,Bt,It+St,Bt+ft,Tt,Kt,Tt+St,Kt+ft,F.DEPTH_BUFFER_BIT,F.NEAREST);ht.bindFramebuffer(F.READ_FRAMEBUFFER,null),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||Ft.has(S)){let ne=Ft.get(S),Oe=Ft.get(L);ht.bindFramebuffer(F.READ_FRAMEBUFFER,O),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,G);for(let On=0;On<yt;On++)Ni?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ne.__webglTexture,V,Qt+On):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ne.__webglTexture,V),es?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Oe.__webglTexture,dt,Te+On):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Oe.__webglTexture,dt),V!==0?F.blitFramebuffer(It,Bt,It+St,Bt+ft,Tt,Kt,Tt+St,Kt+ft,F.COLOR_BUFFER_BIT,F.NEAREST):es?F.copyTexSubImage3D(wt,dt,Tt,Kt,Te+On,It,Bt,St,ft):F.copyTexSubImage2D(wt,dt,Tt,Kt,It,Bt,St,ft);ht.bindFramebuffer(F.READ_FRAMEBUFFER,null),ht.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else es?S.isDataTexture||S.isData3DTexture?F.texSubImage3D(wt,dt,Tt,Kt,Te,St,ft,yt,he,Ke,fe.data):L.isCompressedArrayTexture?F.compressedTexSubImage3D(wt,dt,Tt,Kt,Te,fe.width,fe.height,yt,he,fe.data):F.texSubImage3D(wt,dt,Tt,Kt,Te,St,ft,yt,he,Ke,fe):S.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,dt,Tt,Kt,St,ft,he,Ke,fe.data):S.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,dt,Tt,Kt,fe.width,fe.height,he,fe.data):F.texSubImage2D(F.TEXTURE_2D,dt,Tt,Kt,St,ft,he,Ke,fe);ht.pixelStorei(F.UNPACK_ROW_LENGTH,nn),ht.pixelStorei(F.UNPACK_IMAGE_HEIGHT,se),ht.pixelStorei(F.UNPACK_SKIP_PIXELS,ts),ht.pixelStorei(F.UNPACK_SKIP_ROWS,Je),ht.pixelStorei(F.UNPACK_SKIP_IMAGES,na),dt===0&&L.generateMipmaps===!0&&L.mipmapsAutoUpdate===!0&&F.generateMipmap(wt),ht.unbindTexture()},this.initRenderTarget=function(S){Ft.get(S).__webglFramebuffer===void 0&&Ht.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Ht.setTextureCube(S,0):S.isData3DTexture?Ht.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Ht.setTexture2DArray(S,0):Ht.setTexture2D(S,0),ht.unbindTexture()},this.resetState=function(){H=0,B=0,j=null,ht.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Tn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}};var oh=`precision highp float;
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
`;var jd=`// The sign and small magnitude of the minimum of the radial potential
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
vec2 h=gl_FragCoord.xy-.5*uSize;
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
`;var Zd=`// Ingoing KS null geodesics in Mino parameter, increasing to the past.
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
// (P - dr/dchi)/Delta = K/(P + dr/dchi). Use the form with no
// cancellation at the horizon for the rays that traverse it.
float ksFactor(float v,float dv,Constants j) {
float a=uHole.x,w=j.E+j.b*v*v;
float delta=1.-2.*v+a*a*v*v;
if(w>=0. && dv<=0.)return j.K*v*v/max(1.e-12,w-dv);
if(delta<0.)return (w+dv)/min(-1.e-10,delta);
return max(0.,w+dv)/max(1.e-10,delta);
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
struct RayMap {vec4 sky; vec4 front; vec4 back; vec4 third; vec4 fourth; vec4 fifth; float skyTime; vec2 pole;};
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
`;var Kd=`// The live pass gets g exactly from the observation direction. Reuse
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
`;var Jx=Math.PI,Ct=Jx/180,qr=80*Ct,kt=366.3,Yi=74.4,pe=.8,Gt=(i,t)=>i[0]*t[0]+i[1]*t[1]+i[2]*t[2],pi=(i,t)=>Gt(i,t)+i[3]*t[3],qt=(i,t,e=1)=>i.map((n,s)=>n+e*t[s]),de=(i,t)=>i.map(e=>e*t),ke=i=>de(i,1/Math.hypot(...i)),zt=(i,t,e)=>Math.min(e,Math.max(t,i)),en=([i,t,e],[n,s,r])=>[t*r-e*s,e*n-i*r,i*s-t*n],Ye=(i,t)=>[Math.sin(i)*Math.cos(t),Math.sin(t),Math.cos(i)*Math.cos(t)],cn=i=>[Math.atan2(i[0],i[2]),Math.atan2(i[1],Math.hypot(i[0],i[2]))],Ci=(i,t)=>Math.atan2(Math.hypot(...en(i,t)),Gt(i,t));function Ge(i=pe){let t=Math.sqrt(1-i*i),e=1+t,n=1-t,s=1+Math.cbrt(1-i*i)*(Math.cbrt(1+i)+Math.cbrt(1-i)),r=Math.sqrt(3*i*i+s*s);return{outer:e,inner:n,omega:i/(2*e),kappa:t/(2*e),isco:3+r-Math.sqrt(Math.max(0,(3-s)*(3+s+2*r))),pro:2+2*Math.cos(2*Math.acos(-i)/3),retro:2+2*Math.cos(2*Math.acos(i)/3)}}function je(i,t){let e=Gt(i,i)-t*t;return Math.sqrt(.5*(e+Math.sqrt(e*e+4*t*t*i[2]*i[2])))}function lh(i,t,e,n){let s=Math.hypot(i,n)*Math.sin(t);return[s*Math.cos(e),s*Math.sin(e),i*Math.cos(t)]}function mi(i,t){let e=je(i,t),n=e*e+t*t,s=e*e+(t*i[2]/e)**2,r=[(e*i[0]+t*i[1])/n,(e*i[1]-t*i[0])/n,i[2]/e],a=2*e/s,o=[e*i[0]/s,e*i[1]/s,n*i[2]/(e*s)];function l(d){let h=a*(d[3]+Gt(r,d));return[d[0]+h*r[0],d[1]+h*r[1],d[2]+h*r[2],h-d[3]]}function c(d){let h=a*(Gt(r,d)-d[3]);return[d[0]-h*r[0],d[1]-h*r[1],d[2]-h*r[2],h-d[3]]}return{r:e,R:n,S:s,l:r,f:a,grad:o,lower:l,raise:c,inner:(d,h)=>pi(l(d),h)}}function gi(i,t=qr,e=0,n=pe){let s=lh(i,t,e,n),r=mi(s,n),a=-2*i/(2*i+Math.sqrt(2*i*r.R)),o=r.raise([...de(r.grad,a),-1]),l=[];for(let h of[[...de(s,-1),0],[0,0,1,0],[-s[1],s[0],0,0]]){h=qt(h,o,r.inner(o,h));for(let f of l)h=qt(h,f,-r.inner(f,h));l.push(de(h,1/Math.sqrt(r.inner(h,h))))}let[c,u,d]=l;return{x:s,r:i,theta:t,psi:e,a:n,m:r,u:o,basis:[d,u,c]}}function Jd(i,t){return t.reduce((e,n,s)=>qt(e,i.basis[s],n),[0,0,0,0])}function yn(i,t){let e=Gt(t,t);if(e<1e-21)return i;if(e>=1)throw new RangeError("A local boost must be subluminal");let n=1/Math.sqrt(1-e),s=Jd(i,t),r=de(qt(i.u,s),n),a=i.basis.map((o,l)=>qt(qt(o,i.u,n*t[l]),s,n*n/(n+1)*t[l]));return{...i,u:r,basis:a}}function Ii(i,t){let e=-i.m.inner(t,i.u);return i.basis.map(n=>i.m.inner(t,n)/e)}function xi(i,t){let e=qt(i.u,Jd(i,t),-1),n=i.m.lower(e);return{k:e,p:n,g:-1/n[3]}}function cl(i,t){let e=-i.m.inner(i.u,t);return i.basis.map(n=>-i.m.inner(n,t)/e)}function $d(i=pe,t=qr){let{outer:e,omega:n}=Ge(i),s=gi(e,t,0,i);return cl(s,[0,s.x[0]*n,0,1])}function ll(i,t,e){let n=i*i+t*t,s=Math.sqrt(2*i*n),r=(i*i+t*t*e)/s,a=2*i/(2*i+s);return[-r,-r-a,-t*a/n]}function on(i=pe,t=qr,e=64){let n=Ge(i),{outer:s,inner:r}=n,a=Math.cos(t)**2,o=Math.max(1e-6,r),l=4096,c=[],u=Math.log(e/o)/l;function d(g,m){let y=(m-g.r)/6,A=ll(g.r,i,a),_=ll((m+g.r)/2,i,a),T=ll(m,i,a),b=x=>y*(A[x]+4*_[x]+T[x]);return{r:m,tau:g.tau+b(0),t:g.t+b(1),psi:g.psi+b(2)}}c.push({r:o,tau:0,t:0,psi:0});for(let g=1;g<=l;g++)c.push(d(c[g-1],o*Math.exp(u*g)));let h=g=>d(c[zt(Math.floor(Math.log(g/o)/u),0,l)],g),f=h(s);function p(g){let m=h(zt(g,o,e));return{...m,theta:t,a:i,tau:m.tau-f.tau,t:m.t-f.t,psi:m.psi-f.psi}}function v(g){let m=g+f.tau;if(m>=0)return p(o);if(m<=c[l].tau)return p(e);let y=0,A=l;for(;y<A-1;){let b=y+A>>1;c[b].tau>m?y=b:A=b}let _=c[y],T=_.r+(c[A].r-_.r)*(m-_.tau)/(c[A].tau-_.tau);for(let b=0;b<2;b++)T+=(m-d(_,T).tau)/ll(T,i,a)[0];return p(T)}return{atRadius:p,atTime:v,marks:n,theta:t,a:i,duration:-f.tau}}var oe=i=>({...gi(i.r,i.theta,i.psi,i.a),t:i.t,tau:i.tau});var $x=`precision highp float;
out vec2 uv;
void main(){
uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
gl_Position=vec4(uv*2.-1.,0.,1.);
}`;function Pi(i,t={}){return new Wn({glslVersion:ui,uniforms:t,vertexShader:$x,fragmentShader:i,depthTest:!1,depthWrite:!1,blending:In})}function Yn(i,t,e={}){let{filter:n=ue,...s}=e;return new rn(i,t,{type:Ee,depthBuffer:!1,magFilter:n,minFilter:n,generateMipmaps:!1,...s})}function vi(i){return Object.fromEntries(Object.entries(i).map(([t,e])=>[t,{value:e}]))}function Qs({yaw:i=0,pitch:t=0,roll:e=0}={}){let n=Ye(i,t),s=[Math.cos(i),0,-Math.sin(i)],r=en(n,s),a=qt(de(s,Math.cos(e)),r,Math.sin(e));return[a,en(n,a),n]}function ch(i,t){let e=Qs(i),n=Math.tan(i.fov*Ct*.5);return{basis:e,sx:n*t,sy:n}}function Qd(i,t=!1){let e=[...i.basis.map(r=>de(r,-1)),i.u],n=Math.sin(i.psi),s=Math.cos(i.psi);return new ae().fromArray(e.flatMap(r=>{let[a,o,l,c]=t?i.m.lower(r):r;return[s*a+n*o,s*o-n*a,l,c]}))}function Qx(i,t,e,n){let s=t.a,r=t.r,a=Math.sin(t.theta),o=Math.cos(t.theta),l=Math.hypot(r,s),c=i.uP.value.elements,u=[[],[],[],[]];for(let v=0;v<4;v++){let g=-c[4*v+3],m=l*c[4*v+1];u[0].push(g),u[1].push(s*(s*g-a*m)),u[2].push(l*o*c[4*v]-r*a*c[4*v+2]),u[3].push(m-s*a*g)}let d=u.flatMap(v=>[Gt(v,e[0])*n,Gt(v,e[1])*n,Gt(v,e[2]),v[3]]),h=v=>v-Math.fround(v);i.uRayHigh.value.fromArray(d),i.uRayLow.value.fromArray(d.map(h));let f=1/r,p=1/Ge(s).outer;i.uRayOrigin.value.set(f,h(f),p,h(p)),i.uRayCos.value.set(o,h(o)),i.uRayScale.value.set(n*n,h(n*n),s*s,h(s*s))}var ji=oh,ul=jd+`
`+Zd,hl=class{constructor(t){let e=this.renderer=new sl({canvas:t,powerPreference:"high-performance",alpha:!1,antialias:!1,stencil:!1,depth:!1,preserveDrawingBuffer:!1});if(!(this.gl=e.getContext()).getExtension("EXT_color_buffer_float"))throw new Error("Floating point render targets are unavailable.");this.full=new Xe(new Ae),this.full.geometry.setDrawRange(0,3),this.full.frustumCulled=!1,this.cam=new qn,this.u=vi({uK:null,uP:null,uEye:new ie,uHole:new ie,uSpan:new _t,uRayOrigin:new ie,uRayCos:new _t,uRayHigh:new ae,uRayLow:new ae,uRayScale:new ie,uTraceSize:new _t,uView:new Nt,uSize:new _t,uMode:0,uSkyTime:!1,uDisk:!0,uStep:.18,uLimit:150}),this.tracer=Pi([oh,ul,Kd].join(`
`),this.u),this.map=Yn(2,2,{count:4})}draw(t,e=null){this.full.material=t,this.renderer.setRenderTarget(e),this.renderer.render(this.full,this.cam)}bind(t,e,n,s,{mode:r=0,step:a=.18,limit:o=150,disk:l=!0,timed:c=!1}={}){let u=this.u,{outer:d,isco:h}=Ge(t.a);u.uMode.value=r,u.uSkyTime.value=c,u.uEye.value.set(t.r,Math.cos(t.theta),Math.sin(t.theta),t.psi),u.uHole.value.set(t.a,d,h,t.t||0),u.uK.value=Qd(t),u.uP.value=Qd(t,!0),u.uSize.value.set(n,s),u.uDisk.value=l,u.uStep.value=a,u.uLimit.value=o;let{basis:f,sx:p,sy:v}=ch(e,n/s);Qx(u,t,f,2*v/s),u.uSpan.value.set(p,v),u.uView.value.fromArray(f.flat())}trace(t,e,n=this.map){return this.u.uTraceSize.value.set(t,e),n.setSize(t,e),this.draw(this.tracer,n),n}read(t=this.map,e=0){let{width:n,height:s}=t,r=new Float32Array(n*s*4);return this.renderer.readRenderTargetPixels(t,0,0,n,s,r,void 0,e),r}};function dl(i,t,e){let n=i[0],s=i[1],r=i[2],a=i[3],o=i[4],l=i[5],c=i[6],u=t*t,d=n*n+s*s+r*r-u,h=Math.sqrt(d*d+4*u*r*r),f=.5*(d+h),p=Math.sqrt(f),v=f+u,g=2*p/h,m=(p*n+t*s)/v,y=(p*s-t*n)/v,A=r/p,_=m*a+y*o+A*l-c,T=g*_,b=1/(T-c);e[0]=(a-T*m)*b,e[1]=(o-T*y)*b,e[2]=(l-T*A)*b;let w=(((n-2*p*m)*a+(s-2*p*y)*o)/v-A*l/p+.5*_*(3/p-4*p/h))/h,I=T*b;return e[3]=I*((p*a-t*o)/v+w*p*n),e[4]=I*((t*a+p*o)/v+w*p*s),e[5]=I*((l-_*u*A/h)/p+w*v*A),e[6]=0,b}function Li(i,t){return[...i,...t]}function Ln(i,t){return mi(i,t).raise(i.slice(3))}function hh(i,t){return pi(i.slice(3),Ln(i,t))}var Xr=class extends Error{};function jn(i){let t=new Float64Array(7),e=t.slice(),n=t.slice(),s=t.slice(),r=t.slice();return function(o,l,c=.04,u=!1){let d=o.slice(),h=Math.abs(l),f=Math.sign(l)*c,p=0;for(let v=0;h>1e-13;v++){if(v>3e4)throw new Xr("KS step budget exceeded");u&&(f=Math.sign(l)*c*Math.max(.004,je(d,i))),Math.abs(f)>h&&(f=Math.sign(l)*h);let g=dl(d,i,t);for(let _=0;_<6;_++)r[_]=d[_]+f*.5*t[_];r[6]=d[6];let m=dl(r,i,e);for(let _=0;_<6;_++)r[_]=d[_]+f*.5*e[_];let y=dl(r,i,n);for(let _=0;_<6;_++)r[_]=d[_]+f*n[_];let A=dl(r,i,s);for(let _=0;_<6;_++)d[_]+=f/6*(t[_]+2*e[_]+2*n[_]+s[_]);h-=Math.abs(f),p+=f/6*(g+2*m+2*y+A)}return{Y:d,proper:p}}}function fl(i,t,e=.025){let{p:n,g:s}=xi(i,t);if(s<=0)return null;let r=jn(i.a),a=Li(i.x,n);return a=r(a,-Math.max(64,4*i.r),e,!0).Y,Gt(a,a)<100?null:(a=r(a,-2e4,e*2,!0).Y,{n:ke(de(Ln(a,i.a).slice(0,3),-1)),g:s})}var Dn=fl(gi(1.6),[0,0,-1],.012).n,uh=ke([Dn[1],-Dn[0],0]),tf=en(uh,Dn);function ds(i,t,e=[0,0],n=.025){let[s,r]=e,a=1e-5,o=ke(en(t,Math.abs(t[2])>.9?[0,1,0]:[0,0,1])),l=en(o,t);for(let c=0;c<12;c++){let u=Ye(s,r),d=fl(i,u,n);if(!d)return null;if(Ci(d.n,t)<1e-7)return{d:u,g:d.g,seed:[s,r]};let h=fl(i,Ye(s+a,r),n),f=fl(i,Ye(s,r+a),n);if(!h||!f)return null;let p=qt(h.n,d.n,-1),v=qt(f.n,d.n,-1),g=Gt(p,o)*Gt(v,l)-Gt(p,l)*Gt(v,o),m=a*(Gt(v,l)*Gt(d.n,o)-Gt(v,o)*Gt(d.n,l))/g,y=a*(Gt(p,o)*Gt(d.n,l)-Gt(p,l)*Gt(d.n,o))/g;s-=m,r-=y}return null}var Zi=`precision highp sampler3D;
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
`;var ef=`// A spherically distributed gas field. These two targets contain emission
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
`;function nf(i){return()=>(i=1664525*i+1013904223>>>0,(i+.5)/4294967296)}function nv(){let i=nf(1187734),t=new Uint8Array(4096*64*4);for(let n=0;n<t.length;n++)t[n]=i()*256;let e=new Us(t,64,64,64);return e.format=ze,e.minFilter=e.magFilter=Me,e.wrapS=e.wrapT=e.wrapR=Vn,e.needsUpdate=!0,e}function pl(i,t=1){let e=Yn(i,i/2,{type:Be,count:t,filter:Me,generateMipmaps:!0,minFilter:Pn,wrapS:Vn});for(let n of e.textures)n.generateMipmaps=!0,n.minFilter=Pn,n.wrapS=Vn,n.anisotropy=4;return e}function iv(i,t){let e=pl(t),n=nf(270223),s=()=>Math.sqrt(-2*Math.log(n()))*Math.cos(2*Math.PI*n()),r=[],a=[],o=1.1,l=160,c=t/4,u=[],d=[],h=[];function f([H,B,j]){let W=1/(Math.abs(H)+Math.abs(B)+Math.abs(j)),X=H*W,Q=j*W;return B>=0?[X,Q]:[(1-Math.abs(Q))*(X<0?-1:1),(1-Math.abs(X))*(Q<0?-1:1)]}function p(H,B,j,W,X){let Q=2/(1+Math.abs(H[1])),ct=H[0]*Q/o,Et=H[2]*Q/o;if(Math.hypot(ct,Et)>.494)return;let Y=ct+(H[1]>0?.5:-.5),st=2*Et,vt=Math.PI*.5/o*Q,bt=[0,0,0,0];if(bt[j]=B*(vt*t/4096)**2,u.push(Y,st,2*Math.ceil(W*2.6*vt)+1),d.push(...bt),X)return;let rt=.5*Y+.5,Lt=.5*st+.5,le=4*(Math.floor(rt*2*l)+2*l*Math.floor(Lt*l));for(let Rt=0;;Rt++){let Zt=h[Rt]??=new Float32Array(8*l*l);if(!Zt[le+2]){Zt.set([...f(H),B,j],le);break}Zt[le+3]<4&&(Zt[le+3]+=4)}}let v=896,g=448,m=new Float32Array(v*g*4),y=[],A=[],_=[];function T(H,B,j,W=null){let X=Math.atan2(H[0],H[2])/Math.PI,Q=2*Math.asin(H[1])/Math.PI,ct=n(),Et=ct<.25?0:ct<.62?1:ct<.89?2:3,Y=Math.floor((X*.5+.5)*v),st=Math.floor((Q*.5+.5)*g),vt=4*(Y+st*v);if(!W){if(m[vt+2]>0)return;m.set([...f(H),B,Et],vt)}Math.abs(H[1])>.85&&p(H,B,Et,j,W);let bt=[0,0,0,0];bt[Et]=B/Math.max(.12,Math.sqrt(1-H[1]*H[1]))*Math.pow(t/4096,2);let rt=2*Math.ceil(j*2.6)+1;for(let Lt of Math.abs(X)>1-2*rt/t?[X,X-Math.sign(X)*2]:[X])r.push(Lt,Q,rt),a.push(...bt);if(W){let{i:Lt,x:le,y:Rt}=W,Zt=1/.36;if(Math.max(Math.abs(le),Math.abs(Rt))>.175)return;y.push(Lt%2-.5+le*Zt,Math.floor(Lt/2)-.5+Rt*Zt,5);let ce=[0,0,0,0];ce[Et]=B*(2*Math.PI/4096*(t/4)*Zt)**2,A.push(...ce)}}for(let H=0;H<275e3;H++){let B=n()*2*Math.PI,j=2*n()-1,W=Math.sqrt(1-j*j),X=Math.pow(n(),15),Q=[W*Math.sin(B),j,W*Math.cos(B)],ct=Math.exp(-Math.abs(.18*Q[0]+Q[1]-.065*Q[2])*9);if(n()>.41+.58*ct)continue;let Et=(.009+Math.pow(n(),5)*.36+X*1.95+(n()<.019?n()**6*94:0))*(1+1.3*Math.max(0,Q[2])**6);T(Q,Et,.38+X*.29+Math.min(.43,.005*Et))}for(let[H,B,j,W]of[[[.78,.14,1],38e3,.022,1.25],[[-.9,-.1,.25],12500,.03,.46],[[.186,-.104,1],6200,.014,.74],[[-.28,.34,-1],15500,.045,.7]]){let X=ke(H),Q=ke(en([0,1,0],X)),ct=en(X,Q),Et=_.length;_.push(new D(...X));for(let Y=0;Y<B;Y++){let st=j*Math.min(28,Math.sqrt(1/n()-1)),vt=st*s(),bt=st*s(),rt=ke(qt(qt(X,Q,vt),ct,bt)),Lt=W*(.005+n()**7*.25+n()**33*2.1)*(n()<.008?17:1);T(rt,Lt,.43,{i:Et,x:vt,y:bt})}}let b=new ai(m,v,g,ze,Ee);b.wrapS=Vn,b.needsUpdate=!0;let x=new Ae;x.setAttribute("position",new Jt(r,3)),x.setAttribute("flux",new Jt(a,4));let w=new Wn({glslVersion:ui,transparent:!0,blending:po,blendSrc:Lr,blendDst:Lr,depthTest:!1,depthWrite:!1,vertexShader:`precision highp float;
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
}`}),I=new vr(x,w);I.frustumCulled=!1,i.setRenderTarget(e),i.setClearColor(0,0),i.render(I,new qn),i.setRenderTarget(null),x.dispose();let R=pl(t/2);R.setSize(t/2,t/2);let N=new Ae;N.setAttribute("position",new Jt(y,3)),N.setAttribute("flux",new Jt(A,4)),I.geometry=N,i.setRenderTarget(R),i.render(I,new qn),i.setRenderTarget(null),N.dispose();let U=pl(2*c),P=new Ae;P.setAttribute("position",new Jt(u,3)),P.setAttribute("flux",new Jt(d,4)),I.geometry=P,i.setRenderTarget(U),i.render(I,new qn),i.setRenderTarget(null),P.dispose(),w.dispose();let O=new Float32Array(h.length*h[0].length);h.forEach((H,B)=>O.set(H,B*H.length));let G=new ai(O,l*2,h.length*l,ze,Ee);return G.needsUpdate=!0,{rt:e,lookup:b,diffuse:R,centers:_,caps:U,polar:G,capSpan:o,capWidth:l,slots:h.length}}async function sf(i,t=!1){let e=await(await fetch("./spectra.f32?v=3")).arrayBuffer(),n=new ai(new Float32Array(e),2048,3,ze,Ee),s=i.renderer.extensions.has("OES_texture_float_linear");n.minFilter=n.magFilter=s?Me:ue,n.needsUpdate=!0;let r=nv(),a=pl(t?1536:3072,2),o=Pi([ji,Zi,ef].join(`
`),vi({uNoise:r}));i.draw(o,a),o.dispose();let l=iv(i.renderer,t?2048:4096),c=new Nt().set(...uh,...tf,...Dn);return{nebula:a,atlas:l,linear:s,uniforms:vi({uSpectra:n,uNoise:r,uField:a.textures[0],uUV:a.textures[1],uCatalog:l.rt.texture,uUnresolved:l.diffuse.texture,uStars:l.lookup,uCaps:l.caps.texture,uPolar:l.polar,uCapWidth:l.capWidth,uCapSpan:l.capSpan,uSlots:l.slots,uCenters:l.centers,uPatch:c})}}var Yr=new D;function Nn(i,t,e,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;Yr.copy(t),Yr[n]=0,Yr.normalize();let c=.5*a/(a+o),u=1-Yr.angleTo(i)/l;return Math.sign(Yr[e])===1?u*c:o/(a+o)+c+c*(1-u)}var ml=class i extends Gi{constructor(t=1,e=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new D,c=new D,u=new D(t,e,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,h=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,v=new D,g=.5/a;for(let m=0,y=0;m<d.length;m+=3,y+=2)switch(l.fromArray(d,m),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),d[m+0]=u.x*Math.sign(l.x)+c.x*r,d[m+1]=u.y*Math.sign(l.y)+c.y*r,d[m+2]=u.z*Math.sign(l.z)+c.z*r,h[m+0]=c.x,h[m+1]=c.y,h[m+2]=c.z,Math.floor(m/p)){case 0:v.set(1,0,0),f[y+0]=Nn(v,c,"z","y",r,n),f[y+1]=1-Nn(v,c,"y","z",r,e);break;case 1:v.set(-1,0,0),f[y+0]=1-Nn(v,c,"z","y",r,n),f[y+1]=1-Nn(v,c,"y","z",r,e);break;case 2:v.set(0,1,0),f[y+0]=1-Nn(v,c,"x","z",r,t),f[y+1]=Nn(v,c,"z","x",r,n);break;case 3:v.set(0,-1,0),f[y+0]=1-Nn(v,c,"x","z",r,t),f[y+1]=1-Nn(v,c,"z","x",r,n);break;case 4:v.set(0,0,1),f[y+0]=1-Nn(v,c,"x","y",r,t),f[y+1]=1-Nn(v,c,"y","x",r,e);break;case 5:v.set(0,0,-1),f[y+0]=Nn(v,c,"x","y",r,t),f[y+1]=1-Nn(v,c,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};function af(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new Ae;l.morphTargetsRelative=o;let c=0;for(let u=0;u<i.length;++u){let d=i[u],h=0,f=0;if(e!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in d.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(d.attributes[p]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in d.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(d.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(d.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=d.index.count;else if(d.attributes.position!==void 0)p=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,u),c+=p}}if(e){let u=0,d=[];for(let h=0;h<i.length;++h){let f=i[h].index;for(let p=0;p<f.count;++p)d.push(f.getX(p)+u);u+=i[h].attributes.position.count}l.setIndex(d)}for(let u in r){let d=rf(r[u]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,d)}for(let u in a){let d=a[u][0].length;if(d!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let h=0;h<d;++h){let f=[];for(let v=0;v<a[u].length;++v)f.push(a[u][v][h]);let p=rf(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(p)}}}return l}function rf(i){let t,e,n,s=-1,r=0;for(let c=0;c<i.length;++c){let u=i[c];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let d=u.isInterleavedBufferAttribute?Ee:u.gpuType;if(s===-1&&(s=d),s!==d)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*e}let a=new t(r),o=new An(a,e,n),l=0;for(let c=0;c<i.length;++c){let u=i[c];if(u.isInterleavedBufferAttribute){let d=l/e;for(let h=0,f=u.count;h<f;h++)for(let p=0;p<e;p++){let v=u.getComponent(h,p);o.setComponent(h+d,p,v)}}else a.set(u.array,l);l+=u.count*e}return s!==void 0&&(o.gpuType=s),o}var sv=new Float64Array(1),J3=new Int32Array(sv.buffer);var dh=`precision highp float;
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
`;var fh=`in vec3 worldP,obj,objN;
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
`;var jr={yaw:-86*Ct,pitch:5*Ct,fov:40,roll:0},mh=Math.PI,tr=2*mh,er=(i,t,e)=>new D(i,t,e),ph=([i,t,e])=>er(i,t,-e),Fe=0,He=1,Ue=2,of=3,lf=4,ov=5,lv=6,cf=7,cv=8,hv=9;function uv(){let i=[],t=[];function e(h,f=Fe,p=0,v=0,g=0,m=0,y=0,A=0){h.rotateX(m),h.rotateY(y),h.rotateZ(A),h.translate(p,v,g);let _=h.index?h.toNonIndexed():h;return _.deleteAttribute("uv"),_.setAttribute("alloy",new Jt(new Float32Array(_.attributes.position.count).fill(f),1)),(f===cf?t:i).push(_),h}function n(h,f=Fe,p=!1,v=144){let g=h.map(([y,A])=>new _t(y,A)),m=p?new Ws(g).getPoints(92):g;e(new Tr(m,v),f)}function s(h,f,p,v=He){e(new qs(f,p,10,136),v,0,h,0,mh/2)}function r(h,f,p,v=.012,g=0,m=0,y=0){e(new ml(...p,2,v),h,...f,g,m,y)}function a(h,f,p,v,g=12){let m=er(...f),y=er(...p),A=m.clone().lerp(y,.5),_=new br(v,v,m.distanceTo(y),g);_.applyQuaternion(new En().setFromUnitVectors(er(0,1,0),y.sub(m).normalize())),e(_,h,A.x,A.y,A.z)}function o(h,f,p,v=36,g=9){let m=new Vs(f.map(y=>er(...y)));e(new Rr(m,v,p,g,!1),h)}function l(h,f,p,v,g=.03,m=.82){let y=new Er(g,22,14);y.scale(1,1,m),e(y,h,f,p,v)}n([[0,-1.61],[.63,-1.61],[.686,-1.603],[.697,-1.576],[.698,-1.54],[.676,-1.51],[.69,-1.48],[.69,-1.44],[.665,-1.425],[.666,-1.397],[.684,-1.384],[.69,-1.34],[.693,-1.203],[.69,-1.187],[.667,-1.179],[.673,-1.155],[.72,-1.137],[.738,-1.104],[.736,-1.072],[.69,-1.04],[.646,-1.03],[.569,-.985],[.532,-.94],[.42,-.913],[0,-.913]]);for(let[h,f,p,v]of[[-1.58,.689,.022,Fe],[-1.49,.694,.015,He],[-1.423,.672,.016,Ue],[-1.395,.671,.012,He],[-1.184,.685,.011,Ue],[-1.114,.73,.014,He],[-1.057,.7,.014,He],[-.978,.561,.015,Ue],[-.943,.535,.014,He]])s(h,f,p,v);for(let h=0;h<84;h++){let f=tr*h/84;r(Ue,[.696*Math.sin(f),-1.524,.696*Math.cos(f)],[.012,.037,.009],.003,0,f)}r(Ue,[0,-1.286,.698],[.49,.245,.056],.045),r(He,[0,-1.286,.719],[.46,.222,.042],.035),r(ov,[0,-1.286,.735],[.427,.196,.026],.025);for(let h of[-1,1])l(He,h*.163,-1.285,.753,.023,.49),r(Ue,[h*.163,-1.285,.763],[.033,.005,.003],.001,0,0,h*.67);n([[.05,-.93],[.483,-.931],[.494,-.89],[.474,-.864],[.443,-.83],[.416,-.822],[.404,-.796],[.41,-.768],[.323,-.73],[.301,-.713],[.298,-.684],[.263,-.673],[.22,-.66],[.176,-.613],[.159,-.575],[.16,-.54],[.12,-.523],[0,-.52]],Ue);for(let h of[-.8,-.771,-.733])s(h,h===-.733?.325:.411,.013,Fe);for(let h=0;h<38;h++){let f=tr*h/38;r(Fe,[.274*Math.sin(f),-.684,.274*Math.cos(f)],[.015,.104,.03],.006,0,f)}s(-.638,.254,.016,He),s(-.575,.175,.016,Fe),n([[0,.815],[.435,.815],[.473,.843],[.524,.851],[.535,.871],[.54,.904],[.52,.928],[.566,.946],[.567,.977],[.542,.99],[.466,1.017],[.433,1.059],[.4,1.08],[0,1.08]],cv);for(let[h,f,p,v]of[[.839,.495,.016,Ue],[.88,.534,.018,He],[.923,.535,.017,Ue],[.976,.56,.013,Fe],[1.055,.427,.015,He],[1.095,.417,.018,Fe],[1.29,.418,.016,He]])s(h,f,p,v);n([[.27,1.05],[.345,1.058],[.35,1.118],[.349,1.31],[.3,1.327]],Ue);for(let h=0;h<32;h++){let f=tr*h/32;r(Fe,[.41*Math.sin(f),1.193,.41*Math.cos(f)],[.043,.203,.039],.012,0,f)}n([[0,1.268],[.407,1.27],[.437,1.302],[.455,1.328],[.562,1.366],[.608,1.381],[.614,1.393],[.613,1.417],[.55,1.455],[.408,1.522],[.33,1.549],[.258,1.566],[.217,1.586],[.215,1.605],[.16,1.62],[.102,1.625],[.08,1.65],[0,1.65]],Fe),s(1.406,.608,.015,He),s(1.542,.34,.012,Ue),s(1.614,.177,.015,He),e(new qs(.117,.025,14,50),Fe,0,1.735,0),n([[.345,-.825],[.468,-.8],[.568,-.711],[.675,-.552],[.746,-.382],[.766,-.169],[.747,-.019],[.688,.143],[.586,.308],[.485,.448],[.446,.571],[.454,.68],[.488,.819],[.488,.9]],cf,!0,160);for(let h of[-1,1]){let f=h*.816;o(Fe,[[.56*h,-1.12,0],[.733*h,-.962,0],[.813*h,-.735,0],[f,-.03,0],[.775*h,.715,0],[.659*h,.932,0],[.508*h,1.017,0]],.052,62,15),o(Ue,[[.595*h,-1.12,-.02],[.797*h,-.97,-.02],[.867*h,-.73,-.02],[.87*h,.135,-.02],[.812*h,.736,-.02],[.566*h,1.026,-.02]],.019),r(Fe,[h*.785,.777,0],[.146,.27,.159],.03,0,0,h*.086),a(Ue,[h*.788,.839,-.115],[h*.788,.839,.107],.079,24),l(He,.788*h,.839,.102,.057,.52),r(Ue,[h*.788,.839,.132],[.084,.012,.005],.002,0,0,-.33*h);for(let p=0;p<3;p++){let v=-.94+p*.097;a(p===1?Ue:Fe,[h*.775,v,.074],[h*.775,v+.082,.074],.064,22)}a(of,[h*.775,-.979,.074],[h*.775,-.651,.074],.022),l(He,h*.775,-.96,.074,.037)}let c=[];for(let h=0;h<=48;h++){let f=mh*h/48;c.push([.8*Math.cos(f),.84+1.45*Math.pow(Math.sin(f),.75),-.05-.236*Math.sin(f)])}o(Ue,c,.023,112,12);for(let h of[-1,1])o(Fe,[[h*.787,.834,.051],[h*.803,1.16,.013],[h*.72,1.731,-.083],[h*.44,2.086,-.141]],.012);for(let h=0;h<6;h++){let f=tr*(h+.5)/6,p=(v,g)=>[Math.sin(f)*g,v,Math.cos(f)*g];o(h%2?Fe:Ue,[p(-1.055,.65),p(-.78,.772),p(-.329,.806),p(.2,.731),p(.67,.598),p(.969,.553)],.017,36,9),l(He,...p(-1.08,.73),.034),l(Fe,...p(.967,.562),.028)}s(-.74,.781,.014,Ue),s(.61,.637,.013,Fe),a(Fe,[.42,-1.006,.11],[.881,-1.022,.219],.03),a(lv,[.859,-1.022,.219],[.958,-1.022,.219],.127,48),l(He,.956,-1.022,.219,.059);for(let h=0;h<17;h++){let f=h*2.4;l(hv,-.804+.017*Math.cos(f),-.574+h*.011,.037+.009*Math.sin(f),.028+.006*Math.sin(f))}for(let h of[-1,1])o(Ue,[[h*.079,-.58,0],[h*.094,-.358,0],[h*.081,-.2,0],[h*.041,-.164,0]],.009),a(of,[h*.078,-.516,0],[h*.086,-.35,0],.016),o(lf,[[h*.041,-.164,0],[h*.049,-.069,0],[h*.034,.043,0],[h*.003,.129,0]],.0067);let u=[];for(let h=0;h<=126;h++){let f=h/126,p=.049*Math.pow(1-f,.64)+.003;u.push([Math.sin(f*tr*9)*p,-.155+f*.288,Math.cos(f*tr*9)*p])}o(lf,u,.0043,186,6);function d(h){let f=af(h);for(let p of h)p.dispose();return f}return[d(i),d(t)]}var hf=`precision highp float;
precision highp int;
precision highp sampler2D;
const float PI=3.14159265359, TAU=6.28318530718;
float sq(float x){return x*x;}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
`,gl=class{constructor(t,e){this.engine=t;let n=e?512:1024;this.env=Yn(n,n/2,{type:Be,filter:Me,wrapS:Vn,generateMipmaps:!0,minFilter:Pn}),this.env.texture.generateMipmaps=!0,this.traceMap=Yn(n,n/2,{count:4}),this.copy=Yn(1,1,{type:Be,filter:Me}),this.u=vi({uEnv:this.env.texture,uNoise:t.u.uNoise.value,uOpaque:this.copy.texture,uScreen:new _t,uFocal:0,uFlicker:1,uPlain:!1});let[s,r]=uv(),a=new Wn({glslVersion:ui,uniforms:this.u,vertexShader:dh,fragmentShader:hf+Zi+fh,side:Cn,blending:In});this.metal=new Xe(s,a);let o=new Wn({glslVersion:ui,uniforms:this.u,vertexShader:dh,fragmentShader:hf+Zi+fh,side:li,depthWrite:!1,blending:In});this.glass=new Xe(r,o),this.eye=new sn(40,1,.05,20),this.eye.matrixAutoUpdate=!1,this.lastCapture=""}visible(t,e,n=0){let[s,r,a]=Qs(t),o=Ye(jr.yaw+n,jr.pitch),l=Gt(a,o),c=Math.tan(t.fov*Ct/2);return l>-.28&&Math.abs(Gt(s,o))<l*c*e+.48*Math.hypot(c*e,1)&&Math.abs(Gt(r,o))<l*c+.48*Math.hypot(c,1)}covers(t){let e=this.ray??=new Ir;return e.set(er(0,0,0),ph(t)),e.intersectObject(this.glass,!1).length>0||e.intersectObject(this.metal,!1).length>0}capture(t){let{F:e,trueLight:n,grid:s,disk:r,lamps:a=[],pulse:o}=t,l=[e.r,e.theta,e.psi,...e.u,Math.round(e.t*33),n,s,r,Math.round((o||0)*8),a.length].join(":");if(l===this.lastCapture)return;let c=this.engine,u=this.env;c.bind(e,jr,u.width,u.height,{mode:2,step:.215,limit:103,disk:r,timed:!0}),c.u.uTraceSize.value.set(u.width,u.height),c.trace(u.width,u.height,this.traceMap),c.useMap(this.traceMap),c.draw(c.light,u),c.useMap(c.map),c.renderer.setRenderTarget(null),this.lastCapture=l}draw({camera:t,w:e,h:n,F:s,trueLight:r,time:a=0,companionYaw:o=0}){let{renderer:l,sceneColor:c}=this.engine,[u,d,h]=Qs(t).map(ph),f=this.eye;f.fov=t.fov,f.aspect=e/n,f.updateProjectionMatrix(),f.matrix.makeBasis(u,d,h.negate()),f.matrixWorldNeedsUpdate=!0;let p=ph(Ye(jr.yaw+o,jr.pitch)),v=this.metal;v.position.copy(p).multiplyScalar(6.7),v.lookAt(0,0,0),v.rotateY(.208+.112*Math.sin(.059*a)),v.rotateX(-.104+.065*Math.sin(.081*a)),v.rotateZ(-.048+.013*Math.cos(.076*a)),this.glass.position.copy(v.position),this.glass.quaternion.copy(v.quaternion),this.u.uScreen.value.set(e,n),this.u.uFocal.value=n/(2*Math.tan(t.fov*Ct/2)),this.u.uPlain.value=!!r,this.u.uFlicker.value=1+.033*Math.sin(13.17*a)*Math.cos(9.7*a)+.016*Math.cos(21.41*a),l.autoClear=!1,l.setRenderTarget(c),l.clearDepth(),l.render(v,f),this.copy.setSize(e,n),l.initRenderTarget(this.copy),l.copyTextureToTexture(c.texture,this.copy.texture),l.setRenderTarget(c),l.render(this.glass,f),l.autoClear=!0}};var gh=[[1,0,.35],[1.7,.3,.15],[2.4,.3,-.2],[3.1,0,-.4],[3.8,-.3,-.25],[4.5,-.33,.1],[5.2,.12,-.05]];function nr(i,t,e=0){let{omega:n,outer:s}=Ge(i),[r,a,o]=gh[t],l=yn(gi(s,qr,-n*r+e,i),[o,a,0]),c=Li(l.x,l.m.lower(l.u)),u={X:c,t:-r,a:i};if(-c[6]<.97){let d=jn(i),h=c,f=s;for(let p=0;p<365;p++){let v=d(h,-1,.019,!0).Y,g=je(v,i);if(g<=f){let m=-p-1,y=-p+1;for(let A=0;A<25;A++){let _=(m+y)*.5,T=d(c,_,.012,!0).Y;Gt(mi(T,i).grad,Ln(T,i))>0?m=_:y=_}u.launch=u.t+(m+y)*.5;break}f=g,h=v}}return u}function dv(i,t,e,n){let s=Gt(i,en(t,e));return[Gt(n,en(t,e))/s,Gt(i,en(n,e))/s,Gt(i,en(t,n))/s]}function Zn(i,t,e,n={}){let{h:s=.024,tol:r=1e-8,limit:a=12,adaptive:o=!0}=n,{a:l,t:c}=i,u=jn(l),[d,h,f]=e,p=0,v=y=>u(t.X,y-t.t,s,o),g=(y,A,_)=>u(Li(i.x,xi(i,Ye(y,A)).p),_-c,s,o).Y,m=1/0;for(let y=0;y<=a;y++){let{Y:A,proper:_}=v(f),T=g(d,h,f),b=qt(A.slice(0,3),T,-1),x=Math.hypot(...b);if(x<r&&f<c){let j=Ln(A,l),W=-1/pi(T.slice(3),j);if(!(W>0))return null;let X=mi(A,l),Q=n.beamStep||1e-6,ct=(bt,rt)=>[...de(qt(g(d+bt,h+rt,f).slice(0,3),g(d-bt,h-rt,f),-1),.5/Q),0],Et=ct(Q,0),Y=ct(0,Q),st=Math.sqrt(Math.max(0,X.inner(Et,Et)*X.inner(Y,Y)-X.inner(Et,Y)**2)),vt=Math.max(1e-12,st/Math.max(1e-8,Math.abs(Math.cos(h))));return{d:Ye(d,h),g:W,beam:vt,seed:[d,h,f],em:f,proper:_,r:je(A,l),error:x,nullError:Math.abs(hh(T,l)),massError:Math.abs(1+hh(A,l)),iterations:y}}if(!isFinite(x)||x>m*20||f>=c||x>m*1.02&&++p>2)return null;m=Math.min(m,x);let w=2e-6,I=de(qt(g(d+w,h,f),T,-1),1/w),R=de(qt(g(d,h+w,f),T,-1),1/w),N=Ln(T,l),U=Ln(A,l),P=qt(de(N,1/N[3]),U,-1/U[3]),[O,G,H]=dv(I,R,P,b),B=1/Math.max(1,Math.abs(O)/.28,Math.abs(G)/.28,Math.abs(H)/Math.max(.15,(c-f)*.55));d+=O*B,h+=G*B,f+=H*B}return null}var uf=i=>Math.max(...i.flatMap(t=>i.map(e=>Ci(t.d,e.d))))/Ct;function fv(i=pe){let t=cn($d(i));return gh.map(([e])=>[...t,-e])}function xh(i,t={}){let{a:e=pe,offset:n=0,index:s=0}=t,r=on(e),a=gh.map((u,d)=>nr(e,d,d===s?n:0)),o=fv(e),l=[],c=null;for(let u of i){let d=oe(r.atTime(u)),h=[],f=d.r<.38?{...t,h:Math.min(t.h??.024,.1*d.r+.009),limit:20}:t;for(let p=0;p<7;p++){let v=o[p];if(c&&l.length>=2){let y=l.at(-2),A=(u-c.tau)/(c.tau-y.tau);v=qt(v,qt(v,y.pt[p].seed,-1),A)}let g=a[p];if(c&&c.pt[p].g===0&&u<c.tau){h.push(c.pt[p]);continue}let m=Zn(d,g,v,f)||Zn(d,g,o[p],f);if(!m)throw new Error("No retarded root for lantern "+(p+1)+" at tau = "+u*kt+" s, r = "+d.r+" from "+v);m.em<g.launch&&(m.g=0),o[p]=m.seed,h.push(m)}l.push(c={tau:u,pt:h,r:d.r})}return l}function ir(i,t="hover"){let{r:e,m:n,a:s,x:r}=i;if(t==="fall")return i;if(e<=Ge(s).outer+1e-5)throw Error("Hovering is impossible at or below the horizon.");let a=[-r[1],r[0],0,0],o=[0,0,0,1],l=-n.inner(a,o)/n.inner(a,a),c=t==="orbit"?1/(e**1.5+s):l,u=qt(o,a,c);n.inner(u,u)>-1e-9&&(c=l,u=qt(o,a,c));let d=de(u,1/Math.sqrt(-n.inner(u,u)));return{...yn(i,Ii(i,d)),omega:c}}function pv(i,t,e){let n=je(i,e),s=Math.acos(zt(i[2]/n,-.999999999,.999999999)),r={r:n,theta:s,psi:Math.atan2(i[1],i[0]),t,a:e},a=oe(r),o=Ii(a,Ln(i,e));return{...yn(a,o),speed:Math.sqrt(Gt(o,o))}}var Zr=i=>Li(i.x,i.m.lower(i.u));function vh(i,t,e){let n=de(ke(t),Math.tanh(e)),s=yn(i,n),r=oe(i),a=Ii(r,s.u),o=Math.sqrt(Gt(a,a)),l=o>.9995?de(a,.9995/o):a;return{...yn(r,l),speed:Math.min(o,.9995)}}function mv(i,t,e=!1){let n=jn(i.a),s=Zr(i),r=t*i.u[3],a=e?.027:.012,o=n(s,r,a,!0);for(let l=0;l<(e?1:3)&&Math.abs(o.proper-t)>1e-11;l++)r+=(t-o.proper)*Ln(o.Y,i.a)[3],o=n(s,r,a,!0);return pv(o.Y,i.t+r,i.a)}function ff(i,t,e=null){let n=Math.max(.05,Ge(i.a).inner),s=t,r=e?.rate>0?.006/e.rate:.0045;for(let a=0;a<4096&&s>1e-12&&i.r>n;a++){let o=Math.min(s,.0045,r,i.r*.04/(Math.abs(Gt(i.u,i.m.grad))+.1)),l=u=>mv(e?vh(i,e.dir,u*e.rate*.5):i,u),c=l(o);if(c.r<=n){let u=0,d=o;for(let f=0;f<34;f++){let p=.5*(d+u);l(p).r>n?u=p:d=p}let h=l(u);return{F:e?vh(h,e.dir,u*e.rate*.5):h,elapsed:t-s+u,ended:!0}}i=e?vh(c,e.dir,o*e.rate*.5):c,s-=o}return{F:i,elapsed:t-s,ended:i.r<=n}}function _h(i){let{inner:t,outer:e}=Ge(i.a);if(i.r>e+1e-9)return 1/0;let n=Math.max(.05,t),s=0,r=jn(i.a),a=Zr(i);for(let o=0;o<6e3;o++){let l=je(a,i.a);if(l<=n+1e-6)break;let c=Math.min(.045,.032*l),{Y:u,proper:d}=r(a,c,.025,!0),h=l-je(u,i.a);if(!isFinite(h)||h<=1e-10)break;if(je(u,i.a)<=n){let f=0,p=c;for(let v=0;v<18;v++){let g=(f+p)/2;je(r(a,g,.016,!0).Y,i.a)>n?f=g:p=g}return s+r(a,f,.016,!0).proper}s+=d,a=u}return s}function Ki(i,t,e){let n=xi(i,e.d).k,s=-t.m.inner(t.u,n);return{...e,d:cl(t,n),g:e.g*s,beam:e.beam*s*s}}function pf(i,t){let e=yn(i,[.035*Math.cos(t*2.4),.02*Math.sin(t*2.4),.2]);return{a:i.a,t:i.t,X:Zr(e),n:t,seed:[0,0,i.t]}}function gv(i,t){let e=t.psi-i.psi,n=i.psi+.5*Math.atan2(Math.sin(e),Math.cos(e)),s=.5*(i.t+t.t);if(t.omega==null&&i.omega==null){let a=de(qt(i.x,t.x),.5),o=je(a,t.a);if(o>Math.max(.05,Ge(t.a).inner))return oe({r:o,theta:Math.acos(zt(a[2]/o,-.999999999,.999999999)),psi:Math.atan2(a[1],a[0]),a:t.a,t:s})}let r=oe({r:.5*(i.r+t.r),theta:.5*(i.theta+t.theta),psi:n,a:t.a,t:s});if(t.omega!=null&&i.omega!=null){let a=t.omega,o=Math.abs(1/(t.r**1.5+t.a)-a)<1e-9;return ir(r,o?"orbit":"hover")}return r}function xv(i,t,e){let n=zt(e/(t.t-i.t),0,1.14);return t.seed.map((s,r)=>s+n*(s-i.seed[r]))}function yh(i,t,e,n,s){let r=t.lastRoot,a=t.prevRoot;if(r?.t===i.t)return r.image;let o=r?i.t-r.t:0,l=a&&o>0&&r.t>a.t&&o<4?xv(a,r,o):e,c=Zn(i,t,l,n);if(!c&&l!==e&&(c=Zn(i,t,e,n)),!c&&r&&o>0){let[u,d,h]=r.seed,f=xi(r.F,Ye(u,d)).k,p=i.basis.map(v=>-i.m.inner(f,v));c=Zn(i,t,[...cn(p),h],n)}if(!c&&s&&o>1e-4&&o<=4&&r){let u=yh(gv(r.F,i),t,r.seed,n,s-1);return u&&(c=yh(i,t,u.seed,n,s-1)),c}return c&&(t.prevRoot=r,t.lastRoot={F:i,t:i.t,seed:c.seed,image:c}),c}function xl(i,t,e,n,s=i){if(t.exhausted)return null;try{let r=t.lastRoot?.image,a=r&&r.g<.001&&i.r>Ge(i.a).outer?0:3,o=yh(i,t,e,n,a),l=Ge(i.a).outer;return o&&i.r>l&&o.g<15e-5&&Math.abs(o.r-l)<.0018&&Ki(i,s,o).g*33900<400?(t.exhausted=!0,null):o}catch(r){if(r instanceof Xr)return null;throw r}}function df(i,t){let n=jn(i.a)(t.X,i.t-t.t,.016,!0).Y,s=[...qt(n.slice(0,3),i.x,-1),0],r=Ln(n,i.a),a=i.m.inner(r,s),o=a-Math.sqrt(Math.max(0,a*a+i.m.inner(s,s))),l=cl(i,de(qt(s,r,o),-1));return[...cn(l),i.t+o*r[3]]}function mf(i,t){if(i.t<=t.t||t.exhausted)return null;let e=oe(i),n=t.seed,s=i.t-t.t,r={h:.026,limit:10,tol:2e-8};if((n[2]<=t.t+1e-9||n[2]>=i.t)&&(n=s<.22?df(e,t):[0,0,t.t+s*.7]),!t.lastRoot&&s>=.22&&i.omega!=null){let o=Zn(i,t,[0,0,t.t+s*.7],r);if(o&&o.em>t.t){let l=Ki(i,e,o);n=[...cn(l.d),l.em]}}let a=xl(e,t,n,r,i);return!a&&s<.22&&(a=xl(e,t,df(e,t),r,i)),a&&a.em>t.t?(t.seed=a.seed,{...Ki(e,i,a),n:t.n}):null}function Ji(i,t){let{p:e,k:n,g:s}=xi(i,t);if(s<=0)return 0;let{r,a,x:o,theta:l,psi:c,m:u}=i,d=Math.sin(l),h=Math.cos(l),f=Math.hypot(r,a),p=-e[3],v=o[0]*e[1]-o[1]*e[0],g=f*h*(e[0]*Math.cos(c)+e[1]*Math.sin(c))-r*d*e[2],m=g*g+(v/d-a*p*d)**2,y=a*(a*p-v),A=m-2*y*p,_=y*y-a*a*m,T=9*m*m+8*_*A,b=Ge(a).outer;if(T>0&&A>0){let x=2*A/(3*m+Math.sqrt(T));if(x*b<1&&p*p+x*x*(-A+x*(2*m+_*x))<0)return r*x>1?s:0}return Gt(u.grad,n)<0&&(r>b||2*b*p>a*v)?s:0}function gf(i=pe,t=!1){let e=on(i),n=e.atRadius(54).tau,s=[0],r=[0],a=Math.min(e.duration,e.atRadius(Math.max(.05,e.marks.inner)).tau),o=t?6:1.5;for(let v=o;v<a*kt;){s.push(v/kt);let g=e.atTime(v/kt).r;v+=Math.min(o,.6+.034*(a*kt-v),g<.38?Math.max(.011,34*g**2.25):o)}s.push(a);for(let v=-o;v>n*kt;v-=Math.max(o,-v*.028))r.push(v/kt);r.push(n);let l={a:i,h:t?.046:.014,tol:t?2e-7:1e-9},c=xh(r,l).reverse().slice(0,-1).concat(xh(s,l)),u=0,d,h=[Math.PI,0],f=[];for(let v of c){let g=oe(e.atTime(v.tau)),m=ds(g,Dn,h,t?.052:.024);m&&(h=m.seed);let y=m?.g??d?.pg??.5;d&&(u+=.5*(y+d.pg)*(v.tau-d.tau)),f.push([v.tau,y,u,...v.pt.flatMap(A=>[...A.d,A.g,A.em,A.beam,A.proper])]),d={tau:v.tau,pg:y}}let p=f.find(v=>v[0]===0)[2];for(let v of f)v[2]-=p;return f}function hn(i,t){if(!i||t<i[0][0]-1e-5||t>i.at(-1)[0]+1e-5)return null;let e=0,n=i.length-1;for(;e<n-1;){let h=e+n>>1;i[h][0]>t?n=h:e=h}let s=i[e],r=i[n],a=i[Math.max(e-1,0)],o=i[Math.min(n+1,i.length-1)],l=r[0]-s[0],c=zt((t-s[0])/l,0,1);function u(h){let f=(r[h]-a[h])*l/(r[0]-a[0]),p=(o[h]-s[h])*l/(o[0]-s[0]);return s[h]+c*(f+c*(3*(r[h]-s[h])-2*f-p+c*(2*(s[h]-r[h])+f+p)))}let d=[];for(let h=3;h<s.length;h+=7){if(!s[h+3])continue;let f=a[h+3]?u(h+3):s[h+3]+c*(r[h+3]-s[h+3]);d.push({index:(h-3)/7,d:ke([u(h),u(h+1),u(h+2)]),g:f,em:u(h+4),beam:Math.max(1e-12,u(h+5)),proper:u(h+6)})}return{pg:u(1),phase:u(2),lamps:d}}function vl(i,t=52){let e=new Float64Array(i);if(e.length%t!==0)throw new Error("Invalid photon table");return Array.from({length:e.length/t},(n,s)=>e.subarray(s*t,(s+1)*t))}var Mh=on().atRadius(8.23),Ve=on().atRadius(8.65);function Kr(i){let t=[0,0,0,1/Math.sqrt(1-i.m.f)];return yn(i,Ii(i,t))}function fs(i=Ve.t){return Kr(oe({...Ve,t:i}))}function xf(){return{X:Zr(gi(1.6)),a:pe,t:0}}var be=i=>(i=zt(i,0,1),i*i*(3-2*i)),Di=(i,t,e)=>i+(t-i)*e,Vt=(i,t,e,n=0)=>({yaw:i*Ct,pitch:t*Ct,fov:e,roll:n*Ct}),Jr=i=>Math.atan2(Math.sin(i),Math.cos(i));function bh(i,t,e){return{yaw:i.yaw+Jr(t.yaw-i.yaw)*e,pitch:Di(i.pitch,t.pitch,e),roll:Di(i.roll,t.roll,e),fov:Di(i.fov,t.fov,e)}}function vf(i,t,e,n){let s=t>=660?11.8:12.5,r=i(t),a=0,o=0,l=0,c=0,u;for(let h=-16;h<=16;h++){let f=h/16,p=i(zt(t+s*f,e,n)),v=.09+.91*(1-f*f)**2,g=u==null?p.yaw:u+Jr(p.yaw-u);o+=v*g,l+=v*p.pitch,c+=v*Math.log(p.fov),a+=v,u=g}let d=Math.max(be((4-Math.abs(t-28))/3),be((25-Math.abs(t-416))/11),be((t-707)/8));return{...bh({yaw:o/a,pitch:l/a,fov:Math.exp(c/a),roll:0},r,d),roll:0}}function Ze(i,t){let e=0;for(;e<i.length-2&&i[e+1][0]<t;)e++;let n=i[e],s=i[e+1],r=i[e-1],a=i[e+2],o=s[0]-n[0],l=zt((t-n[0])/o,0,1);return n.slice(1).map((c,u)=>{let d=u+1,h=(m,y)=>(y[d]-m[d])/(y[0]-m[0]),f=(m,y)=>m*y>0?2*m*y/(m+y):0,p=h(n,s),v=r?f(h(r,n),p):0,g=a?f(h(s,a),p):0;return c+be(l)*(s[d]-c)+o*l*(1-l)*((1-l)*v-l*g)})}var _l={dual:"Two clocks",alignment:"Move the seven",escape:"Try to escape",tide:"Sacrifice a star"},un=i=>["dual","alignment","escape"].includes(i),ms=40,ps=56,Ml=90,Sh=30,_f=1.312,Mf=[0,0,-1],Kn=i=>i<1.16,vv=i=>Kn(i)?i*2:i/2,yv=fs().u[3];function wh(i,t,e){let n=i.atRadius(i.marks.inner),s=Ze([[0,1.26],[6,2.44],[18,8.62],[30,12.43],[ms,-Ve.t],[ps,n.t-Ve.t],[60,15.9],[68,21.8],[78,30.2],[85,35.64],[90,38.75]],e)[0],r=Ve.t+s,a=n.r,o=Ve.r;for(let d=0;d<38;d++){let h=(a+o)/2;i.atRadius(h).t>r?a=h:o=h}let l=e>=ps?n:i.atRadius(e===ms?i.marks.outer:(a+o)/2),c=hn(t,s).lamps[7],u=i.atTime(c.proper);return{event:l,t:r,lag:s,light:c,emitted:u,ended:e>=ps,crossing:(0-Ve.tau)*kt,station:s*kt/yv,falling:(l.tau-Ve.tau)*kt,received:(c.proper-Ve.tau)*kt}}var yf=(i,t)=>Math.min(122,2*Math.atan(Math.tan(.5*i*Ct)/Math.min(1,t))/Ct);function Th(i){let t=i.t,e=vv(i.aspect),n=i.cutout?.signal??.5,s=[t,e,i.comfort,n].join(",");if(i.test.cache?.key===s)return i.test.cache;let r=wh(i.fall,i.tables.station,t),{light:a,event:o}=r,[l,c]=cn(a.d),u=Ze([[0,76],[17,67],[37,53],[56,40],[66,30],[76,17],[81,9.2],[83,9.2],[86,23],[90,68]],t)[0],d=be((t-82)/8),h=yf(u,e),f=Math.atan((1-2*n)*Math.tan(.5*h*Ct)),p={yaw:l*(1-d),pitch:(c-f)*(1-d),fov:h,roll:0},v=Ze([[0,-86.1,3.6,49],[8,-82,3.2,55],[23,-75,4.5,70],[39,-74,5.2,72],[45,-75,4.6,69],[54,-81.5,3.6,59],[56,-81.5,3.6,59]],t),g=Vt(v[0],v[1],yf(v[2],e)),m=fs(r.t),y=oe(o);return i.test.cache={key:s,F:y,clock:r,camera:g,remote:p,station:m}}var yl=class{constructor(){this.delta=Array(7).fill(0),this.sources=Array(7).fill(null),this.selected=0}adjust(t,e){if(!Number.isInteger(t)||t<0||t>6||!Number.isFinite(e))return;let n=Math.round(zt(e,-5,5)*10)/10;this.delta[t]!==n&&(this.delta[t]=n,this.sources[t]=n?nr(pe,t,n*Ct):null,this.cache=this.meeting=this.envelope=null)}reset(){for(let t=0;t<7;t++)this.adjust(t,0)}solve(t,e){let n=(e-420)/kt,s=oe(t.fall.atTime(n)),r=hn(t.defaultRows,n),a=r.lamps.map(c=>{let u=this.sources[c.index];if(!u)return c;let d=[...cn(c.d),c.em],h=Zn(s,u,d,{h:.015,tol:1e-9})||Zn(s,u,d,{h:.009,tol:1e-10,limit:22});if(!h)throw Error("No light path found for lantern "+(c.index+1));return{...h,index:c.index}}),o=a.map(c=>cn(c.d)),l=[0,1].map(c=>{let u=o.map(f=>f[c]),d=Math.min(...u),h=Math.max(...u);return[(d+h)*.5,(h-d)/Ct]});return{F:s,base:r,lamps:a,angle:uf(a),bounds:l}}view(t){let{t:e,aspect:n,cutout:s}=t;if(this.cache?.t===e&&this.cache.aspect===n&&this.cache.cutout===s)return this.cache;this.meeting??=this.solve(t,420);let r=e===420?this.meeting:this.solve(t,e);if(!this.envelope){let v=[this.meeting,...t.range.map(g=>this.solve(t,g))].map(g=>g.bounds);this.envelope=[0,1].map(g=>Math.max(...v.map(m=>m[g][1])))}let[a,o]=this.envelope,[l,c]=r.bounds,{center:u=.471,room:d=.51}=s??{},h=zt(Math.max((a+.2)*1.38/n,(o+.15)*1.37/d),2.99,122),f=Math.atan((1-2*u)*Math.tan(.5*h*Ct)),p={yaw:l[0],pitch:c[0]-f,fov:h,roll:0};return this.cache={...r,camera:p,t:e,aspect:n,cutout:s,meeting:this.meeting.angle}}};function bf(i,t){let e=i.m.grad,n=Gt(i.u,e),s=n+Math.hypot(...i.basis.map(r=>Gt(r,e)));return{dr:n,cone:s,beta:i.speed??0,baseline:t}}var Sf=`uniform sampler2D uSpectra;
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
`;var Ah=`uniform sampler2D uField,uUV,uCatalog,uStars,uUnresolved;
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
`;var Eh=`// Variable sources in the same celestial sphere as the line catalogue.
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
`;var Rh=`// A foreground ionization front seen in projection. The edge is cut by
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
`;var wf=`// A shearing sheet. Density is advected in overlapping local orbit
// intervals. Renewal bounds the shear without resetting the material.
uniform int uDetail;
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
`;var Tf=`// An arcade is specified on the gas, never in the camera. Two sheared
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
`;var Af=`// The stellar experiment uses the same equatorial ray events as the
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
`;var Ch=`uniform highp sampler2D uSkyMap,uHit1,uHit2,uHit3;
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
ivec2 p=ivec2(gl_FragCoord.xy);
vec4 sky=texelFetch(uSkyMap,p,0);
float delay=sky.w;
sky.w=dot(sky.xyz,sky.xyz)>.5 && j.E>0.?1./j.E:0.;
dst=RayMap(sky,texelFetch(uHit1,p,0),texelFetch(uHit2,p,0),texelFetch(uHit3,p,0),vec4(0.),vec4(0.),delay,vec2(0.));
if(ring || (uDetail>0 && dst.third.xy!=vec2(0.)))stepSize=ringInterval;
return;
}
bool escape=escapeCone(j);
bool refine=false;
vec2 st=uv*(uTraceSize-1.);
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
const vec2 taps[8]=vec2[8](vec2(.32,.112),vec2(-.112,.32),vec2(-.32,-.112),vec2(.112,-.32),
vec2(.43,-.277),vec2(.277,.43),vec2(-.43,.277),vec2(-.277,-.43));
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
uniform vec4 uLamps[12];
uniform float uLampPower[12],uLampEmission[12];
uniform int uLampCount,uLayers;
layout(location=0) out vec4 color;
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
delta=(local.xy/local.z-(uv*2.-1.)*uSpan)/w;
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
vec3 delay=vec3(-1.e10), transparency=vec3(1.);
vec2 farTime=vec2(-1.e10), farThrough=vec2(1.);
// The first column is already filtered over its own pixel. Keep
// it stable when a much more distant image needs extra samples.
// Only share a footprint on the same continuous piece of gas.
vec4 primary=vec4(0.);
vec2 centre=map.front.xy;
float reuse=1.-smoothstep(.03,.052,widths.x);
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
vec4 gas=primary;
if(share<1.)gas=mix(diskRadiance(e,j,footprint,angular),primary,share);
if(layer==0 && tap==0)primary=gas;
#endif
if(tap==0){
if(layer<3){delay[layer]=e.z;transparency[layer]=1.-gas.a;}
else{farTime[layer-3]=e.z;farThrough[layer-3]=1.-gas.a;}
}
radiance+=transmission*gas.rgb;
transmission*=1.-gas.a;
}
radiance+=transmission*bg;
}
vec3 col=radiance/float(samples)+lamps(d,delay,transparency,farTime,farThrough);
color=vec4(clamp(col,0.,20000.),1.);
}
`;var Ef=`// A monochrome chart of the actual title rays while the spectral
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
`;var Rf=`uniform sampler2D uImage;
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
`;var Cf=`uniform sampler2D uScene,uB0,uB1,uB2,uB3,uB4,uB5;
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
`;var If=wf.replace("// Insert arcade model",Tf),Pv=[46,108,294,132,179,210,224,16400],bl=class extends hl{chart({F:t,camera:e},n,s){let[r,a,o,l]=this.map.textures,c=Pi(ji+Ef,{...this.u,...vi({uSkyMap:r,uHit1:a,uHit2:o,uHit3:l})});this.renderer.setSize(n,s,!1),this.bind(t,e,n,s),this.trace(n,s),this.draw(c),c.dispose()}async init(t=!1){this.lastRayKey=null,this.tides=null,this.firmament=await sf(this,t);let e=this.u,[n,s,r,a]=this.map.textures;Object.assign(e,this.firmament.uniforms,vi({uSkyMap:n,uHit1:s,uHit2:r,uHit3:a,uTrue:!1,uGrid:!1,uPulse:1,uDetail:1,uLayers:5,uLampCount:0,uLampPower:new Float32Array(12),uLampEmission:new Float32Array(12),uLamps:Array.from({length:12},()=>new ie(0,0,0,0)),uScene:null,uExposure:1,uBloom:1,uFade:1,uFocus:new _t,uFirst:!0,uImage:null,uPixel:new _t})),this.spectrum=(this.firmament.linear?`#define LINEAR_XYZ
`:"")+Sf,this.light=Pi([ji,ul,this.spectrum,Zi,Rh,Eh,Ah,If,Ch].join(`
`),e);let o={type:Be,filter:Me};this.baseColor=Yn(2,2,o),this.sceneColor=this.baseColor,this.lampColor=Yn(2,2,{...o,depthBuffer:!0}),this.lamp=new gl(this,t),this.bloom=Array.from({length:6},()=>Yn(2,2,o)),this.reduce=Pi(ji+Rf,e),this.grade=Pi(ji+Cf,e),this.bloom.forEach((l,c)=>e["uB"+c]={value:l.texture}),e.uScene.value=this.sceneColor.texture}async compilePasses(t){if(!this.renderer.extensions.has("KHR_parallel_shader_compile"))return;let e=new wi;for(let n of t)e.add(new Xe(this.full.geometry,n));await this.renderer.compileAsync(e,this.cam)}initTide({atlas:t,width:e,height:n}){let s=new ai(t,e,n,ze,Ee);s.needsUpdate=!0,Object.assign(this.u,vi({uTissue:s,uBaseDisk:!1})),this.tides=Pi(["#define TIDAL",ji,ul,this.spectrum,Zi,Rh,Eh,Ah,If,Af,Ch].join(`
`),this.u)}useMap(t){let[e,n,s,r]=t.textures,a=this.u;a.uSkyMap.value=e,a.uHit1.value=n,a.uHit2.value=s,a.uHit3.value=r}render(t){let{F:e,camera:n,w:s,h:r,step:a=.16,limit:o=164,disk:l=!0,trueLight:c=!1,grid:u=!1,detail:d=1,lamps:h=[],pulse:f=1,exposure:p=1,bloom:v=1,fade:g=1}=t,m=this.u;if(!t.viewport&&(this.renderer.domElement.width!==s||this.renderer.domElement.height!==r)&&this.renderer.setSize(s,r,!1),t.remote){let U=Kn(s/r),P=U?s:Math.floor(s/2),O=U?Math.floor(r/2):r,G={w:P,h:O,step:a,limit:o,detail:d,stride:t.stride};this.render({...t,...G,remote:null,viewport:[0,r-O,P,O]}),this.render({...t.remote,...G,viewport:U?[0,0,s,r-O]:[P,0,s-P,r]});return}let y=t.companion!==!1&&this.lamp.visible(n,s/r,t.companionYaw);m.uTrue.value=c,m.uGrid.value=u,m.uDetail.value=d,m.uLampCount.value=Math.min(12,h.length),m.uLayers.value=d>0?5:3,m.uPulse.value=f,m.uExposure.value=p,m.uBloom.value=v,m.uFade.value=g,m.uFocus.value.set(t.focus??0,t.defocus??0),m.uLamps.value.forEach((U,P)=>{let O=h[P];if(!O){U.set(0,0,0,0);return}U.set(...O.d,O.g),m.uLampEmission.value[P]=(O.em??e.t)-e.t;let G=O.area??(O.n?1.6:Pv[O.index??P]??1);m.uLampPower.value[P]=(O.amp??1)*(c?1:G)/Math.max(O.n?.09:1e-4,O.beam??1)}),y&&this.lamp.capture({...t,disk:l});let A=!!t.tidal;A&&!this.tides&&this.initTide(t.tidal),A&&(m.uBaseDisk.value=l);let _=l||A,T=A?Math.min(.068,a):a,b=A?Math.max(384,o):o;this.bind(e,n,s,r,{step:T,limit:b,disk:_,timed:!0});let x=t.stride??(s*r>45e4?2:1),w=x>1?Math.ceil(s/x)+1:s,I=x>1?Math.ceil(r/x)+1:r;m.uTraceSize.value.set(w,I);let R=[s,r,w,I,e.a,e.r,e.theta,e.psi,...e.u,...e.basis.flat(),n.yaw,n.pitch,n.roll,n.fov,T,b,_].join("|");R!==this.lastRayKey&&(this.trace(w,I),this.lastRayKey=R);let N=y&&s*r<=24e5&&d>0?4:0;this.sceneColor=y?this.lampColor:this.baseColor,m.uScene.value=this.sceneColor.texture,this.sceneColor.samples!==N&&(this.sceneColor.dispose(),this.sceneColor.samples=N),this.sceneColor.setSize(s,r),this.draw(A?this.tides:this.light,this.sceneColor),y&&this.lamp.draw(t),this.finish(s,r,t.viewport)}finish(t,e,n){let s=this.u;if(!s.uTrue.value){let r=this.sceneColor;for(let a of this.bloom)a.setSize(Math.max(2,r.width>>1),Math.max(2,r.height>>1)),s.uPixel.value.set(1.35/r.width,1.35/r.height),s.uImage.value=r.texture,s.uFirst.value=r===this.sceneColor,this.draw(this.reduce,a),r=a}if(n){let r=this.renderer;r.setRenderTarget(null),r.setViewport(...n),r.setScissor(...n),r.setScissorTest(!0),this.draw(this.grade),r.setScissorTest(!1),r.setViewport(0,0,r.domElement.width,r.domElement.height)}else this.draw(this.grade)}};var Ih=[[0,52,90,-19.7],[13,52,90,-17.7],[17,52,90,-14.3],[22,52,90,-10.67],[25,52,90,-9.46],[28,52,90,-9.2],[31,52,90,-8.94],[36,52,90,-5.28],[43,52,90,-3.12],[70,52,90,-3.12],[90,45.5,88.1,9.6],[103,41,87.3,17],[132,41,87.3,17],[146,32,83.2,12.9],[161,19.2,81,6.3],[177,12.8,85.13,3.2],[188,10.9,86.8,-.52],[199,9.7,85.83,-5.81],[211,8.81,82,-8.55],[220,Ve.r,80,Ve.psi/Ct]],Ph=on(),Lh=fs().u[3],Sl=Mh.tau-Ve.tau,Nf=Ve.t-Sl*Lh,Ff=.59,Lv=Nf-Ff*56,$r=(i,t)=>{let e=zt(i/t,0,1);return t*e**3*(1-.5*e)+Math.max(0,i-t)},Pf=i=>Lv+(i-220)*1.58+1.37*($r(i-69,6)-$r(i-148,12)-82),Lf=i=>{let[t,e,n]=Ze(Ih,i);if(i>86&&i<148){let r=be(Math.min(i-86,148-i)/6);for(let a of[-3,-2,-1,1,2,3]){let o=[0,.226,.109,.035][Math.abs(a)]*r,l=Ze(Ih,i),c=Ze(Ih,i+a);t+=(c[0]-l[0])*o,e+=(c[1]-l[1])*o,n+=(c[2]-l[2])*o}}let s=Pf(i);return i<70&&(s=Pf(70)+(i-70)*.124+4.46*(n+3.12)+2.2*($r(i-31,10)-$r(39,10))+1.8*(i-$r(i,12)-6)),{r:t,theta:e*Ct,psi:n*Ct,a:pe,t:s}};function Df(i){if(i<220){let t=Lf(i),e=oe(t),n=a=>{let o=Lf(a);return[...lh(o.r,o.theta,o.psi,o.a),o.t]},s=qt(n(i+.001),n(i-.001),-1),r=-e.m.inner(s,s);if(!(r>0))throw Error("Exterior camera exceeded light speed at "+i);return yn(e,Ii(e,de(s,1/Math.sqrt(r))))}if(i<276)return fs(Nf+Ff*(i-276));if(i<290){let t=(i-276)/14,e=Ph.atTime(Ve.tau+Sl*t*t);e.t-=Sl*Lh*(1-t)**2;let n=oe(e),s=qt(de(n.u,t),[0,0,0,Lh],1-t),r=de(s,1/Math.sqrt(-n.m.inner(s,s)));return yn(n,Ii(n,r))}return oe(Ph.atTime(Dv(i)))}function Dv(i){if(i>=360)return(i-420)/kt;let t=70,e=(i-290)/t,n=Mh.tau,s=-60/kt,r=Sl*2/14*t,a=t/kt;return n+(s-n)*e**3*(10-15*e+6*e*e)+r*e*(1-e)**3*(1+3*e)-a*e**3*(1-e)*(1+3*(1-e))}var wl=46.8;function Nv(i){return Ze([[660,15.8],[662,16.4],[670,21.2],[678,26.9],[686,32.3],[690,34.75],[693,36.65],[704,40.5],[720,41.23]],i)[0]}var Fv=[[0,-87,2,14,-7],[4,-86.72,3.7,15.8,-5],[10,-85.8,3.6,29,-2],[14,-69,1.6,48,0],[19,6,.3,48,0],[22,11,0,44,0],[28,12.12,0,42.5,0],[34,12.1,0,48,0],[39,9.5,-1,58,-1],[44,52,1,70,-3],[51,150,9,57,-2],[55,170.1,14.2,21,-.5],[58.7,172.8,14.74,10.9,0],[60.2,173.11,14.77,11.1,0],[62.5,175.1,13.96,17,0],[66,185.963998,10.114174,38,0],[69,185.963998,10.114174,38,0],[72,194,10.25,51,0],[81,292,5,65,-1],[90,359,1,48,-4],[103,362.15,.5,28.6,-10],[115,362.1,.5,27.1,-12],[131,362.05,.5,26.9,-12.3],[141,357,.6,31,-5],[150,356,0,34,7],[160,345,-2,44,1],[166,331,-11,48,-2],[172,330,-19.5,50,-4],[179,323,-22,37,-6],[184,329,-23,34,-6],[188,336,-17,40,-6],[194,352,-5,51,-6],[205,372,6,67,3],[215,373,4,64,2],[220,367,0,55,1],[228,354,0,36,0],[238,358,1,32,0],[247,363,1,39,0],[253,369,2,47,0],[258,348,3,65,0],[266,273,2,86,0],[274,249,-3.2,84,0],[285,280,-2,87,0],[290,293,-2,79,0],[300,301,-.5,76,0],[313,314,0,73,0],[325,339,3,75,-3],[336,357,1,87,-7],[350,364,2,103,-8],[360,357,1,109,-6]],Uv=[[490,182,1,52,0],[496,180,.5,51,0],[506,194,6,48,2],[518,212,10,55,3],[529,229,11,57,4],[540,248,8,60,2],[552,272,5,49,0],[561,274.4,3.6,27,0],[568,274.8,-5.75,13,0],[573,274.66,-5.9,12.4,0],[582,288,3.5,49,-2],[591,309,6,73,-6],[604,340,3,89,-7],[615,364,1,105,-5],[627,371,2,106,-4],[643,375,4,111,-1],[651,378,4,115,0],[660,375,4,117,0]],Ov=[[660,-14.4,.8,39,.8],[664,-12,.4,34,1],[670,-7,-.5,28,1],[677,.25,-.35,23,1],[681,6.6,.31,16,0],[685,14.36,1.41,9.4,0],[688,17.15,2.17,5.5,0],[690,18.77,2.79,5.5,0],[692.5,20.86,3.83,5.5,0],[696,30,5.1,16,0],[700,57,5.6,39,1],[705,112,5.4,58,2],[710,166,1.8,41,0],[713,179.900044,.311509,34.052851,-.124571],[720,179.900044,.311509,34.052851,-.124571]];function Uf(i,t){if(i>=660)return Vt(...Ze(Ov,i));if(i<360){let e=Ze(Fv,i);return i>70&&(e[0]-=360),Vt(...e)}return Vt(...Ze(t.concat(Uv),i))}function Of(i,t,e){let n,s,r,a,o,l,c;if(e<290){if(n=Df(e),s=hn(t.approach,e)?.lamps??[],e>=220&&e<=276){let u=n.t-Ve.t+wl,d=hn(t.station,u)?.lamps[7];if(d){l=d.proper*4.75;let h=(.5+.5*Math.cos(2*Math.PI*l))**8;s.push({...d,previous:!0,em:d.em-wl,area:9260,amp:be((d.proper+4.928)/.49)*(.28+h)})}}r=290-e,c="UNTIL RELEASE"}else if(e<660){n=Df(e);let u=hn(i,n.tau);s=u?.lamps??[],a=u?.pg,o=u?.phase*kt,r=(Ph.duration-n.tau)*kt}else{let u=Nv(e);n=fs(Ve.t+u),s=hn(t.station,u)?.lamps??[],a=n.u[3],o=a*(e-660),r=720-e,c="TO END"}if(e<360){let u=hn(i,-60/kt),d=Math.min(1,(360-e)/70);a=u.pg+(1-u.pg)*be(d),o=u.phase*kt+(e-360)+(1-u.pg)*70*(d-d*d*d+.5*d*d*d*d)}return{F:n,lamps:s,left:r,pg:a,phase:o,clock:c,beat8:l}}function Dh(i){return{companion:i<660,companionYaw:-64*Ct*be((i-185)/35)*(1-be((i-291)/54)),focus:i<13.6?1-be((i-8.9)/4.7):0,defocus:be((i-9.2)/4.8)*(1-be((i-14.4)/5.6)),fade:i<660?be(i/2.85):be((i-661.15)/1.25)*(1-be((i-717.5)/2.5))}}var Qr={r:45,theta:59,psi:60,rows:[[12,-38.4461067,-7.748043,28.9898199,1.0816221,-35.2980074],[12.5,-38.4181223,-7.7812806,28.9612775,1.0816917,-34.748825],[13,-38.3896494,-7.8145182,28.932485,1.0817588,-34.1995884],[13.5,-38.3606852,-7.8477552,28.9034418,1.0818234,-33.6502986],[14,-38.3312266,-7.880991,28.8741477,1.0818853,-33.1009565],[14.5,-38.3012705,-7.914225,28.8446022,1.0819446,-32.551563],[15,-38.2708141,-7.9474565,28.8148049,1.0820012,-32.0021192],[15.5,-38.2398542,-7.980685,28.7847554,1.0820551,-31.4526262],[16,-38.2083877,-8.0139098,28.7544534,1.0821063,-30.9030849],[16.5,-38.1764115,-8.0471302,28.7238983,1.0821546,-30.3534964],[17,-38.1439224,-8.0803455,28.6930899,1.0822002,-29.8038617],[17.5,-38.1109174,-8.1135551,28.6620277,1.0822429,-29.254182],[18,-38.0773933,-8.1467582,28.6307113,1.0822827,-28.7044583],[18.5,-38.0433468,-8.1799543,28.5991402,1.0823195,-28.1546918],[19,-38.0087747,-8.2131424,28.5673142,1.0823534,-27.6048836],[19.5,-37.9736737,-8.2463219,28.5352327,1.0823842,-27.0550348],[20,-37.9380406,-8.279492,28.5028955,1.0824121,-26.5051467],[20.5,-37.9018721,-8.3126519,28.4703019,1.0824368,-25.9552204],[21,-37.8651649,-8.3458009,28.4374517,1.0824583,-25.4052571],[21.5,-37.8279155,-8.3789382,28.4043445,1.0824767,-24.8552581],[22,-37.7901207,-8.4120628,28.3709798,1.0824919,-24.3052246],[22.5,-37.751777,-8.4451741,28.3373571,1.0825038,-23.7551579],[23,-37.7128811,-8.4782711,28.3034762,1.0825124,-23.2050592],[23.5,-37.6734293,-8.5113529,28.2693365,1.0825177,-22.6549299],[24,-37.6334184,-8.5444187,28.2349376,1.0825195,-22.1047713],[24.5,-37.5928448,-8.5774676,28.2002792,1.0825179,-21.5545848],[25,-37.5517049,-8.6104986,28.1653608,1.0825128,-21.0043716],[25.5,-37.5099953,-8.6435109,28.130182,1.0825042,-20.4541333],[26,-37.4677123,-8.6765034,28.0947424,1.082492,-19.9038712],[26.5,-37.4248524,-8.7094751,28.0590415,1.0824762,-19.3535867],[27,-37.381412,-8.7424252,28.0230789,1.0824567,-18.8032814],[27.5,-37.3373873,-8.7753525,27.9868542,1.0824335,-18.2529566],[28,-37.2927749,-8.808256,27.950367,1.0824065,-17.7026139],[28.5,-37.2475709,-8.8411347,27.9136168,1.0823757,-17.1522549],[29,-37.2017717,-8.8739876,27.8766033,1.082341,-16.6018809],[29.5,-37.1553734,-8.9068134,27.8393259,1.0823023,-16.0514937],[30,-37.1083725,-8.9396111,27.8017844,1.0822597,-15.5010949],[30.5,-37.060765,-8.9723796,27.7639782,1.0822131,-14.9506859],[31,-37.0125473,-9.0051177,27.7259069,1.0821623,-14.4002686],[31.5,-36.9637153,-9.0378243,27.6875701,1.0821075,-13.8498445],[32,-36.9142654,-9.070498,27.6489673,1.0820484,-13.2994153],[32.5,-36.8641936,-9.1031378,27.6100982,1.0819851,-12.7489828],[33,-36.8134961,-9.1357424,27.5709624,1.0819175,-12.1985486],[33.5,-36.7621689,-9.1683104,27.5315593,1.0818455,-11.6481147],[34,-36.710208,-9.2008406,27.4918886,1.0817691,-11.0976827],[34.5,-36.6576096,-9.2333318,27.4519498,1.0816882,-10.5472544],[35,-36.6043696,-9.2657825,27.4117425,1.0816028,-9.9968318],[35.5,-36.5504841,-9.2981914,27.3712663,1.0815128,-9.4464168],[36,-36.4959489,-9.3305571,27.3305208,1.0814181,-8.8960111],[36.5,-36.4407601,-9.3628782,27.2895055,1.0813187,-8.3456167],[37,-36.3849136,-9.3951532,27.24822,1.0812145,-7.7952357],[37.5,-36.3284053,-9.4273808,27.2066639,1.0811055,-7.24487],[38,-36.2712311,-9.4595593,27.1648368,1.0809915,-6.6945215],[38.5,-36.2133869,-9.4916874,27.1227382,1.0808726,-6.1441924],[39,-36.1548685,-9.5237634,27.0803677,1.0807487,-5.5938848],[39.5,-36.0956717,-9.5557857,27.037725,1.0806196,-5.0436007],[40,-36.0357924,-9.5877529,26.9948095,1.0804854,-4.4933423],[40.5,-35.9752264,-9.6196632,26.9516208,1.080346,-3.9431117],[41,-35.9139694,-9.6515149,26.9081587,1.0802012,-3.3929112],[41.5,-35.8520173,-9.6833065,26.8644225,1.0800511,-2.8427429],[42,-35.7893656,-9.7150362,26.8204119,1.0798955,-2.2926092],[42.5,-35.7260103,-9.7467022,26.7761266,1.0797344,-1.7425124],[43,-35.6619469,-9.7783028,26.731566,1.0795677,-1.1924547],[43.5,-35.5971712,-9.8098362,26.6867298,1.0793954,-.6424385],[44,-35.5316789,-9.8413005,26.6416176,1.0792173,-.0924663],[44.5,-35.4654656,-9.8726939,26.596229,1.0790334,.4574595],[45,-35.398527,-9.9040145,26.5505635,1.0788436,1.0073366],[45.5,-35.3308587,-9.9352603,26.5046207,1.0786479,1.5571622],[46,-35.2624564,-9.9664293,26.4584003,1.0784461,2.1069341],[46.5,-35.1933156,-9.9975196,26.4119018,1.0782382,2.6566495],[47,-35.123432,-10.0285292,26.3651249,1.0780242,3.2063058],[47.5,-35.0528011,-10.059456,26.3180692,1.0778038,3.7559005],[48,-34.9814185,-10.0902978,26.2707342,1.0775771,4.3054307],[48.5,-34.9092799,-10.1210525,26.2231196,1.077344,4.8548939],[49,-34.8363807,-10.151718,26.175225,1.0771044,5.4042873],[49.5,-34.7627165,-10.1822921,26.1270499,1.0768582,5.953608],[50,-34.6882829,-10.2127725,26.0785942,1.0766052,6.5028532],[50.5,-34.6130754,-10.2431569,26.0298572,1.0763456,7.0520201],[51,-34.5370895,-10.2734431,25.9808387,1.076079,7.6011058],[51.5,-34.4603208,-10.3036286,25.9315383,1.0758056,8.1501072],[52,-34.3827648,-10.3337111,25.8819557,1.0755251,8.6990214],[52.5,-34.304417,-10.3636881,25.8320904,1.0752375,9.2478454],[53,-34.2252729,-10.3935571,25.7819421,1.0749426,9.7965761],[53.5,-34.1453282,-10.4233157,25.7315105,1.0746405,10.3452103],[54,-34.0645782,-10.4529614,25.6807951,1.074331,10.893745],[54.5,-33.9830185,-10.4824914,25.6297957,1.0740141,11.4421769],[55,-33.9006446,-10.5119032,25.5785119,1.0736895,11.9905027],[55.5,-33.8174522,-10.5411941,25.5269433,1.0733573,12.5387193],[56,-33.7334366,-10.5703613,25.4750897,1.0730174,13.0868232],[56.5,-33.6485934,-10.5994022,25.4229506,1.0726696,13.634811],[57,-33.5629183,-10.628314,25.3705258,1.0723138,14.1826795],[57.5,-33.4764066,-10.6570937,25.317815,1.07195,14.730425],[58,-33.3890541,-10.6857385,25.2648177,1.071578,15.278044],[58.5,-33.3008563,-10.7142454,25.2115338,1.0711978,15.8255331],[59,-33.2118087,-10.7426116,25.1579628,1.0708092,16.3728886],[59.5,-33.121907,-10.7708338,25.1041046,1.0704122,16.9201069],[60,-33.0311468,-10.7989092,25.0499588,1.0700066,17.4671842],[60.5,-32.9395237,-10.8268346,24.995525,1.0695924,18.0141169],[61,-32.8470334,-10.8546068,24.9408032,1.0691694,18.560901],[61.5,-32.7536715,-10.8822226,24.8857928,1.0687376,19.1075329],[62,-32.6594338,-10.9096788,24.8304938,1.0682967,19.6540085],[62.5,-32.5643159,-10.936972,24.7749057,1.0678468,20.2003239],[63,-32.4683137,-10.964099,24.7190285,1.0673877,20.7464752],[63.5,-32.3714228,-10.9910563,24.6628617,1.0669193,21.2924583],[64,-32.2736391,-11.0178405,24.6064052,1.0664415,21.8382691],[64.5,-32.1749584,-11.044448,24.5496587,1.0659542,22.3839034],[65,-32.0753765,-11.0708754,24.492622,1.0654573,22.9293571],[65.5,-31.9748894,-11.0971191,24.435295,1.0649506,23.4746259],[66,-31.8734929,-11.1231754,24.3776772,1.064434,24.0197055],[66.5,-31.7711831,-11.1490406,24.3197687,1.0639075,24.5645915],[67,-31.667956,-11.174711,24.2615691,1.0633709,25.1092795],[67.5,-31.5638076,-11.2001828,24.2030782,1.0628241,25.6537651],[68,-31.4587339,-11.2254521,24.144296,1.062267,26.1980438],[68.5,-31.3527312,-11.2505151,24.0852222,1.0616994,26.7421109],[69,-31.2457956,-11.2753679,24.0258567,1.0611213,27.2859619],[69.5,-31.1379234,-11.3000063,23.9661992,1.0605325,27.829592],[70,-31.0291108,-11.3244264,23.9062498,1.0599329,28.3729966],[70.5,-30.9193543,-11.348624,23.8460081,1.0593224,28.9161707],[71,-30.8086501,-11.3725951,23.7854742,1.0587008,29.4591097],[71.5,-30.6969948,-11.3963354,23.7246479,1.0580681,30.0018084],[72,-30.584385,-11.4198406,23.6635291,1.0574241,30.5442621],[72.5,-30.4708171,-11.4431065,23.6021176,1.0567687,31.0864656],[73,-30.3562879,-11.4661287,23.5404135,1.0561018,31.6284139],[73.5,-30.2407941,-11.4889027,23.4784166,1.0554232,32.1701018],[74,-30.1243325,-11.5114241,23.416127,1.0547328,32.7115241],[74.5,-30.0069,-11.5336884,23.3535444,1.0540305,33.2526756],[75,-29.8884936,-11.5556909,23.290669,1.0533162,33.793551],[75.5,-29.7691103,-11.5774272,23.2275007,1.0525897,34.3341448],[76,-29.6487472,-11.5988924,23.1640394,1.0518508,34.8744516],[76.5,-29.5274016,-11.6200819,23.1002852,1.0510996,35.414466],[77,-29.4050707,-11.6409908,23.0362381,1.0503358,35.9541823],[77.5,-29.281752,-11.6616144,22.9718981,1.0495593,36.493595],[78,-29.1574429,-11.6819477,22.9072653,1.04877,37.0326983],[78.5,-29.0321411,-11.7019858,22.8423396,1.0479678,37.5714866],[79,-28.9058443,-11.7217238,22.7771213,1.0471524,38.1099539],[79.5,-28.7785503,-11.7411564,22.7116103,1.0463239,38.6480945],[80,-28.650257,-11.7602788,22.6458068,1.045482,39.1859024],[80.5,-28.5209624,-11.7790857,22.5797108,1.0446266,39.7233717],[81,-28.3906646,-11.7975718,22.5133225,1.0437576,40.2604962],[81.5,-28.2593621,-11.8157321,22.4466421,1.0428748,40.7972698],[82,-28.127053,-11.8335611,22.3796696,1.0419781,41.3336865],[82.5,-27.993736,-11.8510535,22.3124053,1.0410675,41.8697399],[83,-27.8594098,-11.8682039,22.2448494,1.0401427,42.4054237],[83.5,-27.724073,-11.885007,22.177002,1.0392035,42.9407315],[84,-27.5877246,-11.9014571,22.1088633,1.03825,43.4756571],[84.5,-27.4503637,-11.9175487,22.0404337,1.0372819,44.0101937],[85,-27.3119894,-11.9332763,21.9717134,1.0362991,44.544335],[85.5,-27.1726012,-11.9486342,21.9027026,1.0353015,45.0780742],[86,-27.0321986,-11.9636168,21.8334016,1.0342889,45.6114048],[86.5,-26.8907811,-11.9782183,21.7638108,1.0332612,46.1443199],[87,-26.7483486,-11.992433,21.6939304,1.0322182,46.6768127],[87.5,-26.6049011,-12.0062551,21.6237608,1.0311599,47.2088764],[88,-26.4604388,-12.0196786,21.5533024,1.0300861,47.7405041],[88.5,-26.3149619,-12.0326978,21.4825556,1.0289966,48.2716887],[89,-26.168471,-12.0453067,21.4115207,1.0278913,48.8024232],[89.5,-26.0209668,-12.0574993,21.3401981,1.0267701,49.3327005],[90,-25.87245,-12.0692697,21.2685884,1.0256329,49.8625134],[90.5,-25.7229217,-12.0806117,21.196692,1.0244795,50.3918546],[91,-25.5723833,-12.0915194,21.1245094,1.0233097,50.9207169],[91.5,-25.420836,-12.1019866,21.052041,1.0221235,51.4490929],[92,-25.2682815,-12.1120072,20.9792874,1.0209207,51.9769751],[92.5,-25.1147217,-12.1215751,20.9062492,1.0197012,52.5043561],[93,-24.9601585,-12.130684,20.8329268,1.0184648,53.0312283],[93.5,-24.8045942,-12.1393276,20.759321,1.0172115,53.5575842],[94,-24.6480313,-12.1474999,20.6854323,1.015941,54.083416],[94.5,-24.4904725,-12.1551944,20.6112613,1.0146533,54.6087159],[95,-24.3319205,-12.162405,20.5368087,1.0133482,55.1334763],[95.5,-24.1723786,-12.1691252,20.4620753,1.0120256,55.6576893],[96,-24.0118501,-12.1753488,20.3870616,1.0106853,56.181347],[96.5,-23.8503385,-12.1810694,20.3117685,1.0093273,56.7044414],[97,-23.6878477,-12.1862807,20.2361966,1.0079515,57.2269644],[97.5,-23.5243817,-12.1909762,20.1603468,1.0065575,57.7489081],[98,-23.3599449,-12.1951496,20.0842199,1.0051455,58.2702642],[98.5,-23.1945417,-12.1987945,20.0078167,1.0037152,58.7910246],[99,-23.0281769,-12.2019045,19.931138,1.0022665,59.3111811],[99.5,-22.8608556,-12.2044731,19.8541848,1.0007993,59.8307253],[100,-22.6925832,-12.2064941,19.7769579,.9993135,60.3496489],[100.5,-22.5233651,-12.2079609,19.6994583,.9978089,60.8679435],[101,-22.3532071,-12.2088672,19.621687,.9962854,61.3856006],[101.5,-22.1821155,-12.2092065,19.5436449,.994743,61.9026117],[102,-22.0100965,-12.2089725,19.465333,.9931815,62.4189682],[102.5,-21.8371568,-12.2081588,19.3867524,.9916007,62.9346616],[103,-21.6633032,-12.2067591,19.3079042,.9900007,63.4496832],[103.5,-21.4885431,-12.2047669,19.2287895,.9883811,63.9640242],[104,-21.3128839,-12.202176,19.1494094,.9867421,64.4776759],[104.5,-21.1363332,-12.19898,19.069765,.9850834,64.9906296],[105,-20.9588993,-12.1951726,18.9898576,.9834049,65.5028762],[105.5,-20.7805904,-12.1907477,18.9096883,.9817066,66.014407],[106,-20.6014151,-12.1856988,18.8292585,.9799883,66.525213],[106.5,-20.4213824,-12.1800199,18.7485694,.9782499,67.0352853],[107,-20.2405015,-12.1737049,18.6676222,.9764913,67.5446147],[107.5,-20.058782,-12.1667474,18.5864185,.9747125,68.0531922],[108,-19.8762336,-12.1591415,18.5049595,.9729133,68.5610087],[108.5,-19.6928665,-12.1508812,18.4232466,.9710936,69.0680551],[109,-19.5086912,-12.1419604,18.3412812,.9692534,69.5743222],[109.5,-19.3237183,-12.1323732,18.259065,.9673926,70.0798007],[110,-19.1379589,-12.1221137,18.1765993,.9655109,70.5844813],[110.5,-18.9514244,-12.1111761,18.0938856,.9636085,71.0883549],[111,-18.7641265,-12.0995546,18.0109257,.9616851,71.591412],[111.5,-18.5760771,-12.0872435,17.927721,.9597408,72.0936432],[112,-18.3872885,-12.0742371,17.8442732,.9577754,72.5950392],[112.5,-18.1977734,-12.0605299,17.760584,.9557888,73.0955906],[113,-18.0075447,-12.0461165,17.6766552,.9537809,73.5952878],[113.5,-17.8166155,-12.0309912,17.5924883,.9517518,74.0941215],[114,-17.6249996,-12.015149,17.5080853,.9497012,74.592082],[114.5,-17.4327106,-11.9985843,17.423448,.9476292,75.0891598],[115,-17.2397629,-11.9812922,17.3385782,.9455357,75.5853454],[115.5,-17.0461709,-11.9632675,17.2534778,.9434205,76.0806292],[116,-16.8519494,-11.9445051,17.1681487,.9412837,76.5750015],[116.5,-16.6571136,-11.9250003,17.0825929,.9391251,77.0684528],[117,-16.4616788,-11.9047483,16.9968125,.9369447,77.5609732],[117.5,-16.2656609,-11.8837442,16.9108094,.9347425,78.0525533],[118,-16.069076,-11.8619836,16.8245858,.9325183,78.5431832],[118.5,-15.8719403,-11.839462,16.7381438,.9302722,79.0328533],[119,-15.6742706,-11.8161749,16.6514856,.928004,79.5215538],[119.5,-15.4760839,-11.7921182,16.5646134,.9257138,80.009275],[120,-15.2773975,-11.7672877,16.4775294,.9234013,80.4960071],[120.5,-15.0782289,-11.7416794,16.3902359,.9210667,80.9817403],[121,-14.878596,-11.7152894,16.3027353,.9187099,81.4664649],[121.5,-14.6785172,-11.6881139,16.2150299,.9163307,81.9501711],[122,-14.4780108,-11.6601493,16.1271222,.9139292,82.432849],[122.5,-14.2770957,-11.6313922,16.0390147,.9115054,82.9144889],[123,-14.0757909,-11.601839,15.9507099,.9090591,83.3950808],[123.5,-13.8741158,-11.5714866,15.8622103,.9065903,83.8746151],[124,-13.67209,-11.540332,15.7735185,.904099,84.3530818],[124.5,-13.4697336,-11.5083721,15.6846372,.9015852,84.8304711],[125,-13.2670667,-11.4756042,15.5955692,.8990488,85.3067732],[125.5,-13.0641099,-11.4420256,15.5063171,.8964898,85.7819783],[126,-12.8608838,-11.4076337,15.4168838,.8939081,86.2560764],[126.5,-12.6574095,-11.3724264,15.3272721,.8913038,86.7290577],[127,-12.4537083,-11.3364013,15.2374849,.8886767,87.2009125],[127.5,-12.2498018,-11.2995564,15.1475252,.8860268,87.6716308],[128,-12.0457117,-11.2618899,15.057396,.8833542,88.1412028],[128.5,-11.8414602,-11.2233999,14.9671004,.8806588,88.6096186],[129,-11.6370695,-11.1840851,14.8766414,.8779405,89.0768685],[129.5,-11.4325622,-11.1439439,14.7860223,.8751993,89.5429426],[130,-11.2279611,-11.1029751,14.6952462,.8724353,90.0078311],[130.5,-11.0232891,-11.0611778,14.6043165,.8696483,90.4715241],[131,-10.8185696,-11.0185509,14.5132366,.8668384,90.9340118],[131.5,-10.6138259,-10.9750938,14.4220097,.8640055,91.3952845],[132,-10.4090819,-10.9308059,14.3306394,.8611496,91.8553324],[132.5,-10.2043613,-10.8856868,14.2391292,.8582707,92.3141455],[133,-9.9996882,-10.8397364,14.1474827,.8553687,92.7717143],[133.5,-9.795087,-10.7929545,14.0557036,.8524437,93.2280288],[134,-9.5905822,-10.7453414,13.9637955,.8494955,93.6830794],[134.5,-9.3861985,-10.6968974,13.8717623,.8465242,94.1368563],[135,-9.1819606,-10.6476229,13.7796077,.8435298,94.5893497],[135.5,-8.9778937,-10.5975186,13.6873358,.8405122,95.0405499],[136,-8.7740229,-10.5465854,13.5949506,.8374714,95.4904473],[136.5,-8.5703737,-10.4948243,13.502456,.8344073,95.9390321],[137,-8.3669716,-10.4422365,13.4098562,.83132,96.3862945],[137.5,-8.1638424,-10.3888234,13.3171554,.8282095,96.832225],[138,-7.9610117,-10.3345865,13.224358,.8250756,97.2768139],[138.5,-7.7585057,-10.2795276,13.1314683,.8219184,97.7200516],[139,-7.5563505,-10.2236486,13.0384907,.8187378,98.1619283],[139.5,-7.3545724,-10.1669515,12.9454297,.8155338,98.6024345],[140,-7.1531976,-10.1094387,12.8522901,.8123065,99.0415605],[140.5,-6.9522529,-10.0511125,12.7590764,.8090556,99.4792968],[141,-6.7517646,-9.9919756,12.6657935,.8057813,99.9156339],[141.5,-6.5517597,-9.9320307,12.5724462,.8024835,100.350562],[142,-6.3522649,-9.8712809,12.4790395,.7991622,100.7840718],[142.5,-6.1533071,-9.8097292,12.3855785,.7958172,101.2161535],[143,-5.9549135,-9.7473789,12.2920683,.7924487,101.6467979],[143.5,-5.757111,-9.6842335,12.1985141,.7890565,102.0759952],[144,-5.5599269,-9.6202967,12.1049214,.7856406,102.5037361],[144.5,-5.3633884,-9.5555722,12.0112955,.782201,102.9300111],[145,-5.1675229,-9.490064,11.917642,.7787377,103.3548107],[145.5,-4.9723578,-9.4237762,11.8239665,.7752505,103.7781255],[146,-4.7779204,-9.3567132,11.7302749,.7717396,104.1999461],[146.5,-4.5842384,-9.2888793,11.636573,.7682047,104.6202631],[147,-4.3913392,-9.2202792,11.5428669,.764646,105.039067],[147.5,-4.1992504,-9.1509176,11.4491625,.7610632,105.4563486],[148,-4.0079996,-9.0807995,11.3554661,.7574565,105.8720984],[148.5,-3.8176146,-9.00993,11.2617842,.7538258,106.2863072],[149,-3.6281229,-8.9383141,11.1681231,.7501709,106.6989656],[149.5,-3.4395523,-8.8659574,11.0744894,.746492,107.1100643],[150,-3.2519304,-8.7928654,10.9808899,.7427889,107.5195941],[150.5,-3.065285,-8.7190436,10.8873314,.7390615,107.9275458],[151,-2.8796437,-8.6444979,10.7938209,.7353099,108.33391],[151.5,-2.6950344,-8.5692342,10.7003656,.731534,108.7386776],[152,-2.5114846,-8.4932587,10.6069726,.7277338,109.1418394],[152.5,-2.3290221,-8.4165774,10.5136495,.7239092,109.5433863],[153,-2.1476745,-8.3391968,10.4204037,.7200601,109.9433091],[153.5,-1.9674695,-8.2611233,10.327243,.7161867,110.3415987],[154,-1.7884346,-8.1823635,10.2341752,.7122887,110.7382461],[154.5,-1.6105974,-8.1029241,10.1412083,.7083662,111.1332422],[155,-1.4339855,-8.0228119,10.0483505,.7044191,111.526578],[155.5,-1.2586263,-7.9420339,9.9556101,.7004474,111.9182445],[156,-1.0845472,-7.8605972,9.8629955,.6964512,112.3082329],[156.5,-.9117755,-7.7785089,9.7705155,.6924302,112.6965341],[157,-.7403385,-7.6957763,9.6781788,.6883847,113.0831394],[157.5,-.5702634,-7.6124068,9.5859944,.6843144,113.4680399],[158,-.4015774,-7.5284078,9.4939715,.6802195,113.8512269],[158.5,-.2343073,-7.4437869,9.4021193,.6760998,114.2326917],[159,-.0684802,-7.3585519,9.3104475,.6719555,114.6124256],[159.5,.0958773,-7.2727103,9.2189657,.6677865,114.9904201],[160,.2587383,-7.1862701,9.1276837,.6635928,115.3666665],[160.5,.4200765,-7.0992392,9.0366116,.6593744,115.7411564],[161,.5798653,-7.0116256,8.9457596,.6551314,116.1138815],[161.5,.7380786,-6.9234372,8.8551381,.6508639,116.4848334],[162,.8946902,-6.8346822,8.7647578,.6465718,116.8540038],[162.5,1.0496743,-6.7453688,8.6746295,.6422552,117.2213847],[163,1.2030051,-6.6555051,8.584764,.6379142,117.586968],[163.5,1.3546572,-6.5650994,8.4951726,.6335489,117.9507457],[164,1.5046052,-6.47416,8.4058667,.6291594,118.3127099],[164.5,1.652824,-6.3826952,8.3168577,.6247457,118.672853],[165,1.7992889,-6.2907132,8.2281575,.620308,119.0311673],[165.5,1.9439752,-6.1982224,8.1397779,.6158464,119.3876454],[166,2.0868588,-6.1052311,8.0517311,.6113612,119.7422799],[166.5,2.2279156,-6.0117476,7.9640294,.6068523,120.0950636],[167,2.367122,-5.9177801,7.8766852,.6023202,120.4459894],[167.5,2.5044546,-5.8233368,7.7897113,.5977648,120.7950506],[168,2.6398906,-5.7284259,7.7031205,.5931866,121.1422403],[168.5,2.7734074,-5.6330554,7.6169257,.5885857,121.4875521],[169,2.9049828,-5.5372333,7.5311402,.5839624,121.8309797],[169.5,3.0345951,-5.4409674,7.4457774,.579317,122.1725169],[170,3.1622232,-5.3442655,7.3608507,.5746498,122.512158],[170.5,3.2878462,-5.247135,7.2763739,.5699613,122.8498971],[171,3.411444,-5.1495833,7.1923607,.5652516,123.185729],[171.5,3.5329968,-5.0516175,7.1088252,.5605214,123.5196484],[172,3.6524857,-4.9532445,7.0257813,.5557709,123.8516505],[172.5,3.7698921,-4.8544708,6.9432434,.5510007,124.1817308],[173,3.8851983,-4.7553026,6.8612258,.5462113,124.5098849],[173.5,3.9983872,-4.6557459,6.7797429,.5414032,124.8361089],[174,4.1094423,-4.555806,6.6988091,.5365769,125.1603991],[174.5,4.2183481,-4.4554878,6.6184392,.5317332,125.4827524],[175,4.3250897,-4.3547959,6.5386478,.5268726,125.8031657],[175.5,4.4296531,-4.253734,6.4594495,.5219957,126.1216366],[176,4.5320252,-4.1523053,6.3808591,.5171035,126.4381629],[176.5,4.6321938,-4.0505121,6.3028914,.5121965,126.752743],[177,4.7301476,-3.9483562,6.2255612,.5072756,127.0653755],[177.5,4.8258761,-3.8458382,6.148883,.5023418,127.3760597],[178,4.9193702,-3.7429577,6.0728717,.4973957,127.6847952],[178.5,5.0106214,-3.6397134,5.9975419,.4924385,127.9915822],[179,5.0996225,-3.5361024,5.922908,.4874712,128.2964214],[179.5,5.1863672,-3.4321209,5.8489845,.4824947,128.599314],[180,5.2708503,-3.3277631,5.7757857,.4775101,128.9002617],[180.5,5.3530678,-3.2230219,5.7033256,.4725187,129.1992668],[181,5.4330164,-3.1178882,5.6316183,.4675216,129.4963325],[181.5,5.5106941,-3.012351,5.5606774,.4625202,129.7914621],[182,5.5860999,-2.9063969,5.4905164,.4575156,130.0846599],[182.5,5.6592336,-2.8000102,5.4211484,.4525093,130.3759308],[183,5.7300958,-2.6931725,5.3525864,.4475028,130.6652803],[183.5,5.798688,-2.5858625,5.2848429,.4424975,130.9527148],[184,5.8650124,-2.4780556,5.21793,.437495,131.2382412],[184.5,5.9290714,-2.3697238,5.1518596,.432497,131.5218674],[185,5.990868,-2.2608351,5.0866428,.4275051,131.803602],[185.5,6.0504052,-2.1513534,5.0222905,.4225213,132.0834546],[186,6.1076858,-2.041238,4.9588131,.4175472,132.3614353],[186.5,6.162712,-1.930443,4.8962203,.412585,132.6375555],[187,6.2154854,-1.818917,4.8345213,.4076365,132.9118275],[187.5,6.2660061,-1.7066029,4.7737248,.402704,133.1842644],[188,6.3142724,-1.5934365,4.7138385,.3977896,133.4548806],[188.5,6.3602803,-1.4793469,4.6548697,.3928957,133.7236916],[189,6.4040225,-1.3642552,4.5968249,.3880247,133.990714],[189.5,6.4454881,-1.2480736,4.5397099,.3831792,134.2559657],[190,6.484661,-1.1307056,4.4835295,.3783618,134.519466],[190.5,6.5215195,-1.0120439,4.428288,.3735754,134.7812358],[191,6.5560346,-.8919703,4.3739884,.3688229,135.0412973],[191.5,6.5881687,-.7703546,4.3206331,.3641076,135.2996746],[192,6.617874,-.647053,4.2682236,.3594327,135.5563937],[192.5,6.6450906,-.5219074,4.2167602,.3548018,135.8114826],[193,6.6697441,-.3947435,4.1662424,.3502187,136.0649715],[193.5,6.6917432,-.26537,4.1166685,.3456875,136.3168931],[194,6.7109765,-.1335762,4.0680359,.3412125,136.5672831],[194.5,6.7273094,8692e-7,4.0203407,.3367985,136.8161799],[195,6.7405791,.1382207,3.9735781,.3324506,137.0636256],[195.5,6.7505906,.2787575,3.9277419,.3281743,137.3096662],[196,6.7571106,.4227866,3.8828248,.3239759,137.554352],[196.5,6.7598602,.5706449,3.8388182,.3198622,137.7977386],[197,6.7585072,.7227022,3.795712,.3158408,138.0398871],[197.5,6.7526558,.8793645,3.7534951,.3119203,138.2808654],[198,6.7418346,1.0410766,3.7121546,.3081103,138.5207493],[198.5,6.7254818,1.2083257,3.6716761,.3044219,138.7596235],[199,6.7029274,1.3816442,3.6320435,.300868,138.9975834],[199.5,6.6733709,1.5616125,3.5932391,.2974634,139.2347371],[200,6.6358538,1.7488607,3.5552428,.2942258,139.4712076],[200.5,6.5892252,1.944069,3.5180326,.291176,139.7071363],[201,6.5320999,2.1479649,3.4815836,.2883393,139.9426866],[201.5,6.4628039,2.3613168,3.4458683,.2857462,140.1780487],[202,6.3793078,2.5849202,3.4108553,.2834345,140.4134466],[202.5,6.2791421,2.8195731,3.3765095,.2814512,140.6491458],[203,6.1592904,3.0660342,3.3427902,.2798557,140.8854645],[203.5,6.0160569,3.3249541,3.309651,.2787238,141.1227889],[204,5.8449007,3.5967661,3.277037,.2781538,141.3615921],[204.5,5.640236,3.8815126,3.2448836,.2782751,141.6024624],[205,5.3951953,4.1785749,3.2131126,.2792602,141.8461409],[205.5,5.1013698,4.4862553,3.1816284,.2813436,142.0935759],[206,4.74856,4.8011414,3.1503117,.2848483,142.3460009],[206.5,4.3246204,5.117154,3.1190103,.2902285,142.6050489],[207,3.8155772,5.4241692,3.087527,.298133,142.8729244],[207.5,3.2063617,5.7061282,3.0556004,.3095055,143.1526635],[208,2.4827715,5.9387105,3.0228774,.3257373,143.448536],[208.5,1.6355842,6.0871118,2.9888745,.3488945,143.7666684],[209,.6678377,6.105504,2.952924,.3820193,144.1159981],[209.5,-.3946858,5.9414272,2.9141148,.4294072,144.5096635],[210,-1.4931727,5.5495206,2.8712597,.4964313,144.9667508],[210.5,-2.5350105,4.9157503,2.8230017,.5877155,145.5135803],[211,-3.4138445,4.0812371,2.7682829,.7016256,146.1818601],[211.5,-4.047638,3.1415617,2.7073845,.8211981,146.9986972],[212,-4.4074717,2.2094248,2.6431138,.9111105,147.9660772],[212.5,-4.5135184,1.3685801,2.5806373,.9360922,149.0421876],[213,-4.4123205,.6571459,2.5250957,.8909813,150.1499033],[213.5,-4.1591624,.0787617,2.4790525,.8033347,151.2142883],[214,-3.8063414,-.3807794,2.4422683,.7056388,152.192399],[214.5,-3.3952141,-.7414051,2.4131258,.6164418,153.0732188],[215,-2.954384,-1.0221645,2.3898416,.5415109,153.8632592],[215.5,-2.5021339,-1.2388423,2.3709461,.4804771,154.5749411],[216,-2.0497082,-1.4037733,2.3553455,.4310832,155.2209886],[216.5,-1.6038979,-1.5264121,2.3422513,.3909268,155.8125009],[217,-1.1687495,-1.6139997,2.331097,.3579799,156.3586083],[217.5,-.7466248,-1.6721248,2.321471,.3306569,156.8666671],[218,-.3388455,-1.7051467,2.31307,.3077516,157.3425811],[218.5,.0539134,-1.7165047,2.3056665,.2883514,157.7911057],[219,.4313804,-1.7089403,2.2990871,.2717636,158.2160999],[219.5,.7935353,-1.6846582,2.2931974,.2574585,158.6207233],[220,1.1405114,-1.6454431,2.2878918,.2450269,159.0075875],[220.5,1.4725327,-1.5927462,2.283086,.2341493,159.3788717],[221,1.789871,-1.5277483,2.2787123,.2245738,159.7364115],[221.5,2.092818,-1.4514079,2.274715,.2160997,160.0817667],[222,2.3816647,-1.3644969,2.2710486,.208566,160.4162745],[222.5,2.6566864,-1.2676275,2.267675,.2018419,160.7410909],[223,2.9181319,-1.1612725,2.2645622,.1958208,161.0572233],[223.5,3.1662131,-1.0457807,2.2616833,.1904152,161.3655569],[224,3.4010962,-.921387,2.2590152,.1855528,161.6668761],[224.5,3.6228925,-.7882206,2.2565383,.1811741,161.9618812],[225,3.8316487,-.6463093,2.2542355,.1772296,162.2512037],[225.5,4.0273349,-.4955818,2.2520921,.1736788,162.5354179],[226,4.2098313,-.3358677,2.2500952,.1704883,162.8150517],[226.5,4.3789106,-.166896,2.2482337,.1676316,163.0905957],[227,4.5342165,.0117089,2.2464975,.1650879,163.3625121],[227.5,4.6752366,.2004315,2.244878,.1628422,163.6312425],[228,4.8012674,.3998714,2.2433676,.1608847,163.8972159],[228.5,4.9113683,.6107493,2.2419593,.1592116,164.160857],[229,5.0043034,.8339126,2.240647,.1578253,164.4225955],[229.5,5.0784638,1.0703376,2.2394255,.1567352,164.6828765],[230,5.131766,1.3211264,2.2382899,.1559594,164.9421733],[230.5,5.1615168,1.5874918,2.2372359,.1555269,165.201003],[231,5.1642354,1.8707203,2.2362598,.1554812,165.4599477],[231.5,5.1354146,2.1720989,2.2353583,.1558852,165.7196825],[232,5.0692059,2.4927747,2.2345286,.156829,165.9810143],[232.5,4.9580055,2.8335042,2.2337684,.1584425,166.2449386],[233,4.7919213,3.1942088,2.2330758,.1609142,166.5127208],[233.5,4.5581202,3.5732077,2.2324499,.164523,166.786022],[234,4.2401055,3.9659089,2.2318905,.1696912,167.0670942],[234.5,3.8171187,4.3626253,2.231399,.1770755,167.3590955],[235,3.2642002,4.7450644,2.2309791,.1877317,167.6666186],[235.5,2.5541695,5.0810864,2.2306392,.203417,167.9966058],[236,1.6641032,5.3180985,2.2303961,.2271602,168.3599894],[236.5,.5904226,5.3783103,2.2302857,.2643143,168.7746914],[237,-.6245356,5.1659034,2.2303861,.3242802,169.271018],[237.5,-1.8639821,4.6039947,2.2308758,.4219721,169.9001819],[238,-2.9431938,3.7061879,2.2321631,.5724119,170.7412791],[238.5,-3.6893842,2.6246715,2.2350706,.7612009,171.8808718],[239,-4.0420125,1.5769982,2.2407214,.9069523,173.3242985],[239.5,-4.0560166,.7020058,2.2496232,.9276866,174.9152762],[240,-3.8317648,.0246048,2.2610072,.8484758,176.4428162],[240.5,-3.4647092,-.4851774,2.2736422,.741287,177.7973962],[241,-3.0236255,-.8663647,2.2866941,.6446854,178.9701197],[241.5,-2.550159,-1.151101,2.2997816,.5672004,179.9897944],[242,-2.0675974,-1.3627482,2.3127733,.5068183,180.8887693],[242.5,-1.5886611,-1.5178022,2.3256467,.4596871,181.6935702],[243,-1.1202628,-1.6279949,2.3384215,.4224628,182.4242766],[243.5,-.6661171,-1.7018344,2.3511318,.3926401,183.0958478],[244,-.2281463,-1.7456307,2.3638149,.368413,183.7194978],[244.5,.1927519,-1.7641649,2.3765069,.3484848,184.3037517],[245,.5962741,-1.7611292,2.3892412,.3319157,184.8551979],[245.5,.982463,-1.7394224,2.4020488,.3180154,185.3790126],[246,1.3515608,-1.7013511,2.4149579,.3062688,185.879327],[246.5,1.7039209,-1.6487709,2.4279946,.2962856,186.3594861],[247,2.0399525,-1.5831865,2.4411832,.2877662,186.8222357],[247.5,2.3600863,-1.5058249,2.4545466,.2804772,187.2698571],[248,2.6647523,-1.4176884,2.4681066,.2742348,187.7042681],[248.5,2.9543646,-1.3195952,2.4818841,.2688929,188.1270973],[249,3.2293118,-1.2122094,2.4958994,.2643341,188.5397424],[249.5,3.4899495,-1.0960643,2.5101726,.2604636,188.9434136],[250,3.7365946,-.9715795,2.5247234,.257204,189.3391683]]};var Bf=[[0,44.08,0,0,.36,0,1],[5,48.4,0,0,.33,0,1],[11,65.5,0,0,.46,0,1],[17,95,0,0,.62,-4,1],[24,136,0,0,.68,-8,1],[30,170,0,0,.91,-14,1],[34,188,0,0,2.31,-8,1],[37,199,4.1,1.1,10,-6,.4],[40,209,.8,0,18,-5,0],[46,240,.6,0,20,-5,0],[51,266,.6,0,25,-4,0],[60,338,.2,-3,43,-1,0],[67,447,0,-9,63,3,0],[72,503,0,-6,58,6,0],[76,541,-9,10.1,29,-4,0],[80,559,-13.2,16.1,6.1,-5,0],[82,562,-13.7,15.9,4.1,-5,0],[85,573,-15.3,15.1,8.55,-4,0],[92,664,-3.1,-4,53,-2,0],[99,767,.84,-1,31,-6,0],[103,795,.65,-.2,22,-5,0],[107,803,-1.2,-2.7,12,-4,0],[110,806,.1,-3.1,10,-3,0],[114,814,1.3,-.3,17,-3,0],[120,847,.6,-1,34,-3,0]],Nh=120;function Fh(i){let[t,e,n,s,r,a]=Ze(Bf,i),[o,l,c,u,d]=Ze(Qr.rows,t),h=Vt(Di(e,o,a),Di(n,l,a),s,r),f=Kr(gi(Qr.r,Qr.theta*Ct,Qr.psi*Ct,pe));return f.t=t,{F:f,camera:h,tracking:a,r:c,g:u,em:d,hours:(t-Bf[0][1])*kt/3600/f.u[3]}}function zf(i){return i<16?"Orange giant":i<35?"Tidal stretch":i<57?"First passage":i<74?"Debris stream":i<88?"Outer crossing":i<108?"The return":"Inner crossing"}async function kf(i){let t=new Worker("./stellar.js?v="+i,{type:"module"});try{return await new Promise((e,n)=>{t.onmessage=s=>e(s.data),t.onerror=()=>n(Error("Could not load the stellar model."))})}finally{t.terminate()}}var Gf=[[360,-3,1,109,-6],[365,-17,2,96,-5],[373,-68,6,69,-3],[380,-87,6,44,0],[383,-86,4,35,0],[388,-56,4,53,2],[392,-28,.4,37,1],[395,-20,-1.1,17,0],[398,-19.04,-1.44,6.05,0],[400,-18.81,-1.43,2.81,0],[402,-18.62,-1.428,1.83,0],[406,-18.236,-1.419,1.83,0],[410,-17.842,-1.411,1.83,0],[415,-17.352,-1.394,1.83,0],[419,-16.95,-1.382,1.83,0],[421,-16.748,-1.376,1.83,0],[425,-16.34,-1.366,1.83,0],[430,-15.816,-1.345,1.83,0],[433,-15.5,-1.31,3.7,0],[436,-15,-1.1,9.5,0],[440,-9,-.6,29,0],[445,13,2,69,-1],[450,61,5,85,-3],[458,125,7,77,-3],[468,176,2,68,0],[480,181,2,59,0]],Oh=["The Bent Star","The Far Side","Skimming","The Seven","Letting Go","One Minute","Four Minutes","From the Station"],gs=[0,70,150,220,290,360,420,660],Bh=i=>gs.findLastIndex(t=>i>=t);function dn(i,t=0){let e=10**t,n=t?Math.round(Math.abs(i)*e):Math.floor(Math.abs(i)+1e-7),s=Math.floor(n/(60*e)),r=n%(60*e)/e;return String(s).padStart(2,"0")+":"+r.toFixed(t).padStart(t?t+3:2,"0")}function Tl(i,t){if(!i?.length)return Vt(0,0,76);let e=ke(i.reduce((a,o)=>qt(a,o.d),[0,0,0])),[n,s]=cn(e),r=Math.max(...i.map(a=>Ci(a.d,e)))/Ct;return{yaw:n,pitch:s,fov:t??zt(3.2*r,5.3,104),roll:0}}function ta(i,t,e){let n=t<1.08,r={...i.atRadius(47),psi:(112+.42*Math.sin(e*.043))*Ct,theta:(87.3+.16*Math.cos(e*.076))*Ct},a=oe(r);a.t+=e*.024;let o=n?Vt(-.4,-5.5,Math.max(31,22/t),-12):Vt(-Math.min(9.12,3.76*t),1.59,18.35,-13);return{F:a,camera:o,exposure:1.67,time:e,disk:!0,lamps:[],pulse:.1,fade:1}}var Uh=(i,t)=>({pg:i,beat:t*1.125+.18,pulse:.014+Math.pow(.5+.5*Math.cos(2*Math.PI*(1.125*t+.18)),34)}),Al=class{constructor(t,e={}){this.tables=e,this.defaultRows=t,this.rows=t,this.fall=on(),this.t=360,this.mass=Yi,this.spin=pe,this.mode="crossing",this.playing=!1,this.speed=1,this.look=null,this.turn=null,this.free=null,this.trueLight=!1,this.glow=!0,this.grid=!1,this.disk=!0,this.comfort=!1,this.readout=!1,this.engine=1,this.customDrops=[],this.serial=9,this.camera=Vt(0,0,90),this.aspect=16/9,this.elapsed=0}get scale(){return this.mass/Yi}get special(){return this.mode==="tide"||un(this.mode)}get range(){return this.mode==="dual"?[0,Ml]:this.mode==="alignment"?[420-Sh,420+Sh]:this.mode==="escape"?[420+this.fall.atRadius(_f).tau*kt,420+this.fall.duration*kt]:this.mode==="tide"?[0,Nh]:this.mode==="crossing"?[360,480]:this.mode==="lab"?[420+this.fall.atRadius(54).tau*kt,420+this.fall.atRadius(Math.max(this.fall.marks.inner,.05)).tau*kt]:[0,720]}fraction(t){let[e,n]=this.range;if(this.mode!=="lab")return zt((t-e)/(n-e),0,1);let s=Math.asinh((t-420)/45);return zt(.61+(s<0?.61*s/Math.asinh((420-e)/45):.39*s/Math.asinh((n-420)/45)),0,1)}scrubTime(t){let[e,n]=this.range;return this.mode!=="lab"?e+t*(n-e):420+45*Math.sinh((t-.61)*(t<.61?Math.asinh((420-e)/45)/.61:Math.asinh((n-420)/45)/.39))}get progress(){return this.fraction(this.t)}setSpin(t){let e=this.scene().F;this.spinTables||(this.spinTables=new Map([[pe,this.defaultRows]])),t!==pe&&!this.spinTables.has(t)&&this.spinTables.set(t,gf(t,!0)),this.spinTables.size>5&&this.spinTables.delete(this.spinTables.keys().next().value),this.spin=t,this.fall=on(t),this.rows=t===pe?this.defaultRows:this.spinTables.get(t),this.setRadius(Math.max(this.fall.marks.inner+.003,e.r))}setRadius(t){this.special&&this.closeEncounter(),this.mode!=="lab"&&(this.anchor={mode:this.mode,t:this.t,playing:this.playing,speed:this.speed});let e=this.fall.atRadius(zt(t,Math.max(.05,this.fall.marks.inner+1e-4),54));this.look||(this.look={...this.camera}),this.turn=null,this.mode="lab",this.follow=null,this.ended=!1,this.free=null,this.customDrops=[],this.t=420+e.tau*kt,this.playing=!1}setMass(t){this.mass=t}get proper(){return(this.t-420)/kt}get nominal(){return this.fall.atTime(this.proper)}get inFlight(){return this.free?.mode==="ship"}start(t,e){if(t==="tide"||un(t)?(this.special||(this.beforeStar={...this}),t!==this.mode&&(this.disk=t!=="tide")):(this.beforeStar&&(this.disk=this.beforeStar.disk,this.engine=this.beforeStar.engine),this.beforeStar=null),this.test=t==="alignment"?this.mode===t?this.test:new yl:{},this.anchor=null,this.mode=t,this.free=null,this.look=this.turn=this.follow=null,this.customDrops=[],t!=="lab"&&(this.spin=pe,this.mass=Yi,this.fall=on(),this.rows=this.defaultRows),this.t=zt(e??(t==="lab"||t==="alignment"?420:this.range[0]),...this.range),this.playing=!0,this.speed=1,this.ended=!1,t==="escape"){this.t=this.range[0],this.camera=this.guide(),this.engine=5,this.fork("ship");let n=this.free;this.test={baseline:(this.fall.duration-this.proper)*kt,peak:0,firing:!1,burnTime:0,trace:[[0,n.F.r]],initial:n.F.r}}}closeEncounter(){let t=this.beforeStar;if(this.test=null,t){let{aspect:e,trueLight:n,grid:s,glow:r,comfort:a,readout:o}=this;Object.assign(this,t,{aspect:e,trueLight:n,grid:s,glow:r,comfort:a,readout:o,beforeStar:null}),this.updateLook(0)}else this.start("crossing",420)}seek(t){this.mode!=="escape"&&(this.free=null,this.customDrops=[],this.ended=!1,this.t=zt(t,...this.range))}guide(){if(this.mode==="dual")return Th(this).camera;if(this.mode==="alignment")return this.test.view(this).camera;if(this.mode==="escape")return Vt(180,0,this.aspect<1?82:68);if(this.mode==="tide"){let s=Fh(this.t).camera;return this.comfort&&(s.roll=0),this.aspect<1&&(s.fov=Math.min(122,2*Math.atan(Math.tan(s.fov*.5*Ct)/this.aspect)/Ct)),s}let t=s=>this.mode==="film"?Uf(s,Gf):Vt(...Ze(Gf,s)),e=this.mode==="film",n=this.comfort?vf(t,this.t,e?this.t>=660?660:0:360,e?this.t>=660?720:659.999:480):t(this.t);if(this.aspect<1.24){let s=1.24-this.aspect;n.fov=zt(n.fov*(1+s*(.46+.49*(1-be(n.fov/31)))),Math.min(122,1.44/this.aspect),122)}return n}view(t){if(this.mode==="alignment"&&t==="seven"||this.mode==="dual"&&t==="lamp"||this.mode==="escape"&&(t==="lamp"||t==="out")){this.target();return}if(this.mode==="tide"&&(t==="lamp"||t==="seven")){this.target();return}let e=this.scene(),n=e.F,s={in:Vt(0,0,zt(2*Math.atan(3.65/n.r)/Ct*1.17,16,108)),around:Vt(-71,5,69),out:Vt(180,2.8,64),lamp:Vt(-86,3.4,47),rim:Vt(-40,6,47),seven:Tl(e.lamps?.filter(a=>a.index<7)),hinge:Vt(-92.7,-1,10),plate:Vt(-85,-6.7,9)};t==="in"&&n.r>4&&(s.in.fov=zt(2*Math.atan(6.2/n.r)/Ct,14,95)),t==="lamp"&&e.companion===!1&&(s.lamp=Tl(e.lamps.filter(a=>a.index===7),20));let r=s[t];r&&(this.mode==="film"&&["lamp","plate","hinge"].includes(t)&&(r.yaw+=Dh(this.t).companionYaw),this.aspect<1&&["lamp","around","out"].includes(t)&&(r.fov*=1.18),this.aspect<1&&t==="seven"&&(r.fov=Math.min(124,2*Math.atan(Math.tan(.5*r.fov*Ct)/this.aspect)/Ct)),this.target(r),(t==="seven"||t==="lamp")&&(this.follow=t))}followTarget(){let t=this.scene();if(this.follow==="lamp")return t.companion===!1?Tl(t.lamps.filter(n=>n.index===7),20):Vt(-86+(t.companionYaw??0)/Ct,3.4,this.aspect<1?55.46:47);let e=Tl(t.lamps.filter(n=>n.index<7));return this.aspect<1&&(e.fov=Math.min(124,2*Math.atan(Math.tan(.5*e.fov*Ct)/this.aspect)/Ct)),e}target(t=null,e=!1){this.follow=null;let n={...this.camera},s=t||this.guide();if(e){this.look=t,this.turn=null,this.camera={...s};return}let r=Ci(Ye(n.yaw,n.pitch),Ye(s.yaw,s.pitch));this.look={...n},this.turn={from:n,to:s,guide:!t,yaw:n.yaw+Jr(s.yaw-n.yaw),elapsed:0,duration:this.comfort?1.1+r*2.27:.74+r*.48}}move(t,e,n=1){this.follow=this.turn=null,this.look||(this.look={...this.camera}),this.look.yaw+=t,this.look.pitch=zt(this.look.pitch+e,-1.569,1.569),this.look.fov=zt(this.look.fov*n,.12,125)}updateLook(t){let e=this.turn;if(this.follow){let n=this.followTarget();e?e.to=n:this.look=n}if(e){e.elapsed+=t;let n=be(e.elapsed/e.duration),s=e.guide?this.guide():e.to;e.yaw+=Jr(s.yaw-e.yaw),this.look=bh(e.from,s,n),this.look.yaw=Di(e.from.yaw,e.yaw,n),this.look.fov=Math.exp(Di(Math.log(e.from.fov),Math.log(s.fov),n)),n>=1&&(e.guide&&(this.look=null),this.turn=null)}this.camera=this.look?{...this.look}:this.guide()}fork(t){if(this.special&&!(this.mode==="escape"&&t==="ship"&&!this.free))throw Error("Leave this experiment first.");let e=this.scene(),n=e.F,{outer:s,isco:r}=this.fall.marks;if(t==="orbit"&&n.r<r)throw Error("A stable circular orbit starts at r = "+r.toFixed(3)+".");(t==="hover"||t==="orbit")&&(n=ir(oe(n),t)),t==="fall"&&(n=oe(n)),this.look||(this.look={...this.camera});let a=e.lamps.filter(p=>!p.n).map((p,v)=>({...Ki(e.F,n,p),index:p.index??v})),o=a.map(p=>{if(p.index<7)return nr(n.a,p.index);let v=xf();return p.previous&&(v.t-=wl),v}),l=this.free?.star?.seed??[Math.PI,0],c=t==="ship"||t==="fall"?oe(n):n,u=a.map(p=>[...cn(Ki(n,c,p).d),p.em]);for(let[p,v]of o.entries())v.lastRoot={F:c,t:c.t,seed:u[p]};let d=ds(n,Dn,l,.039),h=n.r<=s?_h(n)*kt:null;this.follow=null;let f=this.free?.departure??{r:n.r,camera:{...this.camera}};this.free={F:n,mode:t,departure:f,elapsed:0,left:h,at:0,images:a,sources:o,initial:u,star:d,phase:(e.beat-.18)/1.125,pg:d?.g??e.pg,starAt:0,start:e.time},this.ended=!1}release(){this.customDrops=[],this.free=null,this.target(),this.ended=!1}addDrop(){if(this.special)throw Error("Leave this experiment to release lanterns.");if(this.scene().F.r<=this.fall.marks.outer)throw Error("Drop a lantern outside the outer horizon.");this.free||this.fork("fall");let t=this.free.F,e=pf(t,this.serial++);return this.customDrops.push(e),this.customDrops.length>4&&this.customDrops.shift(),this.playing=!0,e.n}advance(t,e){if(this.updateLook(t),!this.playing)return;let n=t*this.speed/this.scale;if(!this.free){let[l,c]=this.range;this.t+=n,(this.t>=c||this.t<l)&&(this.t=zt(this.t,l,c),this.playing=!1,this.ended=!0);return}let s=this.free,r=s.F,a=n/kt;if(s.mode==="orbit"||s.mode==="hover"){let l=r.t+a*r.u[3];s.F=ir(oe({...r,t:l,psi:r.psi+(l-r.t)*r.omega}),s.mode)}else{let l=ff(r,a,e?{dir:e,rate:this.engine*24}:null);s.F=l.F,n=l.elapsed*kt,(l.ended||s.F.r>63)&&(this.playing=!1,this.ended=!0)}if(s.elapsed+=n,this.mode==="escape"){let l=this.test;l.firing=!!e&&!this.ended,e&&(l.burnTime+=n),l.peak=Math.max(l.peak,s.F.speed??0);let c=l.trace.at(-1);(this.ended||s.elapsed-c[0]>.25||Math.abs(s.F.r-c[1])>.018)&&l.trace.push([s.elapsed,s.F.r])}let o=s.pg;if(s.elapsed-s.starAt>.18||e){let l=ds(s.F,Dn,s.star?.seed??[Math.PI,0],.039);l&&(s.star=l,s.pg=l.g),s.starAt=s.elapsed}s.phase+=.5*(o+s.pg)*n,this.ended&&s.F.r<=this.fall.marks.outer?(s.left=0,s.at=s.elapsed):s.F.r<=this.fall.marks.outer&&(e||s.elapsed-s.at>.25||s.left==null)&&(s.left=_h(s.F)*kt,s.at=s.elapsed)}scene(){let t=this.mode==="film",e=this.t;if(this.mode==="tide")return this.stellarScene(e);if(this.mode==="dual")return this.comparison();if(this.mode==="alignment")return this.constellation();let n=t&&!this.free?Of(this.rows,this.tables,e):null,s=this.free?.F??n?.F??this.nominal,r=this.free?.F??n?.F??oe(s),a=this.free,o=a?.F??r,l=a?null:n??hn(this.rows,s.tau),c=l?.lamps||[];if(a){a.elapsed<1e-5?c=a.images.slice():c=this.liveLamps(o);for(let p of this.customDrops){let v=mf(o,p);v&&c.push(v)}}let u=a?a.start+a.elapsed:this.t,d=a?.pg??l?.pg??Ji(o,[0,0,-1]),h=a?.phase??n?.phase??(l?.phase??s.tau)*kt,f=a?a.left===null?NaN:(a.left-(a.elapsed-a.at))*this.scale:(n?.left??(this.fall.duration-s.tau)*kt)*this.scale;return{F:o,lamps:c,time:u,left:f,camera:this.camera,exposure:t?1.02+1.15*be((e-81)/22)*(1-be((e-135)/21)):1.02,bloom:this.glow?1:0,trueLight:this.trueLight,disk:this.disk,grid:this.grid,fade:1,...Uh(d,h),...t?{...Dh(e),clock:n?.clock,beat8:n?.beat8}:{},...a?{focus:0,defocus:0,clock:null,fade:this.ended&&o.r<=this.fall.marks.outer?0:1}:{},...this.mode==="escape"&&a?{companion:!1,flight:bf(o,this.test.baseline)}:{},behind:Ji(o,[0,0,-1])}}constellation(){let t=this.test.view(this);return{F:t.F,lamps:t.lamps,time:this.t,camera:this.camera,angles:t,companion:!0,left:(this.fall.duration-t.F.tau)*kt,exposure:.98,bloom:this.glow?1:0,fade:1,trueLight:this.trueLight,disk:this.disk,grid:this.grid,...Uh(t.base.pg,t.base.phase*kt),behind:Ji(t.F,[0,0,-1])}}comparison(){let{F:t,station:e,clock:n,camera:s,remote:r}=Th(this),{light:a,ended:o}=n,l={time:560+this.t,bloom:this.glow?1:0,trueLight:this.trueLight,disk:this.disk,grid:this.grid,lamps:[],pulse:.106};return{...l,F:t,compare:n,camera:this.camera,exposure:1.02,companion:!o,pg:1,beat:0,beat8:a.proper*4.75,left:Math.max(0,(this.fall.duration-t.tau)*kt),behind:Ji(t,[0,0,-1]),fade:o?0:1,remote:{...l,F:e,camera:r,companion:!1,lamps:[a],fade:1,exposure:1.06}}}stellarScene(t){let{F:e,hours:n}=Fh(t);return{F:e,camera:this.camera,lamps:[],time:t,companion:!1,tidal:this.star,exposure:1.05,bloom:this.glow?1:0,fade:1,disk:this.disk,grid:this.grid,trueLight:this.trueLight,clock:"TO END",left:Nh-t,hours:n,...Uh(e.u[3],t*e.u[3]),behind:Ji(e,[0,0,-1])}}liveLamps(t){let e=this.free,n=e.images;if(!n.length)return[];if(e.snaps&&e.snaps.frame===t)return e.snaps.list.slice();let s=[],r=e.snaps?.seeds||e.initial,a=e.mode==="ship"||e.mode==="fall"?oe(t):t;for(let o=0;o<n.length;o++){let l=n[o],c=xl(a,e.sources[o],r[o],{h:.029,limit:12,tol:1e-7},t);if(c){if(r[o]=c.seed,c.em<e.sources[o].launch)continue;let u=l.previous?.28+(.5+.5*Math.cos(2*Math.PI*c.proper*4.75))**8:1;s.push({...Ki(a,t,c),index:l.index,previous:l.previous,area:l.area,amp:u})}}return e.snaps={frame:t,list:s,seeds:r},s.slice()}};var El=.06332553084439704;function Hf(i,t,e,{atlas:n,width:s}){let r=mi(i,t),a=r.r;if(e<-60||e>=874||a<=1.6||a>33)return;let o=Math.hypot(a,t),l=i[0]*a/o,c=i[1]*a/o,u=Math.floor((e+60)*2),d=(e+60)*2-u,h=_=>n[4*(s*1869+_)];function f(_){let T=4*(u*s+_),b=T+4*s,x=w=>{let I=n[T+w],R=n[b+w];return I+d*((R-I)*d*(3-2*d)+.5*(1-d)*((1-d)*n[T+w+2]-d*n[b+w+2]))};return[x(0),x(1),n[T+2]*(1-d)+n[b+2]*d,n[T+3]*(1-d)+n[b+3]*d]}let p=i.slice(3);function v(_,T){let b=(l*_+c*T)/a,x=(l*T-c*_)/(a*a);return[l*b/o-i[1]*x,c*b/o+i[0]*x,0,0]}function g(_,T,b){let x=v(_[2],_[3]);x[3]=1;let w=de(x,1/Math.sqrt(-r.inner(x,x))),I=-1/pi(p,w);if(!(I>0))return;let R=v(l-_[0],c-_[1]),N=r.inner(w,R),U=r.inner(R,R)+N*N-(I*pi(p,R)-N)**2;if(U<=T*T)return{g:I,type:b,r:a,projected:U/(T*T)}}if(e<118){let _=f(257),T=f(0),b=f(256),x=(b[0]-T[0])*.5,w=(b[1]-T[1])*.5,I=x*x+w*w,R=Math.max(1,Math.sqrt(I)/El),N=1-(.51+.49/Math.sqrt(R))**2/(R*R),U=((l-_[0])*x+(c-_[1])*w)/I*N;return g([_[0]+U*x,_[1]+U*w,_[2],_[3]],El*(.51+.49/Math.sqrt(R))*Math.sqrt(Math.max(0,1-U*U)),"GIANT")}let m=_=>{let T=(u*s+258)*4+_;return n[T]*(1-d)+n[T+s*4]*d},y;function A(_,T=!1){if(_===63&&u>433||T&&e<h(_))return;let b=f(_),x=f(_+1),w=Math.hypot(b[0],b[1]),I=Math.hypot(x[0],x[1]);if(Math.min(w,I)>a+2||Math.max(w,I)<a-2||w<=1.6&&I<=1.6)return;let R=qt(x,b,-1),N=R[0]**2+R[1]**2,U=zt(((l-b[0])*R[0]+(c-b[1])*R[1])/Math.max(1e-18,N),0,1),P=qt(b,R,U),O=(w+(I-w)*U)/Math.max(1e-12,Math.hypot(P[0],P[1]));if(P[0]*=O,P[1]*=O,Math.abs(P[0]-l)>3||Math.abs(P[1]-c)>3)return;let G;if(T){let B=e-h(_)-U*(h(_+1)-h(_));if(B<0||B>37)return;G=.056+.95*(1-2**(-B*.146))}else{let B=Math.sqrt(N)/Math.max(1e-7,(h(_+1)-h(_))*El),j=Math.sqrt(Math.max(.001,1-(h(_)*(1-U)+h(_+1)*U)**2));G=El*(.51+.49/Math.sqrt(Math.max(1,B)))*(.57+.43*j)*(1+2.13*Math.log2(1+Math.min(6,(1-U)*m(_)+U*m(_+1))))}let H=g(P,G,T?"SHOCK":"STREAM");H&&(!y||H.projected<y.projected)&&(y=H)}if(e>=752)for(let _=408;_<417;_++)A(_,!0);for(let _=0;_<256;_++)A(_);return y}function zv(i,t){let e=je(i,t),n=Ge(t).isco,s=Math.sqrt(Math.max(e,n)),r=Math.sqrt(s**3*(s**3-3*s+2*t)),a=(s**3+t)/r,o=1/r,l=0;if(e<n){let u=(s**3-2*s+t)/r,d=(s**4-2*t*s+t*t)/r,h=u*(e*e+t*t)-t*d,f=e*e-2*e+t*t,p=(d-t*u)**2+e*e;l=-Math.sqrt(Math.max(0,h*h-f*p))/(e*e);let v=p/(h-e*e*l);a=u+2*v/e,o=(d-t*u+t*v)/(e*e)}let c=mi(i,t).l;return[c[0]*l-o*i[1],c[1]*l+o*i[0],0,a]}function kv(i,t,e=1/0,n=null,s=!0){let r=i.a,a=jn(r),o=Li(i.x,xi(i,t).p),{outer:l,isco:c}=Ge(r),u=0,d=i.r;for(let h=0;h<1400&&u<e;h++){let f=Math.min(.012*d,e-u),p=a(o,-f,f).Y;if(o[2]>0!=p[2]>0){let g=0,m=f;for(let _=0;_<25;_++){let T=(g+m)*.5;a(o,-T,T).Y[2]>0==o[2]>0?g=T:m=T}let y=a(o,-m,m).Y,A=je(y,r);if(n){let _=Hf(y,r,i.t-u-m,n);if(_)return{..._,time:u+m}}if(s&&A>=c*.98&&A<29.5){let _=zv(y,r),T=-1/pi(y.slice(3),_);if(T>0)return{g:T,r:A,time:u+m,type:"DISK"}}}let v=je(p,r);if(v>48&&v>d||Math.abs(v-l)<1e-7&&Math.abs(v-d)<1e-9)break;o=p,d=v,u+=f}return null}function Vf(i,t,e){let n=null,s=4*e;for(let o of i.lamps){let l=Ci(o.d,t);l<s&&(n=o,s=l)}if(n)return{type:"LANTERN "+(n.n??(n.previous?"\xB7 EARLY":n.index+1)),g:n.g};let{F:r}=i;if(i.disk||i.tidal){let o=kv(r,t,1/0,i.tidal,i.disk);if(o)return o}let a=Ji(r,t);return{type:a>0?"SKY":"NO SKY RAY",g:a}}var Gv={lab:"M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M7 14h10 M10 17h.1m4-1h.1",clocks:"M13 6A8 8 0 1 0 9 20 M9 7v5l2 2 M22 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M16 12v3l2 1",lock:"M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3",back:"M20 12H4 M11 5l-7 7 7 7",forward:"M4 12h16 M13 5l7 7-7 7",play:"M6 3.5 L20 12 6 20.5 Z",pause:"M6 4h3v16H6zM15 4h3v16h-3z",speaker:"M3 9v6h4l5 4V5L7 9H3z M16 8q4 4 0 8 M19 5q7 7 0 14",mute:"M3 9v6h4l5 4V5L7 9H3z M16 9l6 6m-6 0l6-6",full:"M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5",collapse:"M8 4v5H3m18 0h-5V4M8 20v-5H3m18 0h-5v5",close:"M5 5l14 14m0-14L5 19",burn:"M11.5 21C-1 19 8 11 7 8l2 2c1-2 5-6 4-8 7 5 10 17-1.5 19z M12 20c-3-1-3-4 1-7 2 3 2 5-1 7z",lamp:"M6 8h12l-3-3H9L6 8zM10 5a2 2 0 0 1 4 0 M7 8l-1 9h12l-1-9M6 20h12 M12 11v3",film:"M3 4h18v16H3z M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4",chapters:"M3 5h3v3H3z M3 11h3v3H3z M3 17h3v3H3z M10 6.5h11M10 12.5h11M10 18.5h11",sliders:"M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11 M8 4v4h4V4H8z M14 10v4h4v-4h-4z M6 16v4h4v-4H6z",sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19 M19 5l-1.5 1.5m-11 11L5 19 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",return:"M4 5v6h6 M5 11a8 8 0 1 1 1 6",compass:"M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M16.6 7.4l-2.7 6.5-6.5 2.7 2.7-6.5z",help:"M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.82q-1 .36-1 2.2 M12 17.3v.01",in:"M4 4l6 6M7 10h3V7 M20 20l-6-6m3 0h-3v3 M4 20l6-6m-3 0h3v3M20 4l-6 6m3 0h-3V7",out:"M10 10L4 4m0 5V4h5M14 14l6 6m0-5v5h-5M10 14l-6 6m0-5v5h5M14 10l6-6m0 5V4h-5",around:"M4 8a10 5 0 1 1 1 8M5 13l-.5 3.8L1 15 M12 5v14",points:"M4 11h.5m3-4h.5m3.6 5h.5m4-6h.5m2 6h.5M9 17h.5m6 1h.5",camera:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",link:"M8 10l-3 3a4.24 4.24 0 0 0 6 6l3-3 M16 14l3-3a4.24 4.24 0 0 0-6-6l-3 3M9 15l6-6"};function zh(i){return'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(["pause","play"].includes(i)?"currentColor":"none")+'" stroke="currentColor" stroke-width="'+(i==="points"?2.5:1.55)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+Gv[i]+'"/></svg>'}function Wf(){for(let i of document.querySelectorAll("[data-icon]"))i.innerHTML=zh(i.dataset.icon)}var lt=i=>document.getElementById(i),Re=i=>Array.from(document.querySelectorAll(i)),Pt=(i,t)=>{lt(i).textContent!==t&&(lt(i).textContent=t)},xe=(i,t)=>{lt(i).hidden===t&&(lt(i).hidden=!t)},Jn=(i,t)=>{i.getAttribute("aria-pressed")!==String(t)&&i.setAttribute("aria-pressed",String(t))};var Hv={dual:"Both cameras show lantern 8. The station receives a delayed, redshifted image.",alignment:"Each change rotates a lantern\u2019s whole trajectory. The images come from solving for the light that reaches you.",escape:"At maximum thrust, the ship can reach 99.95% of light speed relative to nearby free fall."},kh=i=>String(Math.floor(i/3600)).padStart(2,"0")+":"+dn(i%3600),Rl=i=>i<0?"\u2212":i>0?"+":"",qf=i=>i<5e-6?"0.00\xB0":i.toFixed(i<.01?5:i<1?3:2)+"\xB0",Vv=i=>i.map(([t,e],n)=>(n?"L":"M")+t.toFixed(2)+" "+e.toFixed(2)).join(" "),Cl=(i,t)=>lt(i).setAttribute("d",Vv(t)),Il=class{constructor(t){this.c=t;let e=this.v=t.v,n=r=>a=>{r(a),a.currentTarget.blur(),t.wake()};for(let r of Re("[data-trial]"))r.onclick=n(()=>t.run(r.dataset.trial,void 0,r.dataset.trial==="dual"));for(let r of Re("[data-clock]"))r.onclick=n(()=>{let a=+r.dataset.clock;this.seek(a,a===0)});this.buttons=[];for(let r=0;r<7;r++){let a=document.createElement("button");this.buttons.push(a),a.textContent=r+1,a.onclick=n(()=>{e.test.selected=r,this.alignSync()}),lt("lantern-picker").appendChild(a)}let s=r=>{e.test.adjust(e.test.selected,r),e.target(null,!0),this.alignSync(),t.wake()};lt("offset").oninput=r=>s(+r.target.value),lt("five").onclick=n(()=>s(5)),lt("zero").onclick=n(()=>{e.test.reset(),s(0)}),lt("meet").onclick=n(()=>this.seek(420,!1)),lt("approach").onclick=n(()=>this.seek(e.range[0],!0)),lt("sustain").onclick=n(()=>{e.mode!=="escape"||e.ended||(this.locked=!this.locked,this.locked&&this.ignite(),this.lockUI())}),lt("reset-engine").onclick=n(()=>t.run("escape",void 0,!1)),this.locked=!1}seek(t,e){let{c:n,v:s}=this;s.seek(t),s.target(null,!0),s.playing=e,n.app.last=null,n.audio.reset(),e&&!n.audio.muted&&n.audio.start().catch(()=>n.sound(!1))}ignite(){let{c:t,v:e}=this;e.mode==="escape"&&(e.playing||(t.audio.muted||t.audio.start().catch(()=>t.sound(!1)),e.playing=!0,t.app.last=null),t.wake())}stop(){this.locked=!1,this.c.burn=0;for(let t of["w","a","s","d","q","e"])this.c.keys.delete(t);this.lockUI()}lockUI(){Jn(lt("sustain"),this.locked),Pt("sustain-text",this.locked?"Cut power":"Max outward")}sync(){let{mode:t,aspect:e}=this.v,n=un(t),s=document.body;s.classList.toggle("trial",n),s.dataset.trial=n?t:"",s.classList.toggle("stacked",t==="dual"&&Kn(e)),xe("pair",t==="dual"),xe("flight",t==="escape"),xe("alignment",t==="alignment"),xe("trial-note",n),Pt("trial-desc",Hv[t]||""),Pt("normal-rate",t==="dual"?"1\xD7 \xB7 time lapse":"Real time"),Pt("trial-name",t==="dual"?"Two clocks \xB7 time lapse":_l[t]||""),Pt("burn-text",t==="escape"?"Hold thrust":"Thrust");for(let r of Re("[data-details]"))r.hidden=n&&r.dataset.details!==t;for(let r of Re("[data-trial]"))Jn(r,r.dataset.trial===t);lt("scrub").disabled=t==="escape",lt("scrub").setAttribute("aria-label",n?"Scrub the experiment":"Scrub the film"),Pt("label-option",t==="alignment"?"Number the lanterns":"Label lanterns and pulsar"),t==="alignment"&&this.alignSync(),this.lockUI()}resize(){let t=this.v,e=t.mode;if(!this.c.hidden)if(e==="alignment"){let n=document.querySelector("#alignment .instrument-strip").getBoundingClientRect().bottom,s=document.querySelector("#alignment .editor").getBoundingClientRect().top,r=parseFloat(getComputedStyle(document.documentElement).fontSize)*.72,a=s-n>236,o=s-(a?r*3.15:0);o>n+40&&(t.cutout={center:(n+o)*.5/innerHeight,room:(o-n)/innerHeight,top:n,bottom:o,font:r,ruler:a}),xe("angle-scale",a),lt("angle-scale").style.top=s-2.72*r+"px"}else if(e==="dual"){document.body.classList.toggle("stacked",Kn(t.aspect));let n=document.querySelector(".station .watch").getBoundingClientRect().bottom,s=document.querySelector(Kn(t.aspect)?"#dual-actions":".station .transmission").getBoundingClientRect().top,r=Kn(t.aspect)?innerHeight*.5:0;t.cutout={signal:Math.min(.5,Math.max(.38,((n+s)*.5-r)/(innerHeight-r)))}}else t.cutout=null}alignSync(){let{delta:t,selected:e}=this.v.test;for(let[s,r]of this.buttons.entries()){let a=Rl(t[s])+Math.abs(t[s]).toFixed(1)+"\xB0";r.title="Lantern "+(s+1)+" \xB7 "+a,r.setAttribute("aria-label",r.title),Jn(r,s===e),r.classList.toggle("shifted",!!t[s])}Pt("launch-label","Launch "+(e+1));let n=t[e];Pt("delta",Rl(n)+Math.abs(n).toFixed(1)+"\xB0"),lt("offset").value=n,lt("offset").setAttribute("aria-valuetext",n.toFixed(1)+" degrees"),lt("five").title="Rotate lantern "+(e+1)+" by five degrees"}diagram(t){let e=this.v,n=(r,a)=>[8+324*r/38.75,10+99*(8.65-a)/(8.65-1.6)];if(!this.signal){let r=[n(0,8.65)],a=[[0,n(0,8.65)]];for(let o=0;o<=Ml*2;o++){let l=wh(e.fall,e.tables.station,o/2);o<=2*ps&&r.push(n(l.lag,l.event.r)),a.push([l.lag,n(l.lag,l.emitted.r)])}this.signal=a,Cl("path-local",r)}let s=n(t.lag,t.emitted.r);Cl("path-signal",this.signal.filter(r=>r[0]<t.lag).map(r=>r[1]).concat([s])),lt("signal-dot").setAttribute("cx",s[0]),lt("signal-dot").setAttribute("cy",s[1])}clocks(t){let{v:e}=this,n=t.compare;document.body.classList.toggle("stacked",Kn(e.aspect));let s=n.ended?"Inner horizon":Math.abs(e.t-ms)<.06?"Outer horizon":e.t<ms?"Outside":"Inside";Pt("fall-time",kh(n.falling)),Pt("station-time",kh(n.station)),Pt("sent-time",kh(n.received)),Pt("fall-r","r = "+n.event.r.toFixed(3)+" \xB7 "+s),Pt("station-g",(100*n.light.g).toFixed(1)+"% of emitted frequency"),Pt("sent-r","r = "+n.emitted.r.toFixed(3)),xe("after-fall",n.ended),n.ended&&this.lag!==n.lag&&this.diagram(n),this.lag=n.lag;for(let r of Re("[data-clock]"))Jn(r,Math.abs(+r.dataset.clock-e.t)<.06)}flightReport(){let{test:t,fall:e,free:n}=this.v;if(this.finished===t)return;this.finished=t;let{baseline:s,trace:r,initial:a}=t,o=n.elapsed,l=([h,f])=>[5+348*h/Math.max(o,s),9+96*(a-f)/(a-e.marks.inner)],c=e.atRadius(a),u=Array.from({length:128},(h,f)=>{let p=f*s/127;return l([p,e.atTime(c.tau+p/kt).r])});Cl("flight-actual",r.map(l)),Cl("flight-free",u);let d=o-s;Pt("comparison","Flight "+dn(o,1)+" \xB7 Free fall "+dn(s,1)),Pt("end-line",Math.abs(d)<.05?"Your watch matched free fall.":"You "+(d>0?"gained ":"lost ")+Math.abs(d).toFixed(1)+" seconds. Peak speed "+(100*t.peak).toFixed(2)+"% of light speed.")}flight(t){let{v:e,c:n}=this,s=t.flight,r=e.test.firing&&e.playing;Pt("beta",(s.beta*100).toFixed(2)+"% c"),Pt("ship-r",t.F.r.toFixed(4)),Pt("cutoff",dn(Math.max(0,t.left),1)),Pt("radial-rate","dr/d\u03C4  "+Rl(s.dr)+(Math.abs(s.dr)/kt).toFixed(5)+" / s"),Pt("thrust-label",r?this.locked?"Max outward thrust":"Max thrust":e.playing?"Coasting":e.free.elapsed>0?"Paused":"Engine ready"),lt("inward").classList.toggle("hot",r),lt("speed-track").firstChild.style.transform="scaleX("+s.beta+")",e.ended&&((this.locked||n.burn)&&this.stop(),this.flightReport())}update(t){let{v:e}=this;if(e.mode==="dual"&&this.clocks(t),e.mode==="escape"&&this.flight(t),e.mode==="alignment"){if(e.cutout?.ruler){let n=.5*innerHeight/Math.tan(e.camera.fov*Ct/2),s=parseFloat(lt("angle-scale").style.top)-innerHeight*.5,r=Math.hypot(n,s),a=c=>2*r*Math.tan(.5*c*Ct),o=[60,30,15,10,5,2,1,.5,.25,.1,.05,.02,.01,.005].find(c=>a(c)<=Math.min(innerWidth*.23,165))??.005;lt("angle-scale").style.width=a(o)+"px";let l=o+"\xB0";lt("angle-scale").firstChild.textContent!==l&&(lt("angle-scale").firstChild.textContent=l)}Pt("gap",qf(t.angles.angle)),Pt("until",Math.abs(e.t-420)<.005?"00:00.00":Rl(e.t-420)+dn(e.t-420,2)),Pt("meeting-gap",qf(t.angles.meeting))}}};function Xf(i,t,e,n,s,r,a){let o=[];for(let u of i){let d=u.x*t,h=u.y*e,f=o.find(p=>Math.hypot(p.x-d,p.y-h)<r*.76);f?(f.ids.push(u.id),f.x+=(d-f.x)/f.ids.length,f.y+=(h-f.y)/f.ids.length,f.radius=Math.max(f.radius,Math.hypot(f.x-d,f.y-h))):o.push({x:d,y:h,ids:[u.id],radius:0})}let l=i.map(u=>({x:u.x*t,y:u.y*e,w:r*.72,h:r*.72})),c=[];for(let{x:u,y:d,ids:h,radius:f}of o){let v=h.length>2&&h.at(-1)-h[0]+1===h.length?h[0]+"\u2013"+h.at(-1):h.join("\xB7"),g=(v.length*.32+.45)*r,m=r*.85,y=1/0,A,_=u<t/2?-1:1;for(let I of[1.69,2.61,3.76,5.1,6.4])for(let R of[0,2,-2,-1,1,-3,3,4]){let N=R*Math.PI/4,U=_*Math.cos(N),P=Math.sin(N),O=r*I+f,G=u+(O+g*.64)*U,H=d+O*P,B={x:G,y:H,w:g+2,h:m+1},j=I+.17*Math.abs(R);if(j>=y||G-g<5||G+g>t-5||H-m<n+3||H+m>s-3||l.some(Q=>Math.abs(Q.x-G)<Q.w+g&&Math.abs(Q.y-H)<Q.h+m))continue;let W=G-u,X=H-d;i.some(Q=>{if(h.includes(Q.id))return!1;let ct=Q.x*t-u,Et=Q.y*e-d,Y=Math.max(0,Math.min(1,(ct*W+Et*X)/(W*W+X*X)));return Math.hypot(ct-Y*W,Et-Y*X)<r*.74})||(y=j,A=B)}if(!A)continue;l.push(A);let T=A.x-u,b=A.y-d,x=Math.hypot(T,b),w=Math.atan2(b,T);c.push({label:v,x:u,y:d,left:A.x,top:A.y,theta:w,length:x,active:h.includes(a)})}return c}function Yf(i){return i.map(t=>'<i style="left:'+t.x+"px;top:"+t.y+"px;width:"+t.length+"px;transform:rotate("+t.theta+'rad)"></i><b class="tag'+(t.active?" selected":"")+'" style="left:'+t.left+"px;top:"+t.top+'px"><span>'+t.label+"</span></b>").join("")}var Pl=(i,t,e)=>{lt(i).dataset.current!==t&&(lt(i).dataset.current=t,lt(i).innerHTML=zh(t),e&&(lt(i).title=e,lt(i).setAttribute("aria-label",e)))},Wv=(i,t)=>{i.style.width=t*100+"%"},xs=(i,t)=>"<div><span>"+i+"</span>"+t+"</div>",jf={experiments:"Experiments",about:"About the fall",help:"Controls",instruments:"Lab",chapters:"Chapters"},Ll=class{constructor(t){this.app=t,this.v=t.v,this.audio=t.audio,Wf(),this.panel=null,this.tab="observe",this.pointers=new Map,this.mouse={x:.5,y:.5},this.keys=new Set,this.pad={},this.activeAt=performance.now(),this.probe=!1,this.labels=!1,this.stats=!1,this.hidden=!1,this.burn=0,this.touch=!1;let e=this.v;this.trials=new Il(this),e.comfort=matchMedia("(prefers-reduced-motion: reduce)").matches,lt("comfort").checked=e.comfort;let n=(a,o)=>lt(a).addEventListener("click",l=>{this.wake(),o(l),l.currentTarget.blur()}),s=(a,o)=>lt(a).addEventListener("input",l=>{o(l.target.value),this.wake()});n("short",()=>this.run("crossing")),n("long",()=>this.run("film")),n("menu",()=>this.home()),n("explore",()=>{this.run("crossing",420,!1),e.look=Vt(0,0,103),e.readout=!0,this.note("Drag to look around. Open Lab to fly.")}),n("exit-film",()=>this.home()),n("again",()=>{e.mode==="escape"?this.run("escape",void 0,!1):e.free||e.mode==="lab"?this.rejoin():this.run(e.mode,e.range[0])}),n("more",()=>{e.free||e.mode==="lab"||e.special?this.rejoin():e.mode==="crossing"?this.run("film",480):this.run("crossing")}),n("audible",()=>this.sound(!0)),n("silent",()=>this.sound(!1)),n("play",()=>this.toggle()),n("full",()=>this.fullscreen()),n("light",()=>this.change("trueLight")),n("sound",()=>this.sound(this.audio.muted)),n("close",()=>this.open(null)),n("rejoin",()=>this.rejoin()),n("face-out",()=>{e.view("out"),this.wake()}),n("drop",()=>this.drop()),n("follow",()=>e.target());for(let a of Re("[data-giant]"))a.onclick=()=>this.beginGiant();for(let a of Re("[data-return]"))a.onclick=()=>this.rejoin();for(let a of Re("[data-tidal-time]"))a.onclick=()=>this.run("tide",+a.dataset.tidalTime);n("escape",()=>this.escape()),n("reset-fly",()=>this.rejoin()),n("image",()=>this.save()),n("link",()=>this.copyLink()),n("cross",()=>{e.setRadius(e.fall.marks.outer),this.sync(),this.note("Outer horizon")}),n("calibrate",()=>{e.setSpin(pe),e.setMass(Yi),this.sync()});for(let a of Re("[data-open]"))a.onclick=()=>this.open(this.panel===a.dataset.open?null:a.dataset.open);for(let a of Re("[data-tab]"))a.onclick=()=>this.tabTo(a.dataset.tab);for(let a of Re("[data-view]"))a.onclick=()=>{e.view(a.dataset.view),a.blur(),this.wake()};for(let a of Re("[data-bind]"))a.onchange=()=>this.change(a.dataset.bind,a.checked);for(let a of Re("[data-frame]"))a.onclick=()=>this.travel(a.dataset.frame);for(let a of Re("[data-burn]")){let o=()=>{e.ended||!e.inFlight||(e.mode==="escape"&&(this.trials.stop(),this.trials.ignite()),this.burn=a.dataset.burn==="forward"?1:-1,e.playing=!0)};a.onpointerdown=l=>{a.setPointerCapture(l.pointerId),o()},a.onpointerup=a.onlostpointercapture=a.onpointercancel=a.onblur=()=>{this.burn=0},a.onkeydown=l=>{(l.key===" "||l.key==="Enter")&&!l.repeat&&(l.preventDefault(),o())},a.onkeyup=l=>{(l.key===" "||l.key==="Enter")&&(this.burn=0)}}s("quality",a=>{t.quality=a,t.rescale()}),s("rate",a=>{e.speed=+a}),s("radius",a=>{e.setRadius(this.minR()*(54/this.minR())**a),this.sync()}),s("mass",a=>{e.setMass(Yi*10**a),this.sync()}),s("spin",a=>{Pt("spin-val",(+a).toFixed(2))}),lt("spin").onchange=()=>{try{e.setSpin(+lt("spin").value),this.sync()}catch{e.setSpin(pe),this.sync(),this.note("Could not find the light path for this spin.")}},s("thrust",a=>{e.engine=+a,this.sync()}),s("probe",()=>{this.probe=lt("probe").checked,this.sync()}),s("labels",()=>{this.labels=lt("labels").checked});for(let[a,o]of["music","air","events"].entries())s(o,l=>{this.audio.levels[a]=+l});let r=lt("scrub");r.onpointerdown=a=>{this.seeking=!0,r.setPointerCapture(a.pointerId)},r.onpointerup=r.onlostpointercapture=r.onpointercancel=()=>{this.seeking=!1,r.blur(),this.wake()},r.onpointermove=a=>{let o=r.getBoundingClientRect(),l=zt((a.clientX-o.left)/o.width,0,1),[c,u]=e.range;lt("scrub-label").style.left=zt(l,.04,.96)*100+"%",Pt("scrub-label",e.mode==="lab"?dn((u-e.scrubTime(l))*e.scale)+" left":dn(l*(u-c)))},s("scrub",a=>{let[o,l]=e.range;e.seek(e.scrubTime(+a)),this.audio.reset(),this.app.renderNow=!0}),this.input(),this.makeBookmarks(),this.sync()}get title(){return this.app.title}minR(){return Math.max(.05,this.v.fall.marks.inner+1e-4)}note(t){Pt("notice",t),lt("notice").classList.add("show"),clearTimeout(this.messageTimer),this.messageTimer=setTimeout(()=>lt("notice").classList.remove("show"),2500)}wake(){this.activeAt=performance.now(),this.hidden=!1,document.body.classList.remove("quiet"),this.app.renderNow=!0}run(t,e,n=!0){clearTimeout(this.messageTimer),lt("notice").classList.remove("show"),this.v.special||(this.returnTitle=this.app.title,this.returnLabels=this.labels),t==="alignment"&&this.v.mode!==t&&(this.labels=lt("labels").checked=!0),this.v.mode==="alignment"&&t!=="alignment"&&(this.labels=lt("labels").checked=!!this.returnLabels),this.trials.stop(),un(t)&&this.tabTo("observe"),this.audio.muted||this.audio.start().catch(()=>this.sound(!1)),this.wake(),this.open(null),this.app.title=!1,document.body.classList.remove("title"),this.v.start(t,e),this.v.playing=n,this.v.updateLook(0),this.audio.reset(),this.app.last=null,this.sync(),this.app.renderNow=!0,this.app.rescale(),this.v.updateLook(0),lt("sky").focus({preventScroll:!0})}async beginGiant(){let{v:t,app:e}=this;if(e.frozen||t.mode==="tide")return;this.audio.muted||this.audio.start().catch(()=>this.sound(!1)),this.open(null),this.audio.update(0,!1,0,1),this.keys.clear(),this.burn=0;let n=t.playing;e.frozen=!0,lt("stage").inert=!0,Pt("star-progress","Releasing the star"),xe("preparing",!0);try{await e.prepareGiant(),Pt("star-progress","Tracing the debris"),await new Promise(s=>requestAnimationFrame(()=>requestAnimationFrame(s))),this.run("tide",0,!1),e.draw(t.scene()),e.flush(),t.playing=!0}catch(s){t.mode==="tide"&&t.closeEncounter(),t.playing=n,this.note("The stellar model could not load. Try again."),e.giantReady=null,console.warn(s)}finally{lt("stage").inert=!1,xe("preparing",!1),this.sync(),e.frozen=!1,e.last=null,this.wake(),lt("sky").focus({preventScroll:!0})}}home(){this.open(null),this.trials.stop(),this.v.mode==="alignment"&&(this.labels=lt("labels").checked=!!this.returnLabels),this.v.special&&this.v.closeEncounter(),this.v.playing=this.v.ended=!1,this.sync(),this.audio.update(0,!1,0,1),this.app.title=!0,document.body.classList.add("title"),this.wake(),xe("finish",!1),this.app.rescale()}rejoin(){this.open(null);let t=this.v;if(t.special){if(this.trials.stop(),t.mode==="alignment"&&(this.labels=lt("labels").checked=!!this.returnLabels),this.returnTitle&&un(t.mode)){this.home();return}t.closeEncounter(),this.audio.reset(),this.app.last=null,this.sync(),this.wake();return}if(t.mode==="lab"){let e=zt(t.t,360,659.98),n=t.camera,s=t.anchor;this.run(s?.mode??(e<=480?"crossing":"film"),s?.t??e,s?.playing??t.playing),s&&(t.speed=s.speed),t.camera=n}t.release(),this.sync(),this.wake()}toggle(){if(this.title){this.run("crossing");return}if(this.v.ended){this.v.mode==="escape"?this.run("escape",void 0,!1):this.v.free||this.v.mode==="lab"?this.rejoin():this.run(this.v.mode,this.v.range[0]);return}this.v.playing=!this.v.playing,!this.v.playing&&this.v.mode==="escape"&&this.trials.stop(),!this.audio.muted&&this.v.playing&&this.audio.start().catch(()=>this.sound(!1)),this.wake()}sound(t){this.audio.muted=!t,t&&!this.title&&this.audio.start().catch(()=>this.sound(!1)),this.sync()}fullscreen(){let t=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();t?t.catch(()=>this.note("Use the browser\u2019s fullscreen command.")):this.note("Use the browser\u2019s fullscreen command.")}change(t,e=!this.v[t]){this.v[t]=e,t==="comfort"&&!this.v.look&&this.v.target(),this.sync(),this.wake(),t==="trueLight"&&this.note(e?"True Light \xB7 fixed exposure":"Film light \xB7 adaptive exposure")}travel(t){try{this.v.fork(t),this.v.readout=!0,this.v.playing=!0,this.sync(),this.open(null),this.note({fall:"Free fall",orbit:"Circular orbit",hover:"Hover \xB7 zero angular momentum",ship:"Hold W or Thrust to fire the engine"}[t])}catch(e){this.note(e.message)}}escape(){this.run("escape",void 0,!1)}drop(){try{let t=this.v.addDrop();this.open(null),this.v.target(Vt(0,0,74)),this.note("Lantern "+t+" released")}catch(t){this.note(t.message)}}open(t){t&&this.v.mode==="escape"&&(this.trials.stop(),this.v.playing=!1),this.wake(),this.panel=t,xe("panel",!!t);for(let e in jf)xe(e,e===t);t&&(Pt("panel-heading",jf[t]),lt("panel").scrollTop=0,this.tabTo(this.tab),this.sync(),lt("close").focus({preventScroll:!0})),lt("panel").inert=!t}tabTo(t){this.tab=t;for(let e of Re("[data-tab]")){let n=e.dataset.tab===t;xe(e.dataset.tab,n),Jn(e,n)}this.sync()}sync(){let t=this.v;this.trials.sync();for(let s of Re("[data-bind]"))s.checked=!!t[s.dataset.bind];for(let s of Re("[data-frame]"))Jn(s,t.free?.mode===s.dataset.frame);Jn(lt("light"),t.trueLight),Jn(lt("audible"),!this.audio.muted),Jn(lt("silent"),this.audio.muted),Pl("sound",this.audio.muted?"mute":"speaker",this.audio.muted?"Enable sound (M)":"Mute (M)"),Pl("full",document.fullscreenElement?"collapse":"full","Fullscreen (F)");let e=t.mode==="tide";document.body.classList.toggle("stellar",e),Pt("return-text",t.special?"Leave experiment":"Rejoin film"),lt("rejoin").title=t.special?"Leave experiment (R)":"Rejoin the film (R)",lt("glow").disabled=t.trueLight,lt("thrust").value=t.engine,lt("spin").value=t.spin,lt("mass").value=Math.log10(t.scale),lt("rate").value=String(t.speed).replace(/^0\./,"."),lt("quality").value=this.app.quality,Pt("spin-val",t.spin.toFixed(2)),Pt("power",t.engine.toFixed(2)+"\xD7"),Pt("mass-val",t.mass.toFixed(2)+" M\u2609 \xD7 10\u2076");let n=t.mode+"-"+t.spin;if(this.marks!==n){this.marks=n;let[s,r]=t.range,a=t.mode==="dual"?[ms,ps,79]:t.mode==="escape"?[]:e?[38,78,103]:t.mode==="crossing"?[420]:t.mode==="film"?gs.slice(1):[420];lt("divisions").innerHTML=a.map(o=>'<span style="left:'+100*t.fraction(o)+'%"></span>').join("")}if(this.panel==="chapters"){Pt("link-label",t.free?"Copy link to departure":"Copy link to this view");for(let s of Re("[data-chapter]"))s.classList.toggle("current",!t.special&&+s.dataset.chapter===Bh(t.t))}}makeBookmarks(){lt("jump").innerHTML=gs.map((e,n)=>'<button data-chapter="'+n+'"><small>'+dn(e)+"</small>"+Oh[n]+"</button>").join("");for(let e of Re("[data-chapter]"))e.onclick=()=>this.run("film",gs[+e.dataset.chapter]);let t=[["Outer horizon",420,"in"],["The Seven",374,"seven"],["Lantern glass",409,Vt(-86,4,20)],["Stamped 8",432,"plate"],["Pulsar",420,"out"],["Blue rim",446,"rim"],["Disk off",420,"in"],["Star cluster",420,Vt(-108,11,15)],["Bent star",28],["The far side",116],["Warm magnesium",420,Vt(184,1.7,29)],["Carbon violet",654,Vt(180,2,58)],["The last light",674],["At release",290],["Binary stars",420,Vt(154.12,9.35,11)],["Dust lanes",463,Vt(217.095,12.515,19)],["Stellar eclipse",56,Vt(172.865,14.765,6)],["Supernova",65.25,Vt(192.829,4.482,12)],["Galaxy jets",66,Vt(203.609,15.257,17)],["Second pair",420,Vt(122.377,-7.986,5)],["Afterglow",420,Vt(166.705,-8.256,7)],["Last ember",686],["Magnetic loops",171],["The return",713],["Disk underside",610.5838351137936,Vt(-126.4508406445384,-48.45782651757175,66)],["Fifth image",420,Vt(-10.759842079032298,10.437476799841626,.12),8]];for(let[e,n,s,r]of t){let a=document.createElement("button");a.textContent=e,a.onclick=()=>{let o=this.v;this.run(n>=360&&n<=480?"crossing":"film",n,!1),r!=null&&o.setRadius(r),o.disk=e!=="Disk off",typeof s=="string"?o.view(s):s&&o.target(s,r!=null),this.sync()},lt("bookmarks").append(a)}}save(){this.app.captureFrame().then(t=>{let e=document.createElement("a"),n=URL.createObjectURL(t);e.href=n,e.download="Event-Horizon-"+this.v.t.toFixed(2)+".png",e.click(),setTimeout(()=>URL.revokeObjectURL(n),15e3),this.note("Frame saved")})}async copyLink(){let t=new URL(location.pathname,location.href),e=this.v,n=e.free?.departure,s=n?.camera??e.camera;t.searchParams.set("mode",e.mode),t.searchParams.set("t",e.t.toFixed(3)),e.mode==="alignment"&&(t.searchParams.set("angles",e.test.delta.join(",")),t.searchParams.set("lamp",String(e.test.selected+1))),(!un(e.mode)||e.look)&&t.searchParams.set("view",[s.yaw/Ct,s.pitch/Ct,s.fov,s.roll/Ct].map(r=>r.toFixed(s.fov<1?8:4)).join(",")),e.trueLight&&t.searchParams.set("light","true"),e.mode==="tide"?e.disk&&t.searchParams.set("disk","on"):e.disk||t.searchParams.set("disk","off"),e.grid&&t.searchParams.set("grid","on"),e.glow||t.searchParams.set("glow","off"),e.mode==="lab"&&(t.searchParams.set("r",(n?.r??e.scene().F.r).toFixed(7)),t.searchParams.set("spin",e.spin)),!e.special&&e.mass!==Yi&&t.searchParams.set("mass",e.mass);try{await navigator.clipboard.writeText(t.href),this.note(n?"Departure copied. Flight and drops stay local.":"View link copied")}catch{window.prompt("Copy this link",t.href)}}input(){let t=lt("sky"),e=this.v,n=()=>{let[r,a]=this.pointers.values();return a?{x:(r.x+a.x)/2,y:(r.y+a.y)/2,r:Math.hypot(r.x-a.x,r.y-a.y)}:{...r,r:0}};t.onpointerdown=r=>{if(this.panel){this.open(null);return}this.title||(this.mouse={x:r.clientX/innerWidth,y:r.clientY/innerHeight},t.setPointerCapture(r.pointerId),this.touch=r.pointerType==="touch",this.pointers.set(r.pointerId,{x:r.clientX,y:r.clientY}),this.lastPointer=n(),this.wake())},document.addEventListener("pointermove",r=>{if(this.mouse.x=r.clientX/innerWidth,this.mouse.y=r.clientY/innerHeight,this.hidden?this.pointers.size&&(this.app.renderNow=!0):this.wake(),!this.pointers.has(r.pointerId))return;this.pointers.set(r.pointerId,{x:r.clientX,y:r.clientY});let a=n(),o=this.lastPointer,l=Math.tan(.5*e.camera.fov*Ct)*2/innerHeight*(e.mode==="dual"&&Kn(e.aspect)?2:1);e.move((o.x-a.x)*l,(a.y-o.y)*l,a.r>2&&o.r>2?o.r/a.r:1),this.lastPointer=a}),t.onpointerup=t.onlostpointercapture=t.onpointercancel=r=>{this.pointers.delete(r.pointerId),this.pointers.size&&(this.lastPointer=n())},t.addEventListener("wheel",r=>{this.title||(r.preventDefault(),e.move(0,0,Math.exp(zt(r.deltaY,-200,200)*.00145)),this.wake())},{passive:!1}),t.ondblclick=()=>this.fullscreen(),document.addEventListener("fullscreenchange",()=>this.sync()),document.addEventListener("keydown",r=>{let a=r.key.toLowerCase();if(!this.app.ready||this.app.frozen||r.metaKey||r.altKey||r.ctrlKey)return;if(a==="escape"){this.panel?this.open(null):un(e.mode)?this.rejoin():e.ended?this.home():this.title||this.wake();return}if(/^(select|input)$/i.test(r.target.tagName)&&(a.startsWith("arrow")||["home","end","pageup","pagedown"].includes(a))||a===" "&&(r.target.tagName==="BUTTON"&&r.target.matches(":focus-visible")||r.target.type==="checkbox"))return;if([" ","arrowleft","arrowright","arrowup","arrowdown"].includes(a)&&r.preventDefault(),a==="h"&&!this.title&&!r.repeat){this.hidden=!this.hidden,this.hidden?this.activeAt=0:this.wake();return}if(this.wake(),this.keys.add(a),r.repeat&&![".",","].includes(a)||(a==="x"&&this.open(this.panel==="experiments"?null:"experiments"),a==="?"&&this.open(this.panel==="help"?null:"help"),a==="f"&&this.fullscreen(),a==="m"&&this.sound(this.audio.muted),a===" "&&this.toggle(),this.title||e.ended&&!un(e.mode)))return;let o={1:"in",2:"around",3:"out",4:"lamp",5:"seven",6:"rim"};if(o[a]&&e.view(o[a]),a==="r"){this.rejoin();return}a==="l"&&this.change("trueLight"),a==="g"&&this.change("grid"),a==="b"&&this.change("glow"),a==="i"&&this.change("readout"),a==="k"&&(lt("labels").checked=this.labels=!this.labels),a==="t"&&this.open(this.panel==="instruments"?null:"instruments"),a==="c"&&this.open(this.panel==="chapters"?null:"chapters"),a==="n"&&this.save(),a==="j"&&this.drop(),a==="`"&&(this.stats=!this.stats),e.mode!=="escape"&&(a===","||a===".")&&(e.playing=!1,e.seek(e.t+(a==="."?.01:-.01)))}),document.addEventListener("keyup",r=>this.keys.delete(r.key.toLowerCase()));let s=()=>{this.keys.clear(),this.pointers.clear(),this.trials.stop(),e.mode==="escape"&&(e.playing=!1,this.app.renderNow=!0)};window.addEventListener("blur",s),document.addEventListener("visibilitychange",()=>{document.hidden&&s()}),t.addEventListener("webglcontextlost",s)}inputStep(t){let e=this.v,n=this.keys,s=v=>Number(n.has(v)),r=navigator.getGamepads?.()?.find?.(Boolean);r||(this.pad={});let a=0,o=0,l=0,c=0,u=0;if(r){let v=m=>{let y=r.buttons[m]?.pressed,A=y&&!this.pad[m];return this.pad[m]=y,A},g=m=>Math.abs(r.axes[m])>.16?r.axes[m]:0;if(v(0)&&this.toggle(),!this.title){v(1)&&this.rejoin();for(let[m,y]of[[12,"in"],[13,"out"],[14,"around"],[15,"lamp"]])v(m)&&e.view(y);a=g(2),o=g(3),l=g(0),c=g(1),u=(r.buttons[6]?.value||0)-(r.buttons[7]?.value||0)}}if(this.title)return;let d=e.camera.fov*Ct*t*(e.comfort?.42:.93),h=s("arrowright")-s("arrowleft")+a,f=s("arrowup")-s("arrowdown")-o;if(u+=s("-")-s("="),(h||f||u)&&(e.move(h*d,f*d,Math.exp(t*u)),this.wake()),e.mode==="escape"&&this.panel)return;if(e.mode==="escape"&&this.trials.locked&&e.playing&&!e.ended)return Mf;let p=[s("d")-s("a")+l,s("e")-s("q"),s("w")-s("s")+this.burn-c];if(p.some(Boolean)&&e.inFlight&&!e.ended)return e.playing||this.trials.ignite(),e.playing||(e.playing=!0),this.wake(),ke(p.reduce((v,g,m)=>qt(v,Qs(e.camera)[m],g),[0,0,0]))}update(t,e){let n=this.v,s=t.F,r=n.camera;if(this.title)return;this.marks!==n.mode+"-"+n.spin&&this.sync();let a=un(n.mode),o=!this.panel&&(this.hidden||!a&&(n.playing||t.fade>.1)&&!this.pointers.size&&!this.seeking&&e-this.activeAt>(n.playing?this.touch?3500:3e3:5500));document.body.classList.toggle("quiet",o),xe("hud",!a&&(n.readout||this.probe)),a&&this.trials.update(t);let l=n.mode==="tide";xe("return-row",!a&&(l||!!n.look||!!n.free||n.mode==="lab")),xe("drive",!!n.inFlight&&!this.panel);let c=n.ended&&(!a||n.mode==="escape");xe("finish",c),xe("flight-log",c&&n.mode==="escape"),c&&n.mode==="escape"?(Pt("end-title","Inner horizon"),Pt("more","Leave experiment"),xe("again",!0)):c&&(Pt("end-title",l?"Tidal disruption":n.free?"End of flight":n.mode==="crossing"?"One minute inside":n.mode==="lab"?"Inner horizon":"From the Station"),Pt("end-line",n.free?"Your film is still waiting.":n.mode==="crossing"?"Three minutes remain on your watch.":""),Pt("more",l?"Leave experiment":n.free||n.mode==="lab"?"Rejoin film":n.mode==="crossing"?"Continue the fall":"Watch the crossing"),xe("again",!n.free&&n.mode!=="lab"));let[u,d]=n.range;this.seeking||(lt("scrub").value=n.progress),lt("scrub").setAttribute("aria-valuetext",dn(n.t-u)),Wv(lt("elapsed"),n.progress),Pt("clock",dn(n.mode==="escape"?n.free.elapsed:n.mode==="lab"?Math.max(0,(d-n.t)*n.scale):n.t-u)),Pt("length",n.mode==="escape"?" aboard":n.mode==="lab"?" left":" / "+dn(d-u)),Pt("chapter-title",a?_l[n.mode]:l?zf(n.t):n.mode==="film"?Oh[Bh(n.t)]:n.mode==="lab"?"Free look":"The crossing"),n.ended&&a?Pl("play","return","Replay (Space)"):Pl("play",n.playing?"pause":"play",n.playing?"Pause (Space)":"Play (Space)");let h=[l?"GIANT  \xB7  "+t.hours.toFixed(1)+" h":"",n.trueLight?"TRUE LIGHT":"",n.free?{ship:"ENGINE",orbit:"ORBIT",hover:"HOVER",fall:"FREE FALL"}[n.free.mode]:"",n.speed!==1?n.speed+"\xD7":""].filter(Boolean).join("   \xB7   ");xe("status-line",!a&&!!h),Pt("status-line",h);let f=ch(r,n.aspect);if(xe("crosshair",!a&&this.probe&&!this.panel),!a&&(n.readout||this.probe)){Pt("read-r",s.r.toFixed(4));let v=t.behind,g="LIGHT FROM BEHIND";if(this.probe){let{x:y,y:A}=this.mouse,[_,T,b]=f.basis,x=ke(qt(qt(b,_,(2*y-1)*f.sx),T,(1-2*A)*f.sy)),w=this.app.gpu.lamp;if(t.companion!==!1&&w.visible(r,n.aspect,t.companionYaw)&&w.covers(x))v=1,g="LOCAL SURFACE";else{let I=Vf(t,x,2*f.sy/innerHeight);v=I.g,g=I.type}lt("crosshair").style.left=y*100+"%",lt("crosshair").style.top=A*100+"%"}Pt("read-g",v>0?v.toFixed(this.probe?5:3)+"\xD7":"\u2014"),Pt("g-label",g);let m=t.left;Pt("read-time",Number.isFinite(m)?dn(Math.max(0,m),1):"\u2014"),Pt("clock-label",n.inFlight?"COAST TO INNER":t.clock||"TO INNER HORIZON")}let p=t.lamps.filter(v=>v.n||this.labels).map(v=>({...v,name:v.n??(v.previous?"EARLY":v.index+1)}));if(this.labels&&!n.ended&&!a){let v=ds(s,Dn,this.starSeed??[Math.PI,0],.036);v?(this.starSeed=v.seed,p.push({d:v.d,name:"PULSAR",star:!0})):this.starSeed=null}if(xe("marker",p.length>0),p.length){let[v,g,m]=f.basis,y=[],A=[];for(let _ of p){let T=Gt(m,_.d);if(T<=0)continue;let b=.5*(1+Gt(_.d,v)/(T*f.sx)),x=.5*(1-Gt(_.d,g)/(T*f.sy));if(b<0||b>1||x<0||x>1)continue;if(n.mode==="alignment"){A.push({x:b,y:x,id:_.index+1});continue}let w=y.find(I=>!_.star&&Math.abs(I.x-b)*innerWidth<41&&Math.abs(I.y-x)*innerHeight<30);w?(w.x+=(b-w.x)/(w.names.length+1),w.y+=(x-w.y)/(w.names.length+1),w.names.push(_.name)):y.push({x:b,y:x,names:[_.name]})}if(n.mode==="alignment"){let _=n.cutout,T=Yf(Xf(A,innerWidth,innerHeight,_?.top??0,_?.bottom??innerHeight,_?.font??11,n.test.selected+1));this.lastLabels!==T&&(lt("marker").innerHTML=T,this.lastLabels=T)}else this.lastLabels=null,lt("marker").innerHTML=y.map(_=>{let T=_.names.join("\xB7")==="1\xB72\xB73\xB74\xB75\xB76\xB77"?"1\u20137":_.names.join("\xB7");return'<b class="'+(_.x>.7?"flip":"")+'" style="left:'+100*_.x+"%;top:"+100*_.y+'%"><span>'+T+"</span></b>"}).join("")}if(this.panel==="instruments"){let{inner:v,outer:g,isco:m}=n.fall.marks;lt("radius").value=zt(Math.log(s.r/this.minR())/Math.log(54/this.minR()),0,1),Pt("radius-val",s.r.toFixed(4));let y=1.47662504*n.mass*1e6,A=2*.002*299792.458**2/(s.r**3*y**2)*1e3;lt("measurements").innerHTML=xs("Outer \xB7 inner",g.toFixed(3)+" \xB7 "+v.toFixed(3))+xs("Stable orbit",m.toFixed(3))+xs("GM/c\xB3",(kt*n.scale).toFixed(2)+" s")+xs("Outer radius",(y*g/1e6).toFixed(1)+" M km")+xs("Tide over 2 m \u2248",A.toExponential(2)+" m/s\xB2"),lt("travel-stat").innerHTML=xs("Radius",s.r.toFixed(4))+xs("Region",s.r<g?"Inside":"Exterior"),Pt("travel-help",s.r<g?"Every future direction leads inward. Turn to face out and hold Thrust. The watch estimates remaining coast time.":"Hover holds your radius while frame dragging carries you around. Orbit starts at the innermost stable circular orbit. Select Engine for free flight.")}xe("diagnostics",this.stats),this.stats&&Pt("diagnostics",this.app.diagnostics())}};var qv=[8,8,12,12,6,.75,.25],Xv=[[38,45,50,53,64],[34,41,50,57,60],[36,43,50,55,64],[31,43,50,58,62],[38,45,52,53,60],[41,48,53,57,67],[34,46,50,53,60],[33,45,52,55,62]],Yv=[0,2,1,0,3,2,6,7,0,1,2,4,5,2,6,7,3,4,1,5,0,6,3,7,4,0,2,1,4,3,6,0,0,2,3,4,7,4,0,0,0,0,1,3,2,6,4,0,1,3,6,4,2,4,0,1,6,0,3,1,4,7,0,0,0,0,0,2,1,3,4,0],Zf=[74,69,76,77,64,65,72,67,69,62,64,69,65,62,57,62],jv=i=>Math.pow(2,i/12),$i=i=>(i=zt(i,0,1),i*i*(3-2*i));function Zv(i,t){for(let e=1;e<t.length;e++){if(i>t[e][0])continue;let[n,s]=t[e-1],[r,a]=t[e];return s+(a-s)*$i((i-n)/(r-n))}return t.at(-1)[1]}function Kv(){let i=[],t=(e,n,s,r,a,o,l,c)=>i.push({start:e,length:n,instrument:s,amp:a,p:o,attack:l,release:c,rate:jv(r-[45,50,0,0,69][s])});for(let e=0;e<72;e++){let n=e*10,s=Xv[Yv[e]];if(!(n>=390&&n<430||n===650)){for(let r=0;r<5;r++){let a=[-.16,.25,-.44,.56,.18][r]*(e%3===1?-1:1),o=e>3&&e<33&&r>=2&&r<=3||e>44&&e<61&&r===2,l=[.2,.127,.103,.067,.044][r];t(n+r*.39,15.7-r*.28,o?1:0,s[r],l,a,4.3+r*.39,6.7)}if(e%4!==2&&e<63&&e!==38){let r=Zf[e%16];t(n+3.05,5.6,4,r,.057,-.37,.09,3.3),e%3===1&&t(n+6.9,6.7,4,r-5,.032,.58,.09,3.9)}}}t(384,53,0,50,.094,0,11,9),t(393,28,1,57,.024,-.19,10,13),t(425,26,1,50,.055,.27,9,11);for(let e=0;e<4;e++)t(670+e*10.4,7,4,Zf[e],.053,.24*Math.sin(e),.16,4);return i}var Kf=Kv();async function Jf(){let i=await fetch("./instrument.pcm");if(!i.ok)throw new Error("Instrument bank unavailable");let t=new Int16Array(await i.arrayBuffer());if(t.length!==24e3*47)throw new Error("Instrument bank incomplete");return t}var Dl=class{constructor(t){this.data=t,this.muted=!1,this.levels=[.87,.62,.72],this.tracks=new Map,this.events=new Set}async start(){if(!this.ctx){let t=this.ctx=new AudioContext({latencyHint:"interactive"});this.master=t.createGain(),this.master.gain.value=0,this.audioTap=t.createMediaStreamDestination();let e=t.createDynamicsCompressor();e.threshold.value=-7,e.ratio.value=5,e.attack.value=.006,e.release.value=.35,this.master.connect(e),e.connect(t.destination),e.connect(this.audioTap);let n=this.room=t.createConvolver(),s=t.sampleRate*3,r=t.createBuffer(2,s,t.sampleRate),a=322;for(let c=0;c<2;c++){let u=r.getChannelData(c);for(let d=0;d<s;d++)a=Math.imul(a,1664525)+1013904223>>>0,u[d]=(a/2147483648-1)*Math.exp(-6*d/s)*$i(d/700)}n.buffer=r;let o=this.wet=t.createGain();o.gain.value=.31,n.connect(o).connect(this.master),this.buses=this.levels.map(()=>{let c=t.createGain();return c.gain.value=0,c.connect(this.master),c.connect(n),c});let l=0;this.pcm=qv.map(c=>{let u=t.createBuffer(1,c*24e3,24e3),d=u.getChannelData(0);for(let h=0;h<d.length;h++)d[h]=this.data[l++]/32768;return u})}this.ctx.state!=="running"&&await this.ctx.resume()}voice(t,e,n,s,r,a=0,o=!1){let l=this.ctx,c=l.createBufferSource(),u=l.createGain(),d=l.createStereoPanner();c.buffer=this.pcm[t],c.loop=o,c.playbackRate.value=n,u.gain.value=r,d.pan.value=s,c.connect(u).connect(d).connect(this.buses[e]),c.start(0,(a%c.buffer.duration+c.buffer.duration)%c.buffer.duration);let h={src:c,gain:u};return e===2&&this.events.add(h),c.onended=()=>{this.events.delete(h),c.disconnect(),u.disconnect(),d.disconnect()},h}reset(){for(let{src:t,gain:e}of[...this.tracks.values(),...this.events])e.gain.setTargetAtTime(0,this.ctx.currentTime,.02),t.stop(this.ctx.currentTime+.12);if(this.events.clear(),this.tracks.clear(),this.wet){let t=this.ctx.currentTime;this.wet.gain.cancelScheduledValues(t),this.wet.gain.setTargetAtTime(0,t,.018),this.wet.gain.setTargetAtTime(.31,t+.4,.37)}this.lastBeacon=this.lastBeat=this.lastTick=void 0}update(t,e,n,s,r=!1,a){if(!this.ctx)return;let o=this.ctx.currentTime,l=!e||this.muted||r||t>=660&&t<661,c=t>=660&&t<=720?$i((720-t)/1.86):1;if(this.master.gain.setTargetAtTime(l?0:1.53*c,o,.023),l){(this.tracks.size||this.events.size)&&this.reset();return}Math.abs(t-(this.lastT??t))>.44&&this.reset(),this.lastT=t;let u=Zv(t,[[0,.19],[15,.6],[66,.95],[100,.82],[186,1.12],[254,.57],[308,.93],[358,.72],[385,.51],[409,.22],[419,.094],[422,.094],[447,.57],[511,.72],[573,.61],[622,.4],[649,.19],[659,0],[662,0],[676,.72],[686,.38],[691,.055],[696,.07],[704,.47],[713,.17],[718,0],[720,0]]),d=$i((Math.abs(t-420)-1.4)/17)*$i(Math.abs(t-660)/4)*(.055+.945*$i((Math.abs(t-692)-1.4)/7));this.buses[0].gain.setTargetAtTime(u*this.levels[0],o,.09),this.buses[1].gain.setTargetAtTime(.165*d*this.levels[1],o,.15),this.buses[2].gain.setTargetAtTime(this.levels[2],o,.07),this.tracks.has(-1)||(this.tracks.set(-1,this.voice(2,1,1,-.84,1,t,!0)),this.tracks.set(-2,this.voice(3,1,1,.84,1,t,!0)));for(let v=0;v<Kf.length;v++){let g=Kf[v],m=t-g.start,y=this.tracks.get(v);if(m<0||m>g.length){y&&(y.gain.gain.setTargetAtTime(0,o,.03),y.src.stop(o+.13),this.tracks.delete(v));continue}y||(y=this.voice(g.instrument,0,g.rate,g.p,0,m*g.rate,g.instrument<2),this.tracks.set(v,y)),y.gain.gain.setTargetAtTime(g.amp*$i(m/g.attack)*$i((g.length-m)/g.release),o,.03)}let h=Math.floor(n),f=Math.floor(t*1.02);this.lastBeat!==void 0&&h!==this.lastBeat&&d>.01&&this.voice(5,2,zt(s,.03,18),.11,.114*d),this.lastTick!==void 0&&f!==this.lastTick&&Math.abs(t-420)>.6&&t<660&&this.voice(6,2,.88,-.28,.011*(1-.6*d));let p=a==null?null:Math.floor(a);p!=null&&this.lastBeacon!=null&&p!==this.lastBeacon&&this.voice(6,2,.63,.38,.052),this.lastBeacon=p,this.lastBeat=h,this.lastTick=f}};var Se=new URLSearchParams(location.search),$f=Se.has("inspect"),vs=document.getElementById("sky"),Gh=i=>{vs.inert=!1,document.body.classList.remove("loading","chart"),document.getElementById("failure-text").textContent=i.message||"WebGL 2 with hardware acceleration is required.",document.getElementById("failure").hidden=!1,console.error(i)},Hh=class{constructor(t,e,n,s){this.v=new Al(t,s),this.audio=new Dl(e),this.gpu=n,this.build=document.body.dataset.build,this.stats=[],this.title=!0,this.last=null,this.lost=!1,this.renderNow=!0,this.frozen=!1,this.quality="auto",this.factor=1,this.sample=[],this.lastRender=0,this.seconds=0,this.ready=!1,this.rows=t,this.controls=new Ll(this);let r=n.gl,a=r.getExtension("WEBGL_debug_renderer_info");this.device=a?r.getParameter(a.UNMASKED_RENDERER_WEBGL):"WebGL 2",this.constrained=/SwiftShader|llvmpipe|Adreno|Mali|Apple A/i.test(this.device)||window.innerWidth<630,this.factor=this.constrained?.78:1,this.rescale(),window.addEventListener("resize",()=>{this.rescale(),this.controls.wake()});let o=l=>{this.last=null,this.renderNow=!0,(document.hidden||l.type==="freeze"||l.type==="pagehide")&&this.audio.update(0,!1,0,1)};for(let l of["visibilitychange","freeze","resume"])document.addEventListener(l,o);for(let l of["pagehide","pageshow"])window.addEventListener(l,o);vs.addEventListener("webglcontextlost",l=>{l.preventDefault(),this.lost=!0,this.last=null,this.audio.update(0,!1,0,1)}),vs.addEventListener("webglcontextrestored",async()=>{try{await this.gpu.init(this.constrained),this.lost=!1,this.renderNow=!0,this.last=null}catch(l){Gh(l)}}),this.animate=this.animate.bind(this)}rescale(){let t=innerWidth/Math.max(1,innerHeight);this.v.aspect=t,this.controls.trials.resize();let e=this.quality,n={lite:640,hd:1080,ultra:2160,auto:this.constrained?780:1080}[e],s=e==="auto"?Math.min(devicePixelRatio,2)*this.factor:1,r=n*n*16/9,a=Math.round(Math.min(innerHeight*s,Math.sqrt(r/t),4096/t,2880));this.h=Math.max(2,a),this.w=Math.max(2,Math.round(a*t)),this.renderNow=!0,this.sample=[]}adapt(t){if(this.quality!=="auto"||this.title||!this.v.playing||this.controls.seeking)return;let e=this.sample;if(e.push(t),e.length<100)return;let n=e.sort((o,l)=>o-l),s=n[50],r=n[90];this.sample=[];let a=this.factor;(s>22||r>36)&&(this.factor=Math.max(.51,a-.11)),s<17.4&&r<19.3&&(this.factor=Math.min(1,a+.035)),a!==this.factor&&this.rescale()}config(){let e=!(this.v.mode==="lab"&&!this.v.playing&&this.v.camera.fov<=.2)&&(this.quality==="lite"||this.quality==="auto"&&this.factor<.85);return{w:this.w,h:this.h,detail:e?0:1,limit:e?100:184,step:this.quality==="ultra"?.115:e?.219:.15}}draw(t){this.gpu.render({...t,...this.config()}),this.scene=t,this.renderNow=!1,this.lastRender=performance.now()}diagnostics(){let t=this.stats.slice(-180).sort((n,s)=>n-s),e=n=>t[Math.floor(t.length*n)]?.toFixed(2)??"\u2014";return[this.build+"  \xB7  "+this.w+" \xD7 "+this.h,this.device.slice(0,62),"median "+e(.5)+"   p95 "+e(.95)+" ms","yaw "+(this.v.camera.yaw/Ct).toFixed(1)+"\xB0   fov "+this.v.camera.fov.toFixed(2)+"\xB0",this.gpu.renderer.info.memory.textures+" textures"].join(`
`)}animate(t){if(this.lost||this.frozen||document.hidden){this.last=null,requestAnimationFrame(this.animate);return}let e=Math.max(0,(t-(this.last??t))*.001);this.last=t;let n=this.v,s=this.controls;try{let r=s.inputStep(Math.min(e,.12));if(this.seconds+=e,this.title)(this.renderNow||!n.comfort&&t-this.lastRender>=55)&&this.draw(ta(n.fall,n.aspect,this.seconds));else{e>0&&n.playing&&!s.seeking&&(($f||s.stats)&&this.stats.push(e*1e3),this.stats.length>13e4&&this.stats.splice(0,1e3),this.adapt(e*1e3));let a=!!n.turn;s.seeking?n.updateLook(0):n.advance(e,r),n.look||n.updateLook(0);let o=n.scene();(n.playing||a||s.seeking||this.renderNow||n.ended&&!this.wasEnded)&&this.draw(o),this.wasEnded=n.ended,s.update(o,t),this.audio.update(o.time,n.playing&&!s.seeking,o.beat,o.pg,n.trueLight,o.beat8)}requestAnimationFrame(this.animate)}catch(r){Gh(r)}}captureFrame(){return new Promise((t,e)=>{this.draw(this.v.scene()),vs.toBlob(n=>n?t(n):e(new Error("Screenshot unavailable")),"image/png")})}async prepareGiant(){if(this.v.star)return;let t=await(this.giantReady??=kf(this.build));this.gpu.tides||(document.getElementById("star-progress").textContent="Tracing the debris",this.gpu.initTide(t),await this.gpu.compilePasses([this.gpu.tides])),this.v.star=t}async direct(){let t=Number(Se.get("chapter")),e=["crossing","film","lab","tide","dual","alignment","escape"].includes(Se.get("mode"))?Se.get("mode"):null;if(!e&&!(t>=1&&t<=8&&Number.isInteger(t)))return;let n=Se.has("t")?Number(Se.get("t")):NaN;if(e==="tide"&&(document.getElementById("load-line").textContent="Tracing the debris",await this.prepareGiant()),this.controls.sound(!1),this.controls.run(e||"film",Number.isFinite(n)?zt(n,e==="crossing"?360:0,e==="crossing"?480:720):gs[t-1],!1),e==="alignment"){(Se.get("angles")||"").split(",").slice(0,7).forEach((o,l)=>this.v.test.adjust(l,Number(o)));let a=Number(Se.get("lamp"))-1;Number.isInteger(a)&&a>=0&&a<7&&(this.v.test.selected=a)}e==="lab"&&(Se.has("spin")&&Number.isFinite(+Se.get("spin"))&&this.v.setSpin(Math.round(100*zt(+Se.get("spin"),0,.99))/100),Se.has("r")&&Number.isFinite(+Se.get("r"))&&this.v.setRadius(zt(+Se.get("r"),.05,54))),!this.v.special&&Se.has("mass")&&Number.isFinite(+Se.get("mass"))&&this.v.setMass(zt(+Se.get("mass"),7.44,744));let s=(Se.get("view")||"").split(",").map(Number);s.length===4&&s.every(Number.isFinite)?this.v.target(Vt(s[0]%360,zt(s[1],-89.99,89.99),zt(s[2],.12,125),s[3]%360),!0):e==="lab"&&this.v.target(Vt(0,0,104),!0),this.v.grid=Se.get("grid")==="on",this.v.glow=Se.get("glow")!=="off",this.v.trueLight=Se.get("light")==="true",this.v.disk=e==="tide"?Se.get("disk")==="on":Se.get("disk")!=="off",this.v.updateLook(0),this.controls.sync(),un(e)||this.controls.note("Press play to continue from this view.")}flush(){let t=this.gpu.gl;t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4))}async boot(){document.getElementById("load-line").textContent="Preparing the lens",await this.gpu.compilePasses([this.gpu.light,this.gpu.tracer,this.gpu.grade,this.gpu.reduce]),document.getElementById("load-line").textContent="Focusing the lantern",await this.direct(),this.draw({...ta(this.v.fall,this.v.aspect,0),camera:Vt(-86,3.4,47)}),this.draw(this.title?ta(this.v.fall,this.v.aspect,0):this.v.scene()),this.flush(),document.body.classList.remove("loading","chart"),vs.inert=!1,this.ready=!0,$f&&(window.player=this,window.universe=this.gpu,window.shot=({r:t=1.6,yaw:e=0,pitch:n=0,fov:s=78,w:r=1280,h:a=720,roll:o=0,...l}={})=>{let c=this.v.fall.atRadius(t),u=oe({...c,theta:(l.theta||80)*Ct,psi:l.psi!=null?l.psi*Ct:c.psi});l.frame==="fixed"&&(u=Kr(u)),(l.frame==="orbit"||l.frame==="hover")&&(u=ir(u,l.frame)),l.ks!=null&&(u.t=l.ks);let d=l.frame||l.theta||l.psi?[]:hn(this.v.rows,c.tau)?.lamps??[];return this.gpu.render({F:u,camera:Vt(e,n,s,o),w:r,h:a,lamps:d,...l}),vs.toDataURL("image/png")},window.ready=!0),requestAnimationFrame(this.animate)}};async function Jv(){let i=new bl(vs),t=innerWidth/Math.max(1,innerHeight),e=Math.max(2,Math.round(Math.min(innerHeight*devicePixelRatio,1600/t,1440,Math.sqrt((innerWidth<630?62e4:144e4)/t))));i.chart(ta(on(),t,0),Math.max(2,Math.round(e*t)),e),document.body.classList.add("chart"),document.getElementById("load-line").textContent="Mapping the stars";let[n,s,r,a]=await Promise.all([fetch("./geodesics.f64").then(l=>l.arrayBuffer()).then(vl),Jf(),fetch("./approach.f64").then(l=>l.arrayBuffer()).then(vl),fetch("./station.f64").then(l=>l.arrayBuffer()).then(l=>vl(l,59)),i.init(innerWidth<630||navigator.deviceMemory<4)]);await new Hh(n,s,i,{approach:r,station:a}).boot()}Jv().catch(Gh);
