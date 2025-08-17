import React from "react";
import { Route, Routes } from "react-router-dom";

import AdminHome from "./segments/AdminHome";
import AdminManageAssessments from "./segments/AdminManageAssessment";
import AdminSacAndDacSetup from "./segments/AdminSacAndDacSetup";
import AdminStudentExcusals from "./segments/AdminStudentExcusals";

import Home from "./segments/Home";
import Interrupt from "./components/Interrupt";
import Layout from "./components/Layout";
import LoadTestHome from "./components/LoadTestHome";
import Login from "./components/Login";
import Main from "./components/Main";
import NotFound from "./components/NotFound";
import PrivateRoute from "./components/privateRoute/PrivateRoute";
import OptOutStudent from "./segments/OptOutStudent";

/**
 * Routing for the DUO Bypass Login
 * @name App
 * @return {{}}
 */
const App = () => {
    return (
        <Routes>
            <Route path="/" element={<PrivateRoute />}>
                <Route path="/" element={<Main />} />
            </Route>

            {/* Admin */}
            <Route path="/admin" element={<NotFound />} />
            <Route path="/admin/home" element={<PrivateRoute />}>
                <Route path="/admin/home" element={<AdminHome />} />
            </Route>
            <Route path="/admin/student-excusals" element={<PrivateRoute />}>
                <Route path="/admin/student-excusals" element={<AdminStudentExcusals />} />
            </Route>
            <Route path="admin/setup" element={<NotFound />} />
            <Route path="/admin/setup/:roleType" element={<PrivateRoute />}>
                <Route path="/admin/setup/:roleType" element={<AdminSacAndDacSetup />} />
            </Route>
            {/* assessment excusal */}
            <Route path="/admin/manage-assessments" element={<PrivateRoute />}>
                <Route path="/admin/manage-assessments" element={<AdminManageAssessments />}>
                    <Route path="/admin/manage-assessments/:action" element={<AdminManageAssessments />} />
                    <Route path="/admin/manage-assessments/:action/:id" element={<AdminManageAssessments />} />
                </Route>
            </Route>
            {/* guardian ID & student ID */}
            <Route path="/admin/student-opt-out" element={<NotFound />} />
            <Route path="/admin/student-opt-out/:guardianId" element={<NotFound />} />
            <Route path="/admin/student-opt-out/:guardianId/:studentNumber" element={<PrivateRoute />}>
                <Route path="/admin/student-opt-out/:guardianId/:studentNumber" element={<OptOutStudent />} />
            </Route>

            {/* Parent */}
            <Route path="/home" element={<NotFound />} />
            <Route path="/home/:number" element={<PrivateRoute />}>
                <Route path="/home/:number" element={<Home />} />
            </Route>
            <Route path="/login-welcome" element={<Interrupt />} />
            <Route path="/notFound" element={<NotFound />} />
            <Route default element={<NotFound />} />
            {/* Development ONLY */}
            {process.env.NODE_ENV !== "production" && (
                <>
                    <Route path="/backdoor" exact element={<Login />} />
                    <Route path="/layout" element={<Layout />} />

                    <Route path="/loadtest" exact element={<NotFound />} />
                    <Route path="/loadtest/home" exact element={<NotFound />} />

                    <Route path="/loadtest/parent/:userName/:number" element={<PrivateRoute />}>
                        <Route path="/loadtest/parent/:userName/:number" element={<LoadTestHome />} />
                    </Route>
                    <Route path="/loadtest/admin/:userName" element={<PrivateRoute />}>
                        <Route path="/loadtest/admin/:userName" element={<LoadTestHome />} />
                    </Route>
                </>
            )}
        </Routes>
    );
};

export default App;
