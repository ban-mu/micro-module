<template>
  <div class="chat-page">
    <div class="page-card chat-card">
      <div ref="scrollEl" class="chat-scroll">
        <div v-for="(msg, index) in messages" :key="index" class="msg" :class="`msg--${msg.role}`">
          <a-avatar :style="{ background: msg.role === 'user' ? '#4c8dff' : '#2f9e6b' }">
            {{ msg.role === 'user' ? '我' : 'AI' }}
          </a-avatar>
          <div class="msg-body">
            <v-md-preview v-if="msg.role === 'assistant'" :text="msg.content" />
            <div v-else class="msg-user-text">{{ msg.content }}</div>
          </div>
        </div>

        <div v-if="sending" class="msg msg--assistant">
          <a-avatar style="background: #2f9e6b">AI</a-avatar>
          <div class="msg-body msg-loading"><a-spin size="small" /> 正在整理答案…</div>
        </div>
      </div>

      <div class="chat-quick">
        <span>快捷提问：</span>
        <a-tag v-for="item in quickAsks" :key="item" class="quick-tag" @click="ask(item)">{{ item }}</a-tag>
      </div>

      <div class="chat-input">
        <a-textarea
          v-model:value="draft"
          :rows="3"
          placeholder="试试问：R4 的基金适合定投吗？"
          @press-enter="onEnter"
        />
        <div class="chat-actions">
          <span class="chat-hint">草稿自动保存：lodash debounce + localStorage</span>
          <a-button type="primary" :loading="sending" :disabled="!draft.trim()" @click="send">发送</a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { debounce } from 'lodash-es'
import { sendChat } from '@/api/finance'

const DRAFT_KEY = 'vue-vite-chat-draft'
const quickAsks = ['现在有哪些活动？', 'R4 的基金适合定投吗？', '风险等级怎么选？']

const messages = ref([
  {
    role: 'assistant',
    content: `你好，我是理财助手。可以问我 **基金、活动、风险等级** 相关的问题。

- 所有回答都由 axios 调用 mock 接口拿到；
- 回答内容走 markdown 渲染，支持表格、代码块；
- 退出页面再回来，草稿还在。`
  }
])

const draft = ref('')
const sending = ref(false)
const scrollEl = ref(null)

const saveDraft = debounce((value) => {
  if (value) {
    localStorage.setItem(DRAFT_KEY, value)
  } else {
    localStorage.removeItem(DRAFT_KEY)
  }
}, 300)

watch(draft, saveDraft)

async function scrollToBottom() {
  await nextTick()
  if (scrollEl.value) {
    scrollEl.value.scrollTop = scrollEl.value.scrollHeight
  }
}

async function send() {
  const question = draft.value.trim()
  if (!question || sending.value) return

  messages.value.push({ role: 'user', content: question })
  draft.value = ''
  localStorage.removeItem(DRAFT_KEY)
  sending.value = true
  scrollToBottom()

  try {
    const { answer } = await sendChat(question)
    messages.value.push({ role: 'assistant', content: answer })
  } catch (error) {
    messages.value.push({ role: 'assistant', content: `请求失败：${error.message}` })
  } finally {
    sending.value = false
    scrollToBottom()
  }
}

function onEnter(event) {
  // shift + enter 换行，直接回车发送
  if (!event.shiftKey) {
    event.preventDefault()
    send()
  }
}

function ask(question) {
  draft.value = question
  send()
}

onMounted(() => {
  draft.value = localStorage.getItem(DRAFT_KEY) || ''
  scrollToBottom()
})
</script>

<style lang="less" scoped>
.chat-card {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 190px);
  min-height: 520px;
  padding: 0;
  overflow: hidden;
}

.chat-scroll {
  flex: 1;
  overflow: auto;
  padding: 20px 22px;
  background: @bg;
}

.msg {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.msg--user {
  flex-direction: row-reverse;
}

.msg-body {
  max-width: 78%;
  background: #fff;
  border: 1px solid @border;
  border-radius: @radius;
  padding: 10px 14px;
  overflow: hidden;
}

.msg--user .msg-body {
  background: @brand-soft;
  border-color: #cdeee0;
}

.msg-user-text {
  white-space: pre-wrap;
  font-size: 14px;
}

.msg-loading {
  display: flex;
  align-items: center;
  gap: 8px;
  color: @text-sub;
  font-size: 13px;
}

.chat-quick {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  border-top: 1px solid @border;
  font-size: 12px;
  color: @muted;

  .quick-tag {
    cursor: pointer;
  }
}

.chat-input {
  padding: 12px 22px 16px;
  border-top: 1px solid @border;
  background: #fff;
}

.chat-actions {
  .flex-between();
  margin-top: 8px;
}

.chat-hint {
  .text-muted();
}

:deep(.v-md-editor-preview) {
  padding: 0;
  background: transparent;
}

:deep(.v-md-editor-preview .github-markdown-body) {
  padding: 0;
  font-size: 14px;
}
</style>
