# 奶茶评分微信小程序 MVP

本仓库包含：
- 后端：Node.js + Fastify + Prisma + PostgreSQL
- 前端：原生微信小程序

## 目录结构
```
/
  README.md
  backend/
  miniprogram/
```

## 后端启动
1) 启动数据库
```bash
docker compose up -d
```

2) 安装依赖
```bash
cd backend
npm install
```

3) 初始化数据库
```bash
npx prisma db push
npx prisma db seed
```

4) 启动服务
```bash
npm run dev
```

## 小程序运行
1) 使用微信开发者工具打开 `miniprogram/` 目录。
2) 修改 `miniprogram/app.js` 中的 `baseUrl` 为你的后端地址（见下文）。
3) 点击“编译”运行。

## API_BASE_URL 配置
- 小程序端 API_BASE_URL 在 `miniprogram/app.js` 的 `globalData.baseUrl` 中配置。

## 环境变量说明（backend/.env）
```
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/teamilk?schema=public
JWT_SECRET=replace_with_strong_secret
MOCK_WECHAT=1
WX_APPID=
WX_SECRET=
```
- `MOCK_WECHAT=1`：使用 mock 登录，openid = "mock_" + code
- `MOCK_WECHAT=0`：调用微信 code2session（需配置 `WX_APPID` / `WX_SECRET`）

## cURL 示例
> 下方示例假设后端运行在 `http://localhost:3000`

1) 登录（获取 token）
```bash
curl -X POST http://localhost:3000/auth/wechat/login \
  -H 'Content-Type: application/json' \
  -d '{"code":"demo"}'
```

2) 店铺列表
```bash
curl "http://localhost:3000/shops?page=1&pageSize=10"
```

3) 提交/更新评价
```bash
curl -X POST http://localhost:3000/products/1/review \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"ratingX2":8,"content":"口感细腻，茶香很足，下次还会买。"}'
```

4) 点赞评价
```bash
curl -X POST http://localhost:3000/reviews/1/like \
  -H 'Authorization: Bearer <token>'
```

## 说明
- 评分存储为 `ratingX2`（1-10）并显示为 `ratingX2 / 2`。
- 产品评分统计字段（`avgRatingRaw` / `ratingCount` / `bayesRating`）会在评价写入时事务内实时更新。
