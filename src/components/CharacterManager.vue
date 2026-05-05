<template>
  <div class="character-manager">
    <div class="character-list">
      <div class="list-header">
        <h3>角色列表</h3>
        <button @click="showAddModal = true">+ 添加角色</button>
      </div>
      
      <div v-for="char in characters" :key="char.id" class="character-card">
        <div class="char-header">
          <strong>{{ char.name }}</strong>
          <button class="delete-btn" @click="deleteCharacter(char.id)">×</button>
        </div>
        <div class="char-description">
          <textarea 
            v-model="char.description" 
            @blur="updateCharacter(char.id, { description: char.description })"
            placeholder="角色描述..."
          ></textarea>
        </div>
        <div class="char-attributes">
          <h4>属性</h4>
          <pre>{{ JSON.stringify(char.attributes, null, 2) }}</pre>
        </div>
      </div>
    </div>

    <div v-if="showAddModal" class="modal" @click.self="showAddModal = false">
      <div>
        <h3>添加角色</h3>
        <input v-model="newCharacterName" placeholder="角色名称">
        <textarea v-model="newCharacterDesc" placeholder="角色描述" rows="3"></textarea>
        <div style="margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end">
          <button @click="showAddModal = false">取消</button>
          <button @click="addCharacter">添加</button>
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
  characters: Array
})

const emit = defineEmits(['update'])

const projectStore = useProjectStore()
const showAddModal = ref(false)
const newCharacterName = ref('')
const newCharacterDesc = ref('')

async function addCharacter() {
  if (!newCharacterName.value) return
  await projectStore.addCharacter(newCharacterName.value, {
    description: newCharacterDesc.value
  })
  emit('update')
  showAddModal.value = false
  newCharacterName.value = ''
  newCharacterDesc.value = ''
}

async function updateCharacter(id, data) {
  await projectStore.updateCharacter(id, data)
  emit('update')
}

async function deleteCharacter(id) {
  if (confirm('确定删除这个角色吗？')) {
    await projectStore.deleteCharacter(id)
    emit('update')
  }
}
</script>

<style scoped>
.character-manager {
  padding: 20px;
  overflow-y: auto;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.character-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.character-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.char-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.char-header strong {
  font-size: 18px;
}

.char-description textarea {
  width: 100%;
  min-height: 80px;
  margin-bottom: 12px;
}

.char-attributes h4 {
  font-size: 14px;
  color: var(--gray-600);
  margin-bottom: 8px;
}

.char-attributes pre {
  font-size: 12px;
  background: var(--gray-100);
  padding: 8px;
  border-radius: 6px;
  overflow-x: auto;
}
</style>