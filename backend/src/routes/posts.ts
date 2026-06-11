import { Router } from 'express';
import { postController } from '../controllers/PostController';
import { requireAuth, optionalAuth } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /posts:
 *   get:
 *     tags:
 *       - Posts
 *     summary: Get all posts
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', optionalAuth, postController.getPosts.bind(postController));

/**
 * @openapi
 * /posts/{slug}:
 *   get:
 *     tags:
 *       - Posts
 *     summary: Get a post by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       404:
 *         description: Not found
 */
router.get('/:slug', optionalAuth, postController.getPostBySlug.bind(postController));

/**
 * @openapi
 * /posts:
 *   post:
 *     tags:
 *       - Posts
 *     summary: Create a new post
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *               - status
 *             properties:
 *               title:
 *                 type: string
 *               excerpt:
 *                 type: string
 *               content:
 *                 type: object
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *     responses:
 *       200:
 *         description: Success
 */
router.post('/', requireAuth, postController.createPost.bind(postController));

/**
 * @openapi
 * /posts/{id}:
 *   put:
 *     tags:
 *       - Posts
 *     summary: Update a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               excerpt:
 *                 type: string
 *               content:
 *                 type: object
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *     responses:
 *       200:
 *         description: Success
 */
router.put('/:id', requireAuth, postController.updatePost.bind(postController));

/**
 * @openapi
 * /posts/{id}/publish:
 *   patch:
 *     tags:
 *       - Posts
 *     summary: Publish a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.patch('/:id/publish', requireAuth, postController.publishPost.bind(postController));

/**
 * @openapi
 * /posts/{id}/unpublish:
 *   patch:
 *     tags:
 *       - Posts
 *     summary: Unpublish a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.patch('/:id/unpublish', requireAuth, postController.unpublishPost.bind(postController));

/**
 * @openapi
 * /posts/{id}:
 *   delete:
 *     tags:
 *       - Posts
 *     summary: Delete a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.delete('/:id', requireAuth, postController.deletePost.bind(postController));

import { versionController } from '../controllers/VersionController';

/**
 * @openapi
 * /posts/{id}/versions:
 *   get:
 *     tags:
 *       - Versions
 *     summary: Get version history for a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.get('/:id/versions', optionalAuth, versionController.getVersionHistory.bind(versionController));

/**
 * @openapi
 * /posts/{id}/versions/{versionId}:
 *   get:
 *     tags:
 *       - Versions
 *     summary: Get a specific version of a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: versionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.get('/:id/versions/:versionId', optionalAuth, versionController.getVersion.bind(versionController));

/**
 * @openapi
 * /posts/{id}/restore/{versionId}:
 *   post:
 *     tags:
 *       - Versions
 *     summary: Restore a previous version
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: versionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.post('/:id/restore/:versionId', requireAuth, versionController.restoreVersion.bind(versionController));

export default router;
