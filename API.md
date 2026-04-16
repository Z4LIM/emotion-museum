# 情绪博物馆 API 文档

本文档详细描述了情绪博物馆项目的 API 接口，包括认证、信笺和 NFT 相关的所有接口。

## 基础信息

- **API 基础 URL**: `http://localhost:5000/api`
- **认证方式**: JWT Token（需要在请求头中添加 `x-auth-token`）
- **响应格式**: JSON
- **错误处理**: 所有错误都会返回标准的错误格式

## 认证相关接口

### 1. 用户注册

**请求**
- **方法**: POST
- **路径**: `/auth/register`
- **请求体**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **参数说明**:
  - `name`: 用户名，长度不能少于3个字符
  - `email`: 邮箱地址，必须是有效的邮箱格式
  - `password`: 密码，长度不能少于6个字符

**响应**
- **成功** (200 OK):
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "60c72b2f9b1d8e001c8e4c0a",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
  ```
- **失败** (400 Bad Request):
  ```json
  {
    "errors": [
      {
        "msg": "用户已存在"
      }
    ]
  }
  ```

### 2. 用户登录

**请求**
- **方法**: POST
- **路径**: `/auth/login`
- **请求体**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **参数说明**:
  - `email`: 邮箱地址，必须是有效的邮箱格式
  - `password`: 密码，不能为空

**响应**
- **成功** (200 OK):
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "60c72b2f9b1d8e001c8e4c0a",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
  ```
- **失败** (400 Bad Request):
  ```json
  {
    "msg": "邮箱或密码错误"
  }
  ```

## 信笺相关接口

### 1. 创建信笺

**请求**
- **方法**: POST
- **路径**: `/letters/create`
- **请求头**:
  ```
  x-auth-token: <your-token>
  ```
- **请求体**:
  ```json
  {
    "receiverEmail": "jane@example.com",
    "content": "这是一封测试信笺",
    "receiveTime": "2024-12-31T23:59:59Z"
  }
  ```
- **参数说明**:
  - `receiverEmail`: 接收者邮箱，必须是有效的邮箱格式
  - `content`: 信笺内容，不能为空，最大长度5000字符
  - `receiveTime`: 接收时间，必须是有效的 ISO8601 格式

**响应**
- **成功** (200 OK):
  ```json
  {
    "msg": "信笺创建成功",
    "letter": {
      "id": "60c72b2f9b1d8e001c8e4c0b",
      "senderId": "60c72b2f9b1d8e001c8e4c0a",
      "receiverId": "60c72b2f9b1d8e001c8e4c0c",
      "content": "这是一封测试信笺",
      "sendTime": "2024-01-01T00:00:00Z",
      "receiveTime": "2024-12-31T23:59:59Z",
      "status": "pending"
    }
  }
  ```
- **失败** (400 Bad Request):
  ```json
  {
    "error": "接收者不存在"
  }
  ```

### 2. 获取用户的所有信笺

**请求**
- **方法**: GET
- **路径**: `/letters/my`
- **请求头**:
  ```
  x-auth-token: <your-token>
  ```

**响应**
- **成功** (200 OK):
  ```json
  [
    {
      "id": "60c72b2f9b1d8e001c8e4c0b",
      "senderId": "60c72b2f9b1d8e001c8e4c0a",
      "receiverId": "60c72b2f9b1d8e001c8e4c0c",
      "content": "这是一封测试信笺",
      "sendTime": "2024-01-01T00:00:00Z",
      "receiveTime": "2024-12-31T23:59:59Z",
      "status": "delivered"
    }
  ]
  ```

### 3. 获取信笺详情

**请求**
- **方法**: GET
- **路径**: `/letters/:id`
- **请求头**:
  ```
  x-auth-token: <your-token>
  ```
- **路径参数**:
  - `id`: 信笺 ID

**响应**
- **成功** (200 OK):
  ```json
  {
    "id": "60c72b2f9b1d8e001c8e4c0b",
    "senderId": "60c72b2f9b1d8e001c8e4c0a",
    "receiverId": "60c72b2f9b1d8e001c8e4c0c",
    "content": "这是一封测试信笺",
    "sendTime": "2024-01-01T00:00:00Z",
    "receiveTime": "2024-12-31T23:59:59Z",
    "status": "read",
    "reply": "这是回复内容"
  }
  ```
- **失败** (404 Not Found):
  ```json
  {
    "error": "信笺不存在"
  }
  ```

### 4. 回复信笺

**请求**
- **方法**: POST
- **路径**: `/letters/:id/reply`
- **请求头**:
  ```
  x-auth-token: <your-token>
  ```
- **路径参数**:
  - `id`: 信笺 ID
- **请求体**:
  ```json
  {
    "replyContent": "这是回复内容"
  }
  ```
- **参数说明**:
  - `replyContent`: 回复内容，不能为空，最大长度5000字符

**响应**
- **成功** (200 OK):
  ```json
  {
    "msg": "回复成功",
    "letter": {
      "id": "60c72b2f9b1d8e001c8e4c0b",
      "senderId": "60c72b2f9b1d8e001c8e4c0a",
      "receiverId": "60c72b2f9b1d8e001c8e4c0c",
      "content": "这是一封测试信笺",
      "sendTime": "2024-01-01T00:00:00Z",
      "receiveTime": "2024-12-31T23:59:59Z",
      "status": "read",
      "reply": "这是回复内容"
    }
  }
  ```
- **失败** (403 Forbidden):
  ```json
  {
    "error": "只有接收者可以回复"
  }
  ```

### 5. 获取未读信笺数量

**请求**
- **方法**: GET
- **路径**: `/letters/unread/count`
- **请求头**:
  ```
  x-auth-token: <your-token>
  ```

**响应**
- **成功** (200 OK):
  ```json
  {
    "count": 5
  }
  ```

## NFT 相关接口

### 1. 铸造单个 NFT

**请求**
- **方法**: POST
- **路径**: `/nft/mint`
- **请求体**:
  ```json
  {
    "to": "0x1234567890123456789012345678901234567890",
    "metadata": {
      "name": "情绪徽章",
      "description": "这是一个情绪徽章 NFT",
      "image": "https://example.com/image.png"
    }
  }
  ```
- **参数说明**:
  - `to`: 接收者钱包地址，长度必须是42个字符
  - `metadata`: 元数据对象，不能为空

**响应**
- **成功** (200 OK):
  ```json
  {
    "success": true,
    "tokenId": "1234567890",
    "tokenURI": "https://ipfs.io/ipfs/mock-1234567890",
    "transactionHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
  }
  ```

### 2. 批量铸造 NFT

**请求**
- **方法**: POST
- **路径**: `/nft/mint-batch`
- **请求体**:
  ```json
  {
    "to": "0x1234567890123456789012345678901234567890",
    "metadataArray": [
      {
        "name": "情绪徽章 1",
        "description": "这是第一个情绪徽章 NFT",
        "image": "https://example.com/image1.png"
      },
      {
        "name": "情绪徽章 2",
        "description": "这是第二个情绪徽章 NFT",
        "image": "https://example.com/image2.png"
      }
    ]
  }
  ```
- **参数说明**:
  - `to`: 接收者钱包地址，长度必须是42个字符
  - `metadataArray`: 元数据对象数组，不能为空

**响应**
- **成功** (200 OK):
  ```json
  {
    "success": true,
    "tokenIds": ["1234567890", "1234567891"],
    "tokenURIs": ["ipfs://mock-1234567890", "ipfs://mock-1234567891"],
    "transactionHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
  }
  ```

### 3. 跟踪交易状态

**请求**
- **方法**: GET
- **路径**: `/nft/transaction/:hash`
- **路径参数**:
  - `hash`: 交易哈希，长度必须是66个字符

**响应**
- **成功** (200 OK):
  ```json
  {
    "success": true,
    "transactionHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    "status": "confirmed",
    "blockNumber": 1234567,
    "timestamp": "2024-01-01T00:00:00Z"
  }
  ```

## 错误处理

所有 API 错误都会返回标准的错误格式：

- **400 Bad Request**: 请求参数错误
- **401 Unauthorized**: 未授权，token 无效或缺失
- **403 Forbidden**: 禁止访问，没有权限执行操作
- **404 Not Found**: 资源不存在
- **500 Internal Server Error**: 服务器内部错误

示例错误响应：

```json
{
  "error": "错误信息",
  "message": "详细错误信息" // 可选
}
```

## 速率限制

API 实现了以下速率限制：

- **认证端点**: 每个 IP 15分钟内最多10个请求
- **信笺端点**: 每个用户15分钟内最多30个请求
- **NFT 端点**: 每个用户30分钟内最多10个请求
- **全局限制**: 每个 IP 15分钟内最多100个请求

当超过限制时，会返回 429 Too Many Requests 错误：

```json
{
  "msg": "请求过于频繁，请稍后再试"
}
```