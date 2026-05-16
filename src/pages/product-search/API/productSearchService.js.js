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
    return GetProductPage(buildQuery({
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
}

