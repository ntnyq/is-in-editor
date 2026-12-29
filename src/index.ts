import { env, isCI } from 'std-env'

/**
 * Detection modes for editor-hosted terminals.
 */
const CHECK_MODE = {
  /**
   * Count recognized editor terminals as editor sessions.
   */
  loose: 'loose',
  /**
   * Exclude recognized editor terminals even when editor variables are set.
   */
  strict: 'strict',
} as const

/**
 * Options for {@link isInEditor}.
 */
export interface IsInEditorOptions {
  /**
   * Detection mode.
   *
   * - `loose`: includes recognized editor terminals.
   * - `strict`: excludes recognized editor terminals.
   *
   * @default 'loose'
   */
  mode?: (typeof CHECK_MODE)[keyof typeof CHECK_MODE]
}

/**
 * Check whether an environment flag is enabled.
 *
 * @param val - The flag value, or `undefined` if unset.
 * @returns `true` for boolean `true` or a nonempty string other than `'false'`.
 *
 * @see https://github.com/unjs/std-env/blob/main/src/_utils.ts
 */
function toBoolean(val: boolean | string | undefined) {
  return Boolean(val) && val !== 'false'
}

/**
 * Check for environment variables specific to editor-hosted terminals.
 *
 * @returns `true` if any recognized terminal marker is present.
 */
function isEditorTerminal() {
  return (
    // VS Code and compatible editors identify their integrated terminal as vscode.
    env.TERM_PROGRAM === 'vscode'
    // Zed exposes either the terminal program name or a dedicated flag.
    || env.TERM_PROGRAM === 'zed'
    || env.ZED_TERM === 'true'
    // JetBrains IDEs identify their embedded JediTerm emulator.
    || env.TERMINAL_EMULATOR === 'JetBrains-JediTerm'
    // Vim sets VIM_TERMINAL for processes running in a terminal buffer.
    || toBoolean(env.VIM_TERMINAL)
    // Match Emacs comint or term fields up to a version separator, comma, or end.
    || /,(?:comint|term)(?::|,|$)/.test(env.INSIDE_EMACS ?? '')
    // Sublime Text's Terminus package can identify itself through either variable.
    || env.TERM_PROGRAM === 'Terminus-Sublime'
    || env.TERMINUS_SUBLIME === '1'
    // RStudio sets RSTUDIO_TERM for integrated terminal sessions.
    || toBoolean(env.RSTUDIO_TERM)
  )
}

/**
 * Check for general editor variables that terminal sessions can also inherit.
 *
 * @returns `true` if any recognized editor flag is enabled.
 */
function isEditorEnv() {
  return (
    // VS Code and compatible editors can expose a process ID or working directory.
    toBoolean(env.VSCODE_PID)
    || toBoolean(env.VSCODE_CWD)
    // JetBrains IDEs expose the IDE name.
    || toBoolean(env.JETBRAINS_IDE)
    // Vim exposes its installation directory.
    || toBoolean(env.VIM)
    // Neovim exposes its server address to both jobs and terminal sessions.
    || toBoolean(env.NVIM)
    // Accept any enabled Zed environment, including CLI and worktree shells.
    || toBoolean(env.ZED_ENVIRONMENT)
    // INSIDE_EMACS also identifies Emacs processes without comint or term markers.
    || toBoolean(env.INSIDE_EMACS)
  )
}

/**
 * Detect an editor session from the current process environment.
 *
 * @param options - Control whether editor-hosted terminals count as editor sessions.
 * @returns `false` in CI. Otherwise, recognized terminals return `true` only in
 * loose mode. All other sessions require a recognized editor variable.
 *
 * @example
 *
 * ```typescript
 * import { isInEditor } from 'is-in-editor'
 *
 * // In a VS Code terminal outside CI with TERM_PROGRAM=vscode
 * isInEditor() // => true
 * isInEditor({ mode: 'strict' }) // => false
 * ```
 */
export function isInEditor(options: IsInEditorOptions = {}): boolean {
  const { mode = CHECK_MODE.loose } = options

  if (isCI) {
    return false
  }

  // Terminal markers take precedence over inherited editor variables.
  if (isEditorTerminal()) {
    return mode === CHECK_MODE.loose
  }

  return isEditorEnv()
}
