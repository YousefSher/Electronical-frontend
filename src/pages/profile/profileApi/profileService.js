import {
    GetPhoneNumberApi, GetProfileInfoApi, GetUserAddressesApi,
    UpdatePhoneNumberApi, UpdateProfileInfoApi, addAddressApi,
    deleteAddressApi, DeletePhoneNumberApi, SetDefaultAddress
} from "./profileApi";
async function safeJson(response) {
    const text = await response.text();
    if (!response.ok) {
        let errorMsg = `API request failed with status ${response.status}`;
        try {
            const errData = JSON.parse(text);
            if (Array.isArray(errData) && errData.length > 0 && errData[0].description) {
                errorMsg = errData[0].description;
            } else if (errData.message) {
                errorMsg = errData.message;
            } else if (errData.errors && errData.errors.length > 0) {
                errorMsg = errData.errors[0].message || errData.errors[0];
            }
        } catch {
            if (text) errorMsg = text;
        }
        const error = new Error(errorMsg);
        error.status = response.status;
        throw error;
    }
    if (!text || text.trim() === "") return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}
export const getProfileValues = async () => {
    const [profileInfo, phoneNumber, addresses] = await Promise.all([
        safeJson(await GetProfileInfoApi()),
        safeJson(await GetPhoneNumberApi()),
        safeJson(await GetUserAddressesApi())
    ]);
    return { profileInfo, phoneNumber, addresses };
};

function buildUpdateInfoTask(data, prevData, tasks) {
    const hasChanged = data.fullName?.trim() !== prevData.fullName?.trim() || data.username?.trim() !== prevData.username?.trim();
    if (hasChanged && data.fullName?.trim() && data.username?.trim()) {
        tasks.push(UpdateProfileInfoApi({
            fullName: data.fullName.trim(),
            username: data.username.trim(),
        }).then(safeJson));
    }
}

function buildPhoneTask(data, prevPhone, tasks) {
    const phone = data.phone?.trim();
    
    // Match backend's EgyptianPhoneAttribute validation logic
    let isValid = false;
    if (phone) {
        const normalized = phone.trim().replace(/\s/g, '').replace(/-/g, '');
        let normalizedPhone = normalized;
        
        if (normalized.startsWith('+20')) {
            normalizedPhone = '0' + normalized.slice(3);
        } else if (normalized.startsWith('20') && normalized.length === 12) {
            normalizedPhone = '0' + normalized.slice(2);
        }
        
        const egyptianPhoneRegex = /^01[0125]\d{8}$/;
        isValid = egyptianPhoneRegex.test(normalizedPhone);
    }
    
    const hasChanged = phone !== prevPhone?.trim();
    
    if (isValid && hasChanged) {
        tasks.push(UpdatePhoneNumberApi(phone).then(safeJson));
    } else if (!phone && prevPhone) {
        tasks.push(DeletePhoneNumberApi().then(safeJson));
    } else if (phone && !isValid) {
        throw new Error("Phone number must be a valid Egyptian mobile number (e.g. 01XXXXXXXXX). Supported prefixes: 010, 011, 012, 015.");
    }
}

function getNewLocations(data, prevLocations) {
    return data.locations.filter(loc =>
        !prevLocations.some(prev => prev.id === loc.id)
    );
}
function getRemovedLocations(data, prevLocations) {
    return prevLocations.filter(
        prev =>
            !data.locations.some(loc => loc.id === prev.id) &&
            !prev.isDefault
    );
}
function getChangedDefault(data, prevLocations) {
    const newDefault = data.locations.find(loc => loc.isDefault);
    const prevDefault = prevLocations.find(prev => prev.isDefault);
    if (newDefault && newDefault.id !== prevDefault?.id) {
        return newDefault;
    }
    return null;
}
async function buildLocationTasks(data, prevLocations, tasks) {
    console.log("Building location tasks with data:", data, "and prevLocations:", prevLocations);
    if (!data.locations) return;

    const newLocations = getNewLocations(data, prevLocations);
    console.log("New locations to add:", newLocations);
    const removedLocations = getRemovedLocations(data, prevLocations);
    const changedDefault = getChangedDefault(data, prevLocations);
    
    // First add new locations and wait for them to get real IDs
    for (const loc of newLocations) {
        const result = await addAddressApi(loc.fullAddress, loc.latitude, loc.longitude).then(safeJson);
        tasks.push(Promise.resolve(result)); // Still add to tasks for Promise.all
    }
    
    removedLocations.forEach(loc =>
        tasks.push(deleteAddressApi(loc.id).then(safeJson))
    );
    
    if (changedDefault) {
        // Only set default if it's not a new location (we don't have its real ID yet)
        const isNewLocation = newLocations.some(l => l.id === changedDefault.id);
        if (!isNewLocation) {
            tasks.push(SetDefaultAddress(changedDefault.id).then(safeJson));
        }
    }
}

export const updateProfile = async (data, prevData) => {
    try{
    if (!data || !prevData) throw new Error("Missing update data.");
    if (!data.fullName?.trim()) throw new Error("Full name is required.");
    if (!data.username?.trim()) throw new Error("Username is required.");
    const tasks = [];

    buildUpdateInfoTask(data, prevData, tasks);
    buildPhoneTask(data, prevData.phone, tasks);
    await buildLocationTasks(data, prevData.locations, tasks);

    await Promise.all(tasks);
    } catch (e) {
        const error = new Error(e?.message || "An error occurred while updating the profile.");
        error.status = e?.status || 500;
        throw error;
    }
};