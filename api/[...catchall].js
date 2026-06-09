// Disable Vercel's default body parser so Express handles it with our custom 10mb limit
export const config = {
    api: {
        bodyParser: false,
    },
};

export default async function handler(req, res) {
    try {
        console.log('Incoming Request:', req.method, req.url);

        // Vercel strips the '/api' prefix, but our Express app defines routes with '/api/...'.
        // We strictly prepend it back to ensure routing matches.
        if (!req.url.startsWith('/api')) {
            req.url = '/api' + req.url;
        }

        console.log('Patched Request URL:', req.url);
        
        const module = await import('../server/index.js');
        const app = module.default;
        
        return app(req, res);
    } catch (error) {
        console.error("FATAL IMPORT ERROR:", error);
        res.status(500).json({
            success: false,
            error: "Function Invocation Failed to Load App",
            message: error.message,
            stack: error.stack
        });
    }
}

