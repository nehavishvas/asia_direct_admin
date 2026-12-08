import axios from "axios";
import React, { useEffect, useState } from "react";
import { FiEdit, FiEye, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import CloseIcon from "@mui/icons-material/Close";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import CustomPagination from "../components/common/CustomPagination";
import { useStaffPermissions } from "../utils/permissions";
const pageSize = 10;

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

const FACILITY_CATEGORIES = [
  { key: "warehouses", label: "Warehouses", icon: "🏢" },
  { key: "customs_agents", label: "Customs Clearing Agents", icon: "🛃" },
  { key: "freight_forwarders", label: "Freight Forwarders", icon: "✈️" },
  { key: "groupage_handlers", label: "Groupage Handlers", icon: "📦" },
  { key: "transporters", label: "Transporters", icon: "🚚" },
];
const emptySupplierForm = {
  supplier_company_id: "",
  supplier_email: "",
  supplier_name: "",
  supplier_phone: "",
  supplier_country: "",
  country_code: "",
  password: "",
  user_type: "1",
  company_name: "",
  address: "",
  country_based: "",
  service_type: "",
};

const Field = ({ label, children, col = "col-12 col-md-6" }) => (
  <div className={`supplier-field ${col}`}>
    <label className="supplier-field-label">{label}</label>
    {children}
  </div>
);

export default function ManageSupplier() {
  const { requirePermission } = useStaffPermissions();
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;
  const [hasPermission, setHasPermission] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [supplierCompanies, setSupplierCompanies] = useState([]);
  const [companyFilter, setCompanyFilter] = useState("");
  const [countruies, setCountruies] = useState([]);
  const [loader, setLoader] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen2, setIsModalOpen2] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [passwordEditable, setPasswordEditable] = useState(false);
  const [pagenationData, setPagenationData] = useState(1);
  const [input, setInput] = useState({ ...emptySupplierForm });
  const [inputdata, setInputdata] = useState({
    ...emptySupplierForm,
    supplier_id: "",
    profile: null,
  });

  // ---------------- FACILITY ASSIGNMENT STATE ----------------
  const [isFacilitiesModalOpen, setIsFacilitiesModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [allFacilities, setAllFacilities] = useState({
    warehouses: [],
    customs_agents: [],
    freight_forwarders: [],
    groupage_handlers: [],
    transporters: [],
  });
  const [assignedFacilityIds, setAssignedFacilityIds] = useState({
    warehouses: [],
    customs_agents: [],
    freight_forwarders: [],
    groupage_handlers: [],
    transporters: [],
  });
  const [facilitiesLoading, setFacilitiesLoading] = useState(false);
  const [savingFacilities, setSavingFacilities] = useState(false);
  const [activeFacilityTab, setActiveFacilityTab] = useState("warehouses");
  const [facilitySearch, setFacilitySearch] = useState("");
  const [onlyShowAssigned, setOnlyShowAssigned] = useState(false);
  const checkPermission = async () => {
    try {
      setLoader(true);
      if (!userid || !usertype) {
        setHasPermission(false);
        return;
      }
      const checkPost = {
        staff_id: userid,
        user_type: usertype,
        route_url: "/Admin/manage-supplier",
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        checkPost
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
        getdata(currentPage, searchQuery, companyFilter);
      } else {
        setHasPermission(false);
        toast.error("Permission Denied: You don't have access to this page");
      }
    } catch (error) {
      console.error("Error checking permission:", error);
      setHasPermission(false);
      toast.error(error.response?.data?.message || "Permission Denied: You don't have access to this page");
    } finally {
      setLoader(false);
    }
  };

  // ---------------- FETCH DATA ----------------
  const getdata = async (page = 1, search = "", companyId = companyFilter) => {
    try {
      setLoader(true);

      const payload = {
        page: page,
        limit: pageSize,
        search: search,
      };
      if (companyId !== "" && companyId !== undefined && companyId !== null) {
        payload.supplier_company_id = Number(companyId);
      }

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}new-supplier-list`,
        payload
      );

      setData(response.data.data || []);
      setPagenationData(response.data);
    } catch (error) {
      toast.error("Error fetching suppliers");
    } finally {
      setLoader(false);
    }
  };

  const fetchSupplierCompanies = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}getSupplierCompanyList`
      );
      if (response.data?.success) {
        setSupplierCompanies(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching supplier companies:", error);
    }
  };

  useEffect(() => {
    checkPermission();
  }, []);

  // ---------------- SEARCH + PAGINATION ----------------
  const filterdata = data?.filter((item) => {
    return (
      item?.email?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    );
  });

  const totalPages = Math.max(1, Math.ceil((pagenationData?.total || 0) / (pagenationData?.limit || pageSize)));

  const resolveCountryBasedValue = (val) => {
    if (val === "" || val == null) return "";
    const str = String(val).trim();
    const byId = countruies.find((c) => String(c.id) === str);
    if (byId) return String(byId.id);
    const byName = countruies.find((c) => c.name?.toLowerCase() === str.toLowerCase());
    return byName ? String(byName.id) : str;
  };

  const applyCompanySelection = (prev, companyId, isEdit = false) => {
    if (!companyId) {
      return {
        ...prev,
        supplier_company_id: "",
        ...(!isEdit
          ? {
              company_name: "",
              service_type: "",
              country_based: "",
              supplier_country: "",
            }
          : {}),
      };
    }

    const selectedCompany = supplierCompanies.find(
      (c) => String(c.id) === String(companyId)
    );
    if (!selectedCompany) {
      return { ...prev, supplier_company_id: companyId };
    }

    return {
      ...prev,
      supplier_company_id: String(selectedCompany.id),
      company_name: selectedCompany.company_name || "",
      service_type: selectedCompany.service_type || "",
      country_based: resolveCountryBasedValue(selectedCompany.country_based),
      supplier_country:
        selectedCompany.country != null ? String(selectedCompany.country) : "",
    };
  };

  // ---------------- HANDLE INPUT (ADD) ----------------
  const handlechange = (e) => {
    const { name, value } = e.target;
    if (name === "supplier_company_id") {
      setInput((prev) => applyCompanySelection(prev, value, false));
      return;
    }
    setInput((prev) => ({ ...prev, [name]: value }));
  };

  // ---------------- ADD SUPPLIER ----------------
  const openAddModal = () => {
    setPasswordEditable(false);
    setInput({ ...emptySupplierForm });
    setIsModalOpen(true);
  };

  const closeAddModal = () => {
    setIsModalOpen(false);
    setPasswordEditable(false);
    setInput({ ...emptySupplierForm });
  };
  const closeEditModal = () => {
    setIsModalOpen2(false);
    setPasswordEditable(false);
  };
  const handleAddSupplier = () => {
    const payload = {
      ...(input.supplier_company_id
        ? { supplier_company_id: Number(input.supplier_company_id) }
        : {}),
      supplier_email: input.supplier_email,
      supplier_name: input.supplier_name,
      phone_no: input.supplier_phone,
      country: input.supplier_country ? Number(input.supplier_country) : input.supplier_country,
      password: input.password,
      user_type: input.user_type ? Number(input.user_type) : 1,
      country_code: input.country_code,
      company_name: input.company_name,
      address: input.address,
      country_based: input.country_based,
      service_type: input.service_type,
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}add-supplier`, payload)
      .then((res) => {
        toast.success(res.data.message || "Supplier added successfully!");
        closeAddModal();
        getdata(1, searchQuery, companyFilter);
        setCurrentPage(1);
      })
      .catch((error) => {
        if (error.response) {
          toast.error(error.response.data?.message || "Invalid input!");
        } else if (error.request) {
          toast.error("Network error! Server not responding.");
        } else {
          toast.error("Unexpected error: " + error.message);
        }
      });
  };

  // ---------------- DELETE SUPPLIER ----------------
  const handledelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .post(`${process.env.REACT_APP_BASE_URL}delete-supplier`, {
            supplier_id: id,
          })
          .then((res) => {
            toast.success(res.data.message);
            getdata(currentPage, searchQuery, companyFilter);
          })
          .catch((err) => {
            toast.error(err.response?.data?.message || "Delete failed!");
          });
      }
    });
  };

  const mapSupplierToEditState = (usr) => ({
    supplier_id: usr.id,
    supplier_company_id:
      usr.supplier_company_id != null ? String(usr.supplier_company_id) : "",
    supplier_email: usr.email || "",
    supplier_name: usr.name || "",
    supplier_phone: usr.phone_no || "",
    supplier_country:
      usr.country != null ? String(usr.country) : "",
    country_code: resolveCountryCode(usr.country_code),
    password: "",
    profile: null,
    user_type: usr.user_type != null ? String(usr.user_type) : "1",
    company_name: usr.company_name || "",
    address: usr.address || usr.company_address || "",
    country_based: resolveCountryBasedValue(usr.country_based || usr.company_country_based),
    service_type: usr.service_type || usr.company_service_type || "",
  });

  // ---------------- OPEN EDIT MODAL ----------------
  const openModal2 = async (id) => {
    setPasswordEditable(false);
    const usr = data.find((p) => p.id === id);

    if (usr) {
      setInputdata(mapSupplierToEditState(usr));
    }
    setIsModalOpen2(true);

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}get-supplier`,
        { supplier_id: id }
      );
      if (response.data?.success && response.data?.data) {
        setInputdata(mapSupplierToEditState(response.data.data));
      }
    } catch (error) {
      console.error("Error fetching supplier by id:", error);
    }
  };

  const getProfileUrl = (profile) => {
    if (!profile) return null;
    if (/^https?:\/\//i.test(profile)) return profile;
    const base = process.env.REACT_APP_BASE_URL_image || "";
    return `${base}${profile}`;
  };

  const normalizePhoneCode = (code) => {
    if (code === null || code === undefined || code === "") return "";
    const str = String(code).trim();
    return str.startsWith("+") ? str : `+${str}`;
  };

  const getUserTypeLabel = (type) => (Number(type) === 2 ? "Warehouse" : "Supplier");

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

  const openViewModal = async (item) => {
    if (!item?.id) return;
    setViewData(item);
    setIsViewModalOpen(true);
    setViewLoading(true);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}get-supplier`,
        { supplier_id: item.id }
      );
      if (response.data?.success && response.data?.data) {
        setViewData({ ...item, ...response.data.data });
      }
    } catch (error) {
      console.error("Error fetching supplier details:", error);
      toast.error(error.response?.data?.message || "Failed to load supplier details");
    } finally {
      setViewLoading(false);
    }
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setViewData(null);
  };

  // ---------------- HANDLE UPDATE INPUT ----------------
  const handleupdateapi = (e) => {
    const { name, value, files } = e.target;

    if (name === "profile") {
      setInputdata((prev) => ({ ...prev, profile: files[0] }));
    } else if (name === "supplier_company_id") {
      setInputdata((prev) => applyCompanySelection(prev, value, true));
    } else {
      setInputdata((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ---------------- UPDATE SUPPLIER ----------------
  const postData1234 = () => {
    const formdata = new FormData();
    formdata.append("supplier_id", inputdata.supplier_id);
    if (inputdata.supplier_company_id) {
      formdata.append("supplier_company_id", Number(inputdata.supplier_company_id));
    }
    formdata.append("supplier_email", inputdata.supplier_email);
    formdata.append("supplier_name", inputdata.supplier_name);
    formdata.append("phone_no", inputdata.supplier_phone);
    formdata.append("country", inputdata.supplier_country);
    formdata.append("country_code", inputdata.country_code);
    formdata.append("user_type", inputdata.user_type ? Number(inputdata.user_type) : 1);
    formdata.append("company_name", inputdata.company_name);
    formdata.append("address", inputdata.address);
    formdata.append("country_based", inputdata.country_based);
    formdata.append("service_type", inputdata.service_type);

    if (inputdata.password) {
      formdata.append("password", inputdata.password);
    }

    if (inputdata.profile) {
      formdata.append("profile", inputdata.profile);
    }

    axios
      .post(`${process.env.REACT_APP_BASE_URL}update-supplier`, formdata, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => {
        toast.success(res.data.message);
        closeEditModal();
        getdata(currentPage, searchQuery, companyFilter);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Update failed!");
      });
  };

  // ---------------- GET COUNTRIES & FACILITIES ----------------
  const getcountry = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}GetCountries`)
      .then((response) => {
        setCountruies(response.data.data);
      })
      .catch(() => {
        toast.error("Country fetch failed");
      });
  };

  const fetchAllFacilitiesMaster = async () => {
    try {
      const res = await axios.get(
        `${process.env.REACT_APP_BASE_URL}getAllFacilitiesForAssignment`
      );
      if (res.data && res.data.facilities) {
        setAllFacilities(res.data.facilities);
        return res.data.facilities;
      }
    } catch (err) {
      console.error("Failed to preload facilities:", err);
    }
    return null;
  };

  useEffect(() => {
    getcountry();
    fetchSupplierCompanies();
    fetchAllFacilitiesMaster();
  }, []);

  const openFacilitiesModal = async (supplier) => {
    if (!supplier) return;
    setSelectedSupplier(supplier);
    setIsFacilitiesModalOpen(true);
    setFacilitiesLoading(true);
    setFacilitySearch("");
    setActiveFacilityTab("warehouses");
    setOnlyShowAssigned(false);

    try {
      let master = allFacilities;
      if (!master || !master.warehouses || master.warehouses.length === 0) {
        master = await fetchAllFacilitiesMaster();
      }

      const supplierId = supplier.id || supplier.supplier_id;
      const res = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getSupplierAssignedFacilities`,
        { supplier_id: Number(supplierId) }
      );

      if (res.data && res.data.success) {
        const ids = res.data.assigned_ids || res.data.data?.assigned_ids || {};
        const facs = res.data.facilities || res.data.data?.facilities || {};

        const extractCategoryIds = (catKey) => {
          const list = ids[catKey];
          if (Array.isArray(list) && list.length > 0) {
            return list
              .map((item) =>
                typeof item === "object" && item !== null
                  ? Number(item.id)
                  : Number(item)
              )
              .filter((n) => !isNaN(n));
          }
          const facList = facs[catKey];
          if (Array.isArray(facList) && facList.length > 0) {
            return facList
              .map((item) => Number(item.id))
              .filter((n) => !isNaN(n));
          }
          return [];
        };

        setAssignedFacilityIds({
          warehouses: extractCategoryIds("warehouses"),
          customs_agents: extractCategoryIds("customs_agents"),
          freight_forwarders: extractCategoryIds("freight_forwarders"),
          groupage_handlers: extractCategoryIds("groupage_handlers"),
          transporters: extractCategoryIds("transporters"),
        });
      } else {
        setAssignedFacilityIds({
          warehouses: [],
          customs_agents: [],
          freight_forwarders: [],
          groupage_handlers: [],
          transporters: [],
        });
      }
    } catch (error) {
      console.error("Error fetching supplier assigned facilities:", error);
      toast.error(
        error.response?.data?.message || "Failed to load supplier assigned facilities"
      );
    } finally {
      setFacilitiesLoading(false);
    }
  };

  const handleToggleFacility = (category, id) => {
    const numId = Number(id);
    if (isNaN(numId)) return;
    setAssignedFacilityIds((prev) => {
      const list = prev[category] || [];
      const exists = list.some((x) => Number(x) === numId);
      const updated = exists
        ? list.filter((x) => Number(x) !== numId)
        : [...list, numId];
      return { ...prev, [category]: updated };
    });
  };

  const handleSelectAllCategory = (category, selectAll = true) => {
    setAssignedFacilityIds((prev) => {
      const items = (allFacilities && allFacilities[category]) || [];
      return {
        ...prev,
        [category]: selectAll
          ? items.map((x) => Number(x.id)).filter((n) => !isNaN(n))
          : [],
      };
    });
  };

  const handleSaveFacilities = async () => {
    const sId = selectedSupplier?.id || selectedSupplier?.supplier_id;
    if (!sId) return;
    try {
      setSavingFacilities(true);
      const payload = {
        supplier_id: Number(sId),
        warehouses: (assignedFacilityIds.warehouses || []).map(Number),
        customs_agents: (assignedFacilityIds.customs_agents || []).map(Number),
        freight_forwarders: (assignedFacilityIds.freight_forwarders || []).map(Number),
        groupage_handlers: (assignedFacilityIds.groupage_handlers || []).map(Number),
        transporters: (assignedFacilityIds.transporters || []).map(Number),
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}assignSupplierFacilities`,
        payload
      );
      if (response.data && response.data.success) {
        toast.success(
          response.data.message || "Supplier facilities assigned successfully!"
        );
        setIsFacilitiesModalOpen(false);
      } else {
        toast.error(
          response.data?.message || "Failed to assign supplier facilities"
        );
      }
    } catch (error) {
      console.error("Error saving supplier facilities:", error);
      toast.error(
        error.response?.data?.message || "Failed to assign supplier facilities"
      );
    } finally {
      setSavingFacilities(false);
    }
  };
  const handleSearch = (e) => {
    const value = e.target.value;

    setSearchQuery(value);
    setCurrentPage(1);

    getdata(1, value, companyFilter);
  };

  const handleCompanyFilterChange = (e) => {
    const value = e.target.value;
    setCompanyFilter(value);
    setCurrentPage(1);
    getdata(1, searchQuery, value);
  };

  const resolveCountryCode = (code) => {
    if (code === "" || code == null) return "";
    const stripped = String(code).replace(/^\+/, "").trim();
    const matchByPhone = countruies.find(
      (c) => String(c.phonecode) === stripped
    );
    if (matchByPhone) return String(matchByPhone.phonecode);
    const matchById = countruies.find((c) => String(c.id) === stripped);
    return matchById ? String(matchById.phonecode) : stripped;
  };

  const getCountryNameById = (id) => {
    if (!id) return "-";
    const country = countruies.find((c) => String(c.id) === String(id));
    return country?.name || id;
  };

  // const handleCountryChange = (e) => {
  //   const countryId = e.target.value;

  //   const selectedCountry = countruies.find((c) => c.id === Number(countryId));

  //   setInput((prev) => ({
  //     ...prev,
  //     supplier_country: countryId,
  //     supplier_phone: selectedCountry ? `+${selectedCountry.phonecode} ` : "",
  //   }));
  // };

  const getServiceLabel = (value) =>
    SERVICE_TYPES.find((s) => s.value === value)?.label || value || "-";

  const renderSupplierFields = (values, onChange, isEdit = false) => {
    const hasMissingSelectedCompany =
      values.supplier_company_id &&
      !supplierCompanies.some((c) => String(c.id) === String(values.supplier_company_id));

    return (
    <div className="supplier-form-fields">
      <div className="supplier-form-section">
        <p className="supplier-form-section-title">Company Details</p>
        <div className="row supplier-form-row">
          <Field label="Select Company" col="col-12">
            <select
              name="supplier_company_id"
              className="form-control"
              value={values.supplier_company_id || ""}
              onChange={onChange}
            >
              <option value="">Select company</option>
              {supplierCompanies.map((comp) => (
                <option key={comp.id} value={String(comp.id)}>
                  {comp.company_name}
                </option>
              ))}
              {hasMissingSelectedCompany && (
                <option value={String(values.supplier_company_id)}>
                  {values.company_name || `Company #${values.supplier_company_id}`}
                </option>
              )}
            </select>
          </Field>
          <Field label="Company Name">
            <input
              type="text"
              className="form-control"
              name="company_name"
              placeholder="Company name"
              value={values.company_name || ""}
              onChange={onChange}
              disabled
              style={{ backgroundColor: "#f3f5f9", cursor: "not-allowed" }}
            />
          </Field>
          <Field label="Type of Service">
            <select
              name="service_type"
              className="form-control"
              value={values.service_type || ""}
              onChange={onChange}
              disabled
              style={{ backgroundColor: "#f3f5f9", cursor: "not-allowed" }}
            >
              <option value="">Select service type</option>
              {SERVICE_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Country Based">
            <select
              name="country_based"
              className="form-control"
              value={values.country_based || ""}
              onChange={onChange}
              disabled
              style={{ backgroundColor: "#f3f5f9", cursor: "not-allowed" }}
            >
              <option value="">Select country</option>
              {countruies?.map((item) => (
                <option key={`based-${item.id}`} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Country of Origin">
            <select
              name="supplier_country"
              className="form-control"
              value={values.supplier_country || ""}
              onChange={onChange}
              disabled
              style={{ backgroundColor: "#f3f5f9", cursor: "not-allowed" }}
            >
              <option value="">Select</option>
              {countruies?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <div className="supplier-form-section">
        <p className="supplier-form-section-title">Supplier Details</p>
        <div className="row supplier-form-row">
          <Field label="Email">
            <input
              type="email"
              className="form-control"
              name="supplier_email"
              placeholder="test@example.com"
              autoComplete="off"
              value={values.supplier_email || ""}
              onChange={onChange}
            />
          </Field>
          <Field label="Full Name">
            <input
              type="text"
              className="form-control"
              name="supplier_name"
              placeholder="Supplier name"
              value={values.supplier_name || ""}
              onChange={onChange}
            />
          </Field>
          <Field label="Address" col="col-12">
            <input
              type="text"
              className="form-control"
              name="address"
              placeholder="Full address"
              value={values.address || ""}
              onChange={onChange}
            />
          </Field>
          <Field label="Country Code" col="col-12 col-sm-4">
            <select
              name="country_code"
              className="form-control"
              value={values.country_code || ""}
              onChange={onChange}
            >
              <option value="">Select</option>
              {countruies?.map((item) => (
                <option key={`code-${item.id}`} value={item.phonecode}>
                  +{item.phonecode} {item.shortname}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Phone Number" col="col-12 col-sm-8">
            <input
              type="text"
              className="form-control"
              name="supplier_phone"
              placeholder="Phone number"
              value={values.supplier_phone || ""}
              onChange={onChange}
            />
          </Field>
          <Field label="Register as">
            <select
              name="user_type"
              className="form-control"
              value={values.user_type || ""}
              onChange={onChange}
            >
              <option value="">Select...</option>
              <option value="1">Supplier</option>
              <option value="2">Warehouse</option>
            </select>
          </Field>
          {!isEdit && (
            <Field label="Password">
              <input
                type="password"
                className="form-control"
                name="password"
                autoComplete="new-password"
                data-lpignore="true"
                readOnly={!passwordEditable}
                onFocus={() => setPasswordEditable(true)}
                style={{ backgroundColor: "#fff" }}
                placeholder="Enter password"
                value={values.password || ""}
                onChange={onChange}
              />
            </Field>
          )}
          {isEdit && (
            <>
              <Field label="Profile Image">
                <input
                  type="file"
                  className="form-control"
                  name="profile"
                  onChange={onChange}
                />
              </Field>
              <Field label="Password (optional)">
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  autoComplete="new-password"
                  data-lpignore="true"
                  readOnly={!passwordEditable}
                  onFocus={() => setPasswordEditable(true)}
                  style={{ backgroundColor: "#fff" }}
                  value={values.password || ""}
                  onChange={onChange}
                  placeholder="Leave blank to keep current"
                />
              </Field>
            </>
          )}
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
                <h4 className="freight_hd">Manage Supplier</h4>
                <div className="line"></div>
              </div>
            </div>
            <div className="text-center mt-5">
              <h3 className="text-danger">You don't have permission to access this page</h3>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="wpWrapper">
            <div className="container-fluid">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 my-3">
                <h4>Manage Supplier</h4>

                <div className="d-flex align-items-center flex-wrap gap-2 searchManageFre">
                  <input
                    type="text"
                    placeholder="Search"
                    className=" "
                    value={searchQuery}
                    onChange={handleSearch}
                  />
                  <select
                    className="form-select form-select-sm"
                    value={companyFilter}
                    onChange={handleCompanyFilterChange}
                    style={{ width: "200px", height: "38px" }}
                  >
                    <option value="">All Companies</option>
                    {supplierCompanies.map((comp) => (
                      <option key={comp.id} value={String(comp.id)}>
                        {comp.company_name}
                      </option>
                    ))}
                  </select>
                  <button
                    className="blueBtn"
                    onClick={() => requirePermission("/add-supplier", openAddModal)}
                  >
                    Add Supplier
                  </button>
                </div>
              </div>
              {/* ---------------- TABLE ---------------- */}
              {loader ? (
                <div className="loader-container">
                  <div className="loader"></div>
                  <p>Loading...</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>Sr.No.</th>
                        <th>Company</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        {/* <th>Service Type</th> */}
                        <th>Country</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item, index) => (
                        <tr key={item.id || index}>
                          <td>{(currentPage - 1) * pageSize + index + 1}</td>
                          <td>{item.company_name || "-"}</td>
                          <td>{item.name}</td>
                          <td>{item.email}</td>
                          <td>{item.phone_no}</td>
                          {/* <td>{getServiceLabel(item.service_type)}</td>
                        <td>
                          {item.country_based_name ||
                            getCountryNameById(item.country_based)}
                        </td> */}
                          <td>{item.country_name}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                title="Assign Facilities"
                                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
                                onClick={() => openFacilitiesModal(item)}
                              >
                                <WarehouseIcon
                                  style={{ color: "#007bff", fontSize: "20px" }}
                                />
                              </div>
                              <FiEye
                                className="action-icon-view"
                                title="View Supplier Details"
                                style={{ color: "#1b2245", cursor: "pointer" }}
                                onClick={() => openViewModal(item)}
                              />
                              <FiEdit
                                className="action-icon-edit"
                                style={{ color: "#1b2245", cursor: "pointer" }}
                                onClick={() =>
                                  requirePermission("/edit-supplier", () => openModal2(item.id))
                                }
                              />
                              <FiTrash2
                                className="action-icon-delete"
                                style={{ color: "#be191d", cursor: "pointer" }}
                                onClick={() =>
                                  requirePermission("/delete-supplier", () => handledelete(item.id))
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <CustomPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={pagenationData?.total || 0}
                    itemsPerPage={pageSize}
                    onPageChange={(page) => {
                      setCurrentPage(page);
                      getdata(page, searchQuery, companyFilter);
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          {/* ---------------- ADD SUPPLIER MODAL ---------------- */}
          {isModalOpen && (
            <div className="custom-modal supplier-modal-overlay">
              <div className="custom-modal-content supplier-modal-content">
                <div className="custom-modal-header">
                  <h5>Add Supplier</h5>
                  <button className="btn-close" onClick={closeAddModal}>
                    <CloseIcon />
                  </button>
                </div>
                <div className="custom-modal-body">
                  {renderSupplierFields(input, handlechange, false)}
                </div>
                <div className="custom-modal-footer supplier-modal-footer pt-3">
                  <button
                    type="button"
                    className="blueBtn"
                    onClick={handleAddSupplier}
                  >
                    Add Supplier
                  </button>
                </div>
              </div>
            </div>
          )}

          {isModalOpen2 && (
            <div className="custom-modal supplier-modal-overlay">
              <div className="custom-modal-content supplier-modal-content">
                <div className="custom-modal-header">
                  <h5>Edit Supplier</h5>
                  <button className="btn-close" onClick={closeEditModal}>
                    <CloseIcon />
                  </button>
                </div>
                <div className="custom-modal-body">
                  {renderSupplierFields(inputdata, handleupdateapi, true)}
                </div>
                <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                    onClick={() => {
                      const usr = data.find((p) => Number(p.id) === Number(inputdata.supplier_id));
                      if (usr) {
                        closeEditModal();
                        openFacilitiesModal(usr);
                      }
                    }}
                  >
                    <WarehouseIcon style={{ fontSize: "18px" }} /> Assign Facilities
                  </button>
                  <button
                    type="button"
                    className="blueBtn"
                    onClick={postData1234}
                  >
                    Update Supplier
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- VIEW SUPPLIER MODAL ---------------- */}
          {isViewModalOpen && viewData && (
            <div className="custom-modal supplier-modal-overlay">
              <div
                className="custom-modal-content supplier-modal-content"
                style={{
                  maxWidth: "820px",
                  width: "95%",
                  display: "flex",
                  flexDirection: "column",
                  maxHeight: "90vh",
                }}
              >
                <div className="custom-modal-header">
                  <h5>Supplier Details</h5>
                  <button type="button" className="btn-close" onClick={closeViewModal}>
                    <CloseIcon />
                  </button>
                </div>
                <div
                  className="custom-modal-body"
                  style={{ overflowY: "auto", flex: "1 1 auto", padding: "20px 24px" }}
                >
                  {viewLoading ? (
                    <div className="text-center py-2 mb-3 text-muted small">
                      Loading latest details...
                    </div>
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
                            width: 64,
                            height: 64,
                            borderRadius: "12px",
                            objectFit: "cover",
                            border: "2px solid #ffffff",
                            boxShadow: "0 2px 8px rgba(27, 34, 69, 0.12)",
                            backgroundColor: "#fff",
                          }}
                        />
                      </a>
                    ) : (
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
                        {(viewData.name || "S").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-grow-1">
                      <h5 className="mb-1 fw-bold" style={{ color: "#1b2245" }}>
                        {viewData.name || "-"}
                      </h5>
                      <div className="text-muted small mb-2">{viewData.email || "-"}</div>
                      <div className="d-flex flex-wrap gap-2 align-items-center">
                        <span
                          className={`badge ${
                            Number(viewData.user_type) === 2
                              ? "bg-info text-dark"
                              : "bg-primary"
                          }`}
                          style={{ fontSize: "12px", padding: "5px 10px" }}
                        >
                          {getUserTypeLabel(viewData.user_type)}
                        </span>
                        {viewData.company_name && (
                          <span
                            className="badge bg-white text-dark border"
                            style={{ fontSize: "12px", padding: "5px 10px" }}
                          >
                            {viewData.company_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="row g-3">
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
                          Supplier Details
                        </div>
                        <div className="d-flex flex-column gap-2">
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Full Name</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                              {viewData.name || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Email</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245", wordBreak: "break-word" }}>
                              {viewData.email || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Phone</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                              {[normalizePhoneCode(viewData.country_code), viewData.phone_no]
                                .filter(Boolean)
                                .join(" ") || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Country</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                              {viewData.country_name || getCountryNameById(viewData.country)}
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
                          Company Details
                        </div>
                        <div className="d-flex flex-column gap-2">
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Company Name</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                              {viewData.company_name || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Company Email</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245", wordBreak: "break-word" }}>
                              {viewData.company_email || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Service Type</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                              {getServiceLabel(
                                viewData.company_service_type || viewData.service_type
                              )}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3 pb-2 border-bottom" style={{ borderColor: "#eef1f6" }}>
                            <span className="text-muted small">Country Based</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245" }}>
                              {viewData.country_based_name ||
                                getCountryNameById(
                                  viewData.company_country_based || viewData.country_based
                                )}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between align-items-start gap-3">
                            <span className="text-muted small">Address</span>
                            <span className="fw-semibold text-end" style={{ color: "#1b2245", wordBreak: "break-word" }}>
                              {viewData.company_address || "-"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={closeViewModal}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="blueBtn"
                    onClick={() =>
                      requirePermission("/edit-supplier", () => {
                        const id = viewData.id;
                        closeViewModal();
                        openModal2(id);
                      })
                    }
                  >
                    Edit Supplier
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- ASSIGN FACILITIES MODAL ---------------- */}
          {isFacilitiesModalOpen && (
            <div className="custom-modal supplier-modal-overlay">
              <div
                className="custom-modal-content supplier-modal-content"
                style={{ maxWidth: "880px", width: "95%" }}
              >
                <div className="custom-modal-header d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="m-0 fw-bold d-flex align-items-center gap-2" style={{ color: "#ffffff" }}>
                      <WarehouseIcon style={{ color: "#ffffff" }} />
                      Assign Supplier Facilities
                    </h5>
                    <small className="d-block mt-1" style={{ color: "#ffffff" }}>
                      Supplier: <strong style={{ color: "#ffffff", fontWeight: 600 }}>{selectedSupplier?.name || selectedSupplier?.company_name}</strong>
                      {selectedSupplier?.email && ` | ${selectedSupplier.email}`}
                      {selectedSupplier?.country_name && ` (${selectedSupplier.country_name})`}
                    </small>
                  </div>
                  <button
                    className="btn-close"
                    onClick={() => setIsFacilitiesModalOpen(false)}
                  >
                    <CloseIcon />
                  </button>
                </div>

                <div
                  className="custom-modal-body"
                  style={{ maxHeight: "calc(85vh - 130px)", overflowY: "auto", padding: "18px 24px" }}
                >
                  {facilitiesLoading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status" style={{ width: "2.5rem", height: "2.5rem" }}>
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p className="mt-3 text-muted fw-semibold">Loading facilities & assignments...</p>
                    </div>
                  ) : (
                    <div>
                      {/* Category Tabs */}
                      <div className="d-flex flex-wrap gap-2 mb-3 pb-2 border-bottom">
                        {FACILITY_CATEGORIES.map((cat) => {
                          const count = assignedFacilityIds[cat.key]?.length || 0;
                          const total = allFacilities[cat.key]?.length || 0;
                          const isActive = activeFacilityTab === cat.key;
                          return (
                            <button
                              key={cat.key}
                              type="button"
                              className={`btn btn-sm ${
                                isActive ? "btn-primary shadow-sm" : "btn-outline-secondary"
                              } d-flex align-items-center gap-1`}
                              style={{ borderRadius: "20px", padding: "6px 14px" }}
                              onClick={() => {
                                setActiveFacilityTab(cat.key);
                                setFacilitySearch("");
                              }}
                            >
                              <span>{cat.icon}</span>
                              <span className="fw-semibold">{cat.label}</span>
                              <span
                                className={`badge rounded-pill ms-1 ${
                                  isActive
                                    ? count > 0
                                      ? "bg-white text-primary fw-bold"
                                      : "bg-light text-dark"
                                    : count > 0
                                    ? "bg-primary text-white"
                                    : "bg-secondary text-white"
                                }`}
                                style={{ fontSize: "11px" }}
                              >
                                {count} / {total}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Search & Bulk Select Controls */}
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ maxWidth: "360px" }}>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder={`Search ${
                              FACILITY_CATEGORIES.find((c) => c.key === activeFacilityTab)?.label || "facilities"
                            }...`}
                            value={facilitySearch}
                            onChange={(e) => setFacilitySearch(e.target.value)}
                          />
                          {facilitySearch && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => setFacilitySearch("")}
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            className={`btn btn-sm ${onlyShowAssigned ? "btn-primary" : "btn-outline-secondary"}`}
                            onClick={() => setOnlyShowAssigned((prev) => !prev)}
                            title="Filter to show only assigned/marked facilities"
                          >
                            {onlyShowAssigned
                              ? "Showing Marked Only"
                              : `Marked Only (${assignedFacilityIds[activeFacilityTab]?.length || 0})`}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleSelectAllCategory(activeFacilityTab, true)}
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => handleSelectAllCategory(activeFacilityTab, false)}
                          >
                            Deselect All
                          </button>
                        </div>
                      </div>

                      {/* Facility Checkbox Cards */}
                      {(() => {
                        const currentList = allFacilities[activeFacilityTab] || [];
                        const q = (facilitySearch || "").toLowerCase().trim();
                        let filtered = currentList.filter((fac) => {
                          if (!q) return true;
                          return (
                            fac.name?.toLowerCase().includes(q) ||
                            fac.town?.toLowerCase().includes(q) ||
                            fac.country_name?.toLowerCase().includes(q) ||
                            fac.email?.toLowerCase().includes(q) ||
                            fac.phone?.toLowerCase().includes(q) ||
                            fac.contact_person?.toLowerCase().includes(q) ||
                            fac.warehouse_number?.toLowerCase().includes(q)
                          );
                        });

                        if (onlyShowAssigned) {
                          filtered = filtered.filter((fac) =>
                            (assignedFacilityIds[activeFacilityTab] || []).some(
                              (id) => Number(id) === Number(fac.id)
                            )
                          );
                        }

                        if (filtered.length === 0) {
                          return (
                            <div className="text-center py-5 text-muted border rounded bg-light">
                              <p className="mb-0 fw-semibold">
                                {onlyShowAssigned
                                  ? "No marked facilities in this category."
                                  : facilitySearch
                                  ? "No facilities match your search."
                                  : "No facilities available in this category."}
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div className="row g-2">
                            {filtered.map((fac) => {
                              const isChecked = (
                                assignedFacilityIds[activeFacilityTab] || []
                              ).some((id) => Number(id) === Number(fac.id));

                              return (
                                <div className="col-12 col-md-6" key={fac.id}>
                                  <div
                                    onClick={() => handleToggleFacility(activeFacilityTab, fac.id)}
                                    className={`p-3 rounded border h-100 d-flex align-items-start gap-2 ${
                                      isChecked
                                        ? "border-primary"
                                        : "border-light"
                                    }`}
                                    style={{
                                      cursor: "pointer",
                                      transition: "all 0.15s ease",
                                      backgroundColor: isChecked ? "#f0f6ff" : "#ffffff",
                                      boxShadow: isChecked
                                        ? "0 0 0 2px rgba(13, 110, 253, 0.4)"
                                        : "0 1px 3px rgba(0,0,0,0.05)",
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      className="form-check-input mt-1"
                                      checked={isChecked}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        handleToggleFacility(activeFacilityTab, fac.id);
                                      }}
                                      style={{ cursor: "pointer", flexShrink: 0 }}
                                    />
                                    <div className="flex-grow-1">
                                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-1">
                                        <span
                                          className="fw-bold"
                                          style={{ color: isChecked ? "#0d6efd" : "#1b2245" }}
                                        >
                                          {fac.name}
                                        </span>
                                        <div className="d-flex align-items-center gap-1">
                                          {isChecked && (
                                            <span
                                              className="badge bg-primary"
                                              style={{ fontSize: "10px" }}
                                            >
                                              ✓ Marked
                                            </span>
                                          )}
                                          {fac.country_name && (
                                            <span
                                              className="badge bg-secondary"
                                              style={{ fontSize: "10px" }}
                                            >
                                              {fac.country_name}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <div
                                        className="text-muted mt-1"
                                        style={{ fontSize: "12px", lineHeight: "1.3" }}
                                      >
                                        {fac.town && <div>Town/City: {fac.town}</div>}
                                        {fac.warehouse_number && <div>Code: {fac.warehouse_number}</div>}
                                        {fac.email && <div>Email: {fac.email}</div>}
                                        {fac.phone && <div>Phone: {fac.phone}</div>}
                                        {fac.contact_person && <div>Contact: {fac.contact_person}</div>}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}

                      {/* Total Assigned Summary Bar */}
                      <div className="mt-4 p-2 px-3 bg-light rounded d-flex justify-content-between align-items-center flex-wrap gap-2 small border">
                        <span className="text-muted">
                          Total Assigned:{" "}
                          <strong className="text-primary">
                            {Object.values(assignedFacilityIds).reduce(
                              (sum, arr) => sum + (arr?.length || 0),
                              0
                            )}{" "}
                            facilities
                          </strong>
                        </span>
                        <div className="d-flex gap-2 text-muted flex-wrap">
                          <span>Warehouses: <strong>{assignedFacilityIds.warehouses?.length || 0}</strong></span>
                          <span>|</span>
                          <span>Customs: <strong>{assignedFacilityIds.customs_agents?.length || 0}</strong></span>
                          <span>|</span>
                          <span>Forwarders: <strong>{assignedFacilityIds.freight_forwarders?.length || 0}</strong></span>
                          <span>|</span>
                          <span>Groupage: <strong>{assignedFacilityIds.groupage_handlers?.length || 0}</strong></span>
                          <span>|</span>
                          <span>Transporters: <strong>{assignedFacilityIds.transporters?.length || 0}</strong></span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="custom-modal-footer supplier-modal-footer pt-3 d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setIsFacilitiesModalOpen(false)}
                    disabled={savingFacilities}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="blueBtn d-flex align-items-center gap-2"
                    onClick={handleSaveFacilities}
                    disabled={savingFacilities || facilitiesLoading}
                  >
                    {savingFacilities && (
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      ></span>
                    )}
                    Save Facility Assignments
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
