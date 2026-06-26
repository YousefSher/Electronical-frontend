<<<<<<< HEAD
import { authFetch } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/visualidentification";
=======
import { authFetch, fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL + "/api/visualidentification";
>>>>>>> 3d8e7db925affbf1783f6979e7bc4d6c04a38845

export async function IdentifyProductApi(imageFile) {
    const formData = new FormData();
    formData.append("image", imageFile);
    return authFetch(`${API_URL}/identify`, {
        method: "POST",
        body: formData
    });
}