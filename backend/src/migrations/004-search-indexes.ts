import type { Migration } from '../migrate';

export const up: Migration = async ({ context: queryInterface }) => {
  // Add a generated column to post_versions to store the tsvector
  await queryInterface.sequelize.query(`
    ALTER TABLE post_versions 
    ADD COLUMN search_vector tsvector 
    GENERATED ALWAYS AS (
      setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
      setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(content::text, '')), 'C')
    ) STORED;
  `);

  await queryInterface.sequelize.query(`
    CREATE INDEX post_versions_search_idx ON post_versions USING GIN(search_vector);
  `);
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query(`
    DROP INDEX IF EXISTS post_versions_search_idx;
  `);

  await queryInterface.sequelize.query(`
    ALTER TABLE post_versions DROP COLUMN search_vector;
  `);
};
