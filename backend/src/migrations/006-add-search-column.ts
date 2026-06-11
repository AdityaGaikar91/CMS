import { QueryInterface, DataTypes } from 'sequelize';

export const up = async ({ context: queryInterface }: { context: QueryInterface }) => {
  await queryInterface.sequelize.query(`DROP INDEX IF EXISTS post_versions_search_idx;`);
  
  try {
    await queryInterface.removeColumn('post_versions', 'search_vector');
  } catch (e) {} // ignore if it doesn't exist

  try {
    await queryInterface.addColumn('post_versions', 'plainTextContent', {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  } catch (e) {}

  try {
    await queryInterface.addColumn('post_versions', 'search_vector', {
      type: DataTypes.TSVECTOR,
      allowNull: true,
    });
  } catch (e) {}

  await queryInterface.sequelize.query(`
    CREATE INDEX idx_post_versions_search
    ON post_versions
    USING GIN(search_vector);
  `);
};

export const down = async ({ context: queryInterface }: { context: QueryInterface }) => {
  await queryInterface.sequelize.query(`
    DROP INDEX IF EXISTS idx_post_versions_search;
  `);

  await queryInterface.removeColumn('post_versions', 'search_vector');
  await queryInterface.removeColumn('post_versions', 'plainTextContent');
};
