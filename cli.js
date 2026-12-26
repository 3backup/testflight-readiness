#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { assess } from './index.js'

const args = process.argv.slice(2)
try {
  if (args.length !== 1) throw new Error()
  const demo = args[0] === '--demo'
  const file = demo ? new URL('./examples/missing.json', import.meta.url) : args[0]
  const input = JSON.parse(readFileSync(file, 'utf8'))
  const report = assess(input, demo ? Date.parse('2026-01-02T09:05:00Z') : Date.now())
  console.log(JSON.stringify(report))
  process.exitCode = report.status === 'ready' ? 0 : 1
} catch {
  console.error('Usage: testflight-readiness snapshot.json | --demo. Check input fields and UTC time.')
  process.exitCode = 2
}
