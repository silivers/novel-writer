import { defineStore } from 'pinia'
import { db } from '../utils/db'
import { aiService } from '../utils/ai'

export const useProjectStore = defineStore('project', {
  state: () => ({
    currentProject: null,
    projects: [],
    characters: [],
    chapters: [],
    foreshadowings: []
  }),

  actions: {
    async createProject(name) {
      const id = await db.projects.add({
        name,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        world: { 
          name: '', 
          timeline: [], 
          geography: {}, 
          rules: {},
          description: ''
        },
        levelSystem: { 
          name: '等级体系', 
          levels: [
            { level: 1, name: '入门', description: '初窥门径' }
          ] 
        },
        writingStyle: { 
          tone: '平实', 
          perspective: '第三人称', 
          keywords: [],
          description: ''
        },
        settings: { 
          defaultModel: 'gpt-3.5-turbo', 
          defaultWordLimit: 2000 
        }
      })
      await this.loadProjects()
      return id
    },

    async loadProjects() {
      this.projects = await db.projects.toArray()
    },

    async loadProject(projectId) {
      this.currentProject = await db.projects.get(projectId)
      this.characters = await db.characters.where('projectId').equals(projectId).toArray()
      this.chapters = await db.chapters.where('projectId').equals(projectId).sortBy('orderIndex')
      this.foreshadowings = await db.foreshadowings.where('projectId').equals(projectId).toArray()
    },

    async updateProject(projectId, data) {
      await db.projects.update(projectId, {
        ...data,
        updatedAt: Date.now()
      })
    },

    async generateChapter(prompt, options = {}) {
      const { writingStyle, settings } = this.currentProject
      
      const content = await aiService.generateChapter(prompt, {
        style: `${writingStyle.tone}，${writingStyle.perspective}`,
        model: options.model || settings.defaultModel,
        wordLimit: options.wordLimit || settings.defaultWordLimit
      })

      const newChapter = {
        projectId: this.currentProject.id,
        title: `第${this.chapters.length + 1}章`,
        content,
        orderIndex: this.chapters.length,
        wordCount: content.length,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }

      const id = await db.chapters.add(newChapter)
      await this.loadProject(this.currentProject.id)
      return id
    },

    async updateChapter(chapterId, content) {
      await db.chapters.update(chapterId, {
        content,
        wordCount: content.length,
        updatedAt: Date.now()
      })
      await this.loadProject(this.currentProject.id)
    },

    async deleteChapter(chapterId) {
      await db.chapters.delete(chapterId)
      await this.loadProject(this.currentProject.id)
    },

    async addCharacter(name, attributes = {}) {
      const id = await db.characters.add({
        projectId: this.currentProject.id,
        name,
        attributes,
        relationships: [],
        description: '',
        createdAt: Date.now()
      })
      await this.loadProject(this.currentProject.id)
      return id
    },

    async updateCharacter(characterId, data) {
      await db.characters.update(characterId, data)
      await this.loadProject(this.currentProject.id)
    },

    async deleteCharacter(characterId) {
      await db.characters.delete(characterId)
      await this.loadProject(this.currentProject.id)
    },

    async addForeshadowing(data) {
      const id = await db.foreshadowings.add({
        ...data,
        projectId: this.currentProject.id,
        resolved: false,
        hints: [],
        createdAt: Date.now()
      })
      await this.loadProject(this.currentProject.id)
      return id
    },

    async updateForeshadowing(id, data) {
      await db.foreshadowings.update(id, data)
      await this.loadProject(this.currentProject.id)
    },

    async deleteForeshadowing(id) {
      await db.foreshadowings.delete(id)
      await this.loadProject(this.currentProject.id)
    },

    async exportProject() {
      const project = this.currentProject
      const characters = this.characters
      const chapters = this.chapters
      const foreshadowings = this.foreshadowings

      return JSON.stringify({
        project,
        characters,
        chapters,
        foreshadowings,
        exportDate: Date.now(),
        version: '1.0'
      }, null, 2)
    },

    async importProject(jsonData) {
      const data = JSON.parse(jsonData)
      
      // 删除旧数据
      await db.projects.where('id').equals(data.project.id).delete()
      await db.characters.where('projectId').equals(data.project.id).delete()
      await db.chapters.where('projectId').equals(data.project.id).delete()
      await db.foreshadowings.where('projectId').equals(data.project.id).delete()
      
      // 导入新数据
      await db.projects.add(data.project)
      if (data.characters?.length) await db.characters.bulkAdd(data.characters)
      if (data.chapters?.length) await db.chapters.bulkAdd(data.chapters)
      if (data.foreshadowings?.length) await db.foreshadowings.bulkAdd(data.foreshadowings)
      
      await this.loadProjects()
    }
  }
})