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
    // Egyptian phone number validation: +20 followed by 10 digits, or 01 followed by 10 digits
    const egyptianPhoneRegex = /^(\+20|01)[0-9]{9}$/;
    const isValid = phone && egyptianPhoneRegex.test(phone);
    if (isValid) {
        tasks.push(UpdatePhoneNumberApi(phone).then(safeJson));
    } else if (!phone && prevPhone) {
        tasks.push(DeletePhoneNumberApi().then(safeJson));
    } else if (phone && !isValid) {
        throw new Error("Please enter a valid Egyptian phone number (e.g., +201234567890 or 01234567890)");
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
function buildLocationTasks(data, prevLocations, tasks) {
    console.log("Building location tasks with data:", data, "and prevLocations:", prevLocations);
    if (!data.locations) return;

    const newLocations = getNewLocations(data, prevLocations);
    console.log("New locations to add:", newLocations);
    const removedLocations = getRemovedLocations(data, prevLocations);
    const changedDefault = getChangedDefault(data, prevLocations);
    try{
        newLocations.forEach(loc =>
            tasks.push(addAddressApi(loc.fullAddress, loc.latitude, loc.longitude))
        );
        console.log("mew locations added to tasks:", newLocations);
    } catch (e) {
        const error = new Error(e?.message || "An error occurred while adding new locations.");
        error.status = e?.status || 500;
        throw error;
    }
    removedLocations.forEach(loc =>
        tasks.push(deleteAddressApi(loc.id).then(safeJson))
    );
    if (changedDefault) {
        tasks.push(SetDefaultAddress(changedDefault.id).then(safeJson));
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
    buildLocationTasks(data, prevData.locations, tasks);

    await Promise.all(tasks);
    } catch (e) {
        const error = new Error(e?.message || "An error occurred while updating the profile.");
        error.status = e?.status || 500;
        throw error;
    }
};