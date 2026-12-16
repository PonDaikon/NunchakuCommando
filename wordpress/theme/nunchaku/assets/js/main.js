/* Nunchaku Commando — 画面の動き（控えめに。動きを減らす設定の端末では止める） */
(() => {
	const doc = document.documentElement;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const header = document.querySelector('[data-header]');
	const hasHero = document.body.classList.contains('has-hero');
	const heroEl = document.querySelector('.hero, .game-hero');

	// ヘッダー: ファーストビューを過ぎたら白い帯に。下へ速く進むときは隠す
	let lastY = window.scrollY;
	const onScroll = () => {
		const y = window.scrollY;
		// ファーストビューの下端の少し手前で切り替える（スマホはファーストビューが画面より低い）
		const limit = hasHero ? (heroEl ? Math.min(heroEl.offsetHeight - 120, window.innerHeight * 0.75) : window.innerHeight * 0.75) : 10;
		header?.classList.toggle('is-solid', y > limit);
		if (!document.body.classList.contains('menu-open')) {
			header?.classList.toggle('is-hidden', y > lastY + 4 && y > window.innerHeight);
			if (y < lastY - 4) header?.classList.remove('is-hidden');
		}
		lastY = y;
	};
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	// メニュー（スマホ）
	const toggle = document.querySelector('[data-menu-toggle]');
	toggle?.addEventListener('click', () => {
		const open = !document.body.classList.contains('menu-open');
		document.body.classList.toggle('menu-open', open);
		toggle.setAttribute('aria-expanded', String(open));
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggle?.click();
	});

	// 表示の演出（画面に入ったらふわっと出す）
	const reveal = document.querySelectorAll('[data-reveal]');
	if ('IntersectionObserver' in window && !reduce) {
		const io = new IntersectionObserver((entries) => {
			for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
		}, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
		reveal.forEach((el) => io.observe(el));
	} else {
		reveal.forEach((el) => el.classList.add('is-in'));
	}

	// 白黒 → カラー（タッチ端末では画面の中央付近に来たらカラー）
	if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
		const co = new IntersectionObserver((entries) => {
			for (const e of entries) e.target.classList.toggle('is-colored', e.isIntersecting);
		}, { rootMargin: '-35% 0px -35% 0px' });
		document.querySelectorAll('[data-colorize]').forEach((el) => co.observe(el));
	}

	// 音なしの短い動画: 画面に入っている間だけ再生（動きを減らす設定なら止めたまま）
	// preload="none" のまま置き、画面に近づいてから読み込む（最初に まとめて 読み込まない）。自動再生できなければ ポスターのまま
	const loops = document.querySelectorAll('video[data-autoplay]');
	if (reduce) {
		// 動きを減らす設定: 自動では 動かさない。作品ページの 動画だけ 操作できるように（再生バーで 操作）
		loops.forEach((v) => { v.removeAttribute('autoplay'); v.pause(); if (v.closest('.nc-feature--video')) v.controls = true; });
		document.querySelectorAll('.nc-sound').forEach((b) => { b.hidden = true; }); // 再生バーの 音量で 足りる（下に 重なるので 隠す）
	} else if ('IntersectionObserver' in window) {
		const vo = new IntersectionObserver((entries) => {
			for (const e of entries) {
				const v = e.target;
				if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
			}
		}, { threshold: 0.2 });
		loops.forEach((v) => { v.removeAttribute('autoplay'); vo.observe(v); });
		// トップの 1 本目: 再生が 始まったら キービジュアルから 動画へ 切りかえる（再生できなければ キービジュアルの まま）
		document.querySelectorAll('.game-tile__loop').forEach((v) => v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true }));
	}
	// 作品ページの プレイ映像: 音を 出す／消す（音を 出せるのは 1 本だけ）
	document.querySelectorAll('.nc-sound').forEach((b) => {
		const v = b.parentElement.querySelector('video');
		if (!v) return;
		b.addEventListener('click', () => {
			const on = v.muted;
			document.querySelectorAll('.nc-sound[aria-pressed="true"]').forEach((o) => {
				if (o === b) return;
				o.setAttribute('aria-pressed', 'false');
				const ov = o.parentElement.querySelector('video');
				if (ov) ov.muted = true;
			});
			v.muted = !on;
			b.setAttribute('aria-pressed', on ? 'true' : 'false');
			if (on) { if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p) p.catch(() => {}); }
		});
	});

	// キービジュアルをゆっくり動かす
	const par = document.querySelector('[data-parallax]');
	if (par && !reduce) {
		let ticking = false;
		window.addEventListener('scroll', () => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				const y = Math.min(window.scrollY, window.innerHeight);
				par.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
				ticking = false;
			});
		}, { passive: true });
	}

	// 作品ページ: ファーストビューを過ぎたらプレイボタンを画面下に出す
	const bar = document.querySelector('[data-play-bar]');
	const hero = document.querySelector('.game-hero');
	if (bar && hero && 'IntersectionObserver' in window) {
		// ファーストビュー・最後のプレイボタン・フッターが見えている間は隠す
		const seen = new Map();
		const update = () => bar.classList.toggle('is-visible', ![...seen.values()].some(Boolean));
		const io = new IntersectionObserver((entries) => { for (const e of entries) seen.set(e.target, e.isIntersecting); update(); }, { threshold: 0.05 });
		[hero, document.querySelector('.game-cta'), document.querySelector('.site-footer')].filter(Boolean).forEach((el) => { seen.set(el, el === hero); io.observe(el); });
	}

	// YouTube はクリックしてから読み込む
	document.addEventListener('click', (e) => {
		const b = e.target.closest('[data-youtube]');
		if (!b) return;
		const f = document.createElement('iframe');
		f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.youtube}?autoplay=1&rel=0`;
		f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
		f.title = 'video';
		b.replaceWith(f);
	});
})();
