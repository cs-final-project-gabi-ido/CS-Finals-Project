# CS Finals Project

## Login Feature (Backend + Frontend)

This project now includes a simple login flow:

- Backend FastAPI `/auth/login` verifies that both `username` and `password` equal an existing `tagger_id` in the `taggers` table. On success, it returns a JWT and sets a secure HttpOnly cookie.
- Frontend React login page posts credentials to the backend and shows generic errors on failure.

### Backend setup

1. Create a `.env` file under `backend-server/` with the following variables:

```
DATABASE_URL=postgresql://<user>:<pass>@<host>:<port>/<db>
AUTH_SECRET_KEY=change-this-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=60
COOKIE_SECURE=false  # set to true in production (HTTPS)
SESSION_COOKIE_NAME=session
```

2. Install backend deps and run:

```
cd backend-server
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend setup

1. Install deps and run dev server:

```
cd frontend
npm install
npm run dev
```

2. Configure environment:

Create `frontend/.env` (optional) to set base URL and HTTPS:

```
VITE_API_BASE_URL=http://localhost:8000
VITE_DEV_HTTPS=false
```

### HTTPS Guidance

- Production: Railway provides HTTPS; set `COOKIE_SECURE=true`.
- Local: If you need HTTPS locally, enable `VITE_DEV_HTTPS=true` and provide key/cert via env vars, or use `mkcert` to generate local TLS certs.

### API

- `POST /auth/login` or `POST /login`
	- Body: `{ "username": "<id>", "password": "<id>" }`
	- Success: `{ "access_token": "<jwt>", "token_type": "bearer" }` and `Set-Cookie: session=<jwt>; HttpOnly`
	- Failure: `401` with generic `Invalid credentials` message.

# CS-Finals-Project
This is a repository which will contain all the relevant code and documentation for our CS finals project. The project's goal is to show a POC for a model which will be able to predict with a high level of confidence whether certain X posts based in England discuss concepts of Muslim Supremacy, and create a heatmap of the users within the model.

Link to Repo -
https://github.com/Gavriel-Cohen/CS-Finals-Project.git

@GavrielCohen
@IdoAmar
