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

    /**
     * Process queued requests when capacity becomes available.
     */
    _processQueue() {
        if (this.processing || this.queue.length === 0) return;
        this.processing = true;

        const processNext = () => {
            this._cleanup();
            if (this.queue.length === 0) {
                this.processing = false;
                return;
            }
            if (this.timestamps.length < this.maxRequests) {
                this.timestamps.push(Date.now());
                const resolve = this.queue.shift();
                resolve();
                // Process more immediately if capacity allows
                processNext();
            } else {
                // Wait until the oldest request expires
                const waitTime = this.windowMs - (Date.now() - this.timestamps[0]) + 50;
                setTimeout(() => processNext(), Math.max(waitTime, 100));
            }
        };

        processNext();
    }

    async acquire() {
        this._cleanup();
        if (this.timestamps.length < this.maxRequests) {
            this.timestamps.push(Date.now());
            return;
        }
        return new Promise(resolve => {
            this.queue.push(resolve);
            this._processQueue();
        });
    }

    getStatus() {
        this._cleanup();
        return { used: this.timestamps.length, limit: this.maxRequests, queued: this.queue.length };
    }
}

export const groqLimiter = new GroqRateLimiter();
