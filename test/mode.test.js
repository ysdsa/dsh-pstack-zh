import assert from 'node:assert/strict'
import test from 'node:test'
import { parseModeArgument, readModeState, renderReminder } from '../lib/mode.js'

test('模式参数支持英文和中文', () => {
  assert.equal(parseModeArgument(''), 'status')
  assert.equal(parseModeArgument('on'), 'on')
  assert.equal(parseModeArgument('开'), 'on')
  assert.equal(parseModeArgument('开启'), 'on')
  assert.equal(parseModeArgument('off'), 'off')
  assert.equal(parseModeArgument('关闭'), 'off')
  assert.equal(parseModeArgument('状态'), 'status')
  assert.equal(parseModeArgument('???'), undefined)
})

test('会话状态从最后一个 on/off 命令推导', () => {
  const events = [
    { type: 'command/run', data: { name: 'pstack-mode', args: '开' } },
    { type: 'command/run', data: { name: 'other', args: 'off' } },
    { type: 'command/run', data: { name: 'pstack-mode', args: '状态' } },
  ]
  const session = { seq: events.length, eventAt: index => events[index] }
  assert.equal(readModeState(session), 'on')
  events.push({ type: 'command/run', data: { name: 'pstack-mode', args: '关' } })
  session.seq = events.length
  assert.equal(readModeState(session), 'off')
  assert.equal(readModeState(undefined), 'off')
})

test('提醒已切换到当前 DSH 任务工具、中文载入入口和安全边界', () => {
  const text = renderReminder({ root: '/virtual/pstack', routes: '## pstack role routes\n\n- role: inherit-parent' })
  assert.match(text, /主模式已开启/)
  assert.match(text, /pstack_skill_zh\(name="主模式"\)/)
  assert.match(text, /timeline_tree/)
  assert.match(text, /timeline_tasks/)
  assert.match(text, /todo_write/)
  assert.match(text, /## pstack role routes/)
})
