import { BrowseProductsApi, getCategoriesApi, GetStorePageApi } from "./productSearchApi";

const MAX_PAGE_SIZE = 50;

async function safeJson(res) {
    try {
        const text = await res.text();
        return text ? JSON.parse(text) : {};
    } catch {
        return {};
    }
}

function getBrands(products) {
    return Array.from(new Set(products.map(p => p.brand).filter(Boolean)))
        .map(brand => ({ name: brand }));
}

export async function searchProducts(params) {
    try {
        const res = await BrowseProductsApi({
            SearchTerm: params.searchTerm ?? "",
            Page: params.page ?? 1,
            PageSize: Math.min(params.pageSize ?? 10, MAX_PAGE_SIZE),
            Categories: params.category ? [params.category] : [],
            SubCategories: params.subCategories ?? [],
            MinPrice: params.minPrice ?? null,
            MaxPrice: params.maxPrice ?? null,
            Brands: params.brands ?? [],
            IncludeOutOfStock: params.includeOutOfStock ?? false,
            SortBy: params.sortBy ?? "price",
            SortAscending: params.sortAscending ?? false,
            Condition: params.condition ?? "",
            StoreId: params.storeId ?? "",
            StoreName: params.storeName ?? "",
            SectionId: params.sectionId ?? "",
        });

        if (!res.ok) {
            const errData = await safeJson(res);
            const error = new Error(errData.message || "Failed to fetch products");
            error.status = res.status || 500;
            throw error;
        }

        const data = await res.json();
        const products = data.items ?? [];

        return {
            products,
            brands: getBrands(products),
            totalPages: data.totalPages ?? 1,
            totalCount: data.totalCount ?? products.length,
            page: data.page ?? 1
        };
    } catch (error) {
        throw { message: error.message || "Error fetching products", status: error.status };
    }
}
export async function getCategoryAndSubcategoriesList() {
    try {
        const categories = await getCategoriesApi();
        return categories ?? [];
    } catch (error) {
        throw { message: error.message || "Failed to fetch categories", status: error.status };
    }
}
export async function getStoreTrustScore(storeId) {
    try {
        const res = await GetStorePageApi(storeId);
        const data = await res.json();
        if (!res.ok) {
            const error = new Error(data.message || "Failed to fetch store trust score");
            error.status = res.status || 500;
            throw error;
        }
        return data.trustScore ?? 0;
    } catch (error) {
        throw { message: error.message || "Failed to fetch store trust score", status: error.status };
    }
}