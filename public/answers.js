async function saveAnswer(submission) {
    const response = await fetch('/api/answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission)
    });
    if (!response.ok) throw new Error('Could not save exhibit answer');
}

async function listAnswers() {
    const response = await fetch('/api/answers', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load exhibit answers');
    const { answers } = await response.json();
    return answers;
}
