import { vi } from 'vitest'

export const EDITOR_CASES = [
  ['VSCODE_PID', '12345'],
  ['VSCODE_CWD', '/home/user/project'],
  ['VIM', '/usr/share/vim'],
  ['NVIM', '/tmp/nvim.sock'],
  ['JETBRAINS_IDE', 'WebStorm'],
  ['INSIDE_EMACS', '30.1'],
  ['ZED_ENVIRONMENT', 'cli'],
  ['ZED_ENVIRONMENT', 'worktree-shell'],
  ['TM_PID', '12345'],
  ['TM_APP_IDENTIFIER', 'com.macromates.TextMate'],
  ['GEDIT_CWD', '/home/user/project'],
  ['PLUMA_CWD', '/home/user/project'],
]

export const TERMINAL_CASES = [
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

export function resetEditorEnv() {
  for (const [key] of [...EDITOR_CASES, ...TERMINAL_CASES]) {
    vi.stubEnv(key, undefined)
  }
}
