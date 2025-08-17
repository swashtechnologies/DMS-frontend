import { createServer } from 'http';
import { handler } from './build/handler.js'; // Generated handler from build
import dotenv from 'dotenv'

// Load environment variables from a `.env` file if needed
dotenv.config();

const PORT = 4000; // You can specify the port
const HOST = '0.0.0.0'; // Use '0.0.0.0' to allow external access

createServer(handler).listen(PORT, HOST, () => {
  console.log(`Server is running at http://${HOST}:${PORT}`);
});