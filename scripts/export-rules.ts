// Writes the built-in rule set as JSON for the clients' offline fallback.
//   npm run rules:export
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { BUILTIN_RULESET } from '../src/lib/rules/engine'

const targets = ['public/mobile-android/app/src/main/assets/rules.json', 'public/extension/rules.json']
for (const t of targets) {
  mkdirSync(dirname(t), { recursive: true })
  writeFileSync(t, JSON.stringify(BUILTIN_RULESET, null, 2) + '\n')
  console.log('wrote', t)
}
