// Rebuilds tests/fixtures/habitat-collision.json.gz from the real habitat after
// furniture has been moved. The driftwood is carved from a scanned height map,
// which only a browser can decode, so run this and open the page it prints; it
// writes the file and ends by itself. Usage: node tools/habitat-fixture.mjs [port]
import {writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createServer} from 'vite';

const target = fileURLToPath(new URL('../tests/fixtures/habitat-collision.json.gz', import.meta.url));
const port = Number(process.argv[2] ?? 5193);
const page = `<!doctype html><title>Habitat fixture</title><body>Building the habitat...<script type="module">
import {Habitat} from '/lib/Habitat.ts';
import {Dish} from '/lib/Dish.ts';
import {FOOD_DISH} from '/lib/FoodTray.ts';
import {groundHeight} from '/lib/Ground.ts';
const habitat = new Habitat(); await habitat.ready;
const dish = new Dish({heightAt: groundHeight}, FOOD_DISH.x, FOOD_DISH.z, habitat.stonePhoto);
// Geometry only, to one micron; the positions of the meshes stay in their matrices.
const hard = [...habitat.hard, {mesh: dish.bowl, kind: 1}].map(({mesh, kind}) => {
  mesh.updateMatrixWorld(true);
  const {position} = mesh.geometry.attributes, {index} = mesh.geometry;
  return {name: mesh.name, kind, positions: Array.from(position.array, v => Math.round(v * 1e6) / 1e6), indices: index && Array.from(index.array), matrix: mesh.matrixWorld.toArray()};
});
const answer = await fetch('/habitat-fixture', {method: 'POST', body: JSON.stringify({hard, obstacles: habitat.obstacles})});
document.body.textContent = await answer.text();
</script>`;

// Its own cache folder: another dev server may be using the one in node_modules.
const server = await createServer({configFile: false, cacheDir: join(tmpdir(), 'habitat-fixture-vite'), server: {host: '127.0.0.1', port, strictPort: true}, appType: 'custom', plugins: [{name: 'habitat-fixture', configureServer(vite) {
  vite.middlewares.use('/habitat-fixture', async (request, response) => {
    if (request.method !== 'POST') {
      response.setHeader('Content-Type', 'text/html');
      response.end(await vite.transformIndexHtml('/', page));
      return;
    }
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const data = JSON.parse(Buffer.concat(chunks).toString());
    writeFileSync(target, gzipSync(JSON.stringify(data), {level: 9}));
    response.end(`Written: ${data.hard.length} meshes.`, () => {console.log(`${data.hard.length} meshes written to ${target}`); void server.close().then(() => process.exit(0));});
  });
}}]});
await server.listen();
console.log(`Open http://127.0.0.1:${port}/habitat-fixture`);
