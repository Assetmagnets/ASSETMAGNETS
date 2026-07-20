import jwt from 'jsonwebtoken';

const authenticateUser = (req, res, next) => {
    try {
        let token = req.cookies?.token;
        const authHeader = req.headers.authorization;
        
        console.log('🔥 authenticateUser middleware hit');

        if (!token && authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token missing'
            });
        }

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
