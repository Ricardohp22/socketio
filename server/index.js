import express from 'express';
import logger from 'morgan';
import dotenv from 'dotenv';
import { createClient } from '@libsql/client';

import {Server} from 'socket.io'
import{ createServer } from 'node:http'

import path from 'path';
import { fileURLToPath } from 'url';
import { error } from 'node:console';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const port = process.env.PORT ?? 3000;

const app = express();
const server = createServer(app);
const io = new Server(server);

const db = createClient({
    url: "libsql://live-eternals-ricardohp96.aws-us-east-1.turso.io",
    authToken: process.env.DB_TOKEN
});

await db.execute(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT
    )
    `);

app.use(express.static(path.join(__dirname,'..', 'public')));
app.use(logger('dev'));

io.on('connection', async socket => {
    console.log('a user has connected', socket.id);
    socket.on('disconnect', () =>{
        console.log('a user has disconnected', socket.id);
    });
    socket.on('chat message', async (msg) => {
        let result;
        try{
            result = await db.execute({
                sql: 'INSERT INTO messages (content) VALUES (:msg)',
                args: {msg}
            });
        } catch(e){
            console.error(e);
            return;
        }

        console.log(`message from ${socket.id}: ${msg}`);
        io.emit('chat message', msg, result.lastInsertRowid.toString());
    }); 

    console.log('auth ');
    console.log(socket.handshake.auth);
    if(!socket.recovered){
        try{
           /*  const results = await db.execute({
                sql: 'SELECT id, content FROM messages WHERE id > ?',
                args: [socket.handshake.auth.serverOffset ?? 0]
            }); */
            console.log('results');
            /* results.rows.forEach(row => {
                socket.emit('chat message', row.content, row.id.toString);
            }); */
        }catch(e){
            console.error(e);
        }
    }
});



app.get('/', (req, res) => {
    res.send('<h1>Esto es el chat</h1>');
    /* res.sendFile(path.join(__dirname, "..", "public", "index.html"));
    console.log('se unio un nuevo usuario'); */
});
server.listen(port, () => {
    console.log(`Server runnign on port ${port}`);
});