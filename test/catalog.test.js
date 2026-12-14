import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import {
  findChineseInvocations,
  renderCompactCatalog,
  renderDetailedCatalog,
  resolveCatalogEntry,
  validateCatalog,
} from '../lib/chinese.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const catalog = validateCatalog(JSON.parse(readFileSync(join(root, 'lib', 'catalog.zh.json'), 'utf8')))

test('中文目录有 61 个唯一的中文技能名、分组与简介', () => {
  assert.equal(catalog.skills.length, 61)
  assert.equal(new Set(catalog.skills.map(skill => skill.id)).size, 61)
  assert.equal(new Set(catalog.skills.map(skill => skill.name)).size, 61)
  assert.equal(new Set(catalog.skills.map(skill => skill.group)).size, catalog.groups.length)
  for (const skill of catalog.skills) {
    assert.match(skill.name, /[\u3400-\u9fff]/u)
    assert.ok(skill.summary.length >= 12, skill.name)
  }
})

test('按中文名或内部标识解析，容忍开头斜杠和额外空白', () => {
  assert.equal(resolveCatalogEntry(catalog, '主模式')?.id, 'poteto-mode')
  assert.equal(resolveCatalogEntry(catalog, '/主模式')?.id, 'poteto-mode')
  assert.equal(resolveCatalogEntry(catalog, 'poteto-mode')?.name, '主模式')
  assert.equal(resolveCatalogEntry(catalog, ' TypeScript 最佳实践 ')?.id, 'typescript-best-practices')
  assert.equal(resolveCatalogEntry(catalog, '不存在'), undefined)
})

test('中文目录上下文紧凑且包含每组的技能名', () => {
  const text = renderCompactCatalog(catalog)
  assert.match(text, /本插件提供 61 个中文技能/)
  assert.match(text, /pstack_skill_zh\(name="中文技能名"\)/)
  assert.match(text, /主模式/)
  assert.match(text, /教训变结构/)
  assert.match(text, /宿主权限/)
  const detail = renderDetailedCatalog(catalog)
  for (const skill of catalog.skills) {
    assert.ok(detail.includes(`/${skill.name}`), skill.name)
    assert.ok(detail.includes(skill.id), skill.id)
  }
})

test('只把普通用户输入里的 `/中文名` 当作调用', () => {
  const user = text => ({ role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text }] })
  assert.deepEqual(findChineseInvocations([user('/主模式 修复这个缺陷')], catalog).map(skill => skill.name), ['主模式'])
  assert.deepEqual(findChineseInvocations([user('请用 /主模式，先复现再修。')], catalog).map(skill => skill.name), ['主模式'])
  assert.deepEqual(findChineseInvocations([user('/主模式 /说人话')], catalog).map(skill => skill.name), ['主模式', '说人话'])
  assert.deepEqual(findChineseInvocations([user('/usr/bin 和 /主模式助手')], catalog), [])
  assert.deepEqual(findChineseInvocations([{ ...user('/主模式'), source: { kind: 'skill-catalog' } }], catalog), [])
  assert.deepEqual(findChineseInvocations([{ ...user('/主模式'), source: { kind: 'tool' } }], catalog), [])
})

test('中文名不能含空白或内部斜杠，重复项必须报错', () => {
  assert.throws(() => validateCatalog({ groups: ['g'], skills: [{ id: 'a', name: '带 空格', group: 'g', summary: '这是一条足够长的简介' }] }))
  assert.throws(() => validateCatalog({
    groups: ['g'],
    skills: [
      { id: 'a', name: '同名', group: 'g', summary: '这是一条足够长的简介' },
      { id: 'b', name: '同名', group: 'g', summary: '这是一条足够长的简介' },
    ],
  }))
})
