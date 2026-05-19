import {getProductQuestions,getProductReviews,GetProductPageService,postAnswer,postQuestion} from "./API/productPageService.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import "./product-details.style.css";
import Alert from "../../common/alert/Alert.js";
export default function ProductDetails() {
    const { user, loading: authLoading } = useAuth();
    const productId = useParams();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [qnas, setQnas] = useState([]);
    const navigate = useNavigate();
    const [ownerMode, setEditMode] = useState((user.role=="StoreOwner" && user.Id == ProductDetails.storeId));
    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            navigate("/login");
            return;
        }
        async function fetchDetails() {
            try {
                setQnas(await getProductQuestions(productId));
                setReviews(await getProductReviews(productId));
                setProduct(await GetProductPageService(productId));
            } catch (err) {
                setAlert({ statusCode: err.statusCode||500, message: err.message || "Failed to load product." });
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [qnas, reviews,authLoading]);
    function handleChange(e) {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    }
    function addReview(review){
        const newReview = {
            id: crypto.randomUUID(),
            fullAddress: location.fullAddress,
            latitude: location.latitude,
            longitude: location.longitude,
            isDefault: false
        };
        setForm(prev => ({
            ...prev,
            locations: [...prev.locations, newLoc]
        }));
        setMapOpen(false);
    }
    function addQnas(location){
        const newLoc = {
            id: crypto.randomUUID(),
            fullAddress: location.fullAddress,
            latitude: location.latitude,
            longitude: location.longitude,
            isDefault: false
        };
        setForm(prev => ({
            ...prev,
            locations: [...prev.locations, newLoc]
        }));
        setMapOpen(false);
    }
    function setDefaultLocation(id) {
        setForm(prev => ({
            ...prev,
            defaultLocationId: id,
            locations: prev.locations.map(loc => ({ ...loc, isDefault: loc.id === id }))
        }));
    }

    async function handleEdit() {
        if (!editMode) {
            setEditMode(true);
            return;
        }
        try {
            setAlert(null);
            await updateProfile(form, prevData);
            setPrevData({ phone: form.phone, locations: form.locations });
            setAlert({ statusCode: 200, message: "Profile updated successfully." });
            setEditMode(false);
        } catch (err) {
            setAlert({ statusCode: 500, message: err.message || "Failed to update profile." });
        }
    }

    function handleCancelEdit() {
        const addressesArray = Array.isArray(values.addresses)
            ? values.addresses
            : values.addresses?.$values || [];

        setForm({
            fullName: values.profileInfo?.fullName || "",
            username: values.profileInfo?.username || "",
            email: values.profileInfo?.email || "",
            creationDate: values.profileInfo?.creationDate || "",
            phone: values.phoneNumber?.phoneNumber || "",
            locations: addressesArray,
            defaultLocationId: addressesArray.find(a => a.isDefault)?.id || null
        });
        setEditMode(false);
        setAlert(null);
    }
    if (loading) return <div className="profile-status">Loading profile...</div>;
    if (!form) return <div className="profile-status error">Could not load profile.</div>;
    return (
        
    );
}