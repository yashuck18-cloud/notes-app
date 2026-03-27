const noteForm = document.getElementById('noteForm');
const notesList = document.getElementById('notesList');
const refreshBtn = document.getElementById('refreshBtn');

async function loadNotes() {
  const response = await fetch('/api/notes');
  const notes = await response.json();

  if (!notes.length) {
    notesList.innerHTML = '<div class="empty-state">No notes yet. Add your first note.</div>';
    return;
  }

  notesList.innerHTML = notes
    .map(
      note => `
        <div class="note-card">
          <h3>${escapeHtml(note.title)}</h3>
          <div class="note-meta">${new Date(note.createdAt).toLocaleString()}</div>
          <p>${escapeHtml(note.content)}</p>
          <button class="delete-btn" onclick="deleteNote('${note.id}')">Delete</button>
        </div>
      `
    )
    .join('');
}

noteForm.addEventListener('submit', async event => {
  event.preventDefault();

  const title = document.getElementById('title').value.trim();
  const content = document.getElementById('content').value.trim();

  if (!title || !content) {
    alert('Please enter title and content.');
    return;
  }

  const response = await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content })
  });

  if (!response.ok) {
    alert('Failed to save note.');
    return;
  }

  noteForm.reset();
  loadNotes();
});

async function deleteNote(id) {
  const response = await fetch(`/api/notes/${id}`, { method: 'DELETE' });

  if (!response.ok) {
    alert('Failed to delete note.');
    return;
  }

  loadNotes();
}

refreshBtn.addEventListener('click', loadNotes);

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

loadNotes();
