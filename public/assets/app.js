'use strict';
(() => {
 const $ = (s, root = document) => root.querySelector(s);
 const $$ = (s, root = document) => [...root.querySelectorAll(s)];
 const menuButton = $('.menu-toggle'), nav = $('#main-nav');
 function closeMenu(returnFocus = false) {
  nav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation');
  if (returnFocus) menuButton.focus();
 }
 menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
 });
 document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) closeMenu(true); });
 document.addEventListener('click', e => { if (!e.target.closest('.site-header')) closeMenu(); });
 $$('#main-nav a').forEach(a => a.addEventListener('click', () => closeMenu()));
 window.matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

 const topButton = $('.back-top');
 let scrollPending = false;
 function updateScroll() { topButton.hidden = window.scrollY < 600; scrollPending = false; }
 window.addEventListener('scroll', () => { if (!scrollPending) { requestAnimationFrame(updateScroll); scrollPending = true; } }, {passive:true});
 topButton?.addEventListener('click', () => { window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); });
 updateScroll();

 if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }); }, {threshold:.08});
  $$('.reveal').forEach(el => { el.classList.add('reveal-ready'); observer.observe(el); });
 }

 function filterButtons(container, callback) {
  if (!container) return;
  container.addEventListener('click', e => {
   const selected = e.target.closest('[data-filter]');
   if (!selected) return;
   $$('[data-filter]', container).forEach(b => { const active = b === selected; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
   callback(selected.dataset.filter);
  });
 }
 const normalize = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'');
 const islandCards = $$('[data-island]');
 let islandCategory = 'all';
 function updateIslands() {
  const query = normalize($('#island-search')?.value || '').trim();
  let count = 0;
  islandCards.forEach(card => {
   const visible = (islandCategory === 'all' || card.dataset.category === islandCategory) && normalize(card.dataset.name).includes(query);
   card.hidden = !visible;
   if (visible) count++;
  });
  $('#island-count').textContent = `${count} ${count === 1 ? 'place' : 'places'} to explore`;
  $('#island-empty').hidden = count !== 0;
 }
 if ($('#island-search')) {
  $('#island-search').addEventListener('input', updateIslands);
  filterButtons($('#island-filters'), category => { islandCategory = category; updateIslands(); });
  $('#reset-islands').addEventListener('click', () => { $('#island-search').value = ''; $('#island-filters [data-filter="all"]').click(); $('#island-search').focus(); });
 }
 filterButtons($('#activity-filters'), category => {
  let count = 0;
  $$('[data-activity-category]').forEach(card => { card.hidden = category !== 'all' && card.dataset.activityCategory !== category; if (!card.hidden) count++; });
  $('#activity-count').textContent = `${count} ${count === 1 ? 'experience' : 'experiences'} to discover`;
 });
 filterButtons($('#gallery-filters'), category => {
  let count = 0;
  $$('[data-gallery-category]').forEach(card => { card.hidden = category !== 'all' && card.dataset.galleryCategory !== category; if (!card.hidden) count++; });
  $('#gallery-count').textContent = `${count} ${count === 1 ? 'photograph' : 'photographs'}`;
 });

 const dialog = $('.lightbox');
 let photoButtons = [], photoIndex = 0, opener = null;
 const previewImage = $('#lightbox-image');
 function showPhoto(index) {
  photoIndex = (index + photoButtons.length) % photoButtons.length;
  const b = photoButtons[photoIndex];
  previewImage.alt = b.dataset.caption;
  previewImage.src = `assets/images/${b.dataset.photo}.webp`;
  $('#lightbox-caption').textContent = b.dataset.caption;
  $('#lightbox-count').textContent = `${photoIndex + 1} / ${photoButtons.length}`;
  $('#lightbox-credit').href = `credits.html#photo-${b.dataset.photo}`;
  $('.lightbox-prev').hidden = $('.lightbox-next').hidden = photoButtons.length < 2;
 }
 $$('.gallery-open').forEach(button => button.addEventListener('click', () => {
  photoButtons = $$('.gallery-open').filter(b => !b.closest('[hidden]'));
  opener = button;
  showPhoto(photoButtons.indexOf(button));
  dialog.showModal();
  document.body.classList.add('modal-open');
  $('#lightbox-close').focus();
 }));
 $('#lightbox-close')?.addEventListener('click', () => dialog.close());
 $('.lightbox-prev')?.addEventListener('click', () => showPhoto(photoIndex - 1));
 $('.lightbox-next')?.addEventListener('click', () => showPhoto(photoIndex + 1));
 dialog?.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(photoIndex - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(photoIndex + 1); }
 });
 dialog?.addEventListener('close', () => { document.body.classList.remove('modal-open'); opener?.focus(); });
 let touchStart = null;
 previewImage?.addEventListener('touchstart', e => { touchStart = e.changedTouches[0].clientX; }, {passive:true});
 previewImage?.addEventListener('touchend', e => { if (touchStart !== null) { const dx = e.changedTouches[0].clientX - touchStart; if (Math.abs(dx) > 60) showPhoto(photoIndex + (dx > 0 ? -1 : 1)); touchStart = null; } }, {passive:true});

 const budget = $('#budget-form');
 if (budget) {
  const money = n => new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:0}).format(n);
  function updateBudget() {
   const n = Number($('#group-size').value);
   const valid = Number.isInteger(n) && n >= 1 && n <= 15;
   $('#budget-error').hidden = valid;
   $('#group-size').setAttribute('aria-invalid', String(!valid));
   if (!valid) { $('#budget-total').textContent = '—'; $('#budget-detail').textContent = 'Enter a valid group size to estimate your visit.'; $('#budget-per-person').textContent = ''; return; }
   const overnight = $('#visit-type').value === 'overnight';
   const band = n <= 5 ? 0 : n <= 10 ? 1 : 2;
   const boat = (overnight ? [3600,4560,5400] : [1920,2400,2880])[band];
   const registration = n * (overnight ? 210 : 130);
   const total = registration + boat;
   $('#budget-total').textContent = money(total);
   $('#budget-detail').textContent = `${money(registration)} registration + ${money(boat)} ${['small','medium','large'][band]} boat`;
   $('#budget-per-person').textContent = `${money(Math.ceil(total / n))} per person when shared equally (rounded up)`;
  }
  budget.addEventListener('submit', e => e.preventDefault());
  budget.addEventListener('input', updateBudget);
  budget.addEventListener('change', updateBudget);
  updateBudget();
 }

 $('#load-map')?.addEventListener('click', async () => {
  const container = $('#park-map'), button = $('#load-map');
  if (!window.L) { button.textContent = 'Map unavailable — open the full map below'; button.disabled = true; return; }
  button.textContent = 'Loading map…';
  container.setAttribute('aria-label','Interactive map of Hundred Islands National Park and Lucap Wharf');
  container.innerHTML = '';
  const map = L.map(container, {scrollWheelZoom:false}).setView([16.198,120.026],13);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  let errorShown = false;
  tiles.on('tileerror', () => {
   if (errorShown) return;
   errorShown = true;
   const message = document.createElement('div');
   message.className = 'map-error';
   message.setAttribute('role','status');
   message.textContent = 'Some map tiles could not load. Check your connection or use the full-map link below.';
   container.append(message);
  });
  const wharf = L.marker([16.1923,120.0026]).addTo(map).bindPopup('<strong>Lucap Wharf</strong><br>Mainland departure area<br>Confirm registration at the tourism office.');
  const park = L.marker([16.205,120.040]).addTo(map).bindPopup('<strong>Hundred Islands National Park</strong><br>Park orientation point<br>Not a specific landing location.');
  map.fitBounds(L.featureGroup([wharf,park]).getBounds().pad(.35));
 });
})();
