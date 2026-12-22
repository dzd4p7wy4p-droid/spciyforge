export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt, model, type = 'image', aspect_ratio, duration, resolution } = req.body;

  if (!prompt || !model) {
    return res.status(400).json({ error: 'Prompt and model are required' });
  }

  const apiKey = process.env.SPICY_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'SPICY_API_KEY not configured. Add it in Vercel Environment Variables.' });
  }

  try {
    const input = { prompt };
    if (aspect_ratio) input.aspect_ratio = aspect_ratio;
    if (duration) input.duration = Number(duration);
    if (resolution) input.resolution = resolution;

    const createRes = await fetch('https://api.spicyapi.ai/api/v1/jobs/createTask', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.randomUUID()
      },
      body: JSON.stringify({
        model,
        input
      })
    });

    const createData = await createRes.json();

    if (!createRes.ok || createData.code !== 200) {
      return res.status(createRes.status || 500).json({
        error: createData.msg || createData.error || 'Failed to create task',
        details: createData
      });
    }

    const taskId = createData.data?.taskId;
    if (!taskId) {
      return res.status(500).json({ error: 'No taskId returned', details: createData });
    }

    return res.status(200).json({ taskId });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error', details: error.message });
  }
}
