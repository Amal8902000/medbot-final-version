// Get all conversations with messages
router.get('/', async (req, res) => {
  try {
    const [convs] = await db.query('SELECT * FROM conversations ORDER BY updated_at DESC');

    const result = [];
    for (const conv of convs) {
      const [msgs] = await db.query(
        'SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC',
        [conv.id]
      );

      result.push({
        ...conv,
        createdAt: conv.created_at,
        updatedAt: conv.updated_at,
        messages: msgs.map(m => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: m.timestamp
        }))
      });
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});
