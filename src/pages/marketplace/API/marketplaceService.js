import { handleApiResponse } from "../../../setup/api-helpers.js";
import {
    SearchListingsApi,
    GetListingPageApi,
    CreateListingApi,
    UpdateListingApi,
    DeleteListingApi,
    AskQuestionApi,
    AnswerQuestionApi,
    PlaceBidApi,
    AcceptBidApi,
    UpdateBidApi,
    WithdrawBidApi,
} from "./marketplaceApi.js";

// ─── Search/Browse Listings ─────────────────────────────────────────────

export async function SearchListings(params) {
    const response = await SearchListingsApi(params);
    const data = await handleApiResponse(response, "Failed to search listings");
    let result = data.data || data;
    // Unwrap $values if present
    if (result?.$values) result = result.$values;
    return result;
}

// ─── Get Listing Page Details ─────────────────────────────────────────────

export async function GetListingPage(listingId) {
    const response = await GetListingPageApi(listingId);
    let data = await handleApiResponse(response, "Failed to load listing");
    data = data.data || data;
    // Unwrap $values for arrays
    if (data) {
        data.imageUrls = data.imageUrls?.$values || data.imageUrls || [];
        data.bids = data.bids?.$values || data.bids || [];
        data.qAs = data.qAs?.$values || data.qas?.$values || data.QAs?.$values || data.qAs || data.qas || data.QAs || [];
    }
    return data;
}

// ─── Create Listing ─────────────────────────────────────────────────────────

export async function CreateListing(request) {
    const response = await CreateListingApi(request);
    return handleApiResponse(response, "Failed to create listing");
}

// ─── Update Listing ───────────────────────────────────────────────────────

export async function UpdateListing(listingId, request) {
    const response = await UpdateListingApi(listingId, request);
    return handleApiResponse(response, "Failed to update listing");
}

// ─── Delete Listing ───────────────────────────────────────────────────────

export async function DeleteListing(listingId) {
    const response = await DeleteListingApi(listingId);
    return handleApiResponse(response, "Failed to delete listing");
}

// ─── Ask Question ──────────────────────────────────────────────────────────

export async function AskQuestion(request) {
    const response = await AskQuestionApi(request);
    return handleApiResponse(response, "Failed to ask question");
}

// ─── Answer Question ───────────────────────────────────────────────────────

export async function AnswerQuestion(request) {
    const response = await AnswerQuestionApi(request);
    return handleApiResponse(response, "Failed to answer question");
}

// ─── Place Bid ─────────────────────────────────────────────────────────────

export async function PlaceBid(request) {
    const response = await PlaceBidApi(request);
    return handleApiResponse(response, "Failed to place bid");
}

// ─── Accept Bid ────────────────────────────────────────────────────────────

export async function AcceptBid(request) {
    const response = await AcceptBidApi(request);
    return handleApiResponse(response, "Failed to accept bid");
}

// ─── Update Bid ────────────────────────────────────────────────────────────

export async function UpdateBid(bidId, request) {
    const response = await UpdateBidApi(bidId, request);
    return handleApiResponse(response, "Failed to update bid");
}

// ─── Withdraw Bid ────────────────────────────────────────────────────────────

export async function WithdrawBid(bidId) {
    const response = await WithdrawBidApi(bidId);
    return handleApiResponse(response, "Failed to withdraw bid");
}
