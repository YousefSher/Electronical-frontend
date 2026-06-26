import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL + "/api/visualidentification";

export async function IdentifyProductApi(imageFile) {
    const formData = new FormData();
    formData.append("image", imageFile);
    return authFetch(`${API_URL}/identify`, {
        method: "POST",
        body: formData
    });
}