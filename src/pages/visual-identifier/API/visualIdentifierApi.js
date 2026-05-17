import { authFetch,fetchNoAuth } from "../../../setup/fetch.js";
const API_URL = process.env.REACT_APP_API_URL+"/api/visualidentification";

export async function IdentifyProductApi(image) {//takes IFormFile? Image
    return authFetch(`${API_URL}/identify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image })
    });
}
/*
RETURNS
public class ProductRecognitionResultDto
{
    public string Outcome { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public List<IdentifiedProductDto> IdentifiedProducts { get; set; } = new();

}
public class IdentifiedProductDto
{
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Year { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public double ConfidenceScore { get; set; }
}

*/