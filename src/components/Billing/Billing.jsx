import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import { Modal, Box } from "@mui/material";
import CustomPagination from "../common/CustomPagination";
import { FiX } from "react-icons/fi";
import { useStaffPermissions } from "../../utils/permissions";

const SearchableDropdown = ({ value, options = [], onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = React.useRef(null);

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        const safeOpts = Array.isArray(options) ? options : [];
        const currentOption = safeOpts.find((opt) => String(opt?.id) === String(value));
        if (currentOption) {
          setSearch(String(currentOption.document_number ?? ""));
        } else if (!value || value === "Select") {
          setSearch("");
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value, options]);

  React.useEffect(() => {
    const safeOpts = Array.isArray(options) ? options : [];
    if (!value || value === "Select") {
      setSearch("");
      return;
    }
    const currentOption = safeOpts.find((opt) => String(opt?.id) === String(value));
    if (currentOption) {
      setSearch(String(currentOption.document_number ?? ""));
    } else {
      // If currentOption is not yet in options (e.g. while dropdown data is fetching),
      // ensure search remains a safe string and does not become a raw numeric ID.
      setSearch((prev) => (typeof prev === "string" ? prev : ""));
    }
  }, [value, options]);

  const safeOptions = Array.isArray(options) ? options : [];
  const searchStr = String(search ?? "").trim().toLowerCase();
  const filteredOptions = safeOptions.filter((opt) => {
    const docNum = String(opt?.document_number ?? "").toLowerCase();
    return docNum.includes(searchStr);
  });

  return (
    <div ref={wrapperRef} style={{ position: "relative", minWidth: "120px" }}>
      <input
        type="text"
        className="form-control"
        placeholder={placeholder}
        style={{ height: "30px", padding: "0 6px", fontSize: "14px", width: "100%" }}
        value={String(search ?? "")}
        onChange={(e) => {
          const val = e.target.value;
          setSearch(val);
          setIsOpen(true);
          if (val === "") {
            onChange("");
          }
        }}
        onFocus={() => setIsOpen(true)}
      />
      {isOpen && (
        <ul
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            width: "100%",
            backgroundColor: "#fff",
            border: "1px solid #ccc",
            borderRadius: "4px",
            maxHeight: "200px",
            overflowY: "auto",
            zIndex: 9999,
            padding: 0,
            margin: "2px 0 0 0",
            listStyle: "none",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, idx) => (
              <li
                key={opt?.id ?? idx}
                style={{ padding: "6px 12px", cursor: "pointer", fontSize: "14px" }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setSearch(String(opt?.document_number ?? ""));
                  setIsOpen(false);
                  onChange(opt?.id);
                }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#f8f9fa")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
              >
                {opt?.document_number ?? ""}
              </li>
            ))
          ) : (
            <li style={{ padding: "6px 12px", color: "#999", fontSize: "14px" }}>
              No results
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default function BillingTable() {
  const navigate = useNavigate();
  const { requirePermission } = useStaffPermissions();
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;

  const [tableData, setTableData] = useState([]);
  const [dropdownData, setDropdownData] = useState({});
  const [selectedDueDates, setSelectedDueDates] = useState({});
  const [searchdata, setSearchdata] = useState({
    search: "",
  });
  const [selectedInvoices, setSelectedInvoices] = useState({});
  const [pagenation, setPagenation] = useState({});
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [openAdModal, setOpenAdModal] = useState(false);
  const [adDocumentUrl, setAdDocumentUrl] = useState("");
  const [adPreviewUrl, setAdPreviewUrl] = useState("");
  const [adDocLoading, setAdDocLoading] = useState(false);
  const [modalTitle, setModalTitle] = useState("AD Document");
  const [hasPermission, setHasPermission] = useState(null);

  const buildDocUrl = (docPath) => {
    const raw = String(docPath || "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    const base = String(process.env.REACT_APP_BASE_URLdocument || "").replace(/['"]/g, "").trim().replace(/\/+$/, "");
    const cleanPath = raw.replace(/^\/+/, "");
    return base ? `${base}/${cleanPath}` : raw;
  };

  const openDocumentPreview = async (title, docPath) => {
    const fullUrl = buildDocUrl(docPath);
    if (!fullUrl) return;
    setModalTitle(title);
    setAdDocumentUrl(fullUrl);
    if (adPreviewUrl && adPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(adPreviewUrl);
    }
    setAdPreviewUrl("");
    setOpenAdModal(true);
    setAdDocLoading(true);
    try {
      const resp = await axios.get(fullUrl, { responseType: "blob" });
      const blobUrl = URL.createObjectURL(resp.data);
      setAdPreviewUrl(blobUrl);
    } catch {
      setAdPreviewUrl(fullUrl);
    } finally {
      setAdDocLoading(false);
    }
  };

  const closeDocumentPreview = () => {
    if (adPreviewUrl && adPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(adPreviewUrl);
    }
    setAdPreviewUrl("");
    setOpenAdModal(false);
  };

  const checkPermission = async () => {
    try {
      setLoader(true);
      if (!userid || !usertype) {
        setHasPermission(false);
        return;
      }
      const postdata = {
        staff_id: userid,
        route_url: "/Admin/billing",
        user_type: usertype,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        postdata
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
        getTableData();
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

  const getTableData = async (page, customSearch) => {
    setLoader(true);
    try {
      const pageNum = page == undefined ? currentPage : page;
      const currentSearch = customSearch !== undefined ? customSearch : (searchdata.search || "");
      const searchParam = currentSearch ? `&search=${encodeURIComponent(currentSearch)}` : "";
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}OrderInvoiceList?page=${pageNum}${searchParam}`
      );
      const data = response.data.data || [];
      console.log(response.data);
      setTableData(response.data.data);
      setPagenation(response.data.pagination);
      setLoader(false);
      const uniqueOrderIDs = [...new Set(data.map((item) => item.order_ID))];
      if (uniqueOrderIDs.length > 0) {
        fetchDropdownData(uniqueOrderIDs);
      }
    } catch (error) {
      setLoader(false);
      console.error(
        "Error fetching table data:",
        error.response?.data || error.message
      );
      toast.error(error.response?.data?.message || "Failed to fetch billing list");
    }
  };

  const fetchDropdownData = async (orderIDs) => {
    try {
      setLoader(true);
      const dropdownResponses = await Promise.all(
        orderIDs.map((orderID) =>
          axios.get(`${process.env.REACT_APP_BASE_URL}GetSageInvoiceDropdown`, {
            params: { order_ID: orderID },
          })
        )
      );
      const dropdownResults = {};
      orderIDs.forEach((orderID, index) => {
        dropdownResults[orderID] = dropdownResponses[index].data.data || [];
      });
      setLoader(false);
      setDropdownData(dropdownResults);
    } catch (error) {
      console.error("Error fetching dropdown data:", error.message);
      setLoader(false);
    }
  };

  const handleDropdownChange = (field, value, item, index) => {
    const rowKey = item.invoice_id !== null ? item.invoice_id : `temp-${index}`;
    const updatedInvoice = {
      ...selectedInvoices[rowKey],
      [field]: value,
    };
    setSelectedInvoices((prev) => ({
      ...prev,
      [rowKey]: updatedInvoice,
    }));
    handleInvoiceSelection(item, updatedInvoice, rowKey);
  };

  const handleInvoiceSelection = (item, updatedInvoice, rowKey) => {
    requirePermission("/Admin/edit-invoice-recon", () => {
      const invoiceDetails = {
        invoice_id: item.invoice_id,
        date: item.created_at,
        transaction: updatedInvoice.transaction !== undefined ? updatedInvoice.transaction : item.transaction,
        order_id: item.order_ID,
        client_id: item.client_id,
        sage_invoice_id: updatedInvoice.sage_invoice_id !== undefined ? updatedInvoice.sage_invoice_id : item.sage_invoice_id,
        invoice_amt: item.invoice_amt,
        due_date: updatedInvoice.due_date !== undefined ? updatedInvoice.due_date : selectedDueDates[rowKey],
        payment: item.payment,
        invoice_currency:
          updatedInvoice.invoice_currency !== undefined ? updatedInvoice.invoice_currency : item.invoice_currency,
      };
      sendInvoiceDetails(invoiceDetails);
    });
  };

  const sendInvoiceDetails = async (invoiceDetails) => {
    try {
      setLoader(true);
      await axios.post(
        `${process.env.REACT_APP_BASE_URL}AddInvoiceDetails`,
        invoiceDetails
      );
      getTableData();
      setLoader(false);
      toast.success("Invoice details submitted successfully");
    } catch (error) {
      setLoader(false);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data ||
        error.message ||
        "Unexpected error occurred";
      console.error(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handlePageChange = (page) => {
    console.log(page);
    setCurrentPage(page);
    getTableData(page);
  };

  const totalPage = pagenation.pageSize;
  const startIndex = (currentPage - 1) * pagenation.pageSize;
  const endIndex = startIndex + pagenation.pageSize;
  const currentData = tableData.slice(startIndex, endIndex);
  const handleDueDateChange = (e, item, index) => {
    const rowKey = item.invoice_id !== null ? item.invoice_id : `temp-${index}`;
    const newDate = e.target.value;
    setSelectedDueDates((prev) => ({
      ...prev,
      [rowKey]: newDate,
    }));

    const updatedInvoice = {
      ...selectedInvoices[rowKey],
      invoice_id: item.invoice_id,
      due_date: newDate,
    };
    setSelectedInvoices((prev) => ({
      ...prev,
      [rowKey]: updatedInvoice,
    }));
    handleInvoiceSelection(item, updatedInvoice, rowKey);
  };

  const getAvailableOptions = (item, index) => {
    const rowKey = item.invoice_id !== null ? item.invoice_id : `temp-${index}`;
    const currentRowSageId =
      selectedInvoices[rowKey]?.sage_invoice_id !== undefined
        ? selectedInvoices[rowKey].sage_invoice_id
        : item.sage_invoice_id;

    const otherSelectedSageInvoiceIds = Object.entries(selectedInvoices)
      .filter(([key]) => key !== String(rowKey))
      .map(([, invoice]) => invoice?.sage_invoice_id)
      .filter((id) => id !== undefined && id !== null && id !== "" && id !== "Select");

    const orderOptions = dropdownData[item.order_ID] || [];
    return orderOptions.filter(
      (option) =>
        String(option.id) === String(currentRowSageId) ||
        !otherSelectedSageInvoiceIds.some((id) => String(id) === String(option.id))
    );
  };

  const handlechnage = (e) => {
    const { name, value } = e.target;
    setSearchdata({ ...searchdata, [name]: value });
  };

  const hadleclick = async () => {
    setLoader(true);
    setCurrentPage(1);
    try {
      const searchValue = (searchdata.search || "").trim();
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}OrderInvoiceList?page=1&search=${encodeURIComponent(searchValue)}`
      );

      const data = response.data.data || [];

      console.log(response.data);

      // SET TABLE DATA
      setTableData(data);

      // PAGINATION
      setPagenation(response.data.pagination || {});

      // IF NO DATA
      if (data.length === 0) {
        toast.error("No Data Found");
      }

      // FETCH DROPDOWN DATA
      const uniqueOrderIDs = [
        ...new Set(data.map((item) => item.order_ID)),
      ];

      if (uniqueOrderIDs.length > 0) {
        fetchDropdownData(uniqueOrderIDs);
      }

      setLoader(false);
    } catch (error) {
      setLoader(false);

      console.error(
        "Error fetching table data:",
        error.response?.data || error.message
      );
      toast.error(
        error.response?.data?.message ||
        "Something went wrong"
      );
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
          <div className="container-fluid manageFreight">
            <div className="row">
              <div className="col-12 my-3">
                <h4 className="freight_hd">Invoice List</h4>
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
          <div className="container-fluid manageFreight">
            <div>
              <div className="d-flex justify-content-between align-items-center my-3">
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-primary blueBtn"
                    onClick={() => navigate("/Admin/customer-balance-report")}
                  >
                    Customer Balance
                  </button>
                </div>
                <div className="d-flex searchManageFre align-items-center">
                  <div className="position-relative d-inline-block">
                    <input
                      name="search"
                      placeholder="search..."
                      className="px-2 rounded"
                      value={searchdata.search || ""}
                      onChange={handlechnage}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          hadleclick();
                        }
                      }}
                      style={{ paddingRight: searchdata.search ? "26px" : "8px" }}
                    />
                    {searchdata.search && (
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
                          setSearchdata({ search: "" });
                          setCurrentPage(1);
                          getTableData(1, "");
                        }}
                        title="Clear search"
                        aria-label="Clear search"
                      >
                        <FiX size={15} style={{ strokeWidth: 2.5 }} />
                      </span>
                    )}
                  </div>
                  <button className="mx-2 btn btn-secondary" onClick={hadleclick}>
                    search
                  </button>
                </div>
              </div>
              <div className="card-body">
                <table className="table  table-responsive table-striped">
                  <thead>
                    <tr>
                      <th>Date</th>
                      {/* <th>Invoice Date</th> */}
                      <th>Transaction</th>
                      <th>Shipment Ref</th>
                      <th>Customer</th>
                      <th>Invoice Ref</th>
                      <th>Order Invoice</th>
                      {/* <th>Invoice Amount</th> */}
                      <th>Invoice (AD)</th>
                      <th>Due Date</th>
                      {/* <th>Currency</th> */}
                      <th>Invoice Currency</th>
                      <th>Payment</th>
                      <th>Balance</th>
                      {/* <th>Sum of Final Amount</th> */}
                      <th>Invoice (POP)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData && tableData.length > 0 ? (
                      tableData.map((item, index) => {
                        const rowKey = item.invoice_id !== null ? item.invoice_id : `temp-${index}`;
                        return (
                          <tr key={rowKey}>
                            <td>
                              {new Date(item.date).toLocaleDateString(
                                "en-GB"
                              ) == "01/01/1970"
                                ? "-"
                                : new Date(item.date).toLocaleDateString(
                                  "en-GB"
                                )}
                            </td>
                            {/* <td>{new Date(item.quote_invoice_date).toLocaleDateString(
                              "en-GB"
                            ) == "01/01/1970"
                              ? "-"
                              : new Date(item.quote_invoice_date).toLocaleDateString(
                                "en-GB"
                              )}</td> */}
                            <td>
                              <select
                                value={
                                  (selectedInvoices[rowKey]?.transaction !== undefined
                                    ? selectedInvoices[rowKey].transaction
                                    : item.transaction) ?? "Select"
                                }
                                onChange={(e) =>
                                  handleDropdownChange(
                                    "transaction",
                                    e.target.value,
                                    item,
                                    index
                                  )
                                }
                              >
                                <option value="Select">Select</option>
                                {item.invoice_amt > 0 && (
                                  <>
                                    <option value="Invoice">INV</option>
                                    <option value="Adjustment">
                                      ADJ
                                    </option>
                                  </>
                                )}
                                {item.invoice_amt < 0 && (
                                  <>
                                    <option value="Credit Note">
                                      CRN
                                    </option>
                                    <option value="Write-off">
                                      WO
                                    </option>
                                  </>
                                )}
                              </select>
                            </td>

                            <td>{item.order_number || "N/A"}</td>

                            <td>{item.client_name || "N/A"}</td>

                            <td>
                              <SearchableDropdown
                                options={getAvailableOptions(item, index)}
                                value={
                                  selectedInvoices[rowKey]?.sage_invoice_id !== undefined
                                    ? selectedInvoices[rowKey].sage_invoice_id
                                    : item.sage_invoice_id
                                }
                                placeholder="Select Invoice"
                                onChange={(valueToSet) => {
                                  handleDropdownChange(
                                    "sage_invoice_id",
                                    valueToSet,
                                    item,
                                    index
                                  );
                                }}
                              />
                            </td>

                            <td>{item.reference_no || "-"}</td>
                            {/* <td>{item.invoice_amt || "-"}</td> */}
                            <td className="text-center">
                              {item.freight_invoice_docs && item.freight_invoice_docs.filter((doc) => doc.document_name === "Invoice (AD)").length > 0 ? (
                                item.freight_invoice_docs
                                  .filter((doc) => doc.document_name === "Invoice (AD)")
                                  .map((doc) => (
                                    <i
                                      key={doc.id}
                                      className="fi fi-rr-document mx-1"
                                      style={{ cursor: "pointer", fontSize: "1.2rem", color: "#007bff" }}
                                      title="View AD Document"
                                      onClick={() => openDocumentPreview("Invoice (AD)", doc.document)}
                                    ></i>
                                  ))
                              ) : (
                                "-"
                              )}
                            </td>

                            <td>
                              {item.invoice_id === null ? (
                                ""
                              ) : (
                                <input
                                  type="date"
                                  value={
                                    selectedDueDates[rowKey] ||
                                    (item.due_date
                                      ? new Date(item.due_date)
                                        .toISOString()
                                        .split("T")[0]
                                      : "")
                                  }
                                  onChange={(e) =>
                                    handleDueDateChange(e, item, index)
                                  }
                                />
                              )}
                            </td>
                            {/* <td>
                              {item.invoice_id === null ? (
                                ""
                              ) : (
                                <select
                                  value={
                                    (selectedInvoices[rowKey]?.invoice_currency !== undefined
                                      ? selectedInvoices[rowKey].invoice_currency
                                      : item.invoice_currency) ?? "Select"
                                  }
                                  onChange={(e) =>
                                    handleDropdownChange(
                                      "invoice_currency",
                                      e.target.value,
                                      item,
                                      index
                                    )
                                  }
                                >
                                  <option value="Select">Select</option>
                                  <option value="ZAR">ZAR</option>
                                  <option value="USD">USD</option>
                                  <option value="Euro">Euro</option>
                                  <option value="GBP">GBP</option>
                                  <option value="KWA">KWA</option>
                                </select>
                              )}
                            </td> */}
                            <td>{item.quote_invoice_currency || "-"}</td>
                            <td>{item.payment || "-"}</td>
                            <td>{item.balance || "-"}</td>
                            {/* <td>{item.sumof_finalamount || "-"}</td> */}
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
                                      onClick={() => openDocumentPreview("Invoice (POP)", doc.document)}
                                    ></i>
                                  ))
                              ) : (
                                "-"
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="10" className="text-center">
                          No Data Found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <CustomPagination
                  currentPage={currentPage}
                  totalPages={pagenation.totalPages}
                  onPageChange={(page) => handlePageChange(page)}
                />
              </div>
            </div>
          </div>
          <Modal open={openAdModal} onClose={closeDocumentPreview}>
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
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="mb-0">{modalTitle}</h5>
                <div className="d-flex align-items-center gap-2">
                  {adDocumentUrl && (
                    <a
                      href={adDocumentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      Open in New Tab
                    </a>
                  )}
                  <button
                    onClick={closeDocumentPreview}
                    className="btn btn-danger btn-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
              {adDocLoading ? (
                <div className="d-flex justify-content-center align-items-center flex-grow-1">
                  <div className="spinner-border text-primary" role="status" />
                </div>
              ) : /\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$)/i.test(adDocumentUrl) ? (
                <div className="d-flex justify-content-center align-items-center flex-grow-1 overflow-auto">
                  <img
                    src={adPreviewUrl || adDocumentUrl}
                    alt={modalTitle}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  />
                </div>
              ) : (
                <iframe
                  src={adPreviewUrl || adDocumentUrl}
                  width="100%"
                  height="100%"
                  title="AD Document"
                  style={{ border: "none", flexGrow: 1 }}
                ></iframe>
              )}
            </Box>
          </Modal>

        </div>
      )}
    </>
  );
}