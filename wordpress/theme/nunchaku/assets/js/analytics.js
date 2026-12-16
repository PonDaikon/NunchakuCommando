/*
 * アクセス解析（Google アナリティクス 4）と Cookie の同意。docs/ANALYTICS.md
 * - 同意の記録は Cookie「nc_consent」（granted / denied）を .nunchaku-commando.com に置き、公式サイトとゲームで共有する。
 * - EEA・英国・スイス（と地域を判定できないとき）は、同意するまで gtag.js を読み込まない（計測しない）。
 *   ほかの地域は最初から計測し、フッターの「Cookie の設定」でいつでも止められる。
 * - 広告の Cookie は使わない（Consent Mode の ad_* は常に denied、Google シグナル・広告のパーソナライズは無効）。
 * - 同じ内容をゲーム（Hissatsuwaza apps/client/src/monet/analytics.ts）にも実装している。直すときは両方。
 */
(function () {
	'use strict';
	var C = window.NC_GA || {};
	if (!C.id || window.__ncAnalytics) return;
	window.__ncAnalytics = true;
	// 本番のドメイン以外では送らない（手元の確認は localStorage の nc.gaDebug = '1' で DebugView に出す）
	var PROD = /(^|\.)nunchaku-commando\.com$/.test(location.hostname);
	var DEBUG = false;
	try { DEBUG = localStorage.getItem('nc.gaDebug') === '1'; } catch (err) { /* 使えないブラウザ */ }
	if (!PROD && !DEBUG) return;
	/*
	 * 自分たちのアクセスは計測しない（gtag.js も同意のバナーも出さない）。一般の人には関係しない
	 * - Cookie「ga_optout=1」: ?ga_optout=1 を付けて開くか、編集者としてログインすると入る（?ga_optout=0 で解除）。
	 *   ゲームも止まるように、共通の nc_consent も denied にする
	 * - 自動テスト（Playwright など）: navigator.webdriver。確認用の道具だけ window.__gaAllowTest = true で送れる
	 */
	var OFF = /(?:^|;\s*)ga_optout=1/.test(document.cookie);
	(function () {
		var m = /[?&]ga_optout=([01])(?:&|$)/.exec(location.search);
		var tail = '; path=/; SameSite=Lax' + (PROD ? '; Secure; domain=.nunchaku-commando.com' : '');
		if (m) OFF = m[1] === '1';
		if (m || OFF) {
			document.cookie = 'ga_optout=' + (OFF ? '1; max-age=34560000' : '0; max-age=0') + tail;
			document.cookie = 'nc_consent=' + (OFF ? 'denied; max-age=31536000' : '0; max-age=0') + tail;
		}
		if (navigator.webdriver === true && !window.__gaAllowTest) OFF = true;
	})();
	if (DEBUG) { C.config = C.config || {}; C.config.debug_mode = true; }

	var REGION = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ');
	var TEXT = {
		ja: { need: 'このサイトでは、利用状況を知るために Google アナリティクス（Cookie）を使います。同意いただいた場合だけ計測します。', set: 'アクセス解析（Google アナリティクス・Cookie）を使ってよいか選べます。', yes: '同意する', no: '同意しない', policy: 'プライバシーポリシー' },
		en: { need: 'We use Google Analytics (cookies) to understand how this site is used. We only measure if you agree.', set: 'Choose whether we may use Google Analytics (cookies) to understand how this site is used.', yes: 'Accept', no: 'Decline', policy: 'Privacy policy' },
		ko: { need: '이 사이트는 이용 현황을 파악하기 위해 Google 애널리틱스(쿠키)를 사용합니다. 동의하신 경우에만 측정합니다.', set: 'Google 애널리틱스(쿠키)를 이용한 접속 분석에 동의할지 선택할 수 있습니다.', yes: '동의', no: '거부', policy: '개인정보 처리방침' },
		'zh-hans': { need: '本网站使用 Google Analytics（Cookie）了解网站的使用情况。仅在您同意后才会统计。', set: '您可以选择是否允许我们使用 Google Analytics（Cookie）进行访问统计。', yes: '同意', no: '拒绝', policy: '隐私政策' },
		th: { need: 'เว็บไซต์นี้ใช้ Google Analytics (คุกกี้) เพื่อดูว่ามีการใช้งานอย่างไร เราจะเก็บสถิติเฉพาะเมื่อคุณยินยอมเท่านั้น', set: 'เลือกได้ว่าจะให้ใช้ Google Analytics (คุกกี้) เพื่อเก็บสถิติการใช้งานหรือไม่', yes: 'ยินยอม', no: 'ไม่ยินยอม', policy: 'นโยบายความเป็นส่วนตัว' },
		'zh-hant': { need: '本網站使用 Google Analytics（Cookie）了解網站的使用情況。僅在您同意後才會統計。', set: '您可以選擇是否允許我們使用 Google Analytics（Cookie）進行訪問統計。', yes: '同意', no: '拒絕', policy: '隱私權政策' }
	};
	function lang() {
		var l = (document.documentElement.lang || 'ja').toLowerCase();
		if (l.indexOf('zh') === 0) return /hant|tw|hk/.test(l) ? 'zh-hant' : 'zh-hans';
		return TEXT[l.slice(0, 2)] ? l.slice(0, 2) : 'en';
	}

	function getConsent() {
		var m = document.cookie.match(/(?:^|;\s*)nc_consent=(granted|denied)/);
		return m ? m[1] : null;
	}
	var DOMAIN = /(^|\.)nunchaku-commando\.com$/.test(location.hostname) ? '; domain=.nunchaku-commando.com' : '';
	function setConsent(v) {
		document.cookie = 'nc_consent=' + v + '; path=/; max-age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '') + DOMAIN;
	}
	function clearGaCookies() {
		document.cookie.split(';').forEach(function (c) {
			var n = c.split('=')[0].trim();
			if (n === '_ga' || n.indexOf('_ga_') === 0) {
				document.cookie = n + '=; path=/; max-age=0' + DOMAIN;
				document.cookie = n + '=; path=/; max-age=0';
			}
		});
	}

	window.dataLayer = window.dataLayer || [];
	function gtag() { window.dataLayer.push(arguments); }
	var loaded = false;
	function load() {
		if (loaded || OFF) return;
		loaded = true;
		window.gtag = gtag;
		gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
		gtag('js', new Date());
		var cfg = { allow_google_signals: false, allow_ad_personalization_signals: false };
		var extra = C.config || {};
		for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) cfg[k] = extra[k];
		gtag('config', C.id, cfg);
		var s = document.createElement('script');
		s.async = true;
		s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.id);
		document.head.appendChild(s);
		ready.forEach(function (f) { f(); });
		ready = [];
	}
	var ready = [];
	/** イベントを送る（計測していないときは何もしない） */
	function track(name, params) {
		if (loaded && getConsent() !== 'denied') gtag('event', name, params || {});
	}
	window.ncTrack = track;
	/**
	 * 同じタブで移動するリンクのクリックを送る。移動するとイベントが送られずに消えるので、
	 * 送り終わるまで（最長 400ms）移動を待つ。新しいタブ・修飾キー付きのクリックはそのまま
	 */
	function trackLink(e, a, name, params) {
		var sameTab = !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && (!a.target || a.target === '_self') && !a.hasAttribute('download');
		if (!sameTab || !loaded || getConsent() === 'denied') { track(name, params); return; }
		e.preventDefault();
		var href = a.href, gone = false;
		var go = function () { if (!gone) { gone = true; location.href = href; } };
		params.event_callback = go;
		params.event_timeout = 400;
		params.transport_type = 'beacon';
		track(name, params);
		setTimeout(go, 450);
	}

	function needsConsent() {
		return new Promise(function (resolve) {
			var done = false;
			var t = setTimeout(function () { if (!done) { done = true; resolve(true); } }, 3000);
			fetch('/cdn-cgi/trace', { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (txt) {
				var m = /(?:^|\n)loc=([A-Z]{2})/.exec(txt);
				if (!done) { done = true; clearTimeout(t); resolve(!m || REGION.indexOf(m[1]) >= 0); }
			}).catch(function () { if (!done) { done = true; clearTimeout(t); resolve(true); } });
		});
	}

	var box = null;
	function banner(settings) {
		if (box) box.remove();
		var T = TEXT[lang()];
		box = document.createElement('div');
		box.className = 'nc-consent';
		box.setAttribute('role', 'dialog');
		box.setAttribute('aria-live', 'polite');
		box.setAttribute('aria-label', 'Cookie');
		box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:640px;margin:0 auto;padding:16px 18px;background:#111;color:#f5f5f2;border:1px solid rgba(255,255,255,.18);border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:14px/1.75 system-ui,-apple-system,"Segoe UI","Hiragino Sans","Noto Sans JP",sans-serif;';
		var p = document.createElement('p');
		p.style.cssText = 'margin:0 0 12px;';
		p.textContent = settings ? T.set : T.need;
		if (C.privacy) {
			var a = document.createElement('a');
			a.href = C.privacy;
			a.textContent = T.policy;
			a.style.cssText = 'color:inherit;text-decoration:underline;margin-left:.5em;';
			p.appendChild(a);
		}
		var row = document.createElement('div');
		row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;';
		function btn(label, solid, fn) {
			var b = document.createElement('button');
			b.type = 'button';
			b.textContent = label;
			b.style.cssText = 'cursor:pointer;min-height:40px;padding:8px 18px;border-radius:4px;font:inherit;font-weight:700;' + (solid ? 'background:#f5f5f2;color:#111;border:1px solid #f5f5f2;' : 'background:transparent;color:#f5f5f2;border:1px solid rgba(255,255,255,.5);');
			b.addEventListener('click', fn);
			return b;
		}
		row.appendChild(btn(T.no, false, function () {
			var was = loaded;
			setConsent('denied');
			if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
			clearGaCookies();
			box.remove();
			box = null;
			if (was) location.reload();
		}));
		row.appendChild(btn(T.yes, true, function () {
			setConsent('granted');
			box.remove();
			box = null;
			load();
		}));
		box.appendChild(p);
		box.appendChild(row);
		document.body.appendChild(box);
	}
	window.ncConsent = { open: function () { banner(true); } };
	document.addEventListener('click', function (e) {
		var t = e.target.closest && e.target.closest('[data-nc-consent]');
		if (t) { e.preventDefault(); banner(true); }
	});

	function start() {
		if (OFF) return;
		var c = getConsent();
		if (c === 'granted') load();
		else if (c !== 'denied') needsConsent().then(function (need) { if (need) banner(false); else load(); });
	}

	/* ---------- 公式サイトのイベント ---------- */
	var games = C.games || [];
	function gameByUrl(href) {
		for (var i = 0; i < games.length; i++) {
			var g = games[i];
			try {
				if (g.play && new URL(href).host === new URL(g.play).host) return { g: g, kind: 'play' };
			} catch (err) { /* 無効な URL */ }
			if (g.buy && href.split('#')[0] === g.buy.split('#')[0]) return { g: g, kind: 'buy' };
		}
		return null;
	}
	var POS = [
		['.site-header', 'header'], ['.site-footer', 'footer'], ['.hero', 'top_hero'], ['.works', 'game_list'],
		['.game-hero', 'game_hero'], ['.related', 'related_posts'], ['.article-game', 'article_game'], ['.prose', 'body'], ['main', 'main']
	];
	function position(el) {
		var d = el.closest('[data-ga-pos]');
		if (d) return d.getAttribute('data-ga-pos');
		for (var i = 0; i < POS.length; i++) if (el.closest(POS[i][0])) return POS[i][1];
		return 'other';
	}
	function gameOf(el, fallback) {
		var d = el.closest('[data-ga-game]');
		if (d) {
			var slug = d.getAttribute('data-ga-game');
			for (var i = 0; i < games.length; i++) if (games[i].slug === slug) return games[i];
		}
		return fallback || C.game || null;
	}
	function base(el, g) {
		return { game_name: g ? g.title : '(none)', game_id: g ? g.slug : '(none)', link_position: position(el), page_type: C.pageType || 'other' };
	}

	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('a[href]');
		if (!a) return;
		var href = a.href;
		if (a.closest('.lang-switch, .site-footer__lang')) {
			var to = a.getAttribute('hreflang') || '';
			if (!a.hasAttribute('aria-current')) trackLink(e, a, 'language_switch', { language_from: document.documentElement.lang, language_to: to, link_position: position(a) });
			return;
		}
		var hit = gameByUrl(href);
		var host = '';
		try { host = new URL(href).host; } catch (err) { /* 無効な URL */ }
		if (hit && hit.kind === 'play') {
			var p = base(a, hit.g);
			p.link_url = href.split('?')[0];
			trackLink(e, a, 'play_click', p);
		} else if (/(^|\.)booth\.pm$/.test(host)) {
			var b = base(a, hit ? hit.g : gameOf(a));
			b.link_url = href.split('?')[0];
			trackLink(e, a, 'booth_click', b);
		}
	}, true);

	// 作品ページの閲覧
	if (C.pageType === 'game' && C.game) {
		ready.push(function () { track('view_game', { game_name: C.game.title, game_id: C.game.slug }); });
	}

	// 動画: 再生開始・25/50/75%・最後まで（ループする動画は1周目だけ）。1本ごとに1回ずつ
	// ファイル名の -v2 などは 差しかえの 版番号なので 外す（差しかえても 同じ 動画として 集計する）
	function videoName(v) {
		var src = v.currentSrc || v.getAttribute('src') || (v.querySelector('source') || {}).src || '';
		return src.split('/').pop().split('?')[0].replace(/\.[a-z0-9]+$/i, '').replace(/-v\d+$/, '') || '(unknown)';
	}
	function watchVideo(v) {
		if (v.__ncWatched) return;
		v.__ncWatched = true;
		var sent = {};
		var maxPct = 0;
		function params(extra) {
			var g = gameOf(v);
			var o = { video_title: videoName(v), video_position: position(v), game_name: g ? g.title : '(none)', game_id: g ? g.slug : '(none)', video_autoplay: v.autoplay || v.muted ? 'yes' : 'no', video_duration: Math.round(v.duration || 0) };
			for (var k in extra) o[k] = extra[k];
			return o;
		}
		function once(key, name, extra) {
			if (sent[key]) return;
			sent[key] = true;
			track(name, params(extra || {}));
		}
		v.addEventListener('playing', function () { once('start', 'video_start'); });
		v.addEventListener('timeupdate', function () {
			if (!v.duration || !isFinite(v.duration)) return;
			var pct = (v.currentTime / v.duration) * 100;
			if (pct + 1 < maxPct && maxPct >= 90) once('complete', 'video_complete', { video_percent: 100 });
			maxPct = Math.max(maxPct, pct);
			[25, 50, 75].forEach(function (q) { if (pct >= q) once('p' + q, 'video_progress', { video_percent: q }); });
		});
		v.addEventListener('ended', function () { once('complete', 'video_complete', { video_percent: 100 }); });
	}
	function scanVideos() { document.querySelectorAll('video').forEach(watchVideo); }
	document.addEventListener('click', function (e) {
		var b = e.target.closest && e.target.closest('.nc-sound');
		if (!b) return;
		var v = b.parentElement && b.parentElement.querySelector('video');
		if (v && v.muted) {
			var g = gameOf(v);
			track('video_sound_on', { video_title: videoName(v), video_position: position(v), game_name: g ? g.title : '(none)', game_id: g ? g.slug : '(none)' });
		}
	}, true);

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { scanVideos(); start(); });
	else { scanVideos(); start(); }
})();
