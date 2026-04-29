let accessToken = null;

export const authStore = {
    getToken: () => accessToken,
    setToken: (t) => (accessToken = t),
    clear: () => (accessToken = null)
};