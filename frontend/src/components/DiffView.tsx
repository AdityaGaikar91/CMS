import React, { useMemo } from 'react';
import { flattenTiptapDoc, computeLCS, buildDiffTree, buildRenderTree } from '../utils/diffTiptapJson';
import type { RenderNode, RenderLeaf, DiffStatus } from '../utils/diffTiptapJson';

function getTagForType(type: string): keyof React.JSX.IntrinsicElements | any {
  switch (type) {
    case 'paragraph': return 'p';
    case 'heading': return 'h1'; // will dynamically map level below
    case 'bulletList': return 'ul';
    case 'orderedList': return 'ol';
    case 'listItem': return 'li';
    case 'blockquote': return 'blockquote';
    case 'codeBlock': return 'pre';
    default: return 'div';
  }
}

function DiffLeaf({ leaf }: { leaf: RenderLeaf }) {
  if (leaf.type === 'empty_block') return <br />;

  const statusClasses: Record<DiffStatus, string> = {
    added: 'bg-green-100 border-b-2 border-green-500 text-green-900',
    removed: 'bg-red-100 border-b-2 border-red-500 text-red-900 line-through',
    unchanged: 'bg-transparent text-gray-800'
  };

  let content: React.ReactNode = leaf.text || '';
  if (leaf.marks.includes('bold')) content = <strong>{content}</strong>;
  if (leaf.marks.includes('italic')) content = <em>{content}</em>;
  if (leaf.marks.includes('strike')) content = <s>{content}</s>;
  if (leaf.marks.includes('code')) content = <code className="bg-gray-100 px-1 rounded">{content}</code>;

  // The assignment specifies `border-l-4` but on inline text that breaks lines awkwardly. 
  // We apply `border-l-4` to blocks if entirely added/removed, but use backgrounds for text.
  return <span className={statusClasses[leaf.status]}>{content}</span>;
}

function DiffBlock({ block }: { block: RenderNode }) {
  let Tag = getTagForType(block.type) as any;
  if (!Tag) return null;

  if (block.type === 'heading' && block.attrs?.level) {
    Tag = `h${block.attrs.level}` as any;
  }

  // Check if entirely added or removed to apply block-level borders
  const allStatus = block.children.every(c => !c.isBlock && (c as RenderLeaf).status === 'added') ? 'added' :
                    block.children.every(c => !c.isBlock && (c as RenderLeaf).status === 'removed') ? 'removed' : null;

  let blockClass = 'mb-4 ';
  if (allStatus === 'added') blockClass += 'pl-4 border-l-4 border-green-500 bg-green-50/30 py-1 rounded-r-md ';
  else if (allStatus === 'removed') blockClass += 'pl-4 border-l-4 border-red-500 bg-red-50/30 py-1 rounded-r-md ';

  if (block.type.startsWith('h')) {
    blockClass += 'font-bold mt-6 mb-4 ';
    if (Tag === 'h1') blockClass += 'text-3xl ';
    if (Tag === 'h2') blockClass += 'text-2xl ';
    if (Tag === 'h3') blockClass += 'text-xl ';
  }

  if (block.type === 'bulletList') blockClass += 'list-disc pl-8 ';
  if (block.type === 'orderedList') blockClass += 'list-decimal pl-8 ';

  return (
    <Tag className={blockClass}>
      {block.children.map((child, i) =>
        child.isBlock ? (
          <DiffBlock key={i} block={child as RenderNode} />
        ) : (
          <DiffLeaf key={i} leaf={child as RenderLeaf} />
        )
      )}
    </Tag>
  );
}

export default function DiffView({ oldContent, newContent }: { oldContent: any, newContent: any }) {
  const tree = useMemo(() => {
    const flatOld = flattenTiptapDoc(oldContent);
    const flatNew = flattenTiptapDoc(newContent);
    const matches = computeLCS(flatOld, flatNew);
    const diffNodes = buildDiffTree(flatOld, flatNew, matches);
    return buildRenderTree(diffNodes);
  }, [oldContent, newContent]);

  return (
    <div className="bg-white p-8 shadow-sm rounded-md border border-gray-100 max-w-4xl font-sans text-base leading-relaxed">
      <div className="mb-6 pb-4 border-b border-gray-100 text-sm text-gray-500 font-medium">
        <span className="inline-block w-3 h-3 bg-green-100 border border-green-500 mr-1 rounded-sm"></span> Added
        <span className="inline-block w-3 h-3 bg-red-100 border border-red-500 ml-4 mr-1 rounded-sm"></span> Removed
      </div>
      <div className="prose-like">
        {tree.map((block, i) => (
          <DiffBlock key={i} block={block} />
        ))}
      </div>
    </div>
  );
}
