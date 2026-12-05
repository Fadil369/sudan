// Film, the two audio conversations (with a player that follows you around the app) and the slide deck.
import { AUDIO, DECK, FILM } from '../data/media.js';
import { $, $$, clock, esc, lang, onLang, store, t, toast } from './core.js';
import { href, onView, route, setUrl } from './router.js';

const bi = (ar, en) => `data-ar="${esc(ar)}" data-en="${esc(en)}">${esc(t(ar, en))}`;
const chapterList = (chapters, attr) => chapters.map(([at, ar, en]) => `<li><button type="button" ${attr}="${at}"><time>${clock(at)}</time><span ${bi(ar, en)}</span></button></li>`).join('');

/* Film */
let film;
function slowNetwork() {
  const c = navigator.connection;
  return Boolean(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '')));
}

function whenReady(media, fn) {
  if (media.readyState > 0) return fn();
  media.addEventListener('loadedmetadata', fn, { once: true });
  media.preload = 'metadata';
  media.load();
}

function setQuality(name) {
  const source = FILM.sources[name];
  const at = film.currentTime;
  const playing = !film.paused;
  film.src = source.src;
  store.set('vs-quality', name);
  for (const b of $$('[data-quality]')) b.setAttribute('aria-pressed', b.dataset.quality === name);
  $('#filmDownload').href = source.src;
  if (at > 0) whenReady(film, () => { film.currentTime = at; if (playing) film.play().catch(() => {}); });
}

/** Arabic subtitles are on by default for Arabic readers; the narration itself is English. */
function setCaptions() {
  for (const track of film.textTracks) track.mode = lang === 'ar' && track.language === 'ar' ? 'showing' : 'disabled';
}

export function playFilm(at) {
  whenReady(film, () => { if (at !== undefined) film.currentTime = at; film.play().catch(() => {}); });
}

/* Audio */
let audio;
let track = null;
const savedAt = (id) => store.get('vs-audio-' + id, 0);

export const audioResume = () => {
  const id = store.get('vs-audio-last', null);
  const found = AUDIO.find((a) => a.id === id);
  return found ? { track: found, at: savedAt(id) } : null;
};

export function playAudio(id, at) {
  const next = AUDIO.find((a) => a.id === id);
  if (!next) return;
  const changed = track !== next;
  if (changed) {
    track = next;
    audio.src = next.src;
    audio.playbackRate = Number($('#playerRate').value);
    store.set('vs-audio-last', id);
  }
  const resume = savedAt(id);
  const target = at !== undefined ? at : changed && resume < next.duration - 10 ? resume : undefined;
  $('#player').hidden = false;
  document.body.classList.add('has-player');
  labelPlayer();
  if (target !== undefined) whenReady(audio, () => { audio.currentTime = target; });
  audio.play().catch(() => toast(t('اضغط زر التشغيل لبدء الصوت.', 'Press play to start the audio.')));
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t(next.ar, next.en), artist: t('الدولة الفاضلة', 'The Virtuous State'), artwork: [{ src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png' }] });
}

function labelPlayer() {
  if (!track) return;
  $('#playerTitle').textContent = t(track.ar, track.en);
  const at = audio.currentTime || 0;
  const chapter = [...track.chapters].reverse().find((c) => c[0] <= at + 0.5);
  $('#playerChapter').textContent = chapter ? t(chapter[1], chapter[2]) : '';
}

function syncPlayer() {
  if (!track) return;
  const total = audio.duration || track.duration;
  const seek = $('#playerSeek');
  seek.max = Math.floor(total);
  if (document.activeElement !== seek) seek.value = Math.floor(audio.currentTime);
  $('#playerTime').textContent = `${clock(audio.currentTime)} / ${clock(total)}`;
  labelPlayer();
  for (const card of $$('[data-track]')) {
    const live = card.dataset.track === track.id;
    card.classList.toggle('live', live);
    card.querySelector('[data-play]').textContent = live && !audio.paused ? t('أوقف مؤقتًا', 'Pause') : t('استمع', 'Listen');
  }
  $('#playerToggle').classList.toggle('playing', !audio.paused);
}

function skip(seconds) { audio.currentTime = Math.max(0, Math.min((audio.duration || 0) - 1, audio.currentTime + seconds)); }

/* Slides */
let slide = 0;
function showSlide(index, { updateUrl = true } = {}) {
  slide = Math.max(0, Math.min(DECK.slides.length - 1, index));
  const n = String(slide + 1).padStart(2, '0');
  const image = $('#slideImage');
  image.src = `media/slides/s-${n}.webp`;
  const [ar, en] = DECK.slides[slide];
  image.alt = t(`الشريحة ${slide + 1}: ${ar}`, `Slide ${slide + 1}: ${en}`);
  $('#slideTitle').textContent = t(ar, en);
  $('#slideCount').textContent = `${slide + 1} / ${DECK.slides.length}`;
  $('#slidePrev').disabled = slide === 0;
  $('#slideNext').disabled = slide === DECK.slides.length - 1;
  $('#slideOpen').href = image.src;
  const strip = $('#slideStrip');
  $$('button', strip).forEach((b, i) => b.setAttribute('aria-current', i === slide));
  const active = strip.children[slide]?.firstElementChild;
  if (active) {
    const a = active.getBoundingClientRect();
    const b = strip.getBoundingClientRect();
    strip.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
  if (updateUrl && route.view === 'media') setUrl(href('media', { item: 'slides', slide: slide + 1 }), true);
}

function build() {
  $('#filmChapters').innerHTML = chapterList(FILM.chapters, 'data-film-at');
  $('#audioList').innerHTML = AUDIO.map((a) => `<article class="audio-item" data-track="${a.id}">
    <h3 ${bi(a.ar, a.en)}</h3><p ${bi(a.noteAr, a.noteEn)}</p>
    <div class="actions"><button type="button" class="btn btn-primary" data-play="${a.id}" ${bi('استمع', 'Listen')}</button><span class="length">${clock(a.duration)}</span>
    <a class="link-btn" href="${a.src}" download ${bi(`نزّل (${a.mb} م.ب)`, `Download (${a.mb} MB)`)}</a></div>
    <details><summary ${bi('المحطات', 'Chapters')}</summary><ol class="chapters">${chapterList(a.chapters, 'data-audio-at')}</ol></details></article>`).join('');
  $('#slideStrip').innerHTML = DECK.slides.map(([ar], i) => `<li><button type="button" data-slide="${i}" aria-label="${i + 1}. ${esc(ar)}"><img src="media/slides/t-${String(i + 1).padStart(2, '0')}.webp" alt="" width="320" height="179" loading="lazy"></button></li>`).join('');
}

export function renderMedia(next) {
  if (next.slide) showSlide(Number(next.slide) - 1 || 0, { updateUrl: false });
  else if (!$('#slideImage').getAttribute('src')) showSlide(slide, { updateUrl: false });
  const section = next.item && $(`#media-${next.item === 'audio' || next.item === 'slides' ? next.item : 'film'}`);
  if (next.item === 'film' && next.t) whenReady(film, () => { film.currentTime = Number(next.t) || 0; });
  if (section) requestAnimationFrame(() => section.scrollIntoView());
}

export function initMedia() {
  onView('media', renderMedia);
  film = $('#film');
  audio = $('#audio');
  build();
  film.poster = FILM.poster;
  setQuality(store.get('vs-quality', slowNetwork() ? 'lite' : 'hd'));
  film.preload = 'none';
  setCaptions();
  film.addEventListener('play', () => audio.pause());
  audio.addEventListener('play', () => { film.pause(); syncPlayer(); });
  audio.addEventListener('pause', syncPlayer);
  audio.addEventListener('loadedmetadata', syncPlayer);
  let lastSave = 0;
  audio.addEventListener('timeupdate', () => {
    syncPlayer();
    if (track && Math.abs(audio.currentTime - lastSave) > 4) { lastSave = audio.currentTime; store.set('vs-audio-' + track.id, Math.floor(audio.currentTime)); }
  });
  audio.addEventListener('ended', () => track && store.set('vs-audio-' + track.id, 0));
  audio.addEventListener('error', () => track && toast(t('تعذّر تحميل الملف الصوتي. تحقق من الاتصال.', 'The audio file did not load. Check your connection.')));

  $('#pg-media').addEventListener('click', (event) => {
    const el = event.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.filmAt !== undefined) { playFilm(Number(d.filmAt)); film.scrollIntoView({ block: 'center' }); }
    else if (d.quality) setQuality(d.quality);
    else if (d.play) { if (track?.id === d.play && !audio.paused) audio.pause(); else playAudio(d.play); }
    else if (d.audioAt !== undefined) playAudio(el.closest('[data-track]').dataset.track, Number(d.audioAt));
    else if (d.slide !== undefined) showSlide(Number(d.slide));
    else if (el.id === 'slidePrev') showSlide(slide - 1);
    else if (el.id === 'slideNext') showSlide(slide + 1);
    else if (el.id === 'slideFull') {
      const stage = $('#slideStage');
      if (document.fullscreenElement) document.exitFullscreen();
      else (stage.requestFullscreen?.() || Promise.reject()).catch(() => open($('#slideImage').src, '_blank', 'noopener'));
    }
  });

  // Right-to-left pages turn the other way.
  const forward = () => (document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
  const back = () => (document.documentElement.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft');
  $('#media-slides').addEventListener('keydown', (event) => {
    if (event.key === forward()) { event.preventDefault(); showSlide(slide + 1); }
    if (event.key === back()) { event.preventDefault(); showSlide(slide - 1); }
  });
  let startX = null;
  $('#slideStage').addEventListener('pointerdown', (e) => { startX = e.clientX; });
  $('#slideStage').addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) < 45) return;
    const rtl = document.documentElement.dir === 'rtl';
    showSlide(slide + ((rtl ? dx > 0 : dx < 0) ? 1 : -1));
  });

  $('#playerToggle').addEventListener('click', () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
  $('#playerBack').addEventListener('click', () => skip(-15));
  $('#playerFwd').addEventListener('click', () => skip(30));
  $('#playerSeek').addEventListener('input', (e) => { audio.currentTime = Number(e.target.value); });
  $('#playerRate').addEventListener('change', (e) => { audio.playbackRate = Number(e.target.value); store.set('vs-rate', e.target.value); });
  $('#playerRate').value = store.get('vs-rate', '1');
  $('#playerClose').addEventListener('click', () => { audio.pause(); $('#player').hidden = true; document.body.classList.remove('has-player'); });
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('seekbackward', () => skip(-15));
    navigator.mediaSession.setActionHandler('seekforward', () => skip(30));
  }
  onLang(() => { setCaptions(); syncPlayer(); showSlide(slide, { updateUrl: false }); });
}
