# Notes App Backend

REST API backend for user authentication, personal notes CRUD, note sharing, and additional assignment features.

## Tech Stack
- Node.js
- Express
- PostgreSQL (`pg`)
- JWT (`jsonwebtoken`)

## Project Structure
- `app.js`: server bootstrap and route mounting
- `routes/`: API routes
- `controller/`: request handlers
- `model/`: query-layer functions
- `lib/config.js`: DB client and query helpers
- `lib/index.js`: DB table initialization

## Environment Variables
Create a `.env` file inside `backend/` with:

```env
PORT=3000
JWT_SECRET=your_jwt_secret

POSTGRES_USER=your_db_user
POSTGRES_AWS_PASSWORD=your_db_password
POSTGRES_DB=your_db_name
POSTGRES_AWS_HOST=your_db_host
POSTGRES_PORT=5432

name=Your Name
email=your_email@example.com
```

Note: current DB config in `lib/config.js` uses `POSTGRES_AWS_HOST` and `POSTGRES_AWS_PASSWORD` with SSL enabled.

## Installation and Run
```bash
cd backend
npm install
npm run dev
```

or

```bash
npm start
```

On startup, required tables are auto-created:
- `users`
- `notes`
- `note_shares`

## Authentication
Protected routes require:

`Authorization: Bearer <access_token>`

Get token from `POST /login`.

## API Endpoints

### Health
- `GET /`

### User
- `POST /register`
  - Body:
  ```json
  {
    "email": "user@example.com",
    "password": "your_password"
  }
  ```

- `POST /login`
  - Body:
  ```json
  {
    "email": "user@example.com",
    "password": "your_password"
  }
  ```
  - Returns `access_token`

### Notes
- `GET /notes` (protected)
- `GET /notes/:id` (protected)
- `POST /notes` (protected)
  - Body:
  ```json
  {
    "title": "Note title",
    "content": "Note content"
  }
  ```
- `PUT /notes/:id` (protected)
  - Body:
  ```json
  {
    "title": "Updated title",
    "content": "Updated content",
    "is_priority": false
  }
  ```
- `DELETE /notes/:id` (protected)
- `POST /notes/:id/share` (protected)
  - Body:
  ```json
  {
    "share_with_email": "other_user@example.com"
  }
  ```

### Additional Features
- `GET /priority` (protected)
  - Returns top 3 priority notes for authenticated user.
- `GET /about`
  - Assignment about response.
- `GET /openapi.json`
  - Returns OpenAPI 3.0.4 JSON documentation.

## API Documentation
After server start, open:

`http://localhost:3000/openapi.json`

This endpoint returns the project OpenAPI spec in JSON format.
