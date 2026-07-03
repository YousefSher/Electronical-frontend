import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import "./auth-pages.style.css";
import logo from "./../../assets/brand/logo.png";
import authImage from "./../../assets/images/login_back.png";
import { login, register } from "./../../setup/auth/authService.js";
import { useAuth } from "./../../setup/app-context-manager/AuthContext.js";
import Alert from "../../common/alert/Alert.js";
import NavBar from "../../common/Navbar/Navbar.js";
export default function Auth() {
    const location = useLocation();
    const { setUserData, setToken, user } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState("login");
    const [alertData, setAlertData] = useState(null);
    const [form, setForm] = useState({
        role: "Customer",
        first: "",
        middle: "",
        last: "",
        email: "",
        username: "",
        password: ""
    });
    const step1Data = location.state?.step1Data;
    const alertR = location.state?.alertData;
    useEffect(() => {
        if (alertR) setAlertData(alertR);
        if (step1Data) {
            setForm({ ...step1Data });
            setMode("signup");
        }
    }, []);
    function resetForm() {
        setForm({ role: "Customer", first: "", middle: "", last: "", email: "", username: "", password: "" });
    }
    function updateField(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }
    function updateNameField(e) {
        const cleaned = e.target.value.replace(/[0-9]/g, "");
        setForm(prev => ({ ...prev, [e.target.name]: cleaned }));
    }
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            if (mode === "login") {
                const responseData = await login(form.email, form.password);
                const mappedUser = {
                    userId: responseData.userId,
                    role: responseData.role || form.role,
                    email: responseData.email,
                    username: responseData.username,
                    fullName: responseData.first + ' ' + responseData.middle + ' ' + responseData.last,
                    storeId: responseData.storeId
                };

                setUserData(mappedUser);
                setToken(responseData.jwt);
                navigate(`/home`);
                resetForm();
            } else if (mode === "signup" && form.role === "StoreOwner") {
                const fullName = `${form.first ?? ""} ${form.middle ?? ""} ${form.last ?? ""}`.trim();
                await register(fullName, form.email, form.username, form.password, form.role);
                const responseData = await login(form.email, form.password);

                const mappedUser = {
                    userId: responseData.userId,
                    role: responseData.role || form.role,
                    email: responseData.email,
                    username: responseData.username,
                    fullName: responseData.first + ' ' + responseData.middle + ' ' + responseData.last,
                    storeId: responseData.storeId
                };

                setUserData(mappedUser);
                setToken(responseData.jwt);
                setAlertData({ message: "Account created! Redirecting to store application...", statusCode: 200, id: Date.now() });
                resetForm();
                setTimeout(() => navigate("/store/application-step2"), 1000);
            } else if (mode === "signup" && form.role === "Customer") {
                const fullName = `${form.first ?? ""} ${form.middle ?? ""} ${form.last ?? ""}`.trim();
                await register(fullName, form.email, form.username, form.password, form.role);
                setAlertData({ message: "Registration successful! Please check your email.", statusCode: 200, id: Date.now() });
                setMode("login");
                resetForm();
            }
        } catch (error) {
            setAlertData({ message: error.message, statusCode: error.status, id: Date.now() });
            console.error("Error submitting form:", { message: error.message || error, statusCode: error.status });
        }
    }
    return (
        <>
            <NavBar />
            <div className="login-container">
                <div className="login-left">
                    <div className="login-tabs">
                        <span
                            className={mode === "login" ? "active" : ""}
                            onClick={() => setMode("login")}
                        >
                            Login
                        </span>
                        <span
                            className={mode === "signup" ? "active" : ""}
                            onClick={() => setMode("signup")}
                        >
                            Sign up
                        </span>
                    </div>
                    <br />
                    <div className="login-box">
                        {alertData && (
                            <Alert key={alertData.id} message={alertData.message} statusCode={alertData.statusCode} />
                        )}
                        <div className="logo-title">
                            <img src={logo} alt="logo" />
                            <h2>
                                {mode === "login"
                                    ? "Welcome back!"
                                    : "Join Electronica Today!"}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit}>
                            {mode === "signup" && (
                                <>
                                    <label>* Role</label>
                                    <select
                                        required
                                        name="role"
                                        value={form.role} onChange={updateField}
                                    >
                                        <option value="Customer">Customer</option>
                                        <option value="StoreOwner">Store Owner</option>
                                    </select>
                                    <label>* Full name</label>
                                    <input
                                        name="first"
                                        type="text"
                                        placeholder="First Name"
                                        value={form.first ?? ""}
                                        onKeyDown={(e) => { if (/[0-9]/.test(e.key)) e.preventDefault(); }}
                                        onPaste={(e) => { if (/[0-9]/.test(e.clipboardData.getData("text"))) e.preventDefault(); }}
                                        onChange={updateNameField}
                                    />
                                    <input
                                        name="middle"
                                        type="text"
                                        placeholder="Middle Name"
                                        value={form.middle ?? ""}
                                        onKeyDown={(e) => { if (/[0-9]/.test(e.key)) e.preventDefault(); }}
                                        onPaste={(e) => { if (/[0-9]/.test(e.clipboardData.getData("text"))) e.preventDefault(); }}
                                        onChange={updateNameField}
                                    />
                                    <input
                                        name="last"
                                        type="text"
                                        placeholder="Last Name"
                                        value={form.last ?? ""}
                                        onKeyDown={(e) => { if (/[0-9]/.test(e.key)) e.preventDefault(); }}
                                        onPaste={(e) => { if (/[0-9]/.test(e.clipboardData.getData("text"))) e.preventDefault(); }}
                                        onChange={updateNameField}
                                    />
                                    <label>* Email Address</label>
                                    <small style={{ display: 'block', color: 'gray', fontSize: '12px', marginTop: '-2px', marginBottom: '8px', lineHeight: '1.5' }}>You should activate your account through this email within 30-days.</small>
                                    <input
                                        required
                                        type="email"
                                        name="email"
                                        placeholder="Email Address"
                                        maxLength={256}
                                        value={form.email}
                                        onChange={updateField}
                                        pattern=".+@gmail\.com"
                                        title="Please enter a Gmail address"
                                    />
                                    <label>* Username</label>
                                    <input
                                        required
                                        name="username"
                                        placeholder="Username"
                                        value={form.username}
                                        onChange={updateField}
                                        maxLength={20}
                                    />
                                </>
                            )}
                            {mode === "login" && (
                                <>
                                    <label >* Username or Email</label>
                                    <input
                                        name="email"
                                        value={form.email}
                                        placeholder="Enter your username or email"
                                        onChange={updateField}
                                        maxLength="256"
                                    />
                                </>
                            )}
                            <label>* Password</label>
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                placeholder="Password"
                                onChange={updateField}
                                maxLength="100"
                            />
                            <button type="submit">
                                {mode === "login" ? "Login" : "Join"}
                            </button>
                        </form>
                        {mode === "login" && (
                            <Link to="/forgot-password" className="reset-password">
                                Forgot Password?
                            </Link>
                        )}
                    </div>
                </div>
                <div className="login-right">
                    <img src={authImage} alt="auth illustration" />
                </div>
            </div></>
    );
}