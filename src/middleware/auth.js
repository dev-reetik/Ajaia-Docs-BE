import UserService from '../services/UserService.js';

// lightweight header auth
export default async function auth(req, res, next) {
  try {
    const userId = req.header('x-user-id');
    if (!userId) return res.status(401).json({ error: 'Missing user' });
    const user = await UserService.findById(userId);
    if (!user) return res.status(401).json({ error: 'Unknown user' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid user' });
  }
}
