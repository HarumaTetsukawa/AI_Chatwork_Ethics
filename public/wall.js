function wall(config) {
    const el = (tag, text, className) => {
        const node = document.createElement(tag);
        if (text != null) node.textContent = text;
        if (className) node.className = className;
        return node;
    };

    const board = el('main');
    board.id = 'wall';
    const heading = el('div', null, 'wall-heading');
    const connection = el('p', 'モックアップ · このブラウザの回答', 'wall-connection');
    connection.setAttribute('role', 'status');
    heading.append(el('p', config.title, 'wall-kicker'), el('h1', document.title), connection);

    const grid = el('div', null, 'wall-grid');
    const opinions = el('section', null, 'wall-opinions');
    const feed = el('ul', null, 'wall-feed');
    feed.setAttribute('aria-label', 'みんなの意見');
    feed.tabIndex = 0;
    const empty = el('p', '最初の意見を待っています。', 'wall-empty');
    empty.hidden = true;
    opinions.append(el('h2', 'みんなの意見'), empty, feed);

    const summary = el('section', null, 'wall-summary');
    const total = el('p', '', 'wall-total');
    summary.append(el('h2', '今日、どうする？'), total);
    const choices = config.choices.map(label => {
        const row = el('div', null, 'wall-choice');
        const caption = el('p', null, 'wall-caption');
        const count = el('span', '0人', 'wall-count');
        const track = el('div', null, 'wall-track');
        const bar = el('div', null, 'wall-fill');
        track.setAttribute('aria-hidden', 'true');
        caption.append(el('span', label), count);
        track.append(bar);
        row.append(caption, track);
        summary.append(row);
        return { count, bar };
    });
    grid.append(opinions, summary);
    board.append(heading, grid);
    document.body.append(board);

    const cards = new Map();
    let queued = [];
    let animating = false;
    let loaded = false;

    function showOpinion(answer, animate) {
        const card = el('li', answer.text, animate ? 'wall-card wall-new' : 'wall-card');
        feed.prepend(card);
        cards.set(answer.id, card);
        empty.hidden = true;
    }

    function showNext() {
        if (!queued.length) {
            animating = false;
            return;
        }
        animating = true;
        showOpinion(queued.shift(), true);
        setTimeout(showNext, 450);
    }

    function update(answers) {
        const counts = Array(choices.length).fill(0);
        const written = new Map();
        for (const answer of answers) {
            if (!Number.isInteger(answer.choice) || answer.choice < 0 || answer.choice >= counts.length) continue;
            counts[answer.choice]++;
            if (answer.text.trim()) written.set(answer.id, answer);
        }

        const responseCount = counts.reduce((sum, count) => sum + count, 0);
        total.textContent = '回答 ' + responseCount + ' 件';
        choices.forEach(({ count, bar }, index) => {
            count.textContent = counts[index] + '人';
            bar.style.width = (responseCount ? counts[index] / responseCount * 100 : 0) + '%';
        });

        for (const [id, card] of cards) {
            if (!written.has(id)) {
                card.remove();
                cards.delete(id);
            } else {
                const currentText = written.get(id).text;
                if (card.textContent !== currentText) card.textContent = currentText;
            }
        }
        queued = Array.from(written.values()).filter(answer => !cards.has(answer.id));
        if (!loaded) {
            queued.forEach(answer => showOpinion(answer, false));
            queued = [];
        } else if (!animating) {
            showNext();
        }
        empty.hidden = written.size > 0;
    }

    function refresh() {
        try {
            update(listMockAnswers());
            loaded = true;
            connection.textContent = 'モックアップ · このブラウザの回答';
            connection.dataset.state = 'live';
        } catch {
            connection.textContent = 'このブラウザの回答を読み込めませんでした。';
            connection.dataset.state = 'offline';
        }
    }

    refresh();
    window.addEventListener('storage', event => {
        if (event.key === null || event.key === 'answers' || event.key.startsWith(mockAnswerPrefix)) {
            refresh();
        }
    });
}

const loading = document.getElementById('wall-loading');
fetch('../public/script.json')
    .then(response => {
        if (!response.ok) throw new Error('Could not load exhibit script');
        return response.json();
    })
    .then(config => {
        wall(config);
        loading.remove();
    })
    .catch(() => {
        loading.textContent = '展示画面を読み込めませんでした。';
    });
