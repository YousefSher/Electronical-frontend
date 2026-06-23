import { useState, useEffect } from "react";
import { useNavigate, Link,useLocation } from "react-router-dom";
import "./auth-pages.style.css";
import logo from "./../../assets/brand/logo.png";
import authImage from "./../../assets/images/login_back.png";
import { login,register } from "./../../setup/auth/authService.js";
import { useAuth } from "./../../setup/app-context-manager/AuthContext.js";
import Alert from "../../common/alert/Alert.js";
export default function Auth(){
    const location = useLocation();
    const { setUserData, setToken, user } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState("login");
    const [alertData, setAlertData] = useState(null);
    const [form, setForm] = useState({
        role: "Customer",
        fullName: "",
        email: "",
        username: "",
        password: ""
    });
    const step1Data = location.state?.step1Data;
    const alertR = location.state?.alertData;
    useEffect(() => {
        if (alertR) setAlertData(alertR);
        if (step1Data) {
            setForm({...step1Data});
            setMode("signup");
        }
    }, []);
    function resetForm(){
        setForm({ role: "Customer", fullName: "", email: "", username: "", password: "" });
    }
    function updateField(e){
        setForm({...form, [e.target.name]: e.target.value});
    }
    async function handleSubmit(e){
        e.preventDefault();
        try {
            if(mode === "login"){
                const userData = await login(form.email, form.password); 
                setUserData(userData);
                setToken(userData.jwt);
                navigate(`/profile`);
                resetForm();
            }else if (mode === "signup" && form.role === "StoreOwner"){
                console.log("Submitting role:", form.role);
                let registeredUser;
                try {
                    registeredUser = await register(step1Data.fullName, step1Data.email, step1Data.username, step1Data.password, step1Data.role);
                    setTimeout(() => navigate("/store/application-step2", {
                        state: { form, registeredUser }
                    }), 2000);
                } catch (error) {
                    setAlertData({ message: "Error registering: " + (error.message || ""), statusCode: error.status || 500, id: Date.now() });
                }
            }else if(mode === "signup" && form.role === "Customer"){
                await register(form.fullName, form.email, form.username, form.password, form.role);
                    setAlertData({ message: "Registration successful! Please check your email.", statusCode: 200, id: Date.now() });
                setMode("login");
                resetForm();
            }
        }catch (error){
            setAlertData({ message: error.message, statusCode: error.status, id: Date.now() });
            console.error("Error submitting form:", { message: error.message||error, statusCode: error.status });
        }
    }
    return(
        <div className="login-container">
            <div className="login-left">
                <div className="login-tabs">
                    <span 
                        className={mode==="login" ? "active":""}
                        onClick={()=>setMode("login")}
                    >
                        Login
                    </span>
                    <span 
                        className={mode==="signup" ? "active":""}
                        onClick={()=>setMode("signup")}
                    >
                        Sign up
                    </span>
                </div>
                <div className="login-box">
                    {alertData && (
                        <Alert key={alertData.id} message={alertData.message} statusCode={alertData.statusCode} />
                    )}
                    <div className="logo-title">
                        <img src={logo} alt="logo"/>
                        <h2>
                            {mode === "login"
                                ? "Welcome back!"
                                : "Join Electronica Today!"}
                        </h2>
                    </div>
                    <form onSubmit={handleSubmit}>
                        {mode === "signup" && (
                            <>
                                <label>Role</label>
                                <select
                                required
                                    name="role"
                                    value={form.role} onChange={updateField}
                                >
                                    <option value="Customer">Customer</option>
                                    <option value="StoreOwner">Store Owner</option>
                                </select>
                                <label>Full name</label>
                                <input
                                required
                                    name="fullName"
                                    value={form.fullName}
                                    placeholder="Full name"
                                    onChange={updateField}
                                />
                                <label>Email Address</label>
                                <input
                                required
                                    type="email"
                                    name="email"
                                    placeholder="Email Address"
                                    value={form.email}
                                    onChange={updateField}
                                />
                                <label>Username</label>
                                <input
                                required
                                    name="username"
                                    placeholder="Username"
                                    value={form.username}
                                    onChange={updateField}
                                />
                            </>
                        )}
                        {mode === "login" && (
                            <input
                                name="email"
                                value={form.email}
                                placeholder="Enter your username or email"
                                onChange={updateField}
                            />
                        )}
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            placeholder="Password"
                            onChange={updateField}
                        />
                        <button type="submit">
                            {mode === "login" ? "Login" : "Join"}
                        </button>
                    </form>
                    {mode === "login" && (
                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>
                    )}
                </div>
            </div>
            <div className="login-right">
                <img src={authImage} alt="auth illustration"/>
            </div>
        </div>
    );
}