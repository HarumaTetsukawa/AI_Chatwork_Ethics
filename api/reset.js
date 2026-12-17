const { createHash, timingSafeEqual } = require('node:crypto');

function digest(value) {
    return createHash('sha256').update(value).digest();
}

module.exports = async function reset(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'method_not_allowed' });
    }
    const { RESET_PASSWORD, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
    if (!RESET_PASSWORD || RESET_PASSWORD.trim().length < 16 || !SUPABASE_URL || !SUPABASE_SECRET_KEY) {
        return res.status(503).json({ error: 'reset_unavailable' });
    }
    if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
        return res.status(415).json({ error: 'json_required' });
    }
    let body;
    try {
        body = req.body;
    } catch {
        return res.status(400).json({ error: 'invalid_json' });
    }
    const { password, ids } = body || {};
    if (typeof password !== 'string' || !timingSafeEqual(digest(password), digest(RESET_PASSWORD))) {
        return res.status(403).json({ error: 'forbidden' });
    }
    if (!Array.isArray(ids) || !ids.length ||
        !ids.every(id => typeof id === 'string' && /^[1-9]\d{0,18}$/.test(id))) {
        return res.status(400).json({ error: 'invalid_ids' });
    }

    try {
        const response = await fetch(new URL('/rest/v1/rpc/delete_exhibit_answers', SUPABASE_URL), {
            method: 'POST',
            headers: { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ answer_ids: ids }),
            signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) {
            return res.status(502).json({ error: 'delete_failed' });
        }
        return res.status(200).json({ deleted: await response.json() });
    } catch {
        return res.status(502).json({ error: 'delete_failed' });
    }
};
