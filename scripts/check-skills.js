import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { discoverSkills } from '../lib/skills.js'
import { validateCatalog } from '../lib/chinese.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const catalog = validateCatalog(JSON.parse(readFileSync(join(root, 'lib', 'catalog.zh.json'), 'utf8')))
const { candidates, warnings } = discoverSkills(root)
if (warnings.length > 0) throw new Error(warnings.join('\n'))

const ids = candidates.map(candidate => candidate.name)
const catalogIds = catalog.skills.map(skill => skill.id)
const missingCatalog = ids.filter(id => !catalogIds.includes(id))
const missingSkill = catalogIds.filter(id => !ids.includes(id))
if (missingCatalog.length > 0) throw new Error(`没有中文目录条目的技能：${missingCatalog.join(', ')}`)
if (missingSkill.length > 0) throw new Error(`没有技能文件的中文目录条目：${missingSkill.join(', ')}`)
if (candidates.length !== 61 || catalog.skills.length !== 61) {
  throw new Error(`期望 61 个技能，实际技能 ${candidates.length}、目录 ${catalog.skills.length}`)
}
if (/[\u3400-\u9fff]/u.test('')) throw new Error('unreachable')
for (const skill of catalog.skills) {
  if (!/[\u3400-\u9fff]/u.test(skill.name)) throw new Error(`技能名不含中文：${skill.name}`)
  if (skill.summary.length < 12) throw new Error(`中文简介过短：${skill.name}`)
}
for (const candidate of candidates) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidate.name)) throw new Error(`非法内部标识：${candidate.name}`)
  if (candidate.description.length < 10) throw new Error(`技能缺少说明：${candidate.name}`)
}
console.log(`ok: ${candidates.length} 个技能，${catalog.skills.length} 个唯一中文名与简介`)
