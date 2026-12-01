export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  USERS: {
    BASE: '/users',
    PROFILE_ME: '/users/profile/me',
    BY_ID: (id: string) => `/users/${id}`,
    STATUS: (id: string) => `/users/${id}/status`,
  },
  DUTY_SCHEDULES: {
    BASE: '/duty-schedules',
    BY_ID: (id: string) => `/duty-schedules/${id}`,
    ASSIGN: (id: string) => `/duty-schedules/${id}/assign`,
    REMOVE_ASSIGN: (id: string, personnelId: string) => `/duty-schedules/${id}/assign/${personnelId}`,
  },
};
