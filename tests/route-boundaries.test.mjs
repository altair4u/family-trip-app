import test from 'node:test';
import assert from 'node:assert/strict';
import {navigationKind,arrivalEligible,plotPoints} from '../app.js';

test('invalid coordinate bounds cannot become route endpoints, GPS targets, or plotted positions',()=>{
 for(const p of [{lat:91,lon:12},{lat:41,lon:181},{lat:Infinity,lon:12},{lat:'41',lon:12}]){
  assert.equal(navigationKind(p),'unconfirmed');assert.equal(arrivalEligible(p),false);assert.deepEqual(plotPoints([p]),[]);
 }
 assert.equal(navigationKind({lat:0,lon:0}),'directions');
});