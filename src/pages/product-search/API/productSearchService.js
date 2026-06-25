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
        console.log(params);
        const res = await BrowseProductsApi(params);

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
=======
        return { ...res, products: res.items ?? [], categories, brands, hasNextPage: res.page < res.totalPages };
        
    }catch(error){
            throw { message: error.message || "Error thrown while fetching categories", status: error.status };
>>>>>>> d725b649fac24ae05107a8bb6fc8c3cf3f73f499
    }
}
export async function getCategoryAndSubcategoriesList() {
    try {
        const response = await getCategoriesApi();
        if (!response.ok) {
            throw new Error("Failed to fetch categories");
        }
        const categories = await response.json();
        console.log(categories);
        return categories ?? [];
    } catch (error) {
        throw {
            message: error.message || "Failed to fetch categories",
            status: error.status
        };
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