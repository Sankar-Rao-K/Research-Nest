import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { homeByRole } from "@/layouts/navConfig";

const Index = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={homeByRole[user.role]} replace />;
};

export default Index;
