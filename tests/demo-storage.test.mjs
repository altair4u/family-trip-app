import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {saveJournal} from '../app.js';

test('demo journal saves use the signed-in namespace rather than a shared or legacy key',()=>{
 const values=new Map();const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 saveJournal(storage,{version:1,missions:{},notes:{a:'A'}},null,'family-trip-demo-v2-testA');
 saveJournal(storage,{version:1,missions:{},notes:{b:'B'}},null,'family-trip-demo-v2-testB');
 assert.equal(values.size,2);assert.match(values.get('family-trip-demo-v2-testA'),/"a":"A"/);
 assert.match(values.get('family-trip-demo-v2-testB'),/"b":"B"/);
 assert.equal(values.has('family-trip-v1'),false);
});

test('mount uses the same namespace for journal events and photo database',async()=>{
 const app=await readFile(new URL('../app.js',import.meta.url),'utf8');
 assert.match(app,/getItem\(storageNamespace\)/);
 assert.match(app,/ev.key===storageNamespace/);
 assert.match(app,/saveJournal\(localStorage,next,snapshot,storageNamespace\)/);
 assert.match(app,/indexedDB.open\(storageNamespace\+'-photos'/);
});
