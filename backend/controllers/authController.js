const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const login = async (req, res) => {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const user = await User.findByEmail(email);
        if (!user) {
            console.log(`Login attempt failed: User not found - ${email}`);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            console.log(`Login attempt failed: Invalid password - ${email}`);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate Token
        const payload = {
            id: user.id,
            role: user.role,
            name: user.name
        };

        const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
        const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

        if (!process.env.JWT_SECRET) {
            console.warn('⚠️  WARNING: JWT_SECRET not set in environment variables. Using default (not secure for production!)');
        }

        const token = jwt.sign(payload, jwtSecret, {
            expiresIn: jwtExpiresIn
        });

        // Update activity on login
        await User.updateLastActivity(user.id);

        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Login failed' });
    }
};

const logout = (req, res) => {
    // Stateless JWT: Client handles logout by discarding token.
    // Optionally, we could blacklist, but prompt just says "force logout (invalidate token)" which usually implies inactivity check on server.
    res.json({ message: 'Logged out successfully' });
};

const me = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Don't separate sensitive data manually, just pick what we need
        const { password_hash, ...userData } = user;
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;
        const userId = req.user.id;

        // Validate input
        if (!name && !email) {
            return res.status(400).json({ error: 'At least one field (name or email) is required' });
        }

        // Check if email is being changed and if it already exists
        if (email) {
            const existingUser = await User.findByEmail(email);
            if (existingUser && existingUser.id !== userId) {
                return res.status(400).json({ error: 'Email already exists' });
            }
        }

        // Update profile
        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;

        await User.updateProfile(userId, updateData);

        // Fetch updated user
        const updatedUser = await User.findById(userId);
        const { password_hash, ...userData } = updatedUser;

        res.json({ message: 'Profile updated successfully', user: userData });
    } catch (error) {
        console.error('Profile update error:', error);
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current password and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'New password must be at least 6 characters long' });
        }

        // Get user and verify current password
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }

        // Hash new password
        const newPasswordHash = await bcrypt.hash(newPassword, 10);

        // Update password
        await User.changePassword(userId, newPasswordHash);

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
};

const updateProfilePicture = async (req, res) => {
    try {
        const userId = req.user.id;
        
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Save file path (relative to uploads directory)
        const profilePicturePath = `/uploads/profile/${req.file.filename}`;

        await User.updateProfilePicture(userId, profilePicturePath);

        // Fetch updated user
        const updatedUser = await User.findById(userId);
        const { password_hash, ...userData } = updatedUser;

        res.json({ 
            message: 'Profile picture updated successfully', 
            user: userData,
            profilePicture: profilePicturePath
        });
    } catch (error) {
        console.error('Profile picture update error:', error);
        res.status(500).json({ error: 'Failed to update profile picture' });
    }
};

module.exports = {
    login,
    logout,
    me,
    updateProfile,
    changePassword,
    updateProfilePicture
};
