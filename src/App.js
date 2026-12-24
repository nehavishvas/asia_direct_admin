import React, { useState, useEffect, Suspense, lazy } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Countryoforigin from "./pages/Countryoforigin";
import UserFreight from "./pages/UserFreight";
import MAnageFreightDetails from "./MAnageFreightDetails";
import Listshippingestimate from "./pages/Listshippingestimate";
import Downloadurl from "./pages/Downloadurl";
import OrderDetails from "./pages/OrderDetails";
import AddressUpdate from "./pages/AddressUpdate";
import Updateaddress from "./pages/Updateaddress";
import UpdateDelivery from "./pages/UpdateDelivery";
import Trackorder from "./pages/Trackorder";
import CustomebyUserap from "./pages/CustomebyUser";
import CustomCalculate from "./pages/CustomCalculate";
import ClearenceDtails from "./pages/ClearenceDtails";
import MAnagecustomerDetails from "./pages/MAnagecustomerDetails";
import Chat from "./pages/Chat";
import Clearencedetails from "./pages/Clearencedetails";
import CMS from "./pages/CMS";
import Forgottenpassword from "./components/forgotpassword/Forgottenpassword";
import Conformpass from "./components/forgotpassword/Conformpass";
import CalculationPages from "./pages/CalculationPages";
import Shippingestimmateclearnece from "./pages/Shippingestimmateclearnece";
import Warehosue from "./components/Warehouse/Warehosue";
import ShippingaddfreightEstimate from "./components/shipping estimate/ShippingEstimate";
import ShippingEstimate2 from "./components/shipping estimate/ShippingEstimate2";
import ShippingCalcclient from "./components/shipping estimate/ShippingCalcclient";
import Batches from "./pages/Batches";
import BatchesOrder from "./pages/BatchesOrder";
import BatchReport from "./pages/BatchReport";
import CustomCalculationpage from "./pages/CustomCalculationpage";
import Claeanepdf from "./pages/Claeanepdf";
import ClearanceOrder from "./pages/ClearanceOrder";
import Waybill from "./bill/Waybill";
import OrderDetailspage from "./pages/OrderDetailspage";
import Letterofauthority from "./pages/Letterofauthority";
import Billofladding from "./pages/Billofladding";
import WarehouseOrder from "./components/Warehouse/WarehouseOrder";
import WarehouseDaysOutstandingReport from "./components/Warehouse/WarehouseDaysOutstandingReport";
import SupplierWarehouseDaysOutstandingReport from "./components/Warehouse/SupplierWarehouseDaysOutstandingReport";
import Batchdetails from "./pages/Batchdetails";
import { MyContext1 } from "./Context/MyContext";
import Freightbyuserdetail from "./pages/Freightbyuserdetail";
import OrderDetailspagemain from "./pages/OrderDetailspagemain";
import WarehouseDetails from "./pages/WarehouseDetails";
import BatchorderDetails from "./pages/BatchorderDetails";
import Excel from "./components/Excel";
import Testingwork from "./components/Testuing/Testingwork";
import Query from "./pages/Query";
import Customeclearingbill from "./bill/Customeclearingbill";
import MAnageshipments from "./components/shipment/MAnageshipments";
import Addshipment from "./components/shipment/Addshipment";
import Billing from "./components/Billing/Billing";
import Billpdf from "./components/Billing/Billpdf";
import Cashbook from "./components/Billing/Cashbook";
import Sageinvoices from "./components/Billing/Sageinvoices";
import Shipmentdeailspage from "./components/shipment/Shipmentdeailspage";
import "./App.css";
import TrackBatch from "./pages/TrackBatch";
import ReleasedDashboadrs from "./components/Billing/ReleasedDashboadrs";
import Downloadprdf from "./pages/Downloadprdf";
import AddBatch from "./pages/AddBatch";
import BookingInstruction from "./pages/BookingInstruction";
import Notificatonandstorage from "./components/notificationAndStorage/Notificatonandstorage";
import Viewdocument from "./pages/Viewdocument";
import ManageRoles from "./components/ManageRoles";
import Userpermission from "./pages/Userpermission";
import { MyContext2 } from "./Context/Permissioncontext";
import StaffDetails from "./pages/StaffDetails";
import Googledrive from "./components/Sidebar/Googledrive";
import Uploadimgae from "./components/Sidebar/Uploadimgae";
import Clearancedetails from "./pages/Clearancedetails";
import Editpdfclearance from "./pages/Editpdfclearance";
import ViewDetails from "./pages/ViewDetails";
import Editclearenceuser from "./pages/Editclearenceuser";
import BookingInsForm from "./pages/BookingInsForm";
import Clearenceorderdetailspage from "./pages/Clearenceorderdetailspage";
import Contactus from "./components/Warehouse/Contactus";
import SupplierEstimation from "./pages/SupplierEstimation";
import Supplierestimationview from "./pages/Supplierestimationview";
import Taskmanager from "./pages/Taskmanager";
import Chat11 from "./pages/Chat11";
import SocketTest from "./pages/Chat11";
import ChatTest from "./pages/Chat11";
import QuotationInFreight from "./pages/QuotationInFreight";
import CustomesClearingAgent from "./components/Facilities Management/CustomesClearingAgent";
import RoadTransporter from "./components/Facilities Management/RoadTransporter";
import FreightForewarder from "./components/Facilities Management/FreightForewarder";
import GroupageWarehouse from "./components/Facilities Management/GroupageWarehouse";
import Downlaodestimate from "./components/shipping estimate/Downloadestimate";
import Dashboard1 from "./components/KPI/Dashboard";
import DownloadEstimation from "./pages/DownloadEstimation";
import QuotationInFreightCostumer from "./components/Chatting/QuotationInFreightCostumer";
import SupplierWarehouse from "./components/Warehouse/SupplierWarehouse";
import User from "./components/Chatting/User";
import USerEstimateQuote from "./components/shipping estimate/USerEstimateQuote";
import SupplierChat from "./pages/SupplierChat";
import Warehouseview from "./components/Warehouse/Warehouseview";
import Supplierwarhousproduct from "./pages/Supplierwarhousproduct";
import TaskManagerstaff from "./pages/TaskManagerstaff";
import TaskDetails from "./pages/TaskDetails";
import Profilesection from "./pages/Profilesection";
import ClientKpiModule from "./pages/ClientKpiModule";
import KPIgetdatauser from "./pages/KPIgetdatauser";
import SupplierSageInvoice from "./components/Billing/SupplierSageInvoice";
import Addsupplierinvoice from "./components/Billing/Addsupplierinvoice";
import Editsupplierinvoice from "./components/Billing/Editsupplierinvoiceedit";
import Editsupplierinvoiceedit from "./components/Billing/Editsupplierinvoiceedit";
import Viewsupplierinvoice from "./components/Billing/Viewsupplierinvoice";
import Loader from "./Loader";
import ManageCollectionDelivery from "./ManageCollectionDelivery";
import Invoices from "./components/Billing/Invoices";
import Quotes from "./components/Billing/Quotes";
import AddQuotesInvoice from "./components/Billing/AddQuotesInvoice";
import EditQuotesInvoice from "./components/Billing/EditQuotesInvoice";
import ViewQuotesInvoice from "./components/Billing/ViewQuotesInvoice";
import CustomerQuotesReport from "./components/Billing/CustomerQuotesReport";
import QuotesByCustomerReport from "./components/Billing/QuotesByCustomerReport";
import QuotesBySalesRepReport from "./components/Billing/QuotesBySalesRepReport";
import QuoteItemReport from "./components/Billing/QuoteItemReport";
import QuoteReportItem from "./components/Billing/QuoteReportItem";
import SalesByCustomerReport from "./components/Billing/SalesByCustomerReport";
import SalesByCustomerSummaryReport from "./components/Billing/SalesByCustomerSummaryReport";
import SalesByItemReport from "./components/Billing/SalesByItemReport";
import SalesBySalesRepReport from "./components/Billing/SalesBySalesRepReport";
import SupplierBalancesReport from "./components/Billing/SupplierBalancesReport";
import SupplierInvoicesReport from "./components/Billing/SupplierInvoicesReport";
import CustomerInvoicesReport from "./components/Billing/CustomerInvoicesReport";
import SageInvoiceReport from "./components/Billing/SageInvoiceReport";
import CustomerBalancesReport from "./components/Billing/CustomerBalancesReport";
import CustomerStatementReport from "./components/Billing/CustomerStatementReport";
import CustomerUnallocatedReport from "./components/Billing/CustomerUnallocatedReport";
import FreightReport from "./components/Billing/FreightReport";
import FreightAdminByCustomerReport from "./components/Billing/FreightAdminByCustomerReport";
import FreightAdminByItemReport from "./components/Billing/FreightAdminByItemReport";
import FreightAdminBySalesRepReport from "./components/Billing/FreightAdminBySalesRepReport";
import FreightOrdersReport from "./components/Billing/FreightOrdersReport";
import ShipmentsReport from "./components/Billing/ShipmentsReport";
import AddNewFreightQuoteInvoice from "./components/Billing/AddNewFreightQuoteInvoice";
import EditNewFreightQuoteInvoice from "./components/Billing/EditNewFreightQuoteInvoice";
import ViewNewFreightQuoteInvoice from "./components/Billing/ViewNewFreightQuoteInvoice";
import DownloadNewFreightQuoteInvoice from "./components/Billing/DownloadNewFreightQuoteInvoice";
import CompanyAddresses from "./pages/CompanyAddresses";
import ShipmentBarcode from "./pages/ShipmentBarcode";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Users = lazy(() => import("./pages/Users"));
const Messages = lazy(() => import("./pages/Messages"));
const FileManager = lazy(() => import("./pages/FileManager"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Order = lazy(() => import("./pages/Order"));
const Saved = lazy(() => import("./pages/Saved"));
const Setting = lazy(() => import("./pages/Setting"));
const ManageCustomer = lazy(() => import("./pages/ManageCustomer"));
const SupplierUsers = lazy(() => import("./pages/SupplierUsers"));
const SupplierCompanies = lazy(() => import("./pages/SupplierCompanies"));
const ManageStaff = lazy(() => import("./pages/ManageStaff"));
const ManageSupplier = lazy(() => import("./pages/ManageSupplier"));
const Notification = lazy(() => import("./pages/Notification"));
const CustomClearaceOrder = lazy(() => import("./pages/CustomClearaceOrder"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermConditions = lazy(() => import("./pages/TermConditions"));
const Login = lazy(() => import("./components/Login/Login"));
const Admin = lazy(() => import("./Admin"));
const Addfreight = lazy(() => import("./components/Addfreight/Addfright"));
const Profile = lazy(() => import("./components/profile/Profile"));
const Managefreight = lazy(() => import("./Managefreight"));
const Changepassword = lazy(() => import("./pages/Changepassword"));
const Uniovwersalpage = lazy(() => import("./components/Uniovwersalpage"));
// const ManageCollectionDelivery = lazy(() => import("./ManageCollectionDelivery"));

export default function App() {
  const [text, setText] = useState("");
  const [permission, setPermission] = useState("");
  console.log("23-12-26", "18:10 PM");

  useEffect(() => {
    const handleDropdownClick = (event) => {
      const toggleEl = event.target.closest('[data-bs-toggle="dropdown"]');
      if (toggleEl && window.bootstrap) {
        event.preventDefault();
        const dropdown = window.bootstrap.Dropdown.getOrCreateInstance(toggleEl);
        dropdown.toggle();
      }
    };

    document.addEventListener("click", handleDropdownClick);
    return () => {
      document.removeEventListener("click", handleDropdownClick);
    };
  }, []);

  return (
    <MyContext1.Provider value={{ text, setText }}>
      <MyContext2.Provider value={{ permission, setPermission }}>
        <Router basename="Admin">
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route
                path="/forgoten-password"
                element={<Forgottenpassword />}
              />
              <Route path="/conform-passs" element={<Conformpass />} />
              <Route path="Admin" element={<Admin />}>
                <Route index path="/Admin/dashboard" element={<Dashboard />} />
                <Route index path="/Admin/users" element={<Users />} />
                <Route index path="/Admin/messages" element={<Messages />} />
                <Route
                  index
                  path="/Admin/file-manager"
                  element={<FileManager />}
                />
                <Route index path="/Admin/analytics" element={<Analytics />} />
                <Route
                  index
                  path="/Admin/OrderDetails"
                  element={<OrderDetailspage />}
                />
                <Route index path="/Admin/waybill" element={<Waybill />} />
                <Route index path="/Admin/billing" element={<Billing />} />
                <Route index path="/Admin/invoices" element={<Invoices />} />
                <Route path="/Admin/quotes" element={<Quotes />} />
                <Route path="/Admin/addquotesinvoice" element={<AddQuotesInvoice />} />
                <Route path="/Admin/customer-quotes-report" element={<CustomerQuotesReport />} />
                <Route path="/Admin/quotes-by-customer-report" element={<QuotesByCustomerReport />} />
                <Route path="/Admin/quotes-by-rep-report" element={<QuotesBySalesRepReport />} />
                <Route path="/Admin/quotes-by-sales-rep-report" element={<QuotesBySalesRepReport />} />
                <Route path="/Admin/quote-item-report" element={<QuoteItemReport />} />
                <Route path="/Admin/quote-report-item" element={<QuoteReportItem />} />
                <Route path="/Admin/sales-by-customer-report" element={<SalesByCustomerReport />} />
                <Route path="/Admin/sales-by-customer-summary-report" element={<SalesByCustomerSummaryReport />} />
                <Route path="/Admin/sales-by-item-report" element={<SalesByItemReport />} />
                <Route path="/Admin/sales-by-sales-rep-report" element={<SalesBySalesRepReport />} />
                <Route path="/Admin/supplier-balance-report" element={<SupplierBalancesReport />} />
                <Route path="/Admin/supplier-invoice-report" element={<SupplierInvoicesReport />} />
                <Route path="/Admin/customer-invoices-report" element={<CustomerInvoicesReport />} />
                <Route path="/Admin/sage-invoice-report" element={<SageInvoiceReport />} />
                <Route path="/Admin/customer-balance-report" element={<CustomerBalancesReport />} />
                <Route path="/Admin/customer-statement-report" element={<CustomerStatementReport />} />
                <Route path="/Admin/customer-unallocated-report" element={<CustomerUnallocatedReport />} />
                <Route path="/Admin/freight-report" element={<FreightReport />} />
                <Route path="/Admin/freight-admin-by-customer-report" element={<FreightAdminByCustomerReport />} />
                <Route path="/Admin/freight-admin-by-item-report" element={<FreightAdminByItemReport />} />
                <Route path="/Admin/freight-by-admin-item-report" element={<FreightAdminByItemReport />} />
                <Route path="/Admin/freight-orders-item-report" element={<FreightAdminByItemReport />} />
                <Route path="/Admin/freight-admin-by-sales-rep-report" element={<FreightAdminBySalesRepReport />} />
                <Route path="/Admin/freight-by-admin-sales-rep-report" element={<FreightAdminBySalesRepReport />} />
                <Route path="/Admin/freight-orders-report" element={<FreightOrdersReport />} />
                <Route path="/Admin/freight-orders-by-customer-report" element={<FreightAdminByCustomerReport />} />
                <Route path="/Admin/freight-orders-customer-report" element={<FreightAdminByCustomerReport />} />
                <Route path="/Admin/freight-orders-sales-rep-report" element={<FreightAdminBySalesRepReport />} />
                <Route path="/Admin/freight-orders-by-sales-rep-report" element={<FreightAdminBySalesRepReport />} />
                <Route path="/Admin/shipments-report" element={<ShipmentsReport />} />
                <Route path="/Admin/editquotesinvoice" element={<EditQuotesInvoice />} />
                <Route path="/Admin/viewquotesinvoice" element={<ViewQuotesInvoice />} />
                <Route path="/Admin/addnewfreightquoteinvoice" element={<AddNewFreightQuoteInvoice />} />
                <Route path="/Admin/editnewfreightquoteinvoice" element={<EditNewFreightQuoteInvoice />} />
                <Route path="/Admin/viewnewfreightquoteinvoice" element={<ViewNewFreightQuoteInvoice />} />
                <Route path="/Admin/DownloadNewFreightQuoteInvoice" element={<DownloadNewFreightQuoteInvoice />} />
                <Route
                  index
                  path="/Admin/sageinvoice"
                  element={<Sageinvoices />}
                />
                <Route
                  index
                  path="/Admin/addsupplierinvoice"
                  element={<Addsupplierinvoice />}
                />
                <Route index path="/Admin/cashbook" element={<Cashbook />} />
                <Route index path="/Admin/Profilesection" element={<Profilesection />} />
                <Route
                  index
                  path="/Admin/billofladding"
                  element={<Billofladding />}
                />
                <Route index path="/Admin/messages" element={<Messages />} />
                <Route index path="/Admin/user" element={<User />} />
                <Route index path="/Admin/analytics" element={<Analytics />} />
                <Route index path="/Admin/SupplierEstimation" element={<SupplierEstimation />} />
                <Route
                  index
                  path="/Admin/file-manager"
                  element={<FileManager />}
                />
                <Route index path="/Admin/oploadfile" element={<Excel />} />
                <Route index path="/Admin/order" element={<Order />} />
                <Route
                  index
                  path="/Admin/downlaodpdf"
                  element={<Downloadprdf />}
                />
                <Route index path="/Admin/saved" element={<Saved />} />
                <Route index path="/Admin/Warehouse" element={<Warehosue />} />
                <Route index path="/Admin/warehouse-view" element={<Warehouseview />} />
                <Route index path="/Admin/task/:id" element={<TaskDetails />} />
                <Route
                  index
                  path="/Admin/customesClearings"
                  element={<Customeclearingbill />}
                />
                <Route
                  index
                  path="/Admin/WarehouseOrder"
                  element={<WarehouseOrder />}
                />
                <Route
                  path="/Admin/warehouse-days-outstanding-report"
                  element={<WarehouseDaysOutstandingReport />}
                />
                <Route
                  index
                  path="/Admin/SupplierWarehouse"
                  element={<SupplierWarehouse />}
                />
                <Route
                  path="/Admin/supplier-warehouse-days-outstanding-report"
                  element={<SupplierWarehouseDaysOutstandingReport />}
                />
                <Route
                  index
                  path="/Admin/AdminclearenceDetails"
                  element={<Clearenceorderdetailspage />}
                />
                <Route
                  index
                  path="/Admin/google_drive"
                  element={<Googledrive />}
                />
                <Route index path="/Admin/settings" element={<Setting />} />
                <Route
                  index
                  path="/Admin/Notificaionstorage"
                  element={<Notificatonandstorage />}
                />
                <Route
                  index
                  path="/Admin/KPIDashboard"
                  element={<Dashboard1 />}
                />
                <Route
                  index
                  path="/Admin/ClientKPIModule"
                  element={<ClientKpiModule />}
                />
                <Route
                  index
                  path="/Admin/manage-customer"
                  element={<ManageCustomer />}
                />
                <Route
                  index
                  path="/Admin/supplier-users"
                  element={<SupplierUsers />}
                />
                <Route
                  index
                  path="/Admin/supplier-companies"
                  element={<SupplierCompanies />}
                />
                <Route
                  index
                  path="/Admin/manage-staff"
                  element={<ManageStaff />}
                />
                <Route
                  index
                  path="/Admin/company-address"
                  element={<CompanyAddresses />}
                />
                <Route
                  index
                  path="/Admin/chat"
                  element={<ChatTest />}
                />
                <Route
                  index
                  path="/Admin/staff-details"
                  element={<StaffDetails />}
                />
                <Route
                  index
                  path="/Admin/KPIgetdatauser"
                  element={<KPIgetdatauser />}
                />
                <Route
                  index
                  path="/Admin/manage-roles"
                  element={<ManageRoles />}
                />
                <Route
                  index
                  path="/Admin/viewdocument/:id"
                  element={<Viewdocument />}
                />
                <Route
                  index
                  path="/Admin/Customesclearingagent"
                  element={<CustomesClearingAgent />}
                />
                <Route
                  index
                  path="/Admin/RoadTransporter"
                  element={<RoadTransporter />}
                />
                <Route
                  index
                  path="/Admin/freightForeward"
                  element={<FreightForewarder />}
                />
                <Route
                  index
                  path="/Admin/groupageWarehouse"
                  element={<GroupageWarehouse />}
                />
                <Route index path="/Admin/query" element={<Query />} />
                <Route
                  index
                  path="/Admin/manage-supplier"
                  element={<ManageSupplier />}
                />
                <Route
                  index
                  path="/Admin/taskmanager"
                  element={<Taskmanager />}
                />
                <Route
                  index
                  path="/Admin/releasedDashboard"
                  element={<ReleasedDashboadrs />}
                />
                <Route
                  index
                  path="/Admin/notifications"
                  element={<Notification />}
                />
                <Route
                  index
                  path="/Admin/custom-clearance-order"
                  element={<CustomClearaceOrder />}
                />
                <Route
                  index
                  path="/Admin/term-conditions"
                  element={<TermConditions />}
                />
                <Route
                  index
                  path="/Admin/privacy-policy"
                  element={<PrivacyPolicy />}
                />
                <Route
                  index
                  path="/Admin/QuotationInFreight"
                  element={<QuotationInFreight />}
                />
                <Route
                  index
                  path="/Admin/QuotationInFreightCostumer"
                  element={<QuotationInFreightCostumer />}
                />
                <Route
                  index
                  path="/Admin/QuotationInFreightSupplier"
                  element={<SupplierChat />}
                />
                <Route
                  index
                  path="/Admin/contactus"
                  element={<Contactus />}
                />
                <Route
                  index
                  path="/Admin/Addfreight"
                  element={<Addfreight />}
                />
                <Route
                  index
                  path="/Admin/warehousesupplierproduct"
                  element={<Supplierwarhousproduct />}
                />
                <Route
                  index
                  path="/Admin/warehousedetails"
                  element={<WarehouseDetails />}
                />
                <Route index path="/Admin/freight" element={<UserFreight />} />
                <Route
                  index
                  path="/Admin/Uploadimgae"
                  element={<Uploadimgae />}
                />
                <Route
                  index
                  path="/Admin/manage-roles-permission"
                  element={<Userpermission />}
                />
                <Route
                  index
                  path="/Admin/BatchesOrder"
                  element={<BatchesOrder />}
                />
                <Route index path="/Admin/profile" element={<Profile />} />
                <Route
                  index
                  path="/Admin/Clearancedetails"
                  element={<Clearancedetails />}
                />
                <Route
                  index
                  path="/Admin/managefreight"
                  element={<Managefreight />}
                />

                <Route
                  index
                  path="/Admin/manage-collection-delivery"
                  element={<ManageCollectionDelivery />}
                />
                <Route
                  index
                  path="/Admin/manage-collection"
                  element={<ManageCollectionDelivery mode="collection" />}
                />
                <Route
                  index
                  path="/Admin/manage-delivery"
                  element={<ManageCollectionDelivery mode="delivery" />}
                />
                <Route
                  index
                  path="/Admin/shipment-barcode"
                  element={<ShipmentBarcode />}
                />
                <Route
                  index
                  path="/Admin/manage-shipment"
                  element={<MAnageshipments />}
                />
                <Route index path="/Admin/billpdf" element={<Billpdf />} />
                <Route
                  index
                  path="/Admin/shipmentdetail"
                  element={<Shipmentdeailspage />}
                />
                <Route
                  index
                  path="/Admin/Supplier_Invoice"
                  element={<SupplierSageInvoice />}
                />
                <Route
                  index
                  path="/Admin/editsupplierinvoiceedit"
                  element={<Editsupplierinvoiceedit />}
                />
                <Route
                  path="/Admin/view-supplier-invoice"
                  element={<Viewsupplierinvoice />}
                />
                <Route
                  index
                  path="/Admin/changepassword"
                  element={<Changepassword />}
                />
                <Route
                  index
                  path="/Admin/countryoforigin"
                  element={<Countryoforigin />}
                />
                <Route
                  index
                  path="/Admin/testingwork"
                  element={<Testingwork />}
                />
                <Route
                  index
                  path="/Admin/Trackbatch"
                  element={<TrackBatch />}
                />
                <Route index path="/Admin/Batches" element={<Batches />} />
                <Route path="/Admin/batch-report" element={<BatchReport />} />
                <Route
                  index
                  path="/Admin/shipping-estimate"
                  element={<ShippingaddfreightEstimate />}
                />
                <Route
                  index
                  path="/Admin/shipping-estimate-old"
                  element={<ShippingEstimate2 />}
                />
                <Route
                  index
                  path="/Admin/TaskManagerstaff"
                  element={<TaskManagerstaff />}
                />
                <Route
                  index
                  path="/Admin/user-shipping-estimate"
                  element={<USerEstimateQuote />}
                />
                <Route
                  index
                  path="/Admin/Downloadestimate"
                  element={<Downlaodestimate />}
                />
                <Route
                  index
                  path="/Admin/supplier-estimation-view"
                  element={<Supplierestimationview />}
                />
                {/* <Route
                  index
                  path="/Admin/DownloadEstimate"
                  element={<DownloadEstimation />}
                /> */}
                <Route
                  index
                  path="/Admin/bookinginstruction"
                  element={<BookingInstruction />}
                />
                <Route
                  index
                  path="/Admin/booking_instruction_form"
                  element={<BookingInsForm />}
                />
                <Route
                  index
                  path="/Admin/addshipment"
                  element={<Addshipment />}
                />
                <Route
                  index
                  path="/Admin/shipping-estimate-client"
                  element={<ShippingCalcclient />}
                />
                <Route
                  index
                  path="/Admin/shipping-estimate-clearence"
                  element={<Shippingestimmateclearnece />}
                />
                <Route
                  index
                  path="/Admin/shipping-estimate-list"
                  element={<Listshippingestimate />}
                />
                <Route
                  index
                  path="/Admin/MAnageFreightDetails/:id"
                  element={<MAnageFreightDetails />}
                />
                <Route
                  index
                  path="/Admin/orderDetails123"
                  element={<OrderDetails />}
                />
                <Route
                  index
                  path="/Admin/addressupdate"
                  element={<AddressUpdate />}
                />
                <Route
                  index
                  path="/Admin/Batchdetails123"
                  element={<Batchdetails />}
                />
                <Route
                  index
                  path="/Admin/updateaddress"
                  element={<Updateaddress />}
                />
                <Route
                  index
                  path="/Admin/updatedelivery"
                  element={<UpdateDelivery />}
                />
                <Route
                  index
                  path="/Admin/Updatedetails"
                  element={<Freightbyuserdetail />}
                />
                <Route
                  index
                  path="/Admin/trackorder"
                  element={<Trackorder />}
                />
                <Route
                  index
                  path="/Admin/Custom-clearence-byuser"
                  element={<CustomebyUserap />}
                />
                <Route
                  index
                  path="/Admin/custom-calcualate"
                  element={<CustomCalculate />}
                />
                <Route
                  index
                  path="/Admin/clearence-Dteails"
                  element={<ClearenceDtails />}
                />
                <Route
                  index
                  path="/Admin/customer-details"
                  element={<MAnagecustomerDetails />}
                />
                <Route
                  index
                  path="/Admin/Custom-details"
                  element={<Clearencedetails />}
                />
                <Route
                  index
                  path="/Admin/Editpdfclearence"
                  element={<Editpdfclearance />}
                />
                <Route index path="/Admin/Chat" element={<Chat />} />
                <Route index path="/Admin/AddBatch" element={<AddBatch />} />
                <Route index path="/Admin/link" element={<CMS />} />
                <Route
                  index
                  path="/Admin/download_url"
                  element={<Downloadurl />}
                />
                <Route
                  index
                  path="/Admin/calculation-clearence"
                  element={<CalculationPages />}
                />
                <Route
                  index
                  path="/Admin/clearencePage"
                  element={<CustomCalculationpage />}
                />
                <Route
                  index
                  path="/Admin/clearencePDF"
                  element={<Claeanepdf />}
                />
                <Route
                  index
                  path="/Admin/calculation-order"
                  element={<ClearanceOrder />}
                />
                <Route
                  index
                  path="/Admin/letterofauhtority"
                  element={<Letterofauthority />}
                />
                <Route
                  index
                  path="/Admin/clearenceeditview"
                  element={<ViewDetails />}
                />
                <Route
                  index
                  path="/Admin/Editclearence"
                  element={<Editclearenceuser />}
                />
                <Route
                  index
                  path="/Admin/BatchDetails"
                  element={<BatchorderDetails />}
                />
                <Route
                  index
                  path="/Admin/OrderDetail"
                  element={<OrderDetailspagemain />}
                />
                <Route path="*" element={<Uniovwersalpage />} />
                <Route path="*" element={<Uniovwersalpage />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
        <ToastContainer />
      </MyContext2.Provider>
    </MyContext1.Provider>
  );
}