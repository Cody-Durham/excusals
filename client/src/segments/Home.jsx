import React, { useEffect, useContext, useReducer, useState, useCallback } from "react";
import RbA from "../components/rba/RbA.jsx";
import { ToastContainer, toast } from "react-toastify";
import { useParams } from "react-router-dom";

import AssessmentDao from "../dao/AssessmentDao.jsx";
import AssessmentExcusals from "../components/formComponents/AssessmentExcusals.jsx";
import BreadCrumb from "../components/breadCrumb/BreadCrumb.jsx";
import FormReducer from "../utils/FormReducer.jsx";
import Header from "../components/header/Header.jsx";
import IpDao from "../dao/IpDao.jsx";
import LoadingSvg from "../components/loadingSvg/LoadingSvg.jsx";
import StudentInfoDao from "../dao/StudentInfoDao.jsx";
import Toolbar from "../components/Toolbar.jsx";
import WindowAndPermissionDialog from "../components/modals/WindowAndPermissionDialog.jsx";

import { formatDateAndTime } from "../utils/DateFormatter.jsx";
import { GlobalContext } from "../components/contextProvider/ContextProvider.jsx";
import { GUARDIAN_DASHBOARD } from "../utils/auth/config.js";

import "react-toastify/dist/ReactToastify.css";
import "../styles/global/Global.scss";

const Home = () => {
    const { dispatch, state } = useContext(GlobalContext);
    const { activeWindow, schoolYearDto, studentInfo, token, userDetails } = state;
    const allowedRolesArray = ["GUARDIAN"];
    const { number } = useParams();

    const initialFormState = {
        optOutTests: []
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
    const [rolesArray, setRolesArray] = useState([]);
    const [sorryMessage, setSorryMessage] = useState("");
    const [sorryTitle, setSorryTitle] = useState("");
    const [studentExcusals, setStudentExcusals] = useState(null);
    const [toastMessage, setToastMessage] = useState("");

    const [formState, formDispatch] = useReducer(FormReducer, initialFormState);

    const handleChange = (e, dto) => {
        const { checked } = e.target;
        const tempFormState = formState;
        const { optOutTests } = tempFormState;
        if (checked) {
            let data = {
                httpHeader,
                key: null,
                optOutLocation: dto.key,
                optOutAssessmentName: dto.optOutAssessmentName,
                userGuid: userDetails.uid,
                schoolYearKey: schoolYearDto.key,
                status: "EXCUSED",
                studentNumber: studentInfo.studentNumber
            };

            const excusalMatch = studentExcusals?.filter(
                (obj) => parseInt(obj.optOutLocation, 10) === parseInt(dto.key, 10)
            );

            if (excusalMatch && excusalMatch.length > 0) {
                data = excusalMatch[0];
            }
            optOutTests.push(data);
        } else {
            const locationMatch = optOutTests.filter(
                (obj) => parseInt(obj.optOutLocation, 10) !== parseInt(dto.key, 10)
            );
            tempFormState.optOutTests = locationMatch;
        }
        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    };

    /**
     * POST / PUT students opt out selections
     */
    const handleSubmit = () => {
        if (schoolYearDto && studentInfo && userDetails) {
            const { optOutTests } = formState;
            const options = {
                action: "studentOptOutPost",
                data: optOutTests,
                guid: userDetails.uid,
                studentNumber: studentInfo.studentNumber,
                schoolYearKey: schoolYearDto.key,
                token
            };
            setLoader(true);
            StudentInfoDao(options).then((response) => {
                if (response) {
                    emailGuardian();
                    const { payload } = response.data;

                    toast.success("Student Excusal(s) have been successfully saved", {
                        autoClose: 2000
                    });

                    const tempFormState = formState;
                    tempFormState.optOutTests = [...payload];

                    formDispatch({
                        type: "reset",
                        payload: { ...tempFormState }
                    });
                    setTimeout(() => {
                        window.location.replace(GUARDIAN_DASHBOARD);
                    }, 3000);
                }
            });
        }
    };

    /**
     * Set a state var of roles.
     * Roles will need to be checked for both Parent and Admin
     */
    useEffect(() => {
        if (userDetails && rolesArray.length === 0) {
            const { roleDtos } = userDetails;
            const roleArray = roleDtos.map((obj) => obj.role);

            setRolesArray(roleArray);
        }
    }, [rolesArray, userDetails]);

    /**
     * Email the Parent or Guardian if on any submit
     */
    const emailGuardian = useCallback(() => {
        if (rolesArray.includes("GUARDIAN")) {
            if (number && schoolYearDto && guardianInfo && token && guardianInfo.email?.length > 0) {
                const options = {
                    action: "guardianEmail",
                    studentNumber: number,
                    username: guardianInfo.username,
                    schoolYearKey: schoolYearDto.key,
                    token
                };
                AssessmentDao(options).then();
                toast.success(`${toastMessage}.`, {
                    autoClose: false
                });
            }
        }
    }, [guardianInfo, number, rolesArray, schoolYearDto, token, toastMessage]);

    /**
     * Setting toast messages depending on situation;
     */
    useEffect(() => {
        if (guardianInfo) {
            if (formState.optOutTests && formState.optOutTests.length === 0 && !studentExcusals) {
                setToastMessage(
                    `Confirmation of new assessment excusal request emailed to ${""} ${guardianInfo.email}`
                );
            }
            if (formState.optOutTests && formState.optOutTests.length > 0 && studentExcusals) {
                setToastMessage(
                    `Confirmation of update to assessment excusal request emailed to ${""} ${guardianInfo.email}`
                );
            }
            if (formState.optOutTests && formState.optOutTests.length === 0 && studentExcusals) {
                setToastMessage(
                    `Confirmation to remove assessment excusal request emailed to ${""}${guardianInfo.email}`
                );
            }
        }
    }, [formState, guardianInfo, studentExcusals]);

    /**
     * If payload is empty || formState.optOutTests is empty > disable submit button
     */
    useEffect(() => {
        if (
            (studentExcusals && studentExcusals.length > 0) ||
            (formState.optOutTests && formState.optOutTests.length > 0)
        ) {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    }, [canSubmit, formState, studentExcusals]);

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
    }, [allActionWindows]);

    /**
     * GET the students excusals that they've opted out of
     */
    useEffect(() => {
        // number is studentNumber coming from params
        if ((number, schoolYearDto)) {
            const options = {
                action: "studentExcusalsRead",
                schoolYearKey: schoolYearDto.key,
                studentNumber: number,
                token
            };
            StudentInfoDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;

                    if (payload && payload.length > 0) {
                        const tempFormState = formState;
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
    }, [number, schoolYearDto, token]);

    /**
     * Get IC guardian information (infinite campus)
     * Only thing this is currently used for is getting phone number for
     * Guardian Address Block
     */
    useEffect(() => {
        if (token && userDetails && !guardianInfo) {
            const { roleDtos } = userDetails;
            const userIsGuardian = roleDtos.filter((obj) => obj.role === "GUARDIAN");
            if (userIsGuardian && userIsGuardian.length) {
                const options = {
                    action: "guardianInfoRead",
                    username: userDetails?.username,
                    token
                };
                setLoader(true);
                StudentInfoDao(options).then((response) => {
                    if (response) {
                        const { errors, payload } = response.data;
                        if (payload) {
                            setGuardianInfo(payload);
                        }
                        if (errors && errors.length) {
                            setGuardianInfo(null);
                            toast.error("There was a problem loading your data. Please reload the page and try again.");
                        }
                    }
                    setLoader(false);
                });
            } else {
                setGuardianInfo(userDetails);
            }
        }
    }, [formState, guardianInfo, token, userDetails]);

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
     * Get all Active windows.
     * If no "PARENT_REQUEST" in payload, then render out-of-bounds modal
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

                        const findParentWindow = payload.filter((obj) => obj.action === "PARENT_REQUEST");
                        if (findParentWindow && findParentWindow.length > 0) {
                            setActiveWindowFlag(true);
                        } else if (payload === null || findParentWindow) {
                            const message = (
                                <div>
                                    The window for student assessment excusals is currently closed. Please return when
                                    the window opens on <u>{getWindowDates().start}</u>. Assessment excusals can be
                                    submitted until <u>{getWindowDates().end}</u>. Thank you
                                </div>
                            );
                            setActiveWindowFlag(false);
                            setSorryTitle("Assessment Excusals Window Closed");
                            setSorryMessage(message);
                            setOpen("out-of-bounds");
                        }
                    }
                }
                setLoader(false);
            });
        }
    }, [activeWindow, activeWindowFlag, allActionWindows, dispatch, getWindowDates, schoolYearDto, token]);

    /**
     * Get student data
     * Send Student Data to to Student Address Block
     */
    useEffect(() => {
        if (token && !studentInfo) {
            const options = {
                action: "studentInfoByNumberGet",
                studentNumber: number,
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
    }, [dispatch, number, studentInfo, token]);

    /**
     * Get tests that student(s) list of excusals
     */
    useEffect(() => {
        if (number && token && !optOutAssessments) {
            const options = {
                action: "optOutByStudentNumberRead",
                studentNumber: number,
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
    }, [optOutAssessments, token, number]);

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

    return (
        <RbA allowedRoles={allowedRolesArray} redirect="/notFound">
            <Header userDetails={userDetails} />
            <ToastContainer style={{ width: "50%" }} />
            <Toolbar />
            <BreadCrumb label="Assessment Excusals > Home" />
            <div className="gutter-90">
                {userDetails && activeWindowFlag && (
                    <AssessmentExcusals
                        canSubmit={canSubmit}
                        formState={formState}
                        guardianInfo={guardianInfo}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        loader={loader}
                        open={open}
                        setOpen={setOpen}
                        optOutAssessments={optOutAssessments}
                        isChecked={isChecked}
                        setIsChecked={setIsChecked}
                        studentNumber={number}
                    />
                )}
            </div>
            {loader && <LoadingSvg />}
            <WindowAndPermissionDialog
                id="out-of-bounds"
                open={open}
                setOpen={setOpen}
                sorryTitle={sorryTitle}
                sorryMessage={sorryMessage}
            />
        </RbA>
    );
};

export default Home;
