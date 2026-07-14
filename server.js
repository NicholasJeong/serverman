const express = require('express');
const compression = require('compression');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(compression());
const PORT = process.env.PORT || 3003;
const HOST = process.env.HOST || '0.0.0.0';
const DATA_FILE = path.join(__dirname, 'data', 'servers.json');

// data 디렉토리 생성
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]');
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 전체 서버 목록 조회
app.get('/api/servers', (req, res) => {
    const servers = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    res.json(servers);
});

// 서버 추가
app.post('/api/servers', (req, res) => {
    const servers = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    const server = req.body;
    server.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    server.updatedAt = new Date().toISOString();
    servers.push(server);
    fs.writeFileSync(DATA_FILE, JSON.stringify(servers, null, 2));
    res.status(201).json(server);
});

// 서버 수정
app.put('/api/servers/:id', (req, res) => {
    const servers = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    const idx = servers.findIndex(s => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });

    const server = req.body;
    server.id = req.params.id;
    server.updatedAt = new Date().toISOString();
    servers[idx] = server;
    fs.writeFileSync(DATA_FILE, JSON.stringify(servers, null, 2));
    res.json(server);
});

// 서버 삭제
app.delete('/api/servers/:id', (req, res) => {
    let servers = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    const idx = servers.findIndex(s => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });

    servers.splice(idx, 1);
    fs.writeFileSync(DATA_FILE, JSON.stringify(servers, null, 2));
    res.status(204).end();
});

app.listen(PORT, HOST, () => {
    console.log(`Server Manager running at http://${HOST}:${PORT}`);
});
