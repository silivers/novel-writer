<template>
  <div class="world-builder">
    <div class="world-section">
      <h3>🌍 世界观设定</h3>
      <input v-model="world.name" @blur="save" placeholder="世界名称">
      <textarea v-model="world.description" @blur="save" placeholder="世界描述..." rows="4"></textarea>
      
      <h4>时间线</h4>
      <div class="timeline-list">
        <div v-for="(item, idx) in world.timeline" :key="idx" class="timeline-item">
          <input v-model="world.timeline[idx]" @blur="save">
          <button @click="removeTimeline(idx)">×</button>
        </div>
        <button @click="addTimeline" class="add-btn">+ 添加时期</button>
      </div>
    </div>

    <div class="level-section">
      <h3>📊 等级体系</h3>
      <input v-model="levelSystem.name" @blur="save" placeholder="体系名称">
      
      <div class="levels-list">
        <div v-for="(level, idx) in levelSystem.levels" :key="idx" class="level-item">
          <input v-model.number="level.level" placeholder="等级" style="width: 60px">
          <input v-model="level.name" placeholder="名称">
          <input v-model="level.description" placeholder="描述">
          <button @click="removeLevel(idx)">×</button>
        </div>
        <button @click="addLevel" class="add-btn">+ 添加等级</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  world: Object,
  levelSystem: Object
})

const emit = defineEmits(['update'])

const world = reactive({ ...props.world })
const levelSystem = reactive({ ...props.levelSystem })

function save() {
  emit('update', world, levelSystem)
}

function addTimeline() {
  world.timeline.push('新纪元')
  save()
}

function removeTimeline(idx) {
  world.timeline.splice(idx, 1)
  save()
}

function addLevel() {
  levelSystem.levels.push({
    level: levelSystem.levels.length + 1,
    name: '新等级',
    description: ''
  })
  save()
}

function removeLevel(idx) {
  levelSystem.levels.splice(idx, 1)
  for (let i = idx; i < levelSystem.levels.length; i++) {
    levelSystem.levels[i].level = i + 1
  }
  save()
}
</script>

<style scoped>
.world-builder {
  padding: 20px;
  max-width: 800px;
}

.world-section, .level-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

h3 {
  margin-bottom: 16px;
}

h4 {
  margin: 16px 0 8px;
  color: var(--gray-600);
}

input, textarea {
  width: 100%;
  margin-bottom: 12px;
}

.timeline-item, .level-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.timeline-item input, .level-item input {
  margin-bottom: 0;
}

.add-btn {
  background: var(--gray-100);
  color: var(--gray-800);
  margin-top: 8px;
}
</style>