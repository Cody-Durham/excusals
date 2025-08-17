import React, { useState } from "react";
import PropTypes, { oneOfType } from "prop-types";

import ActionButton from "./formInputs/buttons/ActionButton";
import DcsdDialog from "./modals/DcsdDialog";
import Pager from "../components/formComponents/facetedSearch/Pager";
import SacRequestDetailsForm from "./formComponents/forms/SacRequestDetailsForm";

import { formatDateNoString } from "../utils/DateFormatter";

const ExcusalsTable = ({ excusals, facetPagination, sacData, setPageNum }) => {
    const [open, setOpen] = useState("false");
    const [selectedExcusal, setSelectedExcusal] = useState(null);

    /**
     * @returns an Action Button that is used in the modal
     */
    const getBackToDashboardActions = () => {
        return (
            <ActionButton
                ariaLabel="close the dialog"
                className="action-button-reg"
                label="Close"
                onClick={() => {
                    setOpen("false");
                }}
            />
        );
    };

    return (
        <>
            <div className="students-table">
                <table className="mt-4">
                    <thead className="sticky-top z-1">
                        <tr>
                            <th>Created Date</th>
                            <th>Student State ID</th>
                            <th>Student Number</th>
                            <th>Student School</th>
                            <th>Student Name</th>
                            <th>Student Grade</th>
                            <th>CoAlt</th>
                            <th>Assessment Name</th>
                            <th>Submitted By</th>
                            <th>Guardian Email</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {excusals.length > 0 &&
                            excusals.map((excusal, index) => {
                                const uniqueKey = `excusal-${excusal.key}-${index}`;
                                const stripe = index % 2 === 0 ? "" : "stripe";
                                const match = excusal.status === "NOT_EXCUSED" ? "yellow" : "";
                                const combineYellowWithGreyClass = match ? "yellow" : stripe;
                                let englishStatus;

                                if (excusal.status === "EXCUSED") {
                                    englishStatus = "Excused";
                                }
                                if (excusal.status === "NOT_EXCUSED") {
                                    englishStatus = "Not Excused";
                                }
                                return (
                                    <tr className={combineYellowWithGreyClass} key={uniqueKey}>
                                        <td style={{ whiteSpace: "nowrap" }}>
                                            {formatDateNoString(excusal?.optOutDateDisplay?.split("T")[0])}
                                        </td>
                                        <td>{excusal.stateId}</td>
                                        <td>{excusal.studentNumber}</td>
                                        <td>{excusal.schoolLocationName}</td>
                                        <td>{`${excusal.lastName}, ${excusal.firstName}`}</td>
                                        <td>{excusal.gradeName}</td>
                                        <td className="center">
                                            {excusal.coAlt.toString().toLowerCase() === "true" ? "Yes" : "No"}
                                        </td>
                                        <td>{excusal.optOutAssessmentName || "NA"}</td>
                                        <td>
                                            {excusal.requestType !== null ? (
                                                <div className="sac-link-container">
                                                    <button
                                                        className="sac-link"
                                                        onClick={() => {
                                                            setSelectedExcusal(excusal);
                                                            setOpen("view-sac-data");
                                                        }}
                                                    >
                                                        SAC
                                                    </button>
                                                </div>
                                            ) : (
                                                excusal.userFullName
                                            )}
                                        </td>
                                        <td>
                                            {excusal.requestedGuardianEmail
                                                ? excusal.requestedGuardianEmail
                                                : excusal.userEmail}
                                        </td>
                                        <td style={{ minWidth: "110px" }}>{englishStatus}</td>
                                    </tr>
                                );
                            })}
                        {excusals.length === 0 && (
                            <tr>
                                <td className="center first last" colSpan={13}>
                                    <div>No Students Found</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {facetPagination && excusals.length > 0 && (
                <div>
                    <Pager facetPagination={facetPagination} setPageNum={setPageNum} />
                </div>
            )}
            <DcsdDialog
                actions={getBackToDashboardActions()}
                ariaLabel="SAC Data Entered on guardians behalf"
                hasCloseX
                id="view-sac-data"
                onHide={() => {
                    setOpen("false");
                }}
                open={open}
                title="SAC Request Details"
            >
                {sacData && selectedExcusal && (
                    <SacRequestDetailsForm sacData={sacData} selectedExcusal={selectedExcusal} />
                )}
            </DcsdDialog>
        </>
    );
};

ExcusalsTable.propTypes = {
    excusals: PropTypes.instanceOf(Array),
    facetPagination: oneOfType([PropTypes.object]),
    sacData: PropTypes.instanceOf(Array),
    setPageNum: PropTypes.func.isRequired
};

ExcusalsTable.defaultPropTypes = {
    excusals: null,
    facetPagination: null
};

export default ExcusalsTable;
