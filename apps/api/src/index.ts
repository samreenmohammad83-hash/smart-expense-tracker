import 'dotenv/config';
import { app } from './app';
import { startWorker } from './worker';
const port = Number(process.env.PORT || 3001);
app.listen(port, () => { console.log(`Expense API listening on ${port}`); startWorker(); });
