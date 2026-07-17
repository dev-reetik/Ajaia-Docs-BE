import { supabase } from '../supabase.js';

// embed owner and shared users
const SELECT = `
  id, title, content, attachment_url, created_at, updated_at,
  owner:users!documents_owner_id_fkey ( id, name, email ),
  shares:document_shares ( user:users ( id, name, email ) )
`;

// data access for documents
export default class DocumentModel {
  static async listForUser(userId) {
    const owned = await supabase.from('documents').select(SELECT).eq('owner_id', userId);
    if (owned.error) throw owned.error;

    const shareRows = await supabase.from('document_shares').select('document_id').eq('user_id', userId);
    if (shareRows.error) throw shareRows.error;

    const ids = shareRows.data.map((r) => r.document_id);
    let shared = [];
    if (ids.length) {
      const res = await supabase.from('documents').select(SELECT).in('id', ids);
      if (res.error) throw res.error;
      shared = res.data;
    }

    const all = [...owned.data, ...shared];
    all.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    return all;
  }

  static async findById(id) {
    const { data, error } = await supabase.from('documents').select(SELECT).eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  }

  static async create({ title, content, ownerId, attachmentUrl }) {
    const { data, error } = await supabase
      .from('documents')
      .insert({ title, content, owner_id: ownerId, attachment_url: attachmentUrl || null })
      .select(SELECT)
      .single();
    if (error) throw error;
    return data;
  }

  static async update(id, fields) {
    const patch = { updated_at: new Date().toISOString() };
    if (fields.title !== undefined) patch.title = fields.title;
    if (fields.content !== undefined) patch.content = fields.content;
    const { data, error } = await supabase.from('documents').update(patch).eq('id', id).select(SELECT).single();
    if (error) throw error;
    return data;
  }

  static async remove(id) {
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) throw error;
  }

  static async addShare(documentId, userId) {
    const { error } = await supabase
      .from('document_shares')
      .upsert({ document_id: documentId, user_id: userId });
    if (error) throw error;
  }

  static async removeShare(documentId, userId) {
    const { error } = await supabase
      .from('document_shares')
      .delete()
      .eq('document_id', documentId)
      .eq('user_id', userId);
    if (error) throw error;
  }
}
