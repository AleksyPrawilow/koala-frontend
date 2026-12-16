
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import CreateEventPage from "./pages/CreateEventPage/CreateEventPage";
import CreateContentPage from "./pages/CreateContentPage/CreateContentPage";
import CreateTeamPage from "./pages/CreateTeamPage/CreateTeamPage";
import ContestPage from "./pages/ContestPage/ContestPage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/events/new" element={<CreateEventPage />} />
                <Route path="/content/new" element={<CreateContentPage />} />
                <Route path="/teams/new" element={<CreateTeamPage />} />
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/events/:id" element={<ContestPage />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
