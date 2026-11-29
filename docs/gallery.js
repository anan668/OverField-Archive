const viewer = document.querySelector('#viewer');
const image = document.querySelector('#viewer-image');
const label = document.querySelector('#viewer-label');
const position = document.querySelector('#position');
const viewerId = document.querySelector('#viewer-id');
const viewerFields = [
  { key: 'author', row: document.querySelector('#viewer-author-row'), value: document.querySelector('#viewer-author') },
  { key: 'recordedAt', row: document.querySelector('#viewer-date-row'), value: document.querySelector('#viewer-date') },
  { key: 'likes', row: document.querySelector('#viewer-likes-row'), value: document.querySelector('#viewer-likes') },
];
const grid = document.querySelector('#photo-grid');
const search = document.querySelector('#photo-search');
const count = document.querySelector('#photo-count');
const controls = document.querySelector('#page-controls');
const previousPage = document.querySelector('#page-previous');
const nextPage = document.querySelector('#page-next');
const pagePosition = document.querySelector('#page-position');
const galleryTitle = document.querySelector('#gallery-title');
const noResults = document.querySelector('#no-results');
const outfitPanel = document.querySelector('#viewer-outfit');
const outfitLabel = document.querySelector('#outfit-label');
const outfitItems = document.querySelector('#outfit-items');
const outfitCharacter = document.querySelector('#outfit-character');
const outfitWeapon = document.querySelector('#outfit-weapon');
const outfitWeaponRow = document.querySelector('#outfit-weapon-row');
const outfitSource = document.querySelector('#outfit-source');
const outfitDyeNote = document.querySelector('#outfit-dye-note');
const slotNames = {
  hat: '帽子', hair: '发型', clothes: '服装', ornament: '饰品',
  pend_top: '头顶挂饰', pend_chest: '胸前挂饰', pend_pelvis: '腰部挂饰',
  pend_upface: '上脸挂饰', pend_downface: '下脸挂饰',
  pend_left_hand: '左手挂饰', pend_right_hand: '右手挂饰',
  pend_leftfoot: '左脚挂饰', pend_rightfoot: '右脚挂饰',
};
const pageSize = 24;
let filtered = archivePhotos;
let viewerPhotos = archivePhotos;
let page = 0;
let active = 0;
let trigger;

function renderOutfit(id) {
  const outfit = archiveOutfits[id];
  outfitPanel.hidden = !outfit;
  if (!outfit) {
    outfitItems.replaceChildren();
    return;
  }
  const items = outfit.items ?? [];
  outfitLabel.textContent = `装扮记录（${items.length} 件）`;
  outfitCharacter.textContent = outfit.characterId ?? '未记录';
  outfitWeaponRow.hidden = outfit.weaponId == null;
  outfitWeapon.textContent = outfit.weaponId ?? '';
  outfitSource.hidden = outfit.source !== 'grouped';
  outfitDyeNote.hidden = !items.some(item => item.dyes?.length);
  outfitItems.replaceChildren(...items.map(item => {
    const row = document.createElement('tr');
    const slot = document.createElement('td');
    slot.textContent = slotNames[item.slot] ?? item.slot ?? '—';
    const fashion = document.createElement('td');
    const fashionId = document.createElement('code');
    fashionId.textContent = String(item.fashionId);
    if (item.name) {
      const name = document.createElement('div');
      name.textContent = item.name;
      fashion.append(name);
    }
    fashion.append(fashionId);
    const colors = document.createElement('td');
    if (item.dyes?.length) {
      for (const dye of item.dyes) {
        const scheme = document.createElement('div');
        const unlocked = dye.unlocked == null ? '' : dye.unlocked ? ' · 已解锁' : ' · 未解锁';
        scheme.textContent = `方案 ${dye.schemeIndex ?? '—'}${unlocked}`;
        colors.append(scheme);
        for (const color of dye.colors ?? []) {
          const entry = document.createElement('div');
          entry.textContent = `部位 ${color.pos ?? '—'} · RGB(${color.red ?? '—'}, ${color.green ?? '—'}, ${color.blue ?? '—'})`;
          colors.append(entry);
        }
      }
    } else {
      colors.textContent = '—';
    }
    row.append(slot, fashion, colors);
    return row;
  }));
}

function showPhoto(index) {
  active = (index + viewerPhotos.length) % viewerPhotos.length;
  const photo = viewerPhotos[active];
  image.src = `photos/${photo.file}`;
  image.alt = photo.title ?? `照片墙照片 ${photo.id}`;
  label.textContent = photo.title ?? `照片 ${photo.id}`;
  viewerId.textContent = photo.id;
  for (const { key, row, value } of viewerFields) {
    const detail = photo[key];
    row.hidden = detail == null;
    value.textContent = detail ?? '';
  }
  position.textContent = `${active + 1} / ${viewerPhotos.length}`;
  renderOutfit(photo.id);
}

function openPhoto(button, photos, index) {
  trigger = button;
  viewerPhotos = photos;
  outfitPanel.open = false;
  const hasAlternatives = photos.length > 1;
  document.querySelector('#previous').disabled = !hasAlternatives;
  document.querySelector('#next').disabled = !hasAlternatives;
  showPhoto(index);
  viewer.showModal();
}

function renderPage() {
  const start = page * pageSize;
  const photos = filtered;
  const cards = photos.slice(start, start + pageSize).map((photo, index) => {
    const figure = document.createElement('figure');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'image-button';
    button.setAttribute('aria-label', `查看${photo.title ?? '照片 ' + photo.id}的大图`);
    const thumbnail = document.createElement('img');
    thumbnail.src = `photos/${photo.file}`;
    thumbnail.alt = photo.title ?? '';
    thumbnail.width = photo.width;
    thumbnail.height = photo.height;
    thumbnail.loading = 'lazy';
    thumbnail.decoding = 'async';
    button.append(thumbnail);
    button.addEventListener('click', () => openPhoto(button, photos, start + index));
    const caption = document.createElement('figcaption');
    const captionCopy = document.createElement('span');
    const title = document.createElement('strong');
    const id = document.createElement('span');
    const captionDetails = document.createElement('span');
    captionDetails.className = 'caption-details';
    title.textContent = photo.title ?? `照片 ${photo.id}`;
    id.textContent = photo.id;
    if (photo.recordedAt) {
      const date = document.createElement('time');
      date.dateTime = photo.recordedAt.slice(0, 10);
      date.textContent = photo.recordedAt.slice(0, 10);
      date.title = '归档记录日期';
      captionDetails.append(date);
    }
    if (photo.author) {
      const author = document.createElement('span');
      author.textContent = photo.author;
      captionCopy.append(title, author);
    } else {
      captionCopy.append(title);
    }
    if (photo.title) captionDetails.append(id);
    caption.append(captionCopy, captionDetails);
    figure.append(button, caption);
    return figure;
  });
  grid.replaceChildren(...cards);

  const pages = Math.ceil(photos.length / pageSize);
  count.textContent = search.value.trim() ? `找到 ${photos.length} 张` : `${photos.length} 张照片`;
  noResults.hidden = photos.length > 0;
  controls.hidden = pages <= 1;
  previousPage.disabled = page === 0;
  nextPage.disabled = page + 1 >= pages;
  pagePosition.textContent = pages ? `第 ${page + 1} / ${pages} 页` : '';
}

function movePage(delta) {
  const next = page + delta;
  if (next < 0 || next * pageSize >= filtered.length) return;
  page = next;
  renderPage();
  galleryTitle.focus();
}

const cover = document.querySelector('#cover-photo');
cover.addEventListener('click', () => openPhoto(cover, archivePhotos, 0));
const normalize = value => value.normalize('NFKC').trim().toLowerCase();
search.addEventListener('input', () => {
  const term = normalize(search.value);
  filtered = term ? archivePhotos.filter(({ id, title = '', author = '' }) =>
    [id, title, author].some(field => normalize(field).includes(term))) : archivePhotos;
  page = 0;
  renderPage();
});
previousPage.addEventListener('click', () => movePage(-1));
nextPage.addEventListener('click', () => movePage(1));
document.querySelector('#previous').addEventListener('click', () => showPhoto(active - 1));
document.querySelector('#next').addEventListener('click', () => showPhoto(active + 1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(active + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const bounds = viewer.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
});
viewer.addEventListener('close', () => trigger?.focus());
renderPage();
