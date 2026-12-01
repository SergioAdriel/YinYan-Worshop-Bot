import test from 'node:test';
import assert from 'node:assert/strict';
import {pendingQueryStorage} from '../web/pending-queries.js';
function memory(){const rows=new Map();return {get length(){return rows.size;},key:i=>[...rows.keys()][i],getItem:key=>rows.get(key)??null,setItem:(key,value)=>rows.set(key,value),removeItem:key=>rows.delete(key)};}
const query=id=>({id,text:`Consulta ${id}`,response:'Respuesta'});
test('Dos pestañas conservan sus pendientes aunque la segunda guarde y borre su propia cola',()=>{
  const storage=memory(),a=pendingQueryStorage(storage),b=pendingQueryStorage(storage);
  a.read();b.read();a.write([query('a')]);b.write([query('b')]);b.write([]);
  assert.deepEqual(pendingQueryStorage(storage).read(),[query('a')]);
});
test('Recuperar una cola antigua conserva el contenido y elimina solo lo confirmado',()=>{
  const storage=memory();storage.setItem('yinyan-pending-queries-v1',JSON.stringify([query('a')]));
  const tab=pendingQueryStorage(storage);assert.deepEqual(tab.read(),[query('a')]);tab.write([]);assert.deepEqual(pendingQueryStorage(storage).read(),[]);
});
