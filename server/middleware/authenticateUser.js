import jwt from 'jsonwebtoken';

const authenticateUser = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        console.log('🔥 authenticateUser middleware hit');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token missing'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = {
            userId: decoded.userId,
            name: decoded.name,
            email: decoded.email,
            role: decoded.role?.toUpperCase(),
            isApproved: decoded.isApproved
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};

export default authenticateUser;
