import logo from './logo.svg';
import './App.css';

import { BrowserRouter, Routes, Route} from "react-router-dom"
import WelcomePage from "./components/Welcomepage";
import SignupPage from "./components/SignupPage";
import LoginPage from "./components/LoginPage";

import QuickRecommendPage from './components/QuickRecommendPage';
import FeaturedDemographicPage from './components/FeaturedDemographicPage';
import MovieDetailPage from './components/MovieDetailPage';
import TopRatedPage from './components/TopRatedPage';
import ContentBasedPage from './components/ContentBasedPage';
import ContentBasedSearchPage from './components/ContentBasedSearchPage';
import CollaboraitveBasedPage from './components/CollaborativeBasedPage';
import CollaborativeBasedSearchPage from './components/CollaborativeBasedSearchPage';
//import GenreDemographicPage from './components/GenreDemographicPage';
//import ActorDemographicPage from './components/ActorDemographicPage';
//import CustomDemographicPage from './components/CustomDemographicPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />}/>
        <Route path="/signup" element={<SignupPage />}/>
        <Route path="/login" element={<LoginPage />}/>

        <Route path="/quick-recommend" element={<QuickRecommendPage />}/>
        <Route path="/movie/:movie_id" element={<MovieDetailPage />}/>

        <Route path="/quick-recommend/Featured" element={<FeaturedDemographicPage />}/>
        <Route path="/featured/:slug" element={<TopRatedPage />} />

        <Route path="/recommend/search" element={<ContentBasedSearchPage />} />
        <Route path="/recommend/content-based/:title" element={<ContentBasedPage />} />

        <Route path="/recommend/collaborative" element={<CollaborativeBasedSearchPage />} />
        <Route path="/recommend/collaborative/:title" element={<CollaboraitveBasedPage />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;