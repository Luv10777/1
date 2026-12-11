import test from 'node:test'
import assert from 'node:assert/strict'
import { rememberScreenText, rememberedScreenText, videoScreenTextFields, videoScreenTextLabel } from './videoScreenText.js'

test('requests only carry the screen text choice when it is turned off', () => {
  assert.deepEqual(videoScreenTextFields({ screenText: false }), { screenText: false })
  assert.deepEqual(videoScreenTextFields({ screenText: true }), {})
  assert.deepEqual(videoScreenTextFields({}), {})
  assert.equal(videoScreenTextLabel(false), '无画面文字')
  assert.equal(videoScreenTextLabel(true), '')
})

test('the last choice is remembered per account and defaults to allowing screen text', () => {
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  assert.equal(rememberedScreenText(7, storage), true)
  rememberScreenText(7, false, storage)
  assert.equal(rememberedScreenText(7, storage), false)
  assert.equal(rememberedScreenText(8, storage), true, 'another account keeps its own choice')
  rememberScreenText(7, true, storage)
  assert.equal(rememberedScreenText(7, storage), true)
  const broken = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
  assert.equal(rememberedScreenText(7, broken), true)
  assert.doesNotThrow(() => rememberScreenText(7, false, broken))
})
