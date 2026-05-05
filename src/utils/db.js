
import Dexie from 'dexie'

export const db = new Dexie('NovelAIStudio')

db.version(2).stores({
  projects: '++id, name, updatedAt',
  characters: '++id, projectId, name',
  chapters: '++id, projectId, orderIndex',
  foreshadowings: '++id, projectId, resolved, chapterId',
  chapterRelations: '++id, projectId, sourceId, targetId, type',
  analysisCache: '++id, projectId, type, createdAt'
})

// 关系类型常量
export const RelationTypes = {
  CAUSAL: 'causal',
  FORESHADOW: 'foreshadow',
  CALLBACK: 'callback',
  CONTRADICTION: 'contradiction'
}