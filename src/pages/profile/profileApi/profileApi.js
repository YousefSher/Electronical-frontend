import { authFetch } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/profile";
export async function GetProfileInfoApi(){
    return authFetch(API_URL+"/profile-info", {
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
export async function addAddressApi(address, latitude, longitude) {
    const response = await authFetch(`${API_URL}/address`, {
        method: "POST",
        body: JSON.stringify({
            fullAddress: address,
            latitude: latitude,
            longitude: longitude
        })
    });

    const text = await response.text();
    console.log("STATUS:", response.status);
    console.log("RAW RESPONSE:", text);

    if (!response.ok) {
        const errData = text ? JSON.parse(text) : {};
        const error = new Error(errData.message || "Failed to add address");
        error.status = response.status;
        throw error;
    }

    return text ? JSON.parse(text) : null;
}
export async function deleteAddressApi(addressId){
    return authFetch(`${API_URL}/address/${addressId}`, {
        method: "DELETE"
    });
}
export async function SetDefaultAddress( addressId){
    return authFetch(`${API_URL}/set-default-address/${addressId}`, {
        method: "PUT"
    });
}
