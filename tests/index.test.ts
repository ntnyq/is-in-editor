import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isInEditor } from '../src'

const runtime = vi.hoisted(() => ({
  isCI: false,
}))

vi.mock(import('std-env'), async importOriginal => ({
  ...(await importOriginal()),
  get isCI() {
    return runtime.isCI
  },
}))

const editorCases = [
  ['VSCODE_PID', '12345'],
  ['VSCODE_CWD', '/home/user/project'],
  ['VIM', '/usr/share/vim'],
  ['NVIM', '/tmp/nvim.sock'],
  ['JETBRAINS_IDE', 'WebStorm'],
  ['INSIDE_EMACS', '30.1'],
  ['ZED_ENVIRONMENT', 'cli'],
  ['ZED_ENVIRONMENT', 'worktree-shell'],
]

const terminalCases = [
  ['TERM_PROGRAM', 'vscode'],
  ['TERM_PROGRAM', 'zed'],
  ['ZED_TERM', 'true'],
  ['TERMINAL_EMULATOR', 'JetBrains-JediTerm'],
  ['VIM_TERMINAL', '901'],
  ['INSIDE_EMACS', '30.1,term:0.96'],
  ['INSIDE_EMACS', '30.1,comint'],
  ['TERM_PROGRAM', 'Terminus-Sublime'],
  ['TERMINUS_SUBLIME', '1'],
  ['RSTUDIO_TERM', 'terminal-1'],
]

describe('is-in-editor', () => {
  beforeEach(() => {
    runtime.isCI = false

    for (const [key] of [...editorCases, ...terminalCases]) {
      vi.stubEnv(key, undefined)
    }
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns false without editor signals', () => {
    expect(isInEditor()).toBe(false)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it.each(editorCases)('detects %s=%s in both modes', (key, value) => {
    vi.stubEnv(key, value)

    expect(isInEditor()).toBe(true)
    expect(isInEditor({ mode: 'strict' })).toBe(true)
  })

  it.each([...editorCases, ...terminalCases])(
    'ignores %s=%s in CI',
    (key, value) => {
      vi.stubEnv(key, value)
      runtime.isCI = true

      expect(isInEditor({ mode: 'loose' })).toBe(false)
      expect(isInEditor({ mode: 'strict' })).toBe(false)
    },
  )

  it.each(terminalCases)('excludes %s=%s only in strict mode', (key, value) => {
    vi.stubEnv(key, value)

    expect(isInEditor()).toBe(true)
    expect(isInEditor({ mode: 'loose' })).toBe(true)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it.each<Record<string, string>>([
    { TERM_PROGRAM: 'vscode', VSCODE_PID: '12345' },
    { TERM_PROGRAM: 'vscode', NVIM: '/tmp/nvim.sock' },
    { ZED_TERM: 'true', ZED_ENVIRONMENT: 'worktree-shell' },
    { VIM_TERMINAL: '901', VIM: '/usr/share/vim' },
    { TERMINAL_EMULATOR: 'JetBrains-JediTerm', JETBRAINS_IDE: 'WebStorm' },
  ])('prioritizes the terminal marker in %o', signals => {
    for (const [key, value] of Object.entries(signals)) {
      vi.stubEnv(key, value)
    }

    expect(isInEditor()).toBe(true)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
    runtime.isCI = true
    expect(isInEditor()).toBe(false)
  })

  it.each([
    ['TERM_PROGRAM', 'iTerm.app'],
    ['TERMINAL_EMULATOR', 'other'],
    ['TERMINUS_SUBLIME', '0'],
    ['ZED_TERM', 'false'],
    ['ZED_IMPERSONATE', 'user'],
    ['EMACS', '/usr/bin/emacs'],
    ['ELLSP_EMACS', '1'],
    ['EASK_EMACS', '1'],
  ])('ignores %s=%s', (key, value) => {
    vi.stubEnv(key, value)

    expect(isInEditor()).toBe(false)
    expect(isInEditor({ mode: 'strict' })).toBe(false)
  })

  it('ignores empty and disabled editor signals', () => {
    vi.stubEnv('VIM', '')
    vi.stubEnv('NVIM', 'false')

    expect(isInEditor()).toBe(false)
  })
})
