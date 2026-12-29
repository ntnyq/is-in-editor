import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hasEditorEnv, isEditorTerminal, isInEditor } from '../src'
import { resetEditorEnv } from './env'

const runtime = vi.hoisted(() => ({
  isCI: false,
}))

vi.mock(import('std-env'), async importOriginal => ({
  ...(await importOriginal()),
  get isCI() {
    return runtime.isCI
  },
}))

describe('isInEditor', () => {
  beforeEach(() => {
    runtime.isCI = false
    resetEditorEnv()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('applies the CI override only to isInEditor', () => {
    runtime.isCI = true
    vi.stubEnv('INSIDE_EMACS', '30.1,comint,process')

    expect(hasEditorEnv()).toBe(true)
    expect(isEditorTerminal()).toBe(true)
    expect(isInEditor()).toBe(false)
  })

  it('ignores terminal markers in CI without editor variables', () => {
    runtime.isCI = true
    vi.stubEnv('TERM_PROGRAM', 'vscode')

    expect(isInEditor({ mode: 'loose' })).toBe(false)
  })

  it('ignores editor variables in both modes in CI', () => {
    runtime.isCI = true
    vi.stubEnv('VSCODE_PID', '12345')

    expect(isInEditor({ mode: 'loose' })).toBe(false)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it('returns false without editor signals', () => {
    expect(isInEditor()).toBe(false)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it('accepts editor variables in both modes', () => {
    vi.stubEnv('NVIM', '/tmp/nvim.sock')

    expect(isInEditor()).toBe(true)
    expect(isInEditor({ mode: 'strict' })).toBe(true)
  })

  it('includes editor terminals by default and in loose mode', () => {
    vi.stubEnv('TERM_PROGRAM', 'vscode')

    expect(isInEditor()).toBe(true)
    expect(isInEditor({ mode: 'loose' })).toBe(true)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it('prioritizes terminal markers over inherited editor variables', () => {
    vi.stubEnv('TERM_PROGRAM', 'vscode')
    vi.stubEnv('NVIM', '/tmp/nvim.sock')

    expect(isInEditor()).toBe(true)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it('ignores unrelated Zed and Emacs variables', () => {
    vi.stubEnv('ZED_IMPERSONATE', 'user')
    vi.stubEnv('EMACS', '/usr/bin/emacs')
    vi.stubEnv('ELLSP_EMACS', '1')
    vi.stubEnv('EASK_EMACS', '1')

    expect(isInEditor()).toBe(false)
  })
})
