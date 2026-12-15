function wall(config) {
    document.title = 'みんなが考える、理想的な別れ';
    $('app').hidden = true;

    const board = el('main');
    board.id = 'wall';
    const heading = el('div', null, 'wall-heading');
    const connection = el('p', '回答を読み込み中', 'wall-connection');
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
            counts[answer.choice]++;
            if (answer.text.trim()) written.set(answer.id, answer);
        }

        total.textContent = '回答 ' + answers.length + ' 件';
        choices.forEach(({ count, bar }, index) => {
            count.textContent = counts[index] + '人';
            bar.style.width = (answers.length ? counts[index] / answers.length * 100 : 0) + '%';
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

    async function refresh() {
        try {
            const response = await fetch('/api/answers', { cache: 'no-store' });
            if (!response.ok) throw new Error('Could not load answers');
            const { answers } = await response.json();
            update(answers);
            loaded = true;
            if (connection.dataset.state !== 'live') connection.textContent = 'ライブ更新中';
            connection.dataset.state = 'live';
        } catch {
            if (connection.dataset.state !== 'offline') {
                connection.textContent = loaded ? '再接続しています' : '回答に接続できません。再試行しています。';
                connection.dataset.state = 'offline';
            }
        } finally {
            setTimeout(refresh, 2000);
        }
    }

    refresh();
}
