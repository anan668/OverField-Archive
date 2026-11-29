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
const pageSize = 24;
let filtered = archivePhotos;
let viewerPhotos = archivePhotos;
let page = 0;
let active = 0;
let trigger;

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
}

function openPhoto(button, photos, index) {
  trigger = button;
  viewerPhotos = photos;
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
