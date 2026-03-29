import { useAuth } from "../../../setup/app-context-manager/AuthContext";
const API_URL = `${process.env.APP_URL}/users`;
const { accessToken, setAccessToken, logout, user } = useAuth();
import { authFetch } from "../../../setup/fetch";

export async function GetProfileInfoApi(){
    return authFetch(`${API_URL}/profile-info`, {
        method: "GET"
    });
}
export async function UpdateProfileInfoApi(params){//fullName, username updating
    return authFetch(`${API_URL}/profile-info`, {
        method: "PUT",
        body: JSON.stringify(params)
    });
}
export async function GetPhoneNumberApi(){
    return authFetch(`${API_URL}/phone-number`, {
        method: "GET"
    });
}
export async function UpdatePhoneNumberApi(phoneNumber){
    return authFetch(`${API_URL}/phone-number`, {
        method: "PUT",
        body: JSON.stringify({ PhoneNumber:phoneNumber })
    });
}
export async function DeletePhoneNumberApi(){
    return authFetch(`${API_URL}/phone-number`, {
        method: "DELETE"
    });
}
export async function GetUserAddressesApi(){
    return authFetch(`${API_URL}/addresses`, {
        method: "GET"
    });
}
export async function addAddressApi(adress, latitude, longitude){
    return authFetch(`${API_URL}/addresses`, {
        method: "POST",
        body: JSON.stringify({ Address: adress, Latitude: latitude, Longitude: longitude })
    });
}
export async function deleteAddressApi(addressId){
    return authFetch(`${API_URL}/addresses/${addressId}`, {
        method: "DELETE"
    });
}
export async function SetDefaultAddress(addressId){
    return authFetch(`${API_URL}/addresses/${addressId}`, {
        method: "PUT"
    });
}
