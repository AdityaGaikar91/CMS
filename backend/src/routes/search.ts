import { Router } from 'express';
import { searchController } from '../controllers/SearchController';

const router = Router();

/**
 * @openapi
 * /search:
 *   get:
 *     tags:
 *       - Search
 *     summary: Search published blog posts
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *         description: The search keyword
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   slug:
 *                     type: string
 *                   title:
 *                     type: string
 *                   excerpt:
 *                     type: string
 *                   snippet:
 *                     type: string
 *                   score:
 *                     type: number
 *                   author:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *       400:
 *         description: Bad Request (invalid query)
 */
router.get('/', searchController.search.bind(searchController));

export default router;
