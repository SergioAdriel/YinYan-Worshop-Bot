/** Exporta únicamente el chat público y el modelo activo. */
import {cp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'), destination=resolve(root,'dist');
if(dirname(destination)!==root)throw new Error('Destino inválido.');
const active=JSON.parse(await readFile(resolve(root,'data/training/active.json'),'utf8'));
if(!/^[a-f0-9-]{36}$/i.test(active.active_id))throw new Error('Versión inválida.');
const model=await readFile(resolve(root,'data/training/runs',active.active_id,'model.json'));
if(JSON.parse(model).model_type!=='random_forest')throw new Error('Se requiere Random Forest activo.');
await rm(destination,{recursive:true,force:true});await mkdir(destination,{recursive:true});
for(const file of ['public.js','ml.js','dialogue.js','chat-preparation.js','decision-map.js','style.css','favicon.svg'])await cp(resolve(root,'web',file),resolve(destination,file));
await cp(resolve(root,'web/assets'),resolve(destination,'assets'),{recursive:true});
await cp(resolve(root,'web/public.html'),resolve(destination,'index.html'));
await writeFile(resolve(destination,'model.json'),model);
await writeFile(resolve(destination,'chat-config.json'),JSON.stringify({openai:false}));
await writeFile(resolve(destination,'_headers'),'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
console.log(`Web pública en dist/: Random Forest ${active.active_id}. Historial privado excluido.`);
