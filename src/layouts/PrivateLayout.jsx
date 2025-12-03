import Spinner from "../components/common/Spinner";
import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

const PrivateLayout = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                <Spinner size={40} />
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    return <Outlet />;
};

export default PrivateLayout;
