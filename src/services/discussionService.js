import { authStore } from "../setup/app-context-manager/authStore.js";

const BASE_URL = process.env.REACT_APP_API_BASE_URL || "";

const getHeaders = (isMultipart = false) => {
    const token = authStore.getToken();
    const headers = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    if (!isMultipart) {
        headers["Content-Type"] = "application/json";
    }
    return headers;
};

export const discussionService = {
    getPosts: async (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("Page", params.page);
        if (params.pageSize) queryParams.append("PageSize", params.pageSize);
        if (params.searchPhrase) queryParams.append("SearchPhrase", params.searchPhrase);
        if (params.authorUsername) queryParams.append("AuthorUsername", params.authorUsername);
        if (params.category) queryParams.append("Category", params.category);
        if (params.sortBy) queryParams.append("SortBy", params.sortBy);
        
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_POSTS_API}?${queryParams.toString()}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to fetch posts");
        return response.json();
    },

    getPostDetail: async (postId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_POSTS_API}/${postId}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to fetch post details");
        return response.json();
    },

    createPost: async (postData) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_POSTS_API}`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(postData)
        });
        if (!response.ok) throw new Error("Failed to create post");
        return response.json();
    },

    addComment: async (postId, content) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_POSTS_API}/${postId}/comments`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ content })
        });
        if (!response.ok) throw new Error("Failed to add comment");
        return response.json();
    },

    reactToComment: async (commentId, type) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_COMMENTS_API}/${commentId}/react`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ type })
        });
        
        if (response.status === 409) {
            // The user already reacted. We "uncheck" their reaction by deleting it.
            const delResp = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_COMMENTS_API}/${commentId}/react`, {
                method: "DELETE",
                headers: getHeaders()
            });
            if (!delResp.ok) {
                const text = await delResp.text();
                console.error("Delete reaction failed with:", delResp.status, text);
                throw new Error(`Failed to remove reaction: ${delResp.status} ${text}`);
            }
            return delResp.text();
        }

        if (!response.ok) throw new Error("Failed to react to comment");
        return response.text();
    },

    deletePost: async (postId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_POSTS_API}/${postId}`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to delete post");
        return response.text();
    },

    deleteComment: async (commentId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_COMMENTS_API}/${commentId}`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to delete comment");
        return response.text();
    },

    deleteReaction: async (commentId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_COMMENTS_API}/${commentId}/react`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to remove reaction");
        return response.text();
    },

    closePost: async (postId, reason) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_POSTS_API}/${postId}/close`, {
            method: "PATCH",
            headers: getHeaders(),
            body: JSON.stringify({ reason })
        });
        if (!response.ok) throw new Error("Failed to close post");
        return response.text();
    },

    report: async (reportData) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_REPORT_API}`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(reportData)
        });
        if (!response.ok) throw new Error("Failed to report");
        return response.text();
    },

    adminDeletePost: async (postId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_ADMIN_API}/posts/${postId}`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to delete post as admin");
        return response.text();
    },

    adminDeleteComment: async (commentId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_ADMIN_API}/comments/${commentId}`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to delete comment as admin");
        return response.text();
    },

    createForum: async (forumData) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(forumData)
        });
        if (!response.ok) throw new Error("Failed to create forum");
        return response.json();
    },

    deleteMyForum: async () => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/mine`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to delete forum");
        return response.text();
    },

    updateMyForumName: async (name) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/mine/name`, {
            method: "PATCH",
            headers: getHeaders(),
            body: JSON.stringify({ name })
        });
        if (!response.ok) throw new Error("Failed to update forum name");
        return response.text();
    },

    getMyForumSubscribers: async () => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/mine/subscribers`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to fetch forum subscribers");
        return response.json();
    },

    getForumPosts: async (forumId, page = 1, pageSize = 20) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/${forumId}/posts?page=${page}&pageSize=${pageSize}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to fetch forum posts");
        return response.json();
    },

    subscribeToForum: async (forumId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/${forumId}/subscribe`, {
            method: "POST",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to subscribe to forum");
        return response.text();
    },

    unsubscribeFromForum: async (forumId) => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/${forumId}/subscribe`, {
            method: "DELETE",
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to unsubscribe from forum");
        return response.text();
    },

    getMyForumSubscriptions: async () => {
        const response = await fetch(`${BASE_URL}${process.env.REACT_APP_DISCUSSION_FORUMS_API}/subscriptions`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error("Failed to fetch forum subscriptions");
        return response.json();
    }
};
