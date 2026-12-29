import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hasEditorEnv, isEditorTerminal } from '../src'
import { EDITOR_CASES, resetEditorEnv, TERMINAL_CASES } from './env'

beforeEach(resetEditorEnv)

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('isEditorTerminal', () => {
  it.each(TERMINAL_CASES)('recognizes %s=%s', (key, value) => {
    vi.stubEnv(key, value)

    expect(isEditorTerminal()).toBe(true)
  })

  it.each([
    ['TERM_PROGRAM', 'iTerm.app'],
    ['TERMINAL_EMULATOR', 'other'],
    ['TERMINUS_SUBLIME', '0'],
    ['ZED_TERM', 'false'],
    ['INSIDE_EMACS', '30.1,terminal'],
    ['INSIDE_EMACS', '30.1,comint-mode'],
    ['VIM_TERMINAL', 'false'],
    ['RSTUDIO_TERM', ''],
  ])('ignores %s=%s', (key, value) => {
    vi.stubEnv(key, value)

    expect(isEditorTerminal()).toBe(false)
  })
})

describe('hasEditorEnv', () => {
  it.each(EDITOR_CASES)('recognizes %s=%s', (key, value) => {
    vi.stubEnv(key, value)

    expect(hasEditorEnv()).toBe(true)
    expect(isEditorTerminal()).toBe(false)
  })

  it('ignores terminal markers without editor variables', () => {
    vi.stubEnv('TERM_PROGRAM', 'vscode')

    expect(hasEditorEnv()).toBe(false)
  })

  it('ignores empty and disabled variables', () => {
    vi.stubEnv('VIM', '')
    vi.stubEnv('NVIM', 'false')

    expect(hasEditorEnv()).toBe(false)
  })
})
