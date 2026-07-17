import { supabase } from '../supabase.js';

// data access for users
export default class UserModel {
  static async findById(id) {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  }

  static async findByEmail(email) {
    const { data, error } = await supabase.from('users').select('*').eq('email', email).maybeSingle();
    if (error) throw error;
    return data;
  }

  static async create({ email, name }) {
    const { data, error } = await supabase.from('users').insert({ email, name }).select().single();
    if (error) throw error;
    return data;
  }

  static async list() {
    const { data, error } = await supabase.from('users').select('id, name, email').order('name');
    if (error) throw error;
    return data;
  }
}
