"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../.env') });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = __importDefault(require("../src/config/database"));
const models_1 = require("../src/models");
// Tiptap JSON builder helpers
const makeDoc = (...paragraphs) => ({
    type: 'doc',
    content: paragraphs.map((text) => ({
        type: 'paragraph',
        content: [{ type: 'text', text }],
    })),
});
const makeDocWithHeading = (heading, ...paragraphs) => ({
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
    await database_1.default.authenticate();
    console.log('Connected. Seeding...');
    // Clear existing data
    await models_1.PostVersion.destroy({ where: {} });
    // Nullify currentVersionId before destroying posts to avoid constraint issues if any
    await models_1.Post.update({ currentVersionId: null }, { where: {} });
    await models_1.Post.destroy({ where: {} });
    await models_1.Author.destroy({ where: {} });
    // Authors
    const alice = await models_1.Author.create({
        name: 'Alice Dev',
        email: 'alice@cms.dev',
        passwordHash: await bcryptjs_1.default.hash('alice123', 12),
    });
    const bob = await models_1.Author.create({
        name: 'Bob Writer',
        email: 'bob@cms.dev',
        passwordHash: await bcryptjs_1.default.hash('bob123', 12),
    });
    // Helper to create versions and update post
    const addVersion = async (post, authorId, versionNumber, title, excerpt, content) => {
        const version = await models_1.PostVersion.create({
            postId: post.id, authorId, versionNumber, title, excerpt, content
        });
        await post.update({ currentVersionId: version.id });
        return version;
    };
    // ── Post 1: Alice, published, 4 versions ──────────────────────────
    const post1 = await models_1.Post.create({
        slug: 'getting-started-with-typescript',
        status: 'published',
        authorId: alice.id,
    });
    await addVersion(post1, alice.id, 1, 'Getting Started with TypeScript', 'A beginner guide to TypeScript.', makeDoc('TypeScript is a typed superset of JavaScript.', 'It compiles to plain JavaScript and runs anywhere.'));
    await addVersion(post1, alice.id, 2, 'Getting Started with TypeScript', 'A beginner guide to TypeScript basics.', makeDocWithHeading('Why TypeScript?', 'TypeScript is a typed superset of JavaScript.', 'It compiles to plain JavaScript and runs anywhere.', 'Types help you catch bugs at compile time, not runtime.'));
    await addVersion(post1, alice.id, 3, 'Getting Started with TypeScript — Updated', 'A complete beginner guide to TypeScript basics.', makeDocWithHeading('Why TypeScript?', 'TypeScript is a typed superset of JavaScript developed by Microsoft.', 'It compiles to plain JavaScript and runs anywhere JS runs.', 'Types help you catch bugs at compile time, not runtime.', 'The ecosystem support in 2024 is outstanding — React, Node, and most major frameworks ship with types.'));
    await addVersion(post1, alice.id, 4, 'Getting Started with TypeScript — Final', 'The definitive beginner guide to TypeScript.', makeDocWithHeading('Why TypeScript?', 'TypeScript is a typed superset of JavaScript developed by Microsoft.', 'It compiles to plain JavaScript and runs anywhere JS runs.', 'Types help you catch bugs at compile time, not at 2am in production.', 'The ecosystem support in 2024 is outstanding — React, Node, and most major frameworks ship with types.', 'Getting started is as simple as: npm install -g typescript'));
    // ── Post 2: Alice, published, 2 versions ──────────────────────────
    const post2 = await models_1.Post.create({
        slug: 'react-hooks-deep-dive',
        status: 'published',
        authorId: alice.id,
    });
    await addVersion(post2, alice.id, 1, 'React Hooks Deep Dive', 'Understanding useState, useEffect, and custom hooks.', makeDoc('Hooks were introduced in React 16.8.', 'They let you use state without writing a class.'));
    await addVersion(post2, alice.id, 2, 'React Hooks Deep Dive', 'A thorough look at useState, useEffect, and custom hooks.', makeDocWithHeading('The Big Three', 'Hooks were introduced in React 16.8.', 'They let you use state and lifecycle features without writing a class.', 'useState manages local state. useEffect handles side effects. useContext replaces prop drilling.'));
    // ── Post 3: Alice, draft, 1 version ───────────────────────────────
    const post3 = await models_1.Post.create({
        slug: 'unpublished-draft-notes',
        status: 'draft',
        authorId: alice.id,
    });
    await addVersion(post3, alice.id, 1, 'Unpublished Draft Post', null, makeDoc('This is a draft. It should not be visible to unauthenticated users.'));
    // ── Post 4: Bob, published, 3 versions ────────────────────────────
    const post4 = await models_1.Post.create({
        slug: 'nodejs-streams-explained',
        status: 'published',
        authorId: bob.id,
    });
    await addVersion(post4, bob.id, 1, 'Node.js Streams Explained', 'Understanding streams in Node.js.', makeDoc('Streams are one of the most powerful features in Node.js.'));
    await addVersion(post4, bob.id, 2, 'Node.js Streams Explained', 'A practical guide to streams in Node.js.', makeDocWithHeading('What Are Streams?', 'Streams are one of the most powerful features in Node.js.', 'A stream is an abstract interface for working with streaming data.', 'There are four types: Readable, Writable, Duplex, and Transform.'));
    await addVersion(post4, bob.id, 3, 'Node.js Streams Explained', 'A practical guide to Readable, Writable, Duplex, and Transform streams.', makeDocWithHeading('What Are Streams?', 'Streams are one of the most powerful features in Node.js.', 'A stream is an abstract interface for working with streaming data in Node.js.', 'There are four fundamental types: Readable, Writable, Duplex, and Transform.', 'Piping streams together is the idiomatic way to process data efficiently without loading it all into memory.'));
    // ── Post 5: Bob, draft, 1 version ─────────────────────────────────
    const post5 = await models_1.Post.create({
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
//# sourceMappingURL=seed.js.map