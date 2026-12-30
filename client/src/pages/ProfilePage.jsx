import { useEffect, useState } from 'react';
import { Loader2, Lock, LogOut, Save, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { extractErrorMessage, extractFieldErrors } from '../services/api';
import { PageHeader } from '../components/PageHeader';
import { formatDate, getInitials } from '../utils/formatters';

export function ProfilePage() {
  const { user, updateUserState, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    targetRole: user?.targetRole || '',
    location: user?.location || '',
    bio: user?.bio || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      targetRole: user?.targetRole || '',
      location: user?.location || '',
      bio: user?.bio || '',
    });
  }, [user]);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (profileForm.name.trim().length < 2) {
      setProfileErrors({ name: 'Name must be at least 2 characters.' });
      return;
    }

    setSavingProfile(true);
    setProfileErrors({});
    try {
      const updated = await authService.updateProfile({
        name: profileForm.name.trim(),
        targetRole: profileForm.targetRole.trim(),
        location: profileForm.location.trim(),
        bio: profileForm.bio.trim(),
      });
      updateUserState(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setProfileErrors(extractFieldErrors(err));
      toast.error(extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!passwordForm.currentPassword) {
      nextErrors.currentPassword = 'Enter your current password.';
    }
    if (passwordForm.newPassword.length < 8) {
      nextErrors.newPassword = 'New password must be at least 8 characters.';
    } else if (!/[A-Za-z]/.test(passwordForm.newPassword) || !/[0-9]/.test(passwordForm.newPassword)) {
      nextErrors.newPassword = 'Must include at least one letter and one number.';
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      nextErrors.confirmNewPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setPasswordErrors(nextErrors);
      return;
    }

    setSavingPassword(true);
    setPasswordErrors({});
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      setPasswordErrors(extractFieldErrors(err));
      toast.error(extractErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  return (
    <div>
      <PageHeader
        title="Profile & Settings"
        description="Manage your account details and password security."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Account Overview Card */}
        <aside className="card h-fit p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700">
              {getInitials(user?.name)}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">{user?.name}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            {user?.targetRole ? (
              <span className="mt-2.5 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                {user.targetRole}
              </span>
            ) : null}
          </div>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <div className="flex items-center justify-between">
              <span>Location</span>
              <span className="font-medium text-slate-700">{user?.location || 'Not set'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Member since</span>
              <span className="font-medium text-slate-700">{formatDate(user?.createdAt)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="btn-secondary mt-6 w-full text-rose-600 hover:border-rose-200 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </aside>

        {/* Forms */}
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <User className="h-5 w-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">Personal Information</h2>
                <p className="text-xs text-slate-500">Keep your job search profile up to date.</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-name" className="label-text">
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={profileForm.name}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    className="input-field"
                  />
                  {profileErrors.name ? (
                    <p className="mt-1 text-xs text-rose-600">{profileErrors.name}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="profile-email" className="label-text">
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="input-field"
                  />
                </div>

                <div>
                  <label htmlFor="profile-role" className="label-text">
                    Target role
                  </label>
                  <input
                    id="profile-role"
                    type="text"
                    value={profileForm.targetRole}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, targetRole: event.target.value }))
                    }
                    placeholder="e.g. Software Developer Intern"
                    className="input-field"
                  />
                </div>

                <div>
                  <label htmlFor="profile-location" className="label-text">
                    Location
                  </label>
                  <input
                    id="profile-location"
                    type="text"
                    value={profileForm.location}
                    onChange={(event) =>
                      setProfileForm((prev) => ({ ...prev, location: event.target.value }))
                    }
                    placeholder="e.g. Bengaluru, India"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-bio" className="label-text">
                  Short bio
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={profileForm.bio}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, bio: event.target.value }))
                  }
                  placeholder="Brief summary of your skills, degree, or career goals..."
                  className="input-field resize-none"
                  maxLength={400}
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {profileForm.bio.length}/400
                </p>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={savingProfile} className="btn-primary">
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Profile
                </button>
              </div>
            </form>
          </section>

          <section className="card p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
                <p className="text-xs text-slate-500">
                  Use a strong password with at least 8 characters, letters, and numbers.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4" noValidate>
              <div>
                <label htmlFor="pw-current" className="label-text">
                  Current password
                </label>
                <input
                  id="pw-current"
                  type="password"
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm((prev) => ({ ...prev, currentPassword: event.target.value }))
                  }
                  className="input-field"
                />
                {passwordErrors.currentPassword ? (
                  <p className="mt-1 text-xs text-rose-600">{passwordErrors.currentPassword}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pw-new" className="label-text">
                    New password
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.newPassword}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({ ...prev, newPassword: event.target.value }))
                    }
                    className="input-field"
                  />
                  {passwordErrors.newPassword ? (
                    <p className="mt-1 text-xs text-rose-600">{passwordErrors.newPassword}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="pw-confirm" className="label-text">
                    Confirm new password
                  </label>
                  <input
                    id="pw-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.confirmNewPassword}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmNewPassword: event.target.value,
                      }))
                    }
                    className="input-field"
                  />
                  {passwordErrors.confirmNewPassword ? (
                    <p className="mt-1 text-xs text-rose-600">
                      {passwordErrors.confirmNewPassword}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={savingPassword} className="btn-primary">
                  {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Update Password
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
