import {BrowseProducts} from "./productSearchApi";
const categories = [
    "Laptops",
    "Smartphones"
];
const MAX_PAGE_SIZE = 50;
function buildQuery(params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) =>{
        if (value === undefined || value === null || value === "") return;
        if (Array.isArray(value)) {
            value.forEach(v => query.append(key, v));
        } else {
            query.append(key, value);
        }
    });
    return query;
}

export async function searchProducts(params){
    try{
        const res = await BrowseProducts(buildQuery({
            searchTerm:params.searchTerm?? "",
            page:params.page?? 1,
            pageSize:Math.min(params.pageSize ?? 10, MAX_PAGE_SIZE),
            category:params.category ?? "",
            subCategories:params.subCategories?? [],
            minPrice:params.minPrice,
            maxPrice:params.maxPrice,
            brands:params.brands?? [],
            includeOutOfStock:params.includeOutOfStock ?? false,
            sortBy:params.sortBy?? "price",
            sortAscending:params.sortAscending?? false,
            condition:params.condition?? "",
            storeId:params.storeId?? "",
            storeName:params.storeName?? "",
            sectionId:params.sectionId?? "",
        }));
        const categories = await getCategoriesFromProducts(res.products);
        const brands = await getBrands(res.products);
        return { ...res, categories, brands };
        if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch categories");
            error.status = res.status || 500;
            throw error;
        }
    }catch(error){
            throw { message: error.message || "Error thrown while fetching categories", status: error.status };
    }
}
async function getBrands(products) {
    return Array.from(new Set(products.map(p => p.brand))).map(brand => ({ id: brand, name: brand }))
}
async function getCategoriesFromProducts(products) {
    const categories = new Set();
    products.forEach(product => {
        if (product.category) {
            categories.add(product.category);
        }
    });
    return Array.from(categories);
}

export async function getCategories(){
    try {
        const res = await getCategoriesApi();
        if (!res.ok) {
            const error = new Error(data.message||"Failed to fetch categories");
            error.status = res.status || 500;
            throw error;
        }
        return res;
    } catch (error) {
        throw { message: error.message || "Error thrown while fetching categories", status: error.status };
    }
}

