import { serve } from './rig.mjs'; const s = await serve(process.cwd()); console.log(s.url + 'index.html');
