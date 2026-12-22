export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { taskId } = req.query;
  if (!taskId) {
    return res.status(400).json({ error: 'taskId required' });
  }

  const apiKey = process.env.SPICY_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'SPICY_API_KEY not configured' });
  }

  try {
    const statusRes = await fetch(`https://api.spicyapi.ai/api/v1/jobs/recordInfo?taskId=${taskId}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });

    const data = await statusRes.json();

    if (!statusRes.ok) {
      return res.status(statusRes.status).json({ error: data.msg || 'Status check failed', details: data });
    }

    return res.status(200).json(data);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error', details: error.message });
  }
}
