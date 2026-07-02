import "./Home.style.css";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useState, useEffect } from "react";

import home_banner from "../../assets/images/Electronica_home_banner.jpg";
import refurbishment_marketplace from "../../assets/images/refurbishment_marketplace.jpg";
import store_trust from "../../assets/images/store_trust_score.jpg";
import visual_identifier from "../../assets/images/visual_product_finder.jpg";
import progress_circle from "../../assets/images/trust_score_progress_circle.png";

import NavBar from "../../common/Navbar/Navbar.js";
import ProductCard from "../../common/item-card/ProductCard.js";

import {
    searchProducts,
    getStoreTrustScoreAndImage
} from "../product-search/API/productSearchService.js";

export default function Home() {
    const { user, logout } = useAuth();

    const [topProducts, setTopProducts] = useState([]);
    const [storeInfo, setStoreInfo] = useState({});

    useEffect(() => {
        async function fetchTopRated() {
            try {
                const res = await searchProducts({
                    searchTerm: "",
                    page: 1,
                    pageSize: 5,
                    sortBy: "rating",
                    sortAscending: false,
                    includeOutOfStock: false,
                    condition: "new"
                });
                const products = res.products ?? [];
                setTopProducts(products);
                const info = {};
                await Promise.all(
                    products.map(async (product) => {
                        try {
                            info[product.storeId] = await getStoreTrustScoreAndImage(product.storeId);
                        } catch (err) {
                            console.error(`Failed to load store ${product.storeId}`, err);
                        }
                    })
                );
                setStoreInfo(info);
            } catch (err) {
                console.error("Failed to fetch top products:", err);
            }
        }

        fetchTopRated();
    }, []);

    return (
        <>
            <NavBar user={user} onLogout={logout} />

            <div className="home-container">
                <div
                    className="section home-banner"
                    style={{ backgroundImage: `url(${home_banner})` }}
                >
                    <p>
                        <span className="logo">Electronica.com</span>
                        <span className="subtitle">
                            An Electronics E-commerce platform that prioritizes
                            store brand and identity to reward trustworthy
                            electronic stores.
                        </span>
                    </p>
                </div>

                <div className="section top-products">
                    <h2 className="title">
                        <span>Top</span> Performing Products
                    </h2>

                    <div className="grid">
                        {topProducts.length === 0 ? (
                            <p className="product-search-empty">
                                No products found.
                            </p>
                        ) : (
                            topProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    trustScore={storeInfo[product.storeId]?.score}
                                    storeImage={storeInfo[product.storeId]?.image}
                                />
                            ))
                        )}
                    </div>
                </div>

                <div
                    className="section promo refurbishment-market"
                    style={{
                        backgroundImage: `url(${refurbishment_marketplace})`
                    }}
                >
                    <div className="content">
                        <h2 className="title">Refurbishment Market</h2>
                        <p className="text">
                            Enable users to sell used tech directly to local
                            professional refurbishers.
                            <br />
                            Encouraging reuse and refurbishment of electronic
                            devices to reduce e-waste.
                        </p>

                        <a
                            href="/refurbishment-market"
                            className="btn"
                        >
                            Check it out!
                        </a>
                    </div>
                </div>

                <div
                    className="section promo store-trust"
                    style={{ backgroundImage: `url(${store_trust})` }}
                >
                    <div className="content">
                        <div className="score-wrap">
                            <img
                                src={progress_circle}
                                alt="trust score progress circle"
                            />
                        </div>

                        <h2 className="title">
                            Store Trust Score
                        </h2>

                        <p className="text">
                            A trust score from 0-100 based on a weighted
                            combination of customer feedback and store
                            operational performance.
                        </p>
                    </div>
                </div>

                <div
                    className="section promo visual-finder"
                    style={{
                        backgroundImage: `url(${visual_identifier})`
                    }}
                >
                    <div className="content">
                        <h2 className="title">
                            Visual Product Finder
                        </h2>

                        <p className="text">
                            Search for products by uploading a photo of the
                            product.
                        </p>

                        <a
                            href="/visual-finder"
                            className="btn"
                        >
                            Try it out!
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}