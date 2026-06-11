import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import sequelize from './config/database';

import authRoutes from './routes/auth';
import postRoutes from './routes/posts';
import searchRoutes from './routes/search';
import { swaggerSpec } from './docs/swagger';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/posts', postRoutes);
app.use('/search', searchRoutes);

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 8080;

sequelize.authenticate()
  .then(() => {
    console.log('Database connected.');
    return app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to connect to database:', err);
    process.exit(1);
  });

export default app;
