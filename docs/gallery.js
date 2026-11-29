const viewer = document.querySelector('#viewer');
const image = document.querySelector('#viewer-image');
const label = document.querySelector('#viewer-label');
const position = document.querySelector('#position');
const photos = [...document.querySelectorAll('.photo-grid figure')].map(figure => ({
  image: figure.querySelector('img'),
  title: figure.querySelector('figcaption span').textContent,
  id: figure.querySelector('figcaption span:last-child').textContent,
}));
let active = 0;
let trigger;

function showPhoto(index) {
  active = (index + photos.length) % photos.length;
  const photo = photos[active];
  image.src = photo.image.src;
  image.alt = photo.image.alt;
  label.textContent = `${photo.title} · ${photo.id}`;
  position.textContent = `${active + 1} / ${photos.length}`;
}

for (const button of document.querySelectorAll('button[data-photo]')) {
  button.addEventListener('click', () => {
    trigger = button;
    showPhoto(Number(button.dataset.photo));
    viewer.showModal();
  });
}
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
