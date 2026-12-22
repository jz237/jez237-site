import bpy, os, math
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, '..', 'assets')

def cycles(w, h, spp, denoise=True, noise_thr=0.01, exr=False):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    c = sc.cycles; c.device = 'GPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = noise_thr; c.use_denoising = denoise; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True
    c.max_bounces = 14; c.diffuse_bounces = 5; c.glossy_bounces = 6; c.transmission_bounces = 10; c.transparent_max_bounces = 32; c.sample_clamp_indirect = 12; c.caustics_reflective = False; c.caustics_refractive = False; c.blur_glossy = 0.3
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    if exr: sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'
    else: sc.render.image_settings.file_format = 'PNG'

def world_hdri(name, strength, rot=0.0, tint=(1, 1, 1)):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w
    if w.node_tree is None: w.use_nodes = True
    t = w.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputWorld'); b = t.nodes.new('ShaderNodeBackground'); e = t.nodes.new('ShaderNodeTexEnvironment'); m = t.nodes.new('ShaderNodeMapping'); c = t.nodes.new('ShaderNodeTexCoord')
    e.image = bpy.data.images.load(os.path.join(ASSETS, 'hdri', name + '.exr')); m.inputs['Rotation'].default_value = (0, 0, rot); b.inputs[1].default_value = strength
    t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], e.inputs[0]); x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1); t.links.new(e.outputs[0], x.inputs[6]); t.links.new(x.outputs[2], b.inputs[0]); t.links.new(b.outputs[0], o.inputs[0]); return w

def sun(direction_to_sun, strength, color, angle_deg):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = strength; l.color = color; l.angle = math.radians(angle_deg); o = bpy.data.objects.new('sun', l); bpy.context.scene.collection.objects.link(o)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(direction_to_sun).normalized().to_track_quat('Z', 'Y'); return o

def camera(pos, target, lens, fstop, focus, roll=0.0):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.clip_start = .002; cd.clip_end = 400; cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.focus_distance = focus; cd.dof.aperture_blades = 9; cd.dof.aperture_rotation = .3
    o = bpy.data.objects.new('cam', cd); bpy.context.scene.collection.objects.link(o); q = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y'); o.matrix_world = Matrix.LocRotScale(Vector(pos), q, None) @ Matrix.Rotation(roll, 4, 'Z'); bpy.context.scene.camera = o; return o
