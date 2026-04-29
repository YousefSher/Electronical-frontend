import activateApi from "./adminApi";
export async function getPendingRequests(requestId = null, page = 1, pageSize = 10){
    if(requestId){
        return activateApi.getPendingRequestById(requestId);
    }else{
        return activateApi.getPendingRequest(page, pageSize);
    }
}
export async function getPendingRequestById(requestId){
    const response = await activateApi.getPendingStoreOwnerRequestById(requestId);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to find store owner request";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}
export async function getPendingRequest(page = 1, pageSize = 10){
    const response = await activateApi.getPendingStoreOwnerRequests(page, pageSize);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to find store owner requestس";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function requestAcceptance(requestId, isAccepted){
    let response;
    if(isAccepted == true){
        response = await activateApi.acceptStoreOwnerRequest(requestId);
    }else if(isAccepted == false){
        response = await activateApi.rejectStoreOwnerRequest(requestId);
    }
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to find store owner requestس";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}

export async function assignAdminRole(userId){
    const response = await activateApi.assignAdminRoleApi(userId);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to assign admin role";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}
export async function removeAdminRole(userId){
    const response = await activateApi.removeAdminRoleApi(userId);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to remove admin role";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}
export async function getUserProfile(userId){
    const response = await activateApi.getUserProfileApi(userId);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to find user profile";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}
export async function getUsers(role = null, page = 1, pageSize = 10, searchTerm = null){
    const response = await activateApi.getUsersApi(role, page, pageSize, searchTerm);
    const data = await response.json();
    if (!response.ok || data.success === false){
        const message =
            data.message ||
            data.errors?.[0]?.message ||
            "Failed to find users";
        throw new Error(`${response.status}: ${message}`);
    }
    return data;
}
//?
export async function getRowFromRequet(request){
    let row = `<tr>request</tr>`;
    
    return row;
}
// var dto = new AdminStoreReviewDto
// {
//     StoreId = store.Id,
//     UserId = store.OwnerUserId,
//     StoreName = store.StoreName,
//     OwnerName = store.OwnerName,
//     OwnerNationalID = store.OwnerNationalID,
//     TRN = store.TRN,
//     Logo = store.Logo,
//     Banner = store.Banner,
//     Specialty = store.Specialty,
//     RefundPolicy = store.RefundPolicy,
//     Locations = store.Locations?.Select(loc => new StoreLocationDto
//     {
//         Latitude = loc.Latitude,
//         Longitude = loc.Longitude,
//         FullAddress = loc.FullAddress,
//         OpeningTime = loc.OpeningTime,
//         ClosingTime = loc.ClosingTime
//     }).ToList() ?? new List<StoreLocationDto>()
// };

// var dto = new UserProfileForAdminDto
// {
//     UserId = user.Id,
//     Username = user.UserName,
//     FullName = user.FullName,
//     Email = user.Email,
//     AccountCreationDate = user.AccountCreationDate,
//     Roles = roles,
//     PhoneNumber = user.PhoneNumber,
//     Addresses = addresses.Select(a => a.FullAddress).ToList()
// };
// new UserProfileDto
// {
//     UserId = user.Id,
//     Username = user.UserName,
//     FullName = user.FullName,
//     Email = user.Email,
//     AccountCreationDate = user.AccountCreationDate,
//     Roles = await _userManager.GetRolesAsync(user)
// }

// var response = new PaginatedUsersDTO
// {
// Page = page,
// PageSize = pageSize,
// TotalCount = totalCount,
// Users = userProfiles
// };