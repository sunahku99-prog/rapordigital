
export function deriveFaseFromClassName(cls?: string): 'A'|'B'|'C'|'D'|'E'|'F' {
  if (!cls) return 'D'
  const up = cls.toUpperCase()
  if (up.startsWith('I') || up.startsWith('II') || up.startsWith('III')) return 'A'
  if (up.startsWith('IV') || up.startsWith('V') || up.startsWith('VI')) return 'B'
  if (up.startsWith('VII') || up.startsWith('VIII') || up.startsWith('IX')) return 'D'
  if (up.startsWith('X') || up.startsWith('XI') || up.startsWith('XII')) return 'F'
  return 'D'
}

export function deriveJenjangFromClassName(cls?: string): 'SD'|'SMP'|'SMA'|'SMK'|'MI'|'MTs'|'MA'|'Other' {
  if (!cls) return 'SMP'
  const up = cls.toUpperCase()
  if (up.startsWith('I') || up.startsWith('II') || up.startsWith('III') || up.startsWith('IV') || up.startsWith('V') || up.startsWith('VI')) return 'SD'
  if (up.startsWith('VII') || up.startsWith('VIII') || up.startsWith('IX')) return 'SMP'
  if (up.startsWith('X') || up.startsWith('XI') || up.startsWith('XII')) return 'SMA'
  return 'Other'
}
