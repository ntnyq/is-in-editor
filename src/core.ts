import { env, isCI } from 'std-env'
import { CHECK_MODE, EDITOR_ENV_KEYS } from './constants.ts'
import type { IsInEditorOptions } from './types.ts'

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
 * CI status does not affect this check.
 *
 * @example
 *
 * ```typescript
 * import { isEditorTerminal } from 'is-in-editor'
 *
 * // With TERM_PROGRAM=vscode
 * isEditorTerminal() // => true
 * ```
 */
export function isEditorTerminal(): boolean {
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
 * Check whether the process has any enabled editor environment variables.
 * This includes variables inherited by editor terminals.
 *
 * @returns `true` if any recognized variable has a nonempty value other than `'false'`.
 * CI status does not affect this check.
 *
 * @example
 *
 * ```typescript
 * import { hasEditorEnv } from 'is-in-editor'
 *
 * // With VSCODE_PID=12345
 * hasEditorEnv() // => true
 * ```
 */
export function hasEditorEnv(): boolean {
  return EDITOR_ENV_KEYS.some(key => toBoolean(env[key]))
}

/**
 * Detect an editor session from the current process environment.
 *
 * @param options - Control whether editor-hosted terminals count as editor sessions.
 * @returns `false` in CI. Otherwise, recognized terminals return `true` only in
 * loose mode. All other sessions require an enabled editor variable.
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

  return hasEditorEnv()
}
