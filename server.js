const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'notes.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readNotes() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function writeNotes(notes) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
}

app.get('/api/notes', (req, res) => {
  res.json(readNotes());
});

app.post('/api/notes', (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required.' });
  }

  const notes = readNotes();
  const newNote = {
    id: Date.now().toString(),
    title,
    content,
    createdAt: new Date().toISOString()
  };

  notes.unshift(newNote);
  writeNotes(notes);
  res.status(201).json(newNote);
});

app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const notes = readNotes();
  const filtered = notes.filter(note => note.id !== id);

  if (filtered.length === notes.length) {
    return res.status(404).json({ message: 'Note not found.' });
  }

  writeNotes(filtered);
  res.json({ message: 'Note deleted successfully.' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
