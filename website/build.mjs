import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {assertReleaseAcceptance} from './release-acceptance.mjs';
if(process.env.VERCEL_ENV==='production')await assertReleaseAcceptance();
const mode=JSON.parse(fs.readFileSync('release-mode.json','utf8')).mode;
if(!['preview','production'].includes(mode))throw Error('Invalid explicit release mode');
if(process.env.SITE_RELEASE_MODE && process.env.SITE_RELEASE_MODE!==mode)throw Error('Release mode mismatch');
if(process.env.VERCEL_ENV==='production' && mode!=='production')throw Error('Private preview cannot build as production');
const expected=JSON.parse(fs.readFileSync('PUBLIC-SHA256.json','utf8'));
const actual=[];
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isSymbolicLink())throw Error('Symlinks forbidden');if(ent.isDirectory())walk(f);else if(ent.isFile())actual.push(f.replaceAll('\\','/').slice('public/'.length));else throw Error('Unsupported public entry');}}
walk('public');
if(JSON.stringify(actual.sort())!==JSON.stringify(Object.keys(expected).sort()))throw Error('Public allowlist mismatch');
for(const name of actual){const b=fs.readFileSync(path.join('public',name));if(createHash('sha256').update(b).digest('hex')!==expected[name].sha256||b.length!==expected[name].bytes)throw Error('Public source integrity mismatch');}
const privatePaths=['preview/portal','en/preview/portal','for-oss-alle-preview','en/for-oss-alle-preview','assets/forum-private'];
if(mode==='production' && (fs.existsSync('api/forum.mjs')||fs.existsSync('api/forum-route.mjs')||fs.existsSync('server')))throw Error('Private runtime source cannot ship in production');
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist',{recursive:true});function linkTree(a,b){fs.mkdirSync(b,{recursive:true});for(const ent of fs.readdirSync(a,{withFileTypes:true})){const from=path.join(a,ent.name),to=path.join(b,ent.name);if(ent.isDirectory())linkTree(from,to);else fs.linkSync(from,to);}}linkTree('public','dist/public');
if(mode==='production')for(const rel of privatePaths)fs.rmSync(path.join('dist/public',rel),{recursive:true,force:true});
// Existing production source has no global development banner/meta. Preserve
// every intentional route-level noindex hold; production config only omits
// the preview-wide X-Robots-Tag header, matching the earlier release process.
console.log(JSON.stringify({mode,verifiedSourceFiles:actual.length,privatePreview:mode==='preview',output:'dist/public'}));
