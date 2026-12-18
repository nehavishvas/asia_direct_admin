import React, { useEffect } from "react";
import SideBar from "./components/Sidebar/SideBar";
import Header from "./components/Header/Header";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AiChatWidget from "./components/ai/AiChatWidget";
import { toast } from "react-toastify";
import { useStaffPermissions } from "./utils/permissions";
import { clearAuthSession } from "./utils/security";

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export default function Admin() {
  const navigate = useNavigate();
  const path = useLocation();
  const { permissionsLoaded, canAccessRoute } = useStaffPermissions();

  useEffect(() => {
    const current_user = JSON.parse(localStorage.getItem("data123") || "null");
    if (!current_user) {
      navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    let timerId;
    const resetIdleTimer = () => {
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => {
        clearAuthSession();
        toast.info("Session expired due to inactivity. Please log in again.");
        navigate("/");
      }, IDLE_TIMEOUT_MS);
    };

    const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      if (timerId) clearTimeout(timerId);
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [navigate]);

  const isRouteAllowed = !permissionsLoaded ? null : canAccessRoute(path.pathname);

  return (
    <>
      <SideBar>
        <Header />
        {isRouteAllowed === null ? (
          <div className="loader-container">
            <div className="loader"></div>
            <p className="loader-text">Loading...</p>
          </div>
        ) : isRouteAllowed === false ? (
          <div className="wpWrapper">
            <div className="container-fluid">
              <div className="text-center mt-5">
                <h3 className="text-danger">
                  You don't have permission to access this page
                </h3>
              </div>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
        <AiChatWidget />
      </SideBar>
    </>
  );
}
