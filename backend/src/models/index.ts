import Author from './Author';
import Post from './Post';
import PostVersion from './PostVersion';

// Associations
Author.hasMany(Post, { foreignKey: 'authorId', as: 'posts' });
Post.belongsTo(Author, { foreignKey: 'authorId', as: 'author' });

Post.hasMany(PostVersion, { foreignKey: 'postId', as: 'versions' });
PostVersion.belongsTo(Post, { foreignKey: 'postId', as: 'post' });

Author.hasMany(PostVersion, { foreignKey: 'authorId', as: 'versions' });
PostVersion.belongsTo(Author, { foreignKey: 'authorId', as: 'author' });

Post.belongsTo(PostVersion, { foreignKey: 'currentVersionId', as: 'currentVersion' });
PostVersion.hasMany(Post, { foreignKey: 'currentVersionId', as: 'currentPost' });

export { Author, Post, PostVersion };
