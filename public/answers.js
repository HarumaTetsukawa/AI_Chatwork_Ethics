const mockAnswerPrefix = 'unread-answer:';

function saveMockAnswer(text, choice) {
    const createdAt = Date.now();
    const id = crypto.randomUUID?.() ?? createdAt + '-' + Math.random().toString(36).slice(2);
    localStorage.setItem(mockAnswerPrefix + id, JSON.stringify({ text, choice, createdAt }));
}

function listMockAnswers() {
    const previous = JSON.parse(localStorage.getItem('answers') ?? '[]');
    const answers = Array.isArray(previous)
        ? previous.filter(answer => answer && typeof answer.text === 'string')
            .map((answer, index) => ({
                ...answer, id: 'legacy:' + index, createdAt: Date.parse(answer.created_at) || 0
            }))
        : [];
    for (let i = 0; i < localStorage.length; i++) {
        const id = localStorage.key(i);
        if (id?.startsWith(mockAnswerPrefix)) {
            const answer = JSON.parse(localStorage.getItem(id));
            if (answer && typeof answer.text === 'string') answers.push({ ...answer, id });
        }
    }
    return answers.sort((first, second) => first.createdAt - second.createdAt);
}
