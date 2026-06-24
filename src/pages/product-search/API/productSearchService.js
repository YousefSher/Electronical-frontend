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
            SearchTerm:params.searchTerm?? "",
            Page:params.page?? 1,
            PageSize:Math.min(params.pageSize ?? 10, MAX_PAGE_SIZE),
            Category:params.category ?? "",
            SubCategories:params.subCategories?? [],
            MinPrice:params.minPrice,
            MaxPrice:params.maxPrice,
            Brands:params.brands?? [],
            IncludeOutOfStock:params.includeOutOfStock ?? false,
            SortBy:params.sortBy?? "price",
            SortAscending:params.sortAscending?? false,
            Condition:params.condition?? "",
            StoreId:params.storeId?? "",
            StoreName:params.storeName?? "",
            SectionId:params.sectionId?? "",
        }));
        const categories = await getCategoriesFromProducts(res.products);
        const brands = await getBrands(res.products);
        if (!res.ok) {
            const error = new Error(res.message || "Failed to fetch products");
            error.status = res.status || 500;
            throw error;
        }
        return { ...res, products: res.items ?? [], categories, brands, hasNextPage: res.page < res.totalPages };
        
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

// export async function getCategories(){
//     try {
//         const res = await getCategoriesApi();
//         if (!res.ok) {
//             const error = new Error(res.message||"Failed to fetch categories");
//             error.status = res.status || 500;
//             throw error;
//         }
//         return res;
//     } catch (error) {
//         throw { message: error.message || "Error thrown while fetching categories", status: error.status };
//     }
// }

