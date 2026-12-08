import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowBack } from "@mui/icons-material";
import { toast } from "react-toastify";
import { clearPermissionCache } from "../utils/permissions";

const SECTION_MENUS = {
  Dashboard: ["Dashboard"],
  Enquiries: [
    "Freight by Admin",
    "Freight by User",
    "Custom by Admin",
    "Custom by User",
    "Dispute",
    "Notifications",
  ],
  "Freight Management": [
    "Freight Orders",
    "Shipments",
    "Released Dashboard",
    "Clearance Order",
  ],
  Accounts: ["Accounts"],
  Reports: ["Reports"],
  Warehouse: [
    "Warehouse Order",
    "Supplier Warehouse Order",
    "Batches",
    "Collection & Delivery",
  ],
  "Scanning & Tracking Orders": ["Scanning & Tracking Orders"],
  Imports: ["Excel"],
  "User Management": [
    "Manage Customers",
    "Manage Supplier",
    "Manage Staff",
    "Company Address",
  ],
  "Facilities Management": ["Facilities Management"],
  "Client KPI Module": ["Client KPI Module"],
  "User Control": [
    "Task Manager",
    "Contact Us",
    "Country Of Origin",
    "Add Links",
    "Terms and Conditions",
    "Privacy Policy",
    "Files & Storage",
  ],
};

const getMenuRouteIds = (menu) => {
  if (Array.isArray(menu?.sub_menus) && menu.sub_menus.length > 0) {
    return menu.sub_menus.flatMap((sub) =>
      (sub?.menu_Routes || []).map((r) => String(r.id))
    );
  }
  return (menu?.menu_Routes || []).map((r) => String(r.id));
};

const extractCheckedRouteIds = (menus = []) => {
  const checked = new Set();
  menus.forEach((menu) => {
    (menu?.menu_Routes || []).forEach((route) => {
      if (Number(route?.is_checked) === 1) {
        checked.add(String(route.id));
      }
    });
    (menu?.sub_menus || []).forEach((sub) => {
      (sub?.menu_Routes || []).forEach((route) => {
        if (Number(route?.is_checked) === 1) {
          checked.add(String(route.id));
        }
      });
    });
  });
  return Array.from(checked);
};

const UserPermission = ({ staffId }) => {
  const [rawMenus, setRawMenus] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [expandedSections, setExpandedSections] = useState({});
  const [expandedGroups, setExpandedGroups] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const getTreeData = async () => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL}getStaffPermissionsById`,
          { staff_id: staffId?.id }
        );
        const menus = Array.isArray(response.data?.data) ? response.data.data : [];
        setRawMenus(menus);
        setSelectedIds(extractCheckedRouteIds(menus));
      } catch (error) {
        console.error("Error fetching permissions:", error);
        toast.error(error.response?.data?.message || "Failed to load staff permissions");
      } finally {
        setLoading(false);
      }
    };

    if (staffId?.id) {
      getTreeData();
    }
  }, [staffId]);

  const groupedSections = useMemo(() => {
    const matchedIds = new Set();
    const sections = Object.entries(SECTION_MENUS).map(([sectionName, menuNames]) => {
      const menus = [];
      menuNames.forEach((expectedName) => {
        const found = rawMenus.find(
          (m) =>
            !matchedIds.has(m.id) &&
            String(m.menu_name || "").trim().toLowerCase() ===
              expectedName.trim().toLowerCase()
        );
        if (found) {
          matchedIds.add(found.id);
          menus.push(found);
        }
      });
      return { sectionName, menus };
    }).filter((s) => s.menus.length > 0);

    const remainingMenus = rawMenus.filter((m) => !matchedIds.has(m.id));
    if (remainingMenus.length > 0) {
      sections.push({ sectionName: "Other", menus: remainingMenus });
    }

    return sections;
  }, [rawMenus]);

  const toggleSectionExpand = (sectionName) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  };

  const toggleGroupExpand = (key) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleSingle = (routeId) => {
    const idStr = String(routeId);
    setSelectedIds((prev) =>
      prev.includes(idStr)
        ? prev.filter((id) => id !== idStr)
        : [...prev, idStr]
    );
  };

  const toggleGroup = (routeIds, shouldCheck) => {
    const strIds = routeIds.map((id) => String(id));
    setSelectedIds((prev) => {
      if (shouldCheck) {
        return Array.from(new Set([...prev, ...strIds]));
      }
      const removeSet = new Set(strIds);
      return prev.filter((id) => !removeSet.has(id));
    });
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}updateStaffPermission`,
        {
          staff_id: staffId?.id,
          staff_permissions: selectedIds,
        }
      );
      if (response.data?.success !== false) {
        clearPermissionCache(staffId?.id);
        toast.success(response.data?.message || "Permissions updated successfully!");
      } else {
        toast.error(response.data?.message || "Failed to update permissions");
      }
    } catch (error) {
      console.error("Error updating permissions:", error);
      toast.error(error.response?.data?.message || "Failed to update permissions");
    } finally {
      setSaving(false);
    }
  };

  const handleclicknav = () => {
    navigate("/Admin/manage-staff");
  };

  return (
    <div className="wpWrapper">
      <div className="container-fluid">
        <div>
          <div className="d-flex align-items-center gap-2 mb-3">
            <ArrowBack style={{ cursor: "pointer" }} onClick={handleclicknav} />
            <h4 className="text-xl font-bold mb-0">Staff Permissions</h4>
          </div>

          <div className="bg-white shadow-md rounded mainPer p-3">
            {loading ? (
              <div className="text-center py-4 text-muted">Loading permissions...</div>
            ) : groupedSections.length === 0 ? (
              <div className="text-center py-4 text-muted">No permissions found.</div>
            ) : (
              groupedSections.map(({ sectionName, menus }) => {
                const sectionRouteIds = menus.flatMap(getMenuRouteIds);
                const allSectionChecked =
                  sectionRouteIds.length > 0 &&
                  sectionRouteIds.every((id) => selectedIds.includes(id));
                const isSectionExpanded = Boolean(expandedSections[sectionName]);
                const hasSingleFlatMenu =
                  menus.length === 1 &&
                  !(Array.isArray(menus[0]?.sub_menus) && menus[0].sub_menus.length > 0);

                return (
                  <div key={sectionName} className="staffPer" style={{ marginTop: "12px" }}>
                    <div
                      className="d-flex align-items-center gap-2 rounded"
                      style={{
                        backgroundColor: "#f3f4f6",
                        fontWeight: "bold",
                        padding: "10px 12px",
                      }}
                    >
                      <span
                        style={{ cursor: "pointer", userSelect: "none", width: "18px" }}
                        onClick={() => toggleSectionExpand(sectionName)}
                      >
                        {isSectionExpanded ? "▼" : "▶"}
                      </span>
                      <input
                        type="checkbox"
                        checked={allSectionChecked}
                        onChange={() => toggleGroup(sectionRouteIds, !allSectionChecked)}
                      />
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={() => toggleSectionExpand(sectionName)}
                      >
                        {sectionName}
                      </span>
                    </div>

                    {isSectionExpanded && (
                      <div
                        style={{
                          marginLeft: 24,
                          borderLeft: "1px solid #e5e7eb",
                          paddingLeft: 16,
                          paddingTop: 6,
                          paddingBottom: 6,
                        }}
                      >
                        {menus.map((menu) => {
                          if (Array.isArray(menu.sub_menus) && menu.sub_menus.length > 0) {
                            return menu.sub_menus.map((sub) => {
                              const subKey = `${sectionName}::${menu.id}::${sub.sub_menu_name}`;
                              const subIds = (sub.menu_Routes || []).map((r) => String(r.id));
                              const allSubChecked =
                                subIds.length > 0 &&
                                subIds.every((id) => selectedIds.includes(id));
                              const isSubExpanded = Boolean(expandedGroups[subKey]);

                              return (
                                <div key={subKey} style={{ marginTop: 8 }}>
                                  <div className="d-flex align-items-center gap-2 py-1">
                                    <span
                                      style={{ cursor: "pointer", userSelect: "none", width: "16px" }}
                                      onClick={() => toggleGroupExpand(subKey)}
                                    >
                                      {isSubExpanded ? "▼" : "▶"}
                                    </span>
                                    <label className="d-flex align-items-center gap-2 mb-0" style={{ cursor: "pointer", fontWeight: 600 }}>
                                      <input
                                        type="checkbox"
                                        checked={allSubChecked}
                                        onChange={() => toggleGroup(subIds, !allSubChecked)}
                                      />
                                      {sub.sub_menu_name}
                                    </label>
                                  </div>

                                  {isSubExpanded && (
                                    <div style={{ marginLeft: 24, paddingTop: 2 }}>
                                      {(sub.menu_Routes || []).map((route) => (
                                        <label
                                          key={route.id}
                                          style={{ display: "flex", alignItems: "center", gap: 8, padding: "3px 0", cursor: "pointer" }}
                                        >
                                          <input
                                            type="checkbox"
                                            checked={selectedIds.includes(String(route.id))}
                                            onChange={() => toggleSingle(String(route.id))}
                                          />
                                          <span>{route.name}</span>
                                        </label>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            });
                          }

                          if (hasSingleFlatMenu) {
                            return (menu.menu_Routes || []).map((route) => (
                              <label
                                key={route.id}
                                style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", cursor: "pointer" }}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(String(route.id))}
                                  onChange={() => toggleSingle(String(route.id))}
                                />
                                <span>{route.name}</span>
                              </label>
                            ));
                          }

                          const menuKey = `${sectionName}::menu-${menu.id}`;
                          const menuIds = (menu.menu_Routes || []).map((r) => String(r.id));
                          const allMenuChecked =
                            menuIds.length > 0 &&
                            menuIds.every((id) => selectedIds.includes(id));
                          const isMenuExpanded = Boolean(expandedGroups[menuKey]);

                          return (
                            <div key={menuKey} style={{ marginTop: 8 }}>
                              <div className="d-flex align-items-center gap-2 py-1">
                                <span
                                  style={{ cursor: "pointer", userSelect: "none", width: "16px" }}
                                  onClick={() => toggleGroupExpand(menuKey)}
                                >
                                  {isMenuExpanded ? "▼" : "▶"}
                                </span>
                                <label className="d-flex align-items-center gap-2 mb-0" style={{ cursor: "pointer", fontWeight: 600 }}>
                                  <input
                                    type="checkbox"
                                    checked={allMenuChecked}
                                    onChange={() => toggleGroup(menuIds, !allMenuChecked)}
                                  />
                                  {menu.menu_name}
                                </label>
                              </div>

                              {isMenuExpanded && (
                                <div style={{ marginLeft: 24, paddingTop: 2 }}>
                                  {(menu.menu_Routes || []).map((route) => (
                                    <label
                                      key={route.id}
                                      style={{ display: "flex", alignItems: "center", gap: 8, padding: "3px 0", cursor: "pointer" }}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={selectedIds.includes(String(route.id))}
                                        onChange={() => toggleSingle(String(route.id))}
                                      />
                                      <span>{route.name}</span>
                                    </label>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <button
            onClick={handleUpdate}
            className="btn btn-secondary mt-3"
            disabled={loading || saving}
          >
            {saving ? "Updating..." : "Update Role"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserPermission;
