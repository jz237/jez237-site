"""Count connected components and edge incidences on the published rock mesh."""
import gzip
import struct
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

data = gzip.decompress(Path('src/data/stone.gz').read_bytes())
vertices, faces = struct.unpack_from('<II', data)
v = np.frombuffer(data, dtype='<i2', count=3 * vertices, offset=8).reshape(3, -1).T / 5200.
deltas = np.frombuffer(data, dtype='u1', count=12 * faces, offset=8 + vertices * 9)
f = np.cumsum(deltas.reshape((4, -1)).T.copy().view('<i4').reshape(-1)).reshape((-1, 3))
assert f.min() == 0 and f.max() == vertices - 1
edges = np.stack([f, np.roll(f, -1, 1)], axis=2).reshape((-1, 2))
graph = coo_matrix((np.ones(len(edges)), tuple(edges.T)), shape=(vertices, vertices))
count, labels = connected_components(graph, directed=False, return_labels=True)
a = v[f[:, 1]] - v[f[:, 0]]
b = v[f[:, 2]] - v[f[:, 0]]
areas = .5 * np.linalg.norm(np.cross(a, b), axis=1)
diff = (graph.tocsr() - graph.T.tocsr()).nnz
edges.sort(axis=1)
_, uses = np.unique(edges[:, 0] * vertices + edges[:, 1], return_counts=True)
print('Vertices', vertices, 'triangles', faces, 'area', round(areas.sum(), 3), 'square metres')
print('Connected components', count, 'vertices in each', np.bincount(labels))
print('Open edges', np.sum(uses == 1), 'overused edges', np.sum(uses > 2), 'wrong winding', diff, 'zero-area faces', np.sum(areas == 0))
assert count == 2 and np.all(uses == 2) and diff == 0 and np.all(areas > 0)
