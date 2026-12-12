/**
 * HackOn Centralized API Client
 * Connects frontend with the Express + Prisma REST API backend.
 *
 * API_BASE resolution order:
 *   1. VITE_API_URL env var (set at build time for production)
 *   2. '/api' (works with Vite dev proxy and same-origin production deploys)
 */

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

const getAuthHeaders = () => {
  const token = localStorage.getItem('hackon_auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkErr) {
    const err = new Error(
      'Cannot connect to the HackOn backend server. Make sure the backend is running and VITE_API_URL is configured.'
    );
    err.isNetworkError = true;
    throw err;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json().catch(() => ({})) : {};

  if (!isJson) {
    const err = new Error(
      response.status >= 500
        ? 'Backend API server is unreachable. Start the backend server or verify your API URL.'
        : 'Received an unexpected non-JSON response from the API. Verify VITE_API_URL is pointing to your HackOn backend.'
    );
    err.status = response.status;
    throw err;
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Authentication & Profile
  auth: {
    register: (userData) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      }),
    login: (credentials) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      }),
    getMe: () => request('/auth/me'),
    updateProfile: (profileData) =>
      request('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      }),
    logout: () => {
      localStorage.removeItem('hackon_auth_token');
    }
  },

  // Hackathons
  hackathons: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/hackathons${query ? `?${query}` : ''}`);
    },
    getById: (id) => request(`/hackathons/${id}`),
    create: (hackathonData) =>
      request('/hackathons', {
        method: 'POST',
        body: JSON.stringify(hackathonData)
      }),
    update: (id, hackathonData) =>
      request(`/hackathons/${id}`, {
        method: 'PUT',
        body: JSON.stringify(hackathonData)
      }),
    delete: (id) =>
      request(`/hackathons/${id}`, {
        method: 'DELETE'
      }),
    join: (id, registrationData) =>
      request(`/hackathons/${id}/join`, {
        method: 'POST',
        body: JSON.stringify(registrationData)
      }),
    leave: (id) =>
      request(`/hackathons/${id}/leave`, {
        method: 'POST'
      }),
    toggleBookmark: (id) =>
      request(`/hackathons/${id}/bookmark`, {
        method: 'POST'
      })
  },

  // Teams
  teams: {
    create: (hackathonId, teamData) =>
      request(`/hackathons/${hackathonId}/teams`, {
        method: 'POST',
        body: JSON.stringify(teamData)
      }),
    join: (teamId) =>
      request(`/teams/${teamId}/join`, {
        method: 'POST'
      }),
    leave: (teamId) =>
      request(`/teams/${teamId}/leave`, {
        method: 'POST'
      }),
    invite: (teamId, email) =>
      request(`/teams/${teamId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ email })
      })
  },

  // Project Submissions
  submissions: {
    submit: (hackathonId, submissionData) =>
      request(`/hackathons/${hackathonId}/submit`, {
        method: 'POST',
        body: JSON.stringify(submissionData)
      }),
    getByHackathon: (hackathonId) =>
      request(`/hackathons/${hackathonId}/submissions`)
  },

  // Solo AI Project Challenges
  challenges: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/challenges${query ? `?${query}` : ''}`);
    },
    getById: (id) => request(`/challenges/${id}`),
    submit: (id, submissionData) =>
      request(`/challenges/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify(submissionData)
      })
  },

  // Bookmarks
  bookmarks: {
    getAll: () => request('/bookmarks')
  }
};

export default api;
