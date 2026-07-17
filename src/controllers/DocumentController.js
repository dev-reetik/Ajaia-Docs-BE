import DocumentService from '../services/DocumentService.js';

export default class DocumentController {
  static async list(req, res) {
    try {
      res.json(await DocumentService.listForUser(req.user._id));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async create(req, res) {
    try {
      res.status(201).json(await DocumentService.create(req.user._id, req.body));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async get(req, res) {
    try {
      res.json(await DocumentService.getForUser(req.params.id, req.user._id));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async update(req, res) {
    try {
      res.json(await DocumentService.update(req.params.id, req.user._id, req.body));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async remove(req, res) {
    try {
      await DocumentService.remove(req.params.id, req.user._id);
      res.json({ ok: true });
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async share(req, res) {
    try {
      res.json(await DocumentService.share(req.params.id, req.user._id, req.body.email));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async unshare(req, res) {
    try {
      res.json(await DocumentService.unshare(req.params.id, req.user._id, req.body.userId));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }

  static async upload(req, res) {
    try {
      res.status(201).json(await DocumentService.importFile(req.user._id, req.file));
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }
}
