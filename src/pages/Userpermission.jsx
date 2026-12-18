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

const CRUD_ORDER = ["View", "Add", "Edit", "Delete"];

const VIEW_EXACT_NAMES = new Set([
  "view dashboard",
  "view client kpi module",
  "quotes",
  "invoices",
  "supplier invoice",
  "company address",
  "order clearance",
  "manage warehouse",
  "manage customer",
  "manage staff",
  "manage supplier",
  "warehouse (facilities)",
  "customs clearing agent",
  "freight forwarder",
  "groupage handler",
  "road transporter",
  "supplier companies",
  "collection & delivery",
  "supplier warehouse order",
  "manage uplaod excel",
  "manage country of origin",
  "manage user queries",
  "manage notifications",
  "manage files & storage",
  "manage links",
  "manage terms and conditions",
  "manage privacy policy",
]);

const classifyRoutesForRow = (routes = [], isReportRow = false) => {
  const crudMap = { View: null, Add: null, Edit: null, Delete: null };
  const extraTabs = [];

  if (isReportRow) {
    return {
      crudItems: [],
      tabItems: routes.map((route) => ({
        route,
        label: `Tab: ${String(route?.name || route?.route_url || "").trim()}`,
      })),
    };
  }

  routes.forEach((route) => {
    const rawName = String(route?.name || "").trim();
    const lowerName = rawName.toLowerCase();
    const lowerUrl = String(route?.route_url || "").trim().toLowerCase();

    let bucket = null;

    if (
      (lowerName.startsWith("add ") || lowerUrl === "/createbatch" || lowerUrl === "/createcustomtask") &&
      !crudMap.Add
    ) {
      bucket = "Add";
    } else if (
      (lowerName.startsWith("delete ") || lowerName.endsWith(" delete")) &&
      !crudMap.Delete
    ) {
      bucket = "Delete";
    } else if (
      (lowerName.startsWith("edit ") ||
        lowerName.startsWith("update ") ||
        lowerName.includes(" edit ") ||
        lowerName.endsWith(" update")) &&
      !lowerName.includes("tracking order") &&
      !lowerName.includes("delivery") &&
      !crudMap.Edit
    ) {
      bucket = "Edit";
    } else if (
      (VIEW_EXACT_NAMES.has(lowerName) ||
        lowerName.endsWith(" list") ||
        lowerName.startsWith("get ")) &&
      !crudMap.View
    ) {
      bucket = "View";
    }

    if (bucket) {
      crudMap[bucket] = { route, label: bucket };
    } else {
      extraTabs.push({
        route,
        label: `Tab: ${rawName || route?.route_url}`,
      });
    }
  });

  // Fallback: if a row had e.g. "View Quote" and no main View was matched, keep explicit "View" in View slot
  if (!crudMap.View) {
    const viewTabIdx = extraTabs.findIndex((item) =>
      String(item.route?.name || "").trim().toLowerCase().startsWith("view ")
    );
    if (viewTabIdx !== -1) {
      const [picked] = extraTabs.splice(viewTabIdx, 1);
      crudMap.View = { route: picked.route, label: "View" };
    }
  }

  const crudItems = CRUD_ORDER.map((k) => crudMap[k]).filter(Boolean);
  return { crudItems, tabItems: extraTabs };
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

  const renderPermissionPill = ({ route, label }) => {
    const idStr = String(route.id);
    const isChecked = selectedIds.includes(idStr);
    return (
      <label
        key={route.id}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 12px",
          borderRadius: "8px",
          border: isChecked ? "1px solid #1b2245" : "1px solid #d1d5db",
          backgroundColor: isChecked ? "#eef1f8" : "#ffffff",
          fontSize: "13px",
          fontWeight: 500,
          color: isChecked ? "#1b2245" : "#1f2937",
          cursor: "pointer",
          userSelect: "none",
          margin: 0,
        }}
      >
        <input
          type="checkbox"
          checked={isChecked}
          onChange={() => toggleSingle(idStr)}
          style={{ width: "15px", height: "15px", accentColor: "#1b2245", cursor: "pointer" }}
        />
        <span>{label}</span>
      </label>
    );
  };

  return (
    <div className="wpWrapper">
      <div className="container-fluid">
        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <ArrowBack style={{ cursor: "pointer", color: "#1b2245" }} onClick={handleclicknav} />
            <h4 className="text-xl font-bold mb-0" style={{ color: "#1b2245" }}>Staff Permissions</h4>
          </div>
          <p className="text-muted mb-3" style={{ fontSize: "13px" }}>
            Standard screen actions show View, Add, Edit, and Delete when available. Additional permissions and report screens are listed as Tab items.
          </p>

          <div
            className="bg-white shadow-sm rounded mainPer"
            style={{ border: "1px solid #e5e7eb", borderRadius: "12px", overflow: "hidden" }}
          >
            <div
              className="d-flex align-items-center"
              style={{
                backgroundColor: "#1b2245",
                borderBottom: "2px solid #be191d",
                padding: "12px 16px",
                fontSize: "12px",
                fontWeight: 700,
                color: "#ffffff",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              <div style={{ width: "240px", minWidth: "200px", paddingRight: "16px" }}>MENU</div>
              <div style={{ flex: 1 }}>ACTIONS ON THAT SCREEN</div>
            </div>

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

                const rows = [];
                menus.forEach((menu) => {
                  if (Array.isArray(menu.sub_menus) && menu.sub_menus.length > 0) {
                    menu.sub_menus.forEach((sub) => {
                      rows.push({
                        key: `${sectionName}::${menu.id}::${sub.sub_menu_name}`,
                        title: sub.sub_menu_name,
                        routes: sub.menu_Routes || [],
                        isReportRow: sectionName === "Reports",
                      });
                    });
                  } else {
                    rows.push({
                      key: `${sectionName}::menu-${menu.id}`,
                      title: menu.menu_name,
                      routes: menu.menu_Routes || [],
                      isReportRow: false,
                    });
                  }
                });

                return (
                  <div key={sectionName}>
                    <div
                      className="d-flex align-items-center gap-2"
                      style={{
                        backgroundColor: "#f0f2f5",
                        borderTop: "1px solid #e5e7eb",
                        borderBottom: "1px solid #e5e7eb",
                        borderLeft: "3px solid #be191d",
                        padding: "10px 16px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={allSectionChecked}
                        onChange={() => toggleGroup(sectionRouteIds, !allSectionChecked)}
                        style={{ width: "15px", height: "15px", accentColor: "#1b2245", cursor: "pointer" }}
                      />
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#be191d",
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                        }}
                      >
                        {sectionName}
                      </span>
                    </div>

                    {rows.map((row, rowIdx) => {
                      const rowIds = row.routes.map((r) => String(r.id));
                      const allRowChecked =
                        rowIds.length > 0 && rowIds.every((id) => selectedIds.includes(id));
                      const { crudItems, tabItems } = classifyRoutesForRow(row.routes, row.isReportRow);
                      const allPills = [...crudItems, ...tabItems];

                      return (
                        <div
                          key={row.key}
                          className="d-flex align-items-start"
                          style={{
                            padding: "12px 16px",
                            borderBottom:
                              rowIdx === rows.length - 1 ? "none" : "1px solid #f3f4f6",
                            backgroundColor: "#ffffff",
                          }}
                        >
                          <div
                            style={{
                              width: "240px",
                              minWidth: "200px",
                              paddingRight: "16px",
                              paddingTop: "6px",
                            }}
                          >
                            <label
                              className="d-flex align-items-center gap-2 mb-0"
                              style={{
                                cursor: "pointer",
                                fontWeight: 500,
                                fontSize: "14px",
                                color: "#111827",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={allRowChecked}
                                onChange={() => toggleGroup(rowIds, !allRowChecked)}
                                style={{
                                  width: "15px",
                                  height: "15px",
                                  accentColor: "#1b2245",
                                  cursor: "pointer",
                                }}
                              />
                              <span>{row.title}</span>
                            </label>
                          </div>
                          <div
                            style={{
                              flex: 1,
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "8px",
                              alignItems: "center",
                            }}
                          >
                            {allPills.map(renderPermissionPill)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              type="button"
              onClick={handleclicknav}
              className="btn btn-light border"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              className="btn fw-semibold"
              style={{ backgroundColor: "#1b2245", borderColor: "#1b2245", color: "#ffffff" }}
              disabled={loading || saving}
            >
              {saving ? "Updating..." : "Update Role"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserPermission;
