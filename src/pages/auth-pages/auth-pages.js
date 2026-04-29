import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./auth-pages.style.css";
import logo from "./../../assets/brand/logo.png";
import authImage from "./../../assets/images/login_back.png";
import { login,register } from "./../../setup/auth/authService.js";
import { useAuth } from "./../../setup/app-context-manager/AuthContext.js";
import Alert from "../../common/alert/Alert.js";
export default function Auth() {
    const { setUser, setAccessToken } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState("login");
    const [alert, setAlert] = useState(null);
    const [form, setForm] = useState({
        role: "",
        fullName: "",
        email: "",
        username: "",
        password: ""
    });
    function updateField(e){
        setForm({...form, [e.target.name]: e.target.value});
    }
    async function handleSubmit(e){
        e.preventDefault();
        try {
            if(mode === "login"){
                const userData = await login(form.email, form.password);
                setUser(userData);
                setAccessToken(userData.jwt);
                navigate(`/profile/${userData.userId}`);
            }else if (mode === "signup" && form.role === "StoreOwner") {
                navigate("/store/application-step2", {
                    state: form
                });
            }else if(mode === "signup" && form.role === "Customer"){
                await register(form.fullName, form.email, form.username, form.password, form.role);
                setAlert({ message: "Registration successful! Please check your email.", statusCode: 200 });
                setMode("login");
            }
        } catch (error) {
            setAlert({ message: error.message, statusCode: error.status });
            console.error("Error submitting form:", error);
        }
    }
    return (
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
                    {alert && (
                        <Alert
                            key={alert.message}
                            message={alert.message}
                            statusCode={alert.statusCode}
                        />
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
                                    onChange={updateField}
                                    defaultValue="Choose customer or Store Owner"
                                >
                                    <option value="Customer">Customer</option>
                                    <option value="StoreOwner">Store Owner</option>
                                </select>
                                <label>Full name</label>
                                <input
                                required
                                    name="fullName"
                                    placeholder="Full name"
                                    onChange={updateField}
                                />
                                <label>Email Address</label>
                                <input
                                required
                                    type="email"
                                    name="email"
                                    placeholder="Email Address"
                                    onChange={updateField}
                                />
                                <label>Username</label>
                                <input
                                required
                                    name="username"
                                    placeholder="Username"
                                    onChange={updateField}
                                />
                            </>
                        )}
                        {mode === "login" && (
                            <input
                                name="email"
                                placeholder="Enter your username or email"
                                onChange={updateField}
                            />
                        )}
                        <label>Password</label>
                        <input
                        required
                            type="password"
                            name="password"
                            placeholder="Password"
                            onChange={updateField}
                        />
                        <button type="submit">
                            {mode === "login" ? "Login" : "Join"}
                        </button>
                    </form>
                    {mode === "login" && (
                        <Link to="/reset-password">
                            <button className="reset-password" type="button">Reset Password</button>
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