import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { FiEdit, FiEye, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import CloseIcon from "@mui/icons-material/Close";
import CustomPagination from "../components/common/CustomPagination";
import { useStaffPermissions } from "../utils/permissions";

const SERVICE_TYPES = [
  { value: "all", label: "All" },
  { value: "shipping", label: "Shipping" },
  { value: "airfreight", label: "Airfreight" },
  { value: "seafreight", label: "Seafreight" },
  { value: "roadfreight", label: "Roadfreight" },
  { value: "courier", label: "Courier" },
  { value: "customs_clearing", label: "Customs Clearing" },
  { value: "warehousing", label: "Warehousing" },
  { value: "consulting", label: "Consulting" },
  { value: "handling_unpacking", label: "Handling & Unpacking" },
];

const emptyCompanyForm = {
  supplier_company_id: "",
  company_name: "",
  email: "",
  country: "",
  country_code: "",
  phone_no: "",
  address: "",
  country_based: "",
  service_type: "",
  registration_no: "",
  tax_vat_no: "",
  status: "1",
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

const normalizePhoneCode = (code) => {
  if (code === null || code === undefined || code === "") return "";
  const str = String(code).trim();
  return str.startsWith("+") ? str : `+${str}`;
};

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

const getServiceTypeLabel = (val) => {
  if (!val) return "-";
  const match = SERVICE_TYPES.find((s) => s.value === val);
  if (match) return match.label;
  return String(val)
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

const getUserTypeLabel = (type) => (Number(type) === 2 ? "Warehouse" : "Supplier");

export default function SupplierCompanies() {
  const { requirePermission } = useStaffPermissions();
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;

  const [hasPermission, setHasPermission] = useState(null);
  const [loader, setLoader] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const [data, setData] = useState([]);
  const [countries, setCountries] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const [formValues, setFormValues] = useState({ ...emptyCompanyForm });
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
          route_url: "/Admin/supplier-companies",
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

  const fetchCountries = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BASE_URL}GetCountries`);
      setCountries(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching countries:", error);
    }
  };

  const fetchCompanies = async (
    page = currentPage,
    pageLimit = limit,
    search = searchQuery,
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
      if (status !== "") {
        payload.status = Number(status);
      }

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getSupplierCompanies`,
        payload
      );
      if (response.data?.success) {
        setData(response.data.data || []);
        setTotalItems(Number(response.data.total) || 0);
      } else {
        toast.error(response.data?.message || "Failed to fetch supplier companies");
      }
    } catch (error) {
      console.error("Error fetching supplier companies:", error);
      toast.error(error.response?.data?.message || "Failed to fetch supplier companies");
    } finally {
      setTableLoading(false);
    }
  };

  const fetchInitialData = () => {
    fetchCountries();
    fetchCompanies(1, limit, "", "");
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
      fetchCompanies(1, limit, val, statusFilter);
    }, 350);
  };

  const handleStatusFilterChange = (e) => {
    const nextStatus = e.target.value;
    setStatusFilter(nextStatus);
    setCurrentPage(1);
    fetchCompanies(1, limit, searchQuery, nextStatus);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setCurrentPage(1);
    fetchCompanies(1, limit, "", "");
  };

  const getCountryNameById = (val) => {
    if (val === null || val === undefined || val === "") return "-";
    const found = countries.find(
      (c) => String(c.id) === String(val) || c.name?.toLowerCase() === String(val).trim().toLowerCase()
    );
    return found?.name || String(val);
  };

  const resolveCountryBasedInputValue = (val) => {
    if (val === null || val === undefined || val === "") return "";
    const str = String(val).trim();
    const byId = countries.find((c) => String(c.id) === str);
    if (byId) return String(byId.id);
    const byName = countries.find((c) => c.name?.toLowerCase() === str.toLowerCase());
    return byName ? String(byName.id) : str;
  };

  const mapCompanyToForm = (company) => ({
    supplier_company_id: company.id,
    company_name: company.company_name || "",
    email: company.email || "",
    country: company.country ? String(company.country) : "",
    country_code: company.country_code ? normalizePhoneCode(company.country_code) : "",
    phone_no: company.phone_no || "",
    address: company.address || "",
    country_based: resolveCountryBasedInputValue(company.country_based),
    service_type: company.service_type || "",
    registration_no: company.registration_no || "",
    tax_vat_no: company.tax_vat_no || "",
    status: company.status !== undefined && company.status !== null ? String(company.status) : "1",
  });

  const openAddModal = () => {
    setFormValues({ ...emptyCompanyForm });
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

  const fetchCompanyDetails = async (item) => {
    const response = await axios.post(
      `${process.env.REACT_APP_BASE_URL}getSupplierCompanyById`,
      { supplier_company_id: item.id }
    );
    return response.data?.success && response.data?.data ? response.data.data : item;
  };

  const openViewModal = async (item) => {
    setViewData({ ...item, users: Array.isArray(item.users) ? item.users : [] });
    setIsViewModalOpen(true);
    setDetailLoading(true);
    try {
      const company = await fetchCompanyDetails(item);
      setViewData({
        ...item,
        ...company,
        users: Array.isArray(company.users) ? company.users : [],
      });
    } catch (error) {
      console.error("Error fetching supplier company details:", error);
      toast.error(error.response?.data?.message || "Failed to load supplier company details");
    } finally {
      setDetailLoading(false);
    }
  };

  const openEditModal = async (item) => {
    setFormErrors({});
    setFormValues(mapCompanyToForm(item));
    setIsEditModalOpen(true);
    setDetailLoading(true);
    try {
      const company = await fetchCompanyDetails(item);
      setFormValues(mapCompanyToForm(company));
    } catch (error) {
      console.error("Error loading supplier company for edit:", error);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    if (name === "country") {
      const matched = countries.find((c) => String(c.id) === String(value));
      setFormValues((prev) => ({
        ...prev,
        country: value,
        country_code: matched?.phonecode ? normalizePhoneCode(matched.phonecode) : prev.country_code,
      }));
      if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
      return;
    }

    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formValues.company_name.trim()) {
      errors.company_name = "Company name is required";
    }
    if (formValues.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errors.email = "Enter a valid email address";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildPayload = (isEdit = false) => ({
    ...(isEdit ? { supplier_company_id: Number(formValues.supplier_company_id) } : {}),
    company_name: formValues.company_name.trim(),
    email: formValues.email.trim(),
    ...(formValues.country ? { country: Number(formValues.country) } : isEdit ? { country: null } : {}),
    country_code: normalizePhoneCode(formValues.country_code),
    phone_no: formValues.phone_no.trim(),
    address: formValues.address.trim(),
    country_based: formValues.country_based,
    service_type: formValues.service_type,
    registration_no: formValues.registration_no.trim(),
    tax_vat_no: formValues.tax_vat_no.trim(),
    status: Number(formValues.status !== "" ? formValues.status : 1),
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}addSupplierCompany`,
        buildPayload(false)
      );
      if (response.data?.success) {
        toast.success(response.data.message || "Supplier company added successfully");
        closeAddModal();
        setCurrentPage(1);
        fetchCompanies(1, limit, searchQuery, statusFilter);
      } else {
        toast.error(response.data?.message || "Failed to add supplier company");
      }
    } catch (error) {
      console.error("Error adding supplier company:", error);
      toast.error(error.response?.data?.message || "Failed to add supplier company");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}updateSupplierCompany`,
        buildPayload(true)
      );
      if (response.data?.success) {
        toast.success(response.data.message || "Supplier company updated successfully");
        closeEditModal();
        fetchCompanies(currentPage, limit, searchQuery, statusFilter);
      } else {
        toast.error(response.data?.message || "Failed to update supplier company");
      }
    } catch (error) {
      console.error("Error updating supplier company:", error);
      toast.error(error.response?.data?.message || "Failed to update supplier company");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCompany = async (item) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Delete supplier company "${item.company_name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, Delete",
    });

    if (!result.isConfirmed) return;

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}deleteSupplierCompany`,
        { supplier_company_id: item.id }
      );
      if (response.data?.success) {
        toast.success(response.data.message || "Supplier company deleted successfully");
        const nextPage = data.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
        setCurrentPage(nextPage);
        fetchCompanies(nextPage, limit, searchQuery, statusFilter);
      } else {
        toast.error(response.data?.message || "Failed to delete supplier company");
      }
    } catch (error) {
      console.error("Error deleting supplier company:", error);
      toast.error(error.response?.data?.message || "Failed to delete supplier company");
    }
  };

  const handleToggleStatus = async (item) => {
    if (!item?.id || togglingId === item.id) return;
    try {
      setTogglingId(item.id);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}toggleSupplierCompanyStatus`,
        { supplier_company_id: item.id }
      );
      if (response.data?.success) {
        const nextStatus =
          response.data.status !== undefined
            ? Number(response.data.status)
            : Number(item.status) === 1
              ? 0
              : 1;
        toast.success(response.data.message || "Supplier company status updated");
        setData((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
        );
        if (viewData?.id === item.id) {
          setViewData((prev) => (prev ? { ...prev, status: nextStatus } : prev));
        }
        if (statusFilter !== "") {
          fetchCompanies(currentPage, limit, searchQuery, statusFilter);
        }
      } else {
        toast.error(response.data?.message || "Failed to toggle supplier company status");
      }
    } catch (error) {
      console.error("Error toggling supplier company status:", error);
      toast.error(error.response?.data?.message || "Failed to toggle supplier company status");
    } finally {
      setTogglingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  const renderCompanyFormFields = () => {
    const hasCustomServiceType =
      formValues.service_type &&
      !SERVICE_TYPES.some((s) => s.value === formValues.service_type);
    const hasCustomCountryBased =
      formValues.country_based &&
      !countries.some((c) => String(c.id) === String(formValues.country_based));

    return (
      <div className="supplier-form-fields">
        <div className="supplier-form-section">
          <p className="supplier-form-section-title">Company Details</p>
          <div className="row supplier-form-row">
            <Field label="Company Name" required error={formErrors.company_name}>
              <input
                type="text"
                className="form-control"
                name="company_name"
                placeholder="Enter company name"
                value={formValues.company_name}
                onChange={handleFieldChange}
              />
            </Field>
            <Field label="Service Type">
              <select
                name="service_type"
                className="form-control"
                value={formValues.service_type}
                onChange={handleFieldChange}
              >
                <option value="">Select service type</option>
                {SERVICE_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
                {hasCustomServiceType && (
                  <option value={formValues.service_type}>
                    {getServiceTypeLabel(formValues.service_type)}
                  </option>
                )}
              </select>
            </Field>
            <Field label="Registration No.">
              <input
                type="text"
                className="form-control"
                name="registration_no"
                placeholder="e.g. REG-9988"
                value={formValues.registration_no}
                onChange={handleFieldChange}
              />
            </Field>
            <Field label="Tax / VAT No.">
              <input
                type="text"
                className="form-control"
                name="tax_vat_no"
                placeholder="e.g. VAT-1122"
                value={formValues.tax_vat_no}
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
            <Field label="Address" col="col-12">
              <input
                type="text"
                className="form-control"
                name="address"
                placeholder="Enter company address"
                value={formValues.address}
                onChange={handleFieldChange}
              />
            </Field>
          </div>
        </div>

        <div className="supplier-form-section">
          <p className="supplier-form-section-title">Contact & Location</p>
          <div className="row supplier-form-row">
            <Field label="Email" error={formErrors.email}>
              <input
                type="email"
                className="form-control"
                name="email"
                placeholder="billing@company.com"
                value={formValues.email}
                onChange={handleFieldChange}
              />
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
            <Field label="Country Based">
              <select
                name="country_based"
                className="form-control"
                value={formValues.country_based}
                onChange={handleFieldChange}
              >
                <option value="">Select country based</option>
                {countries.map((item) => (
                  <option key={`based-${item.id}`} value={item.id}>
                    {item.name}
                  </option>
                ))}
                {hasCustomCountryBased && (
                  <option value={formValues.country_based}>{formValues.country_based}</option>
                )}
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
          </div>
        </div>
      </div>
    );
  };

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
                <h4 className="freight_hd">Supplier Companies</h4>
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
              <h4 className="freight_hd mb-0">Supplier Companies</h4>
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
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  style={{ width: "130px", height: "38px" }}
                >
                  <option value="">All Status</option>
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
                {(searchQuery || statusFilter !== "") && (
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
                  onClick={() => requirePermission("/Admin/add-supplier-company", openAddModal)}
                >
                  Add Supplier Company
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
                      <th>Company Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Country</th>
                      <th>Country Based</th>
                      <th>Service Type</th>
                      <th className="text-center">Users</th>
                      <th className="text-center">Status</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center py-4 text-muted">
                          No supplier companies found.
                        </td>
                      </tr>
                    ) : (
                      data.map((item, index) => (
                        <tr key={item.id || index}>
                          <td>{(currentPage - 1) * limit + index + 1}</td>
                          <td className="fw-semibold">{item.company_name || "-"}</td>
                          <td>{item.email || "-"}</td>
                          <td>{[normalizePhoneCode(item.country_code), item.phone_no].filter(Boolean).join(" ") || "-"}</td>
                          <td>{item.country_name || getCountryNameById(item.country)}</td>
                          <td>{getCountryNameById(item.country_based)}</td>
                          <td>{getServiceTypeLabel(item.service_type)}</td>
                          <td className="text-center align-middle">
                            <button
                              type="button"
                              className="badge bg-light text-dark border"
                              style={{ cursor: "pointer" }}
                              title="View linked supplier users"
                              onClick={() => openViewModal(item)}
                            >
                              {item.total_users ?? 0}
                            </button>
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
                                title="Edit Company"
                                style={{ color: "#1b2245", cursor: "pointer" }}
                                onClick={() =>
                                  requirePermission("/Admin/edit-supplier-company", () =>
                                    openEditModal(item)
                                  )
                                }
                              />
                              <FiTrash2
                                className="action-icon-delete"
                                title="Delete Company"
                                style={{ color: "#be191d", cursor: "pointer" }}
                                onClick={() =>
                                  requirePermission("/Admin/delete-supplier-company", () =>
                                    handleDeleteCompany(item)
                                  )
                                }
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
                    fetchCompanies(page, limit, searchQuery, statusFilter);
                  }}
                  onItemsPerPageChange={(newLimit) => {
                    setLimit(newLimit);
                    setCurrentPage(1);
                    fetchCompanies(1, newLimit, searchQuery, statusFilter);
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
              <h5>Add Supplier Company</h5>
              <button type="button" className="btn-close" onClick={closeAddModal}>
                <CloseIcon />
              </button>
            </div>
            <form
              onSubmit={handleAddSubmit}
              style={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}
            >
              <div className="custom-modal-body">{renderCompanyFormFields()}</div>
              <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary" onClick={closeAddModal}>
                  Cancel
                </button>
                <button type="submit" className="blueBtn" disabled={submitting}>
                  {submitting ? "Saving..." : "Add Supplier Company"}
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
              <h5>Edit Supplier Company</h5>
              <button type="button" className="btn-close" onClick={closeEditModal}>
                <CloseIcon />
              </button>
            </div>
            <form
              onSubmit={handleUpdateSubmit}
              style={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}
            >
              <div className="custom-modal-body">
                {detailLoading && !formValues.company_name ? (
                  <div className="text-center py-4">Loading details...</div>
                ) : (
                  renderCompanyFormFields()
                )}
              </div>
              <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary" onClick={closeEditModal}>
                  Cancel
                </button>
                <button type="submit" className="blueBtn" disabled={submitting}>
                  {submitting ? "Updating..." : "Update Supplier Company"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && viewData && (
        <div className="custom-modal supplier-modal-overlay">
          <div
            className="custom-modal-content supplier-modal-content"
            style={{
              maxWidth: "860px",
              width: "95%",
              display: "flex",
              flexDirection: "column",
              maxHeight: "90vh",
            }}
          >
            <div className="custom-modal-header">
              <h5>Supplier Company Details</h5>
              <button type="button" className="btn-close" onClick={closeViewModal}>
                <CloseIcon />
              </button>
            </div>
            <div
              className="custom-modal-body"
              style={{ overflowY: "auto", flex: "1 1 auto", padding: "20px 24px" }}
            >
              {detailLoading ? (
                <div className="text-center py-2 mb-3 text-muted small">Loading latest details...</div>
              ) : null}

              <div
                className="d-flex align-items-center gap-3 mb-4 flex-wrap"
                style={{
                  background: "linear-gradient(135deg, #f7f9fc 0%, #edf2fa 100%)",
                  border: "1px solid #dfe6f2",
                  borderRadius: "12px",
                  padding: "16px 20px",
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "12px",
                    background: "#1b2245",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "24px",
                    fontWeight: 700,
                    flexShrink: 0,
                    boxShadow: "0 4px 10px rgba(27, 34, 69, 0.18)",
                  }}
                >
                  {(viewData.company_name || "C").charAt(0).toUpperCase()}
                </div>
                <div className="flex-grow-1">
                  <h5 className="mb-1 fw-bold" style={{ color: "#1b2245" }}>
                    {viewData.company_name || "-"}
                  </h5>
                  <div className="text-muted small mb-2">{viewData.email || "-"}</div>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    {viewData.service_type && (
                      <span className="badge bg-primary" style={{ fontSize: "12px", padding: "5px 10px" }}>
                        {getServiceTypeLabel(viewData.service_type)}
                      </span>
                    )}
                    <span
                      className={`badge ${Number(viewData.status) === 1 ? "bg-success" : "bg-secondary"}`}
                      style={{ fontSize: "12px", padding: "5px 10px" }}
                    >
                      {Number(viewData.status) === 1 ? "Active" : "Inactive"}
                    </span>
                    <span className="badge bg-white text-dark border" style={{ fontSize: "12px", padding: "5px 10px" }}>
                      {Array.isArray(viewData.users) ? viewData.users.length : (viewData.total_users ?? 0)} Linked Users
                    </span>
                  </div>
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-6">
                  <div
                    style={{
                      background: "#f9fafd",
                      border: "1px solid #e5eaf3",
                      borderRadius: "10px",
                      padding: "16px",
                      height: "100%",
                    }}
                  >
                    <div
                      className="fw-bold mb-3 pb-2"
                      style={{
                        color: "#1b2245",
                        fontSize: "14px",
                        borderBottom: "1px solid #e5eaf3",
                      }}
                    >
                      Company & Registration Details
                    </div>
                    <div className="d-flex flex-column gap-2">
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Company Name</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {viewData.company_name || "-"}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Service Type</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {getServiceTypeLabel(viewData.service_type)}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Registration No.</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {viewData.registration_no || "-"}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Tax / VAT No.</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {viewData.tax_vat_no || "-"}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3">
                        <span className="text-muted small">Last Updated</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {formatDateTime(viewData.updated_at || viewData.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div
                    style={{
                      background: "#f9fafd",
                      border: "1px solid #e5eaf3",
                      borderRadius: "10px",
                      padding: "16px",
                      height: "100%",
                    }}
                  >
                    <div
                      className="fw-bold mb-3 pb-2"
                      style={{
                        color: "#1b2245",
                        fontSize: "14px",
                        borderBottom: "1px solid #e5eaf3",
                      }}
                    >
                      Contact & Location
                    </div>
                    <div className="d-flex flex-column gap-2">
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Email</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245", wordBreak: "break-word" }}>
                          {viewData.email || "-"}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Phone</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {[normalizePhoneCode(viewData.country_code), viewData.phone_no].filter(Boolean).join(" ") || "-"}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Country</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {viewData.country_name || getCountryNameById(viewData.country)}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                        <span className="text-muted small">Country Based</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                          {getCountryNameById(viewData.country_based)}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-3">
                        <span className="text-muted small">Address</span>
                        <span className="fw-semibold text-end" style={{ color: "#1b2245", wordBreak: "break-word" }}>
                          {viewData.address || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: "#f9fafd",
                  border: "1px solid #e5eaf3",
                  borderRadius: "10px",
                  padding: "16px",
                }}
              >
                <div
                  className="fw-bold mb-3 pb-2 d-flex justify-content-between align-items-center"
                  style={{
                    color: "#1b2245",
                    fontSize: "14px",
                    borderBottom: "1px solid #e5eaf3",
                  }}
                >
                  <span>Linked Supplier Users</span>
                  <span className="badge bg-primary">
                    {Array.isArray(viewData.users) ? viewData.users.length : 0}
                  </span>
                </div>
                {Array.isArray(viewData.users) && viewData.users.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered align-middle mb-0 bg-white">
                      <thead style={{ backgroundColor: "#eef2f9" }}>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Country</th>
                          <th className="text-center">User Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewData.users.map((u) => (
                          <tr key={u.id}>
                            <td className="fw-semibold">{u.name || "-"}</td>
                            <td>{u.email || "-"}</td>
                            <td>{[normalizePhoneCode(u.country_code), u.phone_no].filter(Boolean).join(" ") || "-"}</td>
                            <td>{u.country_name || getCountryNameById(u.country)}</td>
                            <td className="text-center">
                              <span className={`badge ${Number(u.user_type) === 2 ? "bg-info text-dark" : "bg-primary"}`}>
                                {getUserTypeLabel(u.user_type)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-muted small">No supplier users linked to this company yet.</div>
                )}
              </div>
            </div>
            <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-outline-secondary" onClick={closeViewModal}>
                Close
              </button>
              <button
                type="button"
                className="blueBtn"
                onClick={() =>
                  requirePermission("/Admin/edit-supplier-company", () => {
                    const company = viewData;
                    closeViewModal();
                    openEditModal(company);
                  })
                }
              >
                Edit Company
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
