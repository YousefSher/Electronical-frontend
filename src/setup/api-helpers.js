export async function safeJson(response) {
    const text = await response.text();
    if (!text || text.trim() === "") return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export function extractErrorMessage(data, defaultMessage = "An error occurred") {
    if (!data) return defaultMessage;
    
    // Handle array response (like [{ description: "error" }])
    if (Array.isArray(data)) {
        if (data.length > 0) {
            const firstItem = data[0];
            return (
                firstItem?.description ||
                firstItem?.message ||
                firstItem?.title ||
                firstItem?.detail ||
                firstItem?.Description ||
                firstItem?.Message ||
                firstItem?.Title ||
                firstItem?.Detail ||
                JSON.stringify(firstItem)
            );
        }
        return defaultMessage;
    }
    
    // Handle object response with errors array or object
    let errorMessage = null;
    
    if (data.errors) {
        if (Array.isArray(data.errors)) {
            if (data.errors.length > 0) {
                const firstError = data.errors[0];
                errorMessage = 
                    firstError?.description ||
                    firstError?.message ||
                    firstError?.title ||
                    firstError?.detail ||
                    firstError?.Description ||
                    firstError?.Message ||
                    firstError?.Title ||
                    firstError?.Detail ||
                    (typeof firstError === 'string' ? firstError : JSON.stringify(firstError));
            }
        } else if (typeof data.errors === 'object') {
            // If errors is an object (like { field: ["error"] }), collect all errors
            const allErrors = Object.values(data.errors).flat();
            if (allErrors.length > 0) {
                errorMessage = allErrors.join('\n');
            }
        }
    }
    
    if (!errorMessage) {
        errorMessage = 
            data?.description ||
            data?.message ||
            data?.title ||
            data?.detail ||
            data?.Description ||
            data?.Message ||
            data?.Title ||
            data?.Detail ||
            (typeof data === "string" ? data : JSON.stringify(data));
    }
    
    return errorMessage || defaultMessage;
}

export async function handleApiResponse(response, defaultErrorMessage) {
    const data = await safeJson(response);
    if (!response.ok) {
        const message = extractErrorMessage(data, defaultErrorMessage);
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }
    return data;
}
