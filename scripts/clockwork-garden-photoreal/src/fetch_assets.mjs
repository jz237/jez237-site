// Downloads the CC0 scans the scene uses from Poly Haven into assets/ (git-ignored),
// checking each file against the MD5 the API lists. Files already there are skipped.
//   node src/fetch_assets.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const HDRI = { abandoned_greenhouse: '4k', sunny_rose_garden: '4k' };
const BLEND = {
  potted_plant_01: '2k', potted_plant_02: '2k', pachira_aquatica_01: '2k',
  nettle_plant: '4k', calathea_orbifolia_01: '4k', shrub_01: '4k', anthurium_botany_01: '4k', weed_plant_02: '4k', planter_pot_clay: '4k',
  moss_01: '4k', shrub_sorrel_01: '4k', celandine_01: '4k', shrub_04: '4k', fern_02: '4k',
  forest_leaves_03: '4k', mossy_brick: '4k', concrete_moss: '4k', green_metal_rust: '4k',
  // the pool, the grotto, the bench, the wild end and what is hidden in them
  rock_moss_set_01: '4k', rock_moss_set_02: '4k', periwinkle_plant: '4k', flower_gazania: '4k', dandelion_01: '4k', potted_plant_04: '4k', cheiridopsis_succulent: '4k', vintage_pocket_watch: '4k', binder_notebook: '4k', watering_can_metal_01: '4k',
  stone_01: '2k', tree_stump_01: '2k', dead_tree_trunk: '2k', dry_branches_medium_01: '2k', bark_debris_01: '2k', lemon: '2k', wooden_table_02: '2k', wooden_bookshelf_worn: '2k', trowel_01: '2k', garden_gloves_01: '2k', seeding_tray_01: '2k', wicker_basket_01: '2k', vintage_oil_lamp: '2k', small_oil_can_01: '2k', magnifying_glass_01: '2k', screwdrivers_02: '2k', pliers: '2k', wooden_crate_01: '2k', wooden_bucket_01: '2k', wooden_ladder: '2k', brass_goblets: '2k', vintage_radio_transceiver: '2k', bark_brown_02: '2k',
};
const UA = { 'User-Agent': 'asset-list/1.0' };
const jobs = [];
const list = async (id) => (await fetch('https://api.polyhaven.com/files/' + id, { headers: UA })).json();
for (const [id, r] of Object.entries(HDRI)) { const f = (await list(id)).hdri[r].exr; jobs.push([path.join(ROOT, 'hdri', `${id}.exr`), f]); }
for (const [id, r] of Object.entries(BLEND)) {
  const b = (await list(id)).blend[r].blend, dir = path.join(ROOT, id);
  jobs.push([path.join(dir, `${id}.blend`), b]);
  for (const [rel, f] of Object.entries(b.include || {})) {
    const to = path.resolve(dir, rel);
    if (!to.startsWith(dir + path.sep)) throw new Error('bad path ' + rel);
    jobs.push([to, f]);
  }
}
let bytes = 0;
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const run = async () => { for (let j; (j = jobs.pop());) {
  const [to, f] = j;
  if (new URL(f.url).hostname !== 'dl.polyhaven.org') throw new Error('unexpected host ' + f.url);
  if (fs.existsSync(to) && md5(fs.readFileSync(to)) === f.md5) continue;
  const buf = Buffer.from(await (await fetch(f.url, { headers: UA })).arrayBuffer());
  if (md5(buf) !== f.md5) throw new Error('checksum ' + to);
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, buf); bytes += buf.length;
} };
await Promise.all(Array.from({ length: 6 }, run));
console.log(`downloaded ${(bytes / 1048576).toFixed(0)} MB, all checksums match`);
