import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import AdminComponent from "../components/AdminComponent.jsx";
import AdminHeader from "../components/header/AdminHeader.jsx";
import RbA from "../components/rba/RbA.jsx";
import Toolbar from "../components/Toolbar.jsx";

import { GlobalContext } from "../components/contextProvider/ContextProvider.jsx";

import "react-toastify/dist/ReactToastify.css";
import "../styles/global/Global.scss";

/**
 * @name AdminHome
 * @returns {JSX.Element}
 */
const AdminHome = () => {
    const { state } = useContext(GlobalContext);
    const { userDetails } = state;

    const navigate = useNavigate();

    const allowedRolesArray = ["ASSESSMENT_EXCUSAL_DAC"];

    /**
     * @name handleRouting
     * @returns
     */
    const handleRouting = (e) => {
        const { name } = e.target;
        if (name === "excusals") {
            navigate("/admin/student-excusals");
        }
        if (name === "dacSetup") {
            navigate("/admin/setup/dac");
        }
        if (name === "sacSetup") {
            navigate("/admin/setup/sac");
        }
        if (name === "manageAssessments") {
            navigate("/admin/manage-assessments");
        }
    };

    return (
        <RbA allowedRoles={allowedRolesArray} redirect="/notFound">
            <AdminHeader />
            <ToastContainer style={{ width: "50%" }} />
            <div className="gutter-95">
                <Toolbar label="Assessment Excusals Manager" />
                <AdminComponent
                    handleRouting={handleRouting}
                    header="Student Excusals"
                    icon="HAMBURGER"
                    message1="View and/or excuse students from assessments"
                    name="excusals"
                    userDetails={userDetails}
                />
                <AdminComponent
                    handleRouting={handleRouting}
                    header="DAC Setup"
                    icon="HAMBURGER"
                    message1="Manage DAC access for employees"
                    name="dacSetup"
                    userDetails={userDetails}
                />
                <AdminComponent
                    handleRouting={handleRouting}
                    header="SAC Setup"
                    icon="HAMBURGER"
                    message1="Manage SAC access for employees"
                    name="sacSetup"
                    userDetails={userDetails}
                />
                <AdminComponent
                    handleRouting={handleRouting}
                    header="Manage Assessments for Excusal"
                    icon="HAMBURGER"
                    message1="Add/update assessments for excusal, including setting the 
participating schools and applicable grades for each assessment"
                    name="manageAssessments"
                    userDetails={userDetails}
                />
                <hr />
            </div>
        </RbA>
    );
};

export default AdminHome;
