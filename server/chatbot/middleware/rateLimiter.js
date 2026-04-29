import rateLimit from 'express-rate-limit';

export const chatRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
        res.status(429).json({
            error: 'You\'re sending messages too fast. Please wait a moment and try again.',
        });
    },
});

class GroqRateLimiter {
    constructor({ maxRequests = 15, windowMs = 60000 } = {}) {
        this.maxRequests = maxRequests;
        this.windowMs = windowMs;
        this.timestamps = [];
        this.queue = [];
        this.processing = false;
    }

    _cleanup() {
        const now = Date.now();
        this.timestamps = this.timestamps.filter(t => now - t < this.windowMs);
    }

    async acquire() {
        this._cleanup();
        if (this.timestamps.length < this.maxRequests) {
            this.timestamps.push(Date.now());
            return;
        }
        return new Promise(resolve => this.queue.push(resolve));
    }

    getStatus() {
        this._cleanup();
        return { used: this.timestamps.length, limit: this.maxRequests };
    }
}

export const groqLimiter = new GroqRateLimiter();
