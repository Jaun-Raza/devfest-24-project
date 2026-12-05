import 'dotenv/config';
import express from 'express';
import { Router } from './routes/router.js'
import serverMiddleware from './middlewares/server.js';

import { connectDB } from './db/db.js'
import { startReminderJob } from './controllers/crmReminders.js';

const app = express();
const PORT = process.env.PORT || 2000;

const allowedOrigins = [process.env.MAIN_WEB_URL, process.env.ADMIN_WEB_URL].filter(Boolean);

app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (origin && allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Credentials", "true");
    }

    res.setHeader(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Content-Type, Accept, Authorization"
    );
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");

    next();
});

app.options('*splat', (req, res) => {
    res.sendStatus(204);
});

app.use(serverMiddleware);
app.use(Router);

connectDB().then(() => app.listen(PORT, () => {
  console.log('Server running at port: ' + PORT );
  startReminderJob();
}));