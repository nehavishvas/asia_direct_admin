import { Close } from "@mui/icons-material";
import { Box, Button, Modal } from "@mui/material";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { FiEdit, FiTrash2, FiEye, FiClock, FiCheck, FiFileText } from "react-icons/fi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import CustomPagination from "../components/common/CustomPagination";
const pageSize = 10;
const Query = () => {
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [clientList, setClientList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dataDispute, setDataDispute] = useState("");
  const [modalid, setModalid] = useState(null);
  const [data, setData] = useState({});
  const [totalPage, setTotalPage] = useState(1);
  const [loader, setLoader] = useState(false);
  const [isModalOpen1, setIsModalOpen1] = useState(false);
  const [modalOpendAdd, setModalOpendAdd] = useState(false);
  const [supplierdata, setSupplierdata] = useState([]);
  const [hasPermission, setHasPermission] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [queryDetails, setQueryDetails] = useState(null);

  const checkPermission = async () => {
    try {
      setLoader(true);
      if (!userid || !usertype) {
        setHasPermission(false);
        return;
      }
      const postdata = {
        staff_id: userid,
        route_url: "/Admin/query",
        user_type: usertype,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        postdata
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
      } else {
        setHasPermission(false);
        toast.error("You don't have permission to access this page");
      }
    } catch (error) {
      setHasPermission(false);
      toast.error(error.response?.data?.message || "You don't have permission to access this page");
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    checkPermission();
  }, []);

  useEffect(() => {
    if (hasPermission === true) {
      getclientlistr(currentPage, searchQuery);
    }
  }, [currentPage, searchQuery, hasPermission]);

  const getclientlistr = (page = 1, search = "") => {
    const payload = {
      page: page,
      limit: pageSize,
      search: search,
    };
    setLoader(true);
    axios
      .post(`${process.env.REACT_APP_BASE_URL}getQueries`, payload)
      .then((response) => {
        console.log(response.data.data);
        setLoader(false);
        setTotalPage(response?.data?.totalPages || 1);
        setSupplierdata(response.data.data);
      })
      .catch((error) => {
        console.log(error.response);
        setLoader(false);
        toast.error(error.response?.data?.message || "Failed to fetch queries");
      });
  };
  const handledelete = async (id) => {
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
        const data1 = {
          query_id: id,
        };
        axios
          .post(`${process.env.REACT_APP_BASE_URL}deleteQueries`, data1)
          .then((response) => {
            getclientlistr(currentPage, searchQuery);
            toast.success(response.data.message);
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
  };
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const parseDateParts = (dateStr) => {
    if (!dateStr) return null;
    const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
    if (match) {
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const [, y, m, d, hh, mm] = match;
      const monthName = months[parseInt(m, 10) - 1] || m;
      return { day: d, month: monthName, year: y, hour: hh, minute: mm };
    }
    return null;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const parts = parseDateParts(dateStr);
    if (parts) {
      return `${parts.day} ${parts.month} ${parts.year}`;
    }
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime())
        ? dateStr
        : d.toLocaleDateString("en-GB", {
          timeZone: "UTC",
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    const parts = parseDateParts(dateStr);
    if (parts) {
      return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute}`;
    }
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime())
        ? dateStr
        : d.toLocaleString("en-GB", {
          timeZone: "UTC",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
    } catch {
      return dateStr;
    }
  };

  const getOutcomeBadge = (outcome) => {
    const norm = String(outcome || "").toLowerCase();
    let bg = "#6c757d";
    let color = "#fff";
    if (norm === "resolved") {
      bg = "#28a745";
    } else if (norm === "pending") {
      bg = "#ffc107";
      color = "#212529";
    } else if (norm === "unresolved" || norm === "rejected") {
      bg = "#dc3545";
    } else if (norm.includes("progress") || norm === "under review") {
      bg = "#17a2b8";
    } else if (norm === "awaiting customer") {
      bg = "#fd7e14";
    }
    return (
      <span
        style={{
          backgroundColor: bg,
          color: color,
          padding: "2px 8px",
          borderRadius: "10px",
          fontSize: "11px",
          fontWeight: "600",
          lineHeight: "1.3",
          whiteSpace: "nowrap",
          display: "inline-block",
          textAlign: "center",
        }}
      >
        {outcome || "Pending"}
      </span>
    );
  };

  const handleViewQuery = async (item) => {
    setViewModalOpen(true);
    setViewLoading(true);
    setQueryDetails(null);
    try {
      const payload = item?.id ? { id: item.id } : { Dispute_ID: item?.Dispute_ID };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getQueryDetails`,
        payload
      );
      if (response.data && response.data.success) {
        setQueryDetails(response.data.data);
      } else {
        toast.error(response.data?.message || "Failed to fetch query details");
      }
    } catch (error) {
      console.error("Error fetching query details:", error);
      toast.error(error.response?.data?.message || "Failed to fetch query details");
    } finally {
      setViewLoading(false);
    }
  };

  const closeViewModal = () => {
    setViewModalOpen(false);
    setQueryDetails(null);
  };

  const filteredData = supplierdata.filter((item) => {
    const q = (searchQuery || "").toLowerCase().trim();
    if (!q) return true;
    return (
      item?.name?.toLowerCase()?.includes(q) ||
      item?.Dispute_ID?.toLowerCase()?.includes(q) ||
      item?.query_number?.toString()?.toLowerCase()?.includes(q) ||
      item?.subject?.toLowerCase()?.includes(q) ||
      item?.freight_no?.toLowerCase()?.includes(q)
    );
  });

  const handledit = (id) => {
    const item =
      supplierdata.find((q) => q.id === id) ||
      (queryDetails?.id === id ? queryDetails : null);
    setModalid(id);
    if (item) {
      const defaultStage =
        item.current_stage ||
        (item.outcome === "Pending"
          ? "Lodged"
          : item.outcome === "Closed"
            ? "Resolved"
            : item.outcome) ||
        "";
      setData({
        outcome: item.outcome || "",
        stage: defaultStage,
        resolution: item.resolution || "",
        note: "",
        dispute_id: item.Dispute_ID || item.query_number || `Query #${item.id}`,
      });
    } else {
      setData({
        outcome: "",
        stage: "",
        resolution: "",
        note: "",
        dispute_id: "",
      });
    }
    setIsModalOpen1(true);
  };

  const closeModal1 = () => {
    setIsModalOpen1(false);
  };

  const handlechnage = (e) => {
    const { name, value } = e.target;
    if (name === "outcome") {
      let mappedStage = data.stage;
      if (value === "Pending") mappedStage = "Lodged";
      else if (value === "Under Review") mappedStage = "Under Review";
      else if (value === "In Progress") mappedStage = "In Progress";
      else if (value === "Awaiting Customer") mappedStage = "Awaiting Customer";
      else if (value === "Resolved" || value === "Closed") mappedStage = "Resolved";
      setData({ ...data, outcome: value, stage: mappedStage });
    } else {
      setData({ ...data, [name]: value });
    }
  };

  const handleclickapi = async () => {
    try {
      if (!data.outcome) {
        toast.error("Please select an outcome");
        return;
      }
      const requestData = {
        id: modalid,
        outcome: data.outcome,
        resolution: data.resolution || "",
        stage:
          data.stage ||
          (data.outcome === "Pending"
            ? "Lodged"
            : data.outcome === "Closed"
              ? "Resolved"
              : data.outcome),
        note: data.note || data.resolution || "",
        staff_id: userid,
        updated_by: userid,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}updateQuery`,
        requestData
      );
      if (response.status === 200 && response.data.success) {
        closeModal1();
        toast.success(response.data.message || "Query successfully updated");
        getclientlistr(currentPage, searchQuery);
        if (viewModalOpen && queryDetails?.id === modalid) {
          handleViewQuery({ id: modalid });
        }
      } else {
        console.log(response.data?.message || "Unexpected response");
        toast.error(response.data?.message || "Failed to update query");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error(
        error.response?.data?.message || "Something went wrong, please try again."
      );
    }
  };
  const handleclickopen = () => {
    setModalOpendAdd(true);
  };
  const handleclickclose = () => {
    setModalOpendAdd(false);
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDataDispute({ ...dataDispute, [name]: value });
  };
  useEffect(() => {
    if (!clientSearch) {
      setClientList([]);
      return;
    }
    const delayDebounce = setTimeout(() => {
      fetchClients(clientSearch);
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [clientSearch]);
  const fetchClients = async (searchText) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}client-list`,
        { search: searchText }
      );
      setClientList(response.data.data || []);
      setShowDropdown(true);
    } catch (error) {
      console.log(error);
    }
  };
  const handleclickapi1 = async () => {
    try {
      // Basic validation
      if (
        !dataDispute.name ||
        !dataDispute.subject ||
        !dataDispute.message ||
        !dataDispute.client_id ||
        !dataDispute.nature_of_Heading ||
        !(dataDispute.phone_no || dataDispute.freight_no)
      ) {
        toast.error("Please fill all required fields");
        return;
      }
      const payload = {
        message: dataDispute.message,
        freight_no: dataDispute.freight_no || dataDispute.phone_no || "",
        name: dataDispute.name,
        nature_of_Heading: dataDispute.nature_of_Heading,
        user_id: dataDispute.client_id,
        subject: dataDispute.subject,
        staff_id: userid,
        updated_by: userid,
      };

      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}addQueries`,
        payload
      );

      if (response.data && response.data.success) {
        toast.success(response.data.message || "Query added successfully");
        setModalOpendAdd(false);
        setDataDispute({});
        setClientSearch("");
        setClientList([]);
        getclientlistr(currentPage, searchQuery); // refresh table
      } else {
        toast.error(response.data?.message || "Failed to add query");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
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
                <h4 className="freight_hd">Customer Query</h4>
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

            <div className="row manageFreight">
              <div className="col-md-12">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div className="">
                    <h4 className="freight_hd">Customer Query</h4>
                  </div>
                  <div className="d-flex gap-2 flex-wrap align-items-center searchManageFre">

                    <input
                      className="rounded"
                      type="text"
                      placeholder="Search by name"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                    <div className="">
                      <button className="freight_hd" onClick={handleclickopen}>
                        Add Dispute
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
            <div className="row manageFreight mt-4">
              <div className="col-md-12">
                {loader ? (
                  <div className="loader-container">
                    <div className="loader"></div>
                    <p className="loader-text">Loading...</p>
                  </div>
                ) : (
                  <div className="table-responsive select_customer">
                    <table className="table table-striped tableICon">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Name</th>
                          <th>Subject</th>
                          <th>Message</th>
                          <th>Query Number</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredData &&
                          filteredData.length > 0 &&
                          filteredData.map((item, index) => {
                            return (
                              <tr key={index}>
                                <td>
                                  {formatDate(item.created)}
                                </td>
                                <td>{item.name}</td>
                                <td>{item.subject?.length > 30 ? `${item.subject.substring(0, 30) + "..."}` : item.subject}</td>
                                <td>{item.message?.length > 80 ? `${item.message.substring(0, 80) + "..."}` : item.message}</td>
                                <td>{item.Dispute_ID || item.query_number || "-"}</td>
                                <td style={{ whiteSpace: "nowrap", verticalAlign: "middle" }}>
                                  {getOutcomeBadge(item.outcome)}
                                </td>
                                <td>
                                  <div className="d-flex align-items-center gap-2">
                                    <div
                                      title="View Details & Stages"
                                      style={{ cursor: "pointer" }}
                                      onClick={() => {
                                        handleViewQuery(item);
                                      }}
                                    >
                                      <FiEye
                                        className="action-icon-view"
                                        style={{ color: "#007bff", fontSize: "18px", cursor: "pointer" }}
                                      />
                                    </div>

                                    <div
                                      title="Edit Query"
                                      style={{ cursor: "pointer" }}
                                      onClick={() => {
                                        handledit(item.id);
                                      }}
                                    >
                                      <FiEdit
                                        className="action-icon-edit"
                                        style={{ color: "#1b2245", cursor: "pointer" }}
                                      />
                                    </div>

                                    <div
                                      title="Delete Query"
                                      style={{ cursor: "pointer" }}
                                      onClick={() => {
                                        handledelete(item.id);
                                      }}
                                    >
                                      <FiTrash2
                                        className="action-icon-delete"
                                        style={{ color: "#be191d", cursor: "pointer" }}
                                      />
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}
                <Modal
                  open={modalOpendAdd}
                  onClose={handleclickclose}
                  aria-labelledby="modal-modal-title"
                  aria-describedby="modal-modal-description"
                >
                  <Box
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      width: {
                        xs: "95%", // mobile
                        sm: "80%", // tablet
                        md: "60%", // small laptop
                        lg: "40%", // desktop
                      },
                    }}
                  >
                    <div className="modal-header">
                      <h2 id="modal-modal-title">Dispute Query Details</h2>
                      <button
                        className="btn btn-close"
                        onClick={handleclickclose}
                      >
                        <Close />
                      </button>
                    </div>
                    <div className="newModalGap modal_scroll">
                      <div className="row">
                        <div className="col-md-6 mt-2">
                          <label class="div_label">Search Client*</label>
                          <input
                            type="text"
                            class="box1 form-control mt-0"
                            placeholder="Type client name..."
                            value={clientSearch}
                            onChange={(e) => setClientSearch(e.target.value)}
                            required
                          />
                          {showDropdown && clientList.length > 0 && (
                            <ul
                              className="dropdown-menu show w-100"
                              style={{
                                maxHeight: "200px",
                                overflowY: "auto",
                                position: "absolute",
                                zIndex: 1000,
                              }}
                            >
                              {clientList.map((client) => (
                                <li
                                  key={client.id}
                                  className="dropdown-item"
                                  style={{ cursor: "pointer" }}
                                  onClick={() => {
                                    setDataDispute({
                                      ...dataDispute,
                                      client_id: client.id,
                                      name: client.full_name,
                                    });
                                    setClientSearch(client.full_name);
                                    setShowDropdown(false);
                                  }}
                                >
                                  {client.full_name} ({client.email})
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        <div className="col-md-6 mt-2">
                          <label class="div_label">Subject*</label>
                          <input
                            type="text"
                            name="subject"
                            value={dataDispute.subject || ""}
                            class="box1 form-control mt-0"
                            placeholder="subject"
                            onChange={handleChange}
                            required
                          />
                        </div>
                        <div className="col-md-6 mt-2">
                          <label class="div_label">Nature of Heading*</label>
                          <select
                            name="nature_of_Heading"
                            value={dataDispute.nature_of_Heading || ""}
                            className="form-select mt-0"
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select...</option>
                            <option value="freight estimation">
                              Freight Estimation
                            </option>
                            <option value="accounts">Accounts</option>
                            <option value="warehouse">Warehouse</option>
                            <option value="customs clearing">
                              Customs Clearing
                            </option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div className="col-md-6 mt-2">
                          <label class="div_label">Freight No / Phone No*</label>
                          <input
                            type="text"
                            name="phone_no"
                            value={dataDispute.phone_no || dataDispute.freight_no || ""}
                            class="box1 form-control mt-0"
                            placeholder="e.g. F-20251216003 or Phone no"
                            onChange={handleChange}
                            required
                          />
                        </div>
                        <div className="col-md-12 mt-2">
                          <label class="div_label">Message*</label>
                          <textarea
                            name="message"
                            value={dataDispute.message || ""}
                            class="box1 form-control mt-0"
                            placeholder="message"
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>
                      <div className="d-flex justify-content-center mt-3">
                        <button
                          className="blueBtn"
                          variant="contained"
                          onClick={handleclickapi1}
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </Box>
                </Modal>
                <Modal
                  open={isModalOpen1}
                  onClose={closeModal1}
                  aria-labelledby="edit-modal-title"
                >
                  <Box
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      width: {
                        xs: "95%",
                        sm: "80%",
                        md: "60%",
                        lg: "45%",
                      },
                      maxHeight: "90vh",
                      bgcolor: "#ffffff",
                      borderRadius: "10px",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                      outline: "none",
                    }}
                  >
                    <div
                      className="d-flex justify-content-between align-items-center"
                      style={{
                        padding: "16px 24px",
                        backgroundColor: "#1b2245",
                        color: "#ffffff",
                      }}
                    >
                      <div>
                        <h5 className="m-0 text-white" style={{ fontWeight: 600, fontSize: "1.15rem" }}>
                          Update Dispute & Stage
                        </h5>
                        <span style={{ fontSize: "12px", color: "#cbd5e1" }}>
                          {data.dispute_id ? `Reference: ${data.dispute_id}` : "Save outcome, timeline stage, and notes"}
                        </span>
                      </div>
                      <button
                        className="btn p-0 text-white"
                        onClick={closeModal1}
                        style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
                      >
                        <Close style={{ fill: "#ffffff" }} />
                      </button>
                    </div>

                    <div
                      style={{
                        padding: "20px 24px",
                        overflowY: "auto",
                        maxHeight: "calc(90vh - 130px)",
                      }}
                    >
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="div_label fw-semibold">Outcome*</label>
                          <select
                            name="outcome"
                            value={data.outcome || ""}
                            className="form-select mt-1"
                            onChange={handlechnage}
                            required
                          >
                            <option value="">Select Outcome...</option>
                            <option value="Pending">Pending (Lodged)</option>
                            <option value="Under Review">Under Review</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Awaiting Customer">Awaiting Customer</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                            <option value="Unresolved">Unresolved</option>
                          </select>
                        </div>
                        <div className="col-md-6">
                          <label className="div_label fw-semibold">Timeline Stage</label>
                          <select
                            name="stage"
                            value={data.stage || ""}
                            className="form-select mt-1"
                            onChange={handlechnage}
                          >
                            <option value="">Select Stage...</option>
                            <option value="Lodged">Lodged</option>
                            <option value="Under Review">Under Review</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Awaiting Customer">Awaiting Customer</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <small className="text-muted d-block mt-1" style={{ fontSize: "11px" }}>
                            Auto-syncs from Outcome if not changed
                          </small>
                        </div>
                        <div className="col-md-12">
                          <label className="div_label fw-semibold">Timeline Note</label>
                          <textarea
                            name="note"
                            value={data.note || ""}
                            className="box1 form-control mt-1"
                            placeholder="e.g. Checking the shipment dates with the carrier (will default to resolution if left blank)"
                            onChange={handlechnage}
                            rows="2"
                          />
                        </div>
                        <div className="col-md-12">
                          <label className="div_label fw-semibold">Resolution</label>
                          <textarea
                            name="resolution"
                            value={data.resolution || ""}
                            className="box1 form-control mt-1"
                            placeholder="Resolution details..."
                            onChange={handlechnage}
                            rows="2"
                          />
                        </div>
                      </div>
                    </div>

                    <div
                      className="d-flex justify-content-end align-items-center gap-2"
                      style={{
                        padding: "14px 24px",
                        backgroundColor: "#f8fafc",
                        borderTop: "1px solid #e2e8f0",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={closeModal1}
                        style={{ padding: "6px 18px", fontSize: "14px" }}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="blueBtn"
                        onClick={handleclickapi}
                        style={{ padding: "6px 18px", fontSize: "14px" }}
                      >
                        Update Query
                      </button>
                    </div>
                  </Box>
                </Modal>

                {/* View Query Details & Stages Modal */}
                <Modal
                  open={viewModalOpen}
                  onClose={closeViewModal}
                  aria-labelledby="view-modal-title"
                >
                  <Box
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      width: {
                        xs: "95%",
                        sm: "90%",
                        md: "85%",
                        lg: "75%",
                        xl: "65%",
                      },
                      maxHeight: "92vh",
                      bgcolor: "#ffffff",
                      borderRadius: "10px",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                      outline: "none",
                    }}
                  >
                    {/* Modal Header */}
                    <div
                      className="d-flex justify-content-between align-items-center"
                      style={{
                        padding: "16px 24px",
                        backgroundColor: "#1b2245",
                        color: "#ffffff",
                      }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <FiEye size={22} style={{ color: "#4da3ff" }} />
                        <div>
                          <h5 className="m-0 text-white" style={{ fontWeight: 600, fontSize: "1.15rem" }}>
                            Dispute Query Details & Stages
                          </h5>
                          <span style={{ fontSize: "12px", color: "#cbd5e1" }}>
                            Reference: {queryDetails?.Dispute_ID || queryDetails?.query_number || (queryDetails?.id ? `#${queryDetails.id}` : "-")}
                          </span>
                        </div>
                      </div>
                      <button
                        className="btn p-0 text-white"
                        onClick={closeViewModal}
                        style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
                      >
                        <Close style={{ fill: "#ffffff" }} />
                      </button>
                    </div>

                    {/* Modal Body */}
                    <div
                      style={{
                        padding: "20px 24px",
                        overflowY: "auto",
                        maxHeight: "calc(92vh - 130px)",
                      }}
                    >
                      {viewLoading ? (
                        <div className="d-flex flex-column align-items-center justify-content-center p-5">
                          <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          <p className="mt-3 text-muted" style={{ fontWeight: 500 }}>
                            Fetching dispute stages and timeline...
                          </p>
                        </div>
                      ) : queryDetails ? (
                        <>
                          {/* Dispute Stages Stepper Card */}
                          <div
                            className="p-3 mb-4 rounded"
                            style={{
                              backgroundColor: "#f8fafc",
                              border: "1px solid #e2e8f0",
                            }}
                          >
                            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                              <div className="d-flex align-items-center gap-2">
                                <FiClock style={{ color: "#1b2245" }} />
                                <h6 className="m-0 fw-bold" style={{ color: "#1b2245" }}>
                                  Dispute Resolution Stages
                                </h6>
                              </div>
                              <div className="d-flex align-items-center gap-2">
                                <span className="text-muted small">Current Stage:</span>
                                <span
                                  className="badge"
                                  style={{
                                    backgroundColor: "#1b2245",
                                    color: "#fff",
                                    padding: "6px 12px",
                                    borderRadius: "6px",
                                    fontSize: "12px",
                                    letterSpacing: "0.3px",
                                  }}
                                >
                                  {queryDetails.current_stage || "Lodged"}
                                </span>
                              </div>
                            </div>

                            {/* Stepper Progress */}
                            <div className="position-relative pt-2 pb-2">
                              <div className="d-flex justify-content-between align-items-start position-relative flex-wrap gap-2">
                                {(queryDetails.stages && queryDetails.stages.length > 0
                                  ? queryDetails.stages
                                  : [
                                    { stage: "Lodged", state: "current" },
                                    { stage: "Under Review", state: "upcoming" },
                                    { stage: "In Progress", state: "upcoming" },
                                    { stage: "Awaiting Customer", state: "upcoming" },
                                    { stage: "Resolved", state: "upcoming" },
                                  ]
                                ).map((stg, sIdx, arr) => {
                                  const isCompleted = stg.state === "completed";
                                  const isCurrent = stg.state === "current";

                                  let circleBg = "#e2e8f0";
                                  let circleColor = "#64748b";
                                  let borderStyle = "none";
                                  if (isCompleted) {
                                    circleBg = "#10b981";
                                    circleColor = "#ffffff";
                                  } else if (isCurrent) {
                                    circleBg = "#2563eb";
                                    circleColor = "#ffffff";
                                    borderStyle = "4px solid rgba(37, 99, 235, 0.25)";
                                  }

                                  return (
                                    <div
                                      key={sIdx}
                                      className="d-flex flex-column align-items-center text-center flex-grow-1 position-relative"
                                      style={{ minWidth: "90px" }}
                                    >
                                      {/* Connector line between steps */}
                                      {sIdx < arr.length - 1 && (
                                        <div
                                          style={{
                                            position: "absolute",
                                            top: "19px",
                                            left: "50%",
                                            width: "100%",
                                            height: "3px",
                                            backgroundColor: isCompleted ? "#10b981" : "#e2e8f0",
                                            zIndex: 1,
                                          }}
                                        />
                                      )}
                                      <div
                                        style={{
                                          width: "38px",
                                          height: "38px",
                                          borderRadius: "50%",
                                          backgroundColor: circleBg,
                                          color: circleColor,
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          fontWeight: "bold",
                                          fontSize: "14px",
                                          outline: borderStyle,
                                          transition: "all 0.2s ease-in-out",
                                          zIndex: 2,
                                        }}
                                      >
                                        {isCompleted ? (
                                          <FiCheck size={18} />
                                        ) : isCurrent ? (
                                          <FiClock size={16} />
                                        ) : (
                                          sIdx + 1
                                        )}
                                      </div>
                                      <div
                                        className="mt-2 text-wrap"
                                        style={{
                                          fontWeight: isCurrent ? 700 : isCompleted ? 600 : 500,
                                          fontSize: "12px",
                                          color: isCurrent ? "#2563eb" : isCompleted ? "#10b981" : "#64748b",
                                          maxWidth: "115px",
                                          zIndex: 2,
                                        }}
                                      >
                                        {stg.stage}
                                      </div>
                                      {isCurrent && (
                                        <span
                                          className="badge bg-primary rounded-pill mt-1"
                                          style={{ fontSize: "10px", padding: "2px 8px", zIndex: 2 }}
                                        >
                                          Current
                                        </span>
                                      )}
                                      {stg.reached_at && (
                                        <small
                                          className="text-muted mt-1"
                                          style={{ fontSize: "10px", lineHeight: 1.2, zIndex: 2 }}
                                        >
                                          {formatDateTime(stg.reached_at)}
                                        </small>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Dispute Details & Timeline Row */}
                          <div className="row g-3">
                            {/* Left: Dispute Information */}
                            <div className="col-lg-6 col-12">
                              <div
                                className="p-3 rounded h-100"
                                style={{
                                  backgroundColor: "#ffffff",
                                  border: "1px solid #e2e8f0",
                                }}
                              >
                                <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                                  <h6 className="m-0 fw-bold" style={{ color: "#1b2245" }}>
                                    Dispute Information
                                  </h6>
                                  {getOutcomeBadge(queryDetails.outcome)}
                                </div>

                                <div className="row g-2 mb-3">
                                  <div className="col-sm-6 col-12">
                                    <small className="text-muted d-block">Dispute ID</small>
                                    <span className="fw-semibold" style={{ color: "#1b2245" }}>
                                      {queryDetails.Dispute_ID || queryDetails.query_number || "-"}
                                    </span>
                                  </div>
                                  <div className="col-sm-6 col-12">
                                    <small className="text-muted d-block">Freight Number / Phone No</small>
                                    <span className="fw-semibold">
                                      {queryDetails.freight_no || "N/A"}
                                    </span>
                                  </div>
                                  <div className="col-sm-6 col-12">
                                    <small className="text-muted d-block">Customer Name</small>
                                    <span className="fw-semibold">
                                      {queryDetails.name || "-"}
                                    </span>
                                  </div>
                                  <div className="col-sm-6 col-12">
                                    <small className="text-muted d-block">Customer Email</small>
                                    <span className="fw-semibold">
                                      {queryDetails.email || "-"}
                                    </span>
                                  </div>
                                  <div className="col-sm-6 col-12">
                                    <small className="text-muted d-block">Category / Heading</small>
                                    <span className="badge bg-light text-dark border">
                                      {queryDetails.nature_of_Heading || "-"}
                                    </span>
                                  </div>
                                  <div className="col-sm-6 col-12">
                                    <small className="text-muted d-block">Lodged On</small>
                                    <span className="fw-semibold">
                                      {formatDateTime(queryDetails.created)}
                                    </span>
                                  </div>
                                </div>

                                <div className="mb-3">
                                  <small className="text-muted d-block mb-1 fw-semibold">Subject</small>
                                  <div
                                    className="p-2 rounded"
                                    style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", fontWeight: 500 }}
                                  >
                                    {queryDetails.subject || "-"}
                                  </div>
                                </div>

                                <div className="mb-3">
                                  <small className="text-muted d-block mb-1 fw-semibold">Customer Message</small>
                                  <div
                                    className="p-2 rounded text-secondary"
                                    style={{
                                      backgroundColor: "#f8fafc",
                                      border: "1px solid #e2e8f0",
                                      fontSize: "13px",
                                      whiteSpace: "pre-wrap",
                                      minHeight: "60px",
                                    }}
                                  >
                                    {queryDetails.message || "No message provided."}
                                  </div>
                                </div>

                                {queryDetails.resolution && (
                                  <div>
                                    <small className="text-success d-block mb-1 fw-semibold">Resolution Notes</small>
                                    <div
                                      className="p-2 rounded"
                                      style={{
                                        backgroundColor: "#ecfdf5",
                                        border: "1px solid #a7f3d0",
                                        color: "#065f46",
                                        fontSize: "13px",
                                        whiteSpace: "pre-wrap",
                                      }}
                                    >
                                      {queryDetails.resolution}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right: Resolution Timeline */}
                            <div className="col-lg-6 col-12">
                              <div
                                className="p-3 rounded h-100"
                                style={{
                                  backgroundColor: "#ffffff",
                                  border: "1px solid #e2e8f0",
                                }}
                              >
                                <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                                  <h6 className="m-0 fw-bold" style={{ color: "#1b2245" }}>
                                    Resolution Timeline History
                                  </h6>
                                  <span className="badge bg-secondary" style={{ fontSize: "11px" }}>
                                    {queryDetails.timeline?.length || 0} event(s)
                                  </span>
                                </div>

                                {queryDetails.timeline && queryDetails.timeline.length > 0 ? (
                                  <div className="timeline-container pe-1" style={{ maxHeight: "380px", overflowY: "auto" }}>
                                    {queryDetails.timeline.map((tItem, tIdx) => {
                                      const isLast = tIdx === queryDetails.timeline.length - 1;
                                      return (
                                        <div key={tIdx} className="d-flex position-relative mb-3">
                                          {/* Vertical Connector Line */}
                                          {!isLast && (
                                            <div
                                              style={{
                                                position: "absolute",
                                                left: "14px",
                                                top: "28px",
                                                bottom: "-12px",
                                                width: "2px",
                                                backgroundColor: "#cbd5e1",
                                              }}
                                            />
                                          )}
                                          {/* Dot / Icon */}
                                          <div
                                            style={{
                                              width: "30px",
                                              height: "30px",
                                              borderRadius: "50%",
                                              backgroundColor: "#e0f2fe",
                                              color: "#0284c7",
                                              display: "flex",
                                              alignItems: "center",
                                              justifyContent: "center",
                                              marginRight: "12px",
                                              zIndex: 1,
                                              flexShrink: 0,
                                            }}
                                          >
                                            <FiClock size={14} />
                                          </div>
                                          {/* Timeline Item Content */}
                                          <div
                                            className="flex-grow-1 p-2 rounded"
                                            style={{
                                              backgroundColor: "#f8fafc",
                                              border: "1px solid #e2e8f0",
                                            }}
                                          >
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-1 mb-1">
                                              <span
                                                className="badge"
                                                style={{
                                                  backgroundColor: "#1b2245",
                                                  color: "#fff",
                                                  fontSize: "11px",
                                                }}
                                              >
                                                {tItem.stage || "Stage Update"}
                                              </span>
                                              {tItem.outcome && getOutcomeBadge(tItem.outcome)}
                                            </div>
                                            <div className="text-muted mb-2" style={{ fontSize: "11px" }}>
                                              {formatDateTime(tItem.created_at)}
                                            </div>
                                            {tItem.note && (
                                              <div
                                                className="text-dark p-2 rounded"
                                                style={{
                                                  backgroundColor: "#ffffff",
                                                  border: "1px solid #f1f5f9",
                                                  fontSize: "12.5px",
                                                  whiteSpace: "pre-wrap",
                                                }}
                                              >
                                                {tItem.note}
                                              </div>
                                            )}
                                            {tItem.updated_by && (
                                              <div className="text-muted mt-1 text-end" style={{ fontSize: "11px" }}>
                                                By User #{tItem.updated_by}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="text-center text-muted p-4">
                                    <FiClock size={32} className="mb-2 text-secondary" />
                                    <p className="mb-0 small">No timeline events recorded yet.</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center text-danger p-4">
                          Failed to load dispute details.
                        </div>
                      )}
                    </div>

                    {/* Modal Footer */}
                    <div
                      className="d-flex justify-content-end align-items-center gap-2"
                      style={{
                        padding: "14px 24px",
                        backgroundColor: "#f8fafc",
                        borderTop: "1px solid #e2e8f0",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={closeViewModal}
                        style={{ padding: "6px 18px", fontSize: "14px" }}
                      >
                        Close
                      </button>
                      {queryDetails && (
                        <button
                          type="button"
                          className="blueBtn"
                          onClick={() => {
                            const targetId = queryDetails.id;
                            closeViewModal();
                            handledit(targetId);
                          }}
                          style={{ padding: "6px 18px", fontSize: "14px" }}
                        >
                          Update Status / Resolution
                        </button>
                      )}
                    </div>
                  </Box>
                </Modal>
              </div>
            </div>
            <CustomPagination
              currentPage={currentPage}
              totalPages={totalPage}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      )}
    </>
  );
};
export default Query;
