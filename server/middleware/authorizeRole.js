const authorizeRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const userRole = req.user.role.toUpperCase();
        const normalizedAllowedRoles = allowedRoles.map(role =>
            role.toUpperCase()
        );

        if (!normalizedAllowedRoles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to access this resource'
            });
        }

        next();
    };
};

export default authorizeRole;
