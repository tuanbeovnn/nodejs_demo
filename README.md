# Random People API Demo

REST API Node.js cơ bản, không dùng database và không cần cài thêm thư viện. Dữ liệu mẫu nằm trong `server.js`.

## Yêu cầu

- Node.js 18 trở lên

## Chạy ứng dụng

```bash
npm start
```

Mặc định server chạy ở cổng `3000`. Có thể đổi cổng bằng biến môi trường `PORT`.

Gọi API:

```bash
curl http://localhost:3000/api/people
```

`GET /api/people` trả về ngẫu nhiên 2 hoặc 3 người không trùng nhau, từ 5 người mẫu:

```json
{
  "data": [
    { "id": 1, "name": "Alice Smith", "age": 24, "email": "alice@example.com" },
    { "id": 2, "name": "Bob Johnson", "age": 29, "email": "bob@example.com" }
  ]
}
```

Số người và dữ liệu được chọn lại ở mỗi request. Phương thức khác `GET` trả về `405`; đường dẫn khác trả về `404`.

## Kiểm tra

```bash
npm test
```
