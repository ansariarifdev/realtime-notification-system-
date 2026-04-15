## Use this command to push changes: bunx --bun prisma migrate dev

## the command for generating the prisma client is : 
- bunx --bun prisma generate   
✔ Generated Prisma Client (7.6.0) to ./generated/prisma in 18ms(the prisma client is generated here). 

- use the prisma / prismaClient exported from 


## the futher informations about the project are here as follows: 
- this project uses bun as runtime. so use bun specific commands

# 🚀 Real-Time Notification System (Backend)

## 📌 Overview

This project is a **real-time notification backend system** built using Node.js, Express, TypeScript, PostgreSQL, Prisma, and WebSockets.

It supports:

* User authentication (JWT-based)
* Sending notifications to multiple users
* Real-time delivery via WebSockets
* Persistent storage of notifications
* Per-user read/unread tracking

---

## 🧠 Architecture

The system follows a **layered architecture**:

### 1. API Layer (Express)

* Handles HTTP requests
* Validates input using Zod
* Sends structured responses

### 2. Service Layer

* Contains business logic
* Handles database operations
* Triggers WebSocket events

### 3. Database Layer (Prisma + PostgreSQL)

* Manages relational data
* Implements proper schema design

### 4. WebSocket Layer

* Manages real-time connections
* Tracks online users
* Sends live notifications

---

## 🗄️ Database Design

### User

* `id` (UUID)
* `email` (unique)
* `password` (hashed)
* `createdAt`

---

### Notification (Shared Content)

* `id`
* `title`
* `content`
* `createdAt`

---

### UserNotification (Junction Table)

* `id`
* `userId`
* `notificationId`
* `isRead` (default: false)
* `deliveredAt` (nullable)
* `readAt` (nullable)

### 🔑 Key Concept

* One notification can be sent to **many users**
* Each user has their **own read/delivery state**

---

## 🔐 Authentication

### Features

* JWT-based authentication
* Password hashing using bcrypt

---

### Routes

#### Register

```
POST /auth/register
```

#### Login

```
POST /auth/login
```

---

### Auth Flow

1. User registers → password is hashed
2. User logs in → receives JWT
3. JWT is used for all protected routes
4. Middleware verifies token and attaches `userId`

---

## 🔔 Notification System

---

### Create Notification

```
POST /notifications
```

#### Input:

* `title`
* `content`
* `userIds` (array)

#### Flow:

1. Create Notification
2. Create UserNotification for each user
3. If user is online → send via WebSocket
4. If offline → stored for later

---

### Fetch Notifications

```
GET /notifications
```

#### Flow:

* Fetch all notifications for logged-in user
* Include read/unread status
* Sort by latest

---

### Mark as Read

```
PATCH /notifications/:id/read
```

* `id` refers to **UserNotification ID**
* Updates:

  * `isRead = true`
  * `readAt = timestamp`

---

## 🔌 WebSocket System

---

### Connection

Client connects using:

```
ws://localhost:3000?token=JWT
```

---

### On Connection

1. Extract JWT from query
2. Verify token
3. Store connection in memory:

```
Map<userId, Set<WebSocket>>
```

---

### On Disconnect

* Remove socket from memory
* Clean up user entry if no active connections

---

## 🔄 Real-Time Events

---

### Server → Client

#### NEW_NOTIFICATION

```json
{
  "type": "NEW_NOTIFICATION",
  "payload": {
    "userNotificationId": "string",
    "title": "string",
    "content": "string"
  }
}
```

---

### : INIT_NOTIFICATIONS

* Sent on connection
* Contains unread notifications

---

### Client → Server (Optional)

#### MARK_READ

```json
{
  "type": "MARK_READ",
  "payload": {
    "userNotificationId": "string"
  }
}
```

---

## 🔁 Reconnection Strategy

If a user is offline:

* Notifications are stored in DB

On reconnect:

* Client calls:

```
GET /notifications
```

OR

* Server sends unread notifications on connection

---

## 🧪 Validation (Zod)

All incoming requests must be validated:

* Email must be valid
* Password must meet minimum length
* `userIds` must be array of strings
* Required fields enforced
* use safeParse method from zod(like zodSchema.safeParse) for schema validation
---


### You can add further improvements and advancements as per your requirements. 
- feel free to use askquestiontouser tools to ask questions and opinions. 