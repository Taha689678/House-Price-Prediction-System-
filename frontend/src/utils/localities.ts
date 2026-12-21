/** The same matching rule as backend/ml/localities.py: capitals, spaces and punctuation are ignored. */
const matchKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')

const ALIASES: Record<string, string> = {
  'Karachi|gulshaneiqbaltown': 'gulshaneiqbal',
  'Karachi|bahriatown': 'bahriatownkarachi',
}

/** The stored spelling of a typed name, or undefined when it is not in the list. */
export function findName(city: string, typed: string, names: string[]) {
  const key = matchKey(typed)
  const wanted = ALIASES[`${city}|${key}`] ?? key
  return names.find((name) => matchKey(name) === wanted)
}
