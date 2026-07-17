import mammoth from 'mammoth';
import { marked } from 'marked';
import DocumentModel from '../models/DocumentModel.js';
import UserService from './UserService.js';
import StorageService from './StorageService.js';
import { httpError } from '../utils/httpError.js';

// shape a db row for the client
function toClientDoc(row) {
  if (!row) return null;
  return {
    _id: row.id,
    title: row.title,
    content: row.content,
    attachmentUrl: row.attachment_url || null,
    updatedAt: row.updated_at,
    owner: row.owner
      ? { _id: row.owner.id, name: row.owner.name, email: row.owner.email }
      : null,
    sharedWith: (row.shares || []).map((s) => ({
      _id: s.user.id,
      name: s.user.name,
      email: s.user.email,
    })),
  };
}

export default class DocumentService {
  // owned + shared documents
  static async listForUser(userId) {
    const rows = await DocumentModel.listForUser(userId);
    return rows.map(toClientDoc);
  }

  static async create(userId, data) {
    const row = await DocumentModel.create({
      title: data.title || 'Untitled document',
      content: data.content || '',
      ownerId: userId,
    });
    return toClientDoc(row);
  }

  static async getForUser(id, userId) {
    const doc = toClientDoc(await DocumentModel.findById(id));
    if (!doc) throw httpError(404, 'Not found');
    if (!DocumentService.canView(doc, userId)) throw httpError(403, 'No access');
    return doc;
  }

  static async update(id, userId, data) {
    const existing = toClientDoc(await DocumentModel.findById(id));
    if (!existing) throw httpError(404, 'Not found');
    if (!DocumentService.canView(existing, userId)) throw httpError(403, 'No access');
    const row = await DocumentModel.update(id, data);
    return toClientDoc(row);
  }

  static async remove(id, userId) {
    const doc = toClientDoc(await DocumentModel.findById(id));
    if (!doc) throw httpError(404, 'Not found');
    if (!DocumentService.isOwner(doc, userId)) throw httpError(403, 'Owner only');
    await DocumentModel.remove(id);
  }

  // share with another user by email
  static async share(id, userId, email) {
    const doc = toClientDoc(await DocumentModel.findById(id));
    if (!doc) throw httpError(404, 'Not found');
    if (!DocumentService.isOwner(doc, userId)) throw httpError(403, 'Owner only');

    const target = await UserService.findByEmail(email);
    if (!target) throw httpError(404, 'No user with that email');
    if (String(target._id) === String(userId)) throw httpError(400, 'Already the owner');

    await DocumentModel.addShare(id, target._id);
    return DocumentService.getForUser(id, userId);
  }

  // revoke access
  static async unshare(id, userId, targetId) {
    const doc = toClientDoc(await DocumentModel.findById(id));
    if (!doc) throw httpError(404, 'Not found');
    if (!DocumentService.isOwner(doc, userId)) throw httpError(403, 'Owner only');
    await DocumentModel.removeShare(id, targetId);
    return DocumentService.getForUser(id, userId);
  }

  // import uploaded file as a new document
  static async importFile(userId, file) {
    if (!file) throw httpError(400, 'No file uploaded');
    const content = await DocumentService.fileToHtml(file);
    const title = file.originalname.replace(/\.[^.]+$/, '') || 'Untitled document';
    const attachmentUrl = await StorageService.upload(file);
    const row = await DocumentModel.create({ title, content, ownerId: userId, attachmentUrl });
    return toClientDoc(row);
  }

  static async fileToHtml(file) {
    const name = file.originalname.toLowerCase();
    if (name.endsWith('.docx')) {
      const result = await mammoth.convertToHtml({ buffer: file.buffer });
      return result.value;
    }
    const text = file.buffer.toString('utf8');
    if (name.endsWith('.md')) return marked.parse(text);
    return text
      .split(/\n{2,}/)
      .map((block) => `<p>${block.replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  static isOwner(doc, userId) {
    return Boolean(doc.owner) && String(doc.owner._id) === String(userId);
  }

  static canView(doc, userId) {
    if (DocumentService.isOwner(doc, userId)) return true;
    return doc.sharedWith.some((u) => String(u._id) === String(userId));
  }
}
