import * as THREE from 'three';

/** A number shown like a pose, between its last two values. */
export interface Channel {get():number; set(value:number):void}
type Frame = {node:THREE.Object3D; matrix:THREE.Matrix4; previous:ReturnType<typeof pose>; current:ReturnType<typeof pose>; live:ReturnType<typeof pose>; seen:boolean};
type Moving = () => Iterable<THREE.Object3D>;

const pose = () => ({position:new THREE.Vector3(),rotation:new THREE.Quaternion(),scale:new THREE.Vector3()});

/** Display two completed physics poses without changing the contact solver's state. */
export class PoseInterpolation {
  private frames: Frame[];
  private visitors = new Map<THREE.Object3D, Frame>();
  private values: {channel:Channel; previous:number; current:number; live:number}[];
  private position=new THREE.Vector3();
  private rotation=new THREE.Quaternion();
  private scale=new THREE.Vector3();
  private ready=false;

  /** `moving`: nodes that come and go, asked for at every capture. */
  constructor(nodes:THREE.Object3D[],channels:Channel[]=[],private moving:Moving=()=>[]) {
    this.frames=nodes.map(node=>this.frame(node));
    this.values=channels.map(channel=>({channel,previous:0,current:0,live:0}));
  }

  private frame(node:THREE.Object3D):Frame {return {node,matrix:new THREE.Matrix4(),previous:pose(),current:pose(),live:pose(),seen:false};}

  private take(f:Frame,shown?:THREE.Matrix4) {
    if(f.node.matrixAutoUpdate)f.node.updateMatrix();
    f.previous.position.copy(f.current.position);f.previous.rotation.copy(f.current.rotation);f.previous.scale.copy(f.current.scale);
    f.matrix.copy(f.node.matrix);
    (shown ?? f.matrix).decompose(f.current.position,f.current.rotation,f.current.scale);
    if(!f.seen){f.previous.position.copy(f.current.position);f.previous.rotation.copy(f.current.rotation);f.previous.scale.copy(f.current.scale);}
    f.seen=true;
  }

  /** At the next capture this node stands where it is, without a way there: a cut. */
  jump(node:THREE.Object3D){const f=this.frames.find(f=>f.node===node)??this.visitors.get(node);if(f)f.seen=false;}

  capture(display?: ReadonlyMap<THREE.Object3D, THREE.Matrix4>) {
    for(const f of this.frames)this.take(f,display?.get(f.node));
    const visitors=new Map<THREE.Object3D, Frame>();
    for(const node of this.moving()){
      const f=this.visitors.get(node)??this.frame(node);
      this.take(f);visitors.set(node,f);
    }
    this.visitors=visitors;
    for(const v of this.values){const value=v.channel.get();v.previous=this.ready?v.current:value;v.current=value;}
    this.ready=true;
  }

  /** `sync`: called with true once everything is in its shown place, and with false when it is back in its own. */
  render(alpha:number,draw:()=>void,sync:(shown:boolean)=>void=()=>{}) {
    if(!this.ready){draw();return;}
    const t=THREE.MathUtils.clamp(alpha,0,1),frames=[...this.frames,...this.visitors.values()];
    // Put back exactly what is found: the camera may have been dragged since the
    // last step, and at 144 Hz most frames have no step to take that up.
    for(const f of frames)if(f.node.matrixAutoUpdate){f.live.position.copy(f.node.position);f.live.rotation.copy(f.node.quaternion);f.live.scale.copy(f.node.scale);}
    for(const v of this.values)v.live=v.channel.get();
    try{
      for(const v of this.values)v.channel.set(v.previous+(v.current-v.previous)*t);
      for(const f of frames){
        this.position.lerpVectors(f.previous.position,f.current.position,t);
        this.rotation.slerpQuaternions(f.previous.rotation,f.current.rotation,t);
        this.scale.lerpVectors(f.previous.scale,f.current.scale,t);
        f.node.matrix.compose(this.position,this.rotation,this.scale);
        if(f.node.matrixAutoUpdate){f.node.position.copy(this.position);f.node.quaternion.copy(this.rotation);f.node.scale.copy(this.scale);}
        f.node.matrixWorldNeedsUpdate=true;
      }
      sync(true);draw();
    }finally{
      for(const v of this.values)v.channel.set(v.live);
      for(const f of frames){
        if(f.node.matrixAutoUpdate){f.node.position.copy(f.live.position);f.node.quaternion.copy(f.live.rotation);f.node.scale.copy(f.live.scale);f.node.updateMatrix();}
        else f.node.matrix.copy(f.matrix);
        f.node.matrixWorldNeedsUpdate=true;
      }
      sync(false);
    }
  }
}
