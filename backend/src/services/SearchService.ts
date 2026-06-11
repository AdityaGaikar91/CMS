import { searchRepository } from '../repositories/SearchRepository';

export class SearchService {
  async search(query: string) {
    if (!query || query.trim().length < 2) {
      throw new Error('Search query must be at least 2 characters long');
    }

    if (query.length > 100) {
      throw new Error('Search query must be less than 100 characters');
    }

    return searchRepository.searchPublishedPosts(query.trim());
  }
}

export const searchService = new SearchService();
