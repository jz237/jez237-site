"""Three scans in the colours this house wants: the tables aged to grey-brown oak, the shelf darker, the rocks less orange. Writes *_tint.jpg beside the original."""
import os, numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
for a, f, g, k, c in (('wooden_table_02', 'wooden_table_02_diff_2k', (1.0, .80, .60), .62, .74), ('wooden_bookshelf_worn', 'wooden_bookshelf_worn_diff_2k', (1.0, .84, .66), .5, .62), ('rock_moss_set_01', 'rock_moss_set_01_diff_4k', (1.0, .95, .84), .66, .92), ('wooden_crate_01', None, (1.0, .82, .62), .5, .8)):
    d = os.path.join(A, a, 'textures'); f = f or next(q[:-4] for q in os.listdir(d) if 'diff' in q and 'tint' not in q); im = Image.open(os.path.join(d, f + '.jpg')).convert('RGB'); x = np.asarray(im, np.float32) / 255; l = (x @ np.array([.3, .59, .11], np.float32))[..., None]; y = (x * (1 - k) + l * np.array(g, np.float32) * k) * c; Image.fromarray((y.clip(0, 1) * 255).astype(np.uint8)).save(os.path.join(d, f + '_tint.jpg'), quality=95); print(f)
