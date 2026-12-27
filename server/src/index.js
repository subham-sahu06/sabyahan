import mongoose from 'mongoose';
import { config, requireConfig } from './config.js';
import { createApp } from './app.js';
import { Paper } from './models/paper.js';

requireConfig('mongoUri', 'sessionSecret');

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  // Also removes an index that an older version of the model made.
  await Paper.syncIndexes();
} catch (error) {
  console.error(`Could not get MongoDB ready: ${error.message}`);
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
