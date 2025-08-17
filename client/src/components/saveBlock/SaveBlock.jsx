import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";

import ActionButton from "../formInputs/buttons/ActionButton";
import DcsdDialog from "../modals/DcsdDialog";
import Icon from "../icon/Icon";
import LoadingSvg from "../loadingSvg/LoadingSvg";

import { GlobalContext } from "../contextProvider/ContextProvider";
import { GUARDIAN_DASHBOARD } from "../../utils/auth/config";

import "../../styles/SaveBlock.scss";

/**
 * @name SaveBlock
 * @param {func} handleSubmit,
 * @param {string} open,
 * @param {func} setOpen,
 * @returns {JSX.Element}
 */
const SaveBlock = ({ canSubmit, formState, handleSubmit, loader, open, setOpen }) => {
    const navigate = useNavigate();
    const { state } = useContext(GlobalContext);

    const { studentInfo, userDetails } = state || {};
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        if (userDetails) {
            const { roleDtos } = userDetails;
            const findAdmin = roleDtos?.some(
                (item) => item.role === "ASSESSMENT_EXCUSAL_DAC" || item.role === "ASSESSMENT_EXCUSAL_SAC"
            );
            setIsAdmin(findAdmin);
        }
    }, [userDetails]);

    const message1 = (
        <div>
            Please confirm that you would like to opt out{" "}
            <strong>
                {studentInfo?.firstName} {studentInfo?.lastName}
            </strong>{" "}
            from the state assessments you selected.
            {formState.optOutTests?.length > 0 &&
                formState.optOutTests.map((item, index) => {
                    const uniqueKey = `assessment-dialog-text${index}`;

                    return (
                        <div style={{ marginTop: "20px", fontWeight: "550" }} key={uniqueKey}>
                            <div className="excusals-dialog-container">
                                <div className="excusal-dialog-icon">
                                    <Icon
                                        className="icon-spacing"
                                        fill="#0669B3"
                                        height={25}
                                        iconName="EXCUSAL"
                                        width={25}
                                    />
                                    <div>{item.optOutAssessmentName}</div>
                                </div>
                            </div>
                        </div>
                    );
                })}
        </div>
    );

    const message2 = (
        <div>
            Please confirm that you would like to remove the state assessment excusal(s) you previously requested for
            student{" "}
            <strong>
                {studentInfo?.firstName} {studentInfo?.lastName}
            </strong>{" "}
            .
        </div>
    );
    const getBackToDashboardActions = () => {
        return (
            <>
                <ActionButton
                    ariaLabel="close the dialog"
                    className="action-button-cancel"
                    label="Cancel"
                    onClick={() => {
                        setOpen("false");
                    }}
                />
                <ActionButton
                    ariaLabel="Navigate back to dashboard"
                    className="action-button-reg"
                    disable={loader}
                    label="Submit"
                    onClick={() => {
                        handleSubmit();
                    }}
                />
                {loader && (
                    <div className="dialog-loader">
                        <LoadingSvg />
                    </div>
                )}
            </>
        );
    };

    return (
        <>
            <div className="save-block-container">
                <div className="save-button-container">
                    {isAdmin ? (
                        <ActionButton
                            ariaLabel="navigate back to dashboard"
                            onClick={() => {
                                setOpen("back-to-dashboard");
                                sessionStorage.clear();
                                navigate("/admin/student-excusals");
                            }}
                            label="Back to Student Excusals"
                        />
                    ) : (
                        <ActionButton
                            ariaLabel="navigate back to dashboard"
                            onClick={() => {
                                setOpen("back-to-dashboard");
                                sessionStorage.clear();
                                window.location.replace(GUARDIAN_DASHBOARD);
                            }}
                            label="Back to Guardian Dashboard"
                        />
                    )}
                    <ActionButton
                        ariaLabel="Submit Student Excusal(s)"
                        disable={!canSubmit}
                        label="Confirm and Proceed"
                        onClick={() => {
                            setOpen("save-confirmation");
                        }}
                    />
                </div>
            </div>
            <DcsdDialog
                actions={getBackToDashboardActions()}
                ariaLabel="Save confirmation for Assessment Excusals"
                hasCloseX
                id="save-confirmation"
                onHide={() => {
                    setOpen("false");
                }}
                open={open}
                title="Assessment Excusal(s) Confirmation"
            >
                {formState?.optOutTests.length > 0 && message1}
                {formState?.optOutTests.length === 0 && message2}
            </DcsdDialog>
        </>
    );
};

SaveBlock.propTypes = {
    canSubmit: PropTypes.bool,
    className: PropTypes.string,
    formState: PropTypes.oneOfType([PropTypes.object]),
    handleSubmit: PropTypes.func,
    loader: PropTypes.bool,
    open: PropTypes.string,
    setOpen: PropTypes.func.isRequired,
    studentNumber: PropTypes.string
};

SaveBlock.defaultProps = {
    canSubmit: false,
    formState: null,
    loader: false,
    open: "false"
};

export default SaveBlock;
