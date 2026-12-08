import Donutchart from "./Donutchart";
import NegativeValuesBarChart from "./Negativevalue";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import CountUp from "react-countup";
import { useStaffPermissions, PERMISSION_DENIED_MESSAGE } from "../utils/permissions";
export default function Dashboard() {
  ////////////////////////////All state /////////////////////////////////////////////////////
  const [countdata, setCountdata] = useState();
  const [loader, setLoader] = useState(false);
  const [hasPermission, setHasPermission] = useState(null);
  const navigaet = useNavigate();
  const { canAccess } = useStaffPermissions();
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;

  const navigateWithPermission = (targetRoute, permissionRoute = targetRoute) => {
    if (!canAccess(permissionRoute)) {
      toast.error(PERMISSION_DENIED_MESSAGE);
      return;
    }
    navigaet(targetRoute);
  };

  /////////////////////////////get all count in box/////////////////////////////////////////
  const getcountall = async () => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}count-all`,
      );
      if (response.data.success === true) {
        console.log(response.data);
        setCountdata(response.data.details);
      }
    } catch (error) {
      toast.error(error.response?.data || "Failed to load dashboard counts");
    }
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
        route_url: "/Admin/dashboard",
        user_type: usertype,
      };
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        postdata
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
        await getcountall();
      } else {
        setHasPermission(false);
        toast.error(response.data?.message || "You don't have permission to access this page");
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

  if (loader || hasPermission === null) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p className="loader-text">Loading... Please wait</p>
      </div>
    );
  }

  if (hasPermission === false) {
    return (
      <div className="wpWrapper">
        <div className="container-fluid">
          <div className="text-center mt-5">
            <h3 className="text-danger">
              You don't have permission to access this page
            </h3>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="wpWrapper dash_wrap">
        <div className="container-fluid">
          <div className="row g-4">
            <div
              className="col-xl-3 col-lg-4 col-md-6 col-sm-6"
              onClick={() => {
                navigateWithPermission("/Admin/manage-customer");
              }}
            >
              <div className="cardDash shadow-md">

                <div className="iconParent">
                  <div className="cardContent">
                    <h6 className="hd_dash">Clients</h6>
                    <p className="para_dash">
                      <CountUp end={countdata?.no_of_clients} />
                    </p>
                  </div>
                  <div className="iconGrad">
                    <i className="fa fa-user"></i>
                  </div>
                </div>
                <div className="cardBottom bg1">
                  <p>View More</p>
                  <i className="fi fi-rr-angle-double-small-right"></i>
                </div>
              </div>
            </div>
            <div
              className="col-xl-3 col-lg-4 col-md-6 col-sm-6"
              onClick={() => {
                navigateWithPermission("/Admin/managefreight", "/freight-list");
              }}
            >
              <div className="cardDash">
                <div className="iconParent">
                  <div className="cardContent">
                    <h5 className="hd_dash">Freights</h5>
                    <p className="para_dash">
                      <CountUp end={countdata?.no_of_freights} />
                    </p>
                  </div>
                  <div className="iconGrad">
                    <i className="fa fa-plane"></i>
                  </div>
                </div>
                <div className="cardBottom bg2">
                  <p>View More</p>
                  <i className="fi fi-rr-angle-double-small-right"></i>
                </div>
              </div>
            </div>
            <div
              className="col-xl-3 col-lg-4 col-md-6 col-sm-6"
              onClick={() => {
                navigateWithPermission("/Admin/order", "/order/details");
              }}
            >
              <div className="cardDash">
                <div className="iconParent">
                  <div className="cardContent">
                    <h5 className="hd_dash">Orders</h5>
                    <p className="para_dash">
                      <CountUp end={countdata?.no_of_orders} />
                    </p>
                  </div>
                  <div className="iconGrad">
                    <i className="fa fa-truck"></i>
                  </div>
                </div>
                <div className="cardBottom bg3">
                  <p>View More</p>
                  <i className="fi fi-rr-angle-double-small-right"></i>
                </div>
              </div>
            </div>
            <div
              className="col-xl-3 col-lg-4 col-md-6 col-sm-6"
              onClick={() => {
                navigateWithPermission("/Admin/custom-clearance-order", "/clearing-list");
              }}
            >
              <div className="cardDash">
                <div className="iconParent">
                  <div className="cardContent">
                    <h5 className="hd_dash">Clearances</h5>
                    <p className="para_dash">
                      <CountUp end={countdata?.no_of_clearance} />
                    </p>
                  </div>
                  <div className="iconGrad">
                    <i className="fa fa-bars"></i>
                  </div>
                </div>
                <div className="cardBottom bg1">
                  <p>View More</p>
                  <i className="fi fi-rr-angle-double-small-right"></i>
                </div>
              </div>
            </div>
            <div
              className="col-xl-3 col-lg-4 col-md-6 col-sm-6"
              onClick={() => {
                navigateWithPermission("/Admin/calculation-order");
              }}
            >
              <div className="cardDash">
                <div className="iconParent">
                  <div className="cardContent">
                    <h5 className="hd_dash">Clearance Orders</h5>
                    <p className="para_dash">
                      <CountUp end={countdata?.no_Of_clearanceOrder} />
                    </p>
                  </div>
                  <div className="iconGrad">
                    <i className="fa fa-codepen"></i>
                  </div>
                </div>
                <div className="cardBottom bg2">
                  <p>View More</p>
                  <i className="fi fi-rr-angle-double-small-right"></i>
                </div>
              </div>
            </div>
            <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6" onClick={() => { navigateWithPermission('/Admin/KPIDashboard', '/Admin/ClientKPIModule') }}>
              <div className="cardDash">
                <div className="iconParent">
                  <div className="cardContent">
                    <h6 className="hd_dash">Leave</h6>
                    <p className="para_dash"><CountUp end={countdata?.no_of_leaves} /></p>
                  </div>
                  <div className="iconGrad">
                    <i className="fa fa-calendar"></i>
                  </div>
                </div>
                <div className="cardBottom bg2">
                  <p>View More</p>
                  <i className="fi fi-rr-angle-double-small-right"></i>
                </div>
              </div>
            </div>
          </div>
          <div className="chart mt-4">
            <div className="row g-4">
              <div className="col-lg-7 col-md-12">
                <div className="h-100 chartCol card">
                  <h4 className="graph_hd">Freight Status</h4>
                  <div className="chartWrapper">
                    <NegativeValuesBarChart />
                  </div>
                </div>
              </div>
              <div className="col-lg-5 col-md-12">
                <div className="card h-100 pieSpace">
                  <h4 className="graph_hd">Freights</h4>
                  <div className="chartWrapper">
                    <Donutchart />
                  </div>
                  <p className="mb-2 text-center">All Freight</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </>
  );
}
