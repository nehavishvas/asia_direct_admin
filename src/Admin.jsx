import React, { useEffect } from "react";
import SideBar from "./components/Sidebar/SideBar";
import Header from "./components/Header/Header";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AiChatWidget from "./components/ai/AiChatWidget";
import { useStaffPermissions } from "./utils/permissions";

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
