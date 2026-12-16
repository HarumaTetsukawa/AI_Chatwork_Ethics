const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

module.exports = async function answers(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        return res.status(405).json({ error: 'method_not_allowed' });
    }

    const writing = req.method === 'POST';
    let submission;
    if (writing) {
        if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
            return res.status(415).json({ error: 'json_required' });
        }

        let body;
        try {
            body = req.body;
        } catch {
            return res.status(400).json({ error: 'invalid_json' });
        }
        const { submissionId, text, choice } = body || {};
        if (typeof submissionId !== 'string' || !uuidPattern.test(submissionId) ||
            typeof text !== 'string' || text.length > 30 || text.includes('\0') ||
            !Number.isInteger(choice) || choice < 0 || choice > 2) {
            return res.status(400).json({ error: 'invalid_answer' });
        }
        submission = { submission_id: submissionId, text: text.trim(), choice };
    }

    const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
        return res.status(503).json({ error: 'answers_unavailable' });
    }

    const headers = { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json' };
    const resource = writing ? 'exhibit_answers?on_conflict=submission_id' : 'rpc/exhibit_wall_answers';
    if (writing) headers.Prefer = 'resolution=ignore-duplicates,return=minimal';

    try {
        const response = await fetch(new URL('/rest/v1/' + resource, SUPABASE_URL), {
            method: 'POST',
            headers,
            body: JSON.stringify(writing ? submission : {}),
            signal: AbortSignal.timeout(5000)
        });
        if (!response.ok) {
            console.error('Supabase answer request failed', response.status);
            return res.status(502).json({ error: 'answers_unavailable' });
        }
        if (writing) return res.status(201).json({ saved: true });
        return res.status(200).json({ answers: await response.json() });
    } catch (error) {
        console.error('Supabase answer request failed', error.name);
        return res.status(502).json({ error: 'answers_unavailable' });
    }
};
