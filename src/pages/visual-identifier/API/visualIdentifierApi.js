import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/visualidentification";

export async function IdentifyProductApi(image) {//takes IFormFile? Image
    return authFetch(`${API_URL}/identify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image })
    });
}
