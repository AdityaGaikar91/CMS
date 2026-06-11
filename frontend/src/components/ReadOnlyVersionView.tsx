import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect } from 'react';

export default function ReadOnlyVersionView({ content }: { content: any }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    editable: false,
    editorProps: {
      attributes: {
        class: 'prose prose-slate max-w-none focus:outline-none'
      }
    }
  });

  useEffect(() => {
    if (editor && content) {
      editor.commands.setContent(content);
    }
  }, [editor, content]);

  if (!editor) return null;

  return (
    <div className="bg-white p-6 shadow-sm rounded-md border border-gray-100">
      <EditorContent editor={editor} />
    </div>
  );
}
