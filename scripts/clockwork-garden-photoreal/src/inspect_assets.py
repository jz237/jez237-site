import bpy, glob, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
for f in sorted(glob.glob(os.path.join(root, '*', '*.blend'))):
    bpy.ops.wm.open_mainfile(filepath=f, use_scripts=False)
    print('##', os.path.basename(f), 'colls', [c.name for c in bpy.data.collections], 'mats', [m.name for m in bpy.data.materials])
    for o in bpy.data.objects:
        if o.type == 'MESH': print('   ', o.name, len(o.data.polygons), [round(x, 3) for x in o.dimensions], [round(x,2) for x in o.location], [m.type for m in o.modifiers])
    miss=[i.name for i in bpy.data.images if i.source=='FILE' and not os.path.exists(bpy.path.abspath(i.filepath))]
    if miss: print('   MISSING', miss)
