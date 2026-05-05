<template>
  <div class="editor-container">
    <div v-if="editor" class="menubar">
      <button @click="editor.chain().focus().toggleBold().run()" :class="{ active: editor.isActive('bold') }">
        <strong>B</strong>
      </button>
      <button @click="editor.chain().focus().toggleItalic().run()" :class="{ active: editor.isActive('italic') }">
        <em>I</em>
      </button>
      <button @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" :class="{ active: editor.isActive('heading', { level: 2 }) }">
        H2
      </button>
      <button @click="editor.chain().focus().toggleBulletList().run()" :class="{ active: editor.isActive('bulletList') }">
        • 列表
      </button>
      <button @click="editor.chain().focus().undo().run()">
        ↶
      </button>
      <button @click="editor.chain().focus().redo().run()">
        ↷
      </button>
    </div>
    <EditorContent :editor="editor" class="editor-content" />
  </div>
</template>

<script setup>
import { onBeforeUnmount, watch } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'

const props = defineProps({
  content: String
})

const emit = defineEmits(['update'])

const editor = useEditor({
  content: props.content,
  extensions: [
    StarterKit,
    Placeholder.configure({
      placeholder: '开始写作...'
    })
  ],
  onUpdate: ({ editor }) => {
    emit('update', editor.getHTML())
  }
})

watch(() => props.content, (newContent) => {
  if (editor.value && newContent !== editor.value.getHTML()) {
    editor.value.commands.setContent(newContent)
  }
})

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<style>
.editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.menubar {
  padding: 8px 12px;
  border-bottom: 1px solid var(--gray-200);
  display: flex;
  gap: 4px;
  background: var(--gray-100);
}

.menubar button {
  background: white;
  color: var(--gray-800);
  padding: 4px 8px;
  min-width: 32px;
}

.menubar button.active {
  background: var(--primary);
  color: white;
}

.editor-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.ProseMirror {
  outline: none;
  min-height: 100%;
}

.ProseMirror p {
  margin-bottom: 1em;
  line-height: 1.6;
}

.ProseMirror h2 {
  font-size: 1.5em;
  margin: 1em 0 0.5em;
}

.ProseMirror ul {
  padding-left: 1.5em;
}

.ProseMirror .is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  color: var(--gray-300);
  pointer-events: none;
  height: 0;
}
</style>