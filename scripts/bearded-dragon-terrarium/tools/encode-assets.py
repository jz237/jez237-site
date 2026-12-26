"""Makes the files the page loads from the originals in references/.

Usage: python tools/encode-assets.py [name ...]      (Pillow with WebP, and numpy)
Prints each file's size and how far its pixels are from the original's. The
displacement map of the wood is not here: the driftwood's shape and every
foothold on it come from its values, so the original JPEG is served.
"""
import gzip, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE, PUBLIC = ROOT / 'references', ROOT / 'public'
WOOD = 'materials/rough_wood/rough_wood_'

# served file: (original, WebP quality, crop box). WebP halves the resolution of
# colour, not of brightness, so these are set by the finer of the two.
PICTURES = {
    'sandstone-v2.webp': ('source-textures/sandstone-v2.png', 90, None),
    'desert-panorama-v2.webp': ('source-textures/desert-panorama-v2.png', 86, None),
    WOOD + 'diff_2k.webp': ('source-textures/rough_wood/rough_wood_diff_2k.jpg', 88, None),
    WOOD + 'nor_gl_2k.webp': ('source-textures/rough_wood/rough_wood_nor_gl_2k.jpg', 90, None),
    WOOD + 'arm_2k.webp': ('source-textures/rough_wood/rough_wood_arm_2k.jpg', 75, None),
    # Only one patch of clean skin is used of each plant study. These boxes hold it with a wide
    # margin and start on multiples of 256 pixels, so the smaller mip levels stay the same too.
    # Their place is repeated in lib/DesertPlants.ts.
    'plants/aloe-skin.webp': ('plants/aloe-rosette-reference.png', 95, (1024, 512, 1536, 1024)),
    'plants/cactus-skin.webp': ('plants/cactus-reference.png', 95, (768, 256, 1280, 768)),
}


def picture(name):
    source, quality, box = PICTURES[name]
    image = Image.open(SOURCE / source).convert('RGB')
    if box: image = image.crop(box)
    out = io.BytesIO()
    image.save(out, 'webp', quality=quality, method=6, use_sharp_yuv=True)
    (PUBLIC / name).parent.mkdir(parents=True, exist_ok=True)
    (PUBLIC / name).write_bytes(out.getvalue())
    error = np.asarray(image, 'f8') - np.asarray(Image.open(out).convert('RGB'), 'f8')
    print(f'{name}: {len(out.getvalue()):,} bytes, was {(SOURCE / source).stat().st_size:,}; PSNR {10 * np.log10(65025 / (error ** 2).mean()):.1f} dB')


def zigzag(d, planes):
    """Signed 32-bit differences as unsigned numbers, split into planes of like bytes."""
    z = (d.astype('<i4') << 1 ^ d.astype('<i4') >> 31).view('<u4')
    return b''.join((z >> 8 * k & 255).astype('u1').tobytes() for k in range(planes))


def mesh():
    """The reverse of lib/MeshFile.ts."""
    layout = json.loads((PUBLIC / 'lizard/lizard.json').read_text('utf8'))
    original = (SOURCE / 'source-mesh' / layout['file'].replace('.packed', '')).read_bytes()
    V, I, at = layout['vertexCount'], layout['indexCount'], layout['offsets']
    out = []
    bits = np.frombuffer(original, '<i4', V * 3, at['position']).reshape(-1, 3)
    bits = bits ^ (bits >> 31 & 0x7fffffff)
    with np.errstate(over='ignore'):
        for axis in range(3): out.append(zigzag(np.diff(bits[:, axis], prepend=np.int32(0)), 4))
    for name in ('normal', 'aux'):
        out.append(np.diff(np.frombuffer(original, 'u1', V * 4, at[name]).reshape(-1, 4), axis=0, prepend=np.uint8(0)).T.tobytes())
    for name in ('skinIndex', 'skinWeight'): out.append(original[at[name]:at[name] + V * 4])
    index = np.frombuffer(original, '<u4', I, at['index']).astype('i8')
    unused = np.concatenate([[0], np.maximum.accumulate(index)[:-1] + 1])
    out.append(zigzag(unused - index, 3))
    data = gzip.compress(b''.join(out), 9, mtime=0)
    (PUBLIC / 'lizard' / layout['file']).write_bytes(data)
    print(f"lizard/{layout['file']}: {len(data):,} bytes, was {len(original):,}; every byte comes back")


if __name__ == '__main__':
    wanted = sys.argv[1:] or [*PICTURES, 'mesh']
    for name in wanted: mesh() if name == 'mesh' else picture(name)
