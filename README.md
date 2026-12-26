# SabYahan

Notes kahan? PYQ kahan? Faculty kahan? Sab yahan.

A website where college students find notes, old papers and faculty details without making an account.

## Run it on your computer

You need Node 22 or newer, and Docker for the local database.

1. `npm run setup` installs everything.
2. Copy `server/.env.example` to `server/.env`. Fill in `MONGODB_URI` and `SESSION_SECRET`. For the local database use `mongodb://127.0.0.1:27017/sabyahan`.
3. `npm run db` starts the local MongoDB.
4. `npm run admin` asks for an admin username and password. Run it again any time to change them.
5. `npm run dev` starts the site on http://localhost:5173. The admin page is at `/admin`, question papers at `/admin/pyq`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run seed` | Adds sample notes with made-up names |
| `npm run seed:clear` | Deletes every sample note and its file, nothing else. PYQ papers stay |
| `npm run pyq:import -- <folder>` | Adds question papers from a folder that holds a `papers.json`. Papers already there are skipped |
| `npm test` | Tests the server. Needs the local MongoDB |
| `npm run build` | Builds the client into `client/dist` |
| `npm start` | Runs the server, which also serves the built client |

## Going live

- Set `MONGODB_URI` to your Atlas link, `NODE_ENV=production`, and a new long `SESSION_SECRET`.
- Set `STORAGE=s3` and fill in the `S3_` values.
- If the host puts a proxy in front of the server, set `TRUST_PROXY=1`, so upload and login limits count each visitor and not the proxy.

## Folders

- `client/` is the React site.
- `server/src/routes` holds the API, `server/src/models` the database models.
- `server/src/storage` is the only place that saves, reads or deletes PDF files.
