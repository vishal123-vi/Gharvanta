import { app } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedSampleData } from './utils/seedData.js';

async function startServer() {
  try {
    const { usingMemoryServer } = await connectDB();
    if (usingMemoryServer) {
      await seedSampleData();
    }
    app.listen(env.port, () => {
      console.log(`Gharvanta server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
