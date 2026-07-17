import UserModel from '../models/UserModel.js';

// shape a db row for the client
export function toClientUser(row) {
  if (!row) return null;
  return { _id: row.id, name: row.name, email: row.email };
}

export default class UserService {
  // find or create by email
  static async loginOrCreate(email, name) {
    const clean = email.toLowerCase().trim();
    let user = await UserModel.findByEmail(clean);
    if (!user) user = await UserModel.create({ email: clean, name: name || clean.split('@')[0] });
    return toClientUser(user);
  }

  static async findById(id) {
    return toClientUser(await UserModel.findById(id));
  }

  static async findByEmail(email) {
    return toClientUser(await UserModel.findByEmail((email || '').toLowerCase().trim()));
  }

  static async list() {
    const rows = await UserModel.list();
    return rows.map(toClientUser);
  }
}
