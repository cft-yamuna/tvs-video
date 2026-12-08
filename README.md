# Frame video library

A React and Vite app with an Express upload API.

## Run

```powershell
npm install
npm start
```

`npm start` builds the React app and serves it on port 3000. For development, run `npm run dev` and open <http://localhost:5173>; Vite proxies video requests to the Express API.

Open <http://localhost:3000/upload> to add one or more MP4, WebM, or Ogg videos (up to 500 MB each). Open <http://localhost:3000/videos> on the display screen. That page fills a portrait screen with one large player and a thumbnail strip below it; videos play one after another and repeat the playlist. Autoplay starts muted; use the player controls for sound. Files and titles are saved locally in `uploads/`.
