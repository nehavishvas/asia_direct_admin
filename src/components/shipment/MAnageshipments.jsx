import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Modal,
  Select
} from "@mui/material";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import { FiEdit, FiTrash2, FiEye } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ClearIcon from '@mui/icons-material/Clear';
import CancelIcon from '@mui/icons-material/Cancel';
import Swal from "sweetalert2";
import CustomPagination from "../common/CustomPagination";
import { useStaffPermissions } from "../../utils/permissions";
import ReactSelect from "react-select";

const parseCountryIds = (val) => {
  if (Array.isArray(val)) return val.map(Number).filter((n) => !Number.isNaN(n) && n > 0);
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(Number).filter((n) => !Number.isNaN(n) && n > 0);
    } catch {}
    return val
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
  }
  return [];
};

const pageSize = 10;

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

export default function MAnageshipments() {
  const { requirePermission } = useStaffPermissions();
  const getLoggedInUser = () => {
    try {
      const u = JSON.parse(localStorage.getItem("data123") || "{}");
      return {
        id: u?.id ?? u?.staff_id ?? u?.user_id ?? "",
        user_type: u?.user_type ?? "",
      };
    } catch (e) {
      return { id: "", user_type: "" };
    }
  };
  const loggedUser = getLoggedInUser();
  const userid = loggedUser.id;
  const usertype = loggedUser.user_type;
  const [hasPermission, setHasPermission] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [data1, setData1] = useState({
    assign_shipment: "",
    assign_shipment_id: "",
    clearance_id: "",
  });
  const [data1222, setData1222] = useState([]);
  const [countries, setcountries] = useState([]);
  const [inputdata, setInputdata] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("active");
  const [tindexdata, setTindexdata] = useState([]);
  const [tindexdClearance, setTindexdClearance] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen2, setIsModalOpen2] = useState(false);
  const [options, setOptions] = useState([]);
  const [freight1, setFreight1] = useState([]);
  const [pagenatedData, setPagenatedData] = useState(1);
  const [shipmentID, setShipmentID] = useState("");
  const [loader, setLoader] = useState(true);
  const navigate = useNavigate();
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [openExportModal, setOpenExportModal] = useState(false);
  const [exportStartDate, setExportStartDate] = useState(getDate30DaysAgo());
  const [exportEndDate, setExportEndDate] = useState(getTodayDateString());
  const [exportLoader, setExportLoader] = useState(false);
  const [updateLoader, setUpdateLoader] = useState(false);
  const [date, setDate] = useState("");
  const [comment, setComment] = useState("");
  const [show1, setShow1] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [statusModal, setStatusModal] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [shipmentStatus, setShipmentStatus] = useState("");
  const docOptions = [
    { id: "Waybills", label: "Master Bill" },
    { id: "Waybills", label: "House bill" },
    { id: "Waybills", label: "Arrival Notification" },
    { id: "Supporting Documents", label: "Detention Notice" },
    { id: "Release", label: "Release" },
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
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const checkPermission = async () => {
      try {
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL}CheckPermission`,
          {
            staff_id: userid,
            user_type: usertype,
            route_url: "/Admin/manage-shipment",
          }
        );
        if (response.data?.success === true) {
          setHasPermission(true);
        } else {
          setHasPermission(false);
        }
      } catch (error) {
        setHasPermission(false);
      }
    };

    if (userid) {
      checkPermission();
    } else {
      setHasPermission(false);
    }
  }, [userid, usertype]);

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

  const getwarehouse = (page = 1, search = "", status = "active") => {
    setLoader(true);
    const payload = {
      user_id: userid,
      page: page,
      search: search,
      type: status, // 👈 important
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}getShipment`, payload)
      .then((response) => {
        setLoader(false);
        setData(response.data.data || []);
        setPagenatedData(response.data || {});
      })
      .catch((error) => {
        setLoader(false);
        console.log(error?.response?.data?.message);
      });
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const totalPage = Math.ceil(
    (pagenatedData?.total || 0) / (pagenatedData?.limit || 1),
  );
  const handlePageChange = (page) => {
    setCurrentPage(page);
    getwarehouse(page, searchQuery, activeTab);
  };

  const handleExportExcel = async () => {
    if (exportStartDate && exportEndDate && exportStartDate > exportEndDate) {
      toast.error("Start Date cannot be after End Date.");
      return;
    }
    try {
      setExportLoader(true);
      const payload = {
        search: searchQuery || "",
        type: activeTab || "active",
        start_date: exportStartDate || "",
        end_date: exportEndDate || "",
        format: "excel",
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}exportShipmentReport`,
        payload,
        {
          responseType: "blob",
        }
      );

      let filename = `Shipments_Report_${Date.now()}.xlsx`;
      const contentDisposition = response.headers["content-disposition"];
      if (contentDisposition) {
        const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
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

  const openModal1 = async () => {
    try {
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        {
          staff_id: userid,
          user_type: usertype,
          route_url: "/Admin/addshipment",
        },
      );
      if (permission.data?.success === true) {
        navigate("/Admin/addshipment");
      } else {
        toast.error("You don't have permission to add shipment");
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        toast.error("Permission Denied: You don’t have access to this page");
      } else {
        toast.error("Something went wrong while checking permission.");
      }
    }
  };

  const handleOpenStatusModal = (item) => {
    setSelectedShipment(item);
    setShipmentStatus(item.status || "");
    setStatusModal(true);
  };

  const DuplicateOrder = (id) => {
    navigate("/Admin/addshipment", { state: { duplicateId: id } });
  };
  const handleCloseStatusModal = () => {
    setStatusModal(false);
  };
  const handleUpdateStatus = async () => {
    try {
      const payload = {
        shipment_id: selectedShipment.id,
        status: shipmentStatus,
        comment: comment,
        date: date,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}update-shipment-status`,
        payload,
      );
      if (response.data.success) {
        toast.success("Status Updated Successfully");
        handleCloseStatusModal();
        getwarehouse(currentPage, searchQuery, activeTab);
      }
    } catch (error) {
      console.log(error);
      const errorData = error?.response?.data;
      if (Array.isArray(errorData?.errors)) {
        errorData.errors.forEach((err) => {
          toast.error(err.msg || err.message);
        });
      }
      else if (errorData?.message) {
        toast.error(errorData.message);
      }
      else if (errorData?.error) {
        toast.error(errorData.error);
      }
      else {
        toast.error(error?.message || "Failed to update status");
      }
    }
  };
  useEffect(() => {
    if (hasPermission === true) {
      getcountry();
    }
  }, [hasPermission]);
  const getcountry = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}GetCountries`)
      .then((response) => {
        setcountries(response.data.data);
      })
      .catch((error) => {
        console.log(error.response.data.data);
      });
  };
  useEffect(() => {
    if (hasPermission === true) {
      console.log("API HIT:", activeTab);
      getwarehouse(currentPage, debouncedSearch, activeTab);
    }
  }, [currentPage, debouncedSearch, activeTab, hasPermission]);
  // const getwarehouse = (page = 1, search = "") => {
  //   setLoader(true);

  //   const payload = {
  //     user_id: userid,
  //     page: page,
  //     search: search, // ✅ ADD THIS
  //   };

  //   axios
  //     .post(`${process.env.REACT_APP_BASE_URL}getShipment`, payload)
  //     .then((response) => {
  //       setLoader(false);
  //       setData(response.data.data || []);
  //       setPagenatedData(response.data || {});
  //     })
  //     .catch((error) => {
  //       setLoader(false);
  //       console.log(error?.response?.data?.message);
  //     });
  // };
  
  const openModal2 = (id) => {
    setShipmentID(id);
    const postshipmentpost = {
      shipment_id: id,
    };
    axios
      .post(
        `${process.env.REACT_APP_BASE_URL}GetShipmentDetails`,
        postshipmentpost,
      )
      .then((response) => {
        const shipmentData = response.data.shipment || {};
        const fromList = data.find((item) => item.id === id);
        if (fromList?.added_by_name && !shipmentData.added_by_name) {
          shipmentData.added_by_name = fromList.added_by_name;
        }
        shipmentData.is_transhipment = Number(shipmentData.is_transhipment) === 1 ? 1 : 0;
        const idsFromStr = parseCountryIds(shipmentData.transhipment_des_country_ids);
        const idsFromArr = Array.isArray(shipmentData.transhipment_des_countries)
          ? shipmentData.transhipment_des_countries.map((c) => Number(c.id)).filter((n) => !Number.isNaN(n) && n > 0)
          : [];
        shipmentData.transhipment_des_country_ids = idsFromStr.length > 0 ? idsFromStr : idsFromArr;
        setInputdata(shipmentData);
        setTindexdata(response.data.details);
        setTindexdClearance(response.data.clearance);
        console.log(response.data.details);
      })
      .catch((error) => {
        console.log(error.response.data.data);
      });
    console.log(id);
    setIsModalOpen2(true);
  };
  const closeModal2 = () => {
    setIsModalOpen2(false);
  };
  const handleFileChange1 = (e) => {
    const { name, value } = e.target;
    setInputdata((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const combinedDetails = [
    ...tindexdata.map((i) => {
      const copy = { ...i, type: "freight" };
      if (copy.isNew) {
        delete copy.shipment_details_id;
      }
      return copy;
    }),
    ...tindexdClearance.map((i) => ({ ...i, type: "clearance" })),
  ];
  const apiupdatepost = async () => {
    if (updateLoader) return;
    setUpdateLoader(true);
    try {
      const datapost = {
        staff_id: userid,
        user_type: usertype,
        route_url: "/UpdateShipment",
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        datapost,
      );
      console.log(permission);
      if (permission.data.success === true) {
        console.log(tindexdata);
        const formdata = new FormData();
        formdata.append("shipment_id", shipmentID);
        formdata.append("waybill", inputdata.waybill);
        formdata.append("freight", inputdata.freight);
        formdata.append("carrier", inputdata.carrier);
        formdata.append("vessel", inputdata.vessel);
        formdata.append("ETD", inputdata.ETD);
        formdata.append("date_of_dispatch", formatteddispatch);
        formdata.append("ATD", inputdata.ATD);
        formdata.append("status", inputdata.status);
        formdata.append("origin_agent", inputdata.origin_agent);
        formdata.append("port_of_loading", inputdata.port_of_loading);
        formdata.append("port_of_discharge", inputdata.port_of_discharge);
        formdata.append("destination_agent", inputdata.destination_agent);
        formdata.append("load", inputdata.load);
        formdata.append("release_type", inputdata.release_type);
        formdata.append("container", inputdata.container);
        formdata.append("seal", inputdata.seal);
        formdata.append("details", JSON.stringify(combinedDetails));
        // formdata.append("clearance", JSON.stringify(tindexdClearance));
        formdata.append("des_country_id", inputdata.des_country_id);
        formdata.append("origin_country_id", inputdata.origin_country_id);
        const isTrans = Number(inputdata.is_transhipment) === 1 ? 1 : 0;
        formdata.append("is_transhipment", isTrans);
        formdata.append(
          "transhipment_des_country_ids",
          JSON.stringify(isTrans === 1 ? inputdata.transhipment_des_country_ids || [] : [])
        );
        formdata.append("documentName", inputdata.documentName);
        const currentActiveUserId = getLoggedInUser().id || userid || "";
        formdata.append("added_by", currentActiveUserId);
        selectedDocs.forEach((doc) => {
          console.log("Doc Type:", doc.name);
          doc.files.forEach((file) => {
            formdata.append(doc.name, file);
            console.log("File:", file.name, "| Size:", file.size, "bytes");
          });
        });
        await axios
          .post(`${process.env.REACT_APP_BASE_URL}UpdateShipment`, formdata)
          .then((response) => {
            try {
              toast.success("Shipment Update successfully");
              console.log("Response Data:", response.data);
              if (response.data.success === true) {
                closeModal2();
                getwarehouse();
              }
            } catch (err) {
              console.error("Error in then block:", err);
              throw err;
            }
          })
          .catch((error) => {
            console.error("Error Response:", error.response);
            if (error.response && error.response.data) {
              console.log(error.response.data.message);
            } else {
              console.log("Error:", error.message);
            }
          });
      } else {
        toast.error("permission denied");
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        toast.error("Permission Denied: You don’t have access to this page");
      } else {
        toast.error("Something went wrong while checking permission.");
      }
    } finally {
      setUpdateLoader(false);
    }
  };
  const deletewarehouse = async (id) => {
    console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>");
    try {
      const payload = {
        user_type: usertype,
        staff_id: userid,
        route_url: "/DeleteShipment",
      };
      const permission = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        payload,
      );
      console.log(permission);
      if (permission.status === 200) {
        const result = await Swal.fire({
          title: "Are you sure?",
          text: "You won't be able to revert this!",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#3085d6",
          cancelButtonColor: "#d33",
          confirmButtonText: "Yes, delete it!",
        });
        if (result.isConfirmed) {
          const datadelete = { shipment_id: id };
          try {
            const response = await axios.post(
              `${process.env.REACT_APP_BASE_URL}DeleteShipment`,
              datadelete,
            );
            toast.success(response.data.message);
            getwarehouse();
            Swal.fire("Deleted!", "Your file has been deleted.", "success");
          } catch (error) {
            console.error(error.response?.data || error.message);
            toast.error(error.response?.data.message || "Failed to delete the warehouse!");
          }
        }
      }
    } catch (error) {
      if (error.response && error.response.data.status === 400) {
        toast.error(error?.response?.data.message || "Permission Denied");
      } else {
        toast.error("Permission Denied");
      }
    }
  };
  useEffect(() => {
    if (
      inputdata.origin_country_id &&
      inputdata.freight &&
      (inputdata.des_country_id || Number(inputdata.is_transhipment) === 1)
    ) {
      const timer = setTimeout(() => {
        getbatch(inputdata);
        getorderid(inputdata);
        getClearanceOrer(inputdata);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [
    inputdata.des_country_id,
    inputdata.origin_country_id,
    inputdata.freight,
    inputdata.is_transhipment,
    inputdata.transhipment_des_country_ids,
  ]);
  const getbatch = (inputdata) => {
    const isTrans = Number(inputdata.is_transhipment) === 1 ? 1 : 0;
    const payload = {
      des_country_id: inputdata.des_country_id,
      origin_country_id: inputdata.origin_country_id,
      freight: inputdata.freight,
      is_transhipment: isTrans,
      ...(isTrans === 1 ? { transhipment_des_country_ids: inputdata.transhipment_des_country_ids || [] } : {}),
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}AllBatchNumbers`, payload)
      .then((response) => {
        setOptions(response.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching batches:", error?.response?.data || error.message);
        setOptions([]);
      });
  };
  const getorderid = (inputdata) => {
    const isTrans = Number(inputdata.is_transhipment) === 1 ? 1 : 0;
    const pauyload = {
      des_country_id: inputdata.des_country_id,
      origin_country_id: inputdata.origin_country_id,
      freight: inputdata.freight,
      is_transhipment: isTrans,
      ...(isTrans === 1 ? { transhipment_des_country_ids: inputdata.transhipment_des_country_ids || [] } : {}),
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}AllFreightOrderNumbers`, pauyload)
      .then((response) => {
        setFreight1(response.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching freight orders:", error?.response?.data || error.message);
        setFreight1([]);
      });
  };
  const getClearanceOrer = (inputdata) => {
    const isTrans = Number(inputdata.is_transhipment) === 1 ? 1 : 0;
    const pauyload = {
      destination: inputdata.des_country_id,
      origin: inputdata.origin_country_id,
      freight: inputdata.freight,
      is_transhipment: isTrans,
      ...(isTrans === 1 ? { transhipment_des_country_ids: inputdata.transhipment_des_country_ids || [] } : {}),
    };
    axios
      .post(`${process.env.REACT_APP_BASE_URL}getClerance`, pauyload)
      .then((response) => {
        setData1222(response.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching clearance orders:", error?.response?.data || error.message);
        setData1222([]);
      });
  };
  const handleclicknaciv = (id) => {
    console.log("id", id);
    console.log(id);
    const datanavigate = data.filter((item) => {
      return item.id === id;
    });
    console.log(datanavigate);
    navigate("/Admin/shipmentdetail", { state: { data: datanavigate } });
  };
  const handleclickcopy = (id) => {
    const dataget = data.filter((item) => {
      return item.id === id;
    });
    navigate("/Admin/addshipment", { state: { id: dataget[0] } });
  };
  const handleFileChange12 = (e) => {
    const { name, value } = e.target;
    if (name === "assign_shipment") {
      setData1({
        assign_shipment: value,
        assign_shipment_id: "",
        clearance_id: "",
      });
      return;
    }
    setData1((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const addbuttonclick = async () => {
    try {
      if (!data1.assign_shipment) {
        toast.error("Please select assign shipment type");
        return;
      }
      const isTrans = Number(inputdata.is_transhipment) === 1 ? 1 : 0;
      let payload = {
        type: data1.assign_shipment,
        origin_country_id: inputdata.origin_country_id,
        des_country_id: inputdata.des_country_id,
        is_transhipment: isTrans,
        ...(isTrans === 1 ? { transhipment_des_country_ids: inputdata.transhipment_des_country_ids || [] } : {}),
      };
      if (data1.assign_shipment === "1" || data1.assign_shipment === "2") {
        if (!data1.assign_shipment_id) {
          toast.error("Please select freight/batch");
          return;
        }
        payload.id = Number(data1.assign_shipment_id);
      }
      if (data1.assign_shipment === "3") {
        if (!data1.clearance_id) {
          toast.error("Please select clearance");
          return;
        }
        payload.id = Number(data1.clearance_id);
      }
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getAssignShipmentList`,
        payload,
      );
      const newData = response.data.data || [];
      const newDataWithFlag = newData.map((item) => ({
        ...item,
        shipment_details_id: item.shipment_details_id || (item.order_id ? `new_${item.order_id}` : undefined),
        clearance_id: item.clearance_id || item.id,
        isNew: true,
      }));
      if (data1.assign_shipment === "3") {
        setTindexdClearance((prev) => {
          const merged = [...prev, ...newDataWithFlag];
          return merged.filter(
            (item, index, self) =>
              index ===
              self.findIndex((t) => t.clearance_id === item.clearance_id),
          );
        });
      } else {
        setTindexdata((prev) => {
          const merged = [...prev, ...newDataWithFlag];
          return merged.filter(
            (item, index, self) =>
              index ===
              self.findIndex(
                (t) => t.order_id === item.order_id,
              ),
          );
        });
      }
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };
  const handleclickdelete = async (item) => {
    if (item.isNew) {
      setTindexdata((prev) =>
        prev.filter(
          (row) => row.shipment_details_id !== item.shipment_details_id,
        ),
      );
      return;
    }
    try {
      const payload = {
        shipment_detail_id: item.shipment_details_id,
        orderId: item.order_id,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}DeleteShipmentDetails`,
        payload,
      );
      toast.success(response.data.message);
      setTindexdata((prev) =>
        prev.filter(
          (row) => row.shipment_details_id !== item.shipment_details_id,
        ),
      );
    } catch (error) {
      console.error(error.response?.data || error.message);
    }
  };
  const handleclickdeleteClearence = async (item) => {
    if (item.isNew) {
      setTindexdClearance((prev) =>
        prev.filter((row) => row.clearance_id !== item.clearance_id),
      );
      return;
    }
    try {
      const payload = {
        shipment_detail_id: shipmentID,
        clearance_id: item.clearance_id,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}DeleteShipmentDetailsByClearance`,
        payload,
      );
      toast.success(response.data.message);
      setTindexdClearance((prev) =>
        prev.filter((row) => row.clearance_id !== item.clearance_id),
      );
    } catch (error) {
      console.error(error.response?.data || error.message);
    }
  };
  const handlclickposterror = () => {
    toast.error("Shipment requires at least one batch or freight.");
  };
  console.log(tindexdata);
  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const formattedETD = formatDate(inputdata.ETD);
  const formattedATD = formatDate(inputdata.ATD);
  const formatteddispatch = formatDate(inputdata.date_of_dispatch);
  if (hasPermission === null) {
    return (
      <div className="loader-container" style={{ height: "80vh", background: "transparent" }}>
        <div className="loader"></div>
        <p className="loader-text">Loading permissions...</p>
      </div>
    );
  }

  if (hasPermission === false) {
    return (
      <div className="wpWrapper text-center mt-5">
        <div className="container-fluid">
          <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "500px" }}>
            <h3 className="text-danger fw-bold mb-3">Permission Denied</h3>
            <p className="text-muted">You do not have access to the Shipment List page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="wpWrapper">
        <div className="container-fluid">
          <div className="row  manageFreight">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center">
                <h4 className="freight_hd">Shipments List</h4>
                <div className="d-flex searchManageFre">
                  <input
                    type="text"
                    placeholder="Search shipment..."
                    className="form-control"
                    style={{ width: "250px" }}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                    }}
                  />
                  <button
                    className="ms-2 d-inline-flex align-items-center gap-1"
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
                  {/* <button
                      className="ms-2 d-inline-flex align-items-center gap-1"
                      onClick={() => {
                        navigate("/Admin/shipments-report", {
                          state: {
                            startDate: getDate30DaysAgo(),
                            endDate: getTodayDateString(),
                            search: searchQuery,
                          }
                        });
                      }}
                      title="View Shipments PDF Report"
                      style={{ backgroundColor: "#1b2245", color: "#fff" }}
                    >
                      <FaFilePdf style={{ color: "#ff4d4f" }} />
                      PDF Report
                    </button> */}
                  <button
                    className="ms-2"
                    onClick={() => requirePermission("/Admin/addshipment", openModal1)}
                  >
                    Add Shipment
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="unified-tabs-container">
            <button
              className={`unified-tab-btn ${activeTab === "active" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("active");
                setCurrentPage(1);
              }}
            >
              Active Shipments
            </button>
            <button
              className={`unified-tab-btn ${activeTab === "released" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("released");
                setCurrentPage(1);
              }}
            >
              Customs Released
            </button>
          </div>
          {loader ? (
            <div className="loader-container" style={{ height: "40vh", background: "transparent" }}>
              <div className="loader"></div>
              <p className="loader-text">Updating... This may take some time</p>
            </div>
          ) : (
            <div className="mt-2">
              <table className="table table-striped tableICon">
                <tbody>
                  {data &&
                    data.length > 0 &&
                    data.map((item, index) => {
                      console.log(item);
                      return (
                        <>
                          <tr key={index}>
                            <td>
                              <p className="mb-0 fw-semibold" style={{ color: "#1b2245" }}>
                                {item.waybill}
                              </p>
                              {item.added_by_name && (
                                <small
                                  className="text-muted d-block mt-1"
                                  style={{ fontSize: "11px", whiteSpace: "nowrap" }}
                                >
                                  Added by: <span className="fw-semibold text-dark">{item.added_by_name}</span>
                                </small>
                              )}
                            </td>
                            <td>
                              <p>{item.vessel}</p>
                              <p>{item.freight}</p>
                            </td>
                            <td>
                              <div className="palceLand">
                                <div>
                                  <p>{item.port_of_loading}</p>
                                  <p>
                                    {new Date(item.ETD).toLocaleDateString(
                                      "en-GB",
                                    )}
                                  </p>
                                </div>
                                <div>
                                  <i
                                    className="fa fa-long-arrow-right"
                                    aria-hidden="true"
                                  />
                                </div>
                                <div>
                                  <p>{item.port_of_discharge}</p>
                                  <p>
                                    {new Date(item.ATD).toLocaleDateString(
                                      "en-GB",
                                    )}
                                  </p>
                                  {Number(item.is_transhipment) === 1 && item.transhipment_des_country_names && (
                                    <p className="mb-0 text-primary" style={{ fontSize: "11px" }}>
                                      Transhipment: {item.transhipment_des_country_names}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>
                              {" "}
                              <p>{item.status}</p>
                            </td>{" "}
                            <td className="w-25">
                              <div className="progress">
                                <div
                                  className={`progress-bar progress-bar-striped ${item.status === "Customs Released"
                                    ? "bg-secondary"
                                    : "bg-success"
                                    }`}
                                  role="progressbar"
                                  style={{
                                    width: `${item.status === "Goods at origin port"
                                      ? "20%"
                                      : item.status === "Goods are in transit"
                                        ? "40%"
                                        : item.status ===
                                          "Arrived at destination port"
                                          ? "60%"
                                          : item.status ===
                                            "Customs clearing in progress"
                                            ? "80%"
                                            : item.status ===
                                              "Customs Released"
                                              ? "100%"
                                              : "25%"
                                      }`,
                                  }}
                                />
                              </div>
                              <div className="dropdown text-end">
                                <a
                                  className="act_btn dropdown-toggle"
                                  href="#"
                                  role="button"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                >
                                  Action
                                </a>
                                <ul className="dropdown-menu">
                                  <li>
                                    <dropdow
                                      className="dropdown-item li_icon"
                                      onClick={() => {
                                        handleclicknaciv(item.id);
                                      }}
                                    >
                                      <FiEye className="action-icon-view me-2" />
                                      View
                                    </dropdow>
                                  </li>
                                  {item.status === "Customs Released" ? null : (
                                    <li>
                                      <p
                                        className="dropdown-item"
                                        onClick={() => handleOpenStatusModal(item)}
                                      >
                                        <i
                                          className="fa fa-refresh me-2"
                                          aria-hidden="true"
                                        ></i>
                                        Update Status
                                      </p>
                                    </li>
                                  )}
                                  <li>
                                    <p
                                      className="dropdown-item"
                                      onClick={() => {
                                        DuplicateOrder(item.id);
                                      }}
                                    >
                                      <ContentCopyIcon
                                        className="action-icon-copy me-2"
                                        style={{ fontSize: "20px" }}
                                      />
                                      Duplicate
                                    </p>
                                  </li>
                                  <li>
                                    <delete
                                      className="dropdown-item"
                                      onClick={() =>
                                        requirePermission("/DeleteShipment", () => {
                                          deletewarehouse(item.id);
                                        })
                                      }
                                    >
                                      <FiTrash2 className="action-icon-delete me-2" />
                                      Delete
                                    </delete>
                                  </li>
                                  <li>
                                    <p
                                      className="dropdown-item"
                                      onClick={() =>
                                        requirePermission("/UpdateShipment", () => {
                                          openModal2(item.id);
                                        })
                                      }
                                    >
                                      <FiEdit className="action-icon-edit me-2" />
                                      Edit
                                    </p>
                                  </li>
                                </ul>
                              </div>
                            </td>
                          </tr>
                        </>
                      );
                    })}
                </tbody>
              </table>
              <CustomPagination
                currentPage={currentPage}
                totalPages={totalPage}
                onPageChange={(page) => handlePageChange(page)}
              />
            </div>
          )}
          <Modal open={statusModal} onClose={handleCloseStatusModal}>
            <Box
              className="warehouse_modal123"
              sx={{
                position: "absolute",
                overflow: "scroll",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                height: 300,
                width: 400,
                bgcolor: "background.paper",
                boxShadow: 24,
                p: 4,
              }}
            >
              <div className="row">
                <h5 className=" fw-bold fs-5 mb-3">
                  <span style={{ color: "#1b2245" }}>
                    Update Status for{" "}
                  </span>
                </h5>

                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel>Status</InputLabel>

                  <Select
                    value={shipmentStatus}
                    label="Status"
                    onChange={(e) => setShipmentStatus(e.target.value)}
                  >
                    <MenuItem value="Goods at origin port">
                      Goods at origin port
                    </MenuItem>

                    <MenuItem value="Goods are in transit">
                      Goods are in transit
                    </MenuItem>

                    <MenuItem value="Arrived at destination port">
                      Arrived at destination port
                    </MenuItem>

                    <MenuItem value="Customs clearing in progress">
                      Customs clearing in progress
                    </MenuItem>

                    <MenuItem value="Customs Released">
                      Customs Released
                    </MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <input
                    type="date"
                    className="p-2"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </FormControl>
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel>Comment</InputLabel>
                  <textarea
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </FormControl>
              </div>
              <div className="text-end mt-4">
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleUpdateStatus}
                >
                  Update Status
                </Button>
              </div>
            </Box>
          </Modal>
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
                <h5 className="m-0 fw-bold d-flex align-items-center gap-2" style={{ color: "#1b2245" }}>
                  <FaFileExcel style={{ color: "#28a745", fontSize: "1.3rem" }} />
                  Export Shipment Report
                </h5>
                <div
                  style={{ cursor: exportLoader ? "not-allowed" : "pointer" }}
                  onClick={() => !exportLoader && setOpenExportModal(false)}
                >
                  <ClearIcon style={{ color: "red", background: "#eeee", borderRadius: "50%" }} />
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
                    <span className="text-muted" style={{ fontSize: "12px" }}>|</span>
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
                    <label className="form-label small fw-bold">Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={exportStartDate}
                      onChange={(e) => setExportStartDate(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-bold">End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={exportEndDate}
                      onChange={(e) => setExportEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="alert alert-light border p-2 mb-3 small text-muted">
                <div>
                  <strong>Shipment Type:</strong>{" "}
                  <span className="badge bg-primary">
                    {activeTab === "active" ? "Active Shipments" : "Customs Released"}
                  </span>
                </div>
                {searchQuery && (
                  <div className="mt-1">
                    <strong>Search Filter:</strong> "{searchQuery}"
                  </div>
                )}
              </div>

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
                  style={{ backgroundColor: "#198754", borderColor: "#198754" }}
                >
                  <FaFileExcel />
                  {exportLoader ? "Downloading..." : "Download Excel"}
                </button>
              </div>
            </Box>
          </Modal>
          <Modal
            open={isModalOpen2}
            onClose={closeModal2}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              className="warehouse_modal123"
              sx={{
                position: "absolute",
                overflow: "scroll",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                height: 600,
                width: 900,
                bgcolor: "background.paper",
                boxShadow: 24,
                p: 4,
              }}
            >
              <div className="row">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold fs-5 mb-0">
                    Update Shipment Detail / Form
                    {inputdata?.added_by_name && (
                      <span className="badge bg-light text-dark border ms-2 fw-normal" style={{ fontSize: "12px" }}>
                        Added by: <strong>{inputdata.added_by_name}</strong>
                      </span>
                    )}
                  </h5>
                  <div style={{ cursor: "pointer" }}>
                    <ClearIcon onClick={closeModal2} style={{ color: "red", background: "#eeee" }} />
                  </div>
                </div>

                <div className="col-3">
                  <label className="ware_label">Waybill</label>
                  <input
                    type="text"
                    placeholder="Waybill"
                    value={inputdata.waybill || ""}
                    onChange={handleFileChange1}
                    className="mb-3 border ps-2 py-2 rounded w-100"
                    name="waybill"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Freight</label>
                  <select
                    type="text"
                    name="freight"
                    value={inputdata.freight}
                    placeholder="freight"
                    onChange={handleFileChange1}
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  >
                    <option>Select...</option>
                    <option value="Sea">Sea</option>
                    <option value="Air">Air</option>
                    <option value="Road">Road</option>
                  </select>
                </div>
                <div className="col-3">
                  <label className="ware_label">Vessel</label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.vessel}
                    name="vessel"
                    placeholder="vessel"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Carrier</label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.carrier}
                    name="carrier"
                    placeholder="carrier"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
              </div>
              <div className="row"></div>
              <div className="row">
                <div className="col-3">
                  <label className="ware_label">Date of Dispatch</label>
                  <input
                    type="date"
                    onChange={handleFileChange1}
                    name="date_of_dispatch"
                    placeholder="date_of_dispatch"
                    value={formatteddispatch}
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">ETD</label>
                  <input
                    type="date"
                    onChange={handleFileChange1}
                    name="ETD"
                    placeholder="ETD"
                    value={formattedETD}
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">ETA</label>
                  <input
                    type="date"
                    onChange={handleFileChange1}
                    placeholder="ATD"
                    value={formattedATD}
                    name="ATD"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Origin Agent</label>
                  <select
                    className="form-control mb-3 py-2"
                    onChange={handleFileChange1}
                    name="origin_agent"
                    value={inputdata.origin_agent}
                  >
                    <option>Select...</option>
                    <option value="Asia Direct">Asia Direct</option>
                    <option value="Shenzhen Nimbus Shipping">
                      Shenzhen Nimbus Shipping
                    </option>
                    <option value="Shenzhen Portline">
                      Shenzhen Portline
                    </option>
                    <option value="OBD Logistics">OBD Logistics</option>
                  </select>
                </div>
                <div className="col-3">
                  <label className="ware_label">Seal Number </label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.seal}
                    name="seal"
                    placeholder="seal"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-6" />
                <div className="col-3 d-flex align-items-center pt-3">
                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      id="editShipmentTranshipment"
                      aria-checked={Number(inputdata?.is_transhipment) === 1}
                      onClick={() => {
                        const nextVal = Number(inputdata?.is_transhipment) === 1 ? 0 : 1;
                        setData1((prev) => ({
                          ...prev,
                          assign_shipment_id: "",
                          clearance_id: "",
                        }));
                        setInputdata((prev) => ({
                          ...prev,
                          is_transhipment: nextVal,
                          transhipment_des_country_ids: nextVal === 1 ? prev.transhipment_des_country_ids || [] : [],
                        }));
                      }}
                      style={{
                        width: "46px",
                        height: "24px",
                        borderRadius: "999px",
                        padding: "2px",
                        border: "none",
                        backgroundColor: Number(inputdata?.is_transhipment) === 1 ? "#0d6efd" : "#dc3545",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: Number(inputdata?.is_transhipment) === 1 ? "flex-end" : "flex-start",
                        cursor: "pointer",
                        transition: "background-color 0.2s ease",
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "50%",
                          backgroundColor: "#ffffff",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                          display: "block",
                        }}
                      />
                    </button>
                    <label
                      className="ware_label mb-0"
                      htmlFor="editShipmentTranshipment"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        const nextVal = Number(inputdata?.is_transhipment) === 1 ? 0 : 1;
                        setData1((prev) => ({
                          ...prev,
                          assign_shipment_id: "",
                          clearance_id: "",
                        }));
                        setInputdata((prev) => ({
                          ...prev,
                          is_transhipment: nextVal,
                          transhipment_des_country_ids: nextVal === 1 ? prev.transhipment_des_country_ids || [] : [],
                        }));
                      }}
                    >
                      Transhipment{" "}
                      <span
                        style={{
                          color: Number(inputdata?.is_transhipment) === 1 ? "#0d6efd" : "#dc3545",
                          fontWeight: 700,
                        }}
                      >
                        ({Number(inputdata?.is_transhipment) === 1 ? "ON" : "OFF"})
                      </span>
                    </label>
                  </div>
                </div>
                {Number(inputdata?.is_transhipment) === 1 && (
                  <div className="col-12 mb-3">
                    <label className="ware_label">Transhipment Destination Countries</label>
                    <ReactSelect
                      isMulti
                      options={countries.map((c) => ({ value: Number(c.id), label: c.name }))}
                      value={countries
                        .filter((c) => (inputdata?.transhipment_des_country_ids || []).includes(Number(c.id)))
                        .map((c) => ({ value: Number(c.id), label: c.name }))}
                      onChange={(selected) => {
                        setData1((prev) => ({
                          ...prev,
                          assign_shipment_id: "",
                          clearance_id: "",
                        }));
                        setInputdata((prev) => ({
                          ...prev,
                          transhipment_des_country_ids: (selected || []).map((opt) => Number(opt.value)),
                        }));
                      }}
                      placeholder="Select additional destination countries (or leave empty for all)..."
                    />
                  </div>
                )}
              </div>
              <div className="row">
                <div className="col-3">
                  <label className="ware_label">Port of Loading</label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.port_of_loading}
                    name="port_of_loading"
                    placeholder="port_of_loading"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Port of Discharge</label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.port_of_discharge}
                    name="port_of_discharge"
                    placeholder="port_of_discharge"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Destination Agent</label>
                  <select
                    className="mb-3 border ps-2 py-2 rounded w-100"
                    name="destination_agent"
                    onChange={handleFileChange1}
                    value={inputdata.destination_agent}
                  >
                    <option>Select...</option>
                    <option value="DHL">DHL</option>
                    <option value="Fedex">Fedex</option>
                    <option value="SACO CFR">SACO CFR</option>
                    <option value="Contra Consolidations">
                      Contra Consolidations
                    </option>
                    <option value="Afristar">Afristar</option>
                    <option value="Asia Direct - Africa">
                      Asia Direct - Africa
                    </option>
                  </select>
                </div>
                <div className="col-3">
                  <label className="ware_label">Load</label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.load}
                    name="load"
                    placeholder="load"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-3">
                  <label className="ware_label">Release Type</label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.release_type}
                    name="release_type"
                    placeholder="Release Type"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Container number </label>
                  <input
                    type="text"
                    onChange={handleFileChange1}
                    value={inputdata.container}
                    name="container"
                    placeholder="container"
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  />
                </div>
                <div className="col-3">
                  <label className="ware_label">Status</label>
                  <select
                    onChange={handleFileChange1}
                    name="status"
                    value={inputdata?.status}
                    className="mb-3 border ps-2 py-2 rounded w-100"
                  >
                    <option>Select</option>
                    <option value="Goods at origin port">
                      Goods at origin port
                    </option>
                    <option value="Goods are in transit">
                      Goods are in transit
                    </option>
                    <option value="Arrived at destination port">
                      Arrived at destination port
                    </option>
                    <option value="Customs clearing in progress">
                      Customs clearing in progress
                    </option>
                    <option value="Customs Released">
                      Customs Released
                    </option>
                  </select>
                </div>
                <div className="col-3">
                  <label className="ware_label">Destination Country</label>
                  <select
                    className="mb-3 border ps-2 py-2 rounded w-100"
                    name="des_country_id"
                    value={inputdata?.des_country_id}
                    onChange={handleFileChange1}
                  >
                    <option>Select...</option>
                    {countries.map((item, index) => {
                      return (
                        <>
                          <option key={index} value={item.id}>
                            {item.name}
                          </option>
                        </>
                      );
                    })}
                  </select>
                </div>
              </div>
              <div className="row">
                <div className="col-3">
                  <label className="ware_label">Country of Origin</label>
                  <select
                    className="mb-3 border ps-2 py-2 rounded w-100"
                    name="origin_country_id"
                    value={inputdata?.origin_country_id}
                    onChange={handleFileChange1}
                  >
                    <option>Select...</option>
                    {countries.map((item, index) => {
                      return (
                        <>
                          <option key={index} value={item.id}>
                            {item.name}
                          </option>
                        </>
                      );
                    })}
                  </select>
                </div>
              <div className="row mb-3 mt-4">
                  <div className="col-9 mt-3">
                    <h4 className="freight_hd">Document Section</h4>
                    <span class="line"></span>
                  </div>
                  <div className="col-3">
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
                            sx: { backgroundColor: "rgba(0,0,0,0.2)" },
                          },
                        }}
                      >
                        <Box
                          sx={{
                            p: 3,
                            bgcolor: "background.paper",
                            borderRadius: 2,
                            width: 500,
                            mx: "auto",
                            mt: 10,
                          }}
                        >
                          <h2>Upload Documents</h2>
                          <FormControl fullWidth sx={{ mt: 2 }}>
                            <InputLabel id="doc-select-label">
                              Select Document Type
                            </InputLabel>
                            <Select
                              labelId="doc-select-label"
                              onChange={handleSelect}
                            >
                              {docOptions.map((option) => (
                                <MenuItem key={option.id} value={option.id}>
                                  {option.label}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                          <div className="mt-3">
                            {selectedDocs.map((doc, index) => (
                              <div key={index} className="mb-3">
                                <label className="fw-bold">
                                  {doc.name}
                                </label>
                                <input
                                  type="file"
                                  className="form-control"
                                  multiple
                                  accept="image/*,application/pdf"
                                  onChange={(e) =>
                                    handleFileChangefil(e, doc.name)
                                  }
                                />
                              </div>
                            ))}
                          </div>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "flex-end",
                              gap: 2,
                              mt: 3,
                            }}
                          >
                            <Button onClick={handleClose}>Cancel</Button>
                            <Button
                              variant="contained"
                              color="success"
                              onClick={handleSave}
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
                </div>
              </div>
              <div className="row">
                <h5 className="my-3">Assign Shipment</h5>
                <div className="d-flex justify-content-between">
                  <div className="col-4">
                    <p>Assign Shipment</p>
                    <select
                      type="text"
                      placeholder="warehouse name"
                      onChange={handleFileChange12}
                      className="mb-3 border ps-2 py-3 rounded w-100"
                      name="assign_shipment"
                      value={data1.assign_shipment}
                    >
                      <option>Select...</option>
                      <option value="1">Freight / order</option>
                      <option value="2">Groupage / Batch</option>
                      <option value="3">Clearance Order</option>
                    </select>
                  </div>
                  {data1.assign_shipment === "1" ? (
                    <div className="col-4">
                      <label className="ware_label">Freight</label>
                      <select
                        onChange={handleFileChange12}
                        name="assign_shipment_id"
                        className="mb-3 border ps-2 py-3 rounded w-100"
                        value={data1.assign_shipment_id}
                      >
                        <option>Select...</option>
                        {freight1 &&
                          freight1.length > 0 &&
                          freight1.map((item, index) => {
                            return (
                              <>
                                <option key={index} value={item.order_id}>
                                  {item.freight_number} /{" "}
                                  {item.order_number}
                                  {item.destination_country_name ? ` (${item.destination_country_name})` : ""}
                                </option>
                              </>
                            );
                          })}
                      </select>
                    </div>
                  ) : data1.assign_shipment === "2" ? (
                    <div className="col-4">
                      <div className="">
                        <label className="ware_label">Batch</label>
                        <select
                          onChange={handleFileChange12}
                          name="assign_shipment_id"
                          className="mb-3 border ps-2 py-3 rounded w-100"
                          value={data1.assign_shipment_id}
                        >
                          <option>Select...</option>
                          {options &&
                            options.length > 0 &&
                            options.map((item, index) => {
                              return (
                                <>
                                  <option key={index} value={item.batch_id}>
                                    {item.batch_number}
                                    {item.destination_country_name ? ` (${item.destination_country_name})` : ""}
                                  </option>
                                </>
                              );
                            })}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="col-4">
                      <div className="">
                        <label className="ware_label">
                          Clearance Order
                        </label>
                        <select
                          onChange={handleFileChange12}
                          name="clearance_id"
                          className="mb-3 border ps-2 py-3 rounded w-100"
                          value={data1.clearance_id}
                        >
                          <option>Select...</option>
                          {data1222 &&
                            data1222.length > 0 &&
                            data1222.map((item, index) => {
                              return (
                                <>
                                  <option key={index} value={item.id}>
                                    {item.clearance_number}
                                    {(item.destination_country_name || item.port_of_exit_name)
                                      ? ` (${item.destination_country_name || item.port_of_exit_name})`
                                      : ""}
                                  </option>
                                </>
                              );
                            })}
                        </select>
                      </div>
                    </div>
                  )}
                  <div>
                    <button
                      className="mt-4 btn btn-secondary  px-4 py-2 rounded"
                      onClick={addbuttonclick}
                    >
                      Add
                    </button>
                  </div>
                </div>
                <div className="mt-2">
                  <table className="table mt-4 table-striped tableICon">
                    <thead>
                      <tr>
                        <th>Sr.No.</th>
                        <th>Freight / Order No.</th>
                        <th>Client Name</th>
                        <th>HAWB / Tracking</th>
                        <th>Total Weight</th>
                        <th>Total CBM</th>
                        <th>Nature of Goods</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tindexdata
                        ?.filter((item) => !item?.clearance_number)
                        .map((item, index) => (
                          <tr key={item.shipment_details_id}>
                            <td>{index + 1}</td>
                            <td>
                              {item.freight_number} / {item.order_number}
                            </td>
                            <td>{item.client_name}</td>
                            <td>{item.hawb}</td>
                            <td>{item.weight}</td>
                            <td>{item.dimensions}</td>
                            <td>{item.nature_of_goods}</td>
                            <td>
                              <FiTrash2
                                className="action-icon-delete"
                                onClick={() => handleclickdelete(item)}
                              />
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  <table className="table mt-4 table-striped tableICon">
                    <thead>
                      <tr>
                        <th>Sr.No.</th>
                        <th>Clearance Number</th>
                        <th>Client Name</th>
                        <th>Clearing Status</th>
                        <th>Weight</th>
                        <th>Dimension</th>
                        <th>Box</th>
                        <th>Nature of Goods</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tindexdClearance
                        ?.filter((item) => item?.clearance_number)
                        .map((item, index) => (
                          <tr key={item.clearance_id}>
                            <td>{index + 1}</td>
                            <td>{item.clearance_number}</td>
                            <td>{item.client_name}</td>
                            <td>{item.clearing_status}</td>
                            <td>{item.total_weight}</td>
                            <td>{item.total_dimension}</td>
                            <td>{item.total_box}</td>
                            <td>{item.nature_of_goods}</td>
                            <td>
                              <FiTrash2
                                className="action-icon-delete"
                                onClick={() =>
                                  handleclickdeleteClearence(item)
                                }
                              />
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="text-center mt-2">
                {tindexdata.length + tindexdClearance.length === 0 ? (
                  <Button variant="contained" onClick={handlclickposterror}>
                    Update Warehouse
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={apiupdatepost}
                    disabled={updateLoader}
                    sx={{
                      color: "#fff",
                      "&.Mui-disabled": {
                        color: "#fff",
                        opacity: 0.8,
                      },
                    }}
                    startIcon={
                      updateLoader ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : null
                    }
                  >
                    {updateLoader ? "Updating..." : "Update Warehouse"}
                  </Button>
                )}
              </div>
            </Box>
          </Modal>

          <section className="tableMain">
            <div className="container">
              <div className="row table-responsive ">
                <table className="table-striped"></table>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
