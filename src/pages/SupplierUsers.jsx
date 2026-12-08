import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { FiEdit, FiEye, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import CloseIcon from "@mui/icons-material/Close";
import CustomPagination from "../components/common/CustomPagination";

const emptyUserForm = {
  supplier_user_id: "",
  supplier_company_id: "",
  name: "",
  email: "",
  password: "",
  country: "",
  country_code: "",
  phone_no: "",
  user_type: "1",
  status: "1",
  profile: null,
  existing_profile: "",
};

const Field = ({ label, required = false, error, children, col = "col-12 col-md-6" }) => (
  <div className={`supplier-field ${col}`}>
    <label className="supplier-field-label">
      {label}
      {required && <span className="text-danger ms-1">*</span>}
    </label>
    {children}
    {error && <small className="text-danger mt-1">{error}</small>}
  </div>
);

const formatDateTime = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizePhoneCode = (code) => {
  if (code === null || code === undefined || code === "") return "";
  const str = String(code).trim();
  return str.startsWith("+") ? str : `+${str}`;
};

const formatServiceType = (val) => {
  if (!val) return "-";
  return String(val)
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

export default function SupplierUsers() {
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;

  const [hasPermission, setHasPermission] = useState(null);
  const [loader, setLoader] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const [data, setData] = useState([]);
  const [companyList, setCompanyList] = useState([]);
  const [countries, setCountries] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [userTypeFilter, setUserTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const [formValues, setFormValues] = useState({ ...emptyUserForm });
  const [formErrors, setFormErrors] = useState({});
  const [viewData, setViewData] = useState(null);

  const searchTimerRef = useRef(null);

  const checkPermission = async () => {
    try {
      setLoader(true);
      if (!userid || !usertype) {
        setHasPermission(false);
        return;
      }
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        {
          staff_id: userid,
          user_type: usertype,
          route_url: "/Admin/manage-supplier",
        }
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
        fetchInitialData();
      } else {
        setHasPermission(false);
        toast.error(response.data?.message || "Permission Denied: You don't have access to this page");
      }
    } catch (error) {
      console.error("Error checking permission:", error);
      setHasPermission(false);
      toast.error(error.response?.data?.message || "Permission Denied: You don't have access to this page");
    } finally {
      setLoader(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BASE_URL}getSupplierCompanyList`);
      if (response.data?.success) {
        setCompanyList(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching supplier companies:", error);
    }
  };

  const fetchCountries = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BASE_URL}GetCountries`);
      setCountries(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching countries:", error);
    }
  };

  const fetchSupplierUsers = async (
    page = currentPage,
    pageLimit = limit,
    search = searchQuery,
    companyId = companyFilter,
    userType = userTypeFilter,
    status = statusFilter
  ) => {
    try {
      setTableLoading(true);
      const payload = {
        page,
        limit: pageLimit,
      };
      if (search && search.trim()) {
        payload.search = search.trim();
      }
      if (companyId !== "") {
        payload.supplier_company_id = Number(companyId);
      }
      if (userType !== "") {
        payload.user_type = Number(userType);
      }
      if (status !== "") {
        payload.status = Number(status);
      }

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getSupplierUsers`,
        payload
      );
      if (response.data?.success) {
        setData(response.data.data || []);
        setTotalItems(Number(response.data.total) || 0);
      } else {
        toast.error(response.data?.message || "Failed to fetch supplier users");
      }
    } catch (error) {
      console.error("Error fetching supplier users:", error);
      toast.error(error.response?.data?.message || "Failed to fetch supplier users");
    } finally {
      setTableLoading(false);
    }
  };

  const fetchInitialData = () => {
    fetchCompanies();
    fetchCountries();
    fetchSupplierUsers(1, limit, "", "", "", "");
  };

  useEffect(() => {
    checkPermission();
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    setCurrentPage(1);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      fetchSupplierUsers(1, limit, val, companyFilter, userTypeFilter, statusFilter);
    }, 350);
  };

  const handleFilterChange = (field, value) => {
    const nextCompany = field === "company" ? value : companyFilter;
    const nextUserType = field === "user_type" ? value : userTypeFilter;
    const nextStatus = field === "status" ? value : statusFilter;

    if (field === "company") setCompanyFilter(value);
    if (field === "user_type") setUserTypeFilter(value);
    if (field === "status") setStatusFilter(value);

    setCurrentPage(1);
    fetchSupplierUsers(1, limit, searchQuery, nextCompany, nextUserType, nextStatus);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setCompanyFilter("");
    setUserTypeFilter("");
    setStatusFilter("");
    setCurrentPage(1);
    fetchSupplierUsers(1, limit, "", "", "", "");
  };

  const getCountryNameById = (id) => {
    if (!id) return "-";
    const found = countries.find((c) => String(c.id) === String(id));
    return found?.name || String(id);
  };

  const getUserTypeLabel = (type) => {
    if (Number(type) === 2) return "Warehouse";
    return "Supplier";
  };

  const getProfileUrl = (profile) => {
    if (!profile) return null;
    if (/^https?:\/\//i.test(profile)) return profile;
    const base = process.env.REACT_APP_BASE_URL_image || "";
    return `${base}${profile}`;
  };

  const openAddModal = () => {
    setFormValues({ ...emptyUserForm });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setFormErrors({});
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setFormErrors({});
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setViewData(null);
  };

  const fetchUserDetails = async (item) => {
    const response = await axios.post(
      `${process.env.REACT_APP_BASE_URL}getSupplierUserById`,
      { supplier_user_id: item.id }
    );
    return response.data?.success && response.data?.data ? response.data.data : item;
  };

  const openViewModal = async (item) => {
    setViewData(item);
    setIsViewModalOpen(true);
    setDetailLoading(true);
    try {
      const user = await fetchUserDetails(item);
      setViewData(user);
    } catch (error) {
      console.error("Error fetching supplier user details:", error);
      toast.error(error.response?.data?.message || "Failed to load supplier user details");
    } finally {
      setDetailLoading(false);
    }
  };

  const openEditModal = async (item) => {
    setFormErrors({});
    setFormValues({
      supplier_user_id: item.id,
      supplier_company_id: item.supplier_company_id ? String(item.supplier_company_id) : "",
      name: item.name || "",
      email: item.email || "",
      password: "",
      country: item.country ? String(item.country) : "",
      country_code: item.country_code ? normalizePhoneCode(item.country_code) : "",
      phone_no: item.phone_no || "",
      user_type: item.user_type !== undefined && item.user_type !== null ? String(item.user_type) : "1",
      status: item.status !== undefined && item.status !== null ? String(item.status) : "1",
      profile: null,
      existing_profile: item.profile || "",
    });
    setIsEditModalOpen(true);
    setDetailLoading(true);
    try {
      const user = await fetchUserDetails(item);
      setFormValues({
        supplier_user_id: user.id,
        supplier_company_id: user.supplier_company_id ? String(user.supplier_company_id) : "",
        name: user.name || "",
        email: user.email || "",
        password: "",
        country: user.country ? String(user.country) : "",
        country_code: user.country_code ? normalizePhoneCode(user.country_code) : "",
        phone_no: user.phone_no || "",
        user_type: user.user_type !== undefined && user.user_type !== null ? String(user.user_type) : "1",
        status: user.status !== undefined && user.status !== null ? String(user.status) : "1",
        profile: null,
        existing_profile: user.profile || "",
      });
    } catch (error) {
      console.error("Error loading supplier user for edit:", error);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleFieldChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profile" && files) {
      setFormValues((prev) => ({ ...prev, profile: files[0] || null }));
      return;
    }

    if (name === "country") {
      const matched = countries.find((c) => String(c.id) === String(value));
      setFormValues((prev) => ({
        ...prev,
        country: value,
        country_code: matched?.phonecode ? normalizePhoneCode(matched.phonecode) : prev.country_code,
      }));
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
      return;
    }

    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = (isEdit = false) => {
    const errors = {};
    if (!formValues.supplier_company_id) {
      errors.supplier_company_id = "Supplier company is required";
    }
    if (!formValues.name.trim()) {
      errors.name = "Name is required";
    }
    if (!formValues.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errors.email = "Enter a valid email address";
    }
    if (!isEdit && !formValues.password) {
      errors.password = "Password is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildRequestPayload = (isEdit = false) => {
    const hasFile = formValues.profile instanceof File;
    const fields = {
      ...(isEdit ? { supplier_user_id: Number(formValues.supplier_user_id) } : {}),
      ...(formValues.supplier_company_id ? { supplier_company_id: Number(formValues.supplier_company_id) } : {}),
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      ...(isEdit
        ? { password: formValues.password || "" }
        : { password: formValues.password }),
      ...(formValues.country ? { country: Number(formValues.country) } : {}),
      ...(formValues.country_code ? { country_code: normalizePhoneCode(formValues.country_code) } : {}),
      ...(formValues.phone_no !== "" ? { phone_no: formValues.phone_no.trim() } : {}),
      user_type: Number(formValues.user_type || 1),
      status: Number(formValues.status !== "" ? formValues.status : 1),
    };

    if (hasFile) {
      const fd = new FormData();
      Object.entries(fields).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          fd.append(k, String(v));
        }
      });
      fd.append("profile", formValues.profile);
      return fd;
    }

    return fields;
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(false)) return;

    try {
      setSubmitting(true);
      const body = buildRequestPayload(false);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}addSupplierUser`,
        body
      );
      if (response.data?.success) {
        toast.success(response.data.message || "Supplier user added successfully");
        closeAddModal();
        setCurrentPage(1);
        fetchSupplierUsers(1, limit, searchQuery, companyFilter, userTypeFilter, statusFilter);
      } else {
        toast.error(response.data?.message || "Failed to add supplier user");
      }
    } catch (error) {
      console.error("Error adding supplier user:", error);
      toast.error(error.response?.data?.message || "Failed to add supplier user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(true)) return;

    try {
      setSubmitting(true);
      const body = buildRequestPayload(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}updateSupplierUser`,
        body
      );
      if (response.data?.success) {
        toast.success(response.data.message || "Supplier user updated successfully");
        closeEditModal();
        fetchSupplierUsers(currentPage, limit, searchQuery, companyFilter, userTypeFilter, statusFilter);
      } else {
        toast.error(response.data?.message || "Failed to update supplier user");
      }
    } catch (error) {
      console.error("Error updating supplier user:", error);
      toast.error(error.response?.data?.message || "Failed to update supplier user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (item) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Delete supplier user "${item.name || item.email}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, Delete",
    });

    if (!result.isConfirmed) return;

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}deleteSupplierUser`,
        { supplier_user_id: item.id }
      );
      if (response.data?.success) {
        toast.success(response.data.message || "Supplier user deleted successfully");
        const nextPage = data.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
        setCurrentPage(nextPage);
        fetchSupplierUsers(nextPage, limit, searchQuery, companyFilter, userTypeFilter, statusFilter);
      } else {
        toast.error(response.data?.message || "Failed to delete supplier user");
      }
    } catch (error) {
      console.error("Error deleting supplier user:", error);
      toast.error(error.response?.data?.message || "Failed to delete supplier user");
    }
  };

  const handleToggleStatus = async (item) => {
    if (!item?.id || togglingId === item.id) return;
    try {
      setTogglingId(item.id);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}toggleSupplierUserStatus`,
        { supplier_user_id: item.id }
      );
      if (response.data?.success) {
        const nextStatus =
          response.data.status !== undefined
            ? Number(response.data.status)
            : Number(item.status) === 1
            ? 0
            : 1;
        toast.success(response.data.message || "Supplier user status updated");
        setData((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
        );
        if (viewData?.id === item.id) {
          setViewData((prev) => (prev ? { ...prev, status: nextStatus } : prev));
        }
        if (statusFilter !== "") {
          fetchSupplierUsers(currentPage, limit, searchQuery, companyFilter, userTypeFilter, statusFilter);
        }
      } else {
        toast.error(response.data?.message || "Failed to toggle supplier user status");
      }
    } catch (error) {
      console.error("Error toggling supplier user status:", error);
      toast.error(error.response?.data?.message || "Failed to toggle supplier user status");
    } finally {
      setTogglingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  const renderUserFormFields = (isEdit = false) => (
    <div className="supplier-form-fields">
      <div className="supplier-form-section">
        <p className="supplier-form-section-title">Company & Role Details</p>
        <div className="row supplier-form-row">
          <Field label="Supplier Company" required error={formErrors.supplier_company_id}>
            <select
              name="supplier_company_id"
              className="form-control"
              value={formValues.supplier_company_id}
              onChange={handleFieldChange}
            >
              <option value="">Select supplier company</option>
              {companyList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="User Type">
            <select
              name="user_type"
              className="form-control"
              value={formValues.user_type}
              onChange={handleFieldChange}
            >
              <option value="1">Supplier</option>
              <option value="2">Warehouse</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="supplier-form-section">
        <p className="supplier-form-section-title">User Account Details</p>
        <div className="row supplier-form-row">
          <Field label="Full Name" required error={formErrors.name}>
            <input
              type="text"
              className="form-control"
              name="name"
              placeholder="Enter full name"
              value={formValues.name}
              onChange={handleFieldChange}
            />
          </Field>
          <Field label="Email" required error={formErrors.email}>
            <input
              type="email"
              className="form-control"
              name="email"
              placeholder="name@example.com"
              value={formValues.email}
              onChange={handleFieldChange}
            />
          </Field>
          <Field
            label={isEdit ? "Password (optional)" : "Password"}
            required={!isEdit}
            error={formErrors.password}
          >
            <input
              type="password"
              className="form-control"
              name="password"
              placeholder={isEdit ? "Leave blank to keep existing password" : "Enter password"}
              value={formValues.password}
              onChange={handleFieldChange}
            />
          </Field>
          <Field label="Status">
            <select
              name="status"
              className="form-control"
              value={formValues.status}
              onChange={handleFieldChange}
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </Field>
          <Field label="Country">
            <select
              name="country"
              className="form-control"
              value={formValues.country}
              onChange={handleFieldChange}
            >
              <option value="">Select country</option>
              {countries.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Country Code" col="col-12 col-md-2">
            <select
              name="country_code"
              className="form-control"
              value={formValues.country_code}
              onChange={handleFieldChange}
            >
              <option value="">Code</option>
              {countries.map((item) => {
                const codeVal = normalizePhoneCode(item.phonecode);
                return (
                  <option key={`cc-${item.id}`} value={codeVal}>
                    {codeVal} {item.shortname}
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="Phone Number" col="col-12 col-md-4">
            <input
              type="text"
              className="form-control"
              name="phone_no"
              placeholder="Enter phone number"
              value={formValues.phone_no}
              onChange={handleFieldChange}
            />
          </Field>
          <Field label="Profile Image" col="col-12">
            <input
              type="file"
              accept="image/*"
              className="form-control"
              name="profile"
              onChange={handleFieldChange}
            />
            {isEdit && formValues.existing_profile && !formValues.profile && (
              <div className="mt-2 d-flex align-items-center gap-2">
                <img
                  src={getProfileUrl(formValues.existing_profile)}
                  alt="Current profile"
                  style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "1px solid #dee2e6" }}
                />
                <small className="text-muted">Current profile image</small>
              </div>
            )}
          </Field>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {loader || hasPermission === null ? (
        <div className="loader-container">
          <div className="loader"></div>
          <p className="loader-text">Loading...</p>
        </div>
      ) : hasPermission === false ? (
        <div className="wpWrapper">
          <div className="container-fluid">
            <div className="row manageFreight">
              <div className="col-12">
                <h4 className="freight_hd">Supplier Users</h4>
                <div className="line"></div>
              </div>
            </div>
            <div className="text-center mt-5">
              <h3 className="text-danger">You don't have permission to access this page</h3>
            </div>
          </div>
        </div>
      ) : (
        <div className="wpWrapper">
          <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 my-3">
              <h4 className="freight_hd mb-0">Supplier Users</h4>
              <div className="d-flex align-items-center flex-wrap gap-2 searchManageFre">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  style={{ width: "220px", height: "38px" }}
                />
                <select
                  className="form-select form-select-sm"
                  value={companyFilter}
                  onChange={(e) => handleFilterChange("company", e.target.value)}
                  style={{ width: "180px", height: "38px" }}
                >
                  <option value="">All Companies</option>
                  {companyList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company_name}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select form-select-sm"
                  value={userTypeFilter}
                  onChange={(e) => handleFilterChange("user_type", e.target.value)}
                  style={{ width: "140px", height: "38px" }}
                >
                  <option value="">All Types</option>
                  <option value="1">Supplier</option>
                  <option value="2">Warehouse</option>
                </select>
                <select
                  className="form-select form-select-sm"
                  value={statusFilter}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  style={{ width: "130px", height: "38px" }}
                >
                  <option value="">All Status</option>
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
                {(searchQuery || companyFilter || userTypeFilter || statusFilter !== "") && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    style={{ height: "38px" }}
                    onClick={handleResetFilters}
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  className="blueBtn"
                  onClick={openAddModal}
                >
                  Add Supplier User
                </button>
              </div>
            </div>

            {tableLoading ? (
              <div className="loader-container">
                <div className="loader"></div>
                <p>Loading...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped align-middle">
                  <thead>
                    <tr>
                      <th>Sr.No.</th>
                      <th className="text-center">Profile</th>
                      <th>Name</th>
                      <th>Supplier Company</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Country</th>
                      <th className="text-center">User Type</th>
                      <th className="text-center">Status</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center py-4 text-muted">
                          No supplier users found.
                        </td>
                      </tr>
                    ) : (
                      data.map((item, index) => (
                        <tr key={item.id || index}>
                          <td>{(currentPage - 1) * limit + index + 1}</td>
                          <td className="text-center">
                            {item.profile ? (
                              <img
                                src={getProfileUrl(item.profile)}
                                alt={item.name || "Profile"}
                                onClick={() => openViewModal(item)}
                                title="Click to view details"
                                style={{
                                  width: 38,
                                  height: 38,
                                  borderRadius: "8px",
                                  objectFit: "cover",
                                  border: "1px solid #d9e0ea",
                                  backgroundColor: "#fff",
                                  padding: "2px",
                                  cursor: "pointer",
                                }}
                              />
                            ) : (
                              <div
                                onClick={() => openViewModal(item)}
                                title="Click to view details"
                                style={{
                                  width: 38,
                                  height: 38,
                                  borderRadius: "8px",
                                  backgroundColor: "#e8ecf3",
                                  color: "#1b2245",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: 700,
                                  fontSize: "14px",
                                  cursor: "pointer",
                                }}
                              >
                                {(item.name || "U").charAt(0).toUpperCase()}
                              </div>
                            )}
                          </td>
                          <td className="fw-semibold">{item.name || "-"}</td>
                          <td>
                            <div>{item.company_name || "-"}</div>
                            {item.supplier_name && item.supplier_name !== item.company_name && (
                              <small className="text-muted">{item.supplier_name}</small>
                            )}
                          </td>
                          <td>{item.email || "-"}</td>
                          <td>{[item.country_code, item.phone_no].filter(Boolean).join(" ") || "-"}</td>
                          <td>{item.country_name || getCountryNameById(item.country)}</td>
                          <td className="text-center align-middle">
                            <span
                              className={`badge ${
                                Number(item.user_type) === 2 ? "bg-info text-dark" : "bg-primary"
                              }`}
                            >
                              {getUserTypeLabel(item.user_type)}
                            </span>
                          </td>
                          <td className="text-center align-middle">
                            <div
                              className="form-check form-switch d-inline-flex align-items-center justify-content-center m-0 p-0"
                              style={{ minHeight: "auto" }}
                            >
                              <input
                                className="form-check-input m-0"
                                type="checkbox"
                                role="switch"
                                checked={Number(item.status) === 1}
                                disabled={togglingId === item.id}
                                onChange={() => handleToggleStatus(item)}
                                style={{ cursor: "pointer", float: "none" }}
                                title={Number(item.status) === 1 ? "Active (click to deactivate)" : "Inactive (click to activate)"}
                              />
                            </div>
                          </td>
                          <td className="text-center align-middle">
                            <div className="d-inline-flex align-items-center justify-content-center gap-2">
                              <FiEye
                                className="action-icon-view"
                                title="View Details"
                                style={{ color: "#1b2245", cursor: "pointer" }}
                                onClick={() => openViewModal(item)}
                              />
                              <FiEdit
                                className="action-icon-edit"
                                title="Edit User"
                                style={{ color: "#1b2245", cursor: "pointer" }}
                                onClick={() => openEditModal(item)}
                              />
                              <FiTrash2
                                className="action-icon-delete"
                                title="Delete User"
                                style={{ color: "#be191d", cursor: "pointer" }}
                                onClick={() => handleDeleteUser(item)}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <CustomPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  itemsPerPage={limit}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    fetchSupplierUsers(page, limit, searchQuery, companyFilter, userTypeFilter, statusFilter);
                  }}
                  onItemsPerPageChange={(newLimit) => {
                    setLimit(newLimit);
                    setCurrentPage(1);
                    fetchSupplierUsers(1, newLimit, searchQuery, companyFilter, userTypeFilter, statusFilter);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="custom-modal supplier-modal-overlay">
          <div className="custom-modal-content supplier-modal-content">
            <div className="custom-modal-header">
              <h5>Add Supplier User</h5>
              <button type="button" className="btn-close" onClick={closeAddModal}>
                <CloseIcon />
              </button>
            </div>
            <form
              onSubmit={handleAddSubmit}
              style={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}
            >
              <div className="custom-modal-body">{renderUserFormFields(false)}</div>
              <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary" onClick={closeAddModal}>
                  Cancel
                </button>
                <button type="submit" className="blueBtn" disabled={submitting}>
                  {submitting ? "Saving..." : "Add Supplier User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditModalOpen && (
        <div className="custom-modal supplier-modal-overlay">
          <div className="custom-modal-content supplier-modal-content">
            <div className="custom-modal-header">
              <h5>Edit Supplier User</h5>
              <button type="button" className="btn-close" onClick={closeEditModal}>
                <CloseIcon />
              </button>
            </div>
            <form
              onSubmit={handleUpdateSubmit}
              style={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}
            >
              <div className="custom-modal-body">
                {detailLoading && !formValues.name ? (
                  <div className="text-center py-4">Loading details...</div>
                ) : (
                  renderUserFormFields(true)
                )}
              </div>
              <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary" onClick={closeEditModal}>
                  Cancel
                </button>
                <button type="submit" className="blueBtn" disabled={submitting}>
                  {submitting ? "Updating..." : "Update Supplier User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && viewData && (
        <div className="custom-modal supplier-modal-overlay">
          <div className="custom-modal-content supplier-modal-content" style={{ maxWidth: "740px" }}>
            <div className="custom-modal-header">
              <h5>Supplier User Details</h5>
              <button type="button" className="btn-close" onClick={closeViewModal}>
                <CloseIcon />
              </button>
            </div>
            <div className="custom-modal-body">
              {detailLoading ? (
                <div className="text-center py-2 mb-2 text-muted small">Loading latest details...</div>
              ) : null}
              <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom flex-wrap">
                {viewData.profile ? (
                  <a
                    href={getProfileUrl(viewData.profile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open full image"
                  >
                    <img
                      src={getProfileUrl(viewData.profile)}
                      alt={viewData.name || "Profile"}
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: "10px",
                        objectFit: "cover",
                        border: "1px solid #d9e0ea",
                        padding: "2px",
                        backgroundColor: "#fff",
                      }}
                    />
                  </a>
                ) : (
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: "10px",
                      background: "#1b2245",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "26px",
                      fontWeight: 700,
                    }}
                  >
                    {(viewData.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-grow-1">
                  <h5 className="mb-1">{viewData.name || "-"}</h5>
                  <div className="text-muted small">{viewData.email || "-"}</div>
                  <div className="mt-2 d-flex flex-wrap gap-2 align-items-center">
                    {/* <span className="badge bg-light text-dark border">ID: #{viewData.id}</span> */}
                    <span className={`badge ${Number(viewData.user_type) === 2 ? "bg-info text-dark" : "bg-primary"}`}>
                      {getUserTypeLabel(viewData.user_type)}
                    </span>
                    <span className={`badge ${Number(viewData.status) === 1 ? "bg-success" : "bg-secondary"}`}>
                      {Number(viewData.status) === 1 ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="supplier-form-section">
                <p className="supplier-form-section-title">User Information</p>
                <div className="row g-3">
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Full Name</small>
                    <strong>{viewData.name || "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Email</small>
                    <strong style={{ wordBreak: "break-word" }}>{viewData.email || "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Country</small>
                    <strong>{viewData.country_name || getCountryNameById(viewData.country)}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Country Code</small>
                    <strong>{viewData.country_code || "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Phone Number</small>
                    <strong>{viewData.phone_no || "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Full Phone</small>
                    <strong>{[viewData.country_code, viewData.phone_no].filter(Boolean).join(" ") || "-"}</strong>
                  </div>
                </div>
              </div>

              <div className="supplier-form-section">
                <p className="supplier-form-section-title">Supplier Company Information</p>
                <div className="row g-3">
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Company ID</small>
                    <strong>{viewData.supplier_company_id ?? "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Company Name</small>
                    <strong>{viewData.company_name || "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Linked Supplier Name</small>
                    <strong>{viewData.supplier_name || "-"}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Service Type</small>
                    <strong>{formatServiceType(viewData.company_service_type)}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Company Country Based</small>
                    <strong>{getCountryNameById(viewData.company_country_based)}</strong>
                  </div>
                </div>
              </div>

              {/* <div className="supplier-form-section">
                <p className="supplier-form-section-title">Account & Activity</p>
                <div className="row g-3">
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Last Login</small>
                    <strong>{formatDateTime(viewData.last_login)}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Created At</small>
                    <strong>{formatDateTime(viewData.created_at)}</strong>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <small className="text-muted d-block">Updated At</small>
                    <strong>{formatDateTime(viewData.updated_at)}</strong>
                  </div>
                </div>
              </div> */}
            </div>
            <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end">
              <button type="button" className="blueBtn" onClick={closeViewModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
