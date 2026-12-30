// Read-only meter: neutral 1.000, sign, edge clamping and invalid-data handling.
'use strict';
const assert=require('assert/strict'),{reading}=require('../../afc-meter.js');
assert.deepEqual(reading(1),{value:1,delta:0,x:100});
assert.equal(reading(1.05).delta.toFixed(1),'5.0');assert.ok(Math.abs(reading(1.05).x-122.5)<1e-8);
assert.equal(reading(.9).delta.toFixed(1),'-10.0');assert.ok(Math.abs(reading(.9).x-55)<1e-8);
assert.equal(reading(2).delta,100);assert.equal(reading(2).x,190);
assert.equal(reading(.13).x,10);
for(const bad of [null,undefined,NaN,Infinity,0,-1,'1.05'])assert.deepEqual(reading(bad),{value:null,delta:null,x:null});
console.log('PASS AFC meter neutral, signed deviation, honest out-of-range reading and unknown data');
