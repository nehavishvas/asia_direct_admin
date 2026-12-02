import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import logo from "../../Assests/logo.png";
import html2pdf from "html2pdf.js";
import { exportEstimatePdf } from "../../utils/pdfExportUtils";
import { FiTrash2 } from "react-icons/fi";

const getVatPercent = (vatTyp) => {
  if (!vatTyp) return 0;
  if (!isNaN(vatTyp) && !isNaN(parseFloat(vatTyp))) {
    return parseFloat(vatTyp);
  }
  const match = String(vatTyp).match(/(\d+(?:\.\d+)?)\s*%/);
  if (match) {
    return parseFloat(match[1]);
  }
  return 0;
};

const toLocalDateString = (dateVal) => {
  if (!dateVal) return "";
  const date = new Date(dateVal);
  if (Number.isNaN(date.getTime())) return "";
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getVatLabel = (val) => {
  if (!val) return "";
  if (String(val) === "15") return "Standard Rate(15.00%)";
  if (String(val) === "100") return "Customs VAT(100.00%)";
  if (String(val) === "0") return "Zero Rate";
  return val;
};

const VAT_OPTIONS = [
  { value: "", label: "No Vat" },
  { value: "Standard Rate(15.00%)", label: "Standard Rate(15.00%)" },
  { value: "Standard Rate (Capital Goods) (15.00%)", label: "Standard Rate (Capital Goods) (15.00%)" },
  { value: "Zero Rate", label: "Zero Rate" },
  { value: "Zero Rate Exports(0.00%)", label: "Zero Rate Exports(0.00%)" },
  { value: "Exempt and Non-Suppliers(0.00%)", label: "Exempt and Non-Suppliers(0.00%)" },
  { value: "Export of Second Hands Goods(15.00%)", label: "Export of Second Hands Goods(15.00%)" },
  { value: "Change in Use(15.00%)", label: "Change in Use(15.00%)" },
  { value: "Customs VAT(100.00%)", label: "Customs VAT(100.00%)" },
  { value: "Goods and Services Imported(100.00%)", label: "Goods and Services Imported(100.00%)" },
  { value: "Capital Goods and Imported(100.00%)", label: "Capital Goods and Imported(100.00%)" },
  { value: "VAT Adjustment (100.00%)", label: "VAT Adjustment (100.00%)" },
  { value: "Domestic Reverse Charge (15.00%)", label: "Domestic Reverse Charge (15.00%)" },
  { value: "Manual VAT", label: "Manual VAT" },
  { value: "Manual VAT (Capital Goods)", label: "Manual VAT (Capital Goods)" }
];

const CHARGEABLE_UNIT_OPTIONS = [
  "Kgs",
  "Cbm",
  "Container/s",
  "Per%",
  "Lumpsum",
  "Truck/s",
  "Ton/s",
  "20 Gp",
  "40 Gp",
  "40 Hq",
  "40 Nor",
];

const cleanParseFloat = (val) => {
  if (val === null || val === undefined || val === "") return 0;
  const clean = String(val).replace(/,/g, "").replace(/%/g, "").trim();
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
};

const formatValue = (val, dec = 2, isPercent = false) => {
  if (val === null || val === undefined || val === "") {
    return isPercent ? "0.00 %" : "0.00";
  }
  const cleanVal = String(val).replace(/,/g, '').replace(/%/g, '').trim();
  const num = parseFloat(cleanVal);
  if (isNaN(num)) {
    return val;
  }
  const formatted = num.toLocaleString("en-US", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
  return isPercent ? `${formatted} %` : formatted;
};

const handleBlur = (setter, id, field, value, dec = 2, isPercent = false) => {
  setter((prev) =>
    prev.map((row) =>
      row.id === id ? { ...row, [field]: formatValue(value, dec, isPercent) } : row
    )
  );
};

const handleFocus = (setter, id, field, value) => {
  setter((prev) =>
    prev.map((row) =>
      row.id === id
        ? {
          ...row,
          [field]: String(value || "")
            .replace(/,/g, "")
            .replace(/%/g, "")
            .trim(),
        }
        : row
    )
  );
};

const handlepresss = (e) => {
  if (e.charCode < 42 || e.charCode > 57) {
    e.preventDefault();
  }
};

export default function Addsupplierinvoice() {
  const location = useLocation();
  const navigate = useNavigate();
  const pdfRef = useRef();

  const [freight, setFreight] = useState({
    customer_invoice_no: "",
    invoice_for_country: "",
    due_date: "",
    final_base_currency: "Select",
    chargable_rate: "",
    chargeable_unit: "",
    company_id: "",
    company_address: null,
  });

  const [getdata, setGetdata] = useState({});
  const [showData, setShowData] = useState(true);
  const [openmodal, setOpenmodal] = useState(false);
  const [openmodal1, setOpenmodal1] = useState(false);

  // Selected values from dropdowns
  const [selected, setSelected] = useState(""); // selected shipment ID
  const [selectedSupplier, setSelectedSupplier] = useState(""); // selected supplier ID

  const [dat, setDat] = useState([]); // Waybill dropdown list
  const [dat1, setDat1] = useState([]); // Supplier list

  // Dynamic Rows for each section
  const [originRows, setOriginRows] = useState([]);
  const [freightRows, setFreightRows] = useState([]);
  const [transitRows, setTransitRows] = useState([]);
  const [destinationRows, setDestinationRows] = useState([]);
  const [adminRows, setAdminRows] = useState([]);
  const [vesselHandlingRows, setVesselHandlingRows] = useState([]);
  const [customsRows, setCustomsRows] = useState([]);

  // Component dropdown lists
  const [originDropdown, setOriginDropdown] = useState([]);
  const [freightDropdown, setFreightDropdown] = useState([]);
  const [transitDropdown, setTransitDropdown] = useState([]);
  const [destinationDropdown, setDestinationDropdown] = useState([]);
  const [adminDropdown, setAdminDropdown] = useState([]);
  const [vesselHandlingDropdown, setVesselHandlingDropdown] = useState([]);
  const [customsDropdown, setCustomsDropdown] = useState([]);

  const copyInvoiceData = location?.state?.copyInvoiceData;

  useEffect(() => {
    // Fetch base lists
    getwaybills();
    getsuppliers();
    fetchDropdowns();

    // Check if we are copying an invoice
    if (copyInvoiceData) {
      const invoiceId = copyInvoiceData.supplier_shipment_invoice_id || copyInvoiceData.supplier_invoice_id;
      const shipmentId = copyInvoiceData.shipment_id;
      if (invoiceId && shipmentId) {
        loadSupplierInvoiceData(invoiceId, shipmentId);
      }
    }
  }, [copyInvoiceData]);

  const getwaybills = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}getWaybillDropdown`)
      .then((response) => {
        setDat(response.data.data || []);
      })
      .catch((error) => {
        console.error("Error loading waybills dropdown:", error);
      });
  };

  const getsuppliers = () => {
    axios
      .get(`${process.env.REACT_APP_BASE_URL}supplier-list`)
      .then((response) => {
        setDat1(response.data.data || []);
      })
      .catch((error) => {
        console.error("Error loading suppliers:", error);
      });
  };

  const fetchDropdowns = async () => {
    const chargeTypes = [
      { type: "Origin Charges", setter: setOriginDropdown },
      { type: "Freight Charges", setter: setFreightDropdown },
      { type: "Transit Charges", setter: setTransitDropdown },
      { type: "Destination Charges", setter: setDestinationDropdown },
      { type: "Admin Charges", setter: setAdminDropdown },
      { type: "Vessel Handling Charges", setter: setVesselHandlingDropdown },
      { type: "Customs Charges", setter: setCustomsDropdown },
    ];

    for (const item of chargeTypes) {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BASE_URL}getAdminFrieghtComponentList`,
          { params: { type: item.type } }
        );
        if (response.data && response.data.success) {
          item.setter(response.data.data || []);
        }
      } catch (error) {
        console.error(`Error fetching dropdown for ${item.type}:`, error);
      }
    }
  };

  const apidataget = async (shipmentId, initialInvoiceData = null) => {
    const payload = {
      shipment_id: shipmentId,
    };
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}GetShipmentDetails`,
        payload
      );
      if (response.data && response.data.shipment) {
        const shipmentObj = { ...response.data.shipment };

        const clientName = shipmentObj.client_name
          || initialInvoiceData?.client_name
          || initialInvoiceData?.shipment?.client_name
          || response.data.details?.[0]?.client_name
          || response.data.clearance?.[0]?.client_name
          || response.data.details?.[0]?.client_address_1
          || response.data.clearance?.[0]?.client_address_1
          || "";

        const address1 = shipmentObj.address_1
          || initialInvoiceData?.address_1
          || initialInvoiceData?.shipment?.address_1
          || response.data.details?.[0]?.address_1
          || response.data.clearance?.[0]?.address_1
          || response.data.details?.[0]?.client_address_1
          || response.data.clearance?.[0]?.client_address_1
          || "";

        shipmentObj.client_name = clientName;
        shipmentObj.address_1 = address1;

        setGetdata(shipmentObj);
        setSelected(shipmentId);
        setOpenmodal(false);

        // Fetch quote estimate details to prepopulate tables
        const freightId = response.data.shipment.freight_id || response.data.shipment.id;
        if (freightId) {
          getFreightQuoteEstimateByShipment(freightId);
        }
      }
    } catch (error) {
      console.error("Error fetching shipment details:", error);
      toast.error("Failed to load shipment details");
    }
  };

  const getFreightQuoteEstimateByShipment = async (freightId) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}GetFreightQuoteEstimateById`,
        { freight_id: parseInt(freightId) }
      );
      if (response.data && response.data.success && response.data.data) {
        const rawData = response.data.data;
        const estimateData = Array.isArray(rawData) ? rawData[0] : rawData;
        if (estimateData) {
          setFreight((prev) => ({
            ...prev,
            customer_invoice_no: estimateData.customer_invoice_no || prev.customer_invoice_no,
            invoice_for_country: estimateData.invoice_for_country || prev.invoice_for_country,
            final_base_currency: estimateData.final_base_currency || prev.final_base_currency,
            chargable_rate: estimateData.chargeable !== undefined ? (estimateData.chargeable ? formatValue(estimateData.chargeable, 3) : "") : prev.chargable_rate,
            chargeable_unit: estimateData.chargeable_unit || estimateData.chargable_unit || prev.chargeable_unit || "",
            company_id: estimateData.company_id || estimateData.company_address?.id || prev.company_id,
            company_address: estimateData.company_address || prev.company_address,
          }));

          const items = estimateData.components || [];
          if (items.length > 0) {
            const mappedComponents = items.map((c) => ({
              id: c.id || Date.now() + Math.random(),
              db_id: c.id,
              admin_frieght_component_id: c.admin_frieght_component_id || "",
              description: c.description || c.component_description || "",
              qty: c.qty !== null && c.qty !== undefined ? c.qty : "",
              currency: c.currency || "Select",
              cost: c.cost !== null && c.cost !== undefined ? c.cost : "",
              unitType: c.unit_type === "L/S" ? "1" : (c.unit_type === "W/M" ? "2" : "Select"),
              gp_percent: c.gp_percent !== null && c.gp_percent !== undefined ? c.gp_percent : "",
              sales_price: c.sales_price !== null && c.sales_price !== undefined ? c.sales_price : "",
              roe: c.roe !== null && c.roe !== undefined ? c.roe : "",
              vatTyp: c.vat_type !== null && c.vat_type !== undefined ? getVatLabel(c.vat_type) : "",
              vat: c.vat !== null && c.vat !== undefined ? c.vat : "",
              discPercent: c.disc_percent !== null && c.disc_percent !== undefined ? c.disc_percent : "",
              comment: c.comment || "",
              name: c.name || c.section_name || ""
            }));

            const filterBySection = (name) => {
              return mappedComponents.filter((c) => c.name.toLowerCase().includes(name.toLowerCase()));
            };

            setOriginRows(filterBySection("Origin Charges"));
            setFreightRows(filterBySection("Freight Charges"));
            setTransitRows(filterBySection("Transit Charges"));
            setDestinationRows(filterBySection("Destination Charges"));
            setAdminRows(filterBySection("Admin Charges"));
            setVesselHandlingRows(filterBySection("Vessel Handling Charges"));
            setCustomsRows(filterBySection("Customs Charges"));
          } else {
            initializeDefaultRows();
          }
        }
      } else {
        initializeDefaultRows();
      }
    } catch (error) {
      console.error("Error loading quote estimate details:", error);
      initializeDefaultRows();
    }
  };

  const loadSupplierInvoiceData = async (invoiceId, shipmentId) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}GetSupplierShipmentInvoiceById`,
        {
          supplier_shipment_invoice_id: parseInt(invoiceId),
          shipment_id: parseInt(shipmentId)
        }
      );
      if (response.data && response.data.success && response.data.data) {
        const invoiceData = Array.isArray(response.data.data) ? response.data.data[0] : response.data.data;
        if (invoiceData) {
          setFreight({
            customer_invoice_no: invoiceData.customer_invoice_no || "",
            invoice_for_country: invoiceData.invoice_for_country || "",
            due_date: toLocalDateString(invoiceData.due_date),
            final_base_currency: invoiceData.final_base_currency || "Select",
            chargable_rate: invoiceData.chargeable ? formatValue(invoiceData.chargeable, 3) : "",
            chargeable_unit: invoiceData.chargeable_unit || invoiceData.chargable_unit || "",
            company_id: invoiceData.company_id || "",
            company_address: invoiceData.company_address || null,
          });

          setSelectedSupplier(invoiceData.supplier_id || "");
          if (invoiceData.shipment_id) {
            apidataget(invoiceData.shipment_id, invoiceData);
          }

          const items = invoiceData.items || invoiceData.components || [];
          if (items.length > 0) {
            const mappedComponents = items.map((c) => ({
              id: c.id || Date.now() + Math.random(),
              db_id: c.id,
              admin_frieght_component_id: c.admin_frieght_component_id || "",
              description: c.description || c.component_description || "",
              qty: c.qty !== null && c.qty !== undefined ? c.qty : "",
              currency: c.currency || "Select",
              cost: c.cost !== null && c.cost !== undefined ? c.cost : "",
              unitType: c.unit_type === "L/S" ? "1" : (c.unit_type === "W/M" ? "2" : "Select"),
              gp_percent: c.gp_percent !== null && c.gp_percent !== undefined ? c.gp_percent : "",
              sales_price: c.sales_price !== null && c.sales_price !== undefined ? c.sales_price : "",
              roe: c.roe !== null && c.roe !== undefined ? c.roe : "",
              vatTyp: c.vat_type !== null && c.vat_type !== undefined ? getVatLabel(c.vat_type) : "",
              vat: c.vat !== null && c.vat !== undefined ? c.vat : "",
              discPercent: c.disc_percent !== null && c.disc_percent !== undefined ? c.disc_percent : "",
              comment: c.comment || "",
              name: c.name || c.section_name || ""
            }));

            const filterBySection = (name) => {
              return mappedComponents.filter((c) => c.name.toLowerCase().includes(name.toLowerCase()));
            };

            setOriginRows(filterBySection("Origin Charges"));
            setFreightRows(filterBySection("Freight Charges"));
            setTransitRows(filterBySection("Transit Charges"));
            setDestinationRows(filterBySection("Destination Charges"));
            setAdminRows(filterBySection("Admin Charges"));
            setVesselHandlingRows(filterBySection("Vessel Handling Charges"));
            setCustomsRows(filterBySection("Customs Charges"));
          } else {
            initializeDefaultRows();
          }
        }
      }
    } catch (error) {
      console.error("Error fetching supplier invoice by id:", error);
    }
  };

  const initializeDefaultRows = () => {
    setOriginRows([]);
    setFreightRows([]);
    setTransitRows([]);
    setDestinationRows([]);
    setAdminRows([]);
    setVesselHandlingRows([]);
    setCustomsRows([]);
  };

  const handlechangecalc = (e) => {
    const { name, value } = e.target;
    setFreight((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInvoiceForChange = async (e) => {
    const selectedCountry = e.target.value;
    setFreight((prev) => ({
      ...prev,
      invoice_for_country: selectedCountry,
    }));

    if (!selectedCountry) {
      setFreight((prev) => ({
        ...prev,
        company_id: "",
        company_address: null,
      }));
      return;
    }

    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}company-addresses`,
        { params: { country: selectedCountry } }
      );
      if (response.data && response.data.success && response.data.data) {
        const addressList = response.data.data;
        const address = Array.isArray(addressList) ? addressList[0] : addressList;
        if (address) {
          setFreight((prev) => ({
            ...prev,
            company_id: address.id,
            company_address: address,
          }));
        }
      }
    } catch (error) {
      console.error("Error loading company addresses:", error);
    }
  };

  const handlepresss = (e) => {
    if (e.charCode < 42 || e.charCode > 57) {
      e.preventDefault();
    }
  };

  const appendRow = (setter) => {
    setter((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        description: "",
        qty: "",
        currency: "Select",
        cost: "",
        unitType: "Select",
        gp_percent: "",
        sales_price: "",
        roe: "",
        vatTyp: "",
        vat: "",
        discPercent: "",
        comment: "",
      },
    ]);
  };

  const deleteRow = (setter, id) => {
    setter((prev) => prev.filter((row) => row.id !== id));
  };

  const updateRowField = (setter, id, field, value) => {
    setter((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const resolveRowUnit = (unitType) => {
    if (!unitType || unitType === "Select") return 0;
    if (String(unitType) === "1") return 1;
    const rate = cleanParseFloat(freight.chargable_rate);
    return Number.isNaN(rate) ? 0 : rate;
  };

  const calculateRowData = (row) => {
    const qty = parseFloat(row.qty) || 0;
    const cost = parseFloat(row.cost) || 0;
    const unit = resolveRowUnit(row.unitType);
    const tCost = (row.unitType && row.unitType !== "Select") ? cost * unit * qty : 0;
    const gpPercent = parseFloat(row.gp_percent) || 0;
    let salesPrice = tCost;
    if (gpPercent > 0 && gpPercent < 100) {
      salesPrice = tCost / (1 - gpPercent / 100);
    }
    const roe = parseFloat(row.roe) || 0;
    const finalAmt = salesPrice * roe;

    const discPercent = parseFloat(row.discPercent) || 0;
    const vatPercent = getVatPercent(row.vatTyp);

    const disc = (finalAmt * discPercent) / 100;
    const exclusive = finalAmt - disc;
    let vat = (exclusive * vatPercent) / 100;
    if (row.vatTyp === "Manual VAT" || row.vatTyp === "Manual VAT (Capital Goods)") {
      vat = parseFloat(row.vat) || 0;
    }
    const inclusive = exclusive + vat;

    return {
      unit,
      tCost,
      salesPrice,
      finalAmt,
      disc,
      exclusive,
      vat,
      inclusive,
    };
  };

  const handleDropdownChange = (setter, dropdownData, id, selectedId) => {
    const component = dropdownData.find(item => String(item.admin_frieght_component_id) === String(selectedId));
    setter(prev => prev.map(row => {
      if (row.id === id) {
        return {
          ...row,
          admin_frieght_component_id: component ? component.admin_frieght_component_id : "",
          description: component ? component.description : (selectedId === "Note" ? "Note" : ""),
        };
      }
      return row;
    }));
  };

  useEffect(() => {
    if (originDropdown.length > 0 && originRows.length > 0) {
      setOriginRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = originDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [originDropdown, originRows.length]);

  useEffect(() => {
    if (freightDropdown.length > 0 && freightRows.length > 0) {
      setFreightRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = freightDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [freightDropdown, freightRows.length]);

  useEffect(() => {
    if (transitDropdown.length > 0 && transitRows.length > 0) {
      setTransitRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = transitDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [transitDropdown, transitRows.length]);

  useEffect(() => {
    if (destinationDropdown.length > 0 && destinationRows.length > 0) {
      setDestinationRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = destinationDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [destinationDropdown, destinationRows.length]);

  useEffect(() => {
    if (adminDropdown.length > 0 && adminRows.length > 0) {
      setAdminRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = adminDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [adminDropdown, adminRows.length]);

  useEffect(() => {
    if (vesselHandlingDropdown.length > 0 && vesselHandlingRows.length > 0) {
      setVesselHandlingRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = vesselHandlingDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [vesselHandlingDropdown, vesselHandlingRows.length]);

  useEffect(() => {
    if (customsDropdown.length > 0 && customsRows.length > 0) {
      setCustomsRows(prev => prev.map(row => {
        if (!row.admin_frieght_component_id && row.description && row.description !== "Note") {
          const comp = customsDropdown.find(d => d.description === row.description || d.code === row.description);
          if (comp) {
            return { ...row, admin_frieght_component_id: comp.admin_frieght_component_id };
          }
        }
        return row;
      }));
    }
  }, [customsDropdown, customsRows.length]);

  const safeNumber = (val) => {
    const num = Number(val);
    return isNaN(num) ? 0 : num;
  };

  const formatMoney = (value) => safeNumber(value).toFixed(2);

  const originRowsData = originRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const totalChageswithOutExchange = originRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const totalChangeRoeOrigin = originRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const freightRowsData = freightRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const totalChageswithOutExchangeinsurance = freightRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const totalChangeRoeOriginaftercalcuinsurance = freightRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const transitRowsData = transitRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const totalChageswithOuTransit = transitRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const transitRoe = transitRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const destinationRowsData = destinationRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const totalChaDestinationTransit = destinationRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const totalChaDestinationTransitRoe = destinationRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const adminRowsData = adminRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const totaAdminransit = adminRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const totalAdminnsitRoe = adminRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const vesselHandlingRowsData = vesselHandlingRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const vesselHandlingTotalTCost = vesselHandlingRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const vesselHandlingTotalFinalAmt = vesselHandlingRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const customsRowsData = customsRows.map((row) => ({
    row,
    calc: calculateRowData(row),
  }));
  const customsTotalTCost = customsRowsData.reduce((sum, item) => sum + item.calc.tCost, 0);
  const customsTotalFinalAmt = customsRowsData.reduce((sum, item) => sum + item.calc.finalAmt, 0);

  const sumofall =
    totaAdminransit +
    vesselHandlingTotalTCost +
    totalChaDestinationTransit +
    totalChageswithOuTransit +
    totalChageswithOutExchangeinsurance +
    totalChageswithOutExchange;

  const sumofRoe =
    totalAdminnsitRoe +
    vesselHandlingTotalFinalAmt +
    totalChaDestinationTransitRoe +
    transitRoe +
    totalChangeRoeOriginaftercalcuinsurance +
    totalChangeRoeOrigin;

  const totalVatInclusive =
    originRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0) +
    freightRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0) +
    transitRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0) +
    destinationRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0) +
    adminRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0) +
    vesselHandlingRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0) +
    customsRowsData.reduce((sum, item) => sum + item.calc.inclusive, 0);

  const estimateCalculate = async () => {
    if (!selected) {
      toast.error("Please select a shipment waybill first.");
      return;
    }
    if (!selectedSupplier) {
      toast.error("Please select a supplier first.");
      return;
    }
    if (!freight.chargeable_unit || freight.chargeable_unit === "Select") {
      toast.error("Please select Chargeable Unit");
      return;
    }

    try {
      const allComponents = [];

      const mapRowToComponent = (row, calc, name) => ({
        admin_frieght_component_id: row.admin_frieght_component_id || null,
        description: row.description || "",
        qty: cleanParseFloat(row.qty) || 0,
        currency: row.currency || "",
        cost: cleanParseFloat(row.cost) || 0,
        unit_type: row.unitType === "1" ? "L/S" : (row.unitType === "2" ? "W/M" : ""),
        unit: cleanParseFloat(calc.unit) || 0,
        total_cost: cleanParseFloat(calc.tCost) || 0,
        gp_percent: cleanParseFloat(row.gp_percent) || 0,
        sales_price: cleanParseFloat(calc.salesPrice) || 0,
        roe: cleanParseFloat(row.roe) || 0,
        final_amount: cleanParseFloat(calc.finalAmt) || 0,
        vat_type: row.vatTyp || "",
        disc_percent: cleanParseFloat(row.discPercent) || 0,
        discount: cleanParseFloat(calc.disc) || 0,
        exclusive: cleanParseFloat(calc.exclusive) || 0,
        vat: cleanParseFloat(calc.vat) || 0,
        vat_incl: cleanParseFloat(calc.inclusive) || 0,
        comment: row.comment || "",
        section_name: name
      });

      originRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Origin Charges"));
        }
      });
      freightRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Freight Charges"));
        }
      });
      transitRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Transit Charges"));
        }
      });
      destinationRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Destination Charges"));
        }
      });
      adminRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Admin Charges"));
        }
      });
      vesselHandlingRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Vessel Handling Charges"));
        }
      });
      customsRowsData.forEach(({ row, calc }) => {
        if (row.description) {
          allComponents.push(mapRowToComponent(row, calc, "Customs Charges"));
        }
      });

      const payload = {
        supplier_id: parseInt(selectedSupplier),
        shipment_id: parseInt(selected),
        customer_invoice_no: freight.customer_invoice_no || "",
        company_id: freight.company_id ? parseInt(freight.company_id) : null,
        invoice_for_country: freight.invoice_for_country || "",
        due_date: freight.due_date ? new Date(freight.due_date).toISOString() : null,
        final_base_currency: freight.final_base_currency || "Select",
        chargeable: cleanParseFloat(freight.chargable_rate) || 0,
        chargeable_unit: freight.chargeable_unit || "",
        chargable_unit: freight.chargeable_unit || "",
        sumof_totalcost: parseFloat(sumofall) || 0,
        sumof_finalamount: parseFloat(sumofRoe) || 0,
        sumof_vatincl: parseFloat(totalVatInclusive) || 0,
        status: "unpaid",
        components: allComponents,
      };

      console.log("[Add Invoice] addUpdateSupplierShipmentInvoice payload:", payload);
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}addUpdateSupplierShipmentInvoice`,
        payload
      );
      if (response.data && response.data.success === true) {
        toast.success(response.data.message || "Supplier Shipment Invoice saved successfully");
        navigate("/Admin/Supplier_Invoice");
      } else {
        toast.error(response.data.message || "Failed to save Supplier Shipment Invoice");
      }
    } catch (error) {
      console.error("Save Error:", error);
      toast.error(error.response?.data?.message || "Something went wrong while saving");
    }
  };

  const handleclicknav = () => {
    window.history.back();
  };

  const closemodal = () => setOpenmodal(false);
  const closemodal1 = () => setOpenmodal1(false);

  const andlemodaloen = () => setOpenmodal(true);
  const andndndn = () => setOpenmodal1(true);

  const setSelecSupplier = (value) => {
    setSelectedSupplier(value);
    setTimeout(() => {
      setOpenmodal1(false);
    }, 500);
  };

  const downloadPDF1 = async () => {
    const element = pdfRef.current;
    if (!element) return;
    try {
      await exportEstimatePdf(element, "SupplierInvoice.pdf");
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to generate PDF");
    }
  };

  // Find names to display
  const selectedWaybillObj = dat.find((item) => String(item.shipment_id) === String(selected));
  const selectedSupplierObj = dat1.find((item) => String(item.id) === String(selectedSupplier));

  const shipmentValue = (...keys) => {
    for (const key of keys) {
      const value = getdata?.[key] ?? freight?.[key];
      if (value !== undefined && value !== null && value !== "") return value;
    }
    return "";
  };

  const shipmentDate = (key) => {
    const value = shipmentValue(key);
    if (!value || value === "0000-00-00") return "";
    const datePart = value.includes("T") ? value.split("T")[0] : value;
    const parts = datePart.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB");
  };

  const renderRowsForSection = (rowsData, setter, dropdownOptions, sectionTitle, totalTCost, totalFinalAmt) => {
    return (
      <>
        <tr className="estimate-section-row">
          <td colSpan={19}>
            <strong>
              {sectionTitle}{" "}
              <i
                className="fa fa-plus appendIcon"
                style={{ cursor: "pointer" }}
                onClick={() => appendRow(setter)}
              ></i>
            </strong>
          </td>
        </tr>
        {rowsData.map(({ row, calc }) => (
          <tr key={row.id}>
            <td>
              <select
                className="supplier_form"
                value={row.admin_frieght_component_id || (row.description === "Note" ? "Note" : "")}
                onChange={(e) =>
                  handleDropdownChange(setter, dropdownOptions, row.id, e.target.value)
                }
              >
                <option value="">Select</option>
                <option value="Note">Note</option>
                {dropdownOptions.map((item) => (
                  <option
                    key={item.admin_frieght_component_id}
                    value={item.admin_frieght_component_id}
                  >
                    {item.code ? `${item.code} - ${item.description}` : item.description}
                  </option>
                ))}
              </select>
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  fontWeight: 400,
                  border: "0px",
                  verticalAlign: "middle",
                }}
                type="text"
                className="supplier_form"
                onChange={(e) => updateRowField(setter, row.id, "qty", e.target.value)}
                value={row.qty || ""}
                placeholder="0.00"
              />
            </td>
            <td>
              <select
                className="select_supplier"
                style={{
                  margin: 0,
                  fontSize: 13,
                  fontWeight: 700,
                  paddingLeft: 5,
                  border: 0,
                }}
                onChange={(e) => updateRowField(setter, row.id, "currency", e.target.value)}
                value={row.currency || "Select"}
              >
                <option value="Select">Select</option>
                <option value="RAND">RAND</option>
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="EURO">EURO</option>
              </select>
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  fontWeight: 400,
                  border: "0px",
                  verticalAlign: "middle",
                }}
                type="text"
                className="supplier_form"
                onKeyPress={handlepresss}
                onChange={(e) => updateRowField(setter, row.id, "cost", e.target.value)}
                onBlur={(e) => handleBlur(setter, row.id, "cost", e.target.value, 2)}
                onFocus={(e) => handleFocus(setter, row.id, "cost", row.cost || "")}
                value={row.cost || ""}
                placeholder="0.00"
              />
            </td>
            <td>
              <select
                className="select_supplier"
                style={{
                  margin: 0,
                  fontSize: 13,
                  fontWeight: 700,
                  paddingLeft: 5,
                  border: 0,
                }}
                onChange={(e) => updateRowField(setter, row.id, "unitType", e.target.value)}
                value={row.unitType || "Select"}
              >
                <option value="Select">Select</option>
                <option value="1">L/S</option>
                <option value="2">W/M</option>
              </select>
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  fontWeight: 400,
                  border: "0px",
                  verticalAlign: "middle",
                }}
                type="text"
                className="supplier_form"
                disabled
                value={row.unitType === "1" ? "1.00" : formatValue(freight.chargable_rate, 2)}
                placeholder="0.00"
              />
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  fontWeight: 400,
                  border: "0px",
                  verticalAlign: "middle",
                }}
                disabled
                type="text"
                className="supplier_form"
                value={formatValue(calc.tCost)}
                placeholder="0.00"
              />
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  fontWeight: 400,
                  border: "0px",
                  verticalAlign: "middle",
                }}
                type="text"
                className="supplier_form"
                onChange={(e) => updateRowField(setter, row.id, "gp_percent", e.target.value)}
                value={row.gp_percent || ""}
                placeholder="0.00"
              />
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  fontWeight: 400,
                  border: "0px",
                  verticalAlign: "middle",
                }}
                disabled
                type="text"
                className="supplier_form"
                value={formatValue(calc.salesPrice)}
                placeholder="0.00"
              />
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  border: "0px",
                  verticalAlign: "middle",
                }}
                onChange={(e) => updateRowField(setter, row.id, "roe", e.target.value)}
                onBlur={(e) => handleBlur(setter, row.id, "roe", e.target.value, 4)}
                onFocus={(e) => handleFocus(setter, row.id, "roe", row.roe || "")}
                value={row.roe || ""}
                className="supplier_form"
                placeholder="1.00"
              />
            </td>
            <td>
              <input
                style={{
                  marginBottom: 0,
                  fontSize: 13,
                  color: "black",
                  border: "0px",
                  verticalAlign: "middle",
                }}
                disabled
                value={formatValue(calc.finalAmt, 2)}
                placeholder="0.00"
                className="supplier_form"
              />
            </td>
            <td>
              <select
                onChange={(e) => updateRowField(setter, row.id, "vatTyp", e.target.value)}
                value={row.vatTyp || ""}
              >
                {VAT_OPTIONS.map((opt, i) => (
                  <option key={i} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </td>
            <td>
              <input
                type="text"
                placeholder="0.00%"
                onChange={(e) => updateRowField(setter, row.id, "discPercent", e.target.value)}
                onBlur={(e) => handleBlur(setter, row.id, "discPercent", e.target.value, 2, true)}
                onFocus={(e) => handleFocus(setter, row.id, "discPercent", row.discPercent || "")}
                className="supplier_form"
                value={row.discPercent || ""}
              />
            </td>
            <td>
              <input
                type="text"
                placeholder="0.00"
                disabled
                value={formatValue(calc.disc)}
                className="supplier_form"
              />
            </td>
            <td>
              <input
                type="text"
                placeholder="0.00"
                disabled
                value={formatValue(calc.exclusive)}
                className="supplier_form"
              />
            </td>
            <td>
              <input
                type="text"
                placeholder="0.00"
                disabled={!(row.vatTyp === "Manual VAT" || row.vatTyp === "Manual VAT (Capital Goods)")}
                value={
                  row.vatTyp === "Manual VAT" || row.vatTyp === "Manual VAT (Capital Goods)"
                    ? row.vat ?? ""
                    : formatValue(calc.vat)
                }
                onChange={(e) => updateRowField(setter, row.id, "vat", e.target.value)}
                onBlur={(e) => handleBlur(setter, row.id, "vat", e.target.value, 2)}
                onFocus={(e) => handleFocus(setter, row.id, "vat", row.vat || "")}
                className="supplier_form"
              />
            </td>
            <td>
              <input
                type="text"
                placeholder="0.00"
                disabled
                value={formatValue(calc.inclusive)}
                className="supplier_form"
              />
            </td>
            <td>
              <input
                type="text"
                placeholder="Comment"
                onChange={(e) => updateRowField(setter, row.id, "comment", e.target.value)}
                value={row.comment || ""}
                className="supplier_form"
              />
            </td>
            <td>
              <FiTrash2
                className="text-danger"
                style={{ cursor: "pointer" }}
                onClick={() => deleteRow(setter, row.id)}
              />
            </td>
          </tr>
        ))}
        <tr>
          <td colSpan={6}>
            <strong>Total - {sectionTitle}</strong>
          </td>
          <td colSpan={4}> {formatValue(totalTCost)} </td>
          <td> {formatValue(totalFinalAmt, 2)} </td>
          <td colSpan={8}></td>
        </tr>
      </>
    );
  };

  return (
    <>
      {openmodal1 && (
        <div className="custom-modal">
          <div className="custom-modal-content">
            <div className="custom-modal-header">
              <h5 className="bold">Select Supplier</h5>
              <button className="btn-close" onClick={() => closemodal1()}>
                <CloseIcon />
              </button>
            </div>
            <div className="custom-modal-body">
              <div style={{ margin: "20px" }}>
                <select
                  className="form-select"
                  value={selectedSupplier}
                  onChange={(e) => setSelecSupplier(e.target.value)}
                >
                  <option value="">Select Supplier</option>
                  {dat1.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <br />
              </div>
            </div>
          </div>
        </div>
      )}

      {openmodal && (
        <div className="custom-modal">
          <div className="custom-modal-content">
            <div className="custom-modal-header">
              <h5 className="bold">Select Shipment Waybill</h5>
              <button className="btn-close" onClick={() => closemodal()}>
                <CloseIcon />
              </button>
            </div>
            <div className="custom-modal-body">
              <div style={{ margin: "20px" }}>
                <select
                  className="form-select"
                  value={selected}
                  onChange={(e) => apidataget(e.target.value)}
                >
                  <option value="">Select Waybill</option>
                  {dat.map((item) => (
                    <option key={item.shipment_id} value={item.shipment_id}>
                      {item.waybill}
                    </option>
                  ))}
                </select>
                <br />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="wpWrapper">
        <div className="container-fluid">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="d-flex align-items-center gap-3">
              <ArrowBackIcon onClick={handleclicknav} style={{ cursor: "pointer" }} />
              <h4 className="freight_hd mb-0">Add Supplier Shipment Invoice</h4>
            </div>
            <div className="d-flex gap-3 align-items-center blueText">
              <i onClick={downloadPDF1} className="fa fa-download" style={{ cursor: "pointer" }} aria-hidden="true"></i>
              <button onClick={andlemodaloen} className="blueBtn">
                Select Shipment
              </button>
              <button onClick={andndndn} className="blueBtn">
                Select Supplier
              </button>
            </div>
          </div>

          <section ref={pdfRef} style={{ margin: 0, padding: 0 }}>
            <div
              style={{
                width: "100%",
                padding: "10px",
                outline: "auto",
                height: "auto",
                background: "#fff",
              }}
              className="pdf-page"
            >
              <table
                style={{
                  width: "100%",
                  tableLayout: "fixed",
                  borderCollapse: "collapse",
                }}
              >
                <tbody>
                  <tr>
                    <td style={{ width: "50%", paddingBottom: "10px" }}>
                      <div>
                        <img
                          style={{ height: 55 }}
                          src={logo}
                          alt="hellow"
                        />
                      </div>
                    </td>
                    <td style={{ width: "50%", color: "#000", paddingBottom: "10px", textAlign: "left" }}>
                      <p
                        style={{
                          fontSize: 16,
                          fontWeight: 600,
                          marginBottom: "unset",
                          borderBottom: "1px solid #cb191e",
                          display: "inline-block",
                        }}
                      >
                        Asia Direct - Africa
                      </p>
                      <p
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          marginBottom: "unset",
                          lineHeight: "1.5",
                          marginTop: 10,
                        }}
                      >
                        {freight.company_address?.company_name || ""}<br />
                        {freight.company_address?.address_line || ""}
                      </p>
                      <p>
                        <span><b>Registration No.:-</b> {freight.company_address?.company_registration_no || ""}</span> <br />
                        <span><b>VAT No.:-</b> {freight.company_address?.tax_vat_no || ""}</span> <br />
                        <span><b>Importers code:-</b></span>{freight.company_address?.postal_code || ""}
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table
                style={{
                  border: "1px solid #1b2245",
                  padding: "10px 20px",
                  width: "100%",
                }}
              >
                <tbody>
                  <tr>
                    <td
                      style={{
                        textAlign: "center",
                        fontSize: 13,
                        fontWeight: 600,
                        width: "100%",
                      }}
                    >
                      SUPPLIER SHIPMENT INVOICE
                    </td>
                  </tr>
                </tbody>
              </table>

              <table
                style={{
                  border: "1px solid #1b2245",
                  borderTop: "unset",
                  width: "100%",
                }}
              >
                <tbody>
                  <tr>
                    <td
                      style={{
                        width: "50%",
                        borderRight: "1px solid #1a2142",
                        height: "100%",
                        verticalAlign: "top",
                      }}
                    >
                      <table>
                        <tbody>
                          <tr>
                            <td
                              style={{
                                fontSize: 13,
                                padding: "5px 10px"
                              }}
                            >
                              <strong>
                                {getdata?.client_name}
                                <br />
                                {getdata?.address_1}
                              </strong>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <table
                        style={{
                          background: "#1b2245",
                          width: "100%",
                          color: "white",
                          fontSize: 13,
                          textAlign: "center",
                          padding: 2,
                        }}
                      >
                        <tbody>
                          <tr>
                            <td style={{ fontSize: 13 }}>
                              Cargo Details ISO Commodity
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <table style={{ width: "100%" }}>
                        <tbody>
                          <tr>
                            <td style={{ padding: "10px" }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                  }}
                                >
                                  <strong>Waybill</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                  }}
                                >
                                  {getdata?.waybill}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Carrier</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.carrier}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Vessel</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.vessel}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>ETD</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {shipmentDate("ETD")}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>ATD</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {shipmentDate("ATD")}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginTop: 5,
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                  }}
                                >
                                  <strong>Chargeable</strong>
                                </p>
                                <div
                                  style={{
                                    display: "flex",
                                    gap: "6px",
                                    width: "55%",
                                    justifyContent: "flex-end",
                                    alignItems: "center",
                                  }}
                                >
                                  <input
                                    type="text"
                                    name="chargable_rate"
                                    className="form-control form-control-sm text-end"
                                    style={{
                                      height: 28,
                                      width: "45%",
                                      minWidth: "60px",
                                      padding: "2px 6px",
                                      fontSize: 12,
                                      boxSizing: "border-box",
                                      textAlign: "right",
                                    }}
                                    value={
                                      freight.chargable_rate !== undefined && freight.chargable_rate !== null
                                        ? freight.chargable_rate
                                        : ""
                                    }
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setFreight((prev) => ({
                                        ...prev,
                                        chargable_rate: val,
                                      }));
                                    }}
                                    onBlur={(e) => {
                                      setFreight((prev) => ({
                                        ...prev,
                                        chargable_rate: e.target.value ? formatValue(e.target.value, 3) : "",
                                      }));
                                    }}
                                    onFocus={(e) => {
                                      setFreight((prev) => ({
                                        ...prev,
                                        chargable_rate: String(e.target.value || "")
                                          .replace(/,/g, "")
                                          .replace(/%/g, "")
                                          .trim(),
                                      }));
                                    }}
                                  />
                                  <select
                                    name="chargeable_unit"
                                    className="form-select form-select-sm"
                                    style={{
                                      height: 28,
                                      width: "55%",
                                      minWidth: "80px",
                                      flex: 1,
                                      padding: "2px 20px 2px 6px",
                                      fontSize: 12,
                                      boxSizing: "border-box",
                                      textAlign: "left",
                                    }}
                                    value={freight.chargeable_unit || ""}
                                    onChange={handlechangecalc}
                                  >
                                    <option value="">Select</option>
                                    {CHARGEABLE_UNIT_OPTIONS.map((unit) => (
                                      <option key={unit} value={unit} style={{ textAlign: "left" }}>
                                        {unit}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Status</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.status}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Origin Agent</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.origin_agent}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Freight</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.freight}
                                </p>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <table
                        style={{
                          background: "#1b2245",
                          width: "100%",
                          color: "white",
                          fontSize: 13,
                          textAlign: "center",
                          margin: "0px",
                          padding: 2,
                        }}
                      >
                        <tbody>
                          <tr>
                            <td style={{ fontSize: 13 }}>
                              Rate of Exchange
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <table style={{ width: "100%" }}>
                        <tbody>
                          <tr>
                            <td style={{ padding: "5px 10px" }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                  }}
                                >
                                  <strong>Final Base Currency</strong>
                                </p>
                                <select
                                  className="select_supplier border"
                                  style={{
                                    margin: 0,
                                    fontSize: 13,
                                    fontWeight: 700,
                                    paddingLeft: 5,
                                    width: "40%",
                                    border: "1px solid #ccc",
                                  }}
                                  onChange={handlechangecalc}
                                  name="final_base_currency"
                                  value={freight?.final_base_currency || "Select"}
                                >
                                  <option value="Select">Select</option>
                                  <option value="RAND">RAND</option>
                                  <option value="USD">USD</option>
                                  <option value="INR">INR</option>
                                  <option value="EURO">EURO</option>
                                </select>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                    <td
                      style={{
                        width: "50%",
                        height: "100%",
                        verticalAlign: "top",
                      }}
                    >
                      <table style={{ width: "100%" }}>
                        <tbody>
                          <tr>
                            <td style={{
                              width: 170,
                              padding: "0px 10px 0px 10px",
                              fontSize: 13,
                            }}>
                              <strong>Invoice For</strong>
                            </td>
                            <td style={{ fontSize: 13, paddingRight: 10, textAlign: "right" }}>
                              <select
                                name="invoice_for_country"
                                value={freight.invoice_for_country || ""}
                                onChange={handleInvoiceForChange}
                                style={{ width: "50%", padding: "2px", border: "1px solid #ccc" }}
                              >
                                <option value="">Select Country</option>
                                <option value="South Africa">South Africa</option>
                                <option value="Zambia">Zambia</option>
                                <option value="Zimbabwe">Zimbabwe</option>
                              </select>
                            </td>
                          </tr>
                          <tr>
                            <td style={{
                              width: 170,
                              padding: "5px 10px 0px 10px",
                              fontSize: 13,
                            }}>
                              <strong>Invoice No.</strong>
                            </td>
                            <td style={{ fontSize: 13, paddingTop: "5px", paddingRight: 10, textAlign: "right" }}>
                              <input
                                type="text"
                                name="customer_invoice_no"
                                value={freight.customer_invoice_no || ""}
                                onChange={handlechangecalc}
                                style={{ width: "50%", padding: "2px", border: "1px solid #ccc" }}
                              />
                            </td>
                          </tr>
                          <tr>
                            <td style={{
                              width: 170,
                              padding: "5px 10px 0px 10px",
                              fontSize: 13,
                            }}>
                              <strong>Reference</strong>
                            </td>
                            <td style={{ fontSize: 13, paddingTop: "5px", paddingRight: 10, textAlign: "right" }}>
                              {getdata?.reference_no || ""}
                            </td>
                          </tr>
                          <tr>
                            <td style={{
                              width: 170,
                              padding: "5px 10px 0px 10px",
                              fontSize: 13,
                            }}>
                              <strong>Quote Date</strong>
                            </td>
                            <td style={{ fontSize: 13, paddingTop: "5px", paddingRight: 10, textAlign: "right" }}>
                              {getdata?.date ? new Date(getdata?.date).toLocaleDateString("en-GB") : ""}
                            </td>
                          </tr>
                          <tr>
                            <td style={{
                              width: 170,
                              padding: "5px 10px 0px 10px",
                              fontSize: 13,
                            }}>
                              <strong>Due Date</strong>
                            </td>
                            <td style={{ fontSize: 13, paddingTop: "5px", paddingRight: 10, textAlign: "right" }}>
                              <input
                                type="date"
                                name="due_date"
                                value={freight.due_date || ""}
                                onChange={handlechangecalc}
                                style={{ width: "50%", padding: "2px", border: "1px solid #ccc" }}
                              />
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <table
                        style={{
                          background: "#1b2245",
                          width: "100%",
                          color: "white",
                          fontSize: 13,
                          textAlign: "center",
                          margin: "5px 0px",
                          padding: 2,
                        }}
                      >
                        <tbody>
                          <tr>
                            <td style={{ fontSize: 13 }}>
                              Routing Details
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <table style={{ width: "100%" }}>
                        <tbody>
                          <tr>
                            <td style={{ padding: "0px 10px" }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Port Of Loading</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.port_of_loading}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Port Of Discharge</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.port_of_discharge}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Destination Agent</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.destination_agent}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Container</strong>
                                </p>
                                <p
                                  className="text-dark"
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.container}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Load</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.load}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Release Type</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.release_type}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Origin Country Name</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.origin_country}
                                </p>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  <strong>Destination Country Name</strong>
                                </p>
                                <p
                                  style={{
                                    fontSize: 13,
                                    marginBottom: "unset",
                                    marginTop: 5,
                                  }}
                                >
                                  {getdata?.destination_country}
                                </p>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table style={{ width: "100%" }}>
                <tbody>
                  <tr>
                    <td
                      style={{ padding: 0, borderRight: "1px solid black" }}
                    >
                      <div
                        style={{
                          border: "1px solid black",
                          width: "33%",
                          borderBottom: "0px solid transparent",
                          height: 22,
                          borderTop: "unset",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: 13,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            paddingLeft: 5,
                          }}
                        >
                          SHIPMENT ESTIMATE
                        </p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="table-responsive">
                <table className="cost-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>QTY</th>
                      <th>Currency</th>
                      <th>Cost</th>
                      <th>Unit type</th>
                      <th>Unit</th>
                      <th>T/ Cost</th>
                      <th>GP%</th>
                      <th>Sales/ P</th>
                      <th>ROE</th>
                      <th>Total</th>
                      <th>Vat %</th>
                      <th>Disc %</th>
                      <th>Discount</th>
                      <th>Exclusive</th>
                      <th>VAT</th>
                      <th>Total</th>
                      <th colSpan={2}>Comment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renderRowsForSection(originRowsData, setOriginRows, originDropdown, "Origin Charges", totalChageswithOutExchange, totalChangeRoeOrigin)}
                    {renderRowsForSection(freightRowsData, setFreightRows, freightDropdown, "Freight Charges", totalChageswithOutExchangeinsurance, totalChangeRoeOriginaftercalcuinsurance)}
                    {renderRowsForSection(transitRowsData, setTransitRows, transitDropdown, "Transit Charges", totalChageswithOuTransit, transitRoe)}
                    {renderRowsForSection(destinationRowsData, setDestinationRows, destinationDropdown, "Destination Charges", totalChaDestinationTransit, totalChaDestinationTransitRoe)}
                    {renderRowsForSection(adminRowsData, setAdminRows, adminDropdown, "Admin Charges", totaAdminransit, totalAdminnsitRoe)}
                    {renderRowsForSection(vesselHandlingRowsData, setVesselHandlingRows, vesselHandlingDropdown, "Vessel Handling Charges", vesselHandlingTotalTCost, vesselHandlingTotalFinalAmt)}
                    {renderRowsForSection(customsRowsData, setCustomsRows, customsDropdown, "Customs Charges", customsTotalTCost, customsTotalFinalAmt)}
                    <tr>
                      <td colSpan={6}>
                        <strong> Total - Charge</strong>
                      </td>
                      <td colSpan={4}> {formatValue(sumofall)} </td>
                      <td> {formatValue(sumofRoe, 2)} </td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td> {formatValue(totalVatInclusive)} </td>
                      <td></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <div className="text-center mt-3 mb-5">
            <button type="button" className="ship_btn" onClick={estimateCalculate}>
              Save Invoice
            </button>
          </div>
        </div>
      </div>
      
    </>
  );
}
