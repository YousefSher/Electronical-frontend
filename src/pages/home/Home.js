import "./Home.style.css";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Alert from "../../common/alert/Alert.js";
import home_banner from "../../assets/images/Electronica_home_banner.jpg";
import refurbishment_marketplace from "../../assets/images/refurbishment_marketplace.jpg";
import store_trust from "../../assets/images/store_trust_score.jpg";
import visual_identifier from "../../assets/images/visual_product_finder.jpg";
import progress_circle from "../../assets/images/trust_score_progress_circle.png";
import NavBar from "../../common/Navbar/Navbar.js";
import ProductCard from "../../common/item-card/ProductCard.js";

export default function Home(){
    const { user, logout } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        async function fetch() {
            setLoading(true);
            try {
                //const res = await getTopProducts(5);
                //setProducts(res.products ?? []); 
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetch();
    }, []);
    return (
        <>
        <NavBar user={user} onLogout={logout} />
        <div className="home-container">
            <div className="section home-banner" style={{backgroundImage: `url(${home_banner})`}}>
                <p>
                    <span className="logo">Electronica.com</span>
                    <span className="subtitle">
                        An Electronics E-commerce platform that prioritizes store brand and identity to reward trust worthy electronic stores.
                    </span>
                </p>
            </div>
            <div className="section top-products">
                <h2 className="title"><span>Top</span> Performing Products</h2>
                <div className="grid">
                    {products.length === 0
                        ? <p className="product-search-empty">No products found.</p>
                        : products.map(product => <ProductCard key={product.id} product={product} />)
                    }
                </div>
            </div>

            <div className="section promo refurbishment-market" style={{backgroundImage: `url(${refurbishment_marketplace})`}}>
                <div className="content">
                    <h2 className="title">Refurbishment Market</h2>
                    <p className="text">
                        Enable users to sell used tech directly to local professional refurbishes.<br/>
                        Encouraging Reuse and Refurbishment of Electronic Devices to Reduce E-Waste
                    </p>
                    <a href="/refurbishment-market" className="btn">Check it out!</a>
                </div>
            </div>
            <div className="section promo store-trust" style={{backgroundImage: `url(${store_trust})`}}>
                <div className="content">
                    <div className="score-wrap">
                        <img src={progress_circle} alt="trust score progress circle"/>
                    </div>
                    <h2 className="title">Store Trust Score</h2>
                    <p className="text">
                        A trust score from 0-100 based on a weighted combination of customer feedback and store operational performance
                    </p>
                </div>
            </div>
            <div className="section promo visual-finder" style={{backgroundImage: `url(${visual_identifier})`}}>
                <div className="content">
                    <h2 className="title">Visual Product Finder</h2>
                    <p className="text">
                        Search for products by uploading a photo of the product.
                    </p>
                    <a href="/visual-finder" className="btn">Try it out!</a>
                </div>
            </div>
        </div>
        </>
    );
}