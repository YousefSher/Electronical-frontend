import {GetPhoneNumberApi, GetProfileInfoApi,GetUserAddressesApi,UpdatePhoneNumberApi,UpdateProfileInfoApi} from "./profileApi";
export const getProfileValues = async (userId) => {
    const [profileInfo, phoneNumber, addresses] = await Promise.all([
        GetProfileInfoApi(userId),
        GetPhoneNumberApi(userId),
        GetUserAddressesApi(userId)
    ]);
    return { profileInfo, phoneNumber, addresses };
};
export const updateProfile = async (data,prevLocations) => {
    const newLocations = data.locations.filter(loc => !prevLocations.some(prev => prev.id === loc.id));
    const removedLocations = prevLocations.filter(prev => !data.locations.some(loc => loc.id === prev.id));
    await Promise.all([
        UpdateProfileInfoApi({
            fullName:data.fullName,
            email:data.email,
            username:data.username,
            creationDate:data.creationDate
        }),
        UpdatePhoneNumberApi(data.phone),
        ...newLocations.map(loc => AddUserAddressApi(loc)),
        ...removedLocations.map(loc => RemoveUserAddressApi(loc.id))
    ]);
}