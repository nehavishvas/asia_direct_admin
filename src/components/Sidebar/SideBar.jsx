import { NavLink, useNavigate } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import { useState, useEffect } from "react";
import { BiRightArrowCircle } from "react-icons/bi";
import { AnimatePresence, motion } from "framer-motion";
import { BiLeftArrowCircle } from "react-icons/bi";
import whiteLogoNew from "../../images/logoWhiteNew.png";
import OtherHousesOutlinedIcon from "@mui/icons-material/OtherHousesOutlined";
import AddLinkIcon from "@mui/icons-material/AddLink";
import ControlPointRoundedIcon from "@mui/icons-material/ControlPointRounded";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import FlightOutlinedIcon from "@mui/icons-material/FlightOutlined";
import SupervisorAccountOutlinedIcon from "@mui/icons-material/SupervisorAccountOutlined";
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PlaylistAddCheckOutlinedIcon from "@mui/icons-material/PlaylistAddCheckOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import PrivacyTipOutlinedIcon from "@mui/icons-material/PrivacyTipOutlined";
import DashboardIcon from '@mui/icons-material/Dashboard';
import MilitaryTechOutlinedIcon from "@mui/icons-material/MilitaryTechOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import DriveFileMoveOutlinedIcon from "@mui/icons-material/DriveFileMoveOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import Groups2OutlinedIcon from "@mui/icons-material/Groups2Outlined";
import PinDropIcon from '@mui/icons-material/PinDrop';
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import FolderIcon from "@mui/icons-material/Folder";
import QrCodeScannerOutlinedIcon from "@mui/icons-material/QrCodeScannerOutlined";
import { Group } from "@mui/icons-material";
import CompanyAddresses from "../../pages/CompanyAddresses";
import { useStaffPermissions, PERMISSION_DENIED_MESSAGE } from "../../utils/permissions";
import { toast } from "react-toastify";

const routes = [
  {
    path: "/Admin/dashboard",
    name: "Dashboard",
    icon: <SpeedOutlinedIcon />,
  },
  {
    path: "",
    name: "Enquiries",
    icon: <AssignmentIndIcon />,
    subRoutes: [
      {
        path: "/Admin/managefreight",
        name: "Freight by Admin",
        icon: <SupervisorAccountOutlinedIcon />,
      },
      {
        path: "/Admin/freight",
        name: "Freight by User",
        icon: <FaUser />,
      },
      {
        path: "/Admin/custom-clearance-order",
        name: "Custom by Admin",
        icon: <SupervisorAccountOutlinedIcon />,
      },
      {
        path: "/Admin/Custom-clearence-byuser",
        name: "Custom by User",
        icon: <FaUser />,
      },
      {
        path: "/Admin/query",
        name: "Dispute",
        icon: <QueryStatsIcon />,
      },
      {
        path: "/Admin/notifications",
        name: "Notifications",
        icon: <NotificationsActiveOutlinedIcon />,
      },
    ],
  },
  {
    path: "",
    name: "Freight Management",
    icon: <FlightOutlinedIcon />,
    subRoutes: [
      {
        path: "/Admin/order",
        name: "Freight Orders",
        icon: <ShoppingCartOutlinedIcon />,
      },
      {
        path: "/Admin/manage-shipment",
        name: "Shipments",
        icon: <PeopleAltOutlinedIcon />,
      },
      {
        path: "/Admin/releasedDashboard",
        name: "Released Dashboard",
        icon: <DashboardIcon />,
      },
      {
        path: "/Admin/calculation-order",
        name: "Clearance Order",
        icon: <ShoppingCartOutlinedIcon />,
      },
    ],
  },
  {
    path: "",
    name: "Accounts",
    icon: <InsertDriveFileIcon />,
    subRoutes: [
      {
        path: "/Admin/quotes",
        name: "Quotes",
        icon: <RequestQuoteIcon />,
      },
      {
        path: "/Admin/invoices",
        name: "Invoices",
        icon: <ReceiptIcon />,
      },
      {
        path: "/Admin/billing",
        name: "Invoice recon",
        icon: <SupervisorAccountOutlinedIcon />,
      },
      {
        path: "/Admin/sageinvoice",
        name: "Sage Customer  Invoices",
        icon: <FaUser />,
      },
      {
        path: "/Admin/cashbook",
        name: "Cashbook",
        icon: <ShoppingCartOutlinedIcon />,
      },
      {
        path: "/Admin/Supplier_Invoice",
        name: "Supplier Invoice",
        icon: <ShoppingCartOutlinedIcon />,
      },
    ],
  },
  {
    path: "",
    name: "Reports",
    icon: <InsertDriveFileIcon />,
    subRoutes: [
      {
        name: "Customer",
        icon: <FolderIcon style={{ color: "#f59e0b" }} />,
        subRoutes: [
          {
            path: "/Admin/customer-balance-report",
            name: "Customer Balance",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/customer-statement-report",
            name: "Customer Statement",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/customer-invoices-report",
            name: "Customer Invoices",
            icon: <ReceiptIcon />,
          },
          {
            path: "/Admin/customer-quotes-report",
            name: "Customer Quotes",
            icon: <RequestQuoteIcon />,
          },
          {
            path: "/Admin/quotes-by-customer-report",
            name: "Quotes By Customer",
            icon: <RequestQuoteIcon />,
          },
          {
            path: "/Admin/quotes-by-rep-report",
            name: "Quotes by Rep.",
            icon: <RequestQuoteIcon />,
          },
          {
            path: "/Admin/customer-unallocated-report",
            name: "Customer Unallocated",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/sage-invoice-report",
            name: "Sage Invoice Report",
            icon: <ReceiptIcon />,
          },
        ],
      },
      {
        name: "Sales",
        icon: <FolderIcon style={{ color: "#f59e0b" }} />,
        subRoutes: [
          {
            path: "/Admin/quote-report-item",
            name: "Quote item Summary",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/sales-by-customer-report",
            name: "Sales by Customer",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/sales-by-customer-summary-report",
            name: "Sales by Customer Summary",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/sales-by-item-report",
            name: "Sales by Item",

            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/sales-by-sales-rep-report",
            name: "Sales by Sales Rep",
            icon: <ShoppingCartOutlinedIcon />,
          },
        ],
      },
      {
        name: "Shipments",
        icon: <FolderIcon style={{ color: "#f59e0b" }} />,
        subRoutes: [
          {
            path: "/Admin/freight-report",
            name: "Freight by Admin Reports",
            icon: <FlightOutlinedIcon />,
          },
          {
            path: "/Admin/freight-admin-by-customer-report",
            name: "Freight by Admin -By Customer Report",
            icon: <FlightOutlinedIcon />,
          },
          {
            path: "/Admin/freight-admin-by-item-report",
            name: "Freight By Admin - Item Report",
            icon: <FlightOutlinedIcon />,
          },
          {
            path: "/Admin/freight-admin-by-sales-rep-report",
            name: "Freight by Admin - Sales Rep Report",
            icon: <FlightOutlinedIcon />,
          },
          {
            path: "/Admin/freight-orders-report",
            name: "Freight Orders Reports",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/freight-orders-by-customer-report",
            name: "Freight Orders - By Customer Report",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/freight-orders-item-report",
            name: "Freight Orders - Item Report",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/freight-orders-sales-rep-report",
            name: "Freight Orders - Sales Rep Report",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/shipments-report",
            name: "Shipment Reports",
            icon: <LocalShippingOutlinedIcon />,
          },
        ],
      },
      {
        name: "Supplier",
        icon: <FolderIcon style={{ color: "#f59e0b" }} />,
        subRoutes: [
          {
            path: "/Admin/supplier-balance-report",
            name: "Supplier Balance",
            icon: <ShoppingCartOutlinedIcon />,
          },
          {
            path: "/Admin/supplier-invoice-report",
            name: "Supplier Invoice",
            icon: <ReceiptIcon />,
          },
        ],
      },
      {
        name: "Warehouse",
        icon: <FolderIcon style={{ color: "#f59e0b" }} />,
        subRoutes: [
          {
            path: "/Admin/warehouse-days-outstanding-report",
            name: "Warehouse Days Outstanding Report",
            icon: <WarehouseOutlinedIcon />,
          },
          {
            path: "/Admin/supplier-warehouse-days-outstanding-report",
            name: "Supplier Warehouse Days Outstanding Report",
            icon: <WarehouseOutlinedIcon />,
          },
        ],
      },
    ],
  },
  {
    path: "",
    name: "Warehouse",
    icon: <WarehouseOutlinedIcon />,
    subRoutes: [
      {
        path: "/Admin/WarehouseOrder",
        name: "Warehouse Order",
        icon: <ShoppingCartOutlinedIcon />,
      },
      {
        path: "/Admin/SupplierWarehouse",
        name: "Supplier Warehouse Order",
        icon: <ShoppingCartOutlinedIcon />,
      },
      {
        path: "/Admin/Batches",
        name: "Batches",
        icon: <MilitaryTechOutlinedIcon />,
      },
      {
        path: "/Admin/manage-collection",
        name: "Collection",
        icon: <LanguageOutlinedIcon />
      },
      {
        path: "/Admin/manage-delivery",
        name: "Delivery",
        icon: <LocalShippingOutlinedIcon />
      },
    ],
  },
  {
    path: "",
    name: "Scanning & Tracking Orders",
    icon: <QrCodeScannerOutlinedIcon />,
    subRoutes: [
      {
        path: "/Admin/shipment-barcode",
        name: "Shipment & Barcode",
        icon: <LocalShippingOutlinedIcon />,
      },
    ],
  },
  {
    path: "",
    name: "Imports ",
    icon: <FileUploadOutlinedIcon />,
    subRoutes: [
      {
        path: "/Admin/oploadfile",
        name: "Excel",
        icon: <DriveFileMoveOutlinedIcon />,
      },
    ],
  },
  {
    path: "",
    name: "User Management ",
    icon: <PeopleAltOutlinedIcon />,
    subRoutes: [
      {
        path: "/Admin/manage-customer",
        name: "Manage Customers",
        icon: <PeopleAltOutlinedIcon />,
      },
      {
        path: "/Admin/manage-supplier",
        name: "Manage Suppliers",
        icon: <LocalShippingOutlinedIcon />,
      },
      // {
      //   path: "/Admin/supplier-users",
      //   name: "Supplier Users",
      //   icon: <SupervisorAccountOutlinedIcon />,
      // },
      {
        path: "/Admin/manage-staff",
        name: "Manage Staff",
        icon: <Groups2OutlinedIcon />,
      },
      {
        path: "/Admin/company-address",
        name: "Company Address",
        icon: <PinDropIcon />,
      }
    ],
  },
  {
    path: "",
    name: "Facilities Management",
    icon: <PeopleAltOutlinedIcon />,
    subRoutes: [
      {
        path: "/Admin/Warehouse",
        name: "Warehouse",
        icon: <OtherHousesOutlinedIcon />,
      },
       
      {
        path: "/Admin/Customesclearingagent",
        name: "Customs Clearing Agent",
        icon: <LocalShippingOutlinedIcon />,
      },
      {
        path: "/Admin/freightForeward",
        name: "Freight Forwarder",
        icon: <Groups2OutlinedIcon />,
      },
      {
        path: "/Admin/groupageWarehouse",
        name: "Groupage Handler",
        icon: <Groups2OutlinedIcon />,
      },
      {
        path: "/Admin/RoadTransporter",
        name: "Road Transport",
        icon: <Groups2OutlinedIcon />,
      },
      {
        path: "/Admin/supplier-companies",
        name: "Supplier Companies",
        icon: <OtherHousesOutlinedIcon />,
      },
    ],
  },
  {
    path: "/Admin/TaskManagerstaff",
    name: "Task Manager",
    icon: <LanguageOutlinedIcon />,
  },
  {
    path: "/Admin/ClientKPIModule",
    name: "Client KPI Module",
    icon: <LanguageOutlinedIcon />,
  }
];
const userControlRoutes = {
  path: "",
  name: "User Control",
  icon: <SecurityOutlinedIcon />,
  subRoutes: [
    {
      path: "/Admin/taskmanager",
      name: "Task Manager",
      icon: <LanguageOutlinedIcon />,
    }
    , {
      path: "/Admin/contactus",
      name: "Contact Us",
      icon: <OtherHousesOutlinedIcon />,
    },
    {
      path: "/Admin/countryoforigin",
      name: "Country Of Origin",
      icon: <LanguageOutlinedIcon />,
    },
    {
      path: "/Admin/link",
      name: "Add Links",
      icon: <AddLinkIcon />,
    },
    {
      path: "/Admin/term-conditions",
      name: "Terms and Conditions",
      icon: <DescriptionOutlinedIcon />,
    },
    {
      path: "/Admin/privacy-policy",
      name: "Privacy Policy",
      icon: <PrivacyTipOutlinedIcon />,
    },
  ],
};
const SideBar = ({ children, isMobileDrawer = false, onCloseMobile }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [openSubDropdown, setOpenSubDropdown] = useState({});
  const usertype = JSON.parse(localStorage.getItem("data123") || "{}")?.user_type;
  const { canAccessRoute, permissionsLoaded, isAdmin } = useStaffPermissions();

  const filterSidebarItems = (items) => {
    if (!Array.isArray(items)) return [];
    return items.reduce((acc, item) => {
      if (item.path === "/Admin/TaskManagerstaff") {
        if (String(usertype) !== "1") acc.push(item);
        return acc;
      }
      if (Array.isArray(item.subRoutes) && item.subRoutes.length > 0) {
        const visibleSubRoutes = filterSidebarItems(item.subRoutes);
        if (visibleSubRoutes.length > 0) {
          acc.push({ ...item, subRoutes: visibleSubRoutes });
        }
        return acc;
      }
      acc.push(item);
      return acc;
    }, []);
  };

  let filteredRoutes = filterSidebarItems(routes);

  // Keep User Control visible for both admin and staff; gated on click/route
  filteredRoutes.push(userControlRoutes);

  useEffect(() => {
    if (isMobileDrawer) return;
    const savedState = localStorage.getItem("sidebarOpen");
    if (savedState !== null) {
      setIsOpen(savedState === "true");
    }
  }, [isMobileDrawer]);

  useEffect(() => {
    if (isMobileDrawer) return;
    localStorage.setItem("sidebarOpen", isOpen);
    if (!isOpen) {
      setOpenDropdown(null);
      setOpenSubDropdown({});
    }
  }, [isOpen, isMobileDrawer]);

  const toggle = () => setIsOpen(!isOpen);

  // When in mobile drawer, effectively always open so all labels and submenus show
  const effectiveIsOpen = isMobileDrawer ? true : isOpen;

  const handleNavClick = (e, routePath) => {
    if (!isAdmin && (!permissionsLoaded || !canAccessRoute(routePath))) {
      e.preventDefault();
      toast.error(PERMISSION_DENIED_MESSAGE);
      return;
    }
    if (isMobileDrawer && onCloseMobile) {
      onCloseMobile();
    }
  };

  const showAnimation = {
    hidden: {
      width: 0,
      opacity: 0,
      transition: {
        duration: 0.3,
      },
    },
    show: {
      opacity: 1,
      width: "auto",
      transition: {
        duration: 0.3,
      },
    },
  };

  const handleDropdownToggle = (index) => {
    setOpenDropdown((prevIndex) => (prevIndex === index ? null : index));
  };

  const renderRoutes = () => (
    filteredRoutes.map((route, index) => {
      if (route.subRoutes) {
        return (
          <div key={index}>
            <div
              className="link dropdown-header"
              style={{ cursor: "pointer" }}
              onClick={() => handleDropdownToggle(index)}
            >
              <div className="icon ">{route.icon}</div>
              <AnimatePresence>
                {effectiveIsOpen && (
                  <motion.div
                    variants={showAnimation}
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    className="link_text d-flex justify-content-between align-items-center"
                  >
                    <span>{route.name}</span>
                    {openDropdown === index ? (
                      <ExpandLessIcon />
                    ) : (
                      <ExpandMoreIcon />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {openDropdown === index && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                className="sub_routes"
              >
                {route.subRoutes.map((subRoute, subIndex) => {
                  if (subRoute.subRoutes) {
                    const isSubOpen = !!openSubDropdown[subRoute.name];
                    return (
                      <div key={subIndex} className="nested-sub-route-container">
                        <div
                          className="link dropdown-header ps-2"
                          style={{ cursor: "pointer" }}
                          onClick={() => setOpenSubDropdown(prev => ({ ...prev, [subRoute.name]: !prev[subRoute.name] }))}
                        >
                          <div className="icon ms-3">{subRoute.icon}</div>
                          {effectiveIsOpen && (
                            <div className="link_text1 d-flex justify-content-between align-items-center flex-grow-1 pe-2 ms-2">
                              <span style={{ fontSize: "14px" }}>{subRoute.name}</span>
                              {isSubOpen ? <ExpandLessIcon style={{ fontSize: "16px" }} /> : <ExpandMoreIcon style={{ fontSize: "16px" }} />}
                            </div>
                          )}
                        </div>
                        {isSubOpen && effectiveIsOpen && (
                          <div className="nested-sub-routes">
                            {subRoute.subRoutes.map((nestedRoute, nestedIndex) => (
                              <NavLink
                                to={nestedRoute.path}
                                key={nestedIndex}
                                className={({ isActive }) =>
                                  isActive ? "link active" : "link"
                                }
                                style={{ cursor: "pointer" }}
                                onClick={(e) => handleNavClick(e, nestedRoute.path)}
                              >
                                <div className="icon ms-4">{nestedRoute.icon}</div>
                                {effectiveIsOpen && (
                                  <div className="link_text1 ms-2" style={{ fontSize: "13px" }}>{nestedRoute.name}</div>
                                )}
                              </NavLink>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return (
                    <NavLink
                      to={subRoute.path}
                      key={subIndex}
                      className={({ isActive }) =>
                        isActive ? "link active" : "link"
                      }
                      style={{ cursor: "pointer" }}
                      onClick={(e) => handleNavClick(e, subRoute.path)}
                    >
                      <div className="icon ms-4">{subRoute.icon}</div>
                      {effectiveIsOpen && (
                        <div className="link_text1 ">{subRoute.name}</div>
                      )}
                    </NavLink>
                  );
                })}
              </motion.div>
            )}
          </div>
        );
      }
      return (
        <NavLink
          to={route.path}
          key={index}
          className={({ isActive }) =>
            isActive ? "link active" : "link"
          }
          onClick={(e) => handleNavClick(e, route.path)}
        >
          <div className="icon">{route.icon}</div>
          <AnimatePresence>
            {effectiveIsOpen && (
              <motion.div
                variants={showAnimation}
                initial="hidden"
                animate="show"
                exit="hidden"
                className="link_text"
              >
                {route.name}
              </motion.div>
            )}
          </AnimatePresence>
        </NavLink>
      );
    })
  );

  if (isMobileDrawer) {
    return (
      <div className="sidebar is-mobile-drawer" style={{ width: "270px" }}>
        <div className="top_section" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
          <div className="logo">
            <img
              src={whiteLogoNew}
              alt="Logo"
              style={{ width: "135px" }}
            />
          </div>
          {onCloseMobile && (
            <button
              type="button"
              className="mobDrawerCloseBtn"
              onClick={onCloseMobile}
              aria-label="Close menu"
              style={{
                background: "rgba(255, 255, 255, 0.15)",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                cursor: "pointer",
                padding: 0
              }}
            >
              <i className="fa fa-times" style={{ fontSize: "16px" }} aria-hidden="true"></i>
            </button>
          )}
        </div>
        <div className="text-center mt-2">
          <div>
            <button
              className="search"
              style={{
                cursor: "pointer",
                padding: "10px 20px",
                borderRadius: "8px",
                width: "90%",
                margin: "10px auto",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
              }}
              onClick={() => {
                handleNavClick();
                navigate("/Admin/Addfreight");
              }}
            >
              <span>
                <ControlPointRoundedIcon />
              </span>
              <p className="addF mb-0 ms-2" style={{ cursor: "pointer" }}>
                Add Freight
              </p>
            </button>
          </div>
        </div>
        <section className="routes">
          {renderRoutes()}
        </section>
      </div>
    );
  }

  return (
    <div className="main-container sideBarpageMain">
      <div style={{ overflow: "hidden" }}>
        <motion.div
          animate={{
            width: isOpen ? "250px" : "65px",
            transition: {
              duration: 0.5,
              type: "spring",
              damping: 10,
            },
          }}
          className={`sidebar`}
        >
          <div className="top_section" style={{ justifyContent: isOpen ? "space-between" : "center", padding: isOpen ? "5px" : "15px 0" }}>
            <AnimatePresence>
              {isOpen && (
                <motion.h1
                  variants={showAnimation}
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  className="logo"
                >
                  <img
                    src={whiteLogoNew}
                    alt="this is image"
                    style={{ width: "150px" }}
                  />
                </motion.h1>
              )}
            </AnimatePresence>
            {
              isOpen ? (<div className="bars" style={{ borderRadius: "20px" }}>
                <BiLeftArrowCircle
                  onClick={toggle}
                  style={{ fontSize: "2rem", cursor: "pointer" }}
                />
              </div>) : (<BiRightArrowCircle size={30} onClick={toggle} style={{ cursor: "pointer" }} />)
            }
          </div>
          <div className="text-center mt-5 mt-md-0">
            <div>
              <button
                className="search"
                style={{
                  cursor: "pointer",
                  padding: isOpen ? "10px 20px" : "10px",
                  borderRadius: isOpen ? "8px" : "50%",
                  width: isOpen ? "90%" : "45px",
                  height: isOpen ? "auto" : "45px",
                  margin: "10px auto",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center"
                }}
                onClick={() => {
                  navigate("/Admin/Addfreight");
                }}
              >
                <span>
                  <ControlPointRoundedIcon />
                </span>
                <AnimatePresence>
                  {isOpen && (
                    <motion.p
                      key="add-freight-label"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      className="addF mb-0 ms-2"
                      style={{ cursor: "pointer", whiteSpace: "nowrap" }}
                    >
                      Add Freight
                    </motion.p>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
          <section className="routes">
            {renderRoutes()}
          </section>
        </motion.div>

      </div>

      <motion.div
        animate={{
          width: isOpen ? "calc(100% - 250px)" : "calc(100% - 65px)",
          transition: {
            duration: 0.5,
            type: "spring",
            damping: 10,
          },
        }}
        className={`main_div`}
      >
        <main>{children}</main>
      </motion.div>


    </div>
  );
};
export default SideBar;