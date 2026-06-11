import slugify from 'slugify';
import { postRepository } from '../repositories/PostRepository';
import { CreatePostInput, UpdatePostInput } from '../validators/postValidator';

import { versionService } from './VersionService';

export class PostService {
  async getPublishedPosts() {
    return postRepository.findAllPublished();
  }

  async getPostBySlug(slug: string, authorId?: string) {
    const post = await postRepository.findBySlug(slug);
    if (!post) throw new Error('Post not found');

    if (post.status === 'draft' && post.authorId !== authorId) {
      throw new Error('Post not found');
    }

    return post;
  }

  async createPost(authorId: string, data: CreatePostInput) {
    let slug = slugify(data.title, { lower: true, strict: true });
    const existing = await postRepository.findBySlugBase(slug);
    if (existing) slug = `${slug}-${Date.now()}`;

    const { post, version } = await postRepository.createWithVersion(
      { slug, authorId },
      { 
        title: data.title, 
        excerpt: data.excerpt ?? null, 
        content: data.content, 
        versionNumber: 1 
      }
    );

    return { post, version };
  }

  async updatePost(postId: string, authorId: string, data: UpdatePostInput) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== authorId) throw new Error('Forbidden');

    const versionData = await versionService.createVersion(
      post.id,
      authorId,
      {
        title: data.title,
        excerpt: data.excerpt ?? null,
        content: data.content
      }
    );

    const fullVersion = {
      title: data.title,
      excerpt: data.excerpt ?? null,
      content: data.content,
      versionNumber: versionData.versionNumber
    };

    return { post, version: fullVersion as any };
  }

  async publishPost(postId: string, authorId: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== authorId) throw new Error('Forbidden');

    return postRepository.updateStatus(post, 'published');
  }

  async unpublishPost(postId: string, authorId: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== authorId) throw new Error('Forbidden');

    return postRepository.updateStatus(post, 'draft');
  }

  async deletePost(postId: string, authorId: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== authorId) throw new Error('Forbidden');

    await postRepository.delete(post);
  }
}

export const postService = new PostService();
