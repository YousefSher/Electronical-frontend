import { storeOwnerApplicationApi } from "./storeApplicationApi";

const VALID_SPECIALTIES = [0, 1, 2];

function validate(OwnerName, OwnerNationalID, TRN, Specialty, Locations) {

    if (/[0-9]/.test(OwnerName))
        throw Object.assign(new Error("Owner name must not contain numbers."), { status: 400 });

    if (!/^\d+$/.test(OwnerNationalID))
        throw Object.assign(new Error("Owner national ID must contain only numbers."), { status: 400 });
    if (!/^\d+$/.test(TRN))
        throw Object.assign(new Error("TRN must contain only numbers."), { status: 400 });

    if (!VALID_SPECIALTIES.includes(Number(Specialty)))
        throw Object.assign(new Error("Invalid specialty selected."), { status: 400 });

    if (!Locations || Locations.length === 0)
        throw Object.assign(new Error("At least one location is required."), { status: 400 });
}

export async function storeOwnerApplication(UserId, StoreName, OwnerName, OwnerNationalID, TRN, Specialty, RefundPolicy, Locations) {
    validate(OwnerName, OwnerNationalID, TRN, Specialty, Locations);

    const data = {
        UserId,
        StoreName,
        OwnerName,
        OwnerNationalID,
        TRN,
        Specialty,
        RefundPolicy,
        Locations
    };

    const res = await storeOwnerApplicationApi(data);
    if (!res.success) {
        const error = new Error(res.message + res.errors?.join(", ") || "Form failed.");
        error.status = 400;
        throw error;
    }
    return res;
}