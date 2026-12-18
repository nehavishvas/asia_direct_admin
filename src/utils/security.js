import axios from "axios";
import { toast } from "react-toastify";
import { clearPermissionCache } from "./permissions";

export const ALLOWED_UPLOAD_EXTENSIONS = [
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".xlsx",
  ".xls",
  ".csv",
  ".doc",
  ".docx",
];

export const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

let interceptorsInitialized = false;
let lastAuthRedirectAt = 0;
let lastStatusToastAt = 0;

export const getAuthToken = () => {
  try {
    for (const key of ["token", "authToken", "accessToken", "jwt"]) {
      const val = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (val && val.trim()) {
        return val.trim();
      }
    }
    const rawUser = localStorage.getItem("data123");
    if (!rawUser) return "";
    const parsed = JSON.parse(rawUser);
    return (
      parsed?.token ||
      parsed?.accessToken ||
      parsed?.access_token ||
      parsed?.auth_token ||
      parsed?.jwt ||
      ""
    );
  } catch {
    return "";
  }
};

export const clearAuthSession = () => {
  try {
    localStorage.removeItem("data123");
    localStorage.removeItem("token");
  } catch {}
  clearPermissionCache();
};

export const redirectToLogin = () => {
  const now = Date.now();
  if (now - lastAuthRedirectAt < 2000) return;
  lastAuthRedirectAt = now;
  clearAuthSession();
  const loginPath = window.location.pathname.startsWith("/Admin") ? "/Admin/" : "/";
  if (window.location.pathname !== loginPath) {
    window.location.href = loginPath;
  }
};

export const handleSecurityHttpStatus = (status, serverMessage = "", requestUrl = "") => {
  const urlStr = String(requestUrl || "").toLowerCase();
  const isLoginRequest = urlStr.includes("admin-login") || urlStr.endsWith("/login");
  const now = Date.now();

  if (status === 401 && !isLoginRequest) {
    const hasToken = Boolean(getAuthToken());
    if (now - lastStatusToastAt > 1500) {
      lastStatusToastAt = now;
      toast.error(
        serverMessage ||
          (hasToken ? "Session expired. Please log in again." : "Unauthorized: missing token")
      );
    }
    if (hasToken) {
      redirectToLogin();
    }
    return true;
  }

  if (status === 403) {
    if (now - lastStatusToastAt > 1500) {
      lastStatusToastAt = now;
      toast.error(serverMessage || "Access denied");
    }
    return true;
  }

  if (status === 429) {
    if (now - lastStatusToastAt > 1500) {
      lastStatusToastAt = now;
      toast.error("Too many requests, please wait a moment.");
    }
    return true;
  }

  return false;
};

export const validateUploadFile = (file) => {
  if (!file || typeof file.name !== "string") {
    return { valid: true };
  }
  const lowerName = file.name.toLowerCase().trim();
  const extIdx = lowerName.lastIndexOf(".");
  const ext = extIdx >= 0 ? lowerName.slice(extIdx) : "";
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      message: `Invalid file type "${file.name}". Allowed: ${ALLOWED_UPLOAD_EXTENSIONS.join(", ")}`,
    };
  }
  if (typeof file.size === "number" && file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      message: `File "${file.name}" exceeds the maximum 25 MB limit.`,
    };
  }
  return { valid: true };
};

export const validateUploadFiles = (files) => {
  const list = Array.from(files || []);
  for (const file of list) {
    const res = validateUploadFile(file);
    if (!res.valid) return res;
  }
  return { valid: true };
};

export const sanitizeHtml = (html) => {
  if (!html) return "";
  return String(html)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<(iframe|object|embed|form|meta|base)[\s\S]*?>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|meta|base)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
};

export const attachAxiosSecurityInterceptors = (client) => {
  if (!client || !client.interceptors) return;

  client.defaults.withCredentials = true;

  client.interceptors.request.use(
    (config) => {
      const token = getAuthToken();
      if (token) {
        config.headers = config.headers || {};
        if (typeof config.headers.set === "function") {
          if (!config.headers.has("Authorization")) {
            config.headers.set("Authorization", `Bearer ${token}`);
          }
        } else if (!config.headers.Authorization && !config.headers.authorization) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      if (typeof FormData !== "undefined" && config.data instanceof FormData) {
        for (const [, value] of config.data.entries()) {
          if (typeof File !== "undefined" && value instanceof File) {
            const check = validateUploadFile(value);
            if (!check.valid) {
              toast.error(check.message);
              const err = new Error(check.message);
              err.__uploadValidationHandled = true;
              return Promise.reject(err);
            }
          }
        }
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.message || "";
      const requestUrl = error?.config?.url || "";
      handleSecurityHttpStatus(status, serverMessage, requestUrl);
      return Promise.reject(error);
    }
  );
};

export const setupGlobalSecurity = () => {
  if (interceptorsInitialized) return;
  interceptorsInitialized = true;

  attachAxiosSecurityInterceptors(axios);

  if (typeof document !== "undefined") {
    document.addEventListener(
      "change",
      (e) => {
        const target = e.target;
        if (target && target.tagName === "INPUT" && target.type === "file" && target.files?.length) {
          const check = validateUploadFiles(target.files);
          if (!check.valid) {
            toast.error(check.message);
            target.value = "";
            e.stopPropagation();
          }
        }
      },
      true
    );
  }
};
