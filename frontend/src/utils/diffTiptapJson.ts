export type Wrapper = {
  type: string;
  attrs?: Record<string, any>;
  id: string;
};

export type FlatNode = {
  id: string;
  type: string;
  text?: string;
  marks: string[];
  attrs?: Record<string, any>;
  wrappers: Wrapper[];
};

export type DiffStatus = 'added' | 'removed' | 'unchanged';
export type DiffNode = FlatNode & { status: DiffStatus };

let blockCounter = 0;

export function flattenTiptapDoc(doc: any): FlatNode[] {
  const result: FlatNode[] = [];
  
  function traverse(node: any, currentWrappers: Wrapper[]) {
    if (node.type === 'doc') {
      if (node.content) {
        node.content.forEach((child: any) => traverse(child, currentWrappers));
      }
      return;
    }

    const isLeaf = !node.content || node.content.length === 0;
    const isText = node.type === 'text';

    if (isText || (isLeaf && !['paragraph', 'heading', 'listItem', 'bulletList', 'orderedList'].includes(node.type))) {
      const marks = (node.marks || []).map((m: any) => m.type).sort();
      result.push({
        id: `node_${blockCounter++}`,
        type: node.type,
        text: node.text,
        marks,
        attrs: node.attrs,
        wrappers: currentWrappers
      });
    } else if (isLeaf) {
      // Empty block
      const newWrapper: Wrapper = {
        type: node.type,
        attrs: node.attrs,
        id: `wrapper_${blockCounter++}`
      };
      result.push({
        id: `node_${blockCounter++}`,
        type: 'empty_block',
        marks: [],
        wrappers: [...currentWrappers, newWrapper]
      });
    } else {
      const newWrapper: Wrapper = {
        type: node.type,
        attrs: node.attrs,
        id: `wrapper_${blockCounter++}`
      };
      node.content.forEach((child: any) => traverse(child, [...currentWrappers, newWrapper]));
    }
  }

  if (doc) traverse(doc, []);
  return result;
}

export function nodeSignature(node: FlatNode): string {
  const wrapperSig = node.wrappers.map(w => `${w.type}${w.attrs ? JSON.stringify(w.attrs) : ''}`).join('|');
  const marksSig = node.marks.join(',');
  const attrsSig = node.attrs ? JSON.stringify(node.attrs) : '';
  return `${node.type}:${node.text || ''}:${marksSig}:${attrsSig}:${wrapperSig}`;
}

export function computeLCS(a: FlatNode[], b: FlatNode[]): { i: number, j: number }[] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    const sigA = nodeSignature(a[i - 1]);
    for (let j = 1; j <= n; j++) {
      const sigB = nodeSignature(b[j - 1]);
      if (sigA === sigB) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const matches: { i: number, j: number }[] = [];
  let i = m, j = n;
  while (i > 0 && j > 0) {
    const sigA = nodeSignature(a[i - 1]);
    const sigB = nodeSignature(b[j - 1]);
    if (sigA === sigB) {
      matches.unshift({ i: i - 1, j: j - 1 });
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return matches;
}

export function buildDiffTree(oldNodes: FlatNode[], newNodes: FlatNode[], matches: {i: number, j: number}[]): DiffNode[] {
  const wrapperIdMap = new Map<string, string>();
  for (const match of matches) {
    const oldN = oldNodes[match.i];
    const newN = newNodes[match.j];
    for (let depth = 0; depth < Math.min(oldN.wrappers.length, newN.wrappers.length); depth++) {
      const ow = oldN.wrappers[depth];
      const nw = newN.wrappers[depth];
      if (ow.type === nw.type && !wrapperIdMap.has(ow.id)) {
        wrapperIdMap.set(ow.id, nw.id);
      }
    }
  }

  const result: DiffNode[] = [];
  let oldIdx = 0;
  let newIdx = 0;
  let matchIdx = 0;

  while (oldIdx < oldNodes.length || newIdx < newNodes.length) {
    if (matchIdx < matches.length) {
      const match = matches[matchIdx];
      while (oldIdx < match.i) {
        const removedNode = { ...oldNodes[oldIdx], status: 'removed' as DiffStatus };
        removedNode.wrappers = removedNode.wrappers.map(w => ({ ...w, id: wrapperIdMap.get(w.id) || w.id }));
        result.push(removedNode);
        oldIdx++;
      }
      while (newIdx < match.j) {
        result.push({ ...newNodes[newIdx], status: 'added' as DiffStatus });
        newIdx++;
      }
      result.push({ ...newNodes[newIdx], status: 'unchanged' as DiffStatus });
      oldIdx++;
      newIdx++;
      matchIdx++;
    } else {
      while (oldIdx < oldNodes.length) {
        const removedNode = { ...oldNodes[oldIdx], status: 'removed' as DiffStatus };
        removedNode.wrappers = removedNode.wrappers.map(w => ({ ...w, id: wrapperIdMap.get(w.id) || w.id }));
        result.push(removedNode);
        oldIdx++;
      }
      while (newIdx < newNodes.length) {
        result.push({ ...newNodes[newIdx], status: 'added' as DiffStatus });
        newIdx++;
      }
    }
  }

  return result;
}

export type RenderNode = { isBlock: true; type: string; attrs?: any; id: string; children: (RenderNode | RenderLeaf)[] };
export type RenderLeaf = DiffNode & { isBlock: false };

export function buildRenderTree(diffNodes: DiffNode[]): RenderNode[] {
  const root: RenderNode = { isBlock: true, type: 'doc', id: 'root', children: [] };

  for (const dn of diffNodes) {
    let current = root;
    for (const w of dn.wrappers) {
      let lastChild = current.children[current.children.length - 1];
      if (lastChild && lastChild.isBlock && (lastChild as RenderNode).id === w.id) {
        current = lastChild as RenderNode;
      } else {
        const newBlock: RenderNode = { isBlock: true, type: w.type, attrs: w.attrs, id: w.id, children: [] };
        current.children.push(newBlock);
        current = newBlock;
      }
    }
    current.children.push({ ...dn, isBlock: false });
  }

  return root.children as RenderNode[];
}
