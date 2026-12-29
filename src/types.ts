import type { CHECK_MODE } from './constants.ts'

/**
 * Options for `isInEditor`.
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
