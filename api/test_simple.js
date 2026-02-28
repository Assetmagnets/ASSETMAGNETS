export default function handler(req, res) {
    res.status(200).json({ status: 'Simple API Working', message: 'Vercel is executing functions correctly' });
}
