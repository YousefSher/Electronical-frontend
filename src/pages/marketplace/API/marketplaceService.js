import {
    SearchListingsApi,
    GetListingPageApi,
    CreateListingApi,
    AskQuestionApi,
    AnswerQuestionApi,
    PlaceBidApi,
    AcceptBidApi,
} from "./marketplaceApi.js";

// ─── Search/Browse Listings ─────────────────────────────────────────────────────

export async function SearchListings(searchTerm = "", page = 1, pageSize = 10, sortBy = "newest") {
    const response = await SearchListingsApi({
        searchTerm,
        page,
        pageSize,
        sortBy,
    });
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to search listings");
            error.status = response.status;
            throw error;
        }
        return { items: [], totalCount: 0, totalPages: 0, page: 1, pageSize: 10 };
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to search listings";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return {
        items: data.items || [],
        totalCount: data.totalCount || 0,
        totalPages: data.totalPages || 0,
        page: data.page || 1,
        pageSize: data.pageSize || 10,
    };
}

// ─── Get Listing Page Details ───────────────────────────────────────────────────

export async function GetListingPage(listingId) {
    const response = await GetListingPageApi(listingId);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to load listing");
            error.status = response.status;
            throw error;
        }
        return null;
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to load listing";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data;
}

// ─── Create Listing ────────────────────────────────────────────────────────────

export async function CreateListing(request) {
    const response = await CreateListingApi(request);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to create listing");
            error.status = response.status;
            throw error;
        }
        return "";
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to create listing";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data.data || data;
}

// ─── Ask Question ─────────────────────────────────────────────────────────────

export async function AskQuestion(request) {
    const response = await AskQuestionApi(request);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to ask question");
            error.status = response.status;
            throw error;
        }
        return "";
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to ask question";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data.data || data;
}

// ─── Answer Question ────────────────────────────────────────────────────────────

export async function AnswerQuestion(request) {
    const response = await AnswerQuestionApi(request);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to answer question");
            error.status = response.status;
            throw error;
        }
        return "";
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to answer question";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data.data || data;
}

// ─── Place Bid ────────────────────────────────────────────────────────────────

export async function PlaceBid(request) {
    const response = await PlaceBidApi(request);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to place bid");
            error.status = response.status;
            throw error;
        }
        return "";
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to place bid";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data.data || data;
}

// ─── Accept Bid ────────────────────────────────────────────────────────────────

export async function AcceptBid(request) {
    const response = await AcceptBidApi(request);
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            const error = new Error(text || "Failed to accept bid");
            error.status = response.status;
            throw error;
        }
        return "";
    }

    if (!response.ok) {
        // Handle array format with description field
        let errorMessage = text || "Failed to accept bid";
        if (Array.isArray(data) && data.length > 0 && data[0].description) {
            errorMessage = data[0].description;
        } else if (data.message) {
            errorMessage = data.message;
        } else if (data.Message) {
            errorMessage = data.Message;
        }
        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    return data.data || data;
}
