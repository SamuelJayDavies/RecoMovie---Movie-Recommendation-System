import React from "react"
import {useNavigate} from "react-router-dom"
import "./style.css";

const WelcomePage = () => {
    const navigate = useNavigate();

    const handleQuickRecommend = () => {
        localStorage.removeItem("authToken"); 
        navigate("/quick-recommend");
      };

    return (
        <div className="background">
            <div className="pannel">
                <h1>Welcome to <br></br>RecoMovie</h1>
                <div className="content-area">
                    <h2>Ready to discover <br></br>your next favourite movie?</h2>
                    <hr></hr>
                    <h2>Where would you like to begin?</h2>
                    <div className="button-options">
                        <button onClick={() => navigate("/signup")}>Get Started</button>
                        <button onClick={() => navigate("/login")}>Login</button>
                        <button onClick={handleQuickRecommend} id="highlighed-btn">Quick Recommendation</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WelcomePage;