import { Request, Response } from 'express';
import { searchService } from '../services/SearchService';
import { searchQuerySchema } from '../validators/searchValidator';

export class SearchController {
  async search(req: Request, res: Response): Promise<void> {
    try {
      const { q } = searchQuerySchema.parse(req.query);
      const results = await searchService.search(q);
      res.json(results);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        res.status(400).json({ error: err.errors });
      } else if (err.message.includes('Search query')) {
        res.status(400).json({ error: err.message });
      } else {
        res.status(500).json({ error: 'Failed to perform search' });
      }
    }
  }
}

export const searchController = new SearchController();
