import { supabase, BUCKET } from '../supabase.js';
import { httpError } from '../utils/httpError.js';

export default class StorageService {
  // upload raw file, return public url
  static async upload(file) {
    const safeName = file.originalname.replace(/\s+/g, '_');
    const path = `${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file.buffer, { contentType: file.mimetype, upsert: false });
    if (error) throw httpError(500, 'Storage upload failed: ' + error.message);

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }
}
