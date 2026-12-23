# Makes the texture source pictures (tools/room/masters/*.jpg). Resumable: a finished one is never made twice.
import json, os, subprocess, sys, shutil
W = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..')); O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'masters')
S = 'Straight-down orthographic scan of a flat surface filling the whole frame edge to edge, perfectly even shadowless diffuse light, no vignette, no perspective, no objects, no text, sharp to the corners, real photograph, high-resolution material reference. '
J = {
 'oak': 'One very old waxed oak table top, a single wide quarter-sawn board, grain running left to right, open pores, medullary ray flecks, fine scratches, small dents, darkened by two centuries of hands, honey-brown. No joints, no gaps.',
 'oak_macro': 'Extreme macro, 8 centimetres wide: old waxed oak grain running left to right, long open pores filled with dark wax, tiny hairline scratches, fibres visible.',
 'floor': 'One very old wide pine floorboard surface, grain running left to right, worn pale along the middle, a few knots, scuffs, old nail stains, greyish brown, dry unvarnished timber. No joints, no gaps.',
 'plaster': 'Old hand-trowelled lime plaster wall, off-white limewash, soft trowel undulations, hairline cracks, faint stains, a few small chips.',
 'runner': 'Antique woven wool stair runner, deep madder red ground with a small quiet repeating geometric pattern in indigo and faded ochre, worn thin with the warp showing, individual yarn visible, pattern running top to bottom.',
 'paint': 'Old cream oil paint on joinery wood, brushed left to right, slightly yellowed, fine craquelure, small chips showing dark wood and an older green coat.',
 'stone': 'Old dry stone garden wall of irregular grey-brown fieldstone, lichen, moss in the joints, seen straight on, stones 15 to 40 centimetres wide.',
 'flag': 'One large worn sandstone paving slab, buff grey, fine lichen spots, pitted, slightly damp.',
 'soil': 'Short old lawn seen from directly above in autumn, fine grass blades, clover, moss, a few fallen brown leaves and bare soil, dark green.',
 'bark': 'Bark of an old pear tree, small square dark grey-brown plates split by deep vertical and horizontal fissures, seen straight on.',
 'tin': 'Worn painted tinplate of a 1930s toy, flat cream enamel paint with fine scratches, small rust-edged chips showing bare tin, hairline crazing.',
 'paper': 'Blank page of old laid notebook paper, warm cream, faint chain lines, soft foxing, slight cockling, a few faint smudges. Completely blank, no writing.',
}
only = sys.argv[1:] or list(J)
for k in only:
    f = f'{O}/{k}.jpg'
    if os.path.exists(f): continue
    r = subprocess.run([sys.executable, 'scripts/spark_image.py', '--model', 'qwen-image-2.1-official-turbo', '--request-id', '1585090709009211442-room-' + k.replace('_', '-'), '--width', '2048', '--height', '2048', '--prompt', S + J[k]], cwd=W, capture_output=True, text=True)
    try: d = json.loads(r.stdout[r.stdout.index('{'):])
    except Exception: print(k, 'ERR', r.stdout[-300:], r.stderr[-300:], flush=True); continue
    if d.get('status') == 'complete': shutil.copy(d['file'], f); print(k, d.get('width'), d.get('height'), 'ok', flush=True)
    else: print(k, json.dumps(d)[:300], flush=True)
