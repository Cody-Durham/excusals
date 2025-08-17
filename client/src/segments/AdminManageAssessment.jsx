import React, { useCallback, useContext, useEffect, useReducer, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";

import AdminManageAssessmentCreate from "./AdminManageAssessmentCreate";
import AdminHeader from "../components/header/AdminHeader";
import ActionButton from "../components/formInputs/buttons/ActionButton";
import AssessmentDao from "../dao/AssessmentDao";
import AssessmentCard from "../components/AssessmentCard";
import AssessmentNewForm from "../components/formComponents/forms/AssessmentNewForm";
import BreadCrumb from "../components/breadCrumb/BreadCrumb";
import DcsdDialog from "../components/modals/DcsdDialog";
import FormReducer from "../utils/FormReducer";
import LoadingSvg from "../components/loadingSvg/LoadingSvg";
import RbA from "../components/rba/RbA";
import SimpleSaveBlock from "../components/saveBlock/SimpleSaveBlock";
import Toolbar from "../components/Toolbar";

import { GlobalContext } from "../components/contextProvider/ContextProvider";
import { gradeToString } from "../utils/Utilities";

import "../styles/ManageAssessment.scss";

const AdminManageAssessments = () => {
    const { state } = useContext(GlobalContext);
    const { allLocationDtos, token, userDetails } = state;
    const navigate = useNavigate();
    const { action, id } = useParams();

    const initialFormState = {
        assessmentDescription: "",
        assessmentTitle: "",
        coAlt: "",
        filter: "",
        selectedOptOutSchools: [],
        status: formState?.status === "ACTIVE" ? "ACTIVE" : "INACTIVE"
    };

    const [allOptOutAssessments, setAllOptOutAssessments] = useState(null);
    const [allowSave, setAllowSave] = useState(false);
    const [allowFinalSubmit, setAllowFinalSubmit] = useState(false);
    const [assessmentDto, setAssessmentDto] = useState(null);
    const [canSubmit, setCanSubmit] = useState(true);
    const [clearSelectedButton, setClearSelectedButton] = useState(false);
    const [clearUnselectedButton, setClearUnselectedButton] = useState(false);
    // *** ↓ Toggles to true when show selected schools is clicked ↓ ***
    const [disableSelButton, setDisableSelButton] = useState(false);
    // *** ↓ Toggles to true when show unselected schools is clicked ↓ ***
    const [disableUnsButton, setDisableUnsButton] = useState(false);
    const [enableFilteredButtonsFlag, setEnableFilteredButtonsFlag] = useState(false);
    const [fetchAllAssessmentsFlag, setFetchAllAssessmentsFlag] = useState(false);
    const [fetchAllOptOutsFlag, setFetchAllOptOutsFlag] = useState(false);
    const [filteredLocations, setFilteredLocations] = useState(null);
    const [formState, formDispatch] = useReducer(FormReducer, initialFormState);
    const [loader, setLoader] = useState(false);
    const [open, setOpen] = useState("false");
    const [selectedAssessment, setSelectedAssessment] = useState(null);
    const [stopFlag, setStopFlag] = useState(false);
    const [originalCreateDate, setOriginalCreateDate] = useState("");

    const allowedRolesArray = ["ASSESSMENT_EXCUSAL_DAC"];

    /**
     * Select or Unselect all of the Locations
     * determined by action getting passed
     */
    const locationsSelectAll = useCallback(
        (action) => {
            if (formState) {
                const tempFormState = formState;
                const { selectedOptOutSchools } = tempFormState;

                // selecting all of the filtered results
                if (action === "selectAll") {
                    const filteredSchools = filteredLocations.filter(
                        (selectedSchool) =>
                            !selectedOptOutSchools.some(
                                (optOutSchool) =>
                                    parseInt(optOutSchool.locationKey, 10) === parseInt(selectedSchool.key, 10)
                            )
                    );

                    const addedSchools = filteredSchools.reduce((results, dto) => {
                        const tempDto = {
                            locationKey: dto.key,
                            optOutAssessment: id,
                            key: null,
                            status: "ACTIVE",
                            tags: []
                        };
                        results.push(tempDto);

                        return results;
                    }, []);
                    // add the dto to formState.selectedOptOutSchools
                    addedSchools.push([...selectedOptOutSchools]);
                    tempFormState.selectedOptOutSchools = addedSchools.flat();
                }

                // unselecting all of the filtered results
                if (action === "unselectAll") {
                    const unfilteredSchools = selectedOptOutSchools.filter(
                        (selectedSchool) =>
                            !filteredLocations.some(
                                (optOutSchool) =>
                                    parseInt(optOutSchool.key, 10) === parseInt(selectedSchool.locationKey, 10)
                            )
                    );

                    tempFormState.selectedOptOutSchools = unfilteredSchools;
                }

                formDispatch({
                    type: "reset",
                    payload: { ...tempFormState }
                });
            }
        },
        [filteredLocations, formState, id]
    );

    /**
     * Show only the Selected locations
     */
    const locationsShowAllSelected = () => {
        if (formState) {
            const { selectedOptOutSchools } = formState;
            const filteredSchools = filteredLocations.filter((selectedSchool) =>
                selectedOptOutSchools.some(
                    (optOutSchool) => parseInt(optOutSchool.locationKey, 10) === parseInt(selectedSchool.key, 10)
                )
            );
            setFilteredLocations(filteredSchools);
        }
    };

    /**
     * Show only the Unselected locations
     */
    const locationsShowAllUnselected = () => {
        if (formState) {
            const { selectedOptOutSchools } = formState;
            const filteredSchools = filteredLocations.filter(
                (selectedSchool) =>
                    !selectedOptOutSchools.some(
                        (optOutSchool) => parseInt(optOutSchool.locationKey, 10) === parseInt(selectedSchool.key, 10)
                    )
            );
            setFilteredLocations(filteredSchools);
        }
    };

    /**
     * @name clearFilter
     * Clear the filter on the AdminManageAssessmentCreate page
     */
    const clearFilter = useCallback(() => {
        setFilteredLocations(allLocationDtos);
        const tempFormState = formState;
        tempFormState.filter = "";

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    }, [allLocationDtos, formDispatch, formState]);

    /**
     * For Show Only selected / unselected schools
     * reset the render
     */
    const clearFilteredGrades = () => {
        setFilteredLocations(allLocationDtos);
    };

    /**
     * @name escapeToClear
     * @param {*} e
     * Pressing escape will clear
     */
    const escapeToClear = (e) => {
        if (e.key === "Escape" || e.keyCode === 27) {
            clearFilter();
        }
    };

    /**
     * @name handleClick
     * @param {*} action
     * @param {*} assessment
     */
    const handleClick = (action, assessment) => {
        // set originalCreateDate if editing the assessment (payload does not give back created date)
        setOriginalCreateDate(assessment.createdDate);
        setSelectedAssessment(assessment);
        if (action === "edit") {
            const tempFormState = formState;
            tempFormState.assessmentTitle = assessment.title || "";
            tempFormState.assessmentDescription = assessment.description || "";
            tempFormState.coAlt = assessment.coAlt.toString();
            tempFormState.status = assessment.status || "INACTIVE";

            formDispatch({
                type: "reset",
                payload: { ...tempFormState }
            });

            navigate(`${action}/${assessment.key}`);
        }

        if (action === "card-view") {
            if (allOptOutAssessments && assessment) {
                setOpen("view-assessment");
            }
        }
    };

    /**
     * if formSTate.selectedOptOutSchools has a length and filteredList
     */

    /**
     * @name handleChange
     * Handler for the filter
     * @param {*} e
     */
    const handleChange = (e) => {
        const { name, value } = e.target;
        // Filter Employee (top right of table)
        if (name === "filter") {
            const filteredList = allLocationDtos?.filter((obj) => obj.name.toLowerCase().includes(value.toLowerCase()));
            if (filteredList?.length) {
                setFilteredLocations(filteredList);
            } else {
                setFilteredLocations([]);
            }
            // filter on Selected Schools
            if (name === "filter" && filteredList?.length > 0 && (disableSelButton || disableUnsButton)) {
                const filterSelectedList = filteredLocations.filter((obj) =>
                    obj.name.toLowerCase().includes(value.toLowerCase())
                );
                setFilteredLocations(filterSelectedList);
            }
            if (!value && disableSelButton) {
                getAllSelectedSchools(filteredList);
            }
            if (!value && disableUnsButton) {
                getAllUnselectedSchools(filteredList);
            }
        }
        formDispatch({
            type: "text",
            field: name,
            payload: value
        });
    };

    const getAllUnselectedSchools = (filteredList) => {
        const { selectedOptOutSchools } = formState;
        const filteredSchools = filteredList.filter(
            (selectedSchool) =>
                !selectedOptOutSchools.some(
                    (optOutSchool) => parseInt(optOutSchool.locationKey, 10) === parseInt(selectedSchool.key, 10)
                )
        );
        setFilteredLocations(filteredSchools);
    };

    const getAllSelectedSchools = (filteredList) => {
        const { selectedOptOutSchools } = formState;
        const filteredSchools = filteredList.filter((selectedSchool) =>
            selectedOptOutSchools.some(
                (optOutSchool) => parseInt(optOutSchool.locationKey, 10) === parseInt(selectedSchool.key, 10)
            )
        );
        setFilteredLocations(filteredSchools);
    };

    /**
     * @name handleSelectedSchoolGrades
     * @param {*} e
     * @param {*} key
     * @param {*} index
     */
    const handleSelectedSchoolsGrades = (e, key, index) => {
        const tempFormState = formState;
        const { selectedOptOutSchools } = tempFormState;
        const { name, value } = e.target;
        /**
         * Logic for Opt Out Location (schools) checkbox buttons
         */
        if (name === "selectedOptOutSchools") {
            const schoolMatch = selectedOptOutSchools.filter(
                (obj) => parseInt(obj.locationKey, 10) === parseInt(value, 10)
            );
            // deselecting from the list
            if (schoolMatch && schoolMatch.length > 0) {
                const resultMatch = selectedOptOutSchools.filter(
                    (obj) => parseInt(obj.locationKey, 10) !== parseInt(value, 10)
                );
                tempFormState.selectedOptOutSchools = resultMatch;
            } else {
                // selecting from the list
                tempFormState.selectedOptOutSchools.push({
                    locationKey: value,
                    optOutAssessment: id,
                    key: null,
                    status: "ACTIVE",
                    tags: []
                });
            }

            formDispatch({
                type: "reset",
                payload: { ...tempFormState }
            });
        }

        /**
         * Logic for Opt Out Grade (grades) buttons
         */
        if (name === `school-${key}-grade-${index}`) {
            // Checking to see if school is selected first
            if (selectedOptOutSchools?.length > 0) {
                const tempFormState = formState;
                const findMatch = selectedOptOutSchools.find(
                    (obj) => parseInt(obj.locationKey, 10) === parseInt(key, 10)
                );
                if (findMatch) {
                    setAllowFinalSubmit(true);
                    const { tags } = findMatch;
                    // select grade
                    const selectedGrade = tags.find((obj) => obj.tag === gradeToString[value]);
                    // unselect grade
                    if (selectedGrade) {
                        const newGrades = tags.filter((obj) => obj.tag !== gradeToString[value]);
                        findMatch.tags = newGrades;
                    } else {
                        tags.push({
                            key: null,
                            tag: gradeToString[value],
                            type: "GRADE"
                        });
                    }
                    formDispatch({
                        type: "reset",
                        payload: { ...tempFormState }
                    });
                }
            }
        }
    };

    /**
     * @name handleSwitchView
     * This is responsible for switching views on button click
     * @param {*} e
     */
    const handleSwitchView = (e) => {
        const { name } = e.target;
        if (name === "dialog-cancel") {
            navigate("/admin/manage-assessments");
            setSelectedAssessment(null);
        }
        if (name === "final-cancel") {
            navigate("/admin/manage-assessments");
            window.location.reload();
        }
        const tempFormState = formState;
        tempFormState.assessmentTitle = "";
        tempFormState.assessmentDescription = "";
        tempFormState.coAlt = "";
        tempFormState.selectedOptOutSchools = [];
        tempFormState.filter = "";
        setFilteredLocations(allLocationDtos);

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    };

    /**
     * Submit Assessment
     */
    const handleSubmitAssessment = () => {
        setLoader(true);
        const data = {
            key: id ? id : null,
            creatorGuid: userDetails.uid,
            lastUpdaterGuid: userDetails.uid,
            title: formState?.assessmentTitle,
            description: formState?.assessmentDescription,
            coAlt: formState?.coAlt,
            status: formState.status
        };
        const options = {
            action: "optOutAssessmentNew",
            data,
            token
        };
        AssessmentDao(options).then((response) => {
            if (response) {
                const { payload } = response.data;

                if (payload) {
                    setLoader(false);
                    setOpen("false");
                    setSelectedAssessment(payload);
                    navigate(`edit/${payload.key}`);
                }
            }
        });
    };

    /**
     * Submit Locations and Grades
     */
    const handleSubmitOptOutLocations = useCallback(
        (activate = false) => {
            if (formState?.selectedOptOutSchools && formState?.selectedOptOutSchools.length > 0) {
                const data = formState?.selectedOptOutSchools;
                const options = {
                    action: "optOutLocationsPost",
                    data,
                    key: id,
                    token
                };

                // change the status to ACTIVE when clicking "Save and Activate" button
                if (activate === true && assessmentDto?.status === "INACTIVE") {
                    const tempAssessmentDto = assessmentDto;
                    tempAssessmentDto.status = "ACTIVE";

                    const assessmentOptions = {
                        action: "optOutAssessmentUpdate",
                        data: tempAssessmentDto,
                        key: tempAssessmentDto.key,
                        token
                    };
                    AssessmentDao(assessmentOptions).then((assResponse) => {
                        if (assResponse && assResponse?.data) {
                            if (assResponse?.data?.payload) {
                                setAssessmentDto(assResponse.data.payload);
                            }
                        } else {
                            toast.error("We were unable to save your assessment. Please try again.");
                        }
                    });
                }
                AssessmentDao(options).then((response) => {
                    if (response) {
                        const { payload } = response.data;
                        if (payload && payload.length > 0) {
                            toast.success("Assessment successfully saved.");
                            setTimeout(() => {
                                navigate("/admin/manage-assessments");
                                window.location.reload();
                            }, 2500);
                        }
                    }
                });
            }
        },
        [assessmentDto, formState, id, navigate, token]
    );

    /**
     * Update Assessment
     */
    const handleUpdateAssessment = useCallback(() => {
        if (id && userDetails) {
            setLoader(true);
            const tempData = {
                key: id ? id : null,
                creatorGuid: userDetails.uid,
                lastUpdaterGuid: userDetails.uid,
                title: formState?.assessmentTitle,
                description: formState?.assessmentDescription,
                coAlt: formState?.coAlt,
                status: formState.status
            };

            const options = {
                action: "optOutAssessmentUpdate",
                data: tempData,
                key: id,
                token
            };
            AssessmentDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        setLoader(false);
                        setOpen("false");
                        setSelectedAssessment(payload);
                        navigate(`edit/${payload.key}`);
                    }
                }
            });
        }
    }, [formState, id, navigate, token, userDetails]);

    // Get a single assessment by ID
    useEffect(() => {
        if (id && token) {
            const options = {
                action: "optOutAssessmentGet",
                key: id,
                token
            };
            AssessmentDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        setAssessmentDto(payload);
                    }
                }
            });
        }
    }, [id, token]);

    /**
     * Check to see if location & grade combo are selected
     */
    useEffect(() => {
        if (formState) {
            let flag = true;
            const { selectedOptOutSchools } = formState;
            if (selectedOptOutSchools && selectedOptOutSchools.length > 0) {
                // if select all button, then disable the "show only unselected schools" button
                if (selectedOptOutSchools.length === filteredLocations?.length) {
                    setEnableFilteredButtonsFlag(true);
                } else {
                    setEnableFilteredButtonsFlag(false);
                }
                selectedOptOutSchools.map((obj) => {
                    const { tags } = obj;
                    if (tags.length < 1) {
                        flag = false;
                    }
                });
            } else {
                flag = false;
            }
            setCanSubmit(flag);
        }
        /* eslint-disable-next-line */
    }, [canSubmit, formState, allOptOutAssessments]);

    /**
     * Enable "Continue" button in Add & Edit new assessment
     */
    useEffect(() => {
        if (formState) {
            const { assessmentDescription, assessmentTitle, coAlt } = formState;
            if (assessmentDescription?.trim().length > 0 && assessmentTitle?.trim().length > 0 && coAlt.length > 0) {
                setAllowSave(true);
            } else {
                setAllowSave(false);
            }
        }
    }, [formState]);

    /**
     * If the filter is empty, render the page with All Locations from Context Setter
     */
    useEffect(() => {
        if (!filteredLocations || (filteredLocations?.length === 0 && !stopFlag)) {
            setFilteredLocations(allLocationDtos);

            if (formState?.filter?.length > 0) {
                setFilteredLocations([]);
            }
            setStopFlag(true);
        }
    }, [allLocationDtos, filteredLocations, formState, stopFlag]);

    /**
     * Get all of the assessments
     */
    useEffect(() => {
        if (token && !fetchAllAssessmentsFlag) {
            setLoader(true);
            setFetchAllAssessmentsFlag(true);

            const options = {
                action: "allOptOutAssessmentsRead",
                token
            };
            AssessmentDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload && payload.length) {
                        setLoader(false);
                        setAllOptOutAssessments(payload);

                        payload.sort((a, b) => {
                            // prioritize ACTIVE before INACTIVE
                            const orderByStatus = { ACTIVE: 1, INACTIVE: 2 };
                            if (orderByStatus[a.status] !== orderByStatus[b.status]) {
                                return orderByStatus[a.status] - orderByStatus[b.status];
                            }
                            // if status is same, then compare
                            return a.title.localeCompare(b.title);
                        });
                    }
                }
            });
        }
    }, [fetchAllAssessmentsFlag, token]);

    /**
     * Get all of the selected opt out locations
     */
    useEffect(() => {
        if (token && id && !fetchAllOptOutsFlag) {
            setLoader(true);
            setFetchAllOptOutsFlag(true);
            const options = {
                action: "optOutLocationsGet",
                key: id,
                token
            };
            AssessmentDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;

                    setFetchAllOptOutsFlag(false);
                    setLoader(false);
                    // update formState with the new payload of selected opt out locations & grades
                    const tempFormState = formState;
                    tempFormState.selectedOptOutSchools = payload;

                    formDispatch({
                        type: "reset",
                        payload: { ...tempFormState }
                    });
                }
            });
        }
        /* eslint-disable-next-line */
    }, [fetchAllAssessmentsFlag, fetchAllAssessmentsFlag, id, token]);

    /**
     * Remove submit if no school is selected
     */
    useEffect(() => {
        if (formState?.selectedOptOutSchools.length === 0) {
            setAllowFinalSubmit(false);
        }
    }, [formState]);

    return (
        <RbA allowedRoles={allowedRolesArray}>
            <AdminHeader />
            <ToastContainer style={{ width: "50%" }} />
            <Toolbar showBackButton={allowedRolesArray.includes("ASSESSMENT_EXCUSAL_DAC")} />
            <BreadCrumb label="Assessement Excusals > Admin > Manage Assessments for Excusal" />
            <div className="gutter-95">
                {!loader && !action && (
                    <div className="manage-overall-container">
                        <div className="sticky-background">
                            <ActionButton
                                label="Add New Assessment"
                                name="new"
                                onClick={() => {
                                    navigate("create");
                                }}
                            />
                        </div>
                        <div className="manage-card-container">
                            {allOptOutAssessments &&
                                allOptOutAssessments.map((obj, index) => {
                                    const uniqueKey = `assessment-card-${index}`;
                                    return (
                                        <div key={uniqueKey}>
                                            <AssessmentCard assessment={obj} handleClick={handleClick} />
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}
                {!loader && action && action === "create" && (
                    <>
                        <div className="gutter-95 new-form-text-container">
                            <h3>Add New Assessment</h3>
                            <p>
                                Please fill in the assessment information below and click &quot;Continue&quot; to select
                                participating school(s) and applicable grade(s) for the assessment.
                            </p>
                        </div>
                        <AssessmentNewForm allowSave={allowSave} formState={formState} handleChange={handleChange} />
                        <div className="mt-5">
                            <SimpleSaveBlock
                                allowSave={allowSave}
                                ariaLabelLeftButton="navigate back manage assessments"
                                ariaLabelRightButton="Save and continueeeeeee"
                                dialogAriaLabel="Save assessment"
                                dialogTitle="Create New Assessment"
                                formState={formState}
                                handleSubmitAssessment={handleSubmitAssessment}
                                handleSwitchView={handleSwitchView}
                                leftButtonLabel="Cancel"
                                message1="Please confirm that you would like to continue creating this new assessment."
                                rightButtonLabel="Save and Continue"
                                showButtons
                            />
                        </div>
                    </>
                )}
                {!loader && id && (
                    <AdminManageAssessmentCreate
                        allowFinalSubmit={allowFinalSubmit}
                        allowSave={allowSave}
                        canSubmit={canSubmit}
                        clearFilter={clearFilter}
                        clearFilteredGrades={clearFilteredGrades}
                        clearSelectedButton={clearSelectedButton}
                        clearUnselectedButton={clearUnselectedButton}
                        disableUnsButton={disableUnsButton}
                        disableSelButton={disableSelButton}
                        enableFilteredButtonsFlag={enableFilteredButtonsFlag}
                        escapeToClear={escapeToClear}
                        formState={formState}
                        filteredLocations={filteredLocations}
                        formDispatch={formDispatch}
                        handleChange={handleChange}
                        handleSelectedSchoolsGrades={handleSelectedSchoolsGrades}
                        handleSubmitOptOutLocations={handleSubmitOptOutLocations}
                        handleUpdateAssessment={handleUpdateAssessment}
                        handleSwitchView={handleSwitchView}
                        id={id}
                        loader={loader}
                        locationsSelectAll={locationsSelectAll}
                        locationsShowAllSelected={locationsShowAllSelected}
                        locationsShowAllUnselected={locationsShowAllUnselected}
                        newOptOutAssessmentDto={selectedAssessment}
                        open={open}
                        originalCreateDate={originalCreateDate}
                        setClearSelectedButton={setClearSelectedButton}
                        setClearUnselectedButton={setClearUnselectedButton}
                        setOpen={setOpen}
                        setDisableSelButton={setDisableSelButton}
                        setDisableUnsButton={setDisableUnsButton}
                    />
                )}
            </div>
            <DcsdDialog
                ariaLabel="Edit Assessment Dialog"
                hasCloseX
                id="view-assessment"
                onHide={() => {
                    setOpen("false");
                }}
                open={open}
                title={selectedAssessment?.title || null}
            >
                <div className="view-more-container">
                    <div className="view-more-title">Assessment Description:</div>
                    <div>{selectedAssessment?.description || null}</div>
                    <div className="view-more-action">
                        <ActionButton
                            label="Close"
                            onClick={() => {
                                setOpen("false");
                            }}
                        />
                    </div>
                </div>
            </DcsdDialog>

            {loader && <LoadingSvg />}
        </RbA>
    );
};

export default AdminManageAssessments;
