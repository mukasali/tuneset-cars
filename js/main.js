/* =========================================================
   Tuneset Cars — общий скрипт для всех страниц
   ========================================================= */

const PHONE = '77472017050'; // номер для WhatsApp, без +

const ICONS = {
	power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
	speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
	seats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
	heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
	arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
};

/* ---------- Утилиты ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function escapeHtml(str) {
	return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toast(message) {
	let el = $('.toast');
	if (!el) {
		el = document.createElement('div');
		el.className = 'toast';
		el.setAttribute('role', 'status');
		document.body.append(el);
	}
	el.textContent = message;
	el.classList.add('show');
	clearTimeout(el._timer);
	el._timer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------- Тема ---------- */
function initTheme() {
	const btn = $('.theme-toggle');
	if (!btn) return;
	btn.addEventListener('click', () => {
		const root = document.documentElement;
		const isDark = root.dataset.theme
			? root.dataset.theme === 'dark'
			: matchMedia('(prefers-color-scheme: dark)').matches;
		const next = isDark ? 'light' : 'dark';
		root.dataset.theme = next;
		localStorage.setItem('theme', next);
	});
	// Если тема не выбрана вручную — подставляем системную, чтобы иконка была верной
	if (!document.documentElement.dataset.theme) {
		document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	}
}

/* ---------- Меню ---------- */
function initMenu() {
	const header = $('.header');
	const burger = $('.burger');
	if (!burger) return;
	burger.addEventListener('click', () => {
		const open = header.classList.toggle('open');
		burger.setAttribute('aria-expanded', open);
	});
	$$('.nav a').forEach((a) => a.addEventListener('click', () => {
		header.classList.remove('open');
		burger.setAttribute('aria-expanded', 'false');
	}));
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') header.classList.remove('open');
	});
}

/* ---------- Избранное ---------- */
const Favs = {
	get() {
		try { return JSON.parse(localStorage.getItem('favs')) || []; } catch { return []; }
	},
	has(id) { return this.get().includes(id); },
	toggle(id) {
		const list = this.get();
		const i = list.indexOf(id);
		if (i === -1) list.push(id); else list.splice(i, 1);
		localStorage.setItem('favs', JSON.stringify(list));
		updateFavUI();
		return i === -1;
	},
};

function updateFavUI() {
	const count = Favs.get().length;
	$$('.fav-count').forEach((el) => { el.textContent = count || ''; });
	$$('.fav-btn[data-id]').forEach((btn) => {
		const on = Favs.has(btn.dataset.id);
		btn.setAttribute('aria-pressed', on);
		btn.setAttribute('aria-label', on ? 'Убрать из избранного' : 'Добавить в избранное');
	});
}

document.addEventListener('click', (e) => {
	const btn = e.target.closest('.fav-btn[data-id]');
	if (!btn) return;
	e.preventDefault();
	const added = Favs.toggle(btn.dataset.id);
	toast(added ? 'Добавлено в избранное ❤' : 'Убрано из избранного');
	document.dispatchEvent(new CustomEvent('favs:change'));
});

/* ---------- Карточка машины ---------- */
function carCard(car) {
	const photo = car.photos[0];
	return `
	<article class="car-card reveal">
		<div class="car-media">
			<img src="${photoUrl(photo, 800)}" srcset="${photoSrcset(photo)}" sizes="(max-width: 700px) 100vw, 400px"
				alt="${escapeHtml(carName(car))}" loading="lazy" decoding="async" width="800" height="500">
			<span class="badge">${CATEGORIES[car.category]}</span>
			<button class="fav-btn" type="button" data-id="${car.id}" aria-pressed="false" aria-label="Добавить в избранное">${ICONS.heart}</button>
		</div>
		<div class="car-body">
			<div>
				<p class="car-brand">${escapeHtml(car.brand)} · ${car.year}</p>
				<h3 class="car-title"><a href="./car.html?id=${car.id}">${escapeHtml(car.model)}</a></h3>
			</div>
			<div class="car-specs">
				<span class="spec-pill">${ICONS.power}${car.hp} л.с.</span>
				<span class="spec-pill">${ICONS.speed}${String(car.accel).replace('.', ',')} с</span>
				<span class="spec-pill">${ICONS.seats}${car.seats} мест</span>
			</div>
			<div class="car-footer">
				<p class="price">${formatPrice(car.price)} <small>/ сутки</small></p>
				<span class="arrow-btn" aria-hidden="true">${ICONS.arrow}</span>
			</div>
		</div>
	</article>`;
}

/* ---------- Появление при прокрутке ---------- */
const revealObserver = 'IntersectionObserver' in window
	? new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add('visible');
				revealObserver.unobserve(entry.target);
			}
		});
	}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
	: null;

function observeReveal(root = document) {
	$$('.reveal:not(.visible)', root).forEach((el, i) => {
		if (!revealObserver) return el.classList.add('visible');
		el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`;
		revealObserver.observe(el);
	});
}

/* =========================================================
   Главная
   ========================================================= */
function initHero() {
	const slidesBox = $('.hero-slides');
	if (!slidesBox) return;

	const featured = ['lamborghini-urus', 'porsche-911', 'mercedes-g63', 'audi-rs6'].map(getCar);
	slidesBox.insertAdjacentHTML('afterbegin', featured.map((car, i) => `
		<div class="hero-slide${i === 0 ? ' active' : ''}">
			<img src="${photoUrl(car.photos[0], 1400)}" srcset="${photoSrcset(car.photos[0])}" sizes="(max-width: 920px) 100vw, 640px"
				alt="${escapeHtml(carName(car))}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} width="1400" height="1500">
		</div>`).join(''));

	const caption = $('.hero-caption-text');
	const dots = $('.hero-dots');
	dots.innerHTML = featured.map((car, i) => `<button type="button" aria-label="Показать ${escapeHtml(carName(car))}"${i === 0 ? ' class="active"' : ''}></button>`).join('');

	const slides = $$('.hero-slide', slidesBox);
	let current = 0;
	let timer;

	function show(i) {
		current = (i + slides.length) % slides.length;
		slides.forEach((s, k) => s.classList.toggle('active', k === current));
		$$('button', dots).forEach((d, k) => d.classList.toggle('active', k === current));
		const car = featured[current];
		caption.innerHTML = `<small>${escapeHtml(car.brand)}</small><strong>${escapeHtml(car.model)}</strong><small>от ${formatPrice(car.price)} / сутки</small>`;
		$('.hero-caption-link').href = `./car.html?id=${car.id}`;
	}

	function start() {
		clearInterval(timer);
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			timer = setInterval(() => show(current + 1), 5000);
		}
	}

	$$('button', dots).forEach((d, k) => d.addEventListener('click', () => { show(k); start(); }));
	show(0);
	start();
}

function initFeatured() {
	const grid = $('#featured-grid');
	if (!grid) return;
	const ids = ['lamborghini-urus', 'porsche-911', 'mercedes-g63', 'bmw-m5', 'tesla-model-s', 'land-cruiser-300'];
	grid.innerHTML = ids.map((id) => carCard(getCar(id))).join('');
	$('#cars-count') && ($('#cars-count').textContent = CARS.length);
}

/* ---------- Бронирование ---------- */
const EXTRAS = {
	delivery: { label: 'Доставка по городу', price: 30, perDay: false },
	insurance: { label: 'Полная страховка', price: 40, perDay: true },
	driver: { label: 'Личный водитель', price: 80, perDay: true },
	child: { label: 'Детское кресло', price: 10, perDay: true },
};

function discountFor(days) {
	if (days >= 7) return 0.2;
	if (days >= 3) return 0.1;
	return 0;
}

function toISODate(d) {
	const off = d.getTimezoneOffset();
	return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

function initBooking() {
	const form = $('#booking-form');
	if (!form) return;

	const select = $('#b-car', form);
	const start = $('#b-start', form);
	const end = $('#b-end', form);

	select.innerHTML = CARS.map((c) => `<option value="${c.id}">${escapeHtml(carName(c))} — ${formatPrice(c.price)}/сутки</option>`).join('');

	// машина из ссылки: index.html?car=porsche-911#booking
	const params = new URLSearchParams(location.search);
	if (params.get('car') && getCar(params.get('car'))) select.value = params.get('car');

	const today = new Date();
	const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
	const in3 = new Date(today); in3.setDate(today.getDate() + 4);
	start.min = toISODate(today);
	start.value = toISODate(tomorrow);
	end.value = toISODate(in3);

	function calc() {
		const car = getCar(select.value);
		end.min = start.value;
		if (end.value < start.value) end.value = start.value;

		const days = Math.max(1, Math.round((new Date(end.value) - new Date(start.value)) / 86400000));
		const discount = discountFor(days);
		const base = car.price * days;
		const discountSum = Math.round(base * discount);

		const extras = $$('input[name="extras"]:checked', form).map((i) => {
			const ex = EXTRAS[i.value];
			return { ...ex, total: ex.perDay ? ex.price * days : ex.price };
		});
		const extrasSum = extras.reduce((s, e) => s + e.total, 0);
		const total = base - discountSum + extrasSum;

		$('#s-img').src = photoUrl(car.photos[0], 300);
		$('#s-img').alt = carName(car);
		$('#s-name').textContent = carName(car);
		$('#s-days').textContent = `${days} ${plural(days, 'сутки', 'суток', 'суток')}`;
		$('#s-lines').innerHTML = `
			<div><span>${formatPrice(car.price)} × ${days}</span><span>${formatPrice(base)}</span></div>
			${discount ? `<div><span>Скидка ${discount * 100}%</span><span>−${formatPrice(discountSum)}</span></div>` : ''}
			${extras.map((e) => `<div><span>${e.label}</span><span>${formatPrice(e.total)}</span></div>`).join('')}`;
		$('#s-total').textContent = formatPrice(total);

		return { car, days, total, extras };
	}

	form.addEventListener('input', calc);
	form.addEventListener('change', calc);
	calc();

	form.addEventListener('submit', (e) => {
		e.preventDefault();
		if (!form.reportValidity()) return;
		const { car, days, total, extras } = calc();
		const name = $('#b-name', form).value.trim();
		const comment = $('#b-comment', form).value.trim();
		const text = [
			`Здравствуйте! Хочу забронировать ${carName(car)}.`,
			`Даты: ${start.value} — ${end.value} (${days} сут.)`,
			extras.length ? `Опции: ${extras.map((x) => x.label).join(', ')}` : '',
			`Предварительно: ${formatPrice(total)}`,
			`Имя: ${name}`,
			comment ? `Комментарий: ${comment}` : '',
		].filter(Boolean).join('\n');
		window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
		toast('Открываем WhatsApp — заявка уже заполнена');
	});
}

function plural(n, one, few, many) {
	const m10 = n % 10, m100 = n % 100;
	if (m10 === 1 && m100 !== 11) return one;
	if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
	return many;
}

/* =========================================================
   Каталог
   ========================================================= */
function initCatalog() {
	const grid = $('#catalog-grid');
	if (!grid) return;

	const params = new URLSearchParams(location.search);
	const state = {
		cat: params.get('cat') || 'all',
		q: '',
		sort: 'popular',
	};

	const chipsBox = $('#chips');
	const chips = [['all', 'Все'], ...Object.entries(CATEGORIES), ['fav', '❤ Избранное']];
	chipsBox.innerHTML = chips.map(([key, label]) =>
		`<button class="chip" type="button" data-cat="${key}" aria-pressed="${state.cat === key}">${label}</button>`).join('');

	chipsBox.addEventListener('click', (e) => {
		const chip = e.target.closest('.chip');
		if (!chip) return;
		state.cat = chip.dataset.cat;
		$$('.chip', chipsBox).forEach((c) => c.setAttribute('aria-pressed', c === chip));
		const url = new URL(location);
		if (state.cat === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', state.cat);
		history.replaceState(null, '', url);
		render();
	});

	$('#search').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });
	$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
	document.addEventListener('favs:change', () => { if (state.cat === 'fav') render(); });

	function render() {
		let list = CARS.filter((c) => {
			if (state.cat === 'fav' && !Favs.has(c.id)) return false;
			if (state.cat !== 'all' && state.cat !== 'fav' && c.category !== state.cat) return false;
			if (state.q && !carName(c).toLowerCase().includes(state.q)) return false;
			return true;
		});

		const sorters = {
			popular: () => 0,
			'price-asc': (a, b) => a.price - b.price,
			'price-desc': (a, b) => b.price - a.price,
			power: (a, b) => b.hp - a.hp,
			accel: (a, b) => a.accel - b.accel,
		};
		list = [...list].sort(sorters[state.sort]);

		$('#results').textContent = `Найдено: ${list.length} ${plural(list.length, 'машина', 'машины', 'машин')}`;
		grid.innerHTML = list.length
			? list.map(carCard).join('')
			: `<div class="empty" style="grid-column:1/-1"><b>${state.cat === 'fav' ? 'В избранном пока пусто' : 'Ничего не нашлось'}</b>
				<p>${state.cat === 'fav' ? 'Нажми ❤ на карточке, чтобы сохранить машину.' : 'Попробуй изменить фильтр или запрос.'}</p></div>`;
		updateFavUI();
		observeReveal(grid);
	}

	render();
}

/* =========================================================
   Страница машины
   ========================================================= */
function initCarPage() {
	const root = $('#car-page');
	if (!root) return;

	const car = getCar(new URLSearchParams(location.search).get('id'));
	if (!car) {
		root.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>Машина не найдена</b><a class="btn btn-primary" href="./catalog.html">Открыть каталог</a></div>`;
		return;
	}

	document.title = `${carName(car)} — аренда от ${formatPrice(car.price)}/сутки | Tuneset Cars`;
	$('meta[name="description"]').content = `${carName(car)}: ${car.hp} л.с., 0–100 км/ч за ${car.accel} с. ${car.tagline}. Аренда в Алматы.`;
	$('#crumb-name').textContent = carName(car);

	const specs = [
		['Мощность', `${car.hp} л.с.`],
		['0–100 км/ч', `${String(car.accel).replace('.', ',')} с`],
		['Макс. скорость', `${car.top} км/ч`],
		['Двигатель', car.engine],
		['Привод', car.drive],
		['Коробка', car.gearbox],
		['Мест', car.seats],
		['Топливо', car.fuel],
		['Масса', `${car.weight.toLocaleString('ru-RU')} кг`],
	];

	root.innerHTML = `
		<div class="gallery">
			<div class="gallery-main">
				<img id="main-photo" src="${photoUrl(car.photos[0], 1600)}" srcset="${photoSrcset(car.photos[0])}" sizes="(max-width: 1100px) 100vw, 720px"
					alt="${escapeHtml(carName(car))}" fetchpriority="high" width="1600" height="1000">
				<button class="fav-btn" type="button" data-id="${car.id}" aria-pressed="false">${ICONS.heart}</button>
			</div>
			<div class="gallery-thumbs">
				${car.photos.map((p, i) => `<button type="button" data-i="${i}" aria-current="${i === 0}" aria-label="Фото ${i + 1}">
					<img src="${photoUrl(p, 300)}" alt="" loading="lazy"></button>`).join('')}
			</div>
			<p class="photo-credit" id="credit"></p>
		</div>

		<div class="car-details">
			<div>
				<h2 class="block-title">Характеристики</h2>
				<div class="specs-grid">${specs.map(([k, v]) => `<div class="spec-box"><small>${k}</small><b>${escapeHtml(v)}</b></div>`).join('')}</div>
			</div>
			<div>
				<h2 class="block-title">Оснащение</h2>
				<ul class="feature-list">${car.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
			</div>
		</div>

		<aside class="car-info">
			<span class="eyebrow">${CATEGORIES[car.category]} · ${car.year}</span>
			<div>
				<p class="car-brand">${escapeHtml(car.brand)}</p>
				<h1 class="h2">${escapeHtml(car.model)}</h1>
			</div>
			<p class="lead">${escapeHtml(car.description)}</p>

			<div class="price-card">
				<p class="price-big">${formatPrice(car.price)} <small>/ сутки</small></p>
				<div class="tiers">
					<div class="tier"><small>1–2 дня</small><b>${formatPrice(car.price)}</b></div>
					<div class="tier"><small>3–6 дней</small><b>${formatPrice(Math.round(car.price * 0.9))}</b></div>
					<div class="tier"><small>от 7 дней</small><b>${formatPrice(Math.round(car.price * 0.8))}</b></div>
				</div>
				<ul class="included">
					<li>Страховка ОСАГО и ТО включены</li>
					<li>200 км пробега в сутки</li>
					<li>Подача к аэропорту бесплатно</li>
				</ul>
				<a class="btn btn-primary btn-block" href="./index.html?car=${car.id}#booking">Забронировать ${ICONS.arrow}</a>
				<a class="btn btn-ghost btn-block" href="https://wa.me/${PHONE}?text=${encodeURIComponent('Здравствуйте! Вопрос по ' + carName(car))}" target="_blank" rel="noopener">Задать вопрос в WhatsApp</a>
			</div>
		</aside>`;

	const mainPhoto = $('#main-photo');
	const credit = $('#credit');

	function setPhoto(i) {
		const p = car.photos[i];
		mainPhoto.src = photoUrl(p, 1600);
		mainPhoto.srcset = photoSrcset(p);
		$$('.gallery-thumbs button').forEach((b, k) => b.setAttribute('aria-current', k === i));
		credit.innerHTML = p.page ? `Фото: <a href="https://unsplash.com/photos/${p.page}" target="_blank" rel="noopener">Unsplash</a>` : 'Фото: Tuneset Cars';
	}

	$('.gallery-thumbs').addEventListener('click', (e) => {
		const b = e.target.closest('button');
		if (b) setPhoto(+b.dataset.i);
	});
	setPhoto(0);

	// Похожие машины: та же категория, затем ближайшие по цене
	const similar = CARS.filter((c) => c.id !== car.id)
		.sort((a, b) => (b.category === car.category) - (a.category === car.category) || Math.abs(a.price - car.price) - Math.abs(b.price - car.price))
		.slice(0, 3);
	$('#similar-grid').innerHTML = similar.map(carCard).join('');
}

/* =========================================================
   Запуск
   ========================================================= */
initTheme();
initMenu();
initHero();
initFeatured();
initBooking();
initCatalog();
initCarPage();
updateFavUI();
observeReveal();

const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
