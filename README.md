# Mini Social Post App

A social feed where users sign up, post text and/or images, and like and comment on posts.

**Stack:** React (Vite), Material UI and basic CSS, Node.js, Express, MongoDB (Atlas), Cloudinary. No TailwindCSS.

## Features
- Email and password signup/login (bcrypt hashing, JWT sessions)
- Posts with text, image, or both
- Public feed with cursor pagination and infinite scroll
- Likes and comments that update instantly, with usernames saved
- Two MongoDB collections only: `users` (including who each person follows) and `posts` (including likes, comments and reports)

## Structure
```
backend/   config, models, controllers, routes, middleware, utils
frontend/  src/components, pages, context, hooks, utils
```

## Run locally
```bash
cd backend && cp .env.example .env   # set MONGO_URI and JWT_SECRET
npm install && npm run dev

cd frontend && cp .env.example .env  # in a second terminal
npm install && npm run dev           # http://localhost:5173
```
Without `CLOUDINARY_URL`, images are saved in `backend/uploads` (development only).

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | - | `{username, email, password}` |
| POST | /api/auth/login | - | `{email, password}` |
| POST | /api/auth/demo | - | Log in to the shared demo account (sample posts are created on first use) |
| GET | /api/auth/me | yes | Current user |
| PUT | /api/auth/me/avatar | yes | multipart: `avatar` (profile photo) |
| DELETE | /api/auth/me/avatar | yes | Remove profile photo |
| GET | /api/posts?cursor=&limit=&author=&scope= | - | Feed page; `author=<username>` for one user, `scope=following` (logged in) for people you follow |
| POST | /api/posts | yes | multipart: `text`, `image` |
| GET | /api/posts/:id | - | One post (for shared links) |
| POST | /api/posts/:id/report | yes | `{reason}`: spam, harassment, nudity, violence or other |
| POST | /api/posts/:id/share | - | Count a share |
| PUT | /api/posts/:id/like | yes | `{liked: true/false}` |
| POST | /api/posts/:id/comments | yes | `{text}` |
| GET | /api/users/:username | - | Profile: photo, post, follower and following counts |
| PUT | /api/users/:username/follow | yes | `{following: true/false}` |

## Deploy

**1. MongoDB Atlas:** create a free cluster and a database user. Under Network Access, allow `0.0.0.0/0` (Render's free IPs vary). Copy the connection string and add `/social` before the `?`.

**2. Cloudinary:** create a free account and copy the "API environment variable" (`cloudinary://key:secret@cloud-name`).

**3. GitHub:** create a public repository, then from this folder:
```bash
git init && git add . && git commit -m "Mini social post app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

**4. Render (backend):** New > Web Service. Root directory `backend`, build `npm install`, start `npm start`.
Variables: `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_URL`, `CLIENT_URL` (the Vercel URL), `NODE_ENV=production`.
`CLIENT_URL` is required: enter the URL you expect, then correct it after step 5.

**5. Vercel (frontend):** import the repo. Root directory `frontend`, preset Vite.
Variable: `VITE_API_URL` = the Render URL (no trailing slash).

**6.** Set the exact Vercel URL as `CLIENT_URL` on Render and save (it redeploys). Test signup, an image post, a like and a comment on the live site.
