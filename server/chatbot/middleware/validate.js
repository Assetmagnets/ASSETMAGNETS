function normalizeInput(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s?]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

export function validateChatInput(req, res, next) {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message is required.' });
    }
    req.cleanMessage = normalizeInput(message);
    req.originalMessage = message.trim();
    req.chatHistory = req.body.history || [];
    next();
}
