import React, { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useLocation } from "react-router-dom";

import ActionButton from "../formInputs/buttons/ActionButton";
import CheckboxButton from "../formInputs/buttons/CheckboxButton";
import DatePicker from "../datePicker/DatePicker";
import GuardianAddressBlock from "../addressBlock/GuardianAddressBlock";
import SaveBlock from "../../components/saveBlock/SaveBlock";
import StudentInfoBlock from "../studentInfoBlock/StudentInfoBlock";
import TextField from "../textfield/TextField";

import { GlobalContext } from "../contextProvider/ContextProvider";

import "../../styles/AssessmentExcusals.scss";
import "../../styles/NotesForm.scss";

const AssessmentExcusals = ({
    canSubmit,
    formState,
    guardianInfo,
    handleChange,
    handleOnDateBlur,
    handleSubmit,
    loader,
    open,
    optOutAssessments,
    setOpen,
    showDateErrorMessage,
    studentNumber
}) => {
    const { state } = useContext(GlobalContext);
    const { schoolYearDto, studentInfo } = state;
    const location = useLocation();
    const { pathname } = location;

    const [showOptOutForm, setShowOptOutForm] = useState(false);

    /**
     * Checking the pathname to show student-opt-out form
     */
    useEffect(() => {
        if (pathname.includes("student-opt-out")) {
            setShowOptOutForm(true);
        } else {
            setShowOptOutForm(false);
        }
    }, [pathname, showOptOutForm]);

    return (
        <>
            <div className="page-title">
                {studentInfo && (
                    <div className="page-label-container">
                        <h4>{`State Testing Excusal Form for ${studentInfo?.firstName} ${studentInfo?.lastName}`}</h4>
                        {pathname.includes("/admin") && (
                            <a href="/admin/student-excusals" rel="noreferrer">
                                <ActionButton className="back-to-admin-home" label="Back to Student Excusals" />
                            </a>
                        )}
                    </div>
                )}
            </div>
            {studentInfo && (
                <div className="address-block-container">
                    <StudentInfoBlock studentNumber={studentNumber} />
                    <GuardianAddressBlock guardianInfo={guardianInfo} />
                </div>
            )}
            {showOptOutForm && (
                <div className="mt-4 mb-4 yellow-stroke">
                    <div>
                        <div className="container-title-primary yellow-box">Assessment Coordinator Section</div>
                        <div className="container-title-secondary ms-3 mt-3">
                            Please enter information related to the parent/guardian excusal request below. All fields
                            are required along with at least one excusal action before the form can be submitted. The
                            system will attempt to dispatch a confirmation email to the email address on file (if
                            available) in Infinite Campus for the requesting parent/guardian.
                        </div>
                    </div>
                    <div className="grey-background-container">
                        <div className="select-container">
                            <div className="left-request-container">
                                <div className="request-type-and-date-container mt-3">
                                    <label className="input-heading" htmlFor="requestType">
                                        How was the request made by the guardian:*
                                        <select
                                            id="requestType"
                                            name="requestType"
                                            onChange={handleChange}
                                            value={formState.requestType}
                                        >
                                            <option>-</option>
                                            <option value="PHONE">Phone</option>
                                            <option value="EMAIL">Email</option>
                                            <option value="IN_PERSON">In Person</option>
                                            <option value="LETTER">Letter</option>
                                        </select>
                                    </label>
                                </div>
                                <div className="request-type-and-date-container mt-5">
                                    <DatePicker
                                        error={showDateErrorMessage}
                                        handleOnDateBlur={handleOnDateBlur}
                                        id="requestDate"
                                        label="Date parent/guardian request was received (MM/DD/YYYY)*"
                                        message="Please enter a valid date within the current school year"
                                        max={schoolYearDto?.endDate?.substring(0, 10)}
                                        min={schoolYearDto?.startDate?.substring(0, 10)}
                                        name="requestDate"
                                        onChange={handleChange}
                                        value={formState.requestDate}
                                    />
                                </div>
                            </div>
                            <div className="textfield-container mt-3 mb-2">
                                <TextField
                                    charsUsed={formState.comments.length}
                                    id="comments"
                                    label="Comments/rationale for excusal*"
                                    maxLimit={5000}
                                    name="comments"
                                    onChange={handleChange}
                                    placeholder="Please enter comments/rationale for the excusal request here"
                                    value={formState.comments}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <hr />
            <div>
                <div className="container-title-primary">Parent Acknowledgment</div>
                <div className="container-title-secondary">
                    Prior to selecting assessment(s) for excusal, please review the information below. By submitting an
                    excusal request, you are acknowledging your review of this important information.
                </div>
            </div>
            <div className="grey-background-container">
                <ul>
                    <li>
                        I understand Colorado requires all students enrolled in a public school to participate in state
                        academic assessments as specified in the state law. I also understand that Colorado provides
                        parents the right to excuse their child from state mandated testing.
                    </li>
                </ul>
                <ul>
                    <li>
                        I understand the accuracy of state accountability data is impacted when students do not
                        participate. The true performance of my child’s school and teachers will not be captured in the
                        state-reported achievement and growth scores.
                    </li>
                </ul>
                <ul>
                    <li>
                        I understand by excusing my child from specific state testing, my child and school will not
                        receive this specific data to track progress.
                    </li>
                </ul>
                <ul>
                    <li>
                        I understand my child will not be penalized by the school for not participating in state
                        mandated testing (including, but not limited to, prohibiting school attendance, imposing an
                        unexcused absence, or participation in extracurricular activities).
                    </li>
                </ul>
                <ul>
                    <li>
                        I understand by selecting the following assessments, I am also excusing my child from the
                        alternate forms of the assessment:
                        <div style={{ paddingLeft: "10px" }}>
                            <strong>(CoAlt: Alternate Science and Social Studies)</strong>
                        </div>
                        <div style={{ paddingLeft: "10px" }}>
                            <strong>(CoAlt: Alternate English Language Arts and Mathematics - DLM)</strong>
                        </div>
                    </li>
                </ul>
                <ul>
                    <li>
                        Although on-site supervision cannot be guaranteed for students who do not take the
                        state-mandated assessments, schools may use staff and volunteer resources to the best of their
                        abilities to provide on-site supervision. Please check with your school for availability.
                    </li>
                </ul>
            </div>
            <hr />
            <div>
                <div className="container-title-primary">Available Assessment Excusals</div>
                <div className="container-title-secondary">
                    Based on the selected student&apos;s current grade and/or school, the following assessments are
                    available for excusal:
                </div>
            </div>
            <div className="grey-background-container">
                <div className="excusals-outer-container">
                    {optOutAssessments &&
                        optOutAssessments.length > 0 &&
                        optOutAssessments.map((dto, index) => {
                            const uniqueKey = `opt-out-test-${index}`;
                            const { optOutTests } = formState;
                            const checkedButton = optOutTests.find(
                                (obj) => parseInt(obj.optOutLocation, 10) === parseInt(dto.key, 10)
                            );
                            return (
                                <div key={uniqueKey}>
                                    <CheckboxButton
                                        assessment={dto}
                                        handleChange={handleChange}
                                        isChecked={Boolean(checkedButton)}
                                        id={`checkbox-${index}`}
                                        loader={loader}
                                    />
                                </div>
                            );
                        })}
                    {!optOutAssessments ||
                        (optOutAssessments.length === 0 && (
                            <div>
                                <strong>No assessments available for parent excusal at this time.</strong>
                            </div>
                        ))}
                </div>
            </div>
            <hr />
            <div>
                <div className="container-title-primary">Links to DCSD Policy, Colorado Statute and Legislation</div>
                <div className="container-title-secondary">
                    The following links provide additional information about state assessments and the excusal process.
                </div>
            </div>
            <div className="grey-background-container">
                <div className="links-container">
                    <ul>
                        <li>
                            <a
                                className="link-color"
                                href="https://douglaspublic.ic-board.com/Reference_Library/ESB_Policies_and_Regulations/Policies//IK%20State-Mandated%20Assessments.pdf"
                                rel="noreferrer"
                                target="_blank"
                            >
                                {" "}
                                DCSD Board Policy (IK)
                            </a>
                        </li>
                    </ul>
                    <ul>
                        <li>
                            <a
                                className="link-color"
                                href="http://www.cde.state.co.us/communications/stateandfederalassessmentrequirements"
                                rel="noreferrer"
                                target="_blank"
                            >
                                Colorado Assessment Program (C.R.S. 22-7-409 (d)(I)(A))
                            </a>
                        </li>
                    </ul>
                    <ul>
                        <li>
                            <a
                                className="link-color"
                                href="https://www.cde.state.co.us/communications/2024assessmentfamilyen"
                                rel="noreferrer"
                                target="_blank"
                            >
                                The Role of State Assessments in Increasing Academic Achievement
                            </a>
                        </li>
                    </ul>
                    <ul>
                        <li>
                            <a
                                className="link-color"
                                href="https://www.cde.state.co.us/coloradoliteracy/generalinfo-parents"
                                rel="noreferrer"
                                target="_blank"
                            >
                                About the Colorado READ Act
                            </a>
                        </li>
                    </ul>
                    <span style={{ marginLeft: "30px", marginTop: "-15px", paddingBottom: "10px" }}>
                        The <strong>Colorado Reading to Ensure Academic Development Act (Colorado READ Act)</strong> was
                        passed by the Colorado legislature in 2012, giving the state the guiding philosophy, structure
                        and resources to get children reading at grade level by the time they enter the fourth grade.
                        For specific excusal requests, parents should reach out to their school&apos;s READ Contact.
                        Thank you.
                    </span>
                    <ul className="READ-child">
                        <li>
                            <a
                                className="link-color"
                                href="https://www.cde.state.co.us/communications/20180515readactoverview"
                                rel="noreferrer"
                                target="_blank"
                            >
                                Learn more about the READ Act with this overview
                            </a>
                        </li>
                    </ul>
                    <ul className="READ-child">
                        <li>
                            <a
                                className="link-color"
                                href="https://www.cde.state.co.us/coloradoliteracy/19readreportpdf"
                                rel="noreferrer"
                                target="_blank"
                            >
                                Read the READ Act legislative report
                            </a>
                        </li>
                    </ul>
                    <ul className="READ-child">
                        <li>
                            <a
                                className="link-color"
                                href="https://www.cde.state.co.us/communications/spanish-read-act-parent-fact-sheet"
                                rel="noreferrer"
                                target="_blank"
                            >
                                Spanish READ Act Parent Fact Sheet
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
            <SaveBlock
                canSubmit={canSubmit}
                formState={formState}
                handleSubmit={handleSubmit}
                loader={loader}
                open={open}
                optOutAssessments={optOutAssessments}
                setOpen={setOpen}
            />
        </>
    );
};

AssessmentExcusals.propTypes = {
    canSubmit: PropTypes.bool,
    disableCheckboxButton: PropTypes.bool,
    formState: PropTypes.oneOfType([PropTypes.object]).isRequired,
    guardianInfo: PropTypes.oneOfType([PropTypes.object]),
    handleChange: PropTypes.func.isRequired,
    handleOnDateBlur: PropTypes.func.isRequired,
    handleSubmit: PropTypes.func.isRequired,
    loader: PropTypes.bool,
    open: PropTypes.string,
    optOutAssessments: PropTypes.instanceOf(Array),
    setOpen: PropTypes.func.isRequired,
    showDateErrorMessage: PropTypes.bool,
    studentNumber: PropTypes.string
};

AssessmentExcusals.defaultProps = {
    canSubmit: false,
    disableCheckboxButton: false,
    guardianInfo: null,
    loader: false,
    open: null,
    optOutAssessments: null,
    setOpen: null,
    showDateErrorMessage: false,
    studentNumber: ""
};

export default AssessmentExcusals;
