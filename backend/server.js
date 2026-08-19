require('dotenv').config();
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const cors = require('cors');
const setupSocketHandler = require('./socketHandler');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.send({ status: 'ok' });
});

wss.on('connection', (ws) => {
    console.log('Client connected');
    setupSocketHandler(ws);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
