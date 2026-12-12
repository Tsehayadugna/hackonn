import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_HACKATHONS } from '../data/mockHackathons';
import { INITIAL_CHALLENGES } from '../data/mockChallenges';
import { CURRENT_USER } from '../data/mockUser';
import { api } from '../services/api';

const HackathonContext = createContext(null);

export function HackathonProvider({ children }) {
  const [hackathons, setHackathons] = useState(INITIAL_HACKATHONS);
  const [challenges, setChallenges] = useState(INITIAL_CHALLENGES);
  const [user, setUser] = useState(CURRENT_USER);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [backendConnected, setBackendConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const isAuthenticated = Boolean(user?.id && user.id !== 'usr-guest');

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    const newToast = { id, type: 'info', duration: 4500, ...toast };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, newToast.duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const requireSignedIn = useCallback(
    (actionLabel = 'continue') => {
      if (isAuthenticated) return true;
      addToast({
        type: 'info',
        title: 'Sign in required',
        message: `Please sign in or create an account to ${actionLabel}.`
      });
      setAuthModalOpen(true);
      return false;
    },
    [isAuthenticated, addToast]
  );

  // Sync live platform state from Backend API
  const syncWithBackend = useCallback(async () => {
    setLoading(true);
    try {
      const [hackathonsRes, challengesRes] = await Promise.all([
        api.hackathons.getAll(),
        api.challenges.getAll()
      ]);

      if (hackathonsRes?.success) {
        setHackathons(Array.isArray(hackathonsRes.hackathons) ? hackathonsRes.hackathons : []);
        setBackendConnected(true);
      }

      if (challengesRes?.success) {
        setChallenges(Array.isArray(challengesRes.challenges) ? challengesRes.challenges : []);
        setBackendConnected(true);
      }

      const token = localStorage.getItem('hackon_auth_token');
      if (token) {
        try {
          const userRes = await api.auth.getMe();
          if (userRes?.success && userRes.user) {
            setUser(userRes.user);
            setBookmarkedIds(userRes.user.bookmarkedIds || []);
          } else {
            localStorage.removeItem('hackon_auth_token');
            setUser(CURRENT_USER);
            setBookmarkedIds([]);
          }
        } catch (err) {
          localStorage.removeItem('hackon_auth_token');
          setUser(CURRENT_USER);
          setBookmarkedIds([]);
        }
      } else {
        setUser(CURRENT_USER);
        setBookmarkedIds([]);
      }
    } catch (err) {
      setBackendConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Purge legacy mock/v1 cache keys so stale fake data never lingers
    localStorage.removeItem('hackon_data_hackathons');
    localStorage.removeItem('hackon_data_challenges');
    localStorage.removeItem('hackon_data_user');
    localStorage.removeItem('hackon_data_bookmarks');

    syncWithBackend();
  }, [syncWithBackend]);

  // Auth: Register
  const register = async ({ email, password, name, handle, title, affiliation }) => {
    try {
      const res = await api.auth.register({ email, password, name, handle, title, affiliation });
      if (res?.success && res.token && res.user) {
        localStorage.setItem('hackon_auth_token', res.token);
        setUser(res.user);
        setBookmarkedIds(res.user.bookmarkedIds || []);
        setBackendConnected(true);
        addToast({
          type: 'success',
          title: 'Account Created!',
          message: `Welcome to HackOn, ${res.user.name}!`
        });
        return { success: true };
      }
      const message = res?.message || 'Registration could not be completed.';
      addToast({ type: 'warning', title: 'Registration Error', message });
      return { success: false, error: message };
    } catch (err) {
      const message = err.message || 'Could not complete registration.';
      addToast({
        type: 'warning',
        title: 'Registration Error',
        message
      });
      return { success: false, error: message };
    }
  };

  // Auth: Login
  const login = async ({ email, password }) => {
    try {
      const res = await api.auth.login({ email, password });
      if (res?.success && res.token && res.user) {
        localStorage.setItem('hackon_auth_token', res.token);
        setUser(res.user);
        setBookmarkedIds(res.user.bookmarkedIds || []);
        setBackendConnected(true);
        addToast({
          type: 'success',
          title: 'Welcome Back!',
          message: `Signed in as ${res.user.name}.`
        });
        return { success: true };
      }
      const message = res?.message || 'Login failed. Please verify your credentials.';
      addToast({ type: 'warning', title: 'Login Failed', message });
      return { success: false, error: message };
    } catch (err) {
      const message = err.message || 'Invalid email or password.';
      addToast({
        type: 'warning',
        title: 'Login Failed',
        message
      });
      return { success: false, error: message };
    }
  };

  // Auth: Logout
  const logout = () => {
    api.auth.logout();
    setUser(CURRENT_USER);
    setBookmarkedIds([]);
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been logged out of HackOn.'
    });
  };

  // Join Hackathon
  const registerForHackathon = async (hackathonId, { role = 'Builder', trackId = null, teamPreference = 'solo_looking' }) => {
    if (!requireSignedIn('join a hackathon')) return false;

    if (user.registeredHackathons.includes(hackathonId)) {
      addToast({
        type: 'warning',
        title: 'Already Registered',
        message: 'You have already secured your spot in this hackathon.'
      });
      return false;
    }

    try {
      const res = await api.hackathons.join(hackathonId, { role, trackId: trackId || null, teamPreference });
      if (res?.success) {
        const hackathonTitle = hackathons.find((h) => h.id === hackathonId)?.title || 'Hackathon';
        setUser((prev) => ({
          ...prev,
          registeredHackathons: [...prev.registeredHackathons, hackathonId],
          hackathonsParticipated: (prev.hackathonsParticipated || 0) + 1,
          xp: (prev.xp || 0) + 100,
          recentActivity: [
            {
              id: 'act-' + Date.now(),
              type: 'hackathon_join',
              title: `Joined '${hackathonTitle}' as ${role}`,
              xp: '+100 XP',
              time: 'Just now'
            },
            ...(prev.recentActivity || [])
          ]
        }));

        setHackathons((prev) =>
          prev.map((h) =>
            h.id === hackathonId ? { ...h, participantsCount: (h.participantsCount || 0) + 1 } : h
          )
        );

        addToast({
          type: 'success',
          title: 'Registration Confirmed!',
          message: `You are officially registered as a ${role}.`
        });
        return true;
      }
      return false;
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Registration Failed',
        message: err.message || 'Could not join hackathon.'
      });
      return false;
    }
  };

  // Leave Hackathon
  const leaveHackathon = async (hackathonId) => {
    if (!requireSignedIn('manage registrations')) return false;

    try {
      await api.hackathons.leave(hackathonId);
      setUser((prev) => ({
        ...prev,
        registeredHackathons: prev.registeredHackathons.filter((id) => id !== hackathonId)
      }));

      setHackathons((prev) =>
        prev.map((h) =>
          h.id === hackathonId && h.participantsCount > 0
            ? { ...h, participantsCount: h.participantsCount - 1 }
            : h
        )
      );

      addToast({
        type: 'info',
        title: 'Registration Withdrawn',
        message: 'You have left the hackathon.'
      });
      return true;
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Action Failed',
        message: err.message || 'Could not leave hackathon.'
      });
      return false;
    }
  };

  // Create Hackathon
  const createHackathon = async (newHackathonData) => {
    if (!requireSignedIn('create a hackathon')) return null;

    try {
      const res = await api.hackathons.create(newHackathonData);
      if (res?.success && res.hackathon) {
        setHackathons((prev) => [res.hackathon, ...prev]);

        setUser((prev) => ({
          ...prev,
          registeredHackathons: [...prev.registeredHackathons, res.hackathon.id],
          xp: (prev.xp || 0) + 300,
          recentActivity: [
            {
              id: 'act-' + Date.now(),
              type: 'hackathon_create',
              title: `Organized and published '${res.hackathon.title}'`,
              xp: '+300 XP',
              time: 'Just now'
            },
            ...(prev.recentActivity || [])
          ]
        }));

        addToast({
          type: 'success',
          title: 'Hackathon Published!',
          message: `'${res.hackathon.title}' is now live on HackOn.`
        });

        return res.hackathon.id;
      }
      return null;
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Could Not Create Hackathon',
        message: err.message || 'Please check your inputs and try again.'
      });
      return null;
    }
  };

  // Submit Project
  const submitProject = async (hackathonId, submissionData) => {
    if (!requireSignedIn('submit a project')) {
      return { success: false, requiresAuth: true };
    }

    try {
      const res = await api.submissions.submit(hackathonId, submissionData);
      if (res?.success) {
        if (res.submission) {
          setHackathons((prev) =>
            prev.map((h) => {
              if (h.id === hackathonId) {
                const formatted = {
                  id: res.submission.id,
                  title: res.submission.title,
                  description: res.submission.description,
                  repoUrl: res.submission.repoUrl,
                  liveDemoUrl: res.submission.liveDemoUrl,
                  submittedBy: res.submission.user?.name || user.name,
                  submittedAt: res.submission.submittedAt
                };
                return {
                  ...h,
                  submissions: [formatted, ...(h.submissions || [])]
                };
              }
              return h;
            })
          );
        }

        setUser((prev) => ({
          ...prev,
          xp: (prev.xp || 0) + 250,
          recentActivity: [
            {
              id: 'act-' + Date.now(),
              type: 'project_submission',
              title: `Submitted '${submissionData.title}'`,
              xp: '+250 XP',
              time: 'Just now'
            },
            ...(prev.recentActivity || [])
          ]
        }));

        addToast({
          type: 'success',
          title: 'Project Submitted!',
          message: 'Your project repository and demo link are live.'
        });
        return { success: true, submission: res.submission };
      }
      return { success: false };
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Submission Failed',
        message: err.message || 'Could not submit project.'
      });
      return { success: false, error: err.message };
    }
  };

  // Submit Solo AI Project Challenge
  const solveChallenge = async (challengeId, submissionData = {}) => {
    if (!requireSignedIn('submit your AI project')) {
      return { success: false, requiresAuth: true };
    }

    const challenge = challenges.find((c) => c.id === challengeId);
    if (!challenge) return { success: false, error: 'Challenge not found.' };

    try {
      const res = await api.challenges.submit(challengeId, submissionData);
      if (res?.success) {
        if (res.isFirstSolve && !user.solvedChallengeIds.includes(challengeId)) {
          setUser((prev) => ({
            ...prev,
            solvedChallengeIds: [...prev.solvedChallengeIds, challengeId],
            challengesSolved: (prev.challengesSolved || 0) + 1,
            xp: (prev.xp || 0) + (challenge.xpReward || 200),
            rating: (prev.rating || 1200) + 25,
            streakDays: (prev.streakDays || 0) + 1,
            recentActivity: [
              {
                id: 'act-' + Date.now(),
                type: 'challenge_solved',
                title: `Completed AI Project '${challenge.title}'`,
                xp: `+${challenge.xpReward || 200} XP`,
                time: 'Just now'
              },
              ...(prev.recentActivity || [])
            ]
          }));

          setChallenges((prev) =>
            prev.map((c) =>
              c.id === challengeId ? { ...c, solvedCount: (c.solvedCount || 0) + 1 } : c
            )
          );
        }

        addToast({
          type: 'success',
          title: res.isFirstSolve ? 'AI Project Completed!' : 'Project Updated!',
          message: res.message || 'Your AI project build has been recorded.'
        });
        return res;
      }
      return { success: false, error: res?.message };
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Submission Error',
        message: err.message || 'Could not submit AI project.'
      });
      return { success: false, error: err.message };
    }
  };

  // Toggle Bookmark
  const toggleBookmark = async (id) => {
    if (!requireSignedIn('bookmark hackathons')) return;

    try {
      const res = await api.hackathons.toggleBookmark(id);
      if (res?.success) {
        setBookmarkedIds((prev) => {
          const exists = prev.includes(id);
          if (res.bookmarked && !exists) return [...prev, id];
          if (!res.bookmarked && exists) return prev.filter((item) => item !== id);
          return prev;
        });
        addToast({
          type: 'info',
          title: res.bookmarked ? 'Saved to Bookmarks' : 'Removed from Bookmarks',
          message: res.message
        });
      }
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Bookmark Error',
        message: err.message || 'Could not update bookmark.'
      });
    }
  };

  // Join Team
  const joinSquad = async (hackathonId, squadId) => {
    if (!requireSignedIn('join a team')) return false;

    try {
      const res = await api.teams.join(squadId);
      if (res?.success) {
        setHackathons((prev) =>
          prev.map((h) => {
            if (h.id === hackathonId) {
              return {
                ...h,
                squads: (h.squads || []).map((s) =>
                  s.id === squadId && s.membersCount < s.maxMembers
                    ? { ...s, membersCount: s.membersCount + 1 }
                    : s
                )
              };
            }
            return h;
          })
        );

        addToast({
          type: 'success',
          title: 'Joined Team!',
          message: res.message || 'You are now a member of the team.'
        });
        return true;
      }
      return false;
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Could Not Join Team',
        message: err.message || 'Failed to join team.'
      });
      return false;
    }
  };

  // Create Team
  const createSquad = async (hackathonId, squadData) => {
    if (!requireSignedIn('create a team')) return false;

    try {
      const res = await api.teams.create(hackathonId, squadData);
      if (res?.success && res.team) {
        const createdTeam = {
          id: res.team.id,
          name: res.team.name,
          lead: user.name,
          leadAvatar: user.avatar || '',
          membersCount: 1,
          maxMembers: res.team.maxMembers || 4,
          seekingRoles: res.team.seekingRoles || [],
          projectIdea: res.team.projectIdea || ''
        };

        setHackathons((prev) =>
          prev.map((h) => {
            if (h.id === hackathonId) {
              return {
                ...h,
                teamsCount: (h.teamsCount || 0) + 1,
                squads: [createdTeam, ...(h.squads || [])]
              };
            }
            return h;
          })
        );

        setUser((prev) => ({
          ...prev,
          registeredHackathons: prev.registeredHackathons.includes(hackathonId)
            ? prev.registeredHackathons
            : [...prev.registeredHackathons, hackathonId]
        }));

        addToast({
          type: 'success',
          title: 'Team Formed!',
          message: `Team '${res.team.name}' has been created.`
        });
        return true;
      }
      return false;
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Could Not Create Team',
        message: err.message || 'Failed to create team.'
      });
      return false;
    }
  };

  // Update Profile
  const updateUserProfile = async (updatedFields) => {
    if (!requireSignedIn('update your profile')) return false;

    try {
      const res = await api.auth.updateProfile(updatedFields);
      if (res?.success && res.user) {
        setUser(res.user);
        addToast({
          type: 'success',
          title: 'Profile Updated',
          message: 'Your builder profile has been saved.'
        });
        return true;
      }
      return false;
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Update Failed',
        message: err.message || 'Could not update profile.'
      });
      return false;
    }
  };

  return (
    <HackathonContext.Provider
      value={{
        hackathons,
        challenges,
        user,
        isAuthenticated,
        bookmarkedIds,
        toasts,
        backendConnected,
        loading,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        refreshPlatformData: syncWithBackend,
        addToast,
        removeToast,
        register,
        login,
        logout,
        registerForHackathon,
        leaveHackathon,
        createHackathon,
        submitProject,
        solveChallenge,
        toggleBookmark,
        joinSquad,
        createSquad,
        updateUserProfile
      }}
    >
      {children}
    </HackathonContext.Provider>
  );
}

export function useHackathon() {
  const context = useContext(HackathonContext);
  if (!context) {
    throw new Error('useHackathon must be used within a HackathonProvider');
  }
  return context;
}
