/**
 * Detection modes for editor-hosted terminals.
 */
export const CHECK_MODE = {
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
 * Editor variables that terminal sessions can also inherit.
 */
export const EDITOR_ENV_KEYS = [
  // VS Code and compatible editors can expose a process ID or working directory.
  'VSCODE_PID',
  'VSCODE_CWD',
  // JetBrains IDEs expose the IDE name.
  'JETBRAINS_IDE',
  // Vim exposes its installation directory.
  'VIM',
  // Neovim exposes its server address to both jobs and terminal sessions.
  'NVIM',
  // Accept any enabled Zed environment, including CLI and worktree shells.
  'ZED_ENVIRONMENT',
  // INSIDE_EMACS also identifies Emacs processes without comint or term markers.
  'INSIDE_EMACS',
  // TextMate passes its process ID and application identifier to commands.
  'TM_PID',
  'TM_APP_IDENTIFIER',
  // The External Tools plugins in gedit and Pluma expose the working directory.
  'GEDIT_CWD',
  'PLUMA_CWD',
] as const
