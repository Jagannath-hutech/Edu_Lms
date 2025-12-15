import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { 
    HiOutlineUser, 
    HiOutlineMail, 
    HiOutlineShieldCheck, 
    HiOutlinePencil,
    HiOutlineX,
    HiOutlineCheck,
    HiOutlineLockClosed,
    HiOutlineCamera,
    HiOutlineEye,
    HiOutlineEyeOff
} from 'react-icons/hi';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null); // 'name', 'email', 'password', or null
    const [uploading, setUploading] = useState(false);
    const [toast, setToast] = useState(null);
    
    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };
    
    // Form states
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
    const [preview, setPreview] = useState(null);
    
    // Validation errors
    const [errors, setErrors] = useState({
        name: '',
        email: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    
    // Password visibility states
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await authAPI.me();
            setProfile(res.data);
            setName(res.data.name || '');
            setEmail(res.data.email || '');
            if (res.data.profile_picture) {
                setPreview(`http://localhost:3000${res.data.profile_picture}`);
            }
        } catch (err) {
            console.error(err);
            showToast('Failed to load profile', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (field) => {
        setEditing(field);
        if (field === 'name') {
            setName(profile.name);
        } else if (field === 'email') {
            setEmail(profile.email);
        } else if (field === 'password') {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setShowCurrentPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);
        }
    };

    const handleCancel = () => {
        setEditing(null);
        setName(profile.name);
        setEmail(profile.email);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        setErrors({ name: '', email: '', currentPassword: '', newPassword: '', confirmPassword: '' });
    };

    const validateName = () => {
        const trimmedName = name.trim();
        if (!trimmedName) {
            setErrors({ ...errors, name: 'Name is required' });
            return false;
        }
        if (trimmedName.length < 2) {
            setErrors({ ...errors, name: 'Name must be at least 2 characters' });
            return false;
        }
        if (trimmedName.length > 100) {
            setErrors({ ...errors, name: 'Name must be less than 100 characters' });
            return false;
        }
        if (!/^[a-zA-Z\s.'-]+$/.test(trimmedName)) {
            setErrors({ ...errors, name: 'Name can only contain letters, spaces, and basic punctuation' });
            return false;
        }
        setErrors({ ...errors, name: '' });
        return true;
    };

    const handleSaveName = async () => {
        if (!validateName()) {
            return;
        }
        try {
            const res = await authAPI.updateProfile({ name: name.trim() });
            setProfile(res.data.user);
            updateUser(res.data.user);
            setEditing(null);
            setErrors({ ...errors, name: '' });
            showToast('Name updated successfully', 'success');
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to update name', 'error');
        }
    };

    const validateEmail = () => {
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            setErrors({ ...errors, email: 'Email is required' });
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
            setErrors({ ...errors, email: 'Please enter a valid email address' });
            return false;
        }
        if (trimmedEmail.length > 255) {
            setErrors({ ...errors, email: 'Email must be less than 255 characters' });
            return false;
        }
        setErrors({ ...errors, email: '' });
        return true;
    };

    const handleSaveEmail = async () => {
        if (!validateEmail()) {
            return;
        }
        try {
            const res = await authAPI.updateProfile({ email: email.trim() });
            setProfile(res.data.user);
            updateUser(res.data.user);
            setEditing(null);
            setErrors({ ...errors, email: '' });
            showToast('Email updated successfully', 'success');
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to update email', 'error');
        }
    };

    const validatePassword = () => {
        const newPasswordErrors = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        };
        let isValid = true;

        if (!currentPassword) {
            newPasswordErrors.currentPassword = 'Current password is required';
            isValid = false;
        }

        if (!newPassword) {
            newPasswordErrors.newPassword = 'New password is required';
            isValid = false;
        } else if (newPassword.length < 6) {
            newPasswordErrors.newPassword = 'New password must be at least 6 characters long';
            isValid = false;
        } else if (newPassword.length > 128) {
            newPasswordErrors.newPassword = 'New password must be less than 128 characters';
            isValid = false;
        }

        if (!confirmPassword) {
            newPasswordErrors.confirmPassword = 'Please confirm your new password';
            isValid = false;
        } else if (newPassword && newPassword !== confirmPassword) {
            newPasswordErrors.confirmPassword = 'New passwords do not match';
            isValid = false;
        }

        setErrors({ ...errors, ...newPasswordErrors });
        return isValid;
    };

    const handleChangePassword = async () => {
        if (!validatePassword()) {
            return;
        }
        try {
            await authAPI.changePassword({ currentPassword, newPassword });
            setEditing(null);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setShowCurrentPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);
            setErrors({ ...errors, currentPassword: '', newPassword: '', confirmPassword: '' });
            showToast('Password changed successfully', 'success');
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to change password', 'error');
        }
    };

    const handleProfilePictureChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showToast('Image size must be less than 5MB', 'error');
                return;
            }
            setProfilePicture(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUploadProfilePicture = async () => {
        if (!profilePicture) {
            showToast('Please select an image', 'error');
            return;
        }
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('profilePicture', profilePicture);
            const res = await authAPI.updateProfilePicture(formData);
            setProfile(res.data.user);
            updateUser(res.data.user);
            setProfilePicture(null);
            showToast('Profile picture updated successfully', 'success');
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to upload profile picture', 'error');
        } finally {
            setUploading(false);
        }
    };

    const getProfilePictureUrl = () => {
        if (preview) return preview;
        if (profile?.profile_picture) {
            return `http://localhost:3000${profile.profile_picture}`;
        }
        return null;
    };

    const getInitials = () => {
        if (profile?.name) {
            return profile.name.charAt(0).toUpperCase();
        }
        return 'U';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
                            toast.type === 'success' 
                                ? 'bg-green-600 text-white' 
                                : 'bg-red-600 text-white'
                        }`}
                    >
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>

            <div>
                <h1 className="text-3xl font-bold text-white">Profile</h1>
                <p className="text-indigo-300 mt-1">Manage your account information</p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-8 border border-white/10"
            >
                {/* Profile Picture Section */}
                <div className="flex flex-col items-center mb-8">
                    <div className="relative group">
                        <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-5xl text-white font-bold border-4 border-indigo-400/50">
                            {getProfilePictureUrl() ? (
                                <img
                                    src={getProfilePictureUrl()}
                                    alt={profile?.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                getInitials()
                            )}
                        </div>
                        <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-700 p-3 rounded-full cursor-pointer transition-all shadow-lg">
                            <HiOutlineCamera className="w-5 h-5 text-white" />
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleProfilePictureChange}
                                className="hidden"
                            />
                        </label>
                    </div>
                    {profilePicture && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 flex gap-2"
                        >
                            <button
                                onClick={handleUploadProfilePicture}
                                disabled={uploading}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
                            >
                                {uploading ? (
                                    <>
                                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <HiOutlineCheck className="w-4 h-4" />
                                        Save Picture
                                    </>
                                )}
                            </button>
                            <button
                                onClick={() => {
                                    setProfilePicture(null);
                                    setPreview(profile?.profile_picture ? `http://localhost:3000${profile.profile_picture}` : null);
                                }}
                                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-all flex items-center gap-2"
                            >
                                <HiOutlineX className="w-4 h-4" />
                                Cancel
                            </button>
                        </motion.div>
                    )}
                    <h2 className="text-2xl font-bold text-white mt-4">{profile?.name}</h2>
                    <span className="px-4 py-1 mt-2 rounded-full bg-indigo-500/20 text-indigo-300 text-sm capitalize">
                        {profile?.role?.replace('-', ' ')}
                    </span>
                </div>

                {/* Profile Fields */}
                <div className="space-y-4">
                    {/* Name Field */}
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                                <HiOutlineUser className="w-6 h-6 text-indigo-400 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-indigo-300 text-sm">Full Name</p>
                                    {editing === 'name' ? (
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="mt-1 w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            autoFocus
                                        />
                                    ) : (
                                        <p className="text-white font-medium">{profile?.name}</p>
                                    )}
                                </div>
                            </div>
                            {editing === 'name' ? (
                                <div className="flex gap-2 ml-4">
                                    <button
                                        onClick={handleSaveName}
                                        className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all"
                                    >
                                        <HiOutlineCheck className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all"
                                    >
                                        <HiOutlineX className="w-5 h-5" />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleEdit('name')}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-all text-indigo-400 hover:text-indigo-300"
                                >
                                    <HiOutlinePencil className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Email Field */}
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                                <HiOutlineMail className="w-6 h-6 text-indigo-400 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-indigo-300 text-sm">Email Address</p>
                                    {editing === 'email' ? (
                                        <div className="w-full">
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => {
                                                    setEmail(e.target.value);
                                                    if (errors.email) {
                                                        setErrors({ ...errors, email: '' });
                                                    }
                                                }}
                                                className={`mt-1 w-full bg-white/10 border rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 ${
                                                    errors.email 
                                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                        : 'border-white/20 focus:border-indigo-500 focus:ring-indigo-500'
                                                }`}
                                                autoFocus
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-xs text-red-400">{errors.email}</p>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-white font-medium">{profile?.email}</p>
                                    )}
                                </div>
                            </div>
                            {editing === 'email' ? (
                                <div className="flex gap-2 ml-4">
                                    <button
                                        onClick={handleSaveEmail}
                                        className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all"
                                    >
                                        <HiOutlineCheck className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all"
                                    >
                                        <HiOutlineX className="w-5 h-5" />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleEdit('email')}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-all text-indigo-400 hover:text-indigo-300"
                                >
                                    <HiOutlinePencil className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Role Field (Read-only) */}
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="flex items-center gap-4">
                            <HiOutlineShieldCheck className="w-6 h-6 text-indigo-400" />
                            <div>
                                <p className="text-indigo-300 text-sm">Role</p>
                                <p className="text-white font-medium capitalize">{profile?.role?.replace('-', ' ')}</p>
                            </div>
                        </div>
                    </div>

                    {/* Password Change Section */}
                    <div className="p-4 bg-white/5 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4 flex-1">
                                <HiOutlineLockClosed className="w-6 h-6 text-indigo-400 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-indigo-300 text-sm">Password</p>
                                    <p className="text-white font-medium">••••••••</p>
                                </div>
                            </div>
                            {editing !== 'password' && (
                                <button
                                    onClick={() => handleEdit('password')}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-all text-indigo-400 hover:text-indigo-300"
                                    title="Edit password"
                                >
                                    <HiOutlinePencil className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                        <AnimatePresence>
                            {editing === 'password' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-3 pt-4 border-t border-white/10"
                                >
                                    <div>
                                        <label className="block text-indigo-300 text-sm mb-1">Current Password</label>
                                        <div className="relative">
                                            <input
                                                type={showCurrentPassword ? "text" : "password"}
                                                value={currentPassword}
                                                onChange={(e) => {
                                                    setCurrentPassword(e.target.value);
                                                    if (errors.currentPassword) {
                                                        setErrors({ ...errors, currentPassword: '' });
                                                    }
                                                }}
                                                className={`w-full bg-white/10 border rounded-lg px-3 py-2 pr-10 text-white focus:outline-none focus:ring-2 ${
                                                    errors.currentPassword 
                                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                        : 'border-white/20 focus:ring-indigo-500'
                                                }`}
                                                placeholder="Enter current password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-300 transition-colors"
                                            >
                                                {showCurrentPassword ? (
                                                    <HiOutlineEyeOff className="w-5 h-5" />
                                                ) : (
                                                    <HiOutlineEye className="w-5 h-5" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.currentPassword && (
                                            <p className="mt-1 text-xs text-red-400">{errors.currentPassword}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-indigo-300 text-sm mb-1">New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                value={newPassword}
                                                onChange={(e) => {
                                                    setNewPassword(e.target.value);
                                                    if (errors.newPassword) {
                                                        setErrors({ ...errors, newPassword: '' });
                                                    }
                                                    // Clear confirm password error if new password changes
                                                    if (errors.confirmPassword && e.target.value === confirmPassword) {
                                                        setErrors({ ...errors, newPassword: '', confirmPassword: '' });
                                                    }
                                                }}
                                                className={`w-full bg-white/10 border rounded-lg px-3 py-2 pr-10 text-white focus:outline-none focus:ring-2 ${
                                                    errors.newPassword 
                                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                        : 'border-white/20 focus:ring-indigo-500'
                                                }`}
                                                placeholder="Enter new password (min 6 characters)"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-300 transition-colors"
                                            >
                                                {showNewPassword ? (
                                                    <HiOutlineEyeOff className="w-5 h-5" />
                                                ) : (
                                                    <HiOutlineEye className="w-5 h-5" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.newPassword && (
                                            <p className="mt-1 text-xs text-red-400">{errors.newPassword}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-indigo-300 text-sm mb-1">Confirm New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => {
                                                    setConfirmPassword(e.target.value);
                                                    if (errors.confirmPassword) {
                                                        // Clear error if passwords match
                                                        if (e.target.value === newPassword) {
                                                            setErrors({ ...errors, confirmPassword: '' });
                                                        } else {
                                                            setErrors({ ...errors, confirmPassword: '' });
                                                        }
                                                    }
                                                }}
                                                onBlur={() => {
                                                    if (confirmPassword && newPassword && confirmPassword !== newPassword) {
                                                        setErrors({ ...errors, confirmPassword: 'New passwords do not match' });
                                                    }
                                                }}
                                                className={`w-full bg-white/10 border rounded-lg px-3 py-2 pr-10 text-white focus:outline-none focus:ring-2 ${
                                                    errors.confirmPassword 
                                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' 
                                                        : 'border-white/20 focus:ring-indigo-500'
                                                }`}
                                                placeholder="Confirm new password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-300 transition-colors"
                                            >
                                                {showConfirmPassword ? (
                                                    <HiOutlineEyeOff className="w-5 h-5" />
                                                ) : (
                                                    <HiOutlineEye className="w-5 h-5" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.confirmPassword && (
                                            <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>
                                        )}
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button
                                            onClick={handleChangePassword}
                                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all flex items-center gap-2"
                                        >
                                            <HiOutlineCheck className="w-4 h-4" />
                                            Save Password
                                        </button>
                                        <button
                                            onClick={handleCancel}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all flex items-center gap-2"
                                        >
                                            <HiOutlineX className="w-4 h-4" />
                                            Cancel
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Profile;
