import { isInEditor } from 'is-in-editor'
import type { IsInEditorOptions } from 'is-in-editor'

const options: IsInEditorOptions = { mode: 'strict' }
const result: boolean = isInEditor(options)

if (typeof result !== 'boolean') {
  throw new TypeError('Expected isInEditor to return a boolean')
}
