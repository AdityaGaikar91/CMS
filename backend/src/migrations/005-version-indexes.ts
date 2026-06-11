import { QueryInterface } from 'sequelize';

export const up = async ({ context: queryInterface }: { context: QueryInterface }) => {
  await queryInterface.addIndex('post_versions', ['postId', 'versionNumber'], {
    name: 'post_versions_post_id_version_number_idx',
    unique: true // A post can only have one version of a given number
  });

  await queryInterface.addIndex('post_versions', ['postId', 'createdAt'], {
    name: 'post_versions_post_id_created_at_idx'
  });
};

export const down = async ({ context: queryInterface }: { context: QueryInterface }) => {
  await queryInterface.removeIndex('post_versions', 'post_versions_post_id_version_number_idx');
  await queryInterface.removeIndex('post_versions', 'post_versions_post_id_created_at_idx');
};
