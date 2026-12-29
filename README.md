# is-in-editor

> Check if running in an editor.

[![CI](https://github.com/ntnyq/is-in-editor/workflows/CI/badge.svg)](https://github.com/ntnyq/is-in-editor/actions)
[![NPM VERSION](https://img.shields.io/npm/v/is-in-editor.svg)](https://www.npmjs.com/package/is-in-editor)
[![NPM DOWNLOADS](https://img.shields.io/npm/dy/is-in-editor.svg)](https://www.npmjs.com/package/is-in-editor)
[![LICENSE](https://img.shields.io/github/license/ntnyq/is-in-editor.svg)](https://github.com/ntnyq/is-in-editor/blob/main/LICENSE)

## Install

```shell
npm install is-in-editor
```

```shell
yarn add is-in-editor
```

```shell
pnpm add is-in-editor
```

## Usage

```ts
import { hasEditorEnv, isEditorTerminal, isInEditor } from 'is-in-editor'

// In a VS Code terminal outside CI with TERM_PROGRAM=vscode and VSCODE_PID=12345
isEditorTerminal() // => true
hasEditorEnv() // => true
isInEditor() // => true
isInEditor({ mode: 'loose' }) // => true
isInEditor({ mode: 'strict' }) // => false
```

## API

### `isEditorTerminal(): boolean`

Returns `true` when the process has a recognized terminal marker, even in CI.

### `hasEditorEnv(): boolean`

Returns `true` when at least one recognized editor variable is enabled, even in CI. Terminals can inherit editor variables, so both checks can return `true`.

### `isInEditor(options?: IsInEditorOptions): boolean`

The package exports the `IsInEditorOptions` type. Its only field, `mode`, is optional. The default `'loose'` mode includes recognized editor terminals. Use `'strict'` to exclude them.

Both modes return `false` in CI environments detected by `std-env`. Outside CI, the result depends on the environment variables visible to the current process.

| Outside CI                          | `isEditorTerminal()` | `hasEditorEnv()` | `loose` | `strict` |
| ----------------------------------- | -------------------- | ---------------- | ------- | -------- |
| Terminal marker and editor variable | `true`               | `true`           | `true`  | `false`  |
| Terminal marker only                | `true`               | `false`          | `true`  | `false`  |
| Editor variable only                | `false`              | `true`           | `true`  | `true`   |
| Neither                             | `false`              | `false`          | `false` | `false`  |

## Supported Editors and IDEs

Any one matching variable in a column is enough. A dash means there is no dedicated check for that context.

- For a variable listed by name alone, any nonempty value except the exact string `'false'` counts, including `'0'` and `'False'`.
- For `NAME=value` entries, the value must match exactly, including case.

| Editor                                                                          | Editor variables              | Terminal variables                                      |
| ------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------- |
| [Emacs](https://www.gnu.org/software/emacs/)                                    | `INSIDE_EMACS`                | `INSIDE_EMACS` containing a `,comint` or `,term` marker |
| [gedit](https://gedit-text-editor.org/) with External Tools                     | `GEDIT_CWD`                   | —                                                       |
| [JetBrains IDEs](https://www.jetbrains.com/)                                    | `JETBRAINS_IDE`               | `TERMINAL_EMULATOR=JetBrains-JediTerm`                  |
| [Neovim](https://neovim.io/)                                                    | `NVIM`                        | —                                                       |
| [Pluma](https://github.com/mate-desktop/pluma) with External Tools              | `PLUMA_CWD`                   | —                                                       |
| [RStudio](https://posit.co/products/open-source/rstudio/)                       | —                             | `RSTUDIO_TERM`                                          |
| [Sublime Text with Terminus](https://github.com/randy3k/Terminus)               | —                             | `TERM_PROGRAM=Terminus-Sublime`, `TERMINUS_SUBLIME=1`   |
| [TextMate](https://macromates.com/)                                             | `TM_PID`, `TM_APP_IDENTIFIER` | —                                                       |
| [Vim](https://www.vim.org/)                                                     | `VIM`                         | `VIM_TERMINAL`                                          |
| [VS Code](https://code.visualstudio.com/) and [VSCodium](https://vscodium.com/) | `VSCODE_PID`, `VSCODE_CWD`    | `TERM_PROGRAM=vscode`                                   |
| [Zed](https://zed.dev/)                                                         | `ZED_ENVIRONMENT`             | `ZED_TERM=true`, `TERM_PROGRAM=zed`                     |

In `INSIDE_EMACS`, the terminal marker must end the value or be followed by a colon or comma. For example, `30.1,term`, `30.1,term:0.96`, and `30.1,comint,other` all match.

VS Code derivatives use the same checks when they expose the variables listed above.

Child processes can inherit variables from a parent terminal. For example, Neovim sets `NVIM` for both jobs and terminal sessions, so both modes return `true` when only `NVIM` is present. If Neovim also inherits `TERM_PROGRAM=vscode`, strict mode returns `false`.

## Credits

- [antfu](https://github.com/antfu)'s [eslint-config](https://github.com/antfu/eslint-config)

## License

[MIT](./LICENSE) License © 2023-PRESENT [ntnyq](https://github.com/ntnyq)
