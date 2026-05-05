<template>
  <div class="graph-container">
    <div class="toolbar">
      <button @click="autoAnalyze" :disabled="analyzing">
        🤖 {{ analyzing ? '分析中...' : 'AI 智能分析关系' }}
      </button>
      <button @click="showAnalysisReport" :disabled="!analysis">
        📊 查看分析报告
      </button>
      <button @click="exportGraph">📸 导出图谱</button>
      <select v-model="viewType">
        <option value="all">全部关系</option>
        <option value="causal">仅因果关系</option>
        <option value="foreshadow">仅伏笔关系</option>
        <option value="callback">仅呼应关系</option>
      </select>
    </div>

    <div ref="chartRef" class="graph"></div>

    <!-- 分析报告弹窗 -->
    <div v-if="showAnalysisModal" class="modal" @click.self="showAnalysisModal = false">
      <div>
        <h3>📊 逻辑分析报告</h3>
        <div class="analysis-summary">{{ analysis?.summary }}</div>
        
        <div v-if="analysis?.issues?.length" class="analysis-issues">
          <h4>⚠️ 发现的问题</h4>
          <div v-for="(issue, idx) in analysis.issues" :key="idx" class="issue-item">
            <div class="issue-title">{{ issue.message }}</div>
            <div class="issue-details">
              <div v-for="item in issue.items" :key="item.id" class="detail-item">
                第{{ getChapterIndex(item.sourceId) + 1 }}章 → 第{{ getChapterIndex(item.targetId) + 1 }}章
                <span class="desc">{{ item.description }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="analysis?.suggestions?.length" class="analysis-suggestions">
          <h4>💡 改进建议</h4>
          <div v-for="(suggestion, idx) in analysis.suggestions" :key="idx" class="suggestion-item">
            <div class="suggestion-message">{{ suggestion.message }}</div>
            <button 
              v-if="suggestion.type === 'rewrite' && suggestion.chapterIds"
              @click="emit('rewrite', { chapterId: suggestion.chapterIds[0], suggestion })"
              class="rewrite-btn">
              🔄 重写建议章节
            </button>
          </div>
        </div>

        <div class="analysis-statistics">
          <h4>📈 统计信息</h4>
          <div>总关系数: {{ analysis?.statistics?.totalRelations || 0 }}</div>
          <div>因果关系: {{ analysis?.statistics?.causalCount || 0 }}</div>
          <div>伏笔关系: {{ analysis?.statistics?.foreshadowCount || 0 }}</div>
          <div>逻辑矛盾: {{ analysis?.statistics?.contradictions || 0 }}</div>
        </div>

        <button @click="showAnalysisModal = false">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as echarts from 'echarts'
import { useGraphStore } from '../stores/chapterGraph'

const props = defineProps({
  projectId: Number,
  chapters: Array,
  relations: Array
})

const emit = defineEmits(['rewrite'])

const chartRef = ref(null)
let chart = null
const graphStore = useGraphStore()
const analyzing = ref(false)
const viewType = ref('all')
const analysis = ref(null)
const showAnalysisModal = ref(false)

function getChapterIndex(chapterId) {
  const chapter = props.chapters.find(c => c.id === chapterId)
  return chapter ? chapter.orderIndex : -1
}

function buildGraphData() {
  let relations = [...props.relations]
  if (viewType.value !== 'all') {
    relations = relations.filter(r => r.type === viewType.value)
  }

  const nodes = props.chapters.map(ch => ({
    id: ch.id,
    name: ch.title || `第${ch.orderIndex + 1}章`,
    category: 'chapter',
    symbolSize: 50,
    itemStyle: {
      color: mainColor
    },
    label: {
      show: true,
      formatter: ch.title || `第${ch.orderIndex + 1}章`,
      position: 'right'
    }
  }))

  const edges = relations.map(r => ({
    source: r.sourceId,
    target: r.targetId,
    label: getRelationLabel(r.type),
    lineStyle: getRelationStyle(r.type),
    type: r.type,
    description: r.description
  }))

  return { nodes, edges }
}

function getRelationStyle(type) {
  const styles = {
    causal: { color: '#ff4d4f', width: 2, type: 'solid' },
    foreshadow: { color: '#faad14', width: 2, type: 'dashed' },
    callback: { color: '#52c41a', width: 2, type: 'solid' },
    contradiction: { color: '#ff4d4f', width: 3, type: 'dashed' }
  }
  return styles[type] || styles.causal
}

function getRelationLabel(type) {
  const labels = {
    causal: '因果',
    foreshadow: '伏笔',
    callback: '呼应',
    contradiction: '矛盾'
  }
  return labels[type] || type
}

function renderGraph() {
  if (!chartRef.value || !props.chapters.length) return

  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  const { nodes, edges } = buildGraphData()

  const option = {
    title: {
      text: '章节逻辑关系图谱',
      left: 'center',
      top: 0
    },
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        if (params.dataType === 'edge') {
          return `${params.data.label}: ${params.data.description || '无描述'}`
        }
        return params.name
      }
    },
    series: [{
      type: 'graph',
      layout: 'force',
      force: {
        repulsion: 800,
        edgeLength: 300,
        gravity: 0.1,
        friction: 0.1
      },
      data: nodes,
      links: edges,
      roam: true,
      draggable: true,
      focusNodeAdjacency: true,
      edgeSymbol: ['none', 'arrow'],
      edgeSymbolSize: [0, 10],
      label: {
        show: true,
        position: 'right',
        fontSize: 12,
        offset: [5, 0]
      },
      emphasis: {
        focus: 'adjacency'
      },
      lineStyle: {
        color: 'source',
        curveness: 0.3,
        width: 2
      }
    }],
    backgroundColor: '#fff'
  }

  chart.setOption(option)
}

async function autoAnalyze() {
  analyzing.value = true
  try {
    await graphStore.autoAnalyzeRelations(props.chapters, props.projectId)
    analysis.value = await graphStore.analyzeLogic(props.chapters)
    renderGraph()
  } catch (error) {
    console.error('分析失败:', error)
    alert('AI 分析失败：' + error.message)
  } finally {
    analyzing.value = false
  }
}

async function showAnalysisReport() {
  if (!analysis.value) {
    await autoAnalyze()
  }
  showAnalysisModal.value = true
}

function exportGraph() {
  if (!chart) return
  const url = chart.getDataURL({
    type: 'png',
    pixelRatio: 2,
    backgroundColor: '#fff'
  })
  const a = document.createElement('a')
  a.href = url
  a.download = `关系图谱_${Date.now()}.png`
  a.click()
}

watch(() => [props.chapters, props.relations, viewType], () => {
  setTimeout(renderGraph, 100)
}, { deep: true })

onMounted(() => {
  setTimeout(renderGraph, 100)
  window.addEventListener('resize', () => chart?.resize())
})
</script>

<style scoped>
.graph-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px;
  background: white;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--gray-200);
}

.graph {
  flex: 1;
  min-height: 500px;
  background: #fafafa;
  border-radius: 8px;
}

.analysis-summary {
  padding: 12px;
  background: var(--gray-100);
  border-radius: 8px;
  margin-bottom: 16px;
}

.analysis-issues, .analysis-suggestions, .analysis-statistics {
  margin-bottom: 20px;
}

.analysis-issues h4, .analysis-suggestions h4, .analysis-statistics h4 {
  margin-bottom: 12px;
  color: var(--gray-800);
}

.issue-item, .suggestion-item {
  background: var(--gray-100);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
}

.issue-title, .suggestion-message {
  font-weight: 500;
  margin-bottom: 8px;
}

.detail-item {
  font-size: 13px;
  color: var(--gray-600);
  margin-bottom: 4px;
}

.desc {
  margin-left: 8px;
  font-style: italic;
}

.rewrite-btn {
  background: var(--warning);
  margin-top: 8px;
}
</style>