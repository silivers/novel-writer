
export const aiService = {
  keys: {
    openai: localStorage.getItem('openai_key') || '',
    gemini: localStorage.getItem('gemini_key') || ''
  },
  defaultModel: localStorage.getItem('default_model') || 'gpt-3.5-turbo',

  setKey(provider, key) {
    this.keys[provider] = key
    localStorage.setItem(`${provider}_key`, key)
  },

  async generateChapter(prompt, options = {}) {
    const { style = '', model = this.defaultModel, wordLimit = 2000 } = options
    
    const systemPrompt = `你是一位专业的小说作家。写作风格：${style}。请生成约${wordLimit}字的内容。只输出正文，不要有任何解释说明。`

    switch(model) {
      case 'gpt-3.5-turbo':
      case 'gpt-4':
        return this.callOpenAI(prompt, systemPrompt, model)
      case 'gemini-pro':
        return this.callGemini(prompt, systemPrompt)
      default:
        throw new Error(`不支持的模型: ${model}`)
    }
  },

  async callOpenAI(prompt, system, model) {
    if (!this.keys.openai) {
      throw new Error('请先在设置中配置 OpenAI API Key')
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.keys.openai}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: Math.min(4000, wordLimit * 2)
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`OpenAI API 错误: ${error.error?.message || '未知错误'}`)
    }

    const data = await response.json()
    return data.choices[0].message.content
  },

  async callGemini(prompt, system) {
    if (!this.keys.gemini) {
      throw new Error('请先在设置中配置 Gemini API Key')
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.keys.gemini}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ 
            parts: [{ text: system + '\n\n【用户需求】\n' + prompt }] 
          }]
        })
      }
    )

    if (!response.ok) {
      throw new Error('Gemini API 调用失败')
    }

    const data = await response.json()
    return data.candidates[0].content.parts[0].text
  },

  async generateOutline(idea) {
    const prompt = `根据以下创作想法，生成一个详细的小说大纲：

${idea}

请包括：
1. 核心设定
2. 主要角色（3-5个）
3. 故事主线
4. 分章概要（10章左右）`

    return this.generateChapter(prompt, {
      style: '专业，结构化',
      model: 'gpt-3.5-turbo',
      wordLimit: 2000
    })
  }
}