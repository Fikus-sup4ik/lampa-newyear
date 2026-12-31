/**
 * Новогодний ролик для Lampa: в последние 38 секунд года герои фильмов поздравляют с праздником, в полночь салют.
 *
 * Один файл без сборки, ES5 и простой CSS: плагин должен работать и на телевизорах с Chrome 38.
 */
(function () {
    'use strict';

    if (window.lampa_newyear_ready) return;
    window.lampa_newyear_ready = true;

    var ID = 'newyear_clip';
    var VERSION = '10';
    var CLIP = 'https://fikus-sup4ik.github.io/lampa-newyear/clip.mp4';
    var ICON = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.5l4.5 6H14l4 5h-3l4.5 5.5h-15L9 13.5H6l4-5H7.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 19v3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

    function t(key) {
        return Lampa.Lang.translate(ID + '_' + key);
    }

    function el(tag, className, parent) {
        var node = document.createElement(tag);

        if (className) node.className = className;
        if (parent) parent.appendChild(node);

        return node;
    }

    function first(list, test) {
        for (var i = 0; i < list.length; i++) if (test(list[i])) return list[i];
    }

    function childProfile() {
        var permit = Lampa.Account && Lampa.Account.Permit;

        return Boolean(permit && permit.child);
    }

    /** Без записи в настройках Lampa отдаёт undefined: это тоже «включено» */
    function enabled(key) {
        var value = Lampa.Storage.field(ID + key);

        return value !== false && value !== 'false';
    }

    // ------------------------------------------------------------------ Новый год

    /**
     * 31 декабря предлагает нарезку, где герои голливудских фильмов поздравляют с Рождеством. Она идёт 38 секунд,
     * поэтому сама начинается в 23:59:22, если не отказаться, и кончается ровно в полночь, а за ней салют и поздравление.
     * Ролик лежит рядом с плагином. Не загрузится, под субтитры пойдут кадры из фильмов.
     */
    var Party = (function () {
        var LENGTH = 38000;
        var PATIENCE = 12000;       // сколько ждать ролик, прежде чем показать кадры
        var OFFER = 30000;          // за сколько до начала ролика предлагать
        var INVITE = 600000;        // за сколько до полуночи спросить, показать ли ролик в назначенное время
        var ANSWER = 45000;         // сколько ждать ответа
        var GREET = 600000;         // столько после полуночи ещё поздравляем, если ролик пропустили
        var FINALE = 90000;         // сколько держать заставку

        // С какой секунды реплика и до какой: ru, uk, en. Последним кадр из фильма (TMDB), если ролика нет
        var LINES = [
            [0.2, 1.8, 'С Рождеством, мир!', 'З Різдвом, світе!', 'Merry Christmas, world!', '2NhCnzqAlmWV81WSShERuUJlFqO'],
            [1.8, 6.2, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'j5bNVfWgbbb36cUSVqSwcbIspOh'],
            [6.25, 7.35, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'hcruYiAO96L5MmTMmv7ijLmU2Kp'],
            [7.4, 8.7, 'Весёлого Рождества!', 'Веселого Різдва!', 'Merry Christmas!', '1Nyz4Kig3RZ0FxOdc74QdvD9Kg8'],
            [8.75, 9.85, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', '3s9x7V8SrUiKe8g35DXUgUsWpqa'],
            [9.9, 10.75, 'Счастливого Рождества, Гарри!', 'Щасливого Різдва, Гаррі!', 'Happy Christmas, Harry!', 'bfh9Z3Ghz4FOJAfLOAhmc3ccnHU'],
            [10.75, 12.4, 'Счастливого Рождества, Рон!', 'Щасливого Різдва, Роне!', 'Happy Christmas, Ron!', 'lvOLivVeX3DVVcwfVkxKf0R22D8'],
            [12.45, 14, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'ch3lDc4xQ9MpsNEpnRhvR8PIxxK'],
            [14.05, 15.75, 'Весёлого Рождества!', 'Веселого Різдва!', 'Merry Christmas!', 'ibmhyO9t9jrDYaE4d7OyQSjc4j'],
            [15.8, 18, 'И тебя с Рождеством!', 'І тебе з Різдвом!', 'Merry Christmas!', 'tlC35uVWllgSBsHgxWu5Gi3RSXr'],
            [18.05, 19.1, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'tDyhkdZPDp2LnEK0BA0eZD7uiaE'],
            [19.15, 21.4, 'С Рождеством, грязное ты животное!', 'З Різдвом, брудна ти тварюко!', 'Merry Christmas, you filthy animal!', 'ih2xVgeMS8R5WUetYE8Mr9hVTlB'],
            [21.4, 22.5, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'm6vwJF7rAhSgdvsPH5vGjrkxuHE'],
            [22.55, 24.7, 'С Рождеством, мистер Гринч!', 'З Різдвом, містере Ґрінч!', 'Merry Christmas, Mr. Grinch!', 'Avbc5QFUFMpN6RiPgFyRB4RshUP'],
            [24.75, 25.9, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'ezYV5JHgNO50hRuJCNgJGSsUQ6M'],
            [25.95, 27.55, 'С Рождеством!', 'З Різдвом!', 'Merry Christmas!', 'bvk2AAH64lP2YZs02Q3jskfHT8j'],
            [27.6, 29.2, 'С Рождеством! Весёлых праздников!', 'З Різдвом! Веселих свят!', 'Merry Christmas! Have a jolly Christmas!', 'lmjjlXwNeRqmKBuA0a6jqOyTnZG'],
            [29.2, 31.4, 'Весёлого Рождества!', 'Веселого Різдва!', 'Merry Christmas!', 'imOYO9i6sWcpkfNPVuFuBL4WsLN'],
            [31.45, 33.1, 'С Рождеством, Маркус!', 'З Різдвом, Маркусе!', 'Merry Christmas, Marcus!', '8MbbgghNAPb90pjHccu9RbSfyFK'],
            [33.1, 35.9, 'С Рождеством, Питер!', 'З Різдвом, Пітере!', 'Merry Christmas, Peter!', 'pHlVQuHWZ8LzNe4fH6TyTob2HCi']
        ];

        var root = null;
        var parts = {};
        var stage = '';             // offer, wait, video, finale
        var midnight = 0;
        var offered = 0;            // какую полночь уже предлагали
        var before = '';            // чей был пульт
        var frame = null;
        var tuned = false;
        var playedAt = 0;
        var finaleAt = 0;
        var timer = null;
        var invited = 0;            // про какую полночь уже спрашивали
        var askedAt = 0;            // когда спросили сами. 0, если окошко открыл зритель
        var practice = false;       // ролик смотрят раньше времени
        var warm = null;            // ролик, загруженный заранее
        var stills = [];
        var films = [];             // что играло под нами и поставлено на паузу
        var saver = false;
        var clock = 0;
        var sky = 0;

        /** Время с поправкой из настроек Lampa: на телевизорах часы бывают сдвинуты */
        function now() {
            var shift = parseInt(String(Lampa.Storage.get('time_offset', 'n0')).replace('n', ''), 10) || 0;

            return Date.now() + shift * 60 * 60 * 1000;
        }

        function nextYear() {
            return new Date(new Date(now()).getFullYear() + 1, 0, 1).getTime();
        }

        /** Год, с которым поздравляем: в декабре следующий, в январе уже наступивший */
        function newYear() {
            var date = new Date(now());

            return date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);
        }

        /** Что зритель ответил про эту полночь: later, no или ничего */
        function plan() {
            var saved = Lampa.Storage.get(ID + '_plan', '{}');

            return (saved && saved.year === newYear() && saved.answer) || '';
        }

        function setPlan(answer) {
            Lampa.Storage.set(ID + '_plan', { year: newYear(), answer: answer });
        }

        function watch() {
            // document.hidden не смотрим: на телефоне после смены времени он может остаться включённым
            paintTimer();
            if (root) return;

            var next = nextYear();
            var left = next - now();
            var last = new Date(new Date(now()).getFullYear(), 0, 1).getTime();
            var answer = plan();

            if (now() - last < GREET) {
                if (offered === last) return;

                offered = last;
                setPlan('');
                if (answer === 'no' || !enabled('_on') && !answer) return;

                open(last);
                return finale();
            }

            // Часы могли перевести назад, тогда спросим снова
            if (left > LENGTH + OFFER) offered = 0;
            if (left > INVITE) invited = 0;

            // В ролике есть сцены из взрослых фильмов: детям только салют в полночь
            if (left > INVITE || childProfile()) return;

            if (left > LENGTH + OFFER) {
                if (answer || invited === next || !enabled('_on')) return;

                invited = next;
                return ask(true);
            }

            if (offered === next || answer === 'no') return;

            if (answer === 'later') {
                if (!warm) warm = makeClip();
                if (left > LENGTH + 3000) return;
            } else if (!enabled('_on')) return;

            offered = next;
            open(next);
            if (answer === 'later' || left <= LENGTH) start();
            else offer();
        }

        /** Маленький отсчёт в углу с 20 декабря, после полуночи до 7 января новый год. Касание показывает ролик сразу */
        function paintTimer() {
            var date = new Date(now());
            var after = date.getMonth() === 0 && date.getDate() <= 7;
            var before = date.getMonth() === 11 && date.getDate() >= 20;
            var left = nextYear() - now();
            var busy = root || (Lampa.Player && Lampa.Player.opened && Lampa.Player.opened());
            var wanted = !busy && (before || after) && enabled('_timer');

            if (!wanted) {
                if (timer) timer.parentNode.removeChild(timer);
                timer = null;
                return;
            }

            if (!timer) {
                timer = el('div', 'lny-timer', document.body);
                timer.addEventListener('click', function (event) {
                    event.stopPropagation();
                    touch();
                });
            }

            var seconds = Math.ceil(left / 1000);
            var pad = function (number) {
                return (number < 10 ? '0' : '') + number;
            };

            if (after) return write(timer, '🎄 ' + date.getFullYear());

            write(timer, (plan() === 'later' ? '🎄 ✓ ' : '🎄 ') + pad(Math.floor(seconds / 3600)) + ':' + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60));
        }

        /** Касание по таймеру. В январе назначать уже нечего, сразу показываем ролик */
        function touch() {
            if (root) return;
            if (new Date(now()).getMonth() !== 11) return showNow();

            var left = nextYear() - now();

            if (childProfile()) {
                open(now());
                finale();
            } else if (left <= LENGTH + OFFER) {
                // До полуночи меньше минуты: выбирать уже не из чего
                setPlan('');
                offered = 0;
                open(nextYear());
                offered = midnight;
                if (left <= LENGTH) start();
                else offer();
            } else ask(false);
            paintTimer();
        }

        /** Для настроек: что плагин думает о времени. По этой строке видно, если у телевизора сбиты часы */
        function status() {
            var time = new Date(now());
            var pad = function (number) {
                return (number < 10 ? '0' : '') + number;
            };
            var minutes = Math.max(0, Math.floor((nextYear() - LENGTH - now()) / 60000));

            return t('status')
                .replace('%1', pad(time.getDate()) + '.' + pad(time.getMonth() + 1) + '.' + time.getFullYear() + ' ' + pad(time.getHours()) + ':' + pad(time.getMinutes()))
                .replace('%2', Math.floor(minutes / 1440))
                .replace('%3', Math.floor(minutes / 60) % 24)
                .replace('%4', minutes % 60);
        }

        function open(time) {
            midnight = time;
            before = Lampa.Controller.enabled().name;
            root = el('div', 'lny', document.body);
            clock = setInterval(tick, 200);

            // Заставка Lampa забирает первое нажатие себе
            saver = Boolean(Lampa.Screensaver && Lampa.Screensaver.enabled);
            if (saver) {
                Lampa.Screensaver.stop();
                Lampa.Screensaver.disable();
            }
        }

        function close() {
            if (!root) return;

            clearInterval(clock);
            cancelAnimationFrame(sky);
            dropFrame();
            root.parentNode.removeChild(root);
            root = null;
            parts = {};
            stage = '';
            practice = false;

            if (saver) Lampa.Screensaver.enable();
            films.forEach(function (video) {
                if (video.parentNode) video.play();
            });
            films = [];
            Lampa.Controller.toggle(before || 'content');
            paintTimer();
        }

        function takeRemote(keys) {
            keys.toggle = function () {
                Lampa.Controller.clear();
            };
            keys.back = close;
            Lampa.Controller.add(ID, keys);
            Lampa.Controller.toggle(ID);
        }

        // ---------------------------------------------------------- Предложение

        /** Показать ли ролик в назначенное время. Окошко открывает зритель или, за десять минут до полуночи, мы сами */
        function ask(invitation) {
            var date = new Date(now());
            var answer = plan();
            var choices = [];

            open(nextYear());
            askedAt = invitation ? Date.now() : 0;
            stage = 'ask';

            choices.push([(answer === 'later' ? '✓ ' : '') + t(date.getDate() === 31 ? 'later' : 'later_date'), function () {
                setPlan('later');
                close();
                Lampa.Noty.show('🎄 ' + t('planned'));
            }]);

            if (invitation || answer === 'later') choices.push([t(invitation ? 'no' : 'cancel'), function () {
                setPlan('no');
                close();
            }]);
            else choices.push([t('close'), close]);

            showCard(t(answer === 'later' ? 'planned' : 'choose'), choices, 0);
        }

        /** Кнопка в настройках */
        function showNow() {
            if (root) return;

            open(now());
            if (childProfile()) return finale();

            var next = nextYear();

            // До настоящего показа меньше минуты: сразу он и будет
            practice = next - now() > LENGTH + OFFER;
            midnight = practice ? now() + LENGTH + 2000 : next;
            if (!practice) offered = next;
            start();
        }

        /** Последнее напоминание, если ответа не было: ролик включится сам */
        function offer() {
            stage = 'offer';
            loadClip();
            showCard('', [[t('yes'), start], [t('no'), function () {
                setPlan('no');
                close();
            }]], 0);
            tick();
        }

        function showCard(text, choices, picked) {
            var card = parts.card = el('div', 'lny__card', root);

            el('div', 'lny__title', card).textContent = t('title');
            parts.about = el('div', 'lny__about', card);
            write(parts.about, text);

            var row = el('div', 'lny__row', card);
            var buttons = choices.map(function (item) {
                var node = el('div', 'lny__button', row);

                node.textContent = item[0];
                node.addEventListener('click', function (event) {
                    event.stopPropagation();
                    item[1]();
                });

                return node;
            });

            function pick(number) {
                picked = Math.max(0, Math.min(buttons.length - 1, number));
                buttons.forEach(function (node, index) {
                    node.classList.toggle('lny__button--on', index === picked);
                });
            }

            function back() { pick(picked - 1); }
            function forward() { pick(picked + 1); }

            pick(picked);
            takeRemote({
                left: back,
                right: forward,
                up: back,
                down: forward,
                enter: function () { choices[picked][1](); }
            });
        }

        // ---------------------------------------------------------- Ролик

        function makeClip() {
            var video = el('video', 'lny__video');

            video.setAttribute('playsinline', '');
            video.setAttribute('webkit-playsinline', '');
            video.preload = 'auto';
            video.src = CLIP;
            video.load();

            return video;
        }

        /** Готовим ролик ещё во время предложения: на телефоне интернет бывает медленным */
        function loadClip() {
            var video = frame = warm || makeClip();

            warm = null;
            tuned = false;
            stills = [];
            parts.screen = el('div', 'lny__screen', root);
            parts.screen.appendChild(video);
            video.onplaying = tune;
            video.onerror = function () {
                if (frame === video) fail(video.error && video.error.code);
            };
            if (video.error) setTimeout(video.onerror, 0);
        }

        function play() {
            var video = frame;

            if (!video) return;

            var asked = video.play();

            // Без единого нажатия браузер звук не даст: тогда ролик идёт без него и просит нажать OK
            if (asked && asked.catch) asked.catch(function (error) {
                if (frame !== video || error.name !== 'NotAllowedError' || video.muted) return;

                write(parts.trouble, t('tap'));
                root.classList.add('lny--mute');
                video.muted = true;
                play();
            });
        }

        function loadStills() {
            var size = Math.max(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1) > 1000 ? 'w1280' : 'w780';

            parts.stills = el('div', 'lny__stills', root);
            stills = LINES.map(function (line) {
                var image = el('img', 'lny__still', parts.stills);

                image.onload = function () {
                    image.loaded = true;
                };
                image.src = Lampa.TMDB.image('t/p/' + size + '/' + line[5] + '.jpg');

                return image;
            });
        }

        /** Кадр держится до следующей реплики. Не загрузился, остаётся прежний */
        function showStill(time) {
            var current = null;

            stills.forEach(function (image, index) {
                if (image.loaded && (!current || time >= LINES[index][0])) current = image;
            });
            if (!current) return;

            root.classList.add('lny--frames');
            stills.forEach(function (image) {
                image.classList.toggle('lny__still--on', image === current);
            });
        }

        function start() {
            if (parts.card) root.removeChild(parts.card);
            parts.card = null;
            root.classList.add('lny--full');
            stage = 'wait';

            hushLampa();
            if (!parts.screen) loadClip();
            el('div', 'lny__shade', root);
            parts.count = el('div', 'lny__count', root);
            parts.trouble = el('div', 'lny__trouble', root);
            parts.corner = el('div', 'lny__corner', root);
            parts.line = el('div', 'lny__line', root);
            root.addEventListener('click', loud);

            takeRemote({ left: loud, right: loud, up: loud, down: loud, enter: loud });
            tick();
        }

        function loud() {
            if (!frame || !root.classList.contains('lny--mute')) return;

            root.classList.remove('lny--mute');
            write(parts.trouble, '');
            frame.muted = false;
        }

        /** Ставит на паузу фильм и ролики других плагинов, чтобы звук не смешивался */
        function hushLampa() {
            [].forEach.call(document.querySelectorAll('video'), function (video) {
                if (video.paused || root.contains(video)) return;

                video.pause();
                films.push(video);
            });
            [].forEach.call(document.querySelectorAll('iframe[src*="youtube"]'), function (other) {
                other.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
            });
        }

        /** Ролик не открылся: поздравляют кадры из фильмов. Причину видно в настройках */
        function fail(code) {
            dropFrame();
            root.classList.remove('lny--mute');
            write(parts.trouble, '');
            Lampa.Storage.set(ID + '_video', String(code || 'network'));
            loadStills();
            if (parts.card) root.appendChild(parts.card);
        }

        function dropFrame() {
            if (!frame) return;

            var old = frame;

            frame = null;
            old.pause();
            old.removeAttribute('src');
            old.load();
            old.parentNode.removeChild(old);
            root.classList.remove('lny--play');
        }

        /** Сколько секунд ролика должно было пройти к этой минуте */
        function position() {
            return (LENGTH - (midnight - now())) / 1000;
        }

        /** Ролик согласился поздно или долго грузился: догоняем, чтобы полночь совпала с концом */
        function tune() {
            if (!frame || !root) return;

            root.classList.add('lny--play');
            if (tuned) return;

            tuned = true;
            Lampa.Storage.set(ID + '_video', 'ok');
            if (position() - frame.currentTime > 1) frame.currentTime = position() + 0.3;
        }

        function lineAt(time) {
            var lang = { ru: 2, uk: 3 }[Lampa.Storage.field('language')] || 4;
            var line = first(LINES, function (item) {
                return time >= item[0] && time < item[1];
            });

            return line ? line[lang] : '';
        }

        function write(node, text) {
            if (node && node.textContent !== text) node.textContent = text;
        }

        /** Экран Lampa, который догрузился под нами, забирает пульт. Возвращаем, а потом отдадим ему */
        function holdRemote() {
            var name = Lampa.Controller.enabled().name;

            if (name === ID) return;

            before = name;
            if (stage !== 'offer') hushLampa();
            Lampa.Controller.toggle(ID);
        }

        function tick() {
            holdRemote();

            var left = midnight - now();

            // Проверка не должна помешать настоящему показу
            if (practice && nextYear() - now() <= LENGTH + 3000) return close();

            if (stage === 'ask') {
                // Не ответили: уходим, перед самым роликом напомним ещё раз
                if (left <= LENGTH + OFFER || askedAt && Date.now() - askedAt > ANSWER) close();
                return;
            }

            // Часы перевели, пока мы были на экране
            if (stage !== 'finale' && (left > LENGTH + OFFER + 5000 || left < -GREET - FINALE)) return close();

            var seconds = Math.max(0, Math.ceil(left / 1000));

            if (stage === 'offer') {
                if (left <= LENGTH) return start();

                return write(parts.about, t('soon').replace('%', Math.ceil((left - LENGTH) / 1000)));
            }

            if (stage === 'finale') {
                if (Date.now() - finaleAt > FINALE) close();
                return;
            }

            if (left <= 0) {
                if (!practice) setPlan('');

                return finale();
            }

            if (stage === 'wait' && left <= LENGTH) {
                stage = 'video';
                playedAt = Date.now();
                if (frame && position() > 1) frame.currentTime = position();
                play();
            }
            if (stage === 'video' && frame && !tuned && Date.now() - playedAt > PATIENCE) fail('timeout');

            write(parts.count, String(seconds));
            write(parts.corner, String(seconds));

            if (stills.length) showStill(position());
            write(parts.line, frame && root.classList.contains('lny--play') ? lineAt(frame.currentTime) : stills.length ? lineAt(position()) : '');
        }

        // ---------------------------------------------------------- Заставка

        function finale() {
            stage = 'finale';
            finaleAt = Date.now();
            dropFrame();
            root.innerHTML = '';
            root.classList.add('lny--full');
            parts = {};

            var canvas = el('canvas', 'lny__sky', root);
            var words = el('div', 'lny__words', root);

            el('div', 'lny__year', words).textContent = newYear();
            el('div', 'lny__wish', words).textContent = t('wish');

            root.addEventListener('click', close);
            takeRemote({ left: close, right: close, up: close, down: close, enter: close });
            fireworks(canvas);
        }

        function fireworks(canvas) {
            var pen = canvas.getContext('2d');
            var colors = ['#ffd36b', '#ff6b6b', '#7be0ff', '#b8ff9c', '#ffffff', '#ffa94d'];
            // Телевизору хватит и половины точек
            var scale = Math.min(1, 1280 / window.innerWidth);
            var width = canvas.width = Math.round(window.innerWidth * scale);
            var height = canvas.height = Math.round(window.innerHeight * scale);
            var unit = Math.min(width, height) / 720;
            var sparks = [];
            var snow = [];
            var last = 0;
            var burstAt = 0;

            for (var i = 0; i < 70; i++) {
                snow.push({ x: Math.random() * width, y: Math.random() * height, size: (1 + Math.random() * 2) * unit, speed: (25 + Math.random() * 45) * unit, sway: Math.random() * 6 });
            }

            function burst() {
                var x = width * (0.12 + Math.random() * 0.76);
                var y = height * (0.12 + Math.random() * 0.4);
                var color = colors[Math.floor(Math.random() * colors.length)];
                var power = (150 + Math.random() * 130) * unit;

                for (var n = 0; n < 60 && sparks.length < 360; n++) {
                    var angle = Math.PI * 2 * n / 60;
                    var speed = power * (0.45 + Math.random() * 0.55);

                    sparks.push({ x: x, y: y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, life: 1, fade: 0.5 + Math.random() * 0.35, color: color });
                }
            }

            function draw(time) {
                if (stage !== 'finale') return;

                sky = requestAnimationFrame(draw);
                if (time - last < 30) return;

                var step = Math.min(0.1, (time - last) / 1000);

                last = time;
                if (time > burstAt) {
                    burst();
                    burstAt = time + 450 + Math.random() * 650;
                }

                // Старый кадр гасим не до конца, от этого у искр хвосты
                pen.globalAlpha = 1;
                pen.globalCompositeOperation = 'destination-out';
                pen.fillStyle = 'rgba(0,0,0,.2)';
                pen.fillRect(0, 0, width, height);
                pen.globalCompositeOperation = 'source-over';

                sparks = sparks.filter(function (spark) {
                    spark.life -= spark.fade * step;
                    if (spark.life <= 0) return false;

                    spark.dx *= 1 - 1.1 * step;
                    spark.dy = spark.dy * (1 - 1.1 * step) + 75 * unit * step;
                    spark.x += spark.dx * step;
                    spark.y += spark.dy * step;
                    pen.globalAlpha = spark.life;
                    pen.fillStyle = spark.color;
                    pen.fillRect(spark.x, spark.y, 3 * unit, 3 * unit);

                    return true;
                });

                pen.globalAlpha = 0.55;
                pen.fillStyle = '#fff';
                snow.forEach(function (flake) {
                    flake.y += flake.speed * step;
                    if (flake.y > height) {
                        flake.y = -5;
                        flake.x = Math.random() * width;
                    }
                    pen.beginPath();
                    pen.arc(flake.x + Math.sin(time / 1300 + flake.sway) * 10 * unit, flake.y, flake.size, 0, Math.PI * 2);
                    pen.fill();
                });
            }

            sky = requestAnimationFrame(draw);
        }

        return {
            init: function () {
                setInterval(watch, 1000);
                watch();
            },

            /** Показать сейчас всё, как будет 31 декабря */
            show: showNow,

            status: status
        };
    })();

    function addTexts() {
        var texts = {
            title: ['Встретим Новый год вместе с героями кино?', 'Зустрінемо Новий рік разом із героями кіно?', 'See in the New Year with movie heroes?'],
            soon: ['Ролик включится сам через % с и закончится ровно в полночь', 'Ролик увімкнеться сам через % с і закінчиться рівно опівночі', 'The clip starts by itself in % s and ends right at midnight'],
            tap: ['Нажмите OK, чтобы включить звук', 'Натисніть OK, щоб увімкнути звук', 'Press OK to turn the sound on'],
            status: ['Время в Lampa: %1. До ролика: %2 дн. %3 ч %4 мин', 'Час у Lampa: %1. До ролика: %2 дн. %3 год %4 хв', 'Time in Lampa: %1. Until the clip: %2 d %3 h %4 min'],
            later: ['Смотреть в 23:59:22', 'Дивитися о 23:59:22', 'Watch at 23:59:22'],
            later_date: ['Смотреть 31 декабря в 23:59:22', 'Дивитися 31 грудня о 23:59:22', 'Watch on December 31 at 23:59:22'],
            choose: ['Ролик закончится ровно в полночь. Lampa должна быть открыта', 'Ролик закінчиться рівно опівночі. Lampa має бути відкрита', 'The clip ends right at midnight. Keep Lampa open'],
            planned: ['Ролик включится сам 31 декабря в 23:59:22. Lampa должна быть открыта', 'Ролик увімкнеться сам 31 грудня о 23:59:22. Lampa має бути відкрита', 'The clip starts by itself on December 31 at 23:59:22. Keep Lampa open'],
            cancel: ['Отменить показ', 'Скасувати показ', 'Cancel it'],
            close: ['Закрыть', 'Закрити', 'Close'],
            yes: ['Смотреть', 'Дивитися', 'Watch'],
            no: ['Не надо', 'Не треба', 'No, thanks'],
            wish: ['С Новым годом!', 'З Новим роком!', 'Happy New Year!'],
            set_on: ['Новогодний ролик', 'Новорічний ролик', 'New Year clip'],
            set_about: ['Ролик включится сам в 23:59:22', 'Ролик увімкнеться сам о 23:59:22', 'The clip starts by itself at 23:59:22'],
            set_show: ['Проверить: показать сейчас', 'Перевірити: показати зараз', 'Test: show it now'],
            set_version: ['Версия ' + VERSION, 'Версія ' + VERSION, 'Version ' + VERSION],
            hello: ['Новогодний ролик работает. Таймер внизу слева', 'Новорічний ролик працює. Таймер унизу ліворуч', 'The New Year clip is on. The timer is at the bottom left'],
            set_timer: ['Мини-таймер', 'Міні-таймер', 'Mini timer'],
            set_timer_about: ['Отсчёт до Нового года в углу экрана с 20 декабря по 7 января', 'Відлік до Нового року в кутку екрана з 20 грудня до 7 січня', 'Countdown to the New Year in the corner, December 20 to January 7'],
            set_video: ['Видео', 'Відео', 'Video'],
            set_offer: ['Предлагать 31 декабря', 'Пропонувати 31 грудня', 'Offer on December 31']
        };
        var words = {};

        Object.keys(texts).forEach(function (key) {
            words[ID + '_' + key] = { ru: texts[key][0], uk: texts[key][1], en: texts[key][2] };
        });

        Lampa.Lang.add(words);
    }

    function addStyles() {
        var fullSize = 'position:absolute;left:0;top:0;width:100%;height:100%;';

        el('style', '', document.head).textContent = [
            // На телевизоре картинка 4:3 занимает весь экран, на телефоне стоймя видна целиком
            '.lny__video{' + fullSize + 'object-fit:cover;object-position:50% 35%}',
            '.lny-timer{position:fixed;left:1em;bottom:7.6em;z-index:45;padding:.45em .8em;border-radius:2em;font-size:1.2em;font-weight:600;line-height:1.2;color:#fff;background:#142033;cursor:pointer}',
            '.lny{position:fixed;left:0;top:0;width:100%;height:100%;z-index:20000;overflow:hidden;color:#fff;line-height:1.3;text-align:center;background:rgba(0,0,0,.6)}',
            '.lny--full{background:#07101f}',
            '.lny__card{position:absolute;left:50%;bottom:12%;width:90%;max-width:36em;padding:1.8em 2em;border-radius:1.2em;background:#142033;box-sizing:border-box;-webkit-transform:translateX(-50%);transform:translateX(-50%)}',
            '.lny__title{font-size:1.7em;font-weight:600}',
            '.lny__about{margin-top:.6em;font-size:1.2em;opacity:.75}',
            '.lny__row{margin-top:1.4em}',
            '.lny__button{display:inline-block;margin:.2em .4em;padding:.6em 1.5em;border-radius:.7em;font-size:1.3em;background:rgba(255,255,255,.12);cursor:pointer}',
            '.lny__button--on{background:#fff;color:#142033}',
            '.lny__count{position:absolute;left:0;top:50%;width:100%;font-size:14em;font-weight:700;line-height:1;-webkit-transform:translateY(-50%);transform:translateY(-50%)}',
            // Совсем прозрачный плеер браузер может не рисовать и потом, когда он уже играет. Поэтому прячем его шторкой
            '.lny__screen{' + fullSize + 'opacity:.01;pointer-events:none}',
            '.lny--full .lny__screen{opacity:1}',
            '.lny__shade{' + fullSize + 'background:#07101f}',
            '.lny--play .lny__shade{visibility:hidden}',
            '.lny--play .lny__count{visibility:hidden}',
            '.lny--mute .lny__trouble{z-index:2;top:auto;bottom:20%;font-size:2em;opacity:1;text-shadow:0 0 .3em #000}',
            '.lny__corner{position:absolute;z-index:2;-webkit-transform:translateZ(0);transform:translateZ(0);right:1em;top:.8em;font-size:2.4em;font-weight:700;text-shadow:0 0 .3em #000;visibility:hidden}',
            '.lny--play .lny__corner{visibility:visible}',
            '.lny__line{position:absolute;z-index:2;-webkit-transform:translateZ(0);transform:translateZ(0);left:5%;bottom:7%;width:90%;font-size:2.6em;font-weight:600;text-shadow:0 0 .15em #000,0 .05em .3em #000}',
            '.lny--frames .lny__shade,.lny--frames .lny__count{visibility:hidden}',
            '.lny--frames .lny__corner{visibility:visible}',
            '.lny__stills{' + fullSize + 'overflow:hidden;visibility:hidden;pointer-events:none}',
            '.lny--frames .lny__stills{visibility:visible}',
            '.lny__still{' + fullSize + 'object-fit:cover;object-position:50% 30%;opacity:0;-webkit-transition:opacity .5s,-webkit-transform 6s linear;transition:opacity .5s,transform 6s linear}',
            '.lny__still--on{opacity:1;-webkit-transform:scale(1.1);transform:scale(1.1)}',
            '@media (orientation:portrait){.lny__video{object-fit:contain;object-position:50% 50%}.lny__stills{top:28%;height:44%}.lny__line{bottom:16%}}',
            '.lny__trouble{position:absolute;z-index:2;left:5%;top:5%;width:90%;font-size:1.4em;opacity:.7}',
            '.lny__sky{' + fullSize + '}',
            '.lny__words{position:absolute;left:0;top:50%;width:100%;-webkit-transform:translateY(-50%);transform:translateY(-50%);text-shadow:0 0 .3em #07101f}',
            '.lny__year{font-size:12em;font-weight:800;line-height:1;color:#ffd36b}',
            '.lny__wish{margin-top:.3em;font-size:4em;font-weight:600}'
        ].join('\n');
    }

    function addSettings() {
        Lampa.SettingsApi.addComponent({ component: ID, name: t('set_on'), icon: ICON });
        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_on', type: 'trigger', 'default': true },
            field: { name: t('set_offer'), description: t('set_about') }
        });
        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_timer', type: 'trigger', 'default': true },
            field: { name: t('set_timer'), description: t('set_timer_about') }
        });
        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_show', type: 'button' },
            field: { name: t('set_show'), description: ' ' },
            onRender: function (item) {
                item.find('.settings-param__descr').text(Party.status() + '. ' + t('set_version') + '. ' + t('set_video') + ': ' + Lampa.Storage.get(ID + '_video', '-'));
            },
            onChange: function () {
                Party.show();
            }
        });
    }

    /** Один раз после установки или обновления: сразу видно, что плагин загрузился */
    function hello() {
        if (Lampa.Storage.get(ID + '_seen', '') === VERSION) return;

        Lampa.Storage.set(ID + '_seen', VERSION);
        Lampa.Noty.show('🎄 ' + t('hello'));
    }

    function init() {
        addTexts();
        addStyles();
        try {
            addSettings();
        } catch (error) {
            // Без раздела настроек ролик всё равно должен включиться
            console.log('newyear', error);
        }
        Party.init();
        hello();
    }

    if (window.appready) init();
    else {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }
})();
