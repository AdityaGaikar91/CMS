import { Request, Response } from 'express';
import { postService } from '../services/PostService';
import { createPostSchema, updatePostSchema } from '../validators/postValidator';
import { AuthRequest } from '../middleware/auth';

export class PostController {
  async getPosts(req: AuthRequest, res: Response): Promise<void> {
    try {
      const posts = await postService.getPublishedPosts();
      const result = posts.map(post => {
        const currentVersion = (post as any).currentVersion;
        return {
          id: post.id,
          slug: post.slug,
          status: post.status,
          authorId: post.authorId,
          author: (post as any).author,
          title: currentVersion?.title ?? '',
          excerpt: currentVersion?.excerpt ?? '',
          createdAt: post.createdAt,
          updatedAt: post.updatedAt,
        };
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch posts' });
    }
  }

  async getPostBySlug(req: AuthRequest, res: Response): Promise<void> {
    try {
      const post = await postService.getPostBySlug(req.params.slug as string, req.authorId);
      const currentVersion = (post as any).currentVersion;
      res.json({
        id: post.id,
        slug: post.slug,
        status: post.status,
        authorId: post.authorId,
        author: (post as any).author,
        title: currentVersion?.title ?? '',
        excerpt: currentVersion?.excerpt ?? '',
        content: currentVersion?.content ?? {},
        versionNumber: currentVersion?.versionNumber ?? 1,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      });
    } catch (err: any) {
      if (err.message === 'Post not found') {
        res.status(404).json({ error: 'Post not found' });
      } else {
        res.status(500).json({ error: 'Failed to fetch post' });
      }
    }
  }

  async createPost(req: AuthRequest, res: Response): Promise<void> {
    try {
      const data = createPostSchema.parse(req.body);
      const { post, version } = await postService.createPost(req.authorId!, data);
      res.status(201).json({
        id: post.id,
        slug: post.slug,
        status: post.status,
        title: version.title,
        excerpt: version.excerpt,
        content: version.content,
        versionNumber: version.versionNumber,
      });
    } catch (err: any) {
      if (err.name === 'ZodError') res.status(400).json({ error: err.errors });
      else res.status(500).json({ error: 'Failed to create post' });
    }
  }

  async updatePost(req: AuthRequest, res: Response): Promise<void> {
    try {
      const data = updatePostSchema.parse(req.body);
      const { post, version } = await postService.updatePost(req.params.id as string, req.authorId!, data);
      res.json({
        id: post.id,
        slug: post.slug,
        status: post.status,
        title: version.title,
        excerpt: version.excerpt,
        content: version.content,
        versionNumber: version.versionNumber,
      });
    } catch (err: any) {
      if (err.name === 'ZodError') res.status(400).json({ error: err.errors });
      else if (err.message === 'Post not found') res.status(404).json({ error: 'Post not found' });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to save post' });
    }
  }

  async publishPost(req: AuthRequest, res: Response): Promise<void> {
    try {
      const post = await postService.publishPost(req.params.id as string, req.authorId!);
      res.json({ id: post.id, status: post.status });
    } catch (err: any) {
      if (err.message === 'Post not found') res.status(404).json({ error: 'Post not found' });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to publish post' });
    }
  }

  async unpublishPost(req: AuthRequest, res: Response): Promise<void> {
    try {
      const post = await postService.unpublishPost(req.params.id as string, req.authorId!);
      res.json({ id: post.id, status: post.status });
    } catch (err: any) {
      if (err.message === 'Post not found') res.status(404).json({ error: 'Post not found' });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to unpublish post' });
    }
  }

  async deletePost(req: AuthRequest, res: Response): Promise<void> {
    try {
      await postService.deletePost(req.params.id as string, req.authorId!);
      res.json({ message: 'Post deleted' });
    } catch (err: any) {
      if (err.message === 'Post not found') res.status(404).json({ error: 'Post not found' });
      else if (err.message === 'Forbidden') res.status(403).json({ error: 'Forbidden' });
      else res.status(500).json({ error: 'Failed to delete post' });
    }
  }
}

export const postController = new PostController();
