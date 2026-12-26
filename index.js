const label = x => typeof x === 'string' && x.length > 0 && x.trim() === x && !/[\x00-\x1f\x7f]/.test(x)
function requireInput(condition) {
  if (!condition) throw new TypeError('Invalid release evidence')
}

function instant(value) {
  requireInput(typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value))
  const t = Date.parse(value)
  requireInput(Number.isFinite(t) && new Date(t).toISOString() === value.replace('Z', '.000Z'))
  return t
}

export function assess(snapshot, now = Date.now()) {
  const { target, observed } = snapshot ?? {}
  requireInput(Number.isFinite(now) && label(target?.app) && label(target.version) && label(target.build))
  requireInput(Array.isArray(target.groups) && target.groups.length > 0 && [...target.groups].every(label))
  requireInput(new Set(target.groups).size === target.groups.length)
  if (observed == null) return { status: 'unverified', reasons: ['missing-observation'] }
  requireInput(label(observed.app) && label(observed.version) && label(observed.build))
  requireInput(typeof observed.processed === 'boolean' && Array.isArray(observed.groups))
  const age = now - instant(observed.checkedAt)
  const groups = new Map()
  for (const row of observed.groups) {
    requireInput(label(row?.name) && !groups.has(row.name))
    requireInput(['testing','pending','unavailable','unknown'].includes(row.status))
    groups.set(row.name, row.status)
  }
  const missing = []
  const pending = []
  if (age < 0 || age > 30 * 60_000) missing.push('outside-check-window')
  for (const key of ['app','version','build']) {
    if (target[key] !== observed[key]) missing.push('different-' + key)
  }
  if (!observed.processed) pending.push('processing')
  for (const name of target.groups) {
    const status = groups.get(name)
    if (!status || status === 'unknown') missing.push('unverified-group')
    else if (status !== 'testing') pending.push('group-' + status)
  }
  return {
    status: missing.length ? 'unverified' : pending.length ? 'wait' : 'ready',
    reasons: [...missing, ...pending]
  }
}
