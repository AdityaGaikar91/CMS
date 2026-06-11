import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '../.env') });

import bcrypt from 'bcryptjs';
import sequelize from '../src/config/database';
import { Author, Post, PostVersion } from '../src/models';
import { postVersionRepository } from '../src/repositories/PostVersionRepository';

// Tiptap JSON builder helpers
const makeDoc = (...paragraphs: string[]) => ({
  type: 'doc',
  content: paragraphs.map((text) => ({
    type: 'paragraph',
    content: [{ type: 'text', text }],
  })),
});

const makeDocWithHeading = (heading: string, ...paragraphs: string[]) => ({
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: heading }],
    },
    ...paragraphs.map((text) => ({
      type: 'paragraph',
      content: [{ type: 'text', text }],
    })),
  ],
});

async function seed() {
  await sequelize.authenticate();
  console.log('Connected. Seeding...');

  // Clear existing data
  await PostVersion.destroy({ where: {} });
  // Nullify currentVersionId before destroying posts to avoid constraint issues if any
  await Post.update({ currentVersionId: null }, { where: {} });
  await Post.destroy({ where: {} });
  await Author.destroy({ where: {} });

  // Authors
  const alice = await Author.create({
    name: 'Alice Dev',
    email: 'alice@cms.dev',
    passwordHash: await bcrypt.hash('alice123', 12),
  });

  const bob = await Author.create({
    name: 'Bob Writer',
    email: 'bob@cms.dev',
    passwordHash: await bcrypt.hash('bob123', 12),
  });

  // Helper to create versions and update post
  const addVersion = async (post: any, authorId: string, versionNumber: number, title: string, excerpt: string | null, content: object) => {
    const version = await postVersionRepository.createVersion({
      postId: post.id, authorId, versionNumber, title, excerpt, content
    });
    await post.update({ currentVersionId: version.id });
    return version;
  };

  // ── Post 1: Alice, published, 4 versions ──────────────────────────
  const post1 = await Post.create({
    slug: 'getting-started-with-typescript',
    status: 'published',
    authorId: alice.id,
  });

  await addVersion(post1, alice.id, 1, 'Getting Started with TypeScript', 'A beginner guide to TypeScript.', makeDoc('TypeScript is a typed superset of JavaScript.', 'It compiles to plain JavaScript and runs anywhere.'));
  await addVersion(post1, alice.id, 2, 'Getting Started with TypeScript', 'A beginner guide to TypeScript basics.', makeDocWithHeading('Why TypeScript?', 'TypeScript is a typed superset of JavaScript.', 'It compiles to plain JavaScript and runs anywhere.', 'Types help you catch bugs at compile time, not runtime.'));
  await addVersion(post1, alice.id, 3, 'Getting Started with TypeScript — Updated', 'A complete beginner guide to TypeScript basics.', makeDocWithHeading('Why TypeScript?', 'TypeScript is a typed superset of JavaScript developed by Microsoft.', 'It compiles to plain JavaScript and runs anywhere JS runs.', 'Types help you catch bugs at compile time, not runtime.', 'The ecosystem support in 2024 is outstanding — React, Node, and most major frameworks ship with types.'));
  await addVersion(post1, alice.id, 4, 'Getting Started with TypeScript — Final', 'The definitive beginner guide to TypeScript.', makeDocWithHeading('Why TypeScript?', 'TypeScript is a typed superset of JavaScript developed by Microsoft.', 'It compiles to plain JavaScript and runs anywhere JS runs.', 'Types help you catch bugs at compile time, not at 2am in production.', 'The ecosystem support in 2024 is outstanding — React, Node, and most major frameworks ship with types.', 'Getting started is as simple as: npm install -g typescript'));

  // ── Post 2: Alice, published, 2 versions ──────────────────────────
  const post2 = await Post.create({
    slug: 'react-hooks-deep-dive',
    status: 'published',
    authorId: alice.id,
  });

  await addVersion(post2, alice.id, 1, 'React Hooks Deep Dive', 'Understanding useState, useEffect, and custom hooks.', makeDoc('Hooks were introduced in React 16.8.', 'They let you use state without writing a class.'));
  await addVersion(post2, alice.id, 2, 'React Hooks Deep Dive', 'A thorough look at useState, useEffect, and custom hooks.', makeDocWithHeading('The Big Three', 'Hooks were introduced in React 16.8.', 'They let you use state and lifecycle features without writing a class.', 'useState manages local state. useEffect handles side effects. useContext replaces prop drilling.'));

  // ── Post 3: Alice, draft, 1 version ───────────────────────────────
  const post3 = await Post.create({
    slug: 'unpublished-draft-notes',
    status: 'draft',
    authorId: alice.id,
  });

  await addVersion(post3, alice.id, 1, 'Unpublished Draft Post', null, makeDoc('This is a draft. It should not be visible to unauthenticated users.'));

  // ── Post 4: Bob, published, 3 versions ────────────────────────────
  const post4 = await Post.create({
    slug: 'nodejs-streams-explained',
    status: 'published',
    authorId: bob.id,
  });

  await addVersion(post4, bob.id, 1, 'Node.js Streams Explained', 'Understanding streams in Node.js.', makeDoc('Streams are one of the most powerful features in Node.js.'));
  await addVersion(post4, bob.id, 2, 'Node.js Streams Explained', 'A practical guide to streams in Node.js.', makeDocWithHeading('What Are Streams?', 'Streams are one of the most powerful features in Node.js.', 'A stream is an abstract interface for working with streaming data.', 'There are four types: Readable, Writable, Duplex, and Transform.'));
  await addVersion(post4, bob.id, 3, 'Node.js Streams Explained', 'A practical guide to Readable, Writable, Duplex, and Transform streams.', makeDocWithHeading('What Are Streams?', 'Streams are one of the most powerful features in Node.js.', 'A stream is an abstract interface for working with streaming data in Node.js.', 'There are four fundamental types: Readable, Writable, Duplex, and Transform.', 'Piping streams together is the idiomatic way to process data efficiently without loading it all into memory.'));

  // ── Post 5: Bob, draft, 1 version ─────────────────────────────────
  const post5 = await Post.create({
    slug: 'bobs-work-in-progress',
    status: 'draft',
    authorId: bob.id,
  });

  await addVersion(post5, bob.id, 1, "Bob's Work In Progress", null, makeDoc("This is Bob's draft. Alice cannot see this."));

  console.log('Seed complete.');
  console.log('  alice@cms.dev / alice123');
  console.log('  bob@cms.dev   / bob123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
