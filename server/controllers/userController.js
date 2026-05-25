import prisma from '../config/prisma.js';

const getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users' });
    }
};

const getUser = async (req, res) => {
    try {
        // IDOR Prevention: Users can fetch their own details. ADMIN can fetch any user.
        if (req.user.role !== 'ADMIN' && req.user.userId !== req.params.id) {
            return res.status(403).json({ message: 'Access denied: Cannot access other users' });
        }

        const user = await prisma.user.findUnique({
            where: { id: req.params.id },
            select: { id: true, name: true, email: true, role: true, createdAt: true, phone: true, company: true }
        });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user' });
    }
};

const updateUser = async (req, res) => {
    try {
        const { name, phone, company, role } = req.body;
        
        // Privilege Escalation / IDOR Prevention:
        // 1. A user can only update their own profile unless they are an ADMIN.
        if (req.user.role !== 'ADMIN' && req.user.userId !== req.params.id) {
            return res.status(403).json({ message: 'Access denied: Cannot update other users' });
        }
        
        // 2. A non-admin cannot escalate their own role or promote anyone else to ADMIN.
        if (role && req.user.role !== 'ADMIN') {
            const currentUser = await prisma.user.findUnique({ where: { id: req.params.id } });
            if (currentUser && currentUser.role !== role.toUpperCase()) {
                return res.status(403).json({ message: 'Access denied: Cannot change roles' });
            }
        }

        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { name, phone, company, role: role ? role.toUpperCase() : undefined },
            select: { id: true, name: true, email: true, role: true }
        });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error updating user' });
    }
};

const deleteUser = async (req, res) => {
    try {
        // IDOR Prevention: Users can delete their own account. ADMIN can delete any account.
        if (req.user.role !== 'ADMIN' && req.user.userId !== req.params.id) {
            return res.status(403).json({ message: 'Access denied: Cannot delete other users' });
        }

        await prisma.user.delete({ where: { id: req.params.id } });
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user' });
    }
};

export { getUsers, getUser, updateUser, deleteUser };
