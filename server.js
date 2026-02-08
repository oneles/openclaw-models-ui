#!/usr/bin/env node

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

const PORT = 8085;
const CONFIG_PATH = path.join(require('os').homedir(), '.openclaw/openclaw.json');

function readConfig() {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    return JSON.parse(raw);
}

function writeConfig(config) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
}

let cachedStatus = null;
let lastStatusUpdate = 0;
const STATUS_CACHE_TTL = 10000; // 10s

async function getModelStatus() {
    const now = Date.now();
    if (cachedStatus && (now - lastStatusUpdate < STATUS_CACHE_TTL)) {
        return cachedStatus;
    }
    try {
        const { stdout } = await execPromise('openclaw models status --json');
        cachedStatus = JSON.parse(stdout);
        lastStatusUpdate = now;
        return cachedStatus;
    } catch (error) {
        return { error: error.message };
    }
}

let cachedList = null;
let lastListUpdate = 0;
const LIST_CACHE_TTL = 60000; // 60s

async function getModelList() {
    const now = Date.now();
    if (cachedList && (now - lastListUpdate < LIST_CACHE_TTL)) {
        return cachedList;
    }
    try {
        const { stdout } = await execPromise('openclaw models list --all --json');
        cachedList = JSON.parse(stdout);
        lastListUpdate = now;
        return cachedList;
    } catch (error) {
        return { count: 0, models: [] };
    }
}

const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // API: 获取完整配置和状态
    if (req.url === '/api/status' && req.method === 'POST') {
        try {
            const config = readConfig();
            const status = await getModelStatus();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ config, status }));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: error.message }));
        }
        return;
    }

    // API: 获取所有可用模型
    if (req.url === '/api/models.list' && req.method === 'POST') {
        try {
            const models = await getModelList();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(models));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: error.message }));
        }
        return;
    }

    // API: 快速更新 API Key (写到 auth 配置文件)
    if (req.url === '/api/auth.set' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
            try {
                const { provider, apiKey } = JSON.parse(body);
                // 使用 CLI 执行 set, 这样最稳妥, 自动处理配置合并
                await execPromise(`openclaw auth set ${provider} --apiKey ${apiKey}`);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
        });
        return;
    }

    // API: 更新模型优先级
    if (req.url === '/api/config.patch' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
            try {
                const { patch } = JSON.parse(body);
                const config = readConfig();
                
                function deepMerge(target, source) {
                    for (const key in source) {
                        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                            if (!target[key]) target[key] = {};
                            deepMerge(target[key], source[key]);
                        } else {
                            target[key] = source[key];
                        }
                    }
                    return target;
                }
                
                writeConfig(deepMerge(config, patch));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
        });
        return;
    }

    // Serve static files
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './model-config.html';
    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(path.join(__dirname, filePath), (error, content) => {
        if (error) {
            res.writeHead(404);
            res.end('Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`🦞 Advanced Model Config Server at http://127.0.0.1:${PORT}/`);
});
