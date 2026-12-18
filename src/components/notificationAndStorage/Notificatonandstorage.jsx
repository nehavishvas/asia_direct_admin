import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import CustomPagination from "../common/CustomPagination";
export default function Notificatonandstorage() {
  const userdata = JSON.parse(localStorage.getItem("data123") || "{}");
  const userid = userdata?.id;
  const usertype = userdata?.user_type;
  const pageSize = 10;
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [loader, setLoader] = useState(false);
  const [hasPermission, setHasPermission] = useState(null);
  const filteredData = data.filter((item) =>
    (item.freight_number?.toLowerCase() || "").includes(
      searchQuery.toLowerCase()
    )
  );
  const totalPage = Math.ceil(filteredData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentdata = filteredData.slice(startIndex, endIndex);
  const checkPermission = async () => {
    try {
      setLoader(true);
      if (!userid || !usertype) {
        setHasPermission(false);
        return;
      }
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}CheckPermission`,
        {
          staff_id: userid,
          route_url: "/GetAllFreightDocs",
          user_type: usertype,
        }
      );
      if (response.data && response.data.success === true) {
        setHasPermission(true);
        await getdata();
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
  const getdata = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BASE_URL}GetAllFreightDocs`
      );
      setData(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };
    const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };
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
            <h3 className="text-danger">You don't have permission to access this page</h3>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="wpWrapper">
      <div className="container-fluid">
        <div className="">
          <div className="card-body d-flex justify-content-end searchManageFre">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              className="form-control w-25"
              placeholder="Search"
            />
          </div>
          <div className="row manageFreight">
            <div className="table-responsive mt-4">
              <table className="table table-striped tableICon">
                <thead>
                  <tr>
                    <th>SR NO.</th>
                    <th>Freight Number</th>
                    <th>Client Name</th>
                    <th>View</th>
                  </tr>
                </thead>
                <tbody>
                  {currentdata.length > 0 ? (
                    currentdata.map((item, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{item.freight_number}</td>
                        <td>{item.client_name}</td>
                        <td>
                          <Link to={`/Admin/viewdocument/${item.id}`}>
                            View
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="text-center">
                        No records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <CustomPagination
                currentPage={currentPage}
                totalPages={totalPage}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
