const assert = require('node:assert/strict');
const { test } = require('node:test');
const { handleRequest } = require('../server');

function request(method, url) {
    const headers = {};
    const response = {
        setHeader(name, value) {
            headers[name.toLowerCase()] = value;
        },
        writeHead(statusCode, responseHeaders) {
            this.statusCode = statusCode;
            for (const [name, value] of Object.entries(responseHeaders)) {
                this.setHeader(name, value);
            }
        },
        end(body) {
            this.body = JSON.parse(body);
        }
    };

    handleRequest({ method, url }, response);
    return { statusCode: response.statusCode, headers, body: response.body };
}

test('GET /api/people trả về 2 hoặc 3 người không trùng nhau', () => {
    const response = request('GET', '/api/people');

    assert.equal(response.statusCode, 200);
    assert.equal(response.headers['content-type'], 'application/json; charset=utf-8');
    assert.ok([2, 3].includes(response.body.data.length));
    assert.equal(new Set(response.body.data.map((person) => person.id)).size, response.body.data.length);
    for (const person of response.body.data) {
        assert.equal(typeof person.name, 'string');
        assert.match(person.name, /^[A-Za-z ]+$/);
        assert.equal(typeof person.age, 'number');
        assert.equal(typeof person.email, 'string');
    }
});

test('trả về lỗi JSON cho method và đường dẫn không hợp lệ', () => {
    const wrongMethod = request('POST', '/api/people');
    assert.equal(wrongMethod.statusCode, 405);
    assert.equal(wrongMethod.headers.allow, 'GET');
    assert.deepEqual(wrongMethod.body, { error: 'Method not allowed' });

    const missingPath = request('GET', '/missing');
    assert.equal(missingPath.statusCode, 404);
    assert.deepEqual(missingPath.body, { error: 'Not found' });
});

test('GET /health returns application health status', () => {
    const response = request('GET', '/health');

    assert.equal(response.statusCode, 200);
    assert.equal(
        response.headers['content-type'],
        'application/json; charset=utf-8'
    );
    assert.deepEqual(response.body, { status: 'UP' });
});
