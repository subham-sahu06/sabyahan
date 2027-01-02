# Lumester

From your first semester to your first job.

A website where college students find notes, old papers and the rooms of their teachers without making an account.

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
| `npm run pyq:import -- <folder>` | Adds question papers from a folder that holds a `papers.json`. Papers already there are skipped. Papers of another university need its name there, like `"university": "Utkal University"` |
| `npm run papers:official` | Writes the lists of official papers that students search by subject: BPUT, Anna University, JNTU Hyderabad and RGPV Diploma. The PDFs stay on the websites of the libraries. Run it when a new exam is over. `npm run papers:official -- anna` reads only one of them |
| `npm run notes:import -- <folder>` | Puts notes online from a folder that holds a `notes.json`. Notes already there are skipped |
| `npm test` | Tests the server. Needs the local MongoDB |
| `npm run build` | Builds the client into `client/dist` |
| `npm start` | Runs the server, which also serves the built client |

## Going live

- Set `MONGODB_URI` to your Atlas link, `NODE_ENV=production`, and a new long `SESSION_SECRET`.
- Set `STORAGE=s3` and fill in the `S3_` values.
- If the host puts a proxy in front of the server, set `TRUST_PROXY=1`, so upload and login limits count each visitor and not the proxy.

## The light

Every page lies on moving light. Students choose how much of it they want, at the top or at the end of each page, and their browser remembers it.

- Bright: strong light that runs down the page.
- Mild: soft light that bends towards the mouse or the finger.
- Low: almost dark. Only the mouse or the finger brings light.

It stands still for people who switched off movement on their device, and it gets simpler by itself on a slow computer. The drawing is in `client/src/lib/light-field.js`.

The cards are panes of light glass on the dark page, all in one colour. That colour, its shine and a calmer version for Low are set in one place, at the top of `client/src/index.css`.

## Folders

- `client/` is the React site. Its name is in `client/src/lib/sections.js`, the list of rooms and people in `client/src/lib/people.js`, the universities with their official papers in `client/src/lib/universities.js`.
- `client/src/solved/` holds old papers with answers, one file for each subject like `nist/cse-204.md`. The lines with `>` say in which paper, where and for how many marks a question came, and the site sorts the topics by that. When a teacher has read the answers, write the name after `checked:` at the top of the file, and the note about it goes away.
- `server/src/routes` holds the API, `server/src/models` the database models.
- `server/src/storage` is the only place that saves, reads or deletes PDF files.
