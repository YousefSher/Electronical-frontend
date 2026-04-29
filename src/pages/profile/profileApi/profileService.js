import {GetPhoneNumberApi, GetProfileInfoApi,GetUserAddressesApi,UpdatePhoneNumberApi,UpdateProfileInfoApi,addAddressApi, deleteAddressApi} from "./profileApi";
export const getProfileValues = async (userId,accessToken) => {
    const [profileInfo, phoneNumber, addresses] = await Promise.all([
        GetProfileInfoApi(userId,accessToken),
        GetPhoneNumberApi(userId,accessToken),
        GetUserAddressesApi(userId,accessToken)
    ]);
    return { profileInfo, phoneNumber, addresses };
};
export const updateProfile = async (data,prevLocations,accessToken) => {
    const newLocations = data.locations.filter(loc => !prevLocations.some(prev => prev.id === loc.id));
    const removedLocations = prevLocations.filter(prev => !data.locations.some(loc => loc.id === prev.id));
    await Promise.all([
        UpdateProfileInfoApi({
            fullName:data.fullName,
            email:data.email,
            username:data.username,
            creationDate:data.creationDate
        },accessToken),
        UpdatePhoneNumberApi(data.phone,accessToken),
        ...newLocations.map(loc => addAddressApi(loc, accessToken)),
        ...removedLocations.map(loc => deleteAddressApi(loc.id, accessToken))
    ]);
}