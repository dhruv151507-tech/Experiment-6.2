# JWT Banking API (Demo)

A medium-complexity demo API showing how to implement JWT authentication for banking-style endpoints using Express.js.

Features:
- User registration with hashed passwords (bcrypt).
- Login endpoint that issues a JWT (expires in 1 hour).
- Protected endpoints (require `Authorization: Bearer <token>`):
  - `GET /account` - view account and balance
  - `POST /account/deposit` - deposit amount `{ amount: number }`
  - `POST /account/withdraw` - withdraw amount `{ amount: number }`
  - `POST /account/transfer` - transfer to another user `{ toUsername: string, amount: number }`

## Quick start

1. Requirements: Node.js v14+ and npm.
2. Extract the ZIP and `cd` into the project folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
   Or set a custom secret:
   ```bash
   JWT_SECRET=mysecret npm start
   ```

## Example flow (curl)

Register:
```bash
curl -s -X POST http://localhost:4000/register -H "Content-Type: application/json" -d '{"username":"alice","password":"pass123","initialBalance":1000}'
```

Login (get token):
```bash
curl -s -X POST http://localhost:4000/login -H "Content-Type: application/json" -d '{"username":"alice","password":"pass123"}'
# response contains {"token":"..."}
```

Get account:
```bash
curl -s http://localhost:4000/account -H "Authorization: Bearer <token>"
```

Deposit:
```bash
curl -s -X POST http://localhost:4000/account/deposit -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"amount":200}'
```

Transfer to another user (create bob first), then:
```bash
curl -s -X POST http://localhost:4000/account/transfer -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"toUsername":"bob","amount":50}'
```

## Notes & Security
- This demo uses an in-memory store (array). Data is lost when server restarts.
- JWT secret is taken from `JWT_SECRET` env var or defaults to `supersecretjwt` — **change this** in production.
- For production systems: store user data in a database, use refresh tokens, secure cookies, HTTPS, rate limiting, input validation and monitoring.
