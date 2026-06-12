import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface AuthGuardProps {
  children: React.ReactNode;
}

const AuthGuard = ({ children }: AuthGuardProps) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("echo_logged_in") !== "true") {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  if (localStorage.getItem("echo_logged_in") !== "true") {
    return null;
  }

  return <>{children}</>;
};

export default AuthGuard;
