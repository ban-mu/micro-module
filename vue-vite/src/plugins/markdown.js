import VMdPreview from '@kangc/v-md-editor/lib/preview'
import '@kangc/v-md-editor/lib/style/base-editor.css'
import '@kangc/v-md-editor/lib/style/preview.css'
import githubTheme from '@kangc/v-md-editor/lib/theme/github.js'
import '@kangc/v-md-editor/lib/theme/style/github.css'

/**
 * markdown 预览：注册 <v-md-preview :text="md" />
 * 活动和问答里的富文本都由它渲染，样式走 github 主题。
 */
export function installMarkdown(app) {
  VMdPreview.use(githubTheme, {})
  app.use(VMdPreview)
}
