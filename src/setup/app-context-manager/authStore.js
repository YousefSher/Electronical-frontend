let accessToken = null;
let user = null;
export const authStore = {
    getToken: () => accessToken,
    setToken: (t) => (accessToken = t),
    setUserData: (userData) => (user = userData),
    clear: () => {
        accessToken = null;
        user = null;
    },
    getUserData: () => user
};