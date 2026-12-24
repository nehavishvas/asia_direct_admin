import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const PERMISSION_DENIED_MESSAGE =
  "You do not have permission to perform this action.";

const permissionCache = new Map();
const inFlightRequests = new Map();

export const normalizeRouteUrl = (url) => {
  if (!url) return "";
  const cleaned = String(url).trim().toLowerCase().replace(/\/+$/, "");
  if (!cleaned) return "";
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
};

// Maps React router paths to DB route_url entries when their spellings differ
const ROUTE_PERMISSION_ALIASES = {
  "/admin/managefreight": ["/freight-list", "/admin/managefreight"],
  "/admin/freight": ["/new-freight-list", "/admin/freight"],
  "/admin/custom-clearance-order": ["/clearing-list", "/admin/custom-clearance-order"],
  "/admin/custom-clearence-byuser": ["/clearing-list", "/admin/custom-clearence-byuser"],
  "/admin/order": ["/order/details", "/admin/order"],
  "/admin/warehouseorder": ["/getwarehouseorders", "/admin/warehouseorder"],
  "/admin/supplierwarehouse": ["/admin/supplierwarehouse"],
  "/admin/manage-collection": ["/admin/manage-collection-delivery", "/admin/manage-collection"],
  "/admin/manage-delivery": ["/admin/manage-collection-delivery", "/admin/manage-delivery"],
  "/admin/freightforeward": ["/admin/freightforwarder", "/admin/freightforeward"],
  "/admin/warehouse": ["/admin/facilities-warehouse"],
  "/admin/freight-admin-by-customer-report": ["/admin/freight-by-admin-customer-report"],
  "/admin/freight-admin-by-item-report": ["/admin/freight-by-admin-item-report"],
  "/admin/freight-admin-by-sales-rep-report": ["/admin/freight-by-admin-sales-rep-report"],
  "/admin/freight-orders-by-customer-report": ["/admin/freight-orders-customer-report"],
  "/admin/freight-orders-by-sales-rep-report": ["/admin/freight-orders-sales-rep-report"],
  "/admin/quote-item-report": ["/admin/quote-report-item"],
  "/admin/quotes-by-sales-rep-report": ["/admin/quotes-by-rep-report"],
  "/admin/addquotesinvoice": ["/admin/add-quote"],
  "/admin/editquotesinvoice": ["/admin/edit-quote"],
  "/admin/viewquotesinvoice": ["/admin/view-quote"],
  "/admin/addnewfreightquoteinvoice": ["/admin/add-invoice"],
  "/admin/editnewfreightquoteinvoice": ["/admin/edit-invoice"],
  "/admin/viewnewfreightquoteinvoice": ["/admin/view-invoice"],
  "/admin/downloadnewfreightquoteinvoice": ["/admin/print-invoice"],
  "/admin/addsupplierinvoice": ["/admin/add-supplier-invoice"],
  "/admin/editsupplierinvoiceedit": ["/admin/edit-supplier-invoice"],
  "/admin/view-supplier-invoice": ["/admin/view-supplier-invoice"],
  "/admin/warehouse-view": ["/admin/warehousedetails"],
  "/admin/clearancedetails": ["/clearing-list"],
  "/admin/orderdetail": ["/order/details"],
  "/admin/orderdetails123": ["/order/details"],
  "/admin/batchdetails123": ["/admin/batches"],
  "/admin/batchdetails": ["/admin/batches"],
  "/admin/customesclearings": ["/admin/calculation-order"],
  "/admin/staff-details": ["/admin/manage-staff"],
  "/admin/manage-roles-permission": ["/admin/manage-staff"],
  "/admin/supplier-users": ["/admin/manage-supplier"],
  "/admin/notificaionstorage": ["/getallfreightdocs"],
  "/admin/addbatch": ["/createbatch"],
  "/admin/shipping-estimate-list": ["/admin/shipping-estimate"],
  "/admin/user-shipping-estimate": ["/admin/shipping-estimate-client"],
  "/admin/custom-details": ["/clearing-list"],
  "/admin/clearence-dteails": ["/clearing-list"],
  "/admin/adminclearencedetails": ["/clearing-list"],
  "/admin/kpidashboard": ["/admin/clientkpimodule"],
};

const resolvePermissionCandidates = (routeUrl) => {
  const normalized = normalizeRouteUrl(routeUrl);
  if (!normalized) return [];

  if (normalized.startsWith("/admin/managefreightdetails/")) {
    return ["/freight-list", normalized];
  }
  if (normalized.startsWith("/admin/task/")) {
    return ["/admin/taskmanager", normalized];
  }

  const aliased = ROUTE_PERMISSION_ALIASES[normalized];
  if (Array.isArray(aliased)) {
    return Array.from(new Set([...aliased, normalized]));
  }
  return [normalized];
};

export const extractPermissionSets = (menus = []) => {
  const allowedUrls = new Set();
  const knownUrls = new Set();
  if (!Array.isArray(menus)) return { allowedUrls, knownUrls };

  const recordRoute = (route) => {
    const normalized = normalizeRouteUrl(route?.route_url);
    if (!normalized) return;
    knownUrls.add(normalized);
    if (Number(route?.is_checked) === 1) {
      allowedUrls.add(normalized);
    }
  };

  menus.forEach((menu) => {
    (menu?.menu_Routes || []).forEach(recordRoute);
    (menu?.sub_menus || []).forEach((sub) => {
      (sub?.menu_Routes || []).forEach(recordRoute);
    });
  });

  return { allowedUrls, knownUrls };
};

export const clearPermissionCache = (staffId) => {
  if (staffId !== undefined && staffId !== null) {
    permissionCache.delete(String(staffId));
    inFlightRequests.delete(String(staffId));
  } else {
    permissionCache.clear();
    inFlightRequests.clear();
  }
};

export const fetchPermissionSets = async (staffId) => {
  if (!staffId) return { allowedUrls: new Set(), knownUrls: new Set() };
  const key = String(staffId);

  if (permissionCache.has(key)) {
    return permissionCache.get(key);
  }
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const req = axios
    .post(`${process.env.REACT_APP_BASE_URL}getStaffPermissionsById`, {
      staff_id: staffId,
    })
    .then((response) => {
      const sets = response.data?.success
        ? extractPermissionSets(response.data.data || [])
        : { allowedUrls: new Set(), knownUrls: new Set() };
      permissionCache.set(key, sets);
      return sets;
    })
    .catch((error) => {
      console.error("Error fetching staff route permissions:", error);
      return { allowedUrls: new Set(), knownUrls: new Set() };
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, req);
  return req;
};

export const hasRoutePermission = (allowedUrls, routeUrl, userType) => {
  if (String(userType) === "1") return true;
  if (!routeUrl) return true;
  if (!allowedUrls || typeof allowedUrls.has !== "function") return false;
  const candidates = resolvePermissionCandidates(routeUrl);
  return candidates.some((candidate) => allowedUrls.has(candidate));
};

export const isGatedRoute = (knownUrls, routeUrl) => {
  const candidates = resolvePermissionCandidates(routeUrl);
  if (candidates.length === 0) return false;
  if (ROUTE_PERMISSION_ALIASES[normalizeRouteUrl(routeUrl)]) return true;
  if (!knownUrls || typeof knownUrls.has !== "function") return false;
  return candidates.some((candidate) => knownUrls.has(candidate));
};

export const useStaffPermissions = () => {
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const staffId = userdata?.id;
  const userType = userdata?.user_type;
  const isAdmin = String(userType) === "1";

  const cached = staffId ? permissionCache.get(String(staffId)) : null;
  const [allowedUrls, setAllowedUrls] = useState(() => cached?.allowedUrls || new Set());
  const [knownUrls, setKnownUrls] = useState(() => cached?.knownUrls || new Set());
  const [permissionsLoaded, setPermissionsLoaded] = useState(
    isAdmin || !staffId || Boolean(cached)
  );

  useEffect(() => {
    let active = true;
    if (isAdmin || !staffId) {
      setPermissionsLoaded(true);
      return;
    }

    fetchPermissionSets(staffId).then((sets) => {
      if (!active) return;
      setAllowedUrls(sets.allowedUrls);
      setKnownUrls(sets.knownUrls);
      setPermissionsLoaded(true);
    });

    return () => {
      active = false;
    };
  }, [staffId, isAdmin]);

  const canAccess = (routeUrl) => hasRoutePermission(allowedUrls, routeUrl, userType);
  const canAccessRoute = (routeUrl) => {
    if (isAdmin) return true;
    if (!isGatedRoute(knownUrls, routeUrl)) return true;
    return canAccess(routeUrl);
  };
  const requirePermission = (routeUrl, onAllowed) => {
    if (!canAccess(routeUrl)) {
      toast.error(PERMISSION_DENIED_MESSAGE);
      return false;
    }
    if (typeof onAllowed === "function") {
      onAllowed();
    }
    return true;
  };

  return {
    allowedUrls,
    knownUrls,
    permissionsLoaded,
    canAccess,
    canAccessRoute,
    requirePermission,
    isAdmin,
  };
};
