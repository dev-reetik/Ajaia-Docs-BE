import { test } from 'node:test';
import assert from 'node:assert';
import DocumentService from '../src/services/DocumentService.js';

// access control is enforced on this shape
const doc = {
  _id: 'd1',
  owner: { _id: 'alice', name: 'Alice' },
  sharedWith: [{ _id: 'bob', name: 'Bob' }],
};

test('owner is recognised and can view', () => {
  assert.equal(DocumentService.isOwner(doc, 'alice'), true);
  assert.equal(DocumentService.canView(doc, 'alice'), true);
});

test('shared user can view but is not owner', () => {
  assert.equal(DocumentService.isOwner(doc, 'bob'), false);
  assert.equal(DocumentService.canView(doc, 'bob'), true);
});

test('stranger cannot view', () => {
  assert.equal(DocumentService.canView(doc, 'carol'), false);
});

test('markdown import converts to html', async () => {
  const file = { originalname: 'note.md', buffer: Buffer.from('# Title\n\nHello **world**') };
  const html = await DocumentService.fileToHtml(file);
  assert.match(html, /<h1/);
  assert.match(html, /<strong>world<\/strong>/);
});

test('plain text import wraps paragraphs', async () => {
  const file = { originalname: 'a.txt', buffer: Buffer.from('line one\n\nline two') };
  const html = await DocumentService.fileToHtml(file);
  assert.match(html, /<p>line one<\/p>/);
  assert.match(html, /<p>line two<\/p>/);
});
