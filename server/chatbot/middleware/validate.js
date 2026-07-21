/**
 * Sanitize user input for safe processing.
 * Preserves meaningful punctuation and structure while removing dangerous content.
 */
function normalizeInput(text) {
    return text
        // Remove zero-width and invisible unicode characters
        .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
        // Remove control characters (except newlines)
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
        // Collapse multiple spaces/newlines into single space
        .replace(/\s+/g, ' ')
        .trim()
        // Limit length to prevent abuse
        .substring(0, 1000);
}

export function validateChatInput(req, res, next) {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message is required.' });
    }

    const trimmed = message.trim();
    if (trimmed.length === 0) {
        return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    if (trimmed.length > 2000) {
        return res.status(400).json({ error: 'Message is too long. Please keep it under 2000 characters.' });
    }

    req.cleanMessage = normalizeInput(trimmed);
    req.originalMessage = trimmed;
    req.chatHistory = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];
    next();
}
