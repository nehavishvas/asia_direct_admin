import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Modal, Box } from "@mui/material";
import { BsThreeDotsVertical, BsPlus } from "react-icons/bs";
import { FiTrash2, FiX } from "react-icons/fi";
import Swal from "sweetalert2";
import CustomPagination from "../common/CustomPagination";
import { useStaffPermissions } from "../../utils/permissions";

const pageSize = 10;
export default function Cashbook() {
  const navigate = useNavigate();
  const { requirePermission } = useStaffPermissions();
  const [data, setData] = useState([]);
  const [clients, setClients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [ordersPerRow, setOrdersPerRow] = useState({});
  const [supplierInvoicesPerRow, setSupplierInvoicesPerRow] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [quer, setQuer] = useState({
    search: "",
  });
  const [totalPages, setTotalPages] = useState(1);
  const [loader, setLoader] = useState(true);
  const [openAdModal, setOpenAdModal] = useState(false);
  const [adDocumentUrl, setAdDocumentUrl] = useState("");
  const [modalTitle, setModalTitle] = useState("POP Document");

  // Add/Edit and Split States
  const [openAddEditModal, setOpenAddEditModal] = useState(false);
  const [addEditMode, setAddEditMode] = useState("add"); // "add" or "edit"
  const [cashbookForm, setCashbookForm] = useState({
    cashbook_id: "",
    date: "",
    bank_ref: "",
    description_on_receipt: "",
    receipt: "",
  });

  const [openViewSplitsModal, setOpenViewSplitsModal] = useState(false);
  const [openAddSplitsModal, setOpenAddSplitsModal] = useState(false);
  const [viewSplitsData, setViewSplitsData] = useState([]);
  const [selectedCashbook, setSelectedCashbook] = useState(null);
  const [splitRows, setSplitRows] = useState([]);
  const [openSplitMenuId, setOpenSplitMenuId] = useState(null);
  const userid = JSON.parse(localStorage.getItem("data123"))?.id;
  const usertype = JSON.parse(localStorage.getItem("data123"))?.user_type;
  const [hasPermission, setHasPermission] = useState(null);

  const checkPermission = async () => {
    try {
      setLoader(true);
      if (!userid || !usertype) {
        setHasPermission(false);
        return;
      }
      const postdata = {
        staff_id: userid,
        route_url: "/Admin/cashbook",
        user_type: usertype,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        postdata
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
        getCashbookList(currentPage);
        getClients();
        getSuppliers();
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
      getCashbookList(currentPage);
    }
  }, [currentPage, hasPermission]);

  const mapCashbookRow = (row) => {
    let allocation_type = "Customer";
    if (row.allocation_type) {
      allocation_type =
        String(row.allocation_type).toLowerCase() === "supplier"
          ? "Supplier"
          : "Customer";
    } else if (row.supplier_id && !row.customer_id) {
      allocation_type = "Supplier";
    }
    return {
      ...row,
      allocation_type,
      supplier_id: row.supplier_id || null,
      supplier_invoice_id: row.supplier_invoice_id || null,
      customer_id: row.customer_id || null,
      order_id: row.order_id || null,
    };
  };

  const getCashbookList = async (page, customSearch) => {
    try {
      setLoader(true);
      const pageNum = page == undefined ? currentPage : page;
      const currentSearch = customSearch !== undefined ? customSearch : (quer.search || "");
      const searchParam = currentSearch ? `&search=${encodeURIComponent(currentSearch)}` : "";
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}GetCashbookList?page=${pageNum}${searchParam}`
      );
      const rows = (response.data.data || []).map(mapCashbookRow);
      setData(rows);
      setTotalPages(response.data.pagination.totalPages);
      fetchOrdersForCustomers(rows);
      fetchInvoicesForSuppliers(rows);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch cashbook list");
    } finally {
      setLoader(false);
    }
  };

  const getClients = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}client-list`
      );
      setClients(response.data.data || []);
    } catch (error) {
      console.error("Error fetching clients:", error.message);
    }
  };

  const getSuppliers = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}supplier-list`
      );
      setSuppliers(response.data.data || []);
    } catch (error) {
      console.error("Error fetching suppliers:", error.message);
    }
  };

  const fetchOrdersForCustomers = async (dataList) => {
    const orders = {};
    await Promise.all(
      dataList.map(async (row) => {
        if (row.customer_id) {
          try {
            const response = await axios.get(
              `${process.env.REACT_APP_BASE_URL}OrderInvoiceList?client_id=${row.customer_id}`
            );
            orders[row.id] = response.data.data || [];
          } catch (error) {
            orders[row.id] = [];
          }
        }
      })
    );
    setOrdersPerRow(orders);
  };

  const fetchInvoicesForSuppliers = async (dataList) => {
    const invoices = {};
    await Promise.all(
      dataList.map(async (row) => {
        if (row.supplier_id) {
          try {
            const response = await axios.get(
              `${process.env.REACT_APP_BASE_URL || "http://192.168.1.42:8080/api/"}getSupplierAllInvoice?supplier_id=${row.supplier_id}`
            );
            invoices[row.id] = response.data.data || [];
          } catch (error) {
            invoices[row.id] = [];
          }
        }
      })
    );
    setSupplierInvoicesPerRow((prev) => ({ ...prev, ...invoices }));
  };

  const handleDropdownChange = async (value, rowId, field) => {
    if (field === "customer_id") {
      const selectedCustId = value ? value : null;
      setData((prevData) =>
        prevData.map((row) =>
          row.id === rowId
            ? {
                ...row,
                customer_id: selectedCustId,
                order_id: null,
                supplier_id: null,
                supplier_invoice_id: null,
                allocation_type: "Customer",
              }
            : row
        )
      );
      setSupplierInvoicesPerRow((prev) => ({
        ...prev,
        [rowId]: [],
      }));

      if (selectedCustId) {
        try {
          const response = await axios.get(
            `${process.env.REACT_APP_BASE_URL || "http://192.168.1.42:8080/api/"}OrderInvoiceList?client_id=${selectedCustId}`
          );
          setOrdersPerRow((prev) => ({
            ...prev,
            [rowId]: response.data.data || [],
          }));
        } catch (error) {
          toast.error("Failed to fetch orders.");
        }
      } else {
        setOrdersPerRow((prev) => ({
          ...prev,
          [rowId]: [],
        }));
      }
      return;
    }

    if (field === "supplier_id") {
      const selectedSuppId = value ? value : null;
      setData((prevData) =>
        prevData.map((row) =>
          row.id === rowId
            ? {
                ...row,
                supplier_id: selectedSuppId,
                supplier_invoice_id: null,
                customer_id: null,
                order_id: null,
                allocation_type: selectedSuppId ? "Supplier" : "Customer",
              }
            : row
        )
      );
      setOrdersPerRow((prev) => ({
        ...prev,
        [rowId]: [],
      }));

      if (selectedSuppId) {
        try {
          const response = await axios.get(
            `${process.env.REACT_APP_BASE_URL || "http://192.168.1.42:8080/api/"}getSupplierAllInvoice?supplier_id=${selectedSuppId}`
          );
          setSupplierInvoicesPerRow((prev) => ({
            ...prev,
            [rowId]: response.data.data || [],
          }));
        } catch (error) {
          toast.error("Failed to fetch supplier invoices.");
        }
      } else {
        setSupplierInvoicesPerRow((prev) => ({
          ...prev,
          [rowId]: [],
        }));
      }
      return;
    }

    if (field === "order_ID") {
      const selectedOrderId = value ? value : null;
      setData((prevData) =>
        prevData.map((row) =>
          row.id === rowId ? { ...row, order_id: selectedOrderId } : row
        )
      );

      const currentRow = data.find((row) => row.id === rowId);
      if (!currentRow) return;

      const payload = {
        cashbook_id: rowId,
        customer_id: currentRow.customer_id || null,
        supplier_id: null,
        order_id: selectedOrderId,
        supplier_invoice_id: null,
        allocation_type: "Customer",
        receipt: currentRow.receipt,
      };

      try {
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL || "http://192.168.1.42:8080/api/"}ADDcashbook`,
          payload
        );
        if (response.data.success) {
          getCashbookList(currentPage);
          toast.success("Updated successfully!");
        } else {
          toast.error(response.data.message || "Something went wrong");
        }
      } catch (error) {
        toast.error("Failed to update row.");
      }
      return;
    }

    if (field === "supplier_invoice_id") {
      const selectedInvoiceId = value ? value : null;
      setData((prevData) =>
        prevData.map((row) =>
          row.id === rowId ? { ...row, supplier_invoice_id: selectedInvoiceId } : row
        )
      );

      const currentRow = data.find((row) => row.id === rowId);
      if (!currentRow) return;

      const payload = {
        cashbook_id: rowId,
        customer_id: null,
        supplier_id: currentRow.supplier_id || null,
        order_id: null,
        supplier_invoice_id: selectedInvoiceId,
        allocation_type: "Supplier",
        receipt: currentRow.receipt,
      };

      try {
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL || "http://192.168.1.42:8080/api/"}ADDcashbook`,
          payload
        );
        if (response.data.success) {
          getCashbookList(currentPage);
          toast.success("Updated successfully!");
        } else {
          toast.error(response.data.message || "Something went wrong");
        }
      } catch (error) {
        toast.error("Failed to update row.");
      }
      return;
    }
  };
  const filteredData = data.filter(
    (item) =>
      item?.description_on_receipt
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      item.receipt.toString().includes(searchQuery)
  );
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  const handlelearch = (e) => {
    const { name, value } = e.target;
    setQuer({ ...quer, [name]: value });
  };
  const handlecjh = async () => {
    try {
      setLoader(true);
      setCurrentPage(1);
      const searchValue = (quer.search || "").trim();
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}GetCashbookList?page=1&search=${encodeURIComponent(searchValue)}`
      );
      const rows = (response.data.data || []).map(mapCashbookRow);
      setData(rows);
      setTotalPages(response.data.pagination?.totalPages || 1);
      if (rows.length === 0) {
        toast.error("No Data Found");
      }
      fetchOrdersForCustomers(rows);
      fetchInvoicesForSuppliers(rows);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error fetching data.");
    } finally {
      setLoader(false);
    }
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return "";
      return d.toISOString().split("T")[0];
    } catch (e) {
      return "";
    }
  };

  const handleAddNewClick = () => {
    setAddEditMode("add");
    setCashbookForm({
      cashbook_id: "",
      date: new Date().toISOString().split("T")[0],
      bank_ref: "",
      description_on_receipt: "",
      receipt: "",
    });
    setOpenAddEditModal(true);
  };

  const handleEditClick = (item) => {
    setAddEditMode("edit");
    setCashbookForm({
      cashbook_id: item.id || item.cashbook_id,
      date: formatDateForInput(item.date),
      bank_ref: item.bank_ref || "",
      description_on_receipt: item.description_on_receipt || "",
      receipt: item.receipt || "",
    });
    setOpenAddEditModal(true);
  };

  const handleCopyClick = (item) => {
    setAddEditMode("add");
    setCashbookForm({
      cashbook_id: "",
      date: formatDateForInput(item.date),
      bank_ref: item.bank_ref || "",
      description_on_receipt: (item.description_on_receipt || "") + " (Copy)",
      receipt: item.receipt || "",
    });
    setOpenAddEditModal(true);
  };

  const handleDeleteClick = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this Cashbook?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      try {
        setLoader(true);
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL}deleteCashbookById`,
          { cashbook_id: id }
        );
        if (response.data.success) {
          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: response?.data?.message || "Cashbook Deleted successfully.",
            confirmButtonColor: "#3085d6",
          });
          getCashbookList(currentPage);
        } else {
          toast.error(response.data.message || "Failed to delete cashbook.");
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error?.response?.data?.message || "Something went wrong!",
          confirmButtonColor: "#d33",
        });
      } finally {
        setLoader(false);
      }
    }
  };

  // View splits
  const handleViewSplitsClick = async (item) => {
    setSelectedCashbook(item);
    try {
      setLoader(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getCashbookSplitsByCashbookId`,
        { cashbook_id: item.id }
      );
      if (response.data.success) {
        setViewSplitsData(response.data.data || []);
        setOpenViewSplitsModal(true);
      } else {
        toast.error(response.data.message || "Failed to fetch split details.");
      }
    } catch (error) {
      toast.error("Error fetching split details.");
    } finally {
      setLoader(false);
    }
  };

  // Delete individual split
  const handleDeleteIndividualSplit = async (splitId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this split?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      try {
        setLoader(true);
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL}deleteCashbookSplitById`,
          { split_id: splitId }
        );
        if (response.data.success) {
          toast.success("Split deleted successfully!");
          // Re-fetch splits for the modal
          if (selectedCashbook) {
            const fetchRes = await axios.post(
              `${process.env.REACT_APP_BASE_URL}getCashbookSplitsByCashbookId`,
              { cashbook_id: selectedCashbook.id }
            );
            if (fetchRes.data.success) {
              setViewSplitsData(fetchRes.data.data || []);
            }
          }
          setOpenViewSplitsModal(false);
          getCashbookList(currentPage);
        } else {
          toast.error(response.data.message || "Failed to delete split.");
        }
      } catch (error) {
        toast.error("Error deleting split.");
      } finally {
        setLoader(false);
      }
    }
  };

  // Delete all splits for a cashbook
  const handleDeleteSplitsClick = async (item) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete all splits for this Cashbook?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete all!",
    });
    if (result.isConfirmed) {
      try {
        setLoader(true);
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL}deleteCashbookSplitByCashbookId`,
          { cashbook_id: item.id }
        );
        if (response.data.success) {
          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: response?.data?.message || "All splits deleted successfully.",
            confirmButtonColor: "#3085d6",
          });
          getCashbookList(currentPage);
        } else {
          toast.error(response.data.message || "Failed to delete splits.");
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error?.response?.data?.message || "Something went wrong!",
          confirmButtonColor: "#d33",
        });
      } finally {
        setLoader(false);
      }
    }
  };

  // Add splits click handler
  const handleAddSplitsClick = async (item) => {
    if (!item.customer_id || !item.order_id) {
      toast.error("Please select Shipment Reference and Customer first.");
      return;
    }
    setSelectedCashbook(item);

    // Check if the current row has orders loaded in ordersPerRow
    if (!ordersPerRow[item.id] || ordersPerRow[item.id].length === 0) {
      try {
        setLoader(true);
        const response = await axios.get(
          `${process.env.REACT_APP_BASE_URL}OrderInvoiceList?client_id=${item.customer_id}`
        );
        setOrdersPerRow((prev) => ({
          ...prev,
          [item.id]: response.data.data || [],
        }));
      } catch (error) {
        toast.error("Failed to fetch orders.");
        setLoader(false);
        return;
      }
    }

    try {
      setLoader(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}getCashbookSplitsByCashbookId`,
        { cashbook_id: item.id }
      );
      if (response.data.success && response.data.data && response.data.data.length > 0) {
        // Pre-populate with existing splits
        const mappedRows = response.data.data.map((split) => ({
          order_id: split.order_id,
          allocated_amount: split.allocated_amount,
        }));
        setSplitRows(mappedRows);
      } else {
        // Pre-populate with one empty row
        setSplitRows([{ order_id: "", allocated_amount: "" }]);
      }
      setOpenAddSplitsModal(true);
    } catch (error) {
      toast.error("Error preparing splits form.");
    } finally {
      setLoader(false);
    }
  };

  // Handle split row change
  const handleSplitRowChange = (index, field, value) => {
    setSplitRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  // Add split row
  const handleAddSplitRow = () => {
    const availableOrders = ordersPerRow[selectedCashbook?.id] || [];
    if (splitRows.length >= availableOrders.length) {
      toast.warning("Cannot add more splits than available Shipment References.");
      return;
    }
    setSplitRows((prev) => [...prev, { order_id: "", allocated_amount: "" }]);
  };

  // Remove split row
  const handleRemoveSplitRow = (index) => {
    setSplitRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddEditSubmit = async (e) => {
    e.preventDefault();
    if (!cashbookForm.date || !cashbookForm.receipt) {
      toast.error("Please fill all required fields (Date & Receipt).");
      return;
    }
    const payload = {
      date: cashbookForm.date,
      bank_ref: cashbookForm.bank_ref,
      description_on_receipt: cashbookForm.description_on_receipt,
      receipt: parseFloat(cashbookForm.receipt),
    };
    if (addEditMode === "edit") {
      payload.cashbook_id = cashbookForm.cashbook_id;
    }
    try {
      setLoader(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}addUpdateCashbook`,
        payload
      );
      if (response.data.success) {
        toast.success(
          addEditMode === "edit"
            ? "Cashbook updated successfully!"
            : "Cashbook added successfully!"
        );
        setOpenAddEditModal(false);
        getCashbookList(currentPage);
      } else {
        toast.error(response.data.message || "Failed to save cashbook.");
      }
    } catch (error) {
      toast.error(error?.response?.data.message || "Error saving cashbook.");
    } finally {
      setLoader(false);
    }
  };

  // Submit splits
  const handleSaveSplitsSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCashbook) return;

    if (splitRows.length === 0) {
      toast.error("Please add at least one split entry.");
      return;
    }

    const orderIds = new Set();
    for (let i = 0; i < splitRows.length; i++) {
      const row = splitRows[i];
      if (!row.order_id) {
        toast.error(`Please select a Shipment Reference for Row ${i + 1}.`);
        return;
      }
      const amount = parseFloat(row.allocated_amount);
      if (isNaN(amount) || amount <= 0) {
        toast.error(`Please enter a valid positive amount for Row ${i + 1}.`);
        return;
      }
      if (orderIds.has(row.order_id)) {
        toast.error("Duplicate Shipment References are not allowed.");
        return;
      }
      orderIds.add(row.order_id);
    }

    const payload = {
      cashbook_id: selectedCashbook.id,
      splits: splitRows.map((row) => ({
        order_id: parseInt(row.order_id, 10),
        allocated_amount: parseFloat(row.allocated_amount),
      })),
    };

    try {
      setLoader(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}addUpdateCashbookSplit`,
        payload
      );
      if (response.data.success) {
        toast.success(response.data.message || "Splits saved successfully!");
        setOpenAddSplitsModal(false);
        getCashbookList(currentPage);
      } else {
        toast.error(response.data.message || "Failed to save splits.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error saving splits.");
    } finally {
      setLoader(false);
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
                <h4 className="freight_hd">Cashbook</h4>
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
            <div className="card-body">
              <div className="col-12 d-flex justify-content-between align-items-center manageFreight">
                <button
                  className="btn btn-primary blueBtn"
                  style={{ height: "38px" }}
                  onClick={() => requirePermission("/Admin/cashbook-receipt-report", () => navigate("/Admin/customer-unallocated-report"))}
                >
                  Reciept Report
                </button>
                <div className="d-flex align-items-center searchManageFre">
                  <div className="position-relative d-inline-block mx-2">
                    <input
                      className="py-1 rounded ps-2 pe-4"
                      type="text"
                      name="search"
                      value={quer.search || ""}
                      onChange={handlelearch}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handlecjh();
                        }
                      }}
                      placeholder="Search..."
                      style={{ height: "38px" }}
                    />
                    {quer.search && (
                      <span
                        role="button"
                        className="action-icon position-absolute"
                        style={{
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "transparent",
                          backgroundColor: "transparent",
                          border: "none",
                          color: "#64748b",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "2px",
                          lineHeight: 1,
                          zIndex: 2,
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
                        onClick={() => {
                          setQuer({ search: "" });
                          setCurrentPage(1);
                          getCashbookList(1, "");
                        }}
                        title="Clear search"
                        aria-label="Clear search"
                      >
                        <FiX size={15} style={{ strokeWidth: 2.5 }} />
                      </span>
                    )}
                  </div>
                  <button className="btn btn-secondary" style={{ height: "38px" }} onClick={handlecjh}>
                    Search
                  </button>
                  <button className="btn btn-primary mx-2" style={{ height: "38px" }} onClick={() => requirePermission("/Admin/add-cashbook", handleAddNewClick)}>
                    Add Cashbook
                  </button>
                </div>
              </div>
              <div className="table-responsive mt-2" style={{ minHeight: "380px", paddingBottom: "90px" }}>
                <table className="table table-striped tableICon">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Bank Ref.</th>
                      <th>Description of Receipt</th>
                      <th>Receipt</th>
                      <th>Payment</th>
                      <th>Customer</th>
                      <th>Supplier</th>
                      <th>Shipment Ref</th>
                      <th>Allocated</th>
                      <th>Invoice (POP)</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length > 0 ? (
                      filteredData.map((item, index) => {
                        const isDropup =
                          filteredData.length > 3 &&
                          index >= filteredData.length - 2;
                        return (
                        <tr key={item.id}>
                          <td>
                            {new Date(item.date).toLocaleDateString("en-GB")}
                          </td>
                          <td>{item.bank_ref}</td>
                          <td>{item.description_on_receipt}</td>
                          <td>{item.receipt}</td>
                          <td>{item.payment}</td>
                          <td>
                            <select
                              disabled={Boolean(item.supplier_id)}
                              onChange={(e) =>
                                handleDropdownChange(
                                  e.target.value,
                                  item.id,
                                  "customer_id"
                                )
                              }
                              value={item.customer_id || ""}
                            >
                              <option value="">Select...</option>
                              {clients.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.full_name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              disabled={Boolean(item.customer_id)}
                              onChange={(e) =>
                                handleDropdownChange(
                                  e.target.value,
                                  item.id,
                                  "supplier_id"
                                )
                              }
                              value={item.supplier_id || ""}
                            >
                              <option value="">Select...</option>
                              {suppliers.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            {item.allocation_type === "Supplier" || (!item.customer_id && item.supplier_id) ? (
                              <select
                                disabled={!item.supplier_id}
                                onChange={(e) =>
                                  handleDropdownChange(
                                    e.target.value,
                                    item.id,
                                    "supplier_invoice_id"
                                  )
                                }
                                value={item.supplier_invoice_id || ""}
                              >
                                <option value="">Select...</option>
                                {supplierInvoicesPerRow[item.id]?.map((inv) => {
                                  const invoiceId = inv.supplier_invoice_id !== undefined ? inv.supplier_invoice_id : inv.id;
                                  const refNo = inv.reference_no || inv.supplier_invoice_no || invoiceId;
                                  return (
                                    <option
                                      key={invoiceId}
                                      value={invoiceId}
                                    >
                                      {refNo}
                                    </option>
                                  );
                                })}
                              </select>
                            ) : (
                              <select
                                disabled={!item.customer_id}
                                onChange={(e) =>
                                  handleDropdownChange(
                                    e.target.value,
                                    item.id,
                                    "order_ID"
                                  )
                                }
                                value={item.order_id || ""}
                              >
                                <option value="">Select...</option>
                                {ordersPerRow[item.id]?.map((order) => (
                                  <option
                                    key={order.order_ID}
                                    value={order.order_ID}
                                  >
                                    {order.order_number}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td>{item.order_id || item.supplier_invoice_id ? "YES" : ""}</td>
                          <td className="text-center">
                            {item.freight_pop_docs && item.freight_pop_docs.filter((doc) => doc.document_name === "POP (AD)").length > 0 ? (
                              item.freight_pop_docs
                                .filter((doc) => doc.document_name === "POP (AD)")
                                .map((doc) => (
                                  <i
                                    key={doc.id}
                                    className="fi fi-rr-document mx-1"
                                    style={{ cursor: "pointer", fontSize: "1.2rem", color: "#007bff" }}
                                    title="View POP Document"
                                    onClick={() => {
                                      setModalTitle("Invoice (POP)");
                                      setAdDocumentUrl(`${process.env.REACT_APP_BASE_URLdocument}${doc.document}`);
                                      setOpenAdModal(true);
                                    }}
                                  ></i>
                                ))
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>
                            <div className="d-flex align-items-center justify-content-center gap-2">
                              {/* <button
                                type="button"
                                className="btn btn-sm btn-outline-danger p-1 d-inline-flex align-items-center justify-content-center"
                                style={{ width: "30px", height: "30px", borderRadius: "5px" }}
                                title="Delete Cashbook"
                                onClick={() => handleDeleteClick(item.id)}
                              >
                                <FiTrash2 style={{ fontSize: "15px" }} />
                              </button> */}
                              <div className={isDropup ? "dropup" : "dropdown"}>
                                <div
                                  type="button"
                                  className="d-inline-flex align-items-center justify-content-center p-1 rounded"
                                  style={{ cursor: "pointer", width: "30px", height: "30px" }}
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                  title="More actions"
                                  onClick={() => setOpenSplitMenuId(null)}
                                >
                                  <BsThreeDotsVertical />
                                </div>
                                <ul className="dropdown-menu dropdown-menu-end shadow" style={{ zIndex: 1050 }}>
                                  {openSplitMenuId === item.id ? (
                                    <>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item fw-bold text-secondary"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenSplitMenuId(null);
                                          }}
                                        >
                                          &larr; Back
                                        </button>
                                      </li>
                                      <li>
                                        <hr className="dropdown-divider" />
                                      </li>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={() => handleViewSplitsClick(item)}
                                        >
                                          View
                                        </button>
                                      </li>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item text-danger"
                                          onClick={() => handleDeleteSplitsClick(item)}
                                        >
                                          Delete
                                        </button>
                                      </li>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={() => handleAddSplitsClick(item)}
                                        >
                                          Add
                                        </button>
                                      </li>
                                    </>
                                  ) : (
                                    <>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            requirePermission("/Admin/split-cashbook", () => {
                                              setOpenSplitMenuId(item.id);
                                            });
                                          }}
                                        >
                                          Split
                                        </button>
                                      </li>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={() => requirePermission("/Admin/edit-cashbook", () => handleEditClick(item))}
                                        >
                                          Edit
                                        </button>
                                      </li>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={() => requirePermission("/Admin/copy-cashbook", () => handleCopyClick(item))}
                                        >
                                          Copy
                                        </button>
                                      </li>
                                      <li>
                                        <button
                                          type="button"
                                          className="dropdown-item text-danger"
                                          onClick={() => requirePermission("/Admin/delete-cashbook", () => handleDeleteClick(item.id))}
                                        >
                                          Delete
                                        </button>
                                      </li>
                                    </>
                                  )}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="11" className="text-center">
                          No data available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <CustomPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => handlePageChange(page)}
                />
              </div>
            </div>

            {/* View Document Modal */}
            <Modal open={openAdModal} onClose={() => setOpenAdModal(false)}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "80%",
                  height: "80vh",
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  p: 2,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div className="d-flex justify-content-between mb-2">
                  <h5>{modalTitle}</h5>
                  <button
                    onClick={() => setOpenAdModal(false)}
                    className="btn btn-danger btn-sm"
                  >
                    Close
                  </button>
                </div>
                <iframe
                  src={adDocumentUrl}
                  width="100%"
                  height="100%"
                  title="Document"
                  style={{ border: "none", flexGrow: 1 }}
                ></iframe>
              </Box>
            </Modal>

            {/* Add / Edit Cashbook Modal */}
            <Modal open={openAddEditModal} onClose={() => setOpenAddEditModal(false)}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",

                  overflowY: "auto",
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  borderRadius: "8px",
                }}
              >
                <div className="d-flex justify-content-between mb-4 border-bottom pb-2 modal-header">
                  <h2 id="modal-modal-title" className="m-0">{addEditMode === "edit" ? "Edit Cashbook" : "Add Cashbook"}</h2>
                  <button
                    onClick={() => setOpenAddEditModal(false)}
                    className="btn-close"
                    style={{ border: "none", background: "none", fontSize: "1.5rem", cursor: "pointer" }}
                  >
                    &times;
                  </button>
                </div>
                <form onSubmit={handleAddEditSubmit} className="">
                  <div className="newModalGap noFormaControl">
                    <div className="row">
                      <div className="mb-3 col-md-6">
                        <label className="form-label font-weight-bold">Date <span className="text-danger">*</span></label>
                        <input
                          type="date"
                          className="form-control"
                          value={cashbookForm.date}
                          onChange={(e) => setCashbookForm({ ...cashbookForm, date: e.target.value })}
                          required
                        />
                      </div>
                      <div className="mb-3 col-md-6">
                        <label className="form-label font-weight-bold">Bank Ref.</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. 2026-2342"
                          value={cashbookForm.bank_ref}
                          onChange={(e) => setCashbookForm({ ...cashbookForm, bank_ref: e.target.value })}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label font-weight-bold">Description of Receipt</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Description"
                          value={cashbookForm.description_on_receipt}
                          onChange={(e) => setCashbookForm({ ...cashbookForm, description_on_receipt: e.target.value })}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label font-weight-bold">Receipt <span className="text-danger">*</span></label>
                        <input
                          type="number"
                          step="0.01"
                          className="form-control"
                          placeholder="0.00"
                          value={cashbookForm.receipt}
                          onChange={(e) => setCashbookForm({ ...cashbookForm, receipt: e.target.value })}
                          required
                        />
                      </div>
                      <div className="d-flex gap-2 justify-content-end mt-3">
                        <button
                          type="button"
                          onClick={() => setOpenAddEditModal(false)}
                          className="redBtn"
                        >
                          Cancel
                        </button>
                        <button type="submit" className="blueBtn">
                          Save
                        </button>
                      </div>

                    </div>

                  </div>
                </form>
              </Box>
            </Modal>

            {/* View Splits Modal */}
            <Modal open={openViewSplitsModal} onClose={() => setOpenViewSplitsModal(false)}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "700px",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  p: 4,
                  borderRadius: "12px",
                }}
              >
                <div className="d-flex justify-content-between mb-3 border-bottom pb-2">
                  <h4 className="m-0 text-primary font-weight-bold">View Splits</h4>
                  <button
                    onClick={() => setOpenViewSplitsModal(false)}
                    className="btn-close"
                    style={{ border: "none", background: "none", fontSize: "1.5rem", cursor: "pointer" }}
                  >
                    &times;
                  </button>
                </div>

                {selectedCashbook && (
                  <div className="alert alert-light border d-flex justify-content-between flex-wrap gap-2 mb-4 p-3 rounded">
                    <div><strong>Date:</strong> {new Date(selectedCashbook.date).toLocaleDateString("en-GB")}</div>
                    <div><strong>Bank Ref:</strong> {selectedCashbook.bank_ref || "-"}</div>
                    <div><strong>Total Receipt:</strong> {selectedCashbook.receipt}</div>
                  </div>
                )}

                <div className="table-responsive">
                  <table className="table table-hover table-striped">
                    <thead className="table-dark">
                      <tr>
                        <th>Split ID</th>
                        <th>Order Number</th>
                        <th>Allocated Amount</th>
                        <th>Created At</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewSplitsData.length > 0 ? (
                        viewSplitsData.map((split) => {
                          const orders = ordersPerRow[selectedCashbook?.id] || [];
                          const order = orders.find(o => o.order_ID === split.order_id);
                          const orderDisplay = order ? order.order_number : (split.order_number || split.order_id);
                          return (
                            <tr key={split.split_id}>
                              <td>{split.split_id}</td>
                              <td>{orderDisplay}</td>
                              <td>{split.allocated_amount}</td>
                              <td>{new Date(split.created_at).toLocaleString()}</td>
                              <td className="text-center">
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm p-1 d-inline-flex align-items-center"
                                  onClick={() => handleDeleteIndividualSplit(split.split_id)}
                                  title="Delete Split"
                                >
                                  <FiTrash2 style={{ fontSize: "1.1rem" }} />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center text-muted py-3">
                            No split records found for this cashbook.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex justify-content-end mt-4 pt-2 border-top">
                  <button
                    type="button"
                    onClick={() => setOpenViewSplitsModal(false)}
                    className="btn btn-secondary px-4"
                  >
                    Close
                  </button>
                </div>
              </Box>
            </Modal>

            {/* Add / Update Splits Modal */}
            <Modal open={openAddSplitsModal} onClose={() => setOpenAddSplitsModal(false)}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "650px",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  p: 4,
                  borderRadius: "12px",
                }}
              >
                <div className="d-flex justify-content-between mb-3 border-bottom pb-2">
                  <h4 className="m-0 text-primary font-weight-bold">Manage Splits</h4>
                  <button
                    onClick={() => setOpenAddSplitsModal(false)}
                    className="btn-close"
                    style={{ border: "none", background: "none", fontSize: "1.5rem", cursor: "pointer" }}
                  >
                    &times;
                  </button>
                </div>

                {selectedCashbook && (
                  <div className="alert alert-light border d-flex justify-content-between flex-wrap gap-2 mb-4 p-3 rounded">
                    <div><strong>Date:</strong> {new Date(selectedCashbook.date).toLocaleDateString("en-GB")}</div>
                    <div><strong>Bank Ref:</strong> {selectedCashbook.bank_ref || "-"}</div>
                    <div><strong>Receipt Amount:</strong> {selectedCashbook.receipt}</div>
                  </div>
                )}

                <form onSubmit={handleSaveSplitsSubmit}>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="m-0 font-weight-bold text-secondary">Split Allocations</h5>
                      <button
                        type="button"
                        onClick={handleAddSplitRow}
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                        disabled={splitRows.length >= (ordersPerRow[selectedCashbook?.id]?.length || 0)}
                      >
                        <BsPlus style={{ fontSize: "1.2rem" }} /> Add Split Row
                      </button>
                    </div>

                    <div className="border rounded p-3 bg-light mb-3" style={{ maxHeight: "40vh", overflowY: "auto" }}>
                      {splitRows.map((row, index) => {
                        const availableOrders = ordersPerRow[selectedCashbook?.id] || [];
                        return (
                          <div key={index} className="row g-2 mb-3 align-items-center border-bottom pb-2">
                            <div className="col-md-6">
                              <label className="form-label small text-muted mb-1">Shipment Reference (Order)</label>
                              <select
                                className="form-select form-select-sm"
                                value={row.order_id}
                                onChange={(e) => handleSplitRowChange(index, "order_id", e.target.value)}
                                required
                              >
                                <option value="">Select Order...</option>
                                {availableOrders.map((order) => (
                                  <option key={order.order_ID} value={order.order_ID}>
                                    {order.order_number || `Order ID ${order.order_ID}`}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-md-4">
                              <label className="form-label small text-muted mb-1">Allocated Amount</label>
                              <input
                                type="number"
                                step="0.01"
                                className="form-control form-control-sm"
                                placeholder="0.00"
                                value={row.allocated_amount}
                                onChange={(e) => handleSplitRowChange(index, "allocated_amount", e.target.value)}
                                required
                              />
                            </div>
                            <div className="col-md-2 text-end pt-3">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleRemoveSplitRow(index)}
                                disabled={splitRows.length === 1}
                              >
                                <FiTrash2 />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {selectedCashbook && (
                    <div className="card p-3 mb-4 bg-light border">
                      <div className="d-flex justify-content-between mb-1">
                        <span>Total Receipt Amount:</span>
                        <strong>{selectedCashbook.receipt}</strong>
                      </div>
                      <div className="d-flex justify-content-between mb-1">
                        <span>Total Allocated:</span>
                        <strong className="text-primary">
                          {splitRows.reduce((sum, r) => sum + (parseFloat(r.allocated_amount) || 0), 0).toFixed(2)}
                        </strong>
                      </div>
                      <div className="d-flex justify-content-between border-top pt-1">
                        <span>Remaining Unallocated:</span>
                        <strong className={
                          (parseFloat(selectedCashbook.receipt) - splitRows.reduce((sum, r) => sum + (parseFloat(r.allocated_amount) || 0), 0)) < 0
                            ? "text-danger"
                            : "text-success"
                        }>
                          {(parseFloat(selectedCashbook.receipt) - splitRows.reduce((sum, r) => sum + (parseFloat(r.allocated_amount) || 0), 0)).toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  )}

                  <div className="d-flex justify-content-end mt-4 pt-2 border-top">
                    <button
                      type="button"
                      onClick={() => setOpenAddSplitsModal(false)}
                      className="btn btn-secondary me-2 mx-1"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary px-4">
                      Save Splits
                    </button>
                  </div>
                </form>
              </Box>
            </Modal>

          </div>
        </div>
      )}
    </>
  );
}
