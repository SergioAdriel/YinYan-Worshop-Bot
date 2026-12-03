/** Comprueba el chat público servido bajo /demo/, sin API ni datos del equipo. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdtemp,rm,mkdir,realpath} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {resolve,dirname,join,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dist=resolve(root,'dist');
const workspace=await mkdtemp(join(tmpdir(),'yinyan-public-'));
const failures=[],requests=[],errors=[];let chrome,socket,next=0,passed=0;
const pending=new Map();
const server=createServer(async(req,res)=>{requests.push(req.url);try{const path=decodeURIComponent(new URL(req.url,'http://local').pathname);if(!path.startsWith('/demo/'))throw Error();const file=resolve(dist,path.slice(6)||'index.html');if(!file.startsWith(dist+sep))throw Error();const data=await readFile(file);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end();}});
const pause=ms=>new Promise(done=>setTimeout(done,ms));
async function until(check){const deadline=Date.now()+20000;while(Date.now()<deadline){try{const value=await check();if(value)return value;}catch{}await pause(75);}throw Error('Tiempo de espera agotado.');}
function cdp(method,params={}){return new Promise((done,fail)=>{const id=++next;const timer=setTimeout(()=>{pending.delete(id);fail(Error(method));},15000);pending.set(id,{done:value=>{clearTimeout(timer);done(value);},fail});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const value=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(value.exceptionDetails)throw Error(value.exceptionDetails.text);return value.result.value;}
async function check(name,fn){try{await fn();passed++;console.log(`OK ${name}`);}catch(e){failures.push({name,error:e.message});throw e;}}
async function screenshot(name){const result=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(resolve(root,'reports',name),Buffer.from(result.data,'base64'));}
try{
  server.listen(0,'127.0.0.1');await once(server,'listening');const port=server.address().port;
  const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const debug=probe.address().port;await new Promise(done=>probe.close(done));
  chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',[`--remote-debugging-port=${debug}`,`--user-data-dir=${workspace}`,'--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','about:blank'],{windowsHide:true,stdio:'ignore'});
  chrome.on('error',error=>errors.push(error.message));
  const pages=await until(async()=>{const r=await fetch(`http://127.0.0.1:${debug}/json/list`);return r.json();});
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await once(socket,'open');
  socket.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const waiter=pending.get(m.id);if(waiter){pending.delete(m.id);m.error?waiter.fail(Error(m.error.message)):waiter.done(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);});
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:`http://127.0.0.1:${port}/demo/`});
  await check('Carga bajo una subcarpeta con el Random Forest activo y el logo',async()=>{await until(()=>evaluate(`!document.getElementById('public-send').disabled`));assert.equal(await evaluate(`document.querySelector('.brand-logo').complete && document.querySelector('.brand-logo').naturalWidth > 0`),true);});
  async function send(text){await evaluate(`document.getElementById('public-input').value=${JSON.stringify(text)};document.getElementById('public-form').requestSubmit()`);}
  await check('Tres turnos mantienen el caso de encendido',async()=>{await send('Mi laptop no enciende');await send('Solo vibra');await send('¿Tiene una luz?');assert.equal(await evaluate(`document.querySelectorAll('.message.user').length`),3);assert.match(await evaluate(`document.querySelector('.message:last-child').textContent`),/luz|imagen|pantalla|enciend/i);});
  await evaluate(`document.getElementById('public-map').click()`);
  await check('El mapa muestra los 48 árboles y cambia de ruta',async()=>{assert.equal(await evaluate(`document.querySelectorAll('.forest-tree').length`),48);await evaluate(`document.querySelectorAll('.forest-tree')[1].click()`);assert.match(await evaluate(`document.querySelector('.forest-detail h4').textContent`),/Árbol 2/);assert.equal(await evaluate(`document.querySelectorAll('.forest-gate').length`),3);});
  await screenshot('public-desktop.png');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await check('Mapa y chat caben en móvil',async()=>{assert.equal(await evaluate(`document.getElementById('decision-dialog').scrollWidth<=document.getElementById('decision-dialog').clientWidth+1`),true);await screenshot('public-mobile.png');await evaluate(`document.getElementById('public-close').click()`);assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);});
  await check('El mapa muestra Fuera de contexto cuando la consulta es ajena al taller',async()=>{
    await evaluate(`document.getElementById('public-reset').click()`);
    assert.equal(await evaluate(`document.querySelectorAll('.message.user').length`),0);
    await send('Dame una receta de pastel');
    assert.match(await evaluate(`document.querySelector('.message:last-child').textContent`),/soporte|computadora|equipo/);
    await evaluate(`document.getElementById('public-map').click()`);
    assert.equal(await evaluate(`document.querySelector('.forest-outcome h4').textContent`),'Fuera de contexto');
  });
  await check('Sin API, consultas históricas ni errores de JavaScript',async()=>{assert.equal(requests.some(path=>/api\/|data\/|training|team/.test(path)),false);assert.deepEqual(errors,[]);});
}catch(error){console.error(error);process.exitCode=1;}finally{
  await mkdir(resolve(root,'reports'),{recursive:true});await writeFile(resolve(root,'reports/public-browser-results.json'),JSON.stringify({generated_at:new Date().toISOString(),passed,failed:failures.length,failures,errors,requests,subpath:'/demo/'},null,2)+'\n');
  socket?.close();if(chrome&&chrome.exitCode===null){const closed=once(chrome,'close');chrome.kill();await closed;}await new Promise(done=>server.close(done));
  const target=await realpath(workspace);assert.equal(dirname(target),await realpath(tmpdir()));assert.ok(target.startsWith(join(await realpath(tmpdir()),'yinyan-public-')));await rm(target,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}
