import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import "./style.css";

const SignupPage = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        username: "",
        dob: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        if (form.password !== form.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }
    
        try {
            const response = await fetch('http://localhost:8000/api/signup/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: form.username,
                    email: form.email,
                    password: form.password,
                    dob: form.dob,
                }),
            });
    
            const data = await response.json();
    
            if (response.ok) {
                localStorage.setItem("authToken", data.token);
    
                alert("Signup successful!");
                navigate("/quick-recommend"); 
            } else {
                alert(data.error || "Signup failed. Please try again.");
            }
        } catch (error) {
            console.error("Failed to sign up");
            alert("An error occurred. Please try again later.");
        }
    };

    return (
        <div className="background">
            <div className="pannel">
                <h1>Welcome to <br></br>RecoMovie</h1>
                <div className="content-area">
                    <h2>Ready to discover your next favourite movie?</h2>
                    <hr></hr>
                    <h2>Sign up to get started!</h2>
                    <form className="signup-form" onSubmit={handleSubmit}>
                        <div className="form-row">
                            <input type="text" placeholder="Username" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} required/>
                            <input type="date" value={form.dob} onChange={(e) => setForm({...form, dob: e.target.value})} required/>
                        </div>
                        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required/>
                        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required/>
                        <input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => setForm({...form, confirmPassword: e.target.value})} required/>
                        <button id="highlighed-btn" type="submit">Sign Up</button>
                    </form>
                    <p>Already have an account? <span onClick={() => navigate("/login")}>Login</span></p>
                </div>
            </div>
        </div>
    );
}

export default SignupPage;