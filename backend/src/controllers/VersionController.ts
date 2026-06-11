import { Response } from 'express';
import { versionService } from '../services/VersionService';
import { versionParamsSchema, restoreVersionSchema, getSingleVersionSchema } from '../validators/versionValidator';
import { AuthRequest } from '../middleware/auth';

export class VersionController {
  async getVersionHistory(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = versionParamsSchema.parse(req.params);
      const versions = await versionService.getVersionHistory(id, req.authorId);
      res.json(versions);
    } catch (err: any) {
      if (err.name === 'ZodError') res.status(400).json({ error: err.errors });
      else if (err.message === 'Post not found') res.status(404).json({ error: 'Post not found' });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to fetch version history' });
    }
  }

  async getVersion(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id, versionId } = getSingleVersionSchema.parse(req.params);
      const version = await versionService.getVersion(id, versionId, req.authorId);
      res.json(version);
    } catch (err: any) {
      if (err.name === 'ZodError') res.status(400).json({ error: err.errors });
      else if (err.message === 'Post not found' || err.message === 'Version not found') res.status(404).json({ error: err.message });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to fetch version' });
    }
  }

  async restoreVersion(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id, versionId } = restoreVersionSchema.parse(req.params);
      const result = await versionService.restoreVersion(id, versionId, req.authorId!);
      res.json(result);
    } catch (err: any) {
      if (err.name === 'ZodError') res.status(400).json({ error: err.errors });
      else if (err.message === 'Post not found' || err.message === 'Version not found') res.status(404).json({ error: err.message });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to restore version' });
    }
  }
}

export const versionController = new VersionController();
