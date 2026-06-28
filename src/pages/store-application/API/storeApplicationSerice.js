import { storeOwnerApplicationApi } from "./storeApplicationApi";
export async function storeOwnerApplication(UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations) {
    const data = {
        UserId: UserId,
        StoreName: StoreName,
        OwnerName: OwnerName,
        OwnerNationalID: OwnerNationalID,
        TRN: TRN,
        Specialty: Specialty,
        RefundPolicy: RefundPolicy,
        Locations: Locations
    }
    const res = await storeOwnerApplicationApi(data);
    if (!res.success) {
        const error = new Error(res.message + res.errors?.join(", ") || "Form failed.");
        error.status = 400;
        throw error;
    }
    return res;
}