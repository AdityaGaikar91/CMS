import sequelize from '../config/database';

export class SearchRepository {
  async searchPublishedPosts(query: string): Promise<any[]> {
    const sql = `
      SELECT 
        p.id AS "id",
        p.slug AS "slug",
        pv.title AS "title",
        pv.excerpt AS "excerpt",
        ts_rank(pv.search_vector, websearch_to_tsquery('english', :query)) AS "score",
        ts_headline(
          'english', 
          pv.title || ' ' || COALESCE(pv.excerpt, '') || ' ' || COALESCE(pv."plainTextContent", ''), 
          websearch_to_tsquery('english', :query),
          'StartSel=<mark>, StopSel=</mark>, MaxWords=35, MinWords=15'
        ) AS "snippet",
        a.id AS "authorId",
        a.name AS "authorName"
      FROM post_versions pv
      JOIN posts p ON p."currentVersionId" = pv.id
      JOIN authors a ON p."authorId" = a.id
      WHERE p.status = 'published'
        AND pv.search_vector @@ websearch_to_tsquery('english', :query)
      ORDER BY score DESC;
    `;

    const results: any[] = await sequelize.query(sql, {
      replacements: { query },
      type: 'SELECT'
    });

    return results.map(r => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      snippet: r.snippet,
      score: Number(r.score),
      author: {
        id: r.authorId,
        name: r.authorName
      }
    }));
  }
}

export const searchRepository = new SearchRepository();
