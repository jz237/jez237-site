import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Detail} from '../source/detail.js'

for(let quality of ['fine','auto']){
  test('A moving '+quality+' camera draws one light silhouette and restores the visible mesh after reflection',()=>{
    const main=new T.PerspectiveCamera(),sun=new T.DirectionalLight()
    const d=new Detail(false)
    const scene=new T.Scene(),bolt=new T.Mesh(new T.SphereGeometry(1,60,46))
    const coarse=new T.SphereGeometry(1,12,8),full=bolt.geometry
    full.travel=new T.SphereGeometry(1,44,29)
    bolt.customDepthMaterial=new T.MeshDepthMaterial()
    bolt.castShadow=true
    scene.add(bolt)
    d.add(bolt,coarse)
    const arch=new T.Mesh(new T.BoxGeometry(1,1,1,4,4,4))
    const bevel=arch.geometry
    bevel.underwaterShape=new T.BoxGeometry()
    scene.add(arch)
    d.coast(scene)
    d.silhouettes(sun)
    const shadow=bolt.children[0],layer=sun.shadow.camera.layers
    assert.ok(shadow&&shadow.layers.test(layer))
    assert.ok(!shadow.layers.test(main.layers))
    assert.equal(shadow.customDepthMaterial,bolt.customDepthMaterial)
    for(let pass=0;pass<3;pass++){
      d.update({fixed:false,zoom:1},quality,1)
      assert.ok(!bolt.castShadow&&shadow.castShadow&&shadow.visible)
      assert.strictEqual(shadow.geometry,coarse)
      const expected=quality==='fine'?full.travel:coarse
      assert.strictEqual(bolt.geometry,expected)
      d.reflected(true)
      assert.strictEqual(bolt.geometry,coarse)
      assert.strictEqual(arch.geometry,quality==='fine'?bevel:bevel.underwaterShape)
      d.reflected(false)
      assert.strictEqual(arch.geometry,bevel)
      assert.strictEqual(bolt.geometry,expected)
      d.update({fixed:true,zoom:1},quality,1)
      assert.ok(bolt.castShadow&&!shadow.visible)
      assert.strictEqual(bolt.geometry,full)
    }
  })
}
