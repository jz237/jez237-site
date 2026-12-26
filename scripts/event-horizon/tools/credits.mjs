import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {project} from './browser.mjs'
const lines=[`EVENT HORIZON
Made for Jez237 • https://jez237.com/demos/event-horizon/

The Unspent Light is an original composition for this experience. Its
instruments are synthesized by tools/instruments.py. The mix is performed
by the browser. The optional English narration is original text read
by an AI-generated voice. The player loads its local audio file only
when narration is selected.

CIE, 2019. CIE 1931 colour-matching functions, 2 degree observer.
International Commission on Illumination, Vienna.
https://doi.org/10.25039/CIE.DS.xvudnb9b
Source table https://files.cie.co.at/Publications-datasets/CIE_xyz_1931_2deg.csv
The source table and the lookup adapted from it (spectra.f32, including
integrals of Planck and Balmer spectra) are licensed under Creative Commons
Attribution-ShareAlike 4.0 International.
https://creativecommons.org/licenses/by-sa/4.0/
The conversion tool and unchanged CSV are provided with the source.
This credit implies no endorsement.

The film's illustrative UV continuum uses the spectral form in
Dietrich, Appenzeller, Vestergaard & Wagner, section 3.2.
https://arxiv.org/pdf/astro-ph/0109208#page=7
Its optical depth and the distribution of glowing gas are artistic choices.

Third-party software and type licenses follow.
`]
for(const [label,folder] of [
 ['Three.js','three'],['Manrope','@fontsource-variable/manrope'],
 ['Cormorant Garamond','@fontsource/cormorant-garamond'],['IBM Plex Mono','@fontsource/ibm-plex-mono']
])lines.push(label+'\n\n'+readFileSync(resolve(project,'node_modules',folder,'LICENSE'),'utf8').replace(/\r/g,'').split('\n').map(s=>s.trimEnd()).join('\n').trim())
writeFileSync(resolve(project,'assets/credits.txt'),lines.join('\n\n'+'─'.repeat(68)+'\n\n')+'\n')
