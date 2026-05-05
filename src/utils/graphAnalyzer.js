export async function analyzeGraphLogic(chapters, relations) {
  const analysis = {
    summary: '',
    issues: [],
    suggestions: [],
    statistics: {
      totalRelations: relations.length,
      causalCount: relations.filter(r => r.type === 'causal').length,
      foreshadowCount: relations.filter(r => r.type === 'foreshadow').length,
      callbackCount: relations.filter(r => r.type === 'callback').length,
      contradictions: relations.filter(r => r.type === 'contradiction').length
    }
  }

  // 检测未回收伏笔
  const foreshadowRelations = relations.filter(r => r.type === 'foreshadow')
  const pendingForeshadows = foreshadowRelations.filter(r => {
    const targetChapter = chapters.find(c => c.id === r.targetId)
    return !targetChapter || !hasResolution(targetChapter.content, r.description)
  })

  if (pendingForeshadows.length > 0) {
    analysis.issues.push({
      type: 'pending_foreshadow',
      message: `发现 ${pendingForeshadows.length} 个未回收的伏笔线索`,
      items: pendingForeshadows
    })
    analysis.suggestions.push({
      type: 'resolve_foreshadow',
      message: '建议在后续章节回收这些伏笔',
      items: pendingForeshadows
    })
  }

  // 检测逻辑矛盾
  const contradictions = relations.filter(r => r.type === 'contradiction')
  if (contradictions.length > 0) {
    analysis.issues.push({
      type: 'contradiction',
      message: `检测到 ${contradictions.length} 处逻辑矛盾`,
      items: contradictions
    })
    analysis.suggestions.push({
      type: 'rewrite',
      message: '建议重写矛盾章节以保持一致',
      chapterIds: [...new Set(contradictions.flatMap(c => [c.sourceId, c.targetId]))],
      details: contradictions
    })
  }

  // 检测孤立章节
  const isolatedChapters = chapters.filter(ch =>
    !relations.some(r => r.sourceId === ch.id || r.targetId === ch.id)
  )

  if (isolatedChapters.length > 0 && chapters.length > 1) {
    analysis.issues.push({
      type: 'isolated',
      message: `发现 ${isolatedChapters.length} 个孤立章节，与其他章节无逻辑关联`,
      items: isolatedChapters
    })
  }

  // 生成摘要
  if (analysis.issues.length === 0) {
    analysis.summary = '🎉 逻辑结构良好！章节之间关系清晰，无重大问题。'
  } else {
    analysis.summary = `📊 分析完成：共发现 ${analysis.issues.length} 个潜在问题。` +
      `其中 ${analysis.statistics.contradictions} 处逻辑矛盾，` +
      `${pendingForeshadows.length} 个未回收伏笔。`
  }

  return analysis
}

function hasResolution(content, foreshadowDesc) {
  const keywords = ['原来', '终于', '揭开', '真相', '回忆', '想起', '怪不得', '难怪']
  return keywords.some(kw => content.includes(kw))
}