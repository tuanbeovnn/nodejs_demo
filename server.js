const http = require('node:http');
const { randomInt } = require('node:crypto');

const people = [
    { id: 1, name: 'Alice Smith', age: 24, email: 'alice@example.com' },
    { id: 2, name: 'Bob Johnson', age: 29, email: 'bob@example.com' },
    { id: 3, name: 'Carol Davis', age: 26, email: 'carol@example.com' },
    { id: 4, name: 'David Wilson', age: 31, email: 'david@example.com' },
    { id: 5, name: 'Emma Brown', age: 22, email: 'emma@example.com' }
];

function getRandomPeople() {
    const count = randomInt(2, 4);
    const pool = [...people];

    // Xáo trộn một phần để lấy các phần tử không trùng nhau.
    for (let i = 0; i < count; i += 1) {
        const j = randomInt(i, pool.length);
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return pool.slice(0, count);
}

function sendJson(response, statusCode, body) {
    response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
}


function handleRequest(request, response) {
    const path = new URL(request.url, 'http://localhost').pathname;

    // Health check for Kubernetes
    if (path === '/health') {
        if (request.method !== 'GET') {
            response.setHeader('Allow', 'GET');
            sendJson(response, 405, { error: 'Method not allowed' });
            return;
        }

        sendJson(response, 200, { status: 'UP' });
        return;
    }

    if (path === '/api/people') {
        if (request.method !== 'GET') {
            response.setHeader('Allow', 'GET');
            sendJson(response, 405, { error: 'Method not allowed' });
            return;
        }

        sendJson(response, 200, { data: getRandomPeople() });
        return;
    }

    sendJson(response, 404, { error: 'Not found' });
}


function createServer() {
    return http.createServer(handleRequest);
}

if (require.main === module) {
    const port = Number(process.env.PORT) || 3000;
    createServer().listen(port, () => {
        console.log(`API đang chạy tại http://localhost:${port}/api/people`);
    });
}

module.exports = { createServer, handleRequest };
