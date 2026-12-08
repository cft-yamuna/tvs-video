const express = require('express');
const multer = require('multer');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const app = express();
const port = process.env.PORT || 3000;
const distDir = path.join(__dirname, 'dist');
const uploadsDir = path.join(__dirname, 'uploads');
const indexPath = path.join(uploadsDir, 'videos.json');

const allowedTypes = new Map([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
  ['video/ogg', '.ogv'],
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_request, _file, callback) => callback(null, uploadsDir),
    filename: (_request, file, callback) => {
      callback(null, `${crypto.randomUUID()}${allowedTypes.get(file.mimetype)}`);
    },
  }),
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const expected = allowedTypes.get(file.mimetype);
    if (!expected || extension !== expected) {
      const error = new Error('Choose MP4, WebM, or Ogg videos.');
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

async function readVideos() {
  try {
    return JSON.parse(await fs.readFile(indexPath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

app.use('/media', express.static(uploadsDir));
app.use(express.static(distDir));

app.get('/', (_request, response) => response.redirect('/videos'));
app.get(['/upload', '/videos'], (_request, response) => response.sendFile(path.join(distDir, 'index.html')));

app.get('/api/videos', async (_request, response, next) => {
  try {
    const videos = await readVideos();
    response.json(videos.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  } catch (error) {
    next(error);
  }
});

app.post('/api/videos', upload.array('videos'), async (request, response, next) => {
  if (!request.files.length) {
    return response.status(400).json({ error: 'Choose MP4, WebM, or Ogg videos.' });
  }

  const customTitle = request.files.length === 1
    ? String(request.body.title || '').trim().slice(0, 120)
    : '';
  const uploadedVideos = request.files.map((file) => ({
    id: path.parse(file.filename).name,
    title: customTitle || path.parse(file.originalname).name.slice(0, 120),
    filename: file.filename,
    size: file.size,
    createdAt: new Date().toISOString(),
  }));

  try {
    const videos = await readVideos();
    videos.push(...uploadedVideos);
    await fs.writeFile(indexPath, JSON.stringify(videos, null, 2));
    response.status(201).json(uploadedVideos);
  } catch (error) {
    await Promise.all(request.files.map((file) => fs.unlink(file.path).catch(() => {})));
    next(error);
  }
});

app.use(async (error, request, response, _next) => {
  await Promise.all((request.files || []).map((file) => fs.unlink(file.path).catch(() => {})));
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return response.status(413).json({ error: 'The video must be smaller than 500 MB.' });
  }
  if (error.status === 400) {
    return response.status(400).json({ error: error.message });
  }
  console.error(error);
  response.status(500).json({ error: 'Something went wrong. Please try again.' });
});

fs.mkdir(uploadsDir, { recursive: true }).then(() => {
  app.listen(port, () => console.log(`Video Display is running at http://localhost:${port}`));
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
