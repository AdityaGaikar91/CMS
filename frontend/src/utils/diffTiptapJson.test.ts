import { describe, it, expect } from 'vitest';
import { flattenTiptapDoc, computeLCS, buildDiffTree } from './diffTiptapJson';

describe('diffTiptapJson', () => {
  const doc1 = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 1 },
        content: [{ type: 'text', text: 'Hello World' }]
      },
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'This is a test.' }]
      }
    ]
  };

  const doc2 = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 1 },
        content: [{ type: 'text', text: 'Hello World' }]
      },
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'This is a ' },
          { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
          { type: 'text', text: ' test.' }
        ]
      }
    ]
  };

  const doc3 = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'Hello World' }]
      },
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'This is a test.' }]
      }
    ]
  };

  it('Identical documents -> all unchanged', () => {
    const flat1 = flattenTiptapDoc(doc1);
    const flat2 = flattenTiptapDoc(doc1);
    const matches = computeLCS(flat1, flat2);
    const diff = buildDiffTree(flat1, flat2, matches);

    expect(diff.length).toBe(flat1.length);
    diff.forEach(node => expect(node.status).toBe('unchanged'));
  });

  it('Formatting change -> change detected', () => {
    const flat1 = flattenTiptapDoc(doc1);
    const flat2 = flattenTiptapDoc(doc2);
    const matches = computeLCS(flat1, flat2);
    const diff = buildDiffTree(flat1, flat2, matches);

    // Old "This is a test." should be removed, new parts added
    const removed = diff.filter(d => d.status === 'removed');
    const added = diff.filter(d => d.status === 'added');

    expect(removed.length).toBeGreaterThan(0);
    expect(added.length).toBeGreaterThan(0);
    expect(added.some(n => n.marks.includes('bold'))).toBe(true);
  });

  it('Heading change -> change detected', () => {
    const flat1 = flattenTiptapDoc(doc1); // H1
    const flat3 = flattenTiptapDoc(doc3); // H2
    const matches = computeLCS(flat1, flat3);
    const diff = buildDiffTree(flat1, flat3, matches);

    // The heading text node should be removed and added because the wrapper changed
    const headingRemoved = diff.find(d => d.status === 'removed' && d.text === 'Hello World');
    const headingAdded = diff.find(d => d.status === 'added' && d.text === 'Hello World');
    expect(headingRemoved).toBeDefined();
    expect(headingAdded).toBeDefined();
  });

  it('Text insertion and deletion', () => {
    const doc4 = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }]
    };
    const doc5 = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }, { type: 'text', text: 'B' }] }]
    };

    const flat4 = flattenTiptapDoc(doc4);
    const flat5 = flattenTiptapDoc(doc5);
    const diff = buildDiffTree(flat4, flat5, computeLCS(flat4, flat5));
    
    expect(diff.find(d => d.text === 'A')?.status).toBe('unchanged');
    expect(diff.find(d => d.text === 'B')?.status).toBe('added');
  });
});
