const User = require('../models/userModel');

const inactivityMiddleware = async (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized', message: 'User not found' });
        }

        const lastActivity = new Date(user.last_activity_timestamp);
        const now = new Date();
        const diffMinutes = (now - lastActivity) / 1000 / 60;

        if (diffMinutes > 15) {
            return res.status(401).json({ error: 'Session Expired', message: 'Inactivity timeout' });
        }

        // Update last activity
        await User.updateLastActivity(req.user.id);
        next();
    } catch (error) {
        console.error('Inactivity Check Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = inactivityMiddleware;
