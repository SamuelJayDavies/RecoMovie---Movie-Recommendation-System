import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./style.css"; 

const LoginPage = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    localStorage.removeItem("authToken");

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        try {
            const response = await axios.post("http://localhost:8000/api/token-login/", {
                username: form.email,
                password: form.password,
            });
    
            const token = response.data.token;
            localStorage.setItem("authToken", token);
    
            alert("Login successful!");
            navigate("/quick-recommend");
        } catch (error) {
            console.error(error);
            alert("Login failed. Please check your credentials.");
        }
    };

    return (
        <div className="background">
            <div className="pannel">
                <h1>Welcome Back <br></br> to RecoMovie</h1>
                <div className="content-area">
                    <h2>Log into your account</h2>
                    <hr></hr>
                    <form className="login-form" onSubmit={handleSubmit}>
                        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required/>
                        <button type="submit" id="highlighted-btn">Login</button>
                    </form>
                    <p>Don't have an account? <span onClick={() => navigate("/signup")}>Sign Up</span></p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
