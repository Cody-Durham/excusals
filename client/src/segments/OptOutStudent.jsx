import React, { useCallback, useContext, useEffect, useReducer, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";

import AdminHeader from "../components/header/AdminHeader";
import AssessmentDao from "../dao/AssessmentDao";
import AssessmentExcusals from "../components/formComponents/AssessmentExcusals";
import BreadCrumb from "../components/breadCrumb/BreadCrumb";
import IpDao from "../dao/IpDao";
import FormReducer from "../utils/FormReducer";
import LoadingSvg from "../components/loadingSvg/LoadingSvg";
import Rba from "../components/rba/RbA";
import StudentInfoDao from "../dao/StudentInfoDao";
import Toolbar from "../components/Toolbar";
import WindowAndPermissionDialog from "../components/modals/WindowAndPermissionDialog";

import { formatDateAndTime, isValidDate } from "../utils/DateFormatter";
import { GlobalContext } from "../components/contextProvider/ContextProvider";

const OptOutStudent = () => {
    const { dispatch, state } = useContext(GlobalContext);
    const { activeWindow, schoolYearDto, studentInfo, token, userDetails } = state;
    const { studentNumber, guardianId } = useParams();
    const navigate = useNavigate();

    const allowedRolesArray = ["ASSESSMENT_EXCUSAL_SAC", "ASSESSMENT_EXCUSAL_DAC"];

    const initialFormState = {
        comments: "",
        optOutTests: [],
        requestDate: "",
        requestType: ""
    };

    const [allActionWindows, setAllActionWindows] = useState(null);
    const [activeWindowFlag, setActiveWindowFlag] = useState(false);
    const [canSubmit, setCanSubmit] = useState(false);
    const [guardianInfo, setGuardianInfo] = useState(null);
    const [httpHeader, setHttpHeader] = useState(null);
    const [isChecked, setIsChecked] = useState(false);
    const [loader, setLoader] = useState(false);
    const [open, setOpen] = useState("false");
    const [optOutAssessments, setOptOutAssessments] = useState(null);
    const [showDateErrorMessage, setShowDateErrorMessage] = useState(false);
    const [sorryTitle, setSorryTitle] = useState("");
    const [sorryMessage, setSorryMessage] = useState("");
    const [studentExcusals, setStudentExcusals] = useState(null);
    const [withinDateRange, setWithinDateRange] = useState(false);

    const [formState, formDispatch] = useReducer(FormReducer, initialFormState);

    const handleChange = (e, dto = null) => {
        const { checked, name, value } = e.target;
        const tempFormState = formState;
        const { optOutTests } = tempFormState;

        if (dto) {
            if (checked) {
                let data = {
                    httpHeader,
                    key: null,
                    optOutLocation: dto.key,
                    optOutAssessmentName: dto?.optOutAssessmentName,
                    schoolYearKey: schoolYearDto.key,
                    status: "EXCUSED",
                    studentNumber: studentInfo.studentNumber,
                    userGuid: userDetails.uid
                };

                const match = studentExcusals?.filter(
                    (obj) => parseInt(obj.optOutLocation, 10) === parseInt(dto.key, 10)
                );
                if (match && match.length > 0) {
                    data = match[0];
                }
                optOutTests.push(data);
            } else {
                const match = optOutTests.filter((obj) => parseInt(obj.optOutLocation, 10) !== parseInt(dto.key, 10));
                tempFormState.optOutTests = match;
            }
            // This handles the checkbox button (excusal type)
            formDispatch({
                type: "reset",
                payload: { ...tempFormState }
            });
        }

        // This handles the formDispatch for the Coordinators section
        if (["comments", "requestDate", "requestType"].includes(name)) {
            formDispatch({
                type: "text",
                field: name,
                payload: value
            });
        }
    };

    /**
     * POST / PUT students opt out selections
     */
    const handleSubmit = () => {
        if (schoolYearDto && studentInfo && userDetails && guardianId) {
            const { optOutTests } = formState;
            let options;

            if (optOutTests && optOutTests.length > 0) {
                const dtos = optOutTests.reduce((results, dto) => {
                    const tempDto = dto;
                    tempDto.comments = formState.comments;
                    tempDto.requestDate = `${formState.requestDate} 00:00:00`;
                    tempDto.requestType = formState.requestType;
                    tempDto.requestedGuardianIcid = guardianId;

                    results.push(tempDto);

                    return results;
                }, []);
                options = {
                    action: "studentOptOutPost",
                    data: dtos,
                    guid: userDetails.uid,
                    studentNumber: studentInfo.studentNumber,
                    schoolYearKey: schoolYearDto.key,
                    token
                };
            } else {
                const data = {
                    comments: formState.comments,
                    httpHeader,
                    requestDate: `${formState.requestDate} 00:00:00`,
                    requestType: formState.requestType,
                    requestedGuardianIcid: parseInt(guardianId, 0),
                    schoolYearKey: schoolYearDto?.key,
                    status: "NOT_EXCUSED",
                    studentNumber,
                    userGuid: userDetails.uid
                };
                options = {
                    action: "sacRemoveExcusals",
                    data,
                    studentNumber,
                    schoolYearKey: schoolYearDto.key,
                    token
                };
            }
            setLoader(true);
            StudentInfoDao(options).then((response) => {
                if (response) {
                    emailGuardian();
                    toast.success("Student Excusal(s) have been successfully saved", {
                        autoClose: false
                    });
                    const { payload } = response.data;
                    // There will only be a payload if there is an excusal in the database
                    if (payload) {
                        const tempFormState = formState;
                        tempFormState.optOutTests = [...payload];

                        formDispatch({
                            type: "reset",
                            payload: { ...tempFormState }
                        });
                    }
                    setTimeout(() => {
                        navigate("/admin/student-excusals");
                    }, 3000);
                }
            });
        }
    };

    /**
     * @name handleOnDateBlur
     * @param {*} e
     * Check to see if a hand-entered input value is a valid date in type
     */
    const handleOnDateBlur = (e) => {
        const { value } = e.target;
        if (!isValidDate(value)) {
            setShowDateErrorMessage(true);
            toast.dismiss();
        }
    };

    /**
     * Email the Parent or Guardian (if theres an email) on submit
     */
    const emailGuardian = useCallback(() => {
        if (studentNumber && schoolYearDto && guardianInfo && token && guardianInfo?.email?.length > 0) {
            const options = {
                action: "sacEmail",
                studentNumber,
                username: guardianInfo.username,
                schoolYearKey: schoolYearDto.key,
                token
            };
            AssessmentDao(options).then(() => {
                toast.success(`Email successfully sent to ${guardianInfo.email}`, { autoClose: false });
            });
        }
    }, [guardianInfo, studentNumber, schoolYearDto, token]);

    /**
     * Get the school year date range to check validation for the date picker
     */
    const dateRangeValidation = useCallback(() => {
        if (schoolYearDto) {
            const times = {
                begin: schoolYearDto.startDate.substring(0, 10),
                end: schoolYearDto.endDate.substring(0, 10)
            };
            const chosenDate = `${formState?.requestDate}`;
            const date = new Date(chosenDate);
            const year = date.getFullYear();

            if (chosenDate >= times.begin && chosenDate <= times.end) {
                setWithinDateRange(true);
                setShowDateErrorMessage(false);
            } else {
                setWithinDateRange(false);
                setShowDateErrorMessage(true);

                if (year > 2000) {
                    toast.dismiss();
                    toast.error("Please enter a valid date within the current school year.", { autoClose: 5000 });
                }
            }
        }
    }, [formState, schoolYearDto]);

    /**
     * This is getting the window dates for Parent Request
     * The values (times) are being used in the out-of-bounds dialog
     * @name getWindowDates
     * @returns an object of Start and End times
     */
    const getWindowDates = useCallback(() => {
        if (allActionWindows) {
            const findDates = allActionWindows.find((obj) => obj.action === "PARENT_REQUEST");

            if (findDates) {
                const { endDate, startDate } = findDates;
                const times = {
                    end: formatDateAndTime(endDate),
                    start: formatDateAndTime(startDate)
                };

                return times;
            }
        }
        return false;
    }, [allActionWindows]);

    /**
     * Call the method when theres a date input in the date picker
     */
    useEffect(() => {
        if (formState.requestDate.length > 9 && formState.requestDate) {
            dateRangeValidation();
        }
    }, [dateRangeValidation, formState.requestDate]);

    /**
     * Check to see if the submit button can be enabled
     * If 1st time in, they can not save empty excusal
     */
    useEffect(() => {
        if (
            withinDateRange &&
            formState.comments?.trim() !== "" &&
            formState.requestDate !== "" &&
            formState.requestType !== "" &&
            formState.requestType !== "Request Type" &&
            ((studentExcusals === null && formState.optOutTests?.length !== 0) || studentExcusals)
        ) {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    }, [canSubmit, formState, studentExcusals, withinDateRange]);

    /**
     * Get student data
     * StudentInfo (studentNumber) is getting passed from student-excusals on button click
     * But if they refresh then we need to see if we have studentInfo.
     * If not, go get it
     * Send Student Data to to Student Address Block
     */
    useEffect(() => {
        if (token && !studentInfo) {
            const options = {
                action: "studentInfoByNumberGet",
                studentNumber,
                token
            };
            StudentInfoDao(options).then((response) => {
                if (response) {
                    const { errors, payload } = response.data;
                    if (payload) {
                        dispatch({
                            type: "StudentInfo",
                            studentInfo: payload
                        });
                    } else if (errors && errors.length > 0) {
                        let errorMessage =
                            "There was a problem retrieving Student's information. If it persists please contact DCSD support.";
                        if (errors && errors.length > 0) {
                            errorMessage = `${errorMessage}:\n${errors.join("\n")}`;
                        }
                        toast.error(`${errorMessage}`, {
                            autoClose: false,
                            closeOnClick: true,
                            style: { width: "100%", whiteSpace: "break-spaces" }
                        });
                    }
                }
            });
        }
    }, [dispatch, studentNumber, studentInfo, token]);

    /**
     * Set the guardian information based off if the guardian in the studentInfo DTO
     * Match on GuardianId from params
     */
    useEffect(() => {
        if (guardianId && studentInfo && !guardianInfo) {
            const { guardians } = studentInfo;

            const findSelectedGuardian = guardians.find(
                // params guardianId === any match in the guardians array
                (obj) => parseInt(obj.key, 10) === parseInt(guardianId, 10)
            );
            if (findSelectedGuardian) {
                setGuardianInfo(findSelectedGuardian);
            } else {
                setGuardianInfo(null);
            }
        }
    }, [guardianId, guardianInfo, studentInfo]);

    /**
     * Get ALL Action Controls
     */
    useEffect(() => {
        if (schoolYearDto && token && !allActionWindows) {
            const options = {
                action: "allActionWindowsRead",
                schoolYearKey: schoolYearDto.key,
                token
            };
            setLoader(true);
            AssessmentDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        setAllActionWindows(payload);
                    }
                }
                setLoader(false);
            });
        }
    }, [allActionWindows, schoolYearDto, token]);

    /**
     * Check for the school review window to determine to show out of bounds or not
     */
    useEffect(() => {
        if (activeWindow) {
            const findSchoolReviewWindow = activeWindow.filter((obj) => obj.action === "SCHOOL_REVIEW");
            if (findSchoolReviewWindow && findSchoolReviewWindow.length > 0) {
                setActiveWindowFlag(true);
            } else {
                setActiveWindowFlag(false);
                const message = (
                    <div>
                        The window for student assessment excusals is currently closed. Please return when the window
                        opens on <u>{getWindowDates().start}</u>. Assessment excusals can be submitted until{" "}
                        <u>{getWindowDates().end}</u>. Thank you.
                    </div>
                );
                setActiveWindowFlag(false);
                setSorryTitle("Assessment Excusals Window Closed");
                setSorryMessage(message);
                setOpen("out-of-bounds");
            }
        }
    }, [activeWindow, getWindowDates]);

    /**
     * Get all Active windows.
     * If no "SCHOOL_REVIEW" in payload, then render out-of-bounds modal
     * Send activeWindow (all active windows) to context
     */
    useEffect(() => {
        if (token && schoolYearDto && allActionWindows && !activeWindow) {
            const options = {
                action: "activeWindowRead",
                schoolYearKey: schoolYearDto?.key,
                params: {
                    differentiator: 1
                },
                token
            };
            setLoader(true);
            AssessmentDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        dispatch({
                            type: "ActiveWindow",
                            activeWindow: payload
                        });
                    }
                }
                setLoader(false);
            });
        }
    }, [activeWindow, allActionWindows, dispatch, getWindowDates, schoolYearDto, token]);

    /**
     * Get tests, student(s) list of excusals
     */
    useEffect(() => {
        if (studentNumber && token && !optOutAssessments) {
            const options = {
                action: "optOutByStudentNumberRead",
                studentNumber,
                token
            };
            StudentInfoDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        const sortedPayload = payload.sort((a, b) => {
                            return a.optOutAssessmentName > b.optOutAssessmentName ? 1 : -1;
                        });
                        setOptOutAssessments(sortedPayload);
                    }
                }
            });
        }
    }, [optOutAssessments, studentNumber, token]);

    /**
     * Gets the users IP address to pass to server
     */
    useEffect(() => {
        if (!httpHeader) {
            let tempHeader = window.navigator.userAgent;
            const options = {
                action: "clientIpRead",
                params: {
                    format: "json"
                }
            };
            IpDao(options).then((response) => {
                if (response) {
                    tempHeader = `${tempHeader} IP Address:${response.data}`;
                }
                setHttpHeader(tempHeader);
            });
        }
    }, [httpHeader]);

    /**
     * GET the students excusals that they've opted out of
     */
    useEffect(() => {
        // studentNumber is studentNumber coming from params
        if (studentNumber && schoolYearDto && !studentExcusals) {
            const options = {
                action: "studentExcusalsRead",
                schoolYearKey: schoolYearDto.key,
                studentNumber,
                token
            };
            StudentInfoDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload && payload.length > 0) {
                        const tempFormState = formState;
                        // Check to see if there are any comments, requestDate, requestType
                        const noComments = payload.filter((obj) => obj.comments === null);
                        const noRequestDate = payload.filter((obj) => obj.requestDate === null);
                        const noRequestType = payload.filter((obj) => obj.requestType === null);

                        /**
                         * If one of theses is missing in the payload (if parent fills out)
                         * Reassign them so the page dosent blow up
                         */
                        if (noComments?.length > 0 || noRequestDate?.length > 0 || noRequestType?.length > 0) {
                            tempFormState.comments = "";
                            tempFormState.requestDate = "";
                            tempFormState.requestType = "";
                        } else {
                            tempFormState.comments = payload[0].comments;
                            tempFormState.requestDate = payload[0].requestDate?.substring(0, 10);
                            tempFormState.requestType = payload[0].requestType;
                        }

                        tempFormState.optOutTests = [...payload];
                        setStudentExcusals(payload);

                        formDispatch({
                            type: "reset",
                            payload: { ...tempFormState }
                        });
                    }
                }
            });
        }
        /* eslint-disable-next-line */
    }, [schoolYearDto, studentNumber, token]);

    return (
        <Rba allowedRoles={allowedRolesArray}>
            <AdminHeader />
            <ToastContainer style={{ width: "50% " }} />
            <Toolbar />
            <BreadCrumb label="Assessment Excusals > Student Opt Out" />
            {activeWindowFlag && (
                <div className="gutter-95">
                    <AssessmentExcusals
                        activeWindowFlag={activeWindowFlag}
                        canSubmit={canSubmit}
                        formState={formState}
                        formDispatch={formDispatch}
                        guardianInfo={guardianInfo}
                        handleChange={handleChange}
                        handleOnDateBlur={handleOnDateBlur}
                        handleSubmit={handleSubmit}
                        loader={loader}
                        open={open}
                        setOpen={setOpen}
                        optOutAssessments={optOutAssessments}
                        isChecked={isChecked}
                        setIsChecked={setIsChecked}
                        showDateErrorMessage={showDateErrorMessage}
                        studentNumber={studentNumber}
                    />
                </div>
            )}
            {loader && <LoadingSvg />}
            <WindowAndPermissionDialog
                buttonText="Back to Employee Dashboard"
                id="out-of-bounds"
                open={open}
                setOpen={setOpen}
                sorryTitle={sorryTitle}
                sorryMessage={sorryMessage}
            />
        </Rba>
    );
};

export default OptOutStudent;
