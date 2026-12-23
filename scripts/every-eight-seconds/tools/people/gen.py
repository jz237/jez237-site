#!/usr/bin/env python3
"""gen.py <name> <size> <prompt> [ref.jpg ...] : one GPT image, kept as a verified JPEG in masters/people/ref (no retries)."""
import sys, subprocess, json, os, glob
from PIL import Image
name, size, prompt, *refs = sys.argv[1:]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'masters', 'people', 'ref'); out = os.path.join(root, name + '.png')
cmd = ['openclaw', 'infer', 'image', 'edit' if refs else 'generate', '--agent', 'main', '--model', 'openai/gpt-image-2.6-sunburst', '--quality', 'medium', '--size', size, '--output', out, '--timeout-ms', '400000', '--json', '--prompt', prompt]
for r in refs: cmd += ['--file', r if os.path.exists(r) else os.path.join(root, r)]
r = subprocess.run(cmd, capture_output=True, text=True)
got = [p for p in (os.path.join(root, name + e) for e in ('.png', '.webp', '.jpeg', '.jpg')) if os.path.exists(p)]
if not got: print('FAIL', name, r.stdout[-600:], r.stderr[-600:]); sys.exit(1)
j = os.path.join(root, name + '.jpg'); im = Image.open(got[0]).convert('RGB'); im.save(j, quality=95); Image.open(j).load()
for g in got:
    if g != j: os.remove(g)
print('OK', name, im.size)
