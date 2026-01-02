// Basit CLI-stili not uygulaması
// localStorage anahtarı:
const STORAGE_KEY = 'notterminal_notes_v1';

// Not modeli: { id: number, text: string, createdAt: ISOstring }
// Yükle
let notes = loadNotes();

const output = document.getElementById('output');
const form = document.getElementById('cmdForm');
const input = document.getElementById('cmdInput');
const clearBtn = document.getElementById('clearStorage');

renderNotes();

// EVENT: form submit (Enter)
form.addEventListener('submit', e => {
  e.preventDefault();
  const raw = input.value.trim();
  if (!raw) return;
  handleCommand(raw);
  input.value = '';
  input.focus();
});

// Clear all (kalıcı)
clearBtn.addEventListener('click', () => {
  if (!confirm('Tüm notlar kalıcı olarak silinecek. Emin misiniz?')) return;
  notes = [];
  saveNotes();
  renderNotes();
  appendSystemLine('Tüm notlar silindi.');
});

// Helper: işlem komutlarını çöz
function handleCommand(raw){
  // Eğer kullanıcı "ekle ..." veya "sil id" veya "listele" komutu yazdıysa işle
  const parts = raw.split(' ');
  const cmd = parts[0].toLowerCase();

  if (cmd === 'listele' || cmd === 'ls'){
    appendSystemLine('Notlar listeleniyor:');
    renderNotes();
    return;
  }

  if (cmd === 'sil' || cmd === 'rm' || cmd === 'delete'){
    // beklenen: sil <id>
    const idStr = parts[1];
    if (!idStr){
      appendError('Silmek için bir id girin. Örn: sil 2');
      return;
    }
    const id = Number(idStr);
    if (!Number.isFinite(id)){
      appendError('Geçersiz id: ' + idStr);
      return;
    }
    const idx = notes.findIndex(n => n.id === id);
    if (idx === -1){
      appendError('Id bulunamadı: ' + id);
      return;
    }
    const removed = notes.splice(idx,1)[0];
    saveNotes();
    renderNotes();
    appendSystemLine(`Silindi (id=${removed.id}): "${shorten(removed.text,60)}"`);
    return;
  }

  if (cmd === 'ekle' || cmd === 'add'){
    const rest = raw.split(' ').slice(1).join(' ').trim();
    if (!rest){
      appendError('Eklemek için not metni girin. Örn: ekle Alışveriş yap');
      return;
    }
    addNote(rest);
    return;
  }

  // Eğer komut anahtar sözcüğü değilse: varsayılan davranış = "ekle <raw>"
  addNote(raw);
}

// Not ekleme
function addNote(text){
  const id = nextId();
  const note = { id, text: text.trim(), createdAt: (new Date()).toISOString() };
  notes.unshift(note); // en üstte göster
  saveNotes();
  renderNotes();
  appendSystemLine(`Not eklendi (id=${id}).`);
}

// Render not listesi
function renderNotes(){
  output.innerHTML = '';
  if (!notes.length){
    appendSystemLine('Hiç not yok. Yeni not eklemek için yazıp Enter tuşuna basın.');
    return;
  }

  for (const n of notes){
    const card = document.createElement('div');
    card.className = 'note';

    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.flexDirection = 'column';

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `#${n.id} — ${formatDate(n.createdAt)}`;

    const text = document.createElement('div');
    text.className = 'text';
    text.textContent = n.text;

    left.appendChild(meta);
    left.appendChild(text);

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = 'Sil';
    del.title = `Bu notu sil (id=${n.id})`;
    del.addEventListener('click', () => {
      if (!confirm(`(#${n.id}) notu silinsin mi?`)) return;
      notes = notes.filter(x => x.id !== n.id);
      saveNotes();
      renderNotes();
      appendSystemLine(`Silindi (id=${n.id}).`);
    });

    card.appendChild(left);
    card.appendChild(del);

    output.appendChild(card);
  }
}

// Sisteme mesaj (bilgi)
function appendSystemLine(text){
  const p = document.createElement('div');
  p.className = 'meta';
  p.style.marginBottom = '8px';
  p.textContent = text;
  output.insertBefore(p, output.firstChild);
}

// Hata mesajı
function appendError(text){
  const p = document.createElement('div');
  p.style.color = '#ff9aa2';
  p.style.marginBottom = '8px';
  p.textContent = 'Hata: ' + text;
  output.insertBefore(p, output.firstChild);
}

// ID oluştur
function nextId(){
  // Basit: en büyük id + 1
  if (!notes.length) return 1;
  return Math.max(...notes.map(n => n.id)) + 1;
}

// Storage
function loadNotes(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (e){
    console.warn('loadNotes error', e);
    return [];
  }
}

function saveNotes(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (e){
    console.warn('saveNotes error', e);
  }
}

// Yardımcılar
function formatDate(iso){
  const d = new Date(iso);
  return d.toLocaleString();
}

function shorten(str, n=50){
  if (str.length<=n) return str;
  return str.slice(0,n-1) + '…';
}
