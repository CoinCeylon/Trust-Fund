const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('trustfund_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth APIs
  register: async (data: any) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  login: async (data: any) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  // Campaigns APIs
  getCampaigns: async (params?: { category?: string; search?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    const res = await fetch(`${API_BASE_URL}/campaigns?${query}`);
    return res.json();
  },

  getCampaignById: async (id: string | number) => {
    const res = await fetch(`${API_BASE_URL}/campaigns/${id}`);
    return res.json();
  },

  // Donation APIs
  createDonation: async (data: any) => {
    const res = await fetch(`${API_BASE_URL}/donations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getDonationByReference: async (reference: string) => {
    const res = await fetch(`${API_BASE_URL}/donations/${reference}`);
    return res.json();
  },

  getMyDonations: async () => {
    const res = await fetch(`${API_BASE_URL}/donations/my-donations`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  // Applications APIs
  submitApplication: async (data: any) => {
    const res = await fetch(`${API_BASE_URL}/applications`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getApplications: async (status?: string) => {
    const res = await fetch(`${API_BASE_URL}/applications${status ? `?status=${status}` : ''}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  reviewApplication: async (id: string, status: 'APPROVED' | 'REJECTED', reviewNotes?: string) => {
    const res = await fetch(`${API_BASE_URL}/applications/${id}/review`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status, reviewNotes }),
    });
    return res.json();
  },
};
