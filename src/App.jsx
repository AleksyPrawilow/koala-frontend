
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import HomePage from "./pages/HomePage/HomePage";
import CreateEventPage from "./pages/CreateEventPage/CreateEventPage";
import CreateContentPage from "./pages/CreateContentPage/CreateContentPage";
import CreateTeamPage from "./pages/CreateTeamPage/CreateTeamPage";
import ContestPage from "./pages/ContestPage/ContestPage";
import OrganiserPanelPage from "./pages/OrganiserPanelPage/OrganiserPanelPage";

const EventTasksPage = lazy(() => import("./pages/EventTasksPage/EventTasksPage"));

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/events/new" element={<CreateEventPage />} />
                <Route path="/content/new" element={<CreateContentPage />} />
                <Route path="/teams/new" element={<CreateTeamPage />} />
                <Route path="/events/:id/teams/new" element={<CreateTeamPage />} />
                <Route path="/" element={<HomePage />} />
                <Route path="/organiser" element={<OrganiserPanelPage />} />
                <Route
                    path="/events/:id/tasks"
                    element={
                        <Suspense fallback={<div role="status">Ładowanie zadań...</div>}>
                            <EventTasksPage />
                        </Suspense>
                    }
                />
                <Route path="/events/:id" element={<ContestPage />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
