<template>
  <div class="modal" @click.self="$emit('close')">
    <div class="rewrite-modal">
      <div class="modal-header">
        <h3>🔄 AI 重写建议</h3>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>

      <div class="comparison-view">
        <div class="original-view">
          <h4>原始章节</h4>
          <div class="chapter-title">{{ originalChapter.title }}</div>
          <div class="chapter-content" v-html="originalContentHtml"></div>
          <div class="issue-badge" v-if="suggestion.details">
            <span class="badge danger">问题</span>
            <span>{{ suggestion.message }}</span>
          </div>
        </div>

        <div class="rewritten-view" v-if="rewrittenContent">
          <h4>AI 重写版本</h4>
          <div class="chapter-content" v-html="rewrittenContentHtml"></div>
          <div class="improvement-badge">
            <span class="badge success">改进点</span>
            <ul>
              <li>修正了逻辑矛盾</li>
              <li>保持人物性格一致</li>
              <li>优化了叙事节奏</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="modal-actions" v-if="rewrittenContent">
        <button @click="acceptRewrite" class="primary">✅ 采纳重写版本</button>
        <button @click="regenerate" :disabled="regenerating">
          🔄 {{ regenerating ? '重新生成中...' : '重新生成' }}
        </button>
        <button @click="showDiff = true">📊 查看差异对比</button>
      </div>

      <div class="loading" v-else>
        <p>🤖 AI 正在分析并生成重写建议...</p>
      </div>

      <!-- 差异对比弹窗 -->
      <div v-if="showDiff" class="diff-modal" @click.self="showDiff = false">
        <div class="diff-content">
          <h3>章节差异对比</h3>
          <div class="diff-view">
            <div class="diff-header">
              <span>原始版本</span>
              <span>重写版本</span>
            </div>
            <div class="diff-lines">
              <div v-for="(diff, idx) in diffResult" :key="idx" :class="['diff-line', diff.type]">
                <span class="diff-original">{{ diff.original }}</span>
                <span class="diff-rewritten">{{ diff.rewritten }}</span>
              </div>
            </div>
          </div>
          <button @click="showDiff = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGraphStore } from '../stores/chapterGraph'
import { aiService } from '../utils/ai'

const props = defineProps({
  originalChapter: Object,
  suggestion: Object,
  writingStyle: Object
})

const emit = defineEmits(['accept', 'close'])

const graphStore = useGraphStore()
const regenerating = ref(false)
const rewrittenContent = ref(null)
const showDiff = ref(false)

const originalContentHtml = computed(() => {
  return props.originalChapter?.content?.replace(/\n/g, '<br>') || ''
})

const rewrittenContentHtml = computed(() => {
  return rewrittenContent.value?.replace(/\n/g, '<br>') || ''
})

const diffResult = computed(() => {
  if (!rewrittenContent.value) return []
  
  const originalLines = props.originalChapter.content.split('\n')
  const rewrittenLines = rewrittenContent.value.split('\n')
  const maxLen = Math.max(originalLines.length, rewrittenLines.length)
  
  const result = []
  for (let i = 0; i < maxLen; i++) {
    const original = originalLines[i] || ''
    const rewritten = rewrittenLines[i] || ''
    if (original !== rewritten) {
      result.push({
        type: original && rewritten ? 'modified' : original ? 'deleted' : 'added',
        original: original || '(空)',
        rewritten: rewritten || '(空)'
      })
    } else if (original) {
      result.push({
        type: 'same',
        original,
        rewritten
      })
    }
  }
  return result
})

async function generateRewrite() {
  try {
    const suggestionText = props.suggestion.details 
      ? JSON.stringify(props.suggestion.details, null, 2)
      : props.suggestion.message

    const prompt = `请根据以下建议重写章节。

原始章节：
${props.originalChapter.content}

重写建议：
${suggestionText}

写作风格：${props.writingStyle?.tone || '平实'}，${props.writingStyle?.perspective || '第三人称'}

要求：
1. 保持人物设定和世界观一致
2. 解决提出的逻辑问题
3. 保持原有章节长度（约${props.originalChapter.wordCount}字）
4. 只输出重写后的内容，不要解释`

    const newContent = await aiService.generateChapter(prompt, {
      model: 'gpt-4',
      wordLimit: props.originalChapter.wordCount || 2000,
      style: `${props.writingStyle?.tone || ''}`
    })

    rewrittenContent.value = newContent
  } catch (error) {
    console.error('重写失败:', error)
    alert('重写失败：' + error.message)
  }
}

async function regenerate() {
  regenerating.value = true
  await generateRewrite()
  regenerating.value = false
}

function acceptRewrite() {
  emit('accept', {
    chapterId: props.originalChapter.id,
    newContent: rewrittenContent.value
  })
}

onMounted(() => {
  generateRewrite()
})
</script>

<style scoped>
.rewrite-modal {
  width: 900px;
  max-width: 90vw;
  max-height: 85vh;
  overflow-y: auto;
  background: white;
  border-radius: 16px;
  padding: 24px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.close-btn {
  background: none;
  color: var(--gray-600);
  font-size: 24px;
  padding: 0;
  width: 32px;
  height: 32px;
}

.comparison-view {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.original-view, .rewritten-view {
  background: var(--gray-100);
  border-radius: 12px;
  padding: 16px;
}

.chapter-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--gray-300);
}

.chapter-content {
  line-height: 1.6;
  max-height: 400px;
  overflow-y: auto;
  font-size: 14px;
}

.issue-badge, .improvement-badge {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--gray-300);
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 8px;
}

.badge.danger {
  background: var(--danger);
  color: white;
}

.badge.success {
  background: var(--success);
  color: white;
}

.improvement-badge ul {
  margin-top: 8px;
  padding-left: 20px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid var(--gray-200);
}

.loading {
  text-align: center;
  padding: 40px;
  color: var(--gray-600);
}

.diff-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.diff-content {
  background: white;
  border-radius: 16px;
  padding: 24px;
  width: 800px;
  max-width: 90vw;
  max-height: 80vh;
  overflow-y: auto;
}

.diff-view {
  margin: 20px 0;
}

.diff-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  font-weight: bold;
  padding: 8px 12px;
  background: var(--gray-200);
  border-radius: 8px 8px 0 0;
}

.diff-lines {
  max-height: 500px;
  overflow-y: auto;
}

.diff-line {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px 12px;
  font-family: monospace;
  font-size: 13px;
}

.diff-line.same {
  background: white;
}

.diff-line.modified {
  background: #fff3e0;
}

.diff-line.deleted {
  background: #ffe0e0;
  color: var(--danger);
}

.diff-line.added {
  background: #e0ffe0;
  color: var(--success);
}

.diff-original, .diff-rewritten {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>