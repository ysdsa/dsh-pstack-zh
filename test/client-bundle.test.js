import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const catalog = JSON.parse(readFileSync(join(root, 'lib', 'catalog.zh.json'), 'utf8'))
const template = readFileSync(join(root, 'scripts', 'client.template.js'), 'utf8')
const generated = readFileSync(join(root, 'client.js'), 'utf8')

test('client.js 是由当前中文目录和模板生成的最新浏览器模块', () => {
  const digest = createHash('sha256').update(JSON.stringify(catalog)).digest('hex')
  const expected = template
    .replace('/*__CATALOG__*/null', () => JSON.stringify(catalog))
    .replace('__CATALOG_SHA256__', () => digest)
  assert.equal(generated, expected)
  assert.match(generated, /^window\.__ModuleLoader__\.load\(\{/)
  assert.match(generated, /id: 'dsh-pstack-zh'/)
  assert.match(generated, /const PANEL_ID = 'pstack-zh'/)
  assert.match(generated, /ctx\.slots\.inject\('main'/)
  assert.match(generated, /ctx\.slots\.inject\('sidebar\.panellist'/)
  assert.match(generated, /ctx\.inject\(\['inputTriggers'\]/)
  assert.match(generated, /createSlashSource/)
  assert.match(generated, /showGroupTitle: false/)
  assert.match(generated, /name: 'main'/)
  assert.match(generated, /key: PANEL_ID/)
  assert.match(generated, /name: 'sidebar\.panellist'/)
  assert.match(generated, /id: PANEL_ID/)
  assert.match(generated, /PstackPanelIcon/)
  assert.match(generated, /locale: NS/)
  assert.match(generated, /PstackSkillsPage/)
  const slashSource = generated.slice(generated.indexOf('function createSlashSource'), generated.indexOf('function PstackSkillsPage'))
  assert.ok(slashSource.length > 0)
  assert.ok(!slashSource.includes('skill.id'), '/ 中文候选不应匹配隐藏的内部 id，以免抢占 /model 等原生命令')
})

test('manifest 声明了 Web 客户端半边并导出 ./client', () => {
  assert.equal(manifest.exports['./client'], './client.js')
  assert.equal(manifest.dsh.client.platform, 'web')
  assert.equal(manifest.dsh.client.immediately, true)
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  assert.ok(manifest.files.includes('client.js'))
})

test('浏览器模块内嵌全部中文目录、不使用网络或动态执行原语', () => {
  for (const skill of catalog.skills) {
    assert.ok(generated.includes(JSON.stringify(skill.name)), skill.name)
  }
  for (const pattern of [/\bfetch\s*\(/, /\beval\s*\(/, /\bnew\s+Function\b/, /\bimport\s*\(/, /https?:\/\//]) {
    assert.doesNotMatch(generated, pattern)
  }
  assert.match(generated, /navigator\.clipboard/)
  assert.match(generated, /navigator\.clipboard\.writeText\(command\)/)
  assert.match(generated, /aria-describedby/)
  assert.match(generated, /container:pzh-page \/ inline-size/)
  assert.match(generated, /searchRef\.current\.focus\(\)/)
  assert.match(generated, /切回会话输入框粘贴/)
  assert.match(generated, /sidebar\.panellist/)
  assert.match(generated, /inputTriggers/)
  assert.match(generated, /groupIcon/)
  assert.match(generated, /pzh-toast/)
})
