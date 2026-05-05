<template>
  <div class="app">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <div class="logo">
        <span class="icon">📖</span>
        <span>AI 小说工坊</span>
      </div>

      <div class="projects-section">
        <div class="section-header">
          <h3>我的作品</h3>
          <button class="icon-btn" @click="showCreateProject = true">+</button>
        </div>
        
        <div class="project-list">
          <div 
            v-for="project in projects" 
            :key="project.id"
            class="project-item"
            :class="{ active: currentProject?.id === project.id }"
            @click="loadProject(project.id)"
          >
            <span class="project-name">{{ project.name }}</span>
            <span class="project-date">{{ formatDate(project.updatedAt) }}</span>
          </div>
        </div>
      </div>

      <div class="sidebar-footer">
        <button class="settings-btn" @click="showSettings = true">
          ⚙️ AI 模型设置
        </button>
        <button class="settings-btn" @click="exportCurrentProject" v-if="currentProject">
          📦 导出项目
        </button>
        <label class="settings-btn import-btn">
          📂 导入项目
          <input type="file" accept=".json" @change="importProject" style="display: none">
        </label>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="main-content" v-if="currentProject">
      <div class="tabs">
        <button :class="{ active: activeTab === 'chapters' }" @click="activeTab = 'chapters'">
          📝 章节
        </button>
        <button :class="{ active: activeTab === 'characters' }" @click="activeTab = 'characters'">
          👥 角色
        </button>
        <button :class="{ active: activeTab === 'world' }" @click="activeTab = 'world'">
          🌍 世界观
        </button>
        <button :class="{ active: activeTab === 'foreshadowings' }" @click="activeTab = 'foreshadowings'">
          🎭 伏笔
        </button>
        <button :class="{ active: activeTab === 'graph' }" @click="activeTab = 'graph'">
          🕸️ 关系图谱
        </button>
      </div>

      <!-- 章节编辑器 -->
      <ChapterEditor 
        v-if="activeTab === 'chapters'"
        :project-id="currentProject.id"
        :chapters="chapters"
        :writing-style="currentProject.writingStyle"
        @update="loadProject(currentProject.id)"
      />

      <!-- 角色管理 -->
      <CharacterManager
        v-if="activeTab === 'characters'"
        :project-id="currentProject.id"
        :characters="characters"
        @update="loadProject(currentProject.id)"
      />

      <!-- 世界观设定 -->
      <WorldBuilder
        v-if="activeTab === 'world'"
        :project-id="currentProject.id"
        :world="currentProject.world"
        :level-system="currentProject.levelSystem"
        @update="updateWorld"
      />

      <!-- 伏笔管理 -->
      <ForeshadowingManager
        v-if="activeTab === 'foreshadowings'"
        :project-id="currentProject.id"
        :foreshadowings="foreshadowings"
        :chapters="chapters"
        @update="loadProject(currentProject.id)"
      />

      <!-- 关系图谱 -->
      <ChapterGraph
        v-if="activeTab === 'graph'"
        :project-id="currentProject.id"
        :chapters="chapters"
        :relations="chapterRelations"
        @rewrite="handleRewrite"
      />
    </main>

    <!-- 创建项目弹窗 -->
    <div v-if="showCreateProject" class="modal" @click.self="showCreateProject = false">
      <div>
        <h3>新建项目</h3>
        <input 
          v-model="newProjectName" 
          placeholder="项目名称" 
          @keyup.enter="createProject"
        >
        <div style="margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end">
          <button @click="showCreateProject = false">取消</button>
          <button @click="createProject">创建</button>
        </div>
      </div>
    </div>

    <!-- 设置弹窗 -->
    <div v-if="showSettings" class="modal" @click.self="showSettings = false">
      <div>
        <h3>AI 模型配置</h3>
        <div style="margin-bottom: 16px">
          <label>OpenAI API Key</label>
          <input 
            type="password" 
            v-model="apiKeys.openai" 
            @blur="saveApiKey('openai')"
            placeholder="sk-..."
          >
        </div>
        <div style="margin-bottom: 16px">
          <label>Gemini API Key</label>
          <input 
            type="password" 
            v-model="apiKeys.gemini" 
            @blur="saveApiKey('gemini')"
            placeholder="AIza..."
          >
        </div>
        <div style="margin-bottom: 16px">
          <label>默认模型</label>
          <select v-model="defaultModel" @change="saveDefaultModel">
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            <option value="gpt-4">GPT-4</option>
            <option value="gemini-pro">Gemini Pro</option>
          </select>
        </div>
        <div style="margin-bottom: 16px">
          <label>默认生成字数</label>
          <input type="number" v-model="defaultWordLimit" @blur="saveDefaultWordLimit">
        </div>
        <button @click="showSettings = false">关闭</button>
      </div>
    </div>

    <!-- 重写建议弹窗 -->
    <RewriteSuggestion
      v-if="rewriteTarget"
      :original-chapter="rewriteTarget.chapter"
      :suggestion="rewriteTarget.suggestion"
      :writing-style="currentProject?.writingStyle"
      @accept="applyRewrite"
      @close="rewriteTarget = null"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useProjectStore } from './stores/project'
import { useGraphStore } from './stores/chapterGraph'
import { aiService } from './utils/ai'
import ChapterEditor from './components/ChapterEditor.vue'
import CharacterManager from './components/CharacterManager.vue'
import WorldBuilder from './components/WorldBuilder.vue'
import ForeshadowingManager from './components/ForeshadowingManager.vue'
import ChapterGraph from './components/ChapterGraph.vue'
import RewriteSuggestion from './components/RewriteSuggestion.vue'

const projectStore = useProjectStore()
const graphStore = useGraphStore()

const projects = ref([])
const currentProject = ref(null)
const chapters = ref([])
const characters = ref([])
const foreshadowings = ref([])
const chapterRelations = ref([])
const activeTab = ref('chapters')
const showCreateProject = ref(false)
const showSettings = ref(false)
const newProjectName = ref('')
const rewriteTarget = ref(null)

const apiKeys = ref({
  openai: localStorage.getItem('openai_key') || '',
  gemini: localStorage.getItem('gemini_key') || ''
})
const defaultModel = ref(localStorage.getItem('default_model') || 'gpt-3.5-turbo')
const defaultWordLimit = ref(localStorage.getItem('default_word_limit') || 2000)

async function loadProject(id) {
  await projectStore.loadProject(id)
  currentProject.value = projectStore.currentProject
  chapters.value = [...projectStore.chapters]
  characters.value = [...projectStore.characters]
  foreshadowings.value = [...projectStore.foreshadowings]
  
  await graphStore.loadRelations(id)
  chapterRelations.value = [...graphStore.relations]
}

async function createProject() {
  if (!newProjectName.value) return
  await projectStore.createProject(newProjectName.value)
  await loadProjects()
  showCreateProject.value = false
  newProjectName.value = ''
}

async function loadProjects() {
  await projectStore.loadProjects()
  projects.value = [...projectStore.projects]
  if (projects.value.length && !currentProject.value) {
    await loadProject(projects.value[0].id)
  }
}

async function updateWorld(world, levelSystem) {
  await projectStore.updateProject(currentProject.value.id, {
    world,
    levelSystem
  })
  await loadProject(currentProject.value.id)
}

async function exportCurrentProject() {
  const data = await projectStore.exportProject()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${currentProject.value.name}.json`
  a.click()
  URL.revokeObjectURL(url)
}

async function importProject(e) {
  const file = e.target.files[0]
  if (!file) return
  
  const text = await file.text()
  await projectStore.importProject(text)
  await loadProjects()
}

function saveApiKey(provider) {
  aiService.setKey(provider, apiKeys.value[provider])
}

function saveDefaultModel() {
  localStorage.setItem('default_model', defaultModel.value)
  aiService.defaultModel = defaultModel.value
}

function saveDefaultWordLimit() {
  localStorage.setItem('default_word_limit', defaultWordLimit.value)
}

function handleRewrite({ chapterId, suggestion }) {
  const chapter = chapters.value.find(c => c.id === chapterId)
  if (chapter) {
    rewriteTarget.value = { chapter, suggestion }
  }
}

async function applyRewrite({ chapterId, newContent }) {
  await projectStore.updateChapter(chapterId, newContent)
  await loadProject(currentProject.value.id)
  rewriteTarget.value = null
}

function formatDate(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.app {
  display: flex;
  height: 100vh;
}

.sidebar {
  width: 280px;
  background: white;
  border-right: 1px solid var(--gray-200);
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 20px;
  font-size: 20px;
  font-weight: bold;
  border-bottom: 1px solid var(--gray-200);
  display: flex;
  align-items: center;
  gap: 8px;
}

.projects-section {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-header h3 {
  font-size: 14px;
  color: var(--gray-600);
}

.icon-btn {
  background: none;
  color: var(--gray-600);
  padding: 4px 8px;
  font-size: 16px;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.project-item {
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.project-item:hover {
  background: var(--gray-100);
}

.project-item.active {
  background: var(--primary);
  color: white;
}

.project-name {
  display: block;
  font-weight: 500;
  margin-bottom: 4px;
}

.project-date {
  font-size: 12px;
  opacity: 0.7;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid var(--gray-200);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings-btn {
  background: var(--gray-100);
  color: var(--gray-800);
  width: 100%;
  text-align: left;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.tabs {
  display: flex;
  gap: 4px;
  padding: 16px 20px 0;
  background: white;
  border-bottom: 1px solid var(--gray-200);
}

.tabs button {
  background: none;
  color: var(--gray-600);
  padding: 8px 16px;
}

.tabs button.active {
  color: var(--primary);
  border-bottom: 2px solid var(--primary);
  border-radius: 0;
}

.tabs button:hover {
  background: var(--gray-100);
  transform: none;
}
</style>