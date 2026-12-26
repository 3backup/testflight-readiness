import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assess } from './index.js'
const sample = JSON.parse(readFileSync(new URL('./examples/missing.json',import.meta.url)))
const now = Date.parse(sample.observed.checkedAt)
const groups = [...sample.observed.groups,{name:'beta',status:'testing'}]
const check = (patch, t=now) => assess({...sample, observed:{...sample.observed,groups,...patch}},t).status

test('fresh matching snapshot', () => assert.equal(check({},now+1800000),'ready'))
test('missing evidence', () => {
  assert.equal(assess(sample, now).status,'unverified')
  assert.equal(assess({target:sample.target}, now).status,'unverified')
  for (const k of ['version','app','build']) assert.equal(check({[k]:'other'}),'unverified')
})
test('expired or future', () => {
  for (const t of [now-1,now+1800001]) assert.equal(check({},t),'unverified')
})
test('pending evidence', () => {
  assert.equal(check({processed:false}),'wait')
  for (const status of ['pending','unavailable','unknown']) {
    assert.equal(check({groups:[groups[0],{name:'beta',status}]}),status==='unknown'?'unverified':'wait')
  }
})
test('bad fields cannot pass', () => {
  for (const patch of [{checkedAt:'2026-02-30T12:00:00Z'},{processed:'true'},
    {groups:[...groups,groups[0]]},{groups:[{name:'beta',status:'Ready'}]}]) assert.throws(()=>check(patch))
  for (const names of [new Array(1),[],['a','a'],[null]]) assert.throws(()=>assess({target:{...sample.target,groups:names}}))
})
