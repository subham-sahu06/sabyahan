import mongoose from 'mongoose';
import { config, requireConfig } from './config.js';
import { createApp } from './app.js';

requireConfig('mongoUri', 'sessionSecret');

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.message}`);
  process.exit(1);
}

const server = createApp().listen(config.port, () => {
  console.log(`Server ready on http://localhost:${config.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
    server.closeIdleConnections();
  });
}
