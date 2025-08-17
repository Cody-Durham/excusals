import React, { useCallback, useContext, useEffect, useReducer, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import AdminHeader from "../components/header/AdminHeader";
import ActionButton from "../components/formInputs/buttons/ActionButton";
import AssessmentDao from "../dao/AssessmentDao";
import AutoSuggest from "../components/formInputs/autoSuggest/AutoSuggest";
import DcsdDialog from "../components/modals/DcsdDialog";
import ExcusalsTable from "../components/ExcusalsTable";
import FacetedSearch from "../components/formComponents/facetedSearch/FacetedSearch";
import FormReducer from "../utils/FormReducer";
import LoadingSvg from "../components/loadingSvg/LoadingSvg";
import RbA from "../components/rba/RbA";
import ToggleSwitch from "../components/ToggleSwitch";
import Toolbar from "../components/Toolbar";
import WindowAndPermissionDialog from "../components/modals/WindowAndPermissionDialog";

import { EVALUATION_SITE } from "../utils/auth/config";
import { formatDateAndTime } from "../utils/DateFormatter";
import { GlobalContext } from "../components/contextProvider/ContextProvider";

import "../styles/AdminStudentExcusals.scss";

const AdminStudentExcusals = () => {
    const { dispatch, state } = useContext(GlobalContext);
    const { activeWindow, schoolYearDto, studentInfo, token, userDetails } = state;

    const location = useLocation();
    const { pathname } = location;
    const navigate = useNavigate();

    const initialFormState = {
        studentSearch: "",
        studentTableSearch: ""
    };

    const allowedRolesArray = ["ASSESSMENT_EXCUSAL_SAC", "ASSESSMENT_EXCUSAL_DAC"];

    const [activeWindowFlag, setActiveWindowFlag] = useState(false);
    const [allActionWindows, setAllActionWindows] = useState(null);
    const [disableButton, setDisableButton] = useState(false);
    const [excusals, setExcusals] = useState(null);
    const [facetFields, setFacetFields] = useState(null);
    const [facetPagination, setFacetPagination] = useState(null);
    const [hasPredominateSchool, setHasPredominateSchool] = useState(true);
    const [isChecked, setIsChecked] = useState(false);
    const [isSac, setIsSack] = useState(false);
    const [loader, setLoader] = useState(true);
    const [open, setOpen] = useState("false");
    const [pageNum, setPageNum] = useState(1);
    const [params, setParams] = useState({});
    const [sacData, setSacData] = useState(null);
    const [schoolReviewFlag, setSchoolReviewFlag] = useState(false);
    const [searchString, setSearchString] = useState("");
    const [selectedFacets, setSelectedFacets] = useState([]);
    const [sorryMessage, setSorryMessage] = useState("");
    const [sorryTitle, setSorryTitle] = useState("");
    const [studentSearchResults, setStudentSearchResults] = useState(null);

    const [showManagerButton, setShowManagerButton] = useState(true);

    let exclFieldList = "middleName,schoolLocationKey,userFullName,userGuid";
    const facetField = "optOutAssessmentName,gradeName,status,schoolLocationName, coAlt";
    const facetLimit = 100;
    const numRows = 50;
    const sort = "optOutDateDisplay:desc,gradeName:asc,status:asc,schoolLocationName:asc";

    const [formState, formDispatch] = useReducer(FormReducer, initialFormState);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (!value || value === "-") {
            clearInput();
            setDisableButton(true);

            if (name === "student-search") {
                setStudentSearchResults(null);
            }
        } else {
            setDisableButton(false);
        }

        formDispatch({
            type: "text",
            field: name,
            payload: value
        });
    };

    /**
     * Sort the Facets Alphabetically
     * @name getSortedFields
     * @param {[]} fields
     * @returns
     */
    const getSortedFields = (fields) => {
        let fullySorted = fields;
        if (fields && fields.length > 0) {
            fields.sort((a, b) => {
                return a.fieldName > b.fieldName ? 1 : -1;
            });
            fullySorted = fields.reduce((results, obj) => {
                const { facetEntries } = obj;
                facetEntries.sort((a, b) => {
                    return a.value > b.value ? 1 : -1;
                });
                results.push(obj);

                return results;
            }, []);
        }

        return fullySorted;
    };

    /**
     * This is resetting formState, same as resetAutoSuggest in AutoSuggest.jsx
     */
    const clearInput = () => {
        const tempFormState = formState;
        tempFormState.firstName = "";
        tempFormState.lastName = "";
        tempFormState.studentNumber = "";
        tempFormState.studentSearch = "";
        tempFormState.studentTableSearch = "";
        tempFormState.selectedGuardian = "";

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    };

    const handleToggle = () => {
        // Flip the bool back and forth (ToggleSwitch)
        setIsChecked(!isChecked);
    };

    /**
     * @returns 2 buttons
     */
    const getBackToDialogActions = () => {
        return (
            <>
                <Link to="/admin/home">
                    <ActionButton
                        className="action-button-cancel"
                        label="Cancel"
                        onClick={() => {
                            setOpen("false");
                        }}
                    />
                </Link>
                <a href={`${EVALUATION_SITE}/profile`}>
                    <ActionButton
                        ariaLabel="Navigate to profile setting page"
                        className="action-button-reg"
                        label="Set Profile"
                    ></ActionButton>
                </a>
            </>
        );
    };

    /**
     * Loops through userDetails roles to evaluate permissions for page links
     * @name hasRole
     * @param {[]} roles
     * @param {bool}
     * @return {Boolean}
     */
    const hasRole = useCallback(
        (roles) => {
            if (userDetails) {
                const { roleDtos } = userDetails;
                const rolesArray = roleDtos?.reduce((results, value) => {
                    if (roles.includes(value.role)) {
                        results.push(value.role);
                    }
                    return results;
                }, []);

                return rolesArray.length > 0;
            }
        },
        [userDetails]
    );

    /**
     * Get all of the student excusals
     */
    const getStudentExcusals = useCallback(() => {
        if (hasRole(["ASSESSMENT_EXCUSAL_SAC"])) {
            if (userDetails && schoolYearDto) {
                const { userAttributeMap } = userDetails.userAttributeDto;
                const { CURRENT_PREDOMINANT_SCHOOL } = userAttributeMap;
                params.schoolLocationKey = CURRENT_PREDOMINANT_SCHOOL?.locationKey;
                params.schoolYearKey = schoolYearDto?.key;
            }
        }
        const requests = {
            facetField,
            facetLimit,
            numRows,
            pageNum,
            searchString,
            sort
        };
        const requestParams = FacetedSearch.getRequestParams(params, requests);

        const options = {
            action: "studentSearchableRead",
            params: requestParams,
            token
        };
        setLoader(true);
        AssessmentDao(options).then((response) => {
            if (response) {
                const { payload } = response.data;
                if (payload) {
                    const sorted = getSortedFields(payload.facetFields);
                    setFacetFields(sorted);
                    setExcusals(payload.results);
                    setFacetPagination(payload.facetPaginationInfoDto);
                }
            }
            setLoader(false);
        });
        /* eslint-disable-next-line */
    }, [pageNum, params, schoolYearDto, searchString, token]);

    /**
     * Download a csv file of current search results
     * @name getOeRequestsExport
     */
    const getRequestsExport = () => {
        if (hasRole(["ASSESSMENT_EXCUSAL_SAC"])) {
            if (userDetails) {
                const { userAttributeMap } = userDetails.userAttributeDto;
                const { CURRENT_PREDOMINANT_SCHOOL } = userAttributeMap;
                params.schoolLocationKey = CURRENT_PREDOMINANT_SCHOOL?.locationKey;
                params.schoolYearKey = schoolYearDto?.key;
            }
        }
        if (userDetails) {
            const paramRequests = {
                exclFieldList,
                facetField,
                facetLimit,
                numRows: 50000,
                pageNum: 0,
                searchString,
                sort
            };
            const requestParams = FacetedSearch.getRequestParams(params, paramRequests);
            const options = {
                action: "excusalsSearchableExport",
                params: requestParams,
                token
            };
            setLoader(true);
            // This is the Export statement to create the .CSV file
            AssessmentDao(options).then((response) => {
                const url = window.URL.createObjectURL(new Blob([response?.data]));
                const link = document.createElement("a");
                link.href = url;
                // ---------------------  this is the name of the file ↓
                link.setAttribute("download", "Assessment Excusals.csv");
                document.body.appendChild(link);
                link.click();
                setLoader(false);
            });
        }
    };

    /**
     * This is getting the window dates for School Review
     * The values (times) are being used in the out-of-bounds dialog
     * @name getWindowDates
     * @returns an object of Start and End times
     */
    const getWindowDates = useCallback(() => {
        if (allActionWindows) {
            const findDates = allActionWindows.find((obj) => obj.action === "SCHOOL_REVIEW");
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
     * Check to see if the user has a predominate school location
     * If not, show the dialog
     */
    useEffect(() => {
        if (userDetails) {
            const { userAttributeDto } = userDetails;
            const { userAttributeMap } = userAttributeDto;

            if (!userAttributeMap.CURRENT_PREDOMINANT_SCHOOL && hasRole(["ASSESSMENT_EXCUSAL_SAC"])) {
                setHasPredominateSchool(false);
                setOpen("no-predominate-location");
            }
        }
    }, [hasRole, userDetails]);

    /**
     * Retrieve the student excusals
     */
    useEffect(() => {
        if (token) {
            getStudentExcusals();
        }
    }, [getStudentExcusals, token]);

    /**
     * Checking the dto to see if any of the excusals are filled out by a SAC
     */
    useEffect(() => {
        if (excusals && !sacData) {
            const data = excusals.filter((obj) => obj.requestType !== null);
            setSacData(data);
        }
    }, [sacData, excusals]);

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
        if (token && schoolYearDto && allActionWindows && !schoolReviewFlag) {
            const options = {
                action: "activeWindowRead",
                params: {
                    differentiator: 1
                },
                token
            };
            setLoader(true);
            AssessmentDao(options).then((response) => {
                if (response) {
                    setSchoolReviewFlag(true);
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
    }, [activeWindow, allActionWindows, dispatch, getWindowDates, schoolYearDto, schoolReviewFlag, token]);

    /**
     * Resetting formState
     */
    useEffect(() => {
        if (formState.studentSearch === "") {
            if (pathname.includes("/admin/student-excusals")) {
                formDispatch({
                    type: "reset",
                    payload: { ...initialFormState }
                });
            }
        }
        /* eslint-disable-next-line */
    }, [formState.studentSearch, pathname]);

    /**
     * Don't show the "manager Home Page" button if user is SAC
     */
    useEffect(() => {
        if (userDetails) {
            const { roleDtos } = userDetails;
            const matchSac = roleDtos?.find((obj) => obj.role === "ASSESSMENT_EXCUSAL_SAC");
            if (matchSac) {
                setShowManagerButton(false);
                setIsSack(true);
            } else {
                setShowManagerButton(true);
                setIsSack(false);
            }
        }
    }, [userDetails]);

    return (
        <RbA allowedRoles={allowedRolesArray} redirect="/notFound">
            <AdminHeader />
            <ToastContainer style={{ width: "50%" }} />
            <div className="gutter-95">
                {hasPredominateSchool && (
                    <>
                        <Toolbar label="Assessment Excusals Manager" showBackButton={showManagerButton} />
                        <div>
                            Use this tool to view Student Assessment Excusals and enter excusal request(s) on behalf of
                            a parent/guardian
                        </div>
                        {activeWindowFlag && (
                            <div>
                                <hr />
                                <br />
                                <div className="container-title-primary">
                                    <span>Are you submitting an excusal request on behalf of a parent/guardian?</span>
                                </div>
                                <div className="student-search-container yellow-border">
                                    <p>
                                        Please toggle on the Assessment Excusal Form to submit an opt-out request for a
                                        student on behalf of a parent/guardian.
                                    </p>
                                    <ToggleSwitch
                                        ariaLabel="toggle button to show / hide student search"
                                        handleChange={handleToggle}
                                        label={isChecked ? "Hide Student Search" : "Show Student Search"}
                                        name="student-search-toggle"
                                    />
                                    {isChecked && (
                                        <div className="search-student-container">
                                            <hr />
                                            <div>
                                                <div className="student-search">
                                                    <AutoSuggest
                                                        formDispatch={formDispatch}
                                                        formState={formState}
                                                        handleChange={handleChange}
                                                        hasRole={hasRole}
                                                        id="studentSearch"
                                                        label="Student Search:*"
                                                        name="studentSearch"
                                                        studentSearchResults={studentSearchResults}
                                                        setStudentSearchResults={setStudentSearchResults}
                                                    />
                                                </div>
                                                <div>
                                                    {formState.studentSearch?.length > 3 && (
                                                        <div className="guardian-results">
                                                            <label
                                                                className="input-heading"
                                                                htmlFor="selected-guardian"
                                                            >
                                                                Select Guardian associated with student:*
                                                            </label>
                                                            <select
                                                                id="selected-guardian"
                                                                name="selectedGuardian"
                                                                onChange={handleChange}
                                                                value={
                                                                    formState.selectedGuardian
                                                                        ? formState.selectedGuardian
                                                                        : ""
                                                                }
                                                            >
                                                                <option>-</option>
                                                                {studentInfo &&
                                                                    studentInfo.guardians?.map((item, index) => {
                                                                        const { firstName, key, lastName } = item;
                                                                        const uniqueKey = `guardian-name-${index}`;
                                                                        return (
                                                                            <option key={uniqueKey} value={key}>
                                                                                {`${lastName}, ${firstName}`}
                                                                            </option>
                                                                        );
                                                                    })}
                                                            </select>
                                                            <div className="mt-2">
                                                                This dropdown will populate with the student’s
                                                                associated parent(s) and/or guardian(s). Please select
                                                                the parent/guardian for whom you will submit the excusal
                                                                request(s).{" "}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="mt-5">
                                                    <ActionButton
                                                        disable={!formState.selectedGuardian || disableButton}
                                                        label="Fill Out Assessment Excusal Form"
                                                        onClick={() => {
                                                            navigate(
                                                                `/admin/student-opt-out/${formState.selectedGuardian}/${formState.studentNumber}`
                                                            );
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <hr />
                                <div className="container-title-primary">
                                    Student Assessment Excusal Search Results:
                                </div>
                                <div className="student-search-container">
                                    <div className="input-heading">
                                        Use the keyword search to filter student assessment excusal results:
                                    </div>
                                    {facetFields && (
                                        <>
                                            <label className="sr-only" htmlFor="keyword-search">
                                                Use the keyword search to filter student assessment excusal results:
                                            </label>
                                            <FacetedSearch
                                                facetFields={facetFields}
                                                facetText="Use the search facets below to refine your results set by specific criteria."
                                                includeKeyword
                                                id="keyword-search"
                                                pageNum={pageNum}
                                                params={params}
                                                selectedFacets={selectedFacets}
                                                setPageNum={setPageNum}
                                                setParams={setParams}
                                                setSearchString={setSearchString}
                                                setSelectedFacets={setSelectedFacets}
                                            />
                                        </>
                                    )}
                                </div>
                                {excusals && (
                                    <>
                                        <div
                                            style={{
                                                display: "flex",
                                                justifyContent: "flex-end",
                                                marginBottom: "10px"
                                            }}
                                        >
                                            <ActionButton
                                                aria-label="Export CSV"
                                                className="action-button-200 mt-1"
                                                label="Export CSV"
                                                name="export"
                                                onClick={getRequestsExport}
                                            />
                                        </div>
                                        <ExcusalsTable
                                            excusals={excusals}
                                            facetPagination={facetPagination}
                                            sacData={sacData}
                                            setPageNum={setPageNum}
                                        />
                                    </>
                                )}
                            </div>
                        )}
                        {loader && <LoadingSvg />}
                        {isSac && (
                            <WindowAndPermissionDialog
                                buttonText="Back to Dashboard"
                                id="out-of-bounds"
                                isSac={isSac}
                                open={open}
                                setOpen={setOpen}
                                sorryTitle={sorryTitle}
                                sorryMessage={sorryMessage}
                            />
                        )}
                        {!isSac && (
                            <WindowAndPermissionDialog
                                buttonText="Back to Admin Home"
                                id="out-of-bounds"
                                isSac={isSac}
                                open={open}
                                setOpen={setOpen}
                                sorryTitle={sorryTitle}
                                sorryMessage={sorryMessage}
                            />
                        )}
                    </>
                )}
                <DcsdDialog
                    actions={getBackToDialogActions()}
                    ariaLabel="Must have primary school location dialog"
                    hasCloseX={false}
                    id="no-predominate-location"
                    onHide={() => {
                        setOpen("false");
                    }}
                    open={open}
                    title="Your Predominant Location is Not Set"
                >
                    <div>Please set your Predominant School Location to use the Assessment Excusals Manager tool. </div>
                </DcsdDialog>
            </div>
        </RbA>
    );
};

export default AdminStudentExcusals;
