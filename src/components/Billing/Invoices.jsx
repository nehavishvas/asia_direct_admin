import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BsThreeDotsVertical } from "react-icons/bs";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import ViewNewFreightQuoteInvoice from "./ViewNewFreightQuoteInvoice";
import CustomPagination from "../common/CustomPagination";
import { useStaffPermissions } from "../../utils/permissions";

const Invoices = () => {
    const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
    const userid = userdata?.id;
    const usertype = userdata?.user_type;
    const { requirePermission } = useStaffPermissions();

    const [data, setData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [search, setSearch] = useState("");
    const [printItem, setPrintItem] = useState(null);
    const [hasPermission, setHasPermission] = useState(null);
    const [openMenu, setOpenMenu] = useState(null);
    const limit = 10;
    const navigate = useNavigate();
    const location = useLocation();

    const checkPermission = async () => {
        try {
            setLoader(true);
            if (!userid || !usertype) {
                setHasPermission(false);
                return;
            }
            const postdata = {
                staff_id: userid,
                route_url: "/Admin/invoices",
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
        const msg = sessionStorage.getItem("toastMessage");
        if (msg) {
            toast.success(msg);
            sessionStorage.removeItem("toastMessage");
        }
    }, []);

    useEffect(() => {
        if (hasPermission === true) {
            getInvoices(currentPage);
        }
    }, [currentPage, hasPermission]);

    useEffect(() => {
        if (!openMenu) return;
        const handleClose = () => setOpenMenu(null);
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setOpenMenu(null);
        };
        document.addEventListener("click", handleClose);
        window.addEventListener("scroll", handleClose, true);
        window.addEventListener("resize", handleClose);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("click", handleClose);
            window.removeEventListener("scroll", handleClose, true);
            window.removeEventListener("resize", handleClose);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [openMenu]);

    const handleToggleActionMenu = (e, item) => {
        e.stopPropagation();
        if (openMenu && openMenu.item.quote_invoice_id === item.quote_invoice_id) {
            setOpenMenu(null);
            return;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const menuHeight = 230;
        const spaceBelow = window.innerHeight - rect.bottom;
        const openUp = spaceBelow < menuHeight && rect.top > menuHeight;
        setOpenMenu({
            item,
            top: rect.bottom + 4,
            bottom: window.innerHeight - rect.top + 4,
            right: Math.max(8, window.innerWidth - rect.right),
            openUp,
        });
    };

    const getInvoices = async (pageNo = 1) => {
        setLoader(true);
        try {
            const response = await axios.get(
                `${process.env.REACT_APP_BASE_URL}getAllNewFreightQuoteInvoices?page=${pageNo}&limit=${limit}&search=${search}`
            );
            console.log(response.data);
            setData(response.data.data || []);
            setTotalPage(
                response.data.pagination?.totalPages || response.data.pagination?.total_pages || 1
            );
            setCurrentPage(
                response.data.pagination?.currentPage || response.data.pagination?.current_page || 1
            );
            setLoader(false);
        } catch (error) {
            setLoader(false);
            console.error(
                "Error fetching invoices:",
                error.message
            );
            toast.error(error.response?.data?.message || "Failed to fetch invoices list");
        }
    };

    const handleSearch = () => {
        setCurrentPage(1);
        getInvoices(1);
    };

    const handlePageChange = (page) => {
        console.log("Selected Page =>", page);
        setCurrentPage(page);
    };

    const naviagetpage = () => {
        navigate("/Admin/addnewfreightquoteinvoice");
    };

    const deleteInvoice = async (quote_invoice_id) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "Do you want to delete this invoice?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });
        if (result.isConfirmed) {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_BASE_URL}deleteNewFreightQuoteInvoice/${quote_invoice_id}`
                );
                if (response.data.success) {
                    getInvoices(currentPage);
                    Swal.fire({
                        icon: "success",
                        title: "Deleted!",
                        text: "Invoice deleted successfully.",
                        confirmButtonColor: "#3085d6",
                    });
                } else {
                    toast.error(response.data.message || "Failed to delete invoice.");
                }
            } catch (error) {
                console.error(error);
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: error?.response?.data?.message || "Something went wrong!",
                    confirmButtonColor: "#d33",
                });
            }
        }
    };

    const handleCopyInvoice = (item) => {
        navigate("/Admin/addnewfreightquoteinvoice", { state: { copyInvoiceData: item } });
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
                                <h4 className="freight_hd">Invoices</h4>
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
                        <div className="d-flex justify-content-between align-items-center mb-3 manageFreight">
                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => requirePermission("/Admin/add-invoice", naviagetpage)}
                                >
                                    Add Quote Invoice
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => requirePermission("/Admin/customer-invoices-report", () => navigate("/Admin/customer-invoices-report"))}
                                >
                                    Customer Invoices Report
                                </button>
                            </div>
                            <div className="d-flex align-items-center gap-2 searchManageFre">
                                <input
                                    name="search"
                                    value={search}
                                    className="form-control"
                                    placeholder="Search Reference/Customer..."
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            handleSearch();
                                        }
                                    }}
                                />
                                <button className="blueBtn" onClick={handleSearch}>
                                    Search
                                </button>
                            </div>
                        </div>
                        <div className="table-responsive tableResFixed mt-4">
                            <table className="table table-striped tableICon">
                                <thead>
                                    <tr>
                                        <th>Reference</th>
                                        <th>Customer Name</th>
                                        <th>Freight / Order Number</th>
                                        {/* <th>Customer Invoice No.</th> */}
                                        <th>Customer Ref</th>
                                        <th>Inv Date</th>
                                        <th>Country</th>
                                        <th>Currency</th>
                                        <th>Total</th>
                                        <th>Amount Due</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.length > 0 ? (
                                        data.map((item) => {
                                            return (
                                                <tr key={item.quote_invoice_id}>
                                                    <td>{item.reference_no || "-"}</td>
                                                    <td>{item.client_name || "-"}</td>
                                                    <td>
                                                        {[item.freight_number, item.order_number]
                                                            .filter(Boolean)
                                                            .join(" / ") || "-"}
                                                    </td>
                                                    {/* <td>{item.customer_invoice_no || "-"} </td> */}
                                                    <td>{item.customer_ref || "-"}</td>
                                                    <td>
                                                        {item.inv_date || item.inv_date
                                                            ? new Date(item.inv_date || item.inv_date).toLocaleDateString("en-GB")
                                                            : "-"}
                                                    </td>
                                                    <td>{item.invoice_for_country || "-"}</td>
                                                    <td>{item.final_base_currency || "-"}</td>
                                                    <td>{item.sumof_vatincl !== undefined ? item.sumof_vatincl : "0.00"}</td>
                                                    <td>{item.sumof_vatincl !== undefined ? item.sumof_vatincl : "0.00"}</td>
                                                    <td>{item.status || "-"}</td>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="btn btn-link p-1 text-dark border-0 shadow-none"
                                                            style={{ cursor: "pointer" }}
                                                            aria-expanded={openMenu?.item?.quote_invoice_id === item.quote_invoice_id}
                                                            onClick={(e) => handleToggleActionMenu(e, item)}
                                                        >
                                                            <BsThreeDotsVertical />
                                                        </button>
                                                    </td>
                                                </tr>
                                            )
                                        })
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="11"
                                                className="text-center"
                                            >
                                                No Data Found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <CustomPagination
                            currentPage={currentPage}
                            totalPages={totalPage}
                            onPageChange={(page) => handlePageChange(page)}
                        />
                    </div>
                    {openMenu &&
                        createPortal(
                            <ul
                                className="dropdown-menu show shadow"
                                style={{
                                    position: "fixed",
                                    top: openMenu.openUp ? "auto" : `${openMenu.top}px`,
                                    bottom: openMenu.openUp ? `${openMenu.bottom}px` : "auto",
                                    right: `${openMenu.right}px`,
                                    left: "auto",
                                    zIndex: 9999,
                                    margin: 0,
                                    fontSize: "12px",
                                    "--bs-dropdown-font-size": "12px",
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        style={{ fontSize: "12px" }}
                                        onClick={() => {
                                            const target = openMenu.item;
                                            setOpenMenu(null);
                                            requirePermission("/Admin/view-invoice", () => {
                                                navigate("/Admin/viewnewfreightquoteinvoice", { state: { item: target } });
                                            });
                                        }}
                                    >
                                        View
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        style={{ fontSize: "12px" }}
                                        onClick={() => {
                                            const target = openMenu.item;
                                            setOpenMenu(null);
                                            requirePermission("/Admin/print-invoice", () => {
                                                setPrintItem(target);
                                            });
                                        }}
                                    >
                                        Print
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        style={{ fontSize: "12px" }}
                                        onClick={() => {
                                            const target = openMenu.item;
                                            setOpenMenu(null);
                                            requirePermission("/Admin/edit-invoice", () => {
                                                navigate("/Admin/editnewfreightquoteinvoice", { state: { item: target } });
                                            });
                                        }}
                                    >
                                        Edit
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        style={{ fontSize: "12px" }}
                                        onClick={() => {
                                            const target = openMenu.item;
                                            setOpenMenu(null);
                                            requirePermission("/Admin/copy-invoice", () => {
                                                handleCopyInvoice(target);
                                            });
                                        }}
                                    >
                                        Copy
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item text-danger"
                                        style={{ fontSize: "12px" }}
                                        onClick={() => {
                                            const targetId = openMenu.item.quote_invoice_id;
                                            setOpenMenu(null);
                                            requirePermission("/Admin/delete-invoice", () => {
                                                deleteInvoice(targetId);
                                            });
                                        }}
                                    >
                                        Delete
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        style={{ fontSize: "12px" }}
                                        onClick={() => {
                                            setOpenMenu(null);
                                            requirePermission("/Admin/create-supplier-adjust");
                                        }}
                                    >
                                        Create Supplier Adjust
                                    </button>
                                </li>
                            </ul>,
                            document.body
                        )}
                    {printItem && (
                        <ViewNewFreightQuoteInvoice
                            hiddenPrintItem={printItem}
                            onPrintComplete={() => setPrintItem(null)}
                        />
                    )}
                </div>
            )}
        </>
    );
};

export default Invoices;
