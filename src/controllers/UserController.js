import UserService from '../services/UserService.js';

export default class UserController {
  static async login(req, res) {
    try {
      const { email, name } = req.body;
      if (!email) return res.status(400).json({ error: 'Email is required' });
      const user = await UserService.loginOrCreate(email, name);
      res.json(user);
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async list(req, res) {
    try {
      res.json(await UserService.list());
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }
}
