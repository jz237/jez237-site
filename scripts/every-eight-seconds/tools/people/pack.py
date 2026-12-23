# shared by prep.py and dog.py (exec): bake occlusion, pack textures, clean material
# ambient occlusion
S.render.engine = 'CYCLES'; S.cycles.samples = 64; pf = bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type = 'OPTIX'; pf.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pf.devices]; S.cycles.device = 'GPU'
op = npx // 2; ao = bpy.data.images.new('ao', op, op); tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = ao; nt.nodes.active = tn; w = bpy.data.worlds.new('w'); S.world = w; w.light_settings.distance = .22; sel(me); bpy.ops.object.bake(type='AO', margin=8)
g = np.empty(op * op * 4, np.float32); ao.pixels.foreach_get(g); g = g.reshape(op, op, 4); print('AO mean', round(float(g[..., 0].mean()), 3)); rg = px(R, op) if R else np.full((op, op, 4), .85); bsk = 1; orm = np.ones((op, op, 4), np.float32); orm[..., 0] = np.clip(g[..., 0] * 1.06, 0, 1)
orm[..., 1] = np.clip(rg[..., 1] if R is MT else rg[..., 0], .45, 1); orm[..., 2] = 0; om = bpy.data.images.new('orm', op, op, is_data=True); om.pixels.foreach_set(orm.ravel()); om.pack()
for im_, n_ in ((C, cpx), (N, npx)):
    if im_: im_.pixels[0]; im_.scale(n_, n_); im_.update(); im_.pack()
# clean material
m2 = bpy.data.materials.new(name); m2.use_nodes = True; t2 = m2.node_tree; b2 = t2.nodes['Principled BSDF']; q = lambda im, nc: (lambda n: (setattr(n, 'image', im), nc and setattr(im.colorspace_settings, 'name', 'Non-Color'), n)[2])(t2.nodes.new('ShaderNodeTexImage'))
t2.links.new(q(C, 0).outputs[0], b2.inputs['Base Color']); nn = t2.nodes.new('ShaderNodeNormalMap'); t2.links.new(q(N, 1).outputs[0], nn.inputs['Color']); t2.links.new(nn.outputs[0], b2.inputs['Normal'])
sp = t2.nodes.new('ShaderNodeSeparateColor'); t2.links.new(q(om, 1).outputs[0], sp.inputs[0]); t2.links.new(sp.outputs[1], b2.inputs['Roughness']); t2.links.new(sp.outputs[2], b2.inputs['Metallic'])
gt = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree'); gt.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat'); gn = t2.nodes.new('ShaderNodeGroup'); gn.node_tree = gt; t2.links.new(sp.outputs[0], gn.inputs[0])
me.data.materials.clear(); me.data.materials.append(m2); me.name = me.data.name = name
if ar:
    [b.__setattr__('name', b.name.replace('mixamorig:', '')) for b in ar.data.bones]; ar.name = name + '_rig'; me.parent = ar
    if not any(m.type == 'ARMATURE' for m in me.modifiers): me.modifiers.new('a', 'ARMATURE').object = ar
