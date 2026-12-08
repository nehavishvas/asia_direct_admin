import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { AiFillMessage } from "react-icons/ai";
import { toast } from "react-toastify";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import { FiEdit, FiTrash2, FiEye } from "react-icons/fi";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import { useNavigate } from "react-router-dom";
import {
  MdDriveFileMoveOutline,
  MdOutlineTrackChanges,
  MdHistory,
} from "react-icons/md";
import {
  Modal,
  Box,
  Button,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import DoNotDisturbIcon from "@mui/icons-material/DoNotDisturb";
import Swal from "sweetalert2";
import SupportAgentSharpIcon from "@mui/icons-material/SupportAgentSharp";
import CloseIcon from "@mui/icons-material/Close";
import ClearIcon from "@mui/icons-material/Clear";
import CustomPagination from "./components/common/CustomPagination";
import { useStaffPermissions } from "./utils/permissions";

const getDate30DaysAgo = () => {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const getTodayDateString = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const pageSize = 10;
export default function Managefreight() {
  const navigate = useNavigate();
  const { requirePermission } = useStaffPermissions();
  const [priority, setPriority] = useState({
    priority: "",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [is_active, setIs_active] = useState({
    is_active: "",
  });
  const [ready, setReady] = useState({
    ready: "",
  });
  const [loader, setLoader] = useState(true);
  const [openExportModal, setOpenExportModal] = useState(false);
  const [exportStartDate, setExportStartDate] = useState(getDate30DaysAgo());
  const [exportEndDate, setExportEndDate] = useState(getTodayDateString());
  const [exportLoader, setExportLoader] = useState(false);
  const [options, setOptions] = useState();
  const [data, setData] = useState([]);
  const [data1, setData1] = useState([]);
  const [lcientlist, setLcientlist] = useState([]);
  const [openmodalAssignFreight, setOpenmodalAssignFreight] = useState(false);
  const [freightIdAssignTask, setFreightIdAssignTask] = useState(null);
  const [filedata1, setFiledata1] = useState(null);
  const [freigtid, setFreightId] = useState(null);
  const [status1, setStatus1] = useState("Status");
  const [staffdata, setStaffdata] = useState();
  const [updatedata, setUpdatedata] = useState([]);
  const [supplierName, setSupplierName] = useState([]);
  const [apidata, setApidata] = useState([]);
  const [getUSer, setGetUSer] = useState([]);
  const [staff, SetStaff] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openmodal, setOpenmodal] = useState(false);
  const [pagenationdata, setPagenationdata] = useState(1);
  const [inputdata, setInputdata] = useState({
    freight_id: "",
    client_ref: "",
    type: "",
    freight: "",
    incoterm: "",
    dimension: "",
    weight: "",
    comment: "",
    no_of_packages: "",
    package_type: "",
    commodity: "",
    hazardous: "",
    country_of_origin: "",
    destination_country: "",
    insurance: "",
    supplier_address: "",
    port_of_loading: "",
    post_of_discharge: "",
    place_of_delivery: "",
    transit_time: "",
    shipment_details: "",
    nature_of_hazard: "",
    volumetric_weight: "",
    assign_for_estimate: "",
    assign_to_transporter: "",
    assign_warehouse: "",
    assign_to_clearing: "",
    shipment_ref: "",
    shipment_origin: "",
    shipment_des: "",
    priority: "",
    is_active: "",
    ready_for_collection: "",
    require_for_delivery: "",
    quote_received: "",
    client_ref_name: "",
    client_quoted: "",
    product_desc: "",
    send_to_warehouse: "",
    cargo_pickup: "",
    sales_representative: "",
    quote_tracking_status: "",
  });

  // Track Quote Status Update Modal State
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedFreightForStatus, setSelectedFreightForStatus] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: "",
    comment: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [statusSubmitting, setStatusSubmitting] = useState(false);

  // Track Quote Status History Modal State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedHistoryFreight, setSelectedHistoryFreight] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const trackStatusOptions = [
    "Draft",
    "Pending",
    "Negotiation",
    "Accepted",
    "Rejected",
    "Expired",
  ];

  const getQuoteStatusLabel = (item = {}) => {
    const raw =
      item?.["Quote status"] ??
      item?.["Quote Status"] ??
      item?.["Freight Quote status"] ??
      item?.quote_status ??
      item?.quote_tracking_status ??
      "Draft";
    if (raw === undefined || raw === null || raw === "" || raw === "null") return "Draft";
    const s = String(raw).trim().toLowerCase();
    if (s === "1" || s === "accepted" || s === "accept") return "Accepted";
    if (s === "4" || s === "estimated" || s === "estimate") return "Estimated";
    if (s === "2" || s === "declined" || s === "decline" || s === "rejected" || s === "reject") return "Declined";
    if (s === "0" || s === "pending") return "Pending";
    if (s === "negotiation") return "Negotiation";
    if (s === "draft") return "Draft";
    if (s === "expired") return "Expired";
    return String(raw).charAt(0).toUpperCase() + String(raw).slice(1);
  };

  const getTrackStatusBadgeStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "draft":
        return {
          backgroundColor: "#f1f3f5",
          color: "#495057",
          border: "1px solid #ced4da",
        };
      case "pending":
        return {
          backgroundColor: "#fff8e6",
          color: "#b7791f",
          border: "1px solid #fbd38d",
        };
      case "negotiation":
        return {
          backgroundColor: "#ebf8ff",
          color: "#2b6cb0",
          border: "1px solid #bee3f8",
        };
      case "accepted":
      case "approved":
        return {
          backgroundColor: "#f0fff4",
          color: "#276749",
          border: "1px solid #9ae6b4",
        };
      case "rejected":
      case "declined":
        return {
          backgroundColor: "#fff5f5",
          color: "#c53030",
          border: "1px solid #feb2b2",
        };
      case "expired":
        return {
          backgroundColor: "#edf2f7",
          color: "#718096",
          border: "1px solid #e2e8f0",
        };
      default:
        return {
          backgroundColor: "#f1f3f5",
          color: "#495057",
          border: "1px solid #ced4da",
        };
    }
  };

  const getTrackStatusDotColor = (status) => {
    switch (status?.toLowerCase()) {
      case "draft":
        return "#6c757d";
      case "pending":
        return "#dd6b20";
      case "negotiation":
        return "#3182ce";
      case "accepted":
      case "approved":
        return "#38a169";
      case "rejected":
      case "declined":
        return "#e53e3e";
      case "expired":
        return "#a0aec0";
      default:
        return "#6c757d";
    }
  };
  const [show1, setShow1] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const docOptions = [
    { id: "Customs Documents", label: "Customs docs" },
    { id: "Supporting Documents", label: "Supporting docs" },
    { id: "Invoice, Packing List", label: "Invoice / Packing " },
    { id: "Product Literature", label: "Product Literature" },
    { id: "Letters of authority", label: "Letters of authority" },
    { id: "Waybills", label: "Freight Docs" },
    { id: "Waybills", label: "Shipping instruction" },
    { id: "AD_Quotations", label: "Attach Quote" },
    { id: "Supplier Invoices", label: "Supplier Invoices" },
  ];
  const handleShow = () => setShow1(true);
  const handleClose = () => setShow1(false);
  const handleSelect = (e) => {
    const selected = e.target.value;
    if (selected && !selectedDocs.find((doc) => doc.name === selected)) {
      setSelectedDocs([...selectedDocs, { name: selected, files: [] }]);
    }
  };
  const handleFileChangefil = (e, docName) => {
    const files = Array.from(e.target.files);
    setSelectedDocs((prev) =>
      prev.map((doc) => (doc.name === docName ? { ...doc, files } : doc)),
    );
  };
  const handleSave = () => {
    console.log("Uploaded Documents:", selectedDocs);
    selectedDocs.forEach((doc) => {
      console.log("Doc Type:", doc);
      doc.files.forEach((file) => {
        console.log("File:", file.name, "| Size:", file.size, "bytes");
      });
    });
    handleClose();
  };
  useEffect(() => {
    getStaff();
    getstaff();
  }, []);

  const getStaff = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}staff-list`)
      .then((response) => {
        SetStaff(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data.message);
      });
  };
  const [clientdata, setClientdata] = useState([]);
  const [supplierData, setSupplierData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const updatecountry = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}GetCountries`)
      .then((response) => {
        setUpdatedata(response.data.data);
      })
      .catch((error) => {
        console.group(error.response.data.message);
      });
  };
  useEffect(() => {
    if (inputdata.priority) {
      setPriority(inputdata.priority);
    }
  }, [inputdata.priority]);
  useEffect(() => {
    updatecountry();
    getClient();
  }, []);
  const userid = JSON.parse(localStorage.getItem("data123"))?.id;
  const usertype = JSON.parse(localStorage.getItem("data123"))?.user_type;

  const getFreightWithoutpermission = async (page) => {
    const payload = { user_id: userid, user_type: usertype, page: page };
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}freight-list`,
        payload,
      );
      console.log("frightDataresponse", response.data);
      setPagenationdata(response.data);
      setData(response.data.data);
    } catch (error) {
      setLoader(false);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const frightData = async (page) => {
    try {
      const postdata = {
        staff_id: userid,
        route_url: "/freight-list",
        user_type: usertype,
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        postdata,
      );
      console.log(permission);
      if (permission.data.success) {
        try {
          const response = await axios.post(
            `${process.env.REACT_APP_BASE_URL}freight-list`,
            {
              user_id: userid,
              user_type: usertype,
              page: page,
              search: searchQuery,
            },
          );
          setLoader(false);
          console.log("frightDataresponse", response.data);
          setPagenationdata(response.data);
          setData(response.data.data);
        } catch (error) {
          setLoader(false);
          toast.error(error.response?.data?.message || "Something went wrong");
        }
      }
    } catch (error) {
      setLoader(false);
      toast.error("You don't have permission to access this page");
    }
  };

  useEffect(() => {
    if (userid && usertype) {
      frightData(currentPage);
    }
  }, [userid, usertype, currentPage]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BASE_URL}supplier-list`,
        );
        setOptions(response.data.data);
      } catch (error) {
        console.log(error.response.data.message);
      }
    };
    fetchData();
  }, []);
  /////////////////////////////////////////////////delete function//////////////////////////////////////////
  const handledelete = async (freight_id) => {
    const datapost = {
      staff_id: userid,
      route_url: "/delete-freight",
      user_type: usertype,
    };
    const permission = await axios.post(
      `${process.env.REACT_APP_BASE_URL}CheckPermission`,
      datapost,
    );
    if (permission.data.success === true) {
      Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      }).then((result) => {
        if (result.isConfirmed) {
          axios
            .post(`${process.env.REACT_APP_BASE_URL}delete-freight`, {
              freight_id: freight_id,
            })
            .then((response) => {
              toast.success(response.data.message);
              frightData(currentPage);
            })
            .catch((error) => {
              toast.error(error.response.data.message);
            });
          Swal.fire({
            title: "Deleted!",
            text: "Your file has been deleted.",
            icon: "success",
          });
        }
      });
    } else {
      toast.error("You don't have permission to access this page");
    }
  };
  /////////////////////////////////////////update freight///////////////////////////////////////////
  const handleupdate = async (freight_id) => {
    console.log(freight_id);
    const payload = {
      freight_id: freight_id,
    };
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}freight-list-byId`,
        payload,
      );
      if (response?.data?.data?.length > 0) {
        console.log(response.data.data[0]);
        setInputdata(response.data.data[0]);
      }
    } catch (error) {
      console.error("Error fetching freight data by id:", error);
    }
  };
  const handleupdateapi = (e) => {
    const { name, value } = e.target;
    setInputdata((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  let today = new Date();
  let year = today.getFullYear();
  let month = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-based, so add 1
  let day = String(today.getDate()).padStart(2, "0");
  let formattedDate = `${year}-${month}-${day}`;
  const handleupdateapipost = (freight_id) => {
    console.log(inputdata.client_ref);
    const formdata = new FormData();
    formdata.append("date", formattedDate);
    formdata.append("id", inputdata.freight_id);
    formdata.append("client_ref", inputdata.client_ref);
    formdata.append("type", inputdata.type);
    formdata.append("freight", inputdata.freight);
    formdata.append("incoterm", inputdata.incoterm);
    formdata.append("dimension", inputdata.dimension);
    formdata.append("weight", inputdata.weight);
    formdata.append("quote_received", inputdata.quote_received);
    formdata.append("client_quoted", inputdata.client_quoted);
    formdata.append("is_active", inputdata.is_active);
    formdata.append("destination_country", inputdata.destination_country);
    formdata.append("comment", inputdata.comment);
    formdata.append("no_of_packages", inputdata.no_of_packages);
    formdata.append("fcl_lcl", inputdata.fcl_lcl);
    formdata.append("package_type", inputdata.package_type);
    formdata.append("insurance", inputdata.insurance);
    formdata.append("commodity", inputdata.commodity);
    formdata.append("hazardous", inputdata.hazardous);
    formdata.append("country_of_origin", inputdata.country_of_origin);
    formdata.append("supplier_address", inputdata.supplier_address);
    formdata.append("port_of_loading", inputdata.port_of_loading);
    formdata.append("post_of_discharge", inputdata.post_of_discharge);
    formdata.append("place_of_delivery", inputdata.place_of_delivery);
    formdata.append("ready_for_collection", inputdata.ready_for_collection);
    formdata.append("require_for_delivery", inputdata.require_for_delivery);
    formdata.append("transit_time", inputdata.transit_time);
    formdata.append("priority", inputdata.priority);
    formdata.append("nature_of_hazard", inputdata.nature_of_hazard);
    formdata.append(
      "volumetric_weight",
      inputdata.dimension
        ? 167 * inputdata.dimension
        : inputdata.volumetric_weight
    );
    formdata.append("assign_for_estimate", inputdata.assign_for_estimate);
    formdata.append("add_attachments", inputdata.add_attachments);
    formdata.append("assign_to_transporter", inputdata.assign_to_transporter);
    formdata.append("assign_warehouse", inputdata.assign_warehouse);
    formdata.append("assign_to_clearing", inputdata.assign_to_clearing);
    formdata.append("shipment_ref", inputdata.shipment_ref);
    formdata.append("send_to_warehouse", inputdata.send_to_warehouse);
    formdata.append("shipment_origin", inputdata.shipment_origin);
    formdata.append("shipment_des", inputdata.shipment_des);
    formdata.append("product_desc", inputdata.product_desc);
    formdata.append("client_ref_name", inputdata.client_ref_name);
    formdata.append("cargo_pickup", inputdata.cargo_pickup);
    formdata.append("sales_representative", inputdata.sales_representative);
    formdata.append("documentName", inputdata.documentName);
    selectedDocs.forEach((doc) => {
      doc.files.forEach((file) => {
        formdata.append(doc.name, file);
        console.log("File:", file.name, "| Size:", file.size, "bytes");
      });
    });
    console.log(formdata);
    axios
      .post(`${process.env.REACT_APP_BASE_URL}edit-freight`, formdata)
      .then((response) => {
        setLoader(true);
        console.log(response.data.message);
        if (response.data.success === true) {
          setLoader(false);
          frightData(currentPage);
          toast.success(response.data.message);
        }
        return 0;
      })
      .catch((error) => {
        console.error(error.response);
        toast.error(error.response?.data || "An error occurred");
      });
  };
  const clientlist = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}clientlist`)
      .then((response) => {
        setClientdata(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  useEffect(() => {
    getapidata();
    clientlist();
  }, []);
  const getapidata = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}getCommodities`)
      .then((response) => {
        setApidata(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  const handlelcickseedata = (freight_id) => {
    const alldtaaa = data.filter((item) => {
      return item?.freight_id === freight_id;
    });
    // navigate("/Admin/MAnageFreightDetails", { state: { data: alldtaaa } });
    // const handlelcickseedata = (freight_id) => {
    navigate(`/Admin/MAnageFreightDetails/${freight_id}`);
    // };
  };
  const handlelcickseedata1212 = async (item) => {
    try {
      const datapost = {
        staff_id: userid,
        route_url: "/AssignFreightToClearing",
        user_type: usertype,
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        datapost,
      );
      if (permission.data && permission.data.success === true) {
        const payload = {
          freight_id: item?.freight_id,
        };
        axios
          .post(
            `${process.env.REACT_APP_BASE_URL}AssignFreightToClearing`,
            payload,
          )
          .then((response) => {
            console.log(response.data);
            toast.success(response.data.message);
          })
          .catch((error) => {
            toast.error(error.response?.data?.message || "Something went wrong");
          });
      } else {
        toast.error("You don't have permission to access this page");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "You don't have permission to access this page");
    }
  };
  const hanldeclicknavi = async (freight_id) => {
    console.log(freight_id);
    JSON.stringify(localStorage.setItem("freightid", freight_id));
    try {
      // Filter the relevant data
      const alldata = data.filter((item) => item.freight_id === freight_id);
      console.log("Filtered Data:", alldata);
      const datapost = {
        staff_id: userid,
        route_url: "/Admin/shipping-estimate",
        user_type: usertype,
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        datapost,
      );
      console.log("Permission Response:", permission.data);
      if (permission.data.success === true) {
        console.log(alldata);
        navigate("/Admin/shipping-estimate", { state: { data: alldata, fromPage: "/Admin/managefreight" } });
      } else {
        toast.error("You don't have permission to access this page");
      }
    } catch (error) {
      console.error("Permission Error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Permission denied");
    }
  };

  const hanldeclicknavi2 = async (freight_id) => {
    console.log(freight_id);
    JSON.stringify(localStorage.setItem("freightid", freight_id));
    try {
      // Filter the relevant data
      const alldata = data.filter((item) => item.freight_id === freight_id);
      console.log("Filtered Data:", alldata);
      const datapost = {
        staff_id: userid,
        route_url: "/Admin/shipping-estimate-old",
        user_type: usertype,
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        datapost,
      );
      console.log("Permission Response:", permission.data);
      if (permission.data.success === true) {
        console.log(alldata);
        navigate("/Admin/shipping-estimate-old", { state: { data: alldata } });
      } else {
        toast.error("You don't have permission to access this page");
      }
    } catch (error) {
      console.error("Permission Error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Permission denied");
    }
  };
  const hanldeclicknavi11 = async (freight_id) => {
    console.log(freight_id);
    JSON.stringify(localStorage.setItem("freightid", freight_id));
    navigate("/Admin/SupplierEstimation", { state: { data: freight_id, from: "/Admin/managefreight" } });
  };
  ///////////////////////pegenation//////////////////////////////////////////
  const filteredData = data.filter((item) => {
    return (
      item?.type?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.client_name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.cargo_pickup?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.product_desc?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.sales_name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.collection_from_name
        ?.toLowerCase()
        ?.includes(searchQuery?.toLowerCase()) ||
      item?.nature_of_hazard
        ?.toLowerCase()
        ?.includes(searchQuery?.toLowerCase()) ||
      item?.delivery_to_name
        ?.toLowerCase()
        ?.includes(searchQuery?.toLowerCase()) ||
      item?.freight?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.incoterm?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.quote_tracking_status
        ?.toLowerCase()
        ?.includes(searchQuery?.toLowerCase()) ||
      (item?.["Quote status"] &&
        String(item["Quote status"]).toLowerCase().includes(searchQuery?.toLowerCase())) ||
      (item?.quote_status &&
        String(item.quote_status).toLowerCase().includes(searchQuery?.toLowerCase())) ||
      item?.freight?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      item?.freight_number?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    );
  });
  // search //////////////////////////////////////////////////
  const totalPage = Math.ceil(pagenationdata.total / pagenationdata.limit);
  const startIndex = (currentPage - 1) * pagenationdata.limit;
  const endIndex = startIndex + pagenationdata.limit;
  const currentdata = filteredData.slice(startIndex, endIndex);
  const handlePageChange = (page) => {
    setCurrentPage(page);
    frightData(page);
  };
  ////////////////////////order move.//////////////////////////////////////////////
  const handlemoveOrder = async (item) => {
    try {
      const datapost = {
        staff_id: userid,
        route_url: "/MoveToOrder",
        user_type: usertype,
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        datapost,
      );
      if (permission.data && permission.data.success === true) {
        axios
          .post(`${process.env.REACT_APP_BASE_URL}MoveToOrder`, {
            freight_id: item?.freight_id,
            client_id: item.client_ref,
          })
          .then((response) => {
            toast.success(response.data.message);
            frightData(currentPage);
          })
          .catch((error) => {
            toast.error(error.response?.data?.message || "Something went wrong");
          });
      } else {
        toast.error("You don't have permission to access this page");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "You don't have permission to access this page");
    }
  };
  const handlekey = (e) => {
    if (e.charCode < 44 || e.charCode > 57) {
      e.preventDefault();
    }
  };
  const handlePriorityChange = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      priority: event.target.value,
    }));
  };
  const handleshipmentrefChange = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      shipment_ref: event.target.value,
    }));
  };
  const handlereadyforcollection = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      ready_for_collection: event.target.value,
    }));
  };

  const handleRequireforDelivery = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      require_for_delivery: event.target.value,
    }));
  }
  const handlereadyhazardous = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      hazardous: event.target.value,
    }));
  };
  const send_to_warehouse = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      send_to_warehouse: event.target.value,
    }));
  };
  const assign_to_clearing = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      assign_to_clearing: event.target.value,
    }));
  };
  const handleiinsurance = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      insurance: event.target.value,
    }));
  };
  const shipment_origin = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      shipment_origin: event.target.value,
    }));
  };
  const shipment_des = (event) => {
    setInputdata((prevData) => ({
      ...prevData,
      shipment_des: event.target.value,
    }));
  };
  const closeModal = () => {
    setIsModalOpen(false);
  };
  const postData = () => {
    const postdata = {
      priority: data1.priority,
      origin: data1.origin,
      destination: data1.destination,
      startDate: data1.startDate,
      endDate: data1.endDate,
      freightType: data1.freight,
      freightSpeed: data1.type,
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}freight-list`, postdata)
      .then((response) => {
        if (response.data.success === true) {
          closeModal();
          setPagenationdata(response.data);
          setData(response.data.data);
        }
      })
      .catch((error) => console.log(error.response.data));
  };
  const getClient = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}client-list`)
      .then((response) => {
        setLcientlist(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const throttle = (func, delay) => {
    let lastCall = 0;

    return (...args) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func(...args);
      }
    };
  };
  const throttledSearch = useRef(
    throttle((value) => {
      freightData1(value);
    }, 1000),
  ).current;

  const freightData1 = (searchTerm) => {
    const postdata = {
      staff_id: userid,
      route_url: "/freight-list",
      user_type: usertype,
      search: searchTerm,
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}freight-list`, postdata)
      .then((response) => {
        setLoader(false);
        console.log("frightDataresponse", response.data);
        setPagenationdata(response.data);
        setData(response.data.data);
      })
      .catch((error) => {
        setLoader(false);
        toast.error(error.response?.data?.message || "Something went wrong");
      });
  };

  const handlestatus = (id) => {
    console.log(id);
    const data123 = {
      freight_id: id,
      status: "2",
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}status-Freight`, data123)
      .then((response) => {
        toast.success(response.data.message);
        frightData(currentPage);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  const handlelcickapiupdatepartial = () => {
    setStatus1("Estimated");
    const data1 = {
      status: "4",
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}freight-list`, data1)
      .then((response) => {
        setData(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  const handlelcickapiupdatedeclined = () => {
    setStatus1("Declined");
    const data1 = {
      status: "2",
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}freight-list`, data1)
      .then((response) => {
        setData(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  const handlelcickapiupdate = () => {
    setStatus1("Accepted");
    const data1 = {
      status: "1",
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}freight-list`, data1)
      .then((response) => {
        setData(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data);
      });
  };
  const handlelcickapiupdae = () => {
    setStatus1("Pending");
    const data1 = {
      status: "0",
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}freight-list`, data1)
      .then((response) => {
        setData(response.data.data);
      })
      .catch((error) => {
        toast.error(error.response.data.message);
      });
  };
  const handleclickopenmodal = () => {
    setIsModalOpen(true);
  };
  const handleclosemodal = () => {
    setOpenmodal(false);
  };
  const handlechange = (e) => {
    const { name, value } = e.target;
    setData1({ ...data1, [name]: value });
  };
  const AttchQuote = async (item) => {
    try {
      const datapost = {
        staff_id: userid,
        route_url: "/AttachedShippingEstimate",
        user_type: usertype,
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        datapost,
      );
      console.log(permission);
      if (permission.data.success === true) {
        setFreightId(item.freight_id);
        setOpenmodal(true);
      } else {
        toast.error("You don't have permission to access this page");
      }
    } catch (error) {
      toast.error("permission denied");
    }
  };
  const postattachquote = () => {
    const formdata = new FormData();
    formdata.append("freight_id", freigtid);
    formdata.append("file", filedata1);
    if (filedata1)
      axios
        .post(
          `${process.env.REACT_APP_BASE_URL}AttachedShippingEstimate`,
          formdata,
        )
        .then((response) => {
          if (response.data.success === true) {
            handleclosemodal();
            toast.success(response.data.message);
          }
        })
        .catch((error) => {
          console.log(error.response?.data);
          toast.error(error.response?.data?.message || "Failed to attach quote");
        });
  };

  const AssignFreightToSupplier = async () => {
    const payload = {
      freight_id: freightIdAssignTask,
      staff_id: supplierName,
    };
    console.log(payload);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}assignFreightToStaff`,
        payload,
      );
      console.log(response.data);
      toast.success(response.data.message);
      frightData(currentPage);
      setOpenmodalAssignFreight(false);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };
  const handecnagegetthedata = (e) => {
    setFiledata1(e.target.files[0]);
  };
  const getstaff = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}staff-list`,
      );
      console.log(response.data.data);
      setStaffdata(response.data.data);
    } catch (error) {
      console.log(error.response.data.data);
    }
  };
  const Attchfreight = (item) => {
    setFreightIdAssignTask(item?.freight_id);
    setOpenmodalAssignFreight(true);
  };
  const hanldecloseModal = () => {
    setOpenmodalAssignFreight(false);
  };
  const getSupplierdata = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}staff-list`)
      .then((response) => {
        setSupplierData(response.data.data);
      })
      .catch((error) => {
        toast.error("Error fetching suppliers");
      });
  };
  useEffect(() => {
    getSupplierdata();
  }, []);
  const querryinQuote = (item) => {
    console.log("item", item);
    navigate("/Admin/QuotationInFreightCostumer", { state: { data: item } });
  };
  const querryinQChat = (item) => {
    console.log("supplier item", item);
    navigate("/Admin/QuotationInFreightSupplier", { state: { data: item } });
  };

  const handleOpenStatusModal = (item) => {
    setSelectedFreightForStatus(item);
    const initialStatus = getQuoteStatusLabel(item);
    setStatusForm({
      status: initialStatus,
      comment: "",
      date: new Date().toISOString().split("T")[0],
    });
    setStatusModalOpen(true);
  };

  const handleCloseStatusModal = () => {
    setStatusModalOpen(false);
    setSelectedFreightForStatus(null);
    setStatusForm({
      status: "",
      comment: "",
      date: new Date().toISOString().split("T")[0],
    });
  };

  const handleUpdateTrackStatus = async (e) => {
    if (e) e.preventDefault();
    if (!selectedFreightForStatus) return;

    if (!statusForm.status) {
      toast.error("Please select a status");
      return;
    }

    try {
      setStatusSubmitting(true);
      const estimateId = selectedFreightForStatus.freight_quote_estimate_id
        ? Number(selectedFreightForStatus.freight_quote_estimate_id)
        : selectedFreightForStatus.quote_estimate_id
        ? Number(selectedFreightForStatus.quote_estimate_id)
        : null;

      const payload = {
        freight_quote_estimate_id: estimateId,
        freight_id: selectedFreightForStatus.freight_id
          ? Number(selectedFreightForStatus.freight_id)
          : Number(selectedFreightForStatus.id),
        status: statusForm.status,
        track_status: statusForm.status,
        comment: statusForm.comment || "",
        changed_by: Number(userid) || 1,
      };

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}updateFreightQuoteHistoryStatus`,
        payload
      );

      if (response.data && (response.data.success || response.status === 200)) {
        toast.success(
          response.data.message || "Track status updated successfully"
        );
        handleCloseStatusModal();
        frightData(currentPage);
      } else {
        toast.error(
          response.data?.message || "Failed to update track status"
        );
      }
    } catch (error) {
      console.error("Error updating track status:", error);
      toast.error(
        error.response?.data?.message ||
          "Something went wrong while updating track status"
      );
    } finally {
      setStatusSubmitting(false);
    }
  };

  const handleViewTrackStatusHistory = async (item) => {
    setSelectedHistoryFreight(item);
    setHistoryModalOpen(true);
    setHistoryLoading(true);
    setHistoryList([]);
    try {
      const estimateId = item.freight_quote_estimate_id
        ? Number(item.freight_quote_estimate_id)
        : item.quote_estimate_id
        ? Number(item.quote_estimate_id)
        : null;

      const payload = {
        freight_id: item.freight_id ? Number(item.freight_id) : Number(item.id),
      };
      if (estimateId) {
        payload.freight_quote_estimate_id = estimateId;
      }

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}viewFreightQuoteStatusHistory`,
        payload
      );
      if (response.data && response.data.success) {
        setHistoryList(response.data.data || []);
      } else {
        setHistoryList([]);
      }
    } catch (error) {
      console.error("Error fetching status history:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch status history"
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCloseHistoryModal = () => {
    setHistoryModalOpen(false);
    setSelectedHistoryFreight(null);
    setHistoryList([]);
  };

  const handleExportExcel = async () => {
    if (exportStartDate && exportEndDate && exportStartDate > exportEndDate) {
      toast.error("Start Date cannot be after End Date.");
      return;
    }

    try {
      setExportLoader(true);
      const payload = {
        startDate: exportStartDate || "",
        endDate: exportEndDate || "",
        start_date: exportStartDate || "",
        end_date: exportEndDate || "",
        format: "excel",
        search: searchQuery || "",
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}exportFreightAdminReport`,
        payload,
        {
          responseType: "blob",
        }
      );

      if (
        response.data &&
        response.data.type &&
        response.data.type.includes("application/json")
      ) {
        const text = await response.data.text();
        const json = JSON.parse(text);
        toast.error(json.message || "Failed to export freight report.");
        return;
      }

      let filename = `Freight_Admin_Report_${Date.now()}.xlsx`;
      const contentDisposition = response.headers["content-disposition"];
      if (contentDisposition) {
        const match = contentDisposition.match(
          /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
        );
        if (match && match[1]) {
          filename = match[1].replace(/['"]/g, "").trim();
        }
      }

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Excel report downloaded successfully!");
      setOpenExportModal(false);
    } catch (error) {
      console.error("Export Error:", error);
      toast.error("Failed to download Excel report.");
    } finally {
      setExportLoader(false);
    }
  };

  return (
    <>
      <Modal
        open={openmodalAssignFreight}
        onClose={hanldecloseModal}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
        className="newModal"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            boxShadow: 24,
            width: {
              xs: "95%",
              sm: "80%",
              md: "60%",
              lg: "40%",
            },
          }}
        >
          <div className="modal-header">
            <h2>
              <h2 id="modal-modal-title">Assign Freight</h2>
            </h2>
            <button className="btn btn-close" onClick={hanldecloseModal}>
              <CloseIcon />
            </button>
          </div>
          <div className="newModalGap">
            <div className="row">

              <div className="col-md-12 ">
                <label>Assign Staff</label>
                <select
                  className="form-select col-12"
                  value={supplierName}
                  onChange={(e) => {
                    setSupplierName(e.target.value);
                  }}
                  name="attachdoc"
                >
                  <option>Select</option>
                  {supplierData.map((item, index) => (
                    <option key={index} value={item.id}>
                      {item.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className=" col-md-12 text-center mt-4">
                <Button
                  variant="contained"
                  className="blueBtn"
                  onClick={AssignFreightToSupplier}
                >
                  Add Staff
                </Button>
              </div>

            </div>
          </div>
        </Box>
      </Modal>

      {/* Export Freight Admin Report Modal */}
      <Modal
        open={openExportModal}
        onClose={() => !exportLoader && setOpenExportModal(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 440,
            maxWidth: "95vw",
            bgcolor: "background.paper",
            boxShadow: 24,
            borderRadius: "8px",
            p: 4,
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
            <h5
              className="m-0 fw-bold d-flex align-items-center gap-2"
              style={{ color: "#1b2245" }}
            >
              <FaFileExcel
                style={{ color: "#28a745", fontSize: "1.3rem" }}
              />
              Export Freight Report
            </h5>
            <div
              style={{
                cursor: exportLoader ? "not-allowed" : "pointer",
              }}
              onClick={() => !exportLoader && setOpenExportModal(false)}
            >
              <ClearIcon
                style={{
                  color: "red",
                  background: "#eeee",
                  borderRadius: "50%",
                }}
              />
            </div>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label font-weight-bold small text-muted mb-0">
                Date Range (Default: Last 30 Days)
              </label>
              <div className="d-flex gap-2 align-items-center">
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none p-0"
                  style={{ fontSize: "12px" }}
                  onClick={() => {
                    setExportStartDate(getDate30DaysAgo());
                    setExportEndDate(getTodayDateString());
                  }}
                >
                  Last 30 Days
                </button>
                <span
                  className="text-muted"
                  style={{ fontSize: "12px" }}
                >
                  |
                </span>
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none p-0 text-danger"
                  style={{ fontSize: "12px" }}
                  onClick={() => {
                    setExportStartDate("");
                    setExportEndDate("");
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label small fw-bold">
                  Start Date
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={exportStartDate}
                  onChange={(e) => setExportStartDate(e.target.value)}
                />
              </div>
              <div className="col-6">
                <label className="form-label small fw-bold">
                  End Date
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={exportEndDate}
                  onChange={(e) => setExportEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          {(searchQuery || (status1 && status1 !== "Status")) && (
            <div className="alert alert-light border p-2 mb-3 small text-muted">
              {status1 && status1 !== "Status" && (
                <div>
                  <strong>Status:</strong>{" "}
                  <span className="badge bg-primary">{status1}</span>
                </div>
              )}
              {searchQuery && (
                <div
                  className={
                    status1 && status1 !== "Status" ? "mt-1" : ""
                  }
                >
                  <strong>Search Filter:</strong> "{searchQuery}"
                </div>
              )}
            </div>
          )}

          <div className="d-flex justify-content-end gap-2 mt-4">
            <button
              type="button"
              className="btn btn-secondary btn-sm px-3"
              onClick={() => setOpenExportModal(false)}
              disabled={exportLoader}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-success btn-sm px-3 d-inline-flex align-items-center gap-1"
              onClick={handleExportExcel}
              disabled={exportLoader}
              style={{
                backgroundColor: "#198754",
                borderColor: "#198754",
              }}
            >
              <FaFileExcel />
              {exportLoader ? "Downloading..." : "Download Excel"}
            </button>
          </div>
        </Box>
      </Modal>

      <div className="wpWrapper">
        <div className="container-fluid">
          <div className="row manageFreight">
            <div className="col-12">
              <div className="d-flex justify-content-between">
                <h4 className="freight_hd">Freight By Admin</h4>
                <div className="d-flex gap-2 flex-wrap">
                  <div className="searchManageFre">
                    <input
                      className="py-1 rounded ps-1"
                      type="text"
                      value={searchQuery}
                      onChange={handleSearch}
                      placeholder="Search"
                    ></input>
                  </div>
                  <button
                    onClick={() => freightData1(searchQuery)}
                  >
                    Search
                  </button>
                  <div className="dropdown">
                    <button
                      className="dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      {status1}
                    </button>
                    <ul className="dropdown-menu">
                      <li className="filter_item">
                        <p
                          className="dropdown-item mb-0"
                          onClick={handlelcickapiupdae}
                        >
                          Pending
                        </p>
                      </li>
                      <li className="filter_item">
                        <p
                          className="dropdown-item mb-0"
                          onClick={handlelcickapiupdate}
                        >
                          Accepted
                        </p>
                      </li>
                      <li className="filter_item">
                        <p
                          className="dropdown-item mb-0"
                          onClick={handlelcickapiupdatedeclined}
                        >
                          Declined
                        </p>
                      </li>
                      <li className="filter_item">
                        <p
                          className="dropdown-item mb-0"
                          onClick={handlelcickapiupdatepartial}
                        >
                          Estimated
                        </p>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <button type="button" onClick={handleclickopenmodal}>
                      Filter
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      className="d-inline-flex align-items-center gap-1"
                      onClick={() => {
                        if (!exportStartDate || !exportEndDate) {
                          setExportStartDate(getDate30DaysAgo());
                          setExportEndDate(getTodayDateString());
                        }
                        setOpenExportModal(true);
                      }}
                      title="Export Excel Report"
                    >
                      <FaFileExcel style={{ color: "#28a745" }} />
                      Export Excel
                    </button>
                  </div>
                  {/* <div>
                    <button
                      type="button"
                      className="d-inline-flex align-items-center gap-1"
                      onClick={() => {
                        navigate("/Admin/freight-report", {
                          state: {
                            startDate: getDate30DaysAgo(),
                            endDate: getTodayDateString(),
                            search: searchQuery,
                          }
                        });
                      }}
                      title="View Freight PDF Report"
                      style={{ backgroundColor: "#1b2245", color: "#fff" }}
                    >
                      <FaFilePdf style={{ color: "#ff4d4f" }} />
                      PDF Report
                    </button>
                  </div> */}
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          requirePermission("/Admin/Addfreight", () => {
                          navigate("/Admin/Addfreight");
                          })
                        }
                      >
                        Add
                      </button>
                    </div>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="mt-4">
              {loader ? (
                <div className="loader-container">
                  <div className="loader"></div>
                  <p className="loader-text">Updating... This may take some time</p>
                </div>
              ) : (
                <div>
                  <div>
                    <table className="table table-striped tableICon">
                      <tbody>
                        {data &&
                          data.length > 0 &&
                          data.map((item, index) => {
                            // console.log(item);
                            const daaaa = new Date(
                              item?.freight_created_at,
                            ).toLocaleDateString("en-GB");
                            const quoteTrackingStatus = getQuoteStatusLabel(item);
                            return (
                              <>
                                <tr key={index}>
                                  <td className="list_bd">
                                    <div className="d-flex justify-content-between align-items-center">
                                      <div className="d-flex align-items-center">
                                        <p className="client_nm">
                                          {item.client_name}
                                        </p>
                                        <p className="fright_no mx-2 fs-6">
                                          {item.freight_number}
                                        </p>
                                      </div>
                                      <div className="">
                                        <p className="port_date">{daaaa}</p>
                                      </div>
                                    </div>
                                    <div className="container-fluid">
                                      <div className="row">
                                        <div className="col-md-3 ps-0">
                                          <div className="">
                                            <p className="origin">
                                              {item.product_desc}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="col-md-5">
                                          <div className="d-flex align-items-center justify-content-center">
                                            <p className="origin">
                                              {item.collection_from_name}
                                            </p>
                                            <div className="arrow">
                                              <i className="fi fi-rr-arrow-right mx-2 arr_icon"></i>
                                            </div>
                                            <p className="origin">
                                              {item.delivery_to_name}
                                              <span className="fright_type">
                                                ({item.freight})
                                              </span>
                                            </p>
                                          </div>
                                        </div>
                                        <div className="col-md-2">
                                          <div className="text-center">
                                            <p className="origin">
                                              {item.nature_of_hazard}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="col-md-2 pe-0">
                                          <div className="text-end">
                                            <div className="dropdown">
                                              <a
                                                href=""
                                                type="button"
                                                className="act_btn dropdown-toggle"
                                                data-bs-toggle="dropdown"
                                                aria-expanded="false"
                                              >
                                                Action
                                              </a>
                                              <div className="dropdown-menu">
                                                <a
                                                  style={{ cursor: "pointer" }}
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    handlelcickseedata(
                                                      item.freight_id,
                                                    );
                                                  }}
                                                >
                                                  <FiEye
                                                    className="action-icon-view me-2"
                                                  />
                                                  View
                                                </a>
                                                <a
                                                  style={{ cursor: "pointer" }}
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    handleOpenStatusModal(item);
                                                  }}
                                                >
                                                  <MdOutlineTrackChanges
                                                    style={{
                                                      color: "rgb(27 34 69)",
                                                      marginRight: "10px",
                                                      width: "20px",
                                                      height: "20px",
                                                    }}
                                                  />
                                                  Update Quote Status
                                                </a>
                                                <a
                                                  style={{ cursor: "pointer" }}
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    handleViewTrackStatusHistory(item);
                                                  }}
                                                >
                                                  <MdHistory
                                                    style={{
                                                      color: "rgb(27 34 69)",
                                                      marginRight: "10px",
                                                      width: "20px",
                                                      height: "20px",
                                                    }}
                                                  />
                                                  Quote Status History
                                                </a>
                                                  <a
                                                    style={{ cursor: "pointer" }}
                                                    className="dropdown-item li_icon"
                                                    onClick={() =>
                                                      requirePermission("/AssignFreightToClearing", () => {
                                                      handlelcickseedata1212(
                                                        item,
                                                      );
                                                      })
                                                    }
                                                  >
                                                    <SupportAgentSharpIcon
                                                      style={{
                                                        color: "rgb(27 34 69)",
                                                        cursor: "pointer",
                                                        marginRight: "10px",
                                                        width: "20px",
                                                      }}
                                                    />
                                                    Custom Clearance
                                                  </a>
                                                <a
                                                  className="dropdown-item li_icon"
                                                  data-bs-toggle="modal"
                                                  data-bs-target="#staticBackdrop"
                                                  style={{ cursor: "pointer" }}
                                                  onClick={() => {
                                                    handleupdate(
                                                      item.freight_id,
                                                    );
                                                  }}
                                                >
                                                  <FiEdit
                                                    className="action-icon-edit me-2"
                                                  />
                                                  Edit
                                                </a>
                                                  <a
                                                    style={{ cursor: "pointer" }}
                                                    className="dropdown-item li_icon"
                                                    onClick={() =>
                                                      requirePermission("/delete-freight", () => {
                                                      handledelete(
                                                        item.freight_id,
                                                      );
                                                      })
                                                    }
                                                  >
                                                    <FiTrash2
                                                      className="action-icon-delete me-2"
                                                    />{" "}
                                                    Delete
                                                  </a>
                                                <a
                                                  style={{ cursor: "pointer" }}
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    handlestatus(
                                                      item.freight_id,
                                                    );
                                                  }}
                                                >
                                                  <DoNotDisturbIcon
                                                    className="text-danger"
                                                    style={{
                                                      marginRight: "10px",
                                                      width: "20px",
                                                    }}
                                                  />{" "}
                                                  Declined
                                                </a>
                                                {/* <a
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    hanldeclicknavi2(
                                                      item.freight_id,
                                                    );
                                                  }}
                                                >
                                                  <div
                                                    style={{
                                                      cursor: "pointer",
                                                    }}
                                                  >
                                                    <p className="mb-0">
                                                      <i
                                                        class="fi fi-ss-document-signed"
                                                        style={{
                                                          marginRight: "10px",
                                                          width: "20px",
                                                          color:
                                                            "rgb(27 34 69)",
                                                        }}
                                                      ></i>
                                                      Estimate Quote
                                                    </p>
                                                  </div>
                                                </a> */}
                                                  <a
                                                    className="dropdown-item li_icon"
                                                    onClick={() =>
                                                      requirePermission("/Admin/shipping-estimate", () => {
                                                      hanldeclicknavi(
                                                        item.freight_id,
                                                      );
                                                      })
                                                    }
                                                  >
                                                    <div
                                                      style={{
                                                        cursor: "pointer",
                                                      }}
                                                    >
                                                      <p className="mb-0">
                                                        <i
                                                          class="fi fi-ss-document-signed"
                                                          style={{
                                                            marginRight: "10px",
                                                            width: "20px",
                                                            color:
                                                              "rgb(27 34 69)",
                                                          }}
                                                        ></i>
                                                        Estimate Quote New
                                                      </p>
                                                    </div>
                                                  </a>
                                                <a
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    hanldeclicknavi11(
                                                      item.freight_id,
                                                    );
                                                  }}
                                                >
                                                  <div
                                                    style={{
                                                      cursor: "pointer",
                                                    }}
                                                  >
                                                    <p className="mb-0">
                                                      <i
                                                        class="fi fi-ss-document-signed"
                                                        style={{
                                                          marginRight: "10px",
                                                          width: "20px",
                                                          color:
                                                            "rgb(27 34 69)",
                                                        }}
                                                      ></i>
                                                      Supplier Estimation
                                                    </p>
                                                  </div>
                                                </a>
                                                  <a
                                                    className="dropdown-item li_icon"
                                                    onClick={() =>
                                                      requirePermission("/AttachedShippingEstimate", () => {
                                                      AttchQuote(item);
                                                      })
                                                    }
                                                  >
                                                    <div className="">
                                                      <MdDriveFileMoveOutline
                                                        className="text-success"
                                                        style={{
                                                          color: "rgb(27 34 69)",
                                                          marginRight: "10px",
                                                          width: "20px",
                                                        }}
                                                      />
                                                      Attach Quote
                                                    </div>
                                                  </a>

                                                <a
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    querryinQuote(item);
                                                  }}
                                                >
                                                  <div className="">
                                                    <AiFillMessage
                                                      className="text-success"
                                                      style={{
                                                        color: "rgb(27 34 69)",
                                                        marginRight: "10px",
                                                        width: "20px",
                                                      }}
                                                    />
                                                    Chat Client
                                                  </div>
                                                </a>
                                                {((item.supplier_name && item.supplier_name !== "null") || (item.confirmed_supplier_name && item.confirmed_supplier_name !== "null")) ? (
                                                  <a
                                                    className="dropdown-item li_icon"
                                                    onClick={() => {
                                                      querryinQChat(item);
                                                    }}
                                                  >
                                                    <div className="">
                                                      <AiFillMessage
                                                        className="text-success"
                                                        style={{
                                                          color: "rgb(27 34 69)",
                                                          marginRight: "10px",
                                                          width: "20px",
                                                        }}
                                                      />
                                                      Chat Supplier
                                                    </div>
                                                  </a>
                                                ) : null}
                                                <a
                                                  className="dropdown-item li_icon"
                                                  onClick={() => {
                                                    Attchfreight(item);
                                                  }}
                                                >
                                                  <div className="">
                                                    <MdDriveFileMoveOutline
                                                      className="text-success"
                                                      style={{
                                                        color: "rgb(27 34 69)",
                                                        marginRight: "10px",
                                                        width: "20px",
                                                      }}
                                                    />
                                                    Assign Freight
                                                  </div>
                                                </a>
                                                  <a
                                                    className="dropdown-item li_icon"
                                                    onClick={() =>
                                                      requirePermission("/MoveToOrder", () => {
                                                      handlemoveOrder(item);
                                                      })
                                                    }
                                                  >
                                                    <div className="">
                                                      <MdDriveFileMoveOutline
                                                        className="text-success"
                                                        style={{
                                                          color: "rgb(27 34 69)",
                                                          marginRight: "10px",
                                                          width: "20px",
                                                        }}
                                                      />
                                                      Inorder
                                                    </div>
                                                  </a>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center flex-wrap">
                                      <div className="d-flex align-items-center">
                                        <p
                                          type="radio"
                                          className="input_user mb-0"
                                        />
                                        <label className="status d-flex align-items-center mb-0">
                                          {item.status == 1 ? (
                                            <>
                                              <span className="dot bg-success me-2"></span>
                                              <p className="text-success mb-0">
                                                Accepted Quoted{" "}
                                                {item?.quote_count}
                                              </p>
                                            </>
                                          ) : item.status == 2 ? (
                                            <>
                                              <span className="dot bg-danger me-2"></span>
                                              <p className="text-danger mb-0">
                                                Declined
                                              </p>
                                            </>
                                          ) : item.status == 3 ? (
                                            <>
                                              <span className="dot bg-secondary me-2"></span>
                                              <p className="text-secondary mb-0">
                                                Partial
                                              </p>
                                            </>
                                          ) : item.status == 4 ? (
                                            <>
                                              <span className="dot bg-info me-2"></span>
                                              <p className="text-info mb-0">
                                                Estimated
                                              </p>
                                            </>
                                          ) : (
                                            <>
                                              <span className="dot bg-dark me-2"></span>
                                              <p className="text-dark mb-0">
                                                Pending
                                                {item?.quote_count > 0 && (
                                                  <span
                                                    className=" mx-2"
                                                    style={{
                                                      colour: "#3498db",
                                                    }}
                                                  >
                                                    Quoted: {item.quote_count}
                                                  </span>
                                                )}
                                              </p>
                                            </>
                                          )}
                                        </label>
                                      </div>
                                      <div className="d-flex align-items-center gap-1">
                                        <span
                                          className="text-secondary small me-1"
                                          style={{ fontSize: "12px", fontWeight: "600" }}
                                        >
                                          Freight Quote status:
                                        </span>
                                        <span
                                          onClick={() => handleOpenStatusModal(item)}
                                          title="Click to change Freight Quote status"
                                          style={{
                                            padding: "3px 10px",
                                            borderRadius: "12px",
                                            fontSize: "12px",
                                            fontWeight: "600",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "5px",
                                            cursor: "pointer",
                                            transition: "all 0.2s ease",
                                            ...getTrackStatusBadgeStyle(quoteTrackingStatus),
                                          }}
                                        >
                                          <span
                                            style={{
                                              width: "6px",
                                              height: "6px",
                                              borderRadius: "50%",
                                              backgroundColor: getTrackStatusDotColor(quoteTrackingStatus),
                                              display: "inline-block",
                                            }}
                                          />
                                          {quoteTrackingStatus}
                                          <FiEdit style={{ fontSize: "10px", opacity: 0.7, marginLeft: "2px" }} />
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => handleViewTrackStatusHistory(item)}
                                          title="View Status History"
                                          className="btn btn-sm p-0 ms-1 border-0"
                                          style={{
                                            color: "#6c757d",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            cursor: "pointer",
                                          }}
                                        >
                                          <MdHistory style={{ fontSize: "17px" }} />
                                        </button>
                                      </div>
                                      <div className="d-flex">
                                        <div className="me-2">
                                          {item?.staff_name}
                                          {item?.confirmed_supplier_name &&
                                            item?.confirmed_supplier_name !== "null" &&
                                            `, ${item.confirmed_supplier_name}`}
                                        </div>
                                        <div>
                                          {" "}
                                          {item?.supplier_name === "null" ||
                                            !item?.supplier_name
                                            ? ""
                                            : item?.supplier_name}{" "}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <div
                                    className="modal fade modalManageFreight frightFormSec md_update"
                                    id="staticBackdrop"
                                    data-bs-backdrop="static"
                                    data-bs-keyboard="false"
                                    tabIndex={-1}
                                    aria-labelledby="staticBackdropLabel"
                                    aria-hidden="true"
                                  >
                                    <div className="modal-dialog modal-dialog-centered  modal-xl">
                                      <div className="modal-content">
                                        <div className="modal-header">
                                          <h5
                                            className="modal-title"
                                            id="staticBackdropLabel"
                                          >
                                            Update Freight
                                          </h5>
                                          <button
                                            type="button"
                                            className="btn-close"
                                            data-bs-dismiss="modal"
                                            aria-label="Close"
                                          >
                                            <CloseIcon />
                                          </button>
                                        </div>
                                        <div className="modal-body">
                                          <div className="row">
                                            <div className="col-lg-8">
                                              <div className="">
                                                <h4 className="">
                                                  Shipment details
                                                </h4>
                                              </div>
                                              <div className=" mt-3">
                                                <div className="row borderShip">
                                                  <div className="col-md-6 mb-3 ">
                                                    <label>Date</label>
                                                    <input
                                                      type="date"
                                                      value={formattedDate}
                                                      name="date"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>Client</label>
                                                    <select
                                                      className="form-select"
                                                      value={
                                                        inputdata.client_ref
                                                      }
                                                      onChange={handleupdateapi}
                                                      placeholder="client refrence"
                                                      name="client_ref"
                                                    >
                                                      {lcientlist &&
                                                        lcientlist.length > 0 &&
                                                        lcientlist.map(
                                                          (item, index) => {
                                                            return (
                                                              <>
                                                                <option
                                                                  key={index}
                                                                  value={
                                                                    item.id
                                                                  }
                                                                >
                                                                  {
                                                                    item.full_name
                                                                  }
                                                                </option>
                                                              </>
                                                            );
                                                          },
                                                        )}
                                                    </select>
                                                  </div>
                                                  <div className=" col-md-6  mb-3">
                                                    <label>Freight</label>
                                                    <select
                                                      className="form-select"
                                                      name="type"
                                                      value={inputdata.type}
                                                      onChange={handleupdateapi}
                                                    >
                                                      <option value="">
                                                        Select...
                                                      </option>
                                                      <option value="express">
                                                        Express
                                                      </option>
                                                      <option value="normal">
                                                        Normal
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div className=" col-md-6  mb-3">
                                                    <label>Freight Type</label>
                                                    <select
                                                      className="form-select"
                                                      name="freight"
                                                      value={inputdata.freight}
                                                      onChange={handleupdateapi}
                                                    >
                                                      <option value="">
                                                        Select...
                                                      </option>
                                                      <option value="Sea">
                                                        Sea
                                                      </option>
                                                      <option value="Air">
                                                        Air
                                                      </option>
                                                      <option value="Road">
                                                        Road
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div className=" col-md-6  mb-3">
                                                    <label>
                                                      Client Reference
                                                    </label>
                                                    <input
                                                      name="client_ref_name"
                                                      value={
                                                        inputdata.client_ref_name
                                                      }
                                                      onChange={handleupdateapi}
                                                    ></input>
                                                  </div>
                                                  <div className=" col-md-6  mb-3">
                                                    <label>
                                                      Product Description
                                                    </label>
                                                    <input
                                                      name="product_desc"
                                                      value={
                                                        inputdata.product_desc
                                                      }
                                                      onChange={handleupdateapi}
                                                    ></input>
                                                  </div>
                                                  <div className="col-lg-12 mb-3">
                                                    <label>
                                                      Estimated Transit Time
                                                    </label>
                                                    <input
                                                      type="text"
                                                      onKeyPress={handlekey}
                                                      placeholder="Transit Time"
                                                      value={
                                                        inputdata.transit_time
                                                      }
                                                      onChange={handleupdateapi}
                                                      name="transit_time"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3 shipRefer  spaceAssignEst">
                                                    <FormControl>
                                                      <FormLabel id="demo-row-radio-buttons-group-label">
                                                        <label>Priority</label>
                                                      </FormLabel>
                                                      <RadioGroup
                                                        aria-labelledby="demo-row-radio-buttons-group-label"
                                                        value={
                                                          inputdata.priority
                                                        }
                                                        name="priority"
                                                        onChange={
                                                          handlePriorityChange
                                                        }
                                                      >
                                                        <FormControlLabel
                                                          value="High"
                                                          control={<Radio />}
                                                          label="High"
                                                        />
                                                        <FormControlLabel
                                                          value="Medium"
                                                          control={<Radio />}
                                                          label="Medium"
                                                        />
                                                        <FormControlLabel
                                                          value="Low"
                                                          control={<Radio />}
                                                          label="Low"
                                                        />
                                                      </RadioGroup>
                                                    </FormControl>
                                                  </div>
                                                  <div className="col-md-6 mb-3 shipRefer  spaceAssignEst">
                                                    <FormControl>
                                                      <FormLabel id="demo-row-radio-buttons-group-label">
                                                        <label>
                                                          Shipment Reference
                                                        </label>
                                                      </FormLabel>
                                                      <RadioGroup
                                                        aria-labelledby="demo-row-radio-buttons-group-label"
                                                        value={
                                                          inputdata.shipment_ref
                                                        } // Ensure this is correctly bound to the state
                                                        name="shipment_ref"
                                                        onChange={
                                                          handleshipmentrefChange
                                                        }
                                                      >
                                                        <FormControlLabel
                                                          value="shipper"
                                                          control={<Radio />}
                                                          label="shipper"
                                                        />
                                                        <FormControlLabel
                                                          value="consignee"
                                                          control={<Radio />}
                                                          label="consignee"
                                                        />
                                                      </RadioGroup>
                                                    </FormControl>
                                                  </div>
                                                </div>
                                              </div>
                                              <div className="mt-4">
                                                <h4>Cargo transit details</h4>
                                              </div>
                                              <div className="">
                                                <div className="row borderShip">
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      Country of Origin
                                                    </label>
                                                    <select
                                                      className="form-select"
                                                      name="country_of_origin"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.country_of_origin
                                                      }
                                                    >
                                                      <option value="">
                                                        select....
                                                      </option>
                                                      {updatedata &&
                                                        updatedata.length > 0 &&
                                                        updatedata.map(
                                                          (item, index) => (
                                                            <option
                                                              key={index}
                                                              value={item.id}
                                                            >
                                                              {item.name}
                                                            </option>
                                                          ),
                                                        )}
                                                    </select>
                                                  </div>
                                                  <div className=" col-md-6  mb-3">
                                                    <label>
                                                      {" "}
                                                      Destination Country
                                                    </label>
                                                    <select
                                                      className="form-select"
                                                      name="destination_country"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.destination_country
                                                      }
                                                    >
                                                      <option>
                                                        select....
                                                      </option>
                                                      {updatedata &&
                                                        updatedata.length > 0 &&
                                                        updatedata.map(
                                                          (item, index) => {
                                                            // console.log(item);
                                                            return (
                                                              <>
                                                                <option
                                                                  key={index}
                                                                  value={
                                                                    item.id
                                                                  }
                                                                >
                                                                  {item.name}
                                                                </option>
                                                              </>
                                                            );
                                                          },
                                                        )}
                                                    </select>
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      Port of Loading
                                                    </label>
                                                    <input
                                                      type="text"
                                                      name="port_of_loading"
                                                      value={
                                                        inputdata.port_of_loading
                                                      }
                                                      onChange={handleupdateapi}
                                                      placeholder="Port of Loading"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      {" "}
                                                      Port of Discharge
                                                    </label>
                                                    <input
                                                      type="text"
                                                      name="post_of_discharge"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.post_of_discharge
                                                      }
                                                      placeholder="Port of Discharge"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      Place of Delivery
                                                    </label>
                                                    <input
                                                      type="text"
                                                      name="place_of_delivery"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.place_of_delivery
                                                      }
                                                      placeholder="Place of Delivery"
                                                    />
                                                  </div>
                                                  <div className="col-md-6">
                                                    <label> Incoterm </label>
                                                    <select
                                                      className="form-select"
                                                      name="incoterm"
                                                      onChange={handleupdateapi}
                                                      value={inputdata.incoterm}
                                                    >
                                                      <option value="">
                                                        Select...
                                                      </option>
                                                      <option value="CFR">
                                                        CFR
                                                      </option>
                                                      <option value="CIF">
                                                        CIF
                                                      </option>
                                                      <option value="DAP">
                                                        DAP
                                                      </option>
                                                      <option value="DDU">
                                                        DDU
                                                      </option>
                                                      <option value="DDP">
                                                        DDP
                                                      </option>
                                                      <option value="EXW">
                                                        EXW
                                                      </option>
                                                      <option value="FCA">
                                                        FCA
                                                      </option>
                                                      <option value="FOB">
                                                        FOB{" "}
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>Shipper Name</label>
                                                    <input
                                                      type="text"
                                                      name="shipper_name"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.shipper_name
                                                      }
                                                      placeholder="Shipper Name"
                                                    />
                                                  </div>
                                                  <div className="col-md-6">
                                                    <label>
                                                      {" "}
                                                      Supplier Address
                                                    </label>
                                                    <input
                                                      type="text"
                                                      name="supplier_address"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.supplier_address
                                                      }
                                                      placeholder="Shipper Name"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      Place of Receipt/ Supplier
                                                      Address
                                                    </label>
                                                    <input
                                                      type="text"
                                                      name="supplier_address"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.supplier_address
                                                      }
                                                      placeholder="Supplier Address"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>Type</label>

                                                    <select
                                                      className="form-select"
                                                      name="fcl_lcl"
                                                      onChange={handleupdateapi}
                                                      value={inputdata.fcl_lcl}
                                                    >
                                                      <option>Select...</option>
                                                      <option value={"FCL"}>
                                                        FCL
                                                      </option>
                                                      <option value={"LCL"}>
                                                        LCL
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div>
                                                    <div className="row">
                                                      <div className="col-md-6 updateFreList">
                                                        <FormControl>
                                                          <FormLabel id="demo-row-radio-buttons-group-label">
                                                            <label>
                                                              Origin
                                                            </label>
                                                          </FormLabel>
                                                          <RadioGroup
                                                            aria-labelledby="demo-row-radio-buttons-group-label"
                                                            value={
                                                              inputdata.shipment_origin
                                                            }
                                                            name="shipment_origin"
                                                            onChange={
                                                              shipment_origin
                                                            }
                                                          >
                                                            <FormControlLabel
                                                              value="Shipper will deliver at Asia Direct - Africa warehouse"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Shipper will deliver at Asia Direct - Africa warehouse"
                                                            />
                                                            <FormControlLabel
                                                              value="Asia Direct will collect from shipper address"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Asia Direct will collect from shipper address"
                                                            />
                                                            <FormControlLabel
                                                              value="Shipper will deliver to the port of loading"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Shipper will deliver to the port of loading"
                                                            />
                                                            <FormControlLabel
                                                              value="Shipper will deliver and facilitate export at the Port of loading"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Shipper will deliver and facilitate export at the Port of loading"
                                                            />
                                                          </RadioGroup>
                                                        </FormControl>
                                                      </div>
                                                      <div className="col-md-6  updateFreList">
                                                        <label>
                                                          Destination
                                                        </label>
                                                        <FormControl>
                                                          <RadioGroup
                                                            aria-labelledby="demo-row-radio-buttons-group-label"
                                                            value={
                                                              inputdata.shipment_des
                                                            }
                                                            name="shipment_des"
                                                            onChange={
                                                              shipment_des
                                                            }
                                                          >
                                                            <FormControlLabel
                                                              value="Asia Direct will deliver to the Address"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Asia Direct will deliver to the Address"
                                                            />
                                                            <FormControlLabel
                                                              value="Consignee will collect at Asia Direct - Africa warehouse"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Consignee will collect at Asia Direct - Africa warehouse"
                                                            />
                                                            <FormControlLabel
                                                              value="Consignee will collect at the nearest port"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Consignee will collect at the nearest port"
                                                            />
                                                            <FormControlLabel
                                                              value="Consignee will collect and facilitate import at destination port"
                                                              control={
                                                                <Radio />
                                                              }
                                                              label="Consignee will collect and facilitate import at destination port"
                                                            />
                                                          </RadioGroup>
                                                        </FormControl>
                                                      </div>
                                                    </div>
                                                  </div>
                                                </div>
                                              </div>
                                              <div className="mt-4">
                                                <h4>Product Description</h4>
                                              </div>
                                              <div className="">
                                                <div className="row borderShip">
                                                  <div className=" col-md-6  mb-3">
                                                    <label>
                                                      Product Description
                                                    </label>
                                                    <input
                                                      name="product_desc"
                                                      value={
                                                        inputdata.product_desc
                                                      }
                                                      onChange={handleupdateapi}
                                                    ></input>
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>Package Type</label>
                                                    <br />
                                                    <select
                                                      className="form-select form-control"
                                                      name="package_type"
                                                      value={
                                                        inputdata.package_type
                                                      }
                                                      onChange={handleupdateapi}
                                                    >
                                                      <option value="">
                                                        Select...
                                                      </option>
                                                      <option value="box">
                                                        Box
                                                      </option>
                                                      <option value="crate">
                                                        Crate
                                                      </option>
                                                      <option value="pallet">
                                                        Pallet
                                                      </option>
                                                      <option value="bags">
                                                        Bags
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      {" "}
                                                      No. of Packages
                                                    </label>
                                                    <input
                                                      type="text"
                                                      onKeyPress={handlekey}
                                                      name="no_of_packages"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.no_of_packages
                                                      }
                                                      placeholder="Num.. of Package"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>Commodity</label>
                                                    <select
                                                      className="form-select"
                                                      name="commodity"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.commodity
                                                      }
                                                      placeholder="Comment"
                                                    >
                                                      <option>Select...</option>
                                                      {apidata &&
                                                        apidata.length > 0 &&
                                                        apidata.map(
                                                          (item, index) => {
                                                            return (
                                                              <>
                                                                <option
                                                                  key={index}
                                                                  value={
                                                                    item.id
                                                                  }
                                                                >
                                                                  {item.name}
                                                                </option>
                                                              </>
                                                            );
                                                          },
                                                        )}
                                                    </select>
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label> Dimension</label>
                                                    <input
                                                      type="text"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.dimension
                                                      }
                                                      onKeyPress={handlekey}
                                                      name="dimension"
                                                      placeholder="Dimension"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label> Weight</label>
                                                    <input
                                                      type="text"
                                                      onKeyPress={handlekey}
                                                      onChange={handleupdateapi}
                                                      value={inputdata.weight}
                                                      name="weight"
                                                      placeholder="Weight"
                                                    />
                                                  </div>
                                                  <div className="col-md-6 mb-3">
                                                    <label>
                                                      {" "}
                                                      Volumetric Weight
                                                    </label>
                                                    <input
                                                      type="text"
                                                      disabled
                                                      onKeyPress={handlekey}
                                                      name="volumetric_weight"
                                                      value={
                                                        inputdata.dimension
                                                          ? 167 *
                                                          inputdata.dimension
                                                          : inputdata.volumetric_weight
                                                      }
                                                      placeholder="Volumetric Weight"
                                                    />
                                                  </div>
                                                  <div className="col-md-6"></div>
                                                  <div className="col-md-6">
                                                    <h4 className="freight_hd">
                                                      Document Section
                                                    </h4>
                                                    <span class="line"></span>
                                                  </div>
                                                  <div className="col-md-6 text-end">
                                                    <button
                                                      className="uploadBtn"
                                                      onClick={handleShow}
                                                    >
                                                      Upload Documents
                                                    </button>

                                                    {show1 ? (
                                                      <Modal
                                                        open={show1}
                                                        onClose={handleClose}
                                                        slotProps={{
                                                          backdrop: {
                                                            sx: {
                                                              backgroundColor:
                                                                "rgba(0,0,0,0.2)",
                                                            }, // lighter background
                                                          },
                                                        }}
                                                      >
                                                        <Box
                                                          sx={{
                                                            p: 3,
                                                            bgcolor:
                                                              "background.paper",
                                                            borderRadius: 2,
                                                            width: 500,
                                                            mx: "auto",
                                                            mt: 10,
                                                          }}
                                                        >
                                                          <h2>
                                                            Upload Documents
                                                          </h2>

                                                          {/* Dropdown */}
                                                          <FormControl
                                                            fullWidth
                                                            sx={{ mt: 2 }}
                                                          >
                                                            <InputLabel id="doc-select-label">
                                                              Select Document
                                                              Type
                                                            </InputLabel>
                                                            <Select
                                                              labelId="doc-select-label"
                                                              // value={selected}
                                                              onChange={
                                                                handleSelect
                                                              }
                                                            >
                                                              {docOptions.map(
                                                                (option) => (
                                                                  <MenuItem
                                                                    key={
                                                                      option.id
                                                                    }
                                                                    value={
                                                                      option.id
                                                                    }
                                                                  >
                                                                    {
                                                                      option.label
                                                                    }
                                                                  </MenuItem>
                                                                ),
                                                              )}
                                                            </Select>
                                                          </FormControl>

                                                          {/* Dynamic file inputs */}
                                                          <div className="mt-3">
                                                            {selectedDocs.map(
                                                              (
                                                                doc,
                                                                index,
                                                              ) => (
                                                                <div
                                                                  key={index}
                                                                  className="mb-3"
                                                                >
                                                                  <label className="fw-bold">
                                                                    {doc.name}
                                                                  </label>
                                                                  <input
                                                                    type="file"
                                                                    className="form-control"
                                                                    multiple
                                                                    accept="image/*,application/pdf"
                                                                    onChange={(
                                                                      e,
                                                                    ) =>
                                                                      handleFileChangefil(
                                                                        e,
                                                                        doc.name,
                                                                      )
                                                                    }
                                                                  />
                                                                </div>
                                                              ),
                                                            )}
                                                          </div>

                                                          {/* Footer buttons */}
                                                          <Box
                                                            sx={{
                                                              display: "flex",
                                                              justifyContent:
                                                                "flex-end",
                                                              gap: 2,
                                                              mt: 3,
                                                            }}
                                                          >
                                                            <Button
                                                              onClick={
                                                                handleClose
                                                              }
                                                            >
                                                              Cancel
                                                            </Button>
                                                            <Button
                                                              variant="contained"
                                                              color="success"
                                                              onClick={
                                                                handleSave
                                                              }
                                                            >
                                                              Save Documents
                                                            </Button>
                                                          </Box>
                                                        </Box>
                                                      </Modal>
                                                    ) : (
                                                      ""
                                                    )}
                                                  </div>

                                                  <div className="mt-3">
                                                    {selectedDocs.map(
                                                      (doc, index) => (
                                                        <div
                                                          key={index}
                                                          className="mb-3"
                                                        >
                                                          <label className="fw-bold">
                                                            {doc.name}
                                                          </label>
                                                          <input
                                                            type="file"
                                                            className="form-control"
                                                            multiple
                                                            accept="image/*,application/pdf"
                                                            onChange={(e) =>
                                                              handleFileChangefil(
                                                                e,
                                                                doc.name,
                                                              )
                                                            }
                                                          />
                                                        </div>
                                                      ),
                                                    )}
                                                  </div>

                                                  {inputdata.hazardous ===
                                                    "yes" ? (
                                                    <div className=" col-md-6  mb-3">
                                                      <label>
                                                        {" "}
                                                        Nature of hazard
                                                      </label>
                                                      <select
                                                        className="form-select"
                                                        name="nature_of_hazard"
                                                        onChange={
                                                          handleupdateapi
                                                        }
                                                        value={
                                                          inputdata.nature_of_hazard
                                                        }
                                                      >
                                                        <option value="">
                                                          Select...
                                                        </option>
                                                        <option value="General Cargo">
                                                          General Cargo
                                                        </option>
                                                        <option value="Explosive">
                                                          Explosive
                                                        </option>
                                                        <option
                                                          value="Class 3 flammable
                                                          liquids"
                                                        >
                                                          Class 3 flammable
                                                          liquids
                                                        </option>
                                                        <option value="Corrosives">
                                                          Corrosives
                                                        </option>
                                                        <option value="Class 2 gases">
                                                          Class 2 gases
                                                        </option>
                                                        <option value="Compressed gas">
                                                          Compressed gas
                                                        </option>
                                                        <option value="Infection">
                                                          Infection
                                                        </option>
                                                        <option value="Corrosive">
                                                          Corrosive
                                                        </option>
                                                        <option value="Flammable">
                                                          Flammable
                                                        </option>
                                                        <option value="Flammable solids">
                                                          Flammable solids
                                                        </option>
                                                        <option value="Organic peroxides">
                                                          Organic peroxides
                                                        </option>
                                                        <option value="Toxic substances">
                                                          Toxic substances
                                                        </option>
                                                        <option
                                                          value="Class 9 other substances
                                                          and articles"
                                                        >
                                                          Class 9 other
                                                          substances and
                                                          articles
                                                        </option>
                                                        <option value="Dry ice">
                                                          Dry ice
                                                        </option>
                                                        <option value="Poison">
                                                          Poison
                                                        </option>
                                                        <option value="Batteries">
                                                          Batteries
                                                        </option>
                                                        <option value="Gases">
                                                          Gases
                                                        </option>
                                                        <option value="Refrigerated">
                                                          Refrigerated
                                                        </option>
                                                        <option value="Inflammable">
                                                          Inflammable
                                                        </option>
                                                        <option value="Air bags">
                                                          Air bags
                                                        </option>
                                                        <option value="Ammunition">
                                                          Ammunition
                                                        </option>
                                                        <option value="Cigarette lighters">
                                                          Cigarette lighters
                                                        </option>
                                                        <option value="Lithium batteries">
                                                          Lithium batteries
                                                        </option>
                                                      </select>
                                                    </div>
                                                  ) : (
                                                    ""
                                                  )}
                                                  <div className="col-lg-12 mb-3">
                                                    <label> Comment</label>
                                                    <textarea
                                                      name="comment"
                                                      id=""
                                                      onChange={handleupdateapi}
                                                      value={inputdata.comment}
                                                      placeholder="write your comment here.."
                                                    ></textarea>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                            <div className="col-lg-4 spaceAssignEst">
                                              <div className="   rightSecFre ">
                                                <div className=" borderShip">
                                                  <div className="shipRefer mb-3">
                                                    <FormControl>
                                                      <FormLabel id="demo-row-radio-buttons-group-label">
                                                        <label>Insurance</label>
                                                      </FormLabel>
                                                      <RadioGroup
                                                        aria-labelledby="demo-row-radio-buttons-group-label"
                                                        value={
                                                          inputdata.insurance
                                                        }
                                                        name="insurance"
                                                        onChange={
                                                          handleiinsurance
                                                        }
                                                      >
                                                        <FormControlLabel
                                                          value="Yes"
                                                          control={<Radio />}
                                                          label="Yes"
                                                        />
                                                        <FormControlLabel
                                                          value="No"
                                                          control={<Radio />}
                                                          label="No"
                                                        />
                                                      </RadioGroup>
                                                    </FormControl>
                                                  </div>
                                                  <div className="shipRefer mb-3">
                                                    <FormControl>
                                                      <FormLabel id="demo-row-radio-buttons-group-label">
                                                        <label>
                                                          Require for collection
                                                        </label>
                                                      </FormLabel>
                                                      <RadioGroup
                                                        aria-labelledby="demo-row-radio-buttons-group-label"
                                                        value={
                                                          inputdata.ready_for_collection
                                                        }
                                                        name="ready_for_collection"
                                                        onChange={
                                                          handlereadyforcollection
                                                        }
                                                      >
                                                        <FormControlLabel
                                                          value="Yes"
                                                          control={<Radio />}
                                                          label="Yes"
                                                        />
                                                        <FormControlLabel
                                                          value="No"
                                                          control={<Radio />}
                                                          label="No"
                                                        />
                                                      </RadioGroup>
                                                    </FormControl>
                                                  </div>
                                                  <div className="shipRefer mb-3">
                                                    <FormControl>
                                                      <FormLabel id="demo-row-radio-buttons-group-label">
                                                        <label>
                                                          Require for Delivery
                                                        </label>
                                                      </FormLabel>
                                                      <RadioGroup
                                                        aria-labelledby="demo-row-radio-buttons-group-label"
                                                        value={
                                                          inputdata.require_for_delivery
                                                        }
                                                        name="require_for_delivery"
                                                        onChange={
                                                          handleRequireforDelivery
                                                        }
                                                      >
                                                        <FormControlLabel
                                                          value="Yes"
                                                          control={<Radio />}
                                                          label="Yes"
                                                        />
                                                        <FormControlLabel
                                                          value="No"
                                                          control={<Radio />}
                                                          label="No"
                                                        />
                                                      </RadioGroup>
                                                    </FormControl>
                                                  </div>

                                                  <div className=" col-md-6 mb-3">
                                                    <div className="shipRefer">
                                                      <FormControl>
                                                        <FormLabel id="demo-row-radio-buttons-group-label">
                                                          <label>Hazardous</label>
                                                        </FormLabel>
                                                        <RadioGroup
                                                          aria-labelledby="demo-row-radio-buttons-group-label"
                                                          value={
                                                            inputdata.hazardous
                                                          }
                                                          name="hazardous"
                                                          onChange={
                                                            handlereadyhazardous
                                                          }
                                                        >
                                                          <FormControlLabel
                                                            value="yes"
                                                            control={<Radio />}
                                                            label="Yes"
                                                          />
                                                          <FormControlLabel
                                                            value="no"
                                                            control={<Radio />}
                                                            label="No"
                                                          />
                                                        </RadioGroup>
                                                      </FormControl>

                                                    </div>
                                                  </div>
                                                </div>
                                                <div className="borderShip mt-4">
                                                  <div className="mb-3">
                                                    <label>
                                                      {" "}
                                                      Assign to Transporter
                                                    </label>

                                                    <select
                                                      className="form-select"
                                                      name="assign_to_transporter"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.assign_to_transporter
                                                      }
                                                    >
                                                      <option value="">
                                                        Select...
                                                      </option>
                                                      <option value="Asia Direct - Africa">
                                                        Asia Direct - Africa
                                                      </option>
                                                      <option value="OBD Logistics">
                                                        OBD Logistics
                                                      </option>
                                                      <option value="SACO CFR">
                                                        SACO CFR
                                                      </option>
                                                      <option value="Shenzhen Nimbus">
                                                        Shenzhen Nimbus
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div className="shipRefer d-flex flex-column mb-3">
                                                    <label>
                                                      Send to Warehouse
                                                    </label>
                                                    <div>
                                                      <FormControl>
                                                        <FormLabel id="demo-row-radio-buttons-group-label"></FormLabel>
                                                        <RadioGroup
                                                          aria-labelledby="demo-row-radio-buttons-group-label"
                                                          value={
                                                            inputdata.send_to_warehouse
                                                          }
                                                          name="send_to_warehouse"
                                                          onChange={
                                                            send_to_warehouse
                                                          }
                                                        >
                                                          <FormControlLabel
                                                            value="Yes"
                                                            control={<Radio />}
                                                            label="Yes"
                                                          />
                                                          <FormControlLabel
                                                            value="No"
                                                            control={<Radio />}
                                                            label="No"
                                                          />
                                                        </RadioGroup>
                                                      </FormControl>

                                                    </div>
                                                  </div>
                                                </div>
                                                <div className="borderShip mt-4">
                                                  <div className="mb-3">
                                                    <label>
                                                      Assign Warehouse
                                                    </label>
                                                    <select
                                                      className="form-select"
                                                      name="assign_warehouse"
                                                      onChange={handleupdateapi}
                                                      value={
                                                        inputdata.assign_warehouse
                                                      }
                                                    >
                                                      <option value="">
                                                        Select...
                                                      </option>
                                                      <option value="Asia Direct Hre">
                                                        Asia Direct Hre
                                                      </option>
                                                      <option value="Asia Direct - SA">
                                                        Asia Direct - SA
                                                      </option>
                                                      <option value="Jingwei International Logistics">
                                                        Jingwei International
                                                        Logistics
                                                      </option>
                                                      <option value="OBD Logistics">
                                                        OBD Logistics
                                                      </option>
                                                      <option value="Shenzhen Nimbus">
                                                        Shenzhen Nimbus
                                                      </option>
                                                    </select>
                                                  </div>
                                                  <div className="shipRefer mb-3 d-flex flex-column">
                                                    <label>
                                                      Assign to Clearing
                                                    </label>
                                                    <FormControl>
                                                      <FormLabel id="demo-row-radio-buttons-group-label"></FormLabel>
                                                      <RadioGroup
                                                        aria-labelledby="demo-row-radio-buttons-group-label"
                                                        value={
                                                          inputdata.assign_to_clearing
                                                        }
                                                        name="assign_to_clearing"
                                                        onChange={
                                                          assign_to_clearing
                                                        }
                                                      >
                                                        <FormControlLabel
                                                          value="Yes"
                                                          control={<Radio />}
                                                          label="Yes"
                                                        />
                                                        <FormControlLabel
                                                          value="No"
                                                          control={<Radio />}
                                                          label="No"
                                                        />
                                                      </RadioGroup>
                                                    </FormControl>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="modal-footer">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              handleupdateapipost(
                                                item.freight_id,
                                              );
                                            }}
                                            className="btn"
                                            data-bs-dismiss="modal"
                                          >
                                            Update
                                          </button>
                                          <button
                                            type="button"
                                            className="btn cross_btn"
                                            data-bs-dismiss="modal"
                                          >
                                            Close
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </tr>
                              </>
                            );
                          })}
                      </tbody>
                    </table>
                    <CustomPagination
                      currentPage={currentPage}
                      totalPages={totalPage}
                      onPageChange={handlePageChange}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          <Modal
            open={openmodal}
            onClose={handleclosemodal}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            className="newModal"
          >
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",

                bgcolor: "background.paper",
                boxShadow: 24,
                width: {
                  xs: "95%",
                  sm: "80%",
                  md: "60%",
                  lg: "40%",
                },
              }}
            >
              <div className="modal-header">
                <h2>
                  <h2 id="modal-modal-title">Attcah Quote</h2>
                </h2>
                <button className="btn btn-close" onClick={handleclosemodal}>
                  <CloseIcon />
                </button>
              </div>
              <div className="newModalGap">
                <div className="row">
                  <div className="col-12 ">
                    <label>Attach Quote</label>
                    <input
                      type="file"
                      className="form-cuntrol border px-3 py-2"
                      onChange={handecnagegetthedata}
                      name="attachdoc"
                    ></input>
                  </div>
                </div>
                <div className="text-center mt-4">
                  <button
                    variant="contained"
                    className="blueBtn"
                    onClick={postattachquote}
                  >
                    Add Quote
                  </button>
                </div>
              </div>
            </Box>
          </Modal>
          <div className="row">
            <Modal
              open={isModalOpen}
              onClose={closeModal}
              aria-labelledby="modal-modal-title"
              aria-describedby="modal-modal-description"
              className="newModal"
            >
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  width: {
                    xs: "95%",   // mobile
                    sm: "80%",   // tablet
                    md: "60%",   // small laptop
                    lg: "40%",   // desktop
                  },
                }}
              >
                <div className="modal-header">
                  <h2 id="modal-modal-title">Filter</h2>
                  <button className="btn btn-close" onClick={closeModal}>
                    <CloseIcon />{" "}
                  </button>
                </div>
                {/*header end */}
                <div className="newModalGap noFormaControl">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label>Delivery Type</label>
                      <select name="type" onChange={handlechange} className="form-select">
                        <option value="">Select</option>
                        <option value="express">Express</option>
                        <option value="normal">Consolidation</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label>Priority </label>
                      <div className="shipRefer1 radioBtn d-flex gap-4">
                        <div>
                          <input
                            type="radio"
                            id="shipper"
                            name="priority"
                            style={{ cursor: "pointer" }}
                            value="High"
                            onChange={handlechange}
                          />
                          <label htmlFor="shipper">High</label>
                        </div>
                        <div>
                          <input
                            type="radio"
                            id="shipper2"
                            style={{ cursor: "pointer" }}
                            name="priority"
                            value="Medium"
                            onChange={handlechange}
                          />
                          <label htmlFor="consignee">Medium</label>
                        </div>
                        <div>
                          <input
                            type="radio"
                            id="shipper3"
                            name="priority"
                            style={{ cursor: "pointer" }}
                            value="Low"
                            onChange={handlechange}
                          />
                          <label htmlFor="mediumPr">Low</label>
                        </div>
                      </div>
                    </div>


                    <div className="col-md-6">
                      <label>Country of Origin</label>
                      <select name="origin" onChange={handlechange} className="form-select">
                        <option value="">Select</option>
                        {updatedata &&
                          updatedata.length > 0 &&
                          updatedata.map((item, index) => {
                            return (
                              <>
                                <option value={item.id}>{item.name}</option>
                              </>
                            );
                          })}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label>Delivery to Country </label>
                      <select name="destination" onChange={handlechange} className="form-select">
                        <option value="">Select</option>
                        {updatedata &&
                          updatedata.length > 0 &&
                          updatedata.map((item, index) => {
                            return (
                              <>
                                <option value={item.id}>{item.name}</option>
                              </>
                            );
                          })}
                      </select>
                    </div>


                    <div className="col-md-6 col-sm-6">
                      <label>Start Date</label>
                      <input
                        type="date"
                        id="shipper3"
                        name="startDate"
                        style={{ cursor: "pointer" }}
                        className="form-control"
                        onChange={handlechange}
                      />
                    </div>
                    <div className="col-md-6 col-sm-6">
                      <label>End Date </label>
                      <input
                        type="date"
                        id="shipper3"
                        name="endDate"
                        style={{ cursor: "pointer" }}
                        className="form-control"
                        onChange={handlechange}
                      />
                    </div>


                    <div className="col-md-12">
                      <label>Freight</label>
                      <select name="freight" onChange={handlechange} className="form-select">
                        <option value="">Select...</option>
                        <option value="Sea">Sea</option>
                        <option value="Air">Air</option>
                        <option value="Road">Road</option>
                      </select>
                    </div>
                  </div>
                  <div className="text-center mt-4">
                    <button className="blueBtn " variant="contained" onClick={postData}>
                      Apply
                    </button>
                  </div>
                </div>
              </Box>
            </Modal>
            {/* )} */}

            {/* Update Track Quote Status Modal */}
            {statusModalOpen && selectedFreightForStatus && (
              <div
                className="modal fade show"
                style={{
                  display: "block",
                  backgroundColor: "rgba(0, 0, 0, 0.55)",
                  backdropFilter: "blur(2px)",
                  zIndex: 1050,
                }}
                tabIndex="-1"
              >
                <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: "520px" }}>
                  <div
                    className="modal-content text-dark"
                    style={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                      overflow: "hidden",
                    }}
                  >
                    {/* Modal Header */}
                    <div
                      className="modal-header d-flex justify-content-between align-items-center"
                      style={{
                        background: "#1d2044",
                        color: "#fff",
                        padding: "16px 20px",
                        borderBottom: "none",
                      }}
                    >
                      <div>
                        <h5 className="modal-title fw-bold mb-0" style={{ fontSize: "17px", color: "#fff" }}>
                          Update Track Quote Status
                        </h5>
                        <small style={{ color: "#d1d5db", fontSize: "12px" }}>
                          Freight: <strong style={{ color: "#fff" }}>{selectedFreightForStatus.freight_number || "-"}</strong>
                          {selectedFreightForStatus.client_name && ` | ${selectedFreightForStatus.client_name}`}
                        </small>
                      </div>
                      <button
                        type="button"
                        onClick={handleCloseStatusModal}
                        disabled={statusSubmitting}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#fff",
                          fontSize: "20px",
                          cursor: "pointer",
                          lineHeight: 1,
                          padding: "4px",
                        }}
                      >
                        <CloseIcon />
                      </button>
                    </div>

                    {/* Modal Form */}
                    <form onSubmit={handleUpdateTrackStatus}>
                      <div className="modal-body p-4">
                        {/* Summary card */}
                        <div
                          className="p-3 mb-3 rounded"
                          style={{ backgroundColor: "#f8f9fa", border: "1px solid #e9ecef" }}
                        >
                          <div className="row g-2" style={{ fontSize: "13px" }}>
                            <div className="col-6">
                              <span className="text-muted d-block">Client:</span>
                              <strong>{selectedFreightForStatus.client_name || "-"}</strong>
                            </div>
                            <div className="col-6">
                              <span className="text-muted d-block">Current Status:</span>
                              <span
                                style={{
                                  padding: "2px 8px",
                                  borderRadius: "10px",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  ...getTrackStatusBadgeStyle(
                                    getQuoteStatusLabel(selectedFreightForStatus)
                                  ),
                                }}
                              >
                                {getQuoteStatusLabel(selectedFreightForStatus)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Date (Auto Insert) */}
                        <div className="mb-3">
                          <label className="form-label fw-semibold" style={{ fontSize: "13px", color: "#333" }}>
                            Date (Auto Insert)
                          </label>
                          <input
                            type="date"
                            className="form-control"
                            value={statusForm.date}
                            readOnly
                            disabled
                            style={{
                              backgroundColor: "#e9ecef",
                              cursor: "not-allowed",
                              fontSize: "14px",
                            }}
                          />
                          <small className="text-muted" style={{ fontSize: "11px" }}>
                            Auto-filled with current date
                          </small>
                        </div>

                        {/* Change Status Dropdown */}
                        <div className="mb-3">
                          <label className="form-label fw-semibold" style={{ fontSize: "13px", color: "#333" }}>
                            Change Track Status <span className="text-danger">*</span>
                          </label>
                          <select
                            className="form-select form-control"
                            value={statusForm.status}
                            onChange={(e) =>
                              setStatusForm({ ...statusForm, status: e.target.value })
                            }
                            required
                            style={{ fontSize: "14px" }}
                          >
                            <option value="">-- Select Status --</option>
                            {trackStatusOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Status change comment */}
                        <div className="mb-2">
                          <label className="form-label fw-semibold" style={{ fontSize: "13px", color: "#333" }}>
                            Status Change Comment
                          </label>
                          <textarea
                            className="form-control"
                            rows="3"
                            placeholder="Enter comment or reason for status update..."
                            value={statusForm.comment}
                            onChange={(e) =>
                              setStatusForm({ ...statusForm, comment: e.target.value })
                            }
                            style={{ fontSize: "14px", resize: "vertical" }}
                          />
                        </div>
                      </div>

                      {/* Modal Footer */}
                      <div
                        className="modal-footer d-flex justify-content-end gap-2"
                        style={{
                          borderTop: "1px solid #dee2e6",
                          padding: "12px 20px",
                          backgroundColor: "#f8f9fa",
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={handleCloseStatusModal}
                          disabled={statusSubmitting}
                          style={{ fontSize: "14px", padding: "6px 16px" }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="blueBtn"
                          disabled={statusSubmitting}
                          style={{
                            fontSize: "14px",
                            padding: "6px 20px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          {statusSubmitting ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              Updating...
                            </>
                          ) : (
                            "Update Track Status"
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* View Track Status History Modal */}
            {historyModalOpen && selectedHistoryFreight && (
              <div
                className="modal fade show"
                style={{
                  display: "block",
                  backgroundColor: "rgba(0, 0, 0, 0.55)",
                  backdropFilter: "blur(2px)",
                  zIndex: 1050,
                }}
                tabIndex="-1"
              >
                <div className="modal-dialog modal-dialog-centered modal-lg" style={{ maxWidth: "750px" }}>
                  <div
                    className="modal-content text-dark"
                    style={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                      overflow: "hidden",
                    }}
                  >
                    {/* Modal Header */}
                    <div
                      className="modal-header d-flex justify-content-between align-items-center"
                      style={{
                        background: "#1d2044",
                        color: "#fff",
                        padding: "16px 20px",
                        borderBottom: "none",
                      }}
                    >
                      <div>
                        <h5 className="modal-title fw-bold mb-0" style={{ fontSize: "17px", color: "#fff" }}>
                          Track Status History
                        </h5>
                        <small style={{ color: "#d1d5db", fontSize: "12px" }}>
                          Freight: <strong style={{ color: "#fff" }}>{selectedHistoryFreight.freight_number || "-"}</strong>
                          {selectedHistoryFreight.client_name && ` | Client: ${selectedHistoryFreight.client_name}`}
                        </small>
                      </div>
                      <button
                        type="button"
                        onClick={handleCloseHistoryModal}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#fff",
                          fontSize: "20px",
                          cursor: "pointer",
                          lineHeight: 1,
                          padding: "4px",
                        }}
                      >
                        <CloseIcon />
                      </button>
                    </div>

                    {/* Modal Body */}
                    <div className="modal-body p-4" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                      {historyLoading ? (
                        <div className="text-center py-5">
                          <div className="spinner-border text-primary" role="status"></div>
                          <p className="mt-2 text-muted" style={{ fontSize: "13px" }}>Loading status history...</p>
                        </div>
                      ) : historyList.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                          <p style={{ fontSize: "15px" }}>No status history found for this freight quote.</p>
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="table table-bordered align-middle mb-0" style={{ fontSize: "13px" }}>
                            <thead style={{ backgroundColor: "#f8f9fa" }}>
                              <tr>
                                <th style={{ width: "60px" }}>#</th>
                                <th>Track Status</th>
                                <th>Comment</th>
                                <th>Changed By</th>
                                <th>Changed Date & Time</th>
                              </tr>
                            </thead>
                            <tbody>
                              {historyList.map((hist, idx) => (
                                <tr key={hist.id || idx}>
                                  <td className="fw-semibold text-muted">{idx + 1}</td>
                                  <td>
                                    <span
                                      style={{
                                        padding: "4px 10px",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                        fontWeight: "600",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "5px",
                                        ...getTrackStatusBadgeStyle(hist.status || hist.track_status),
                                      }}
                                    >
                                      <span
                                        style={{
                                          width: "6px",
                                          height: "6px",
                                          borderRadius: "50%",
                                          backgroundColor: getTrackStatusDotColor(hist.status || hist.track_status),
                                          display: "inline-block",
                                        }}
                                      />
                                      {hist.status || hist.track_status || "-"}
                                    </span>
                                  </td>
                                  <td>
                                    {hist.comment ? (
                                      <span style={{ color: "#333" }}>{hist.comment}</span>
                                    ) : (
                                      <span className="text-muted fst-italic">No comment</span>
                                    )}
                                  </td>
                                  <td>
                                    {hist.changed_by_name ? (
                                      <strong>{hist.changed_by_name}</strong>
                                    ) : hist.changed_by ? (
                                      <span className="badge bg-light text-dark border">
                                        {hist.changed_by}
                                      </span>
                                    ) : (
                                      "-"
                                    )}
                                  </td>
                                  <td>
                                    {hist.changed_at ? (
                                      <span style={{ color: "#555" }}>
                                        {hist.changed_at}
                                      </span>
                                    ) : hist.created_at ? (
                                      <span style={{ color: "#555" }}>
                                        {hist.created_at}
                                      </span>
                                    ) : (
                                      "-"
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Modal Footer */}
                    <div
                      className="modal-footer d-flex justify-content-end"
                      style={{
                        borderTop: "1px solid #dee2e6",
                        padding: "12px 20px",
                        backgroundColor: "#f8f9fa",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleCloseHistoryModal}
                        style={{ fontSize: "14px", padding: "6px 16px" }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div >
        </div >
      </div >
    </>
  );
}
