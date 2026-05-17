// index.js — entry point
// FIX: dotenv.config() must be the very first line before any other imports
// that reference process.env (e.g. socket.js, dbconnect.js)
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import dbconnect from './DB/dbconnect.js';
import router from './route/authUser.js';
import messageRouter from './route/messageRoute.js';
import userRouter from './route/userRoute.js';
import { app, server } from './socket/socket.js';

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

app.use('/api/auth',    router);
app.use('/api/message', messageRouter);
app.use('/api/user',    userRouter);

app.get('/', (_req, res) => res.send('Hello World!'));

const PORT = process.env.PORT || 3000;
server.listen(PORT, async () => {
    await dbconnect();
    console.log(`Server running on port ${PORT}`);
});