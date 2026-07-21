export function errorHandler(err, req, res, _next) {
    console.error(`\n❌ Error in ${req.method} ${req.path}:`);
    console.error(`   ${err.message}`);

    if (res.headersSent) return res.end();

    if (err.status === 429 || res.statusCode === 429) {
        return res.status(429).json({
            error: 'You\'re sending messages too fast. Please wait a moment and try again.',
        });
    }

    // Handle specific error types with user-friendly messages
    if (err.message?.includes('API key')) {
        return res.status(503).json({
            error: 'The AI service is temporarily unavailable. Please try again later.',
        });
    }

    if (err.message?.includes('timeout') || err.code === 'ETIMEDOUT') {
        return res.status(504).json({
            error: 'The request took too long. Please try again with a shorter question.',
        });
    }

    if (err.message?.includes('model') || err.message?.includes('capacity')) {
        return res.status(503).json({
            error: 'Our AI is handling heavy traffic right now. Please try again in a few seconds.',
        });
    }

    const statusCode = err.status || err.statusCode || 500;
    res.status(statusCode).json({
        error: 'Something went wrong. Please try again.',
    });
}
