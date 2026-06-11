import { test } from 'node:test';
import assert from 'node:assert';
import { searchService } from '../services/SearchService';

test('Search Service Tests', async (t) => {
  await t.test('empty query validation', async () => {
    await assert.rejects(
      () => searchService.search(''),
      /Search query must be at least 2 characters long/
    );
  });

  await t.test('title match', async () => {
    const results = await searchService.search('TypeScript');
    assert.strictEqual(results.length > 0, true);
    assert.strictEqual(results[0].title.includes('TypeScript'), true);
  });

  await t.test('content match', async () => {
    const results = await searchService.search('ecosystem');
    assert.strictEqual(results.length > 0, true);
  });

  await t.test('relevance ordering', async () => {
    // Both 'TypeScript' and 'ecosystem' should rank high
    const results = await searchService.search('TypeScript ecosystem');
    assert.strictEqual(results.length > 0, true);
    // Highest score should be first
    if (results.length > 1) {
      assert.strictEqual(results[0].score >= results[1].score, true);
    }
  });

  await t.test('draft exclusion', async () => {
    const results = await searchService.search('draft');
    assert.strictEqual(results.length, 0); // Bob and Alice's drafts shouldn't appear
  });

  await t.test('snippet generation', async () => {
    const results = await searchService.search('TypeScript');
    assert.strictEqual(results[0].snippet.includes('<mark>TypeScript</mark>'), true);
  });

  await t.test('latest version only', async () => {
    const results = await searchService.search('Streams');
    // Bob has 3 versions of Streams, but we should only get 1 result (the latest one per post)
    const streamsResults = results.filter(r => r.title.includes('Streams'));
    assert.strictEqual(streamsResults.length, 1);
  });
});
