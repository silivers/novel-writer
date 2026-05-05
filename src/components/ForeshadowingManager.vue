<template>
  <div class="foreshadowing-manager">
    <div class="header">
      <h3>🎭 伏笔管理</h3>
      <button @click="showAddModal = true">+ 添加伏笔</button>
    </div>

    <div class="timeline">
      <div 
        v-for="f in foreshadowings" 
        :key="f.id" 
        class="foreshadowing-card"
        :class="{ resolved: f.resolved }"
      >
        <div class="card-header">
          <strong>{{ f.name }}</strong>
          <span class="importance" :class="'imp-' + f.importance">
            {{ ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐'][f.importance - 1] }}
          </span>
        </div>
        <div class="card-desc">{{ f.description }}</div>
        <div class="card-meta">
          <span>埋设: 第{{ getChapterIndex(f.chapterId) + 1 }}章</span>
          <span v-if="f.resolved">✓ 已回收于第{{ getChapterIndex(f.resolvedChapterId) + 1 }}章</span>
        </div>
        <div class="card-actions">
          <select v-if="!f.resolved" v-model="f.resolvedChapterId" @change="resolveForeshadowing(f.id, f.resolvedChapterId)">
            <option :value="null">选择回收章节...</option>
            <option v-for="ch in chapters" :key="ch.id" :value="ch.id">
              第{{ ch.orderIndex + 1 }}章 - {{ ch.title }}
            </option>
          </select>
          <button v-if="!f.resolved" @click="resolveForeshadowing(f.id, f.chapterId)">
            标记已回收
          </button>
          <button class="delete-btn" @click="deleteForeshadowing(f.id)">删除</button>
        </div>
      </div>
    </div>

    <div v-if="showAddModal" class="modal" @click.self="showAddModal = false">
      <div>
        <h3>添加伏笔</h3>
        <input v-model="newForeshadowing.name" placeholder="伏笔名称">
        <textarea v-model="newForeshadowing.description" placeholder="伏笔描述" rows="3"></textarea>
        <select v-model="newForeshadowing.chapterId">
          <option :value="null">选择埋设章节</option>
          <option v-for="ch in chapters" :key="ch.id" :value="ch.id">
            第{{ ch.orderIndex + 1 }}章 - {{ ch.title }}
          </option>
        </select>
        <select v-model="newForeshadowing.importance">
          <option :value="1">⭐ 一般重要</option>
          <option :value="2">⭐⭐ 比较重要</option>
          <option :value="3">⭐⭐⭐ 重要</option>
          <option :value="4">⭐⭐⭐⭐ 很重要</option>
          <option :value="5">⭐⭐⭐⭐⭐ 关键</option>
        </select>
        <div style="margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end">
          <button @click="showAddModal = false">取消</button>
          <button @click="addForeshadowing">添加</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useProjectStore } from '../stores/project'

const props = defineProps({
  projectId: Number,
  foreshadowings: Array,
  chapters: Array
})

const emit = defineEmits(['update'])

const projectStore = useProjectStore()
const showAddModal = ref(false)
const newForeshadowing = ref({
  name: '',
  description: '',
  chapterId: null,
  importance: 3
})

function getChapterIndex(chapterId) {
  const chapter = props.chapters.find(c => c.id === chapterId)
  return chapter ? chapter.orderIndex : -1
}

async function addForeshadowing() {
  if (!newForeshadowing.value.name) return
  await projectStore.addForeshadowing(newForeshadowing.value)
  emit('update')
  showAddModal.value = false
  newForeshadowing.value = { name: '', description: '', chapterId: null, importance: 3 }
}

async function resolveForeshadowing(id, chapterId) {
  await projectStore.updateForeshadowing(id, {
    resolved: true,
    resolvedChapterId: chapterId,
    resolvedAt: Date.now()
  })
  emit('update')
}

async function deleteForeshadowing(id) {
  if (confirm('确定删除这个伏笔吗？')) {
    await projectStore.deleteForeshadowing(id)
    emit('update')
  }
}
</script>

<style scoped>
.foreshadowing-manager {
  padding: 20px;
  overflow-y: auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.foreshadowing-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  border-left: 4px solid var(--warning);
}

.foreshadowing-card.resolved {
  border-left-color: var(--success);
  opacity: 0.7;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.card-header strong {
  font-size: 16px;
}

.importance {
  font-size: 12px;
}

.card-desc {
  color: var(--gray-600);
  margin-bottom: 12px;
}

.card-meta {
  font-size: 12px;
  color: var(--gray-600);
  margin-bottom: 12px;
  display: flex;
  gap: 16px;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.card-actions select {
  flex: 1;
}

.delete-btn {
  background: var(--danger);
}
</style>