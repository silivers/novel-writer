<template>
  <div class="chapter-editor">
    <div class="chapter-sidebar">
      <div class="chapter-list">
        <div 
          v-for="(chapter, idx) in chapters" 
          :key="chapter.id"
          class="chapter-item"
          :class="{ active: currentChapter?.id === chapter.id }"
          @click="selectChapter(chapter)"
        >
          <span class="chapter-title">{{ chapter.title }}</span>
          <button class="delete-btn" @click.stop="deleteChapter(chapter.id)">×</button>
        </div>
      </div>

      <div class="generate-section">
        <textarea 
          v-model="generatePrompt" 
          placeholder="输入章节大纲或灵感..."
          rows="3"
        ></textarea>
        <div class="generate-options">
          <input type="number" v-model.number="wordLimit" placeholder="字数">
          <button @click="generateChapter" :disabled="generating">
            {{ generating ? '生成中...' : '✨ AI 生成' }}
          </button>
        </div>
      </div>

      <div class="ai-assist">
        <button @click="generateOutline" class="outline-btn">
          📝 AI 生成大纲
        </button>
      </div>
    </div>

    <div class="editor-area" v-if="currentChapter">
      <div class="editor-header">
        <input v-model="currentChapter.title" @blur="updateTitle" class="title-input">
        <div class="editor-actions">
          <button @click="polishChapter" :disabled="polishing">
            🎨 {{ polishing ? '润色中...' : 'AI 润色' }}
          </button>
          <button @click="regenerateChapter" :disabled="regenerating">
            🔄 {{ regenerating ? '重新生成中...' : '重新生成' }}
          </button>
        </div>
      </div>
      
      <TipTapEditor 
        :content="currentChapter.content" 
        @update="updateContent"
      />
    </div>

    <div class="empty-editor" v-else>
      <p>选择或创建章节开始写作</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useProjectStore } from '../stores/project'
import TipTapEditor from './TipTapEditor.vue'

const props = defineProps({
  projectId: Number,
  chapters: Array,
  writingStyle: Object
})

const emit = defineEmits(['update'])

const projectStore = useProjectStore()
const currentChapter = ref(props.chapters[0])
const generatePrompt = ref('')
const generating = ref(false)
const polishing = ref(false)
const regenerating = ref(false)
const wordLimit = ref(localStorage.getItem('default_word_limit') || 2000)

function selectChapter(chapter) {
  currentChapter.value = chapter
}

async function generateChapter() {
  if (!generatePrompt.value) return
  generating.value = true
  try {
    await projectStore.generateChapter(generatePrompt.value, { wordLimit: wordLimit.value })
    emit('update')
    generating.value = false
    generatePrompt.value = ''
  } catch (error) {
    alert('生成失败：' + error.message)
    generating.value = false
  }
}

async function polishChapter() {
  if (!currentChapter.value) return
  polishing.value = true
  try {
    const { aiService } = await import('../utils/ai')
    const polishPrompt = `请润色以下章节，保持原有情节和风格，改进文笔和表达：\n\n${currentChapter.value.content}`
    const polished = await aiService.generateChapter(polishPrompt, {
      model: 'gpt-3.5-turbo',
      wordLimit: currentChapter.value.wordCount
    })
    await projectStore.updateChapter(currentChapter.value.id, polished)
    emit('update')
  } catch (error) {
    alert('润色失败：' + error.message)
  } finally {
    polishing.value = false
  }
}

async function regenerateChapter() {
  if (!currentChapter.value) return
  regenerating.value = true
  try {
    const { aiService } = await import('../utils/ai')
    const regeneratePrompt = `请根据以下主题重新生成这一章：\n\n${currentChapter.value.title}\n\n要求保持与前后章节连贯。`
    const regenerated = await aiService.generateChapter(regeneratePrompt, {
      style: `${props.writingStyle?.tone || ''}`,
      wordLimit: currentChapter.value.wordCount
    })
    await projectStore.updateChapter(currentChapter.value.id, regenerated)
    emit('update')
  } catch (error) {
    alert('重新生成失败：' + error.message)
  } finally {
    regenerating.value = false
  }
}

async function updateContent(content) {
  if (currentChapter.value) {
    await projectStore.updateChapter(currentChapter.value.id, content)
    emit('update')
  }
}

async function updateTitle() {
  if (currentChapter.value) {
    await projectStore.updateChapter(currentChapter.value.id, currentChapter.value.content)
    emit('update')
  }
}

async function deleteChapter(id) {
  if (confirm('确定删除这一章吗？')) {
    await projectStore.deleteChapter(id)
    emit('update')
    currentChapter.value = props.chapters[0]
  }
}

async function generateOutline() {
  const idea = prompt('请输入你的创作想法：')
  if (!idea) return
  
  try {
    const { aiService } = await import('../utils/ai')
    const outline = await aiService.generateOutline(idea)
    generatePrompt.value = outline
    alert('大纲已生成，可以基于此生成章节')
  } catch (error) {
    alert('生成大纲失败：' + error.message)
  }
}
</script>

<style scoped>
.chapter-editor {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.chapter-sidebar {
  width: 280px;
  border-right: 1px solid var(--gray-200);
  background: white;
  display: flex;
  flex-direction: column;
}

.chapter-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.chapter-item {
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.chapter-item:hover {
  background: var(--gray-100);
}

.chapter-item.active {
  background: var(--primary);
  color: white;
}

.delete-btn {
  background: none;
  color: inherit;
  padding: 0 4px;
  font-size: 18px;
}

.generate-section {
  padding: 16px;
  border-top: 1px solid var(--gray-200);
}

.generate-section textarea {
  width: 100%;
  margin-bottom: 8px;
}

.generate-options {
  display: flex;
  gap: 8px;
}

.generate-options input {
  width: 80px;
}

.ai-assist {
  padding: 12px 16px;
  border-top: 1px solid var(--gray-200);
}

.outline-btn {
  width: 100%;
  background: var(--success);
}

.editor-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
}

.editor-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--gray-200);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-input {
  font-size: 20px;
  font-weight: bold;
  border: none;
  padding: 0;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.empty-editor {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-600);
}
</style>