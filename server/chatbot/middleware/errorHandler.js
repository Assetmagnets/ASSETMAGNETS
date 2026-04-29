export function errorHandler(err, req, res, _next) {
    console.error(`\n❌ Error in ${req.method} ${req.path}:`);
    console.error(`   ${err.message}`);

    if (res.headersSent) return res.end();

    if (err.status === 429 || res.statusCode === 429) {
        return res.status(429).json({
            error: 'You\'re sending messages too fast. Please wait a moment and try again.',
        });
    }

    const statusCode = err.status || err.statusCode || 500;
    res.status(statusCode).json({
        error: 'Something went wrong. Please try again.',
    });
}
