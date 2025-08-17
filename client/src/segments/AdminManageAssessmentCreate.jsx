import React, { useEffect } from "react";
import PropTypes from "prop-types";

import ActionButton from "../components/formInputs/buttons/ActionButton";
import AssessmentNewForm from "../components/formComponents/forms/AssessmentNewForm";
import DcsdDialog from "../components/modals/DcsdDialog";
import Icon from "../components/icon/Icon";
import SchoolAndGrade from "../components/SchoolAndGrade";

import { formatDate } from "../utils/DateFormatter";

import "../styles/AdminManageAssessmentCreate.scss";

const AdminManageAssessmentCreate = ({
    allowSave,
    canSubmit,
    clearFilter,
    clearFilteredGrades,
    clearSelectedButton,
    clearUnselectedButton,
    disableSelButton,
    disableUnsButton,
    enableFilteredButtonsFlag,
    escapeToClear,
    filteredLocations,
    formState,
    handleChange,
    handleSelectedSchoolsGrades,
    handleSwitchView,
    handleSubmitOptOutLocations,
    handleUpdateAssessment,
    id,
    locationsSelectAll,
    locationsShowAllSelected,
    locationsShowAllUnselected,
    newOptOutAssessmentDto,
    open,
    originalCreateDate,
    setClearSelectedButton,
    setClearUnselectedButton,
    setDisableSelButton,
    setDisableUnsButton,
    setOpen
}) => {
    /**
     * @name capitalizeFirstLetter
     * @param {*} string
     * @returns
     */
    const capitalizeFirstLetter = (string) => {
        if (string) {
            return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
        }
    };

    const handleEditAssessment = () => {
        setOpen("edit-dialog");
    };

    /**
     * If there are no selected schools
     * disable the button filter(s)
     */
    useEffect(() => {
        if (formState) {
            const { selectedOptOutSchools } = formState;
            if (selectedOptOutSchools?.length < 1) {
                setDisableSelButton(false);
                setDisableUnsButton(false);
            }
        }
    }, [formState, setDisableSelButton, setDisableUnsButton]);

    return (
        <>
            <div className="heading-content-container gutter-95">
                <div className="heading-content-left-container">
                    {newOptOutAssessmentDto && (
                        <>
                            <div className="heading-content-left">
                                <h4 className="assessment-property-title">{`${newOptOutAssessmentDto?.title ? newOptOutAssessmentDto?.title : "NA"}`}</h4>
                                <div className="assessment-property-container is-coAlt">
                                    <div>CoAlt:</div>
                                    <div className="assessment-property-value">
                                        {newOptOutAssessmentDto?.coAlt ? "Yes" : "No"}
                                    </div>
                                </div>
                                <div className="assessment-property-container">
                                    <div>Created Date:</div>
                                    <div className="assessment-property-value">{`${newOptOutAssessmentDto?.createdDate ? formatDate(newOptOutAssessmentDto?.createdDate) : formatDate(originalCreateDate)}`}</div>
                                </div>
                                <div className="assessment-property-container">
                                    <div>Created By:</div>
                                    <div className="assessment-property-value">{`${newOptOutAssessmentDto?.creatorName ? newOptOutAssessmentDto.creatorName : "NA"}`}</div>
                                </div>
                                <div className="assessment-property-container">
                                    <div>Updated Date:</div>
                                    <div className="assessment-property-value">{`${newOptOutAssessmentDto?.lastUpdateDate ? formatDate(newOptOutAssessmentDto?.lastUpdateDate) : "NA"}`}</div>
                                </div>
                                <div className="assessment-property-container">
                                    <div>Last Updated By:</div>
                                    <div className="assessment-property-value">{`${newOptOutAssessmentDto?.lastUpdaterName ? newOptOutAssessmentDto?.lastUpdaterName : "NA"}`}</div>
                                </div>
                            </div>
                            <div className="heading-content-center">{`${newOptOutAssessmentDto?.description ? newOptOutAssessmentDto?.description : "NA"}`}</div>
                            <div className="heading-content-right">
                                <div>
                                    Status:
                                    <span
                                        className={
                                            newOptOutAssessmentDto?.status === "INACTIVE"
                                                ? "status-inactive-color"
                                                : "status-active-color"
                                        }
                                    >
                                        {capitalizeFirstLetter(newOptOutAssessmentDto?.status)}
                                    </span>
                                </div>
                                <div className="heading-content-button">
                                    <button
                                        aria-label="Edit assessment"
                                        onClick={() => {
                                            handleEditAssessment();
                                        }}
                                    >
                                        <Icon fill="white" height={15} iconName="EDIT" width={15} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
            <section className="school-grade-text gutter-95">
                <h4>Associate Schools & Applicable Grades for Assessment</h4>
                <p>
                    In order to finalize creation of the assessment, please select at least one participating school
                    along with at least one applicable grade. Once you have completed assignment of school(s) and
                    grade(s), please click “Save and Activate” button at the bottom of the page.
                </p>
            </section>
            <div className="container-above-schools">
                <div className="button-container">
                    <ActionButton
                        className="action-button-opt-out-locations"
                        label="Select All Schools"
                        onClick={() => {
                            locationsSelectAll("selectAll");
                        }}
                    />
                    <ActionButton
                        className="action-button-opt-out-locations"
                        label="Deselect All Schools"
                        onClick={() => {
                            locationsSelectAll("unselectAll");
                        }}
                    />

                    <ActionButton
                        className="action-button-opt-out-locations"
                        disable={
                            formState.selectedOptOutSchools.length < 1 || disableUnsButton || enableFilteredButtonsFlag
                        }
                        label="Show Only Selected Schools"
                        onClick={() => {
                            locationsShowAllSelected();
                            setClearSelectedButton(true);

                            setDisableSelButton(true);
                        }}
                    />
                    {clearSelectedButton && (
                        <ActionButton
                            className="close-x-icon-button"
                            label="X"
                            onClick={() => {
                                setClearSelectedButton(false);

                                clearFilteredGrades();
                                setDisableSelButton(false);
                            }}
                        />
                    )}
                    <ActionButton
                        className="action-button-opt-out-locations"
                        disable={
                            formState.selectedOptOutSchools.length < 1 || disableSelButton || enableFilteredButtonsFlag
                        }
                        label="Show Only Unselected Schools"
                        onClick={() => {
                            locationsShowAllUnselected();
                            setClearUnselectedButton(true);

                            setDisableUnsButton(true);
                        }}
                    />
                    {clearUnselectedButton && (
                        <ActionButton
                            className="close-x-icon-button"
                            label="X"
                            onClick={() => {
                                setClearUnselectedButton(false);

                                clearFilteredGrades();
                                setDisableUnsButton(false);
                            }}
                        />
                    )}
                </div>
                <div className="text-above-schools-right">
                    <label className="filter-results" htmlFor="filter">
                        Filter Results:
                        <div>
                            <label htmlFor="filter">
                                <input
                                    aria-label="filter employees"
                                    id="filter"
                                    onChange={handleChange}
                                    onKeyDown={escapeToClear}
                                    name="filter"
                                    type="text"
                                    value={formState.filter}
                                ></input>
                            </label>
                            <span
                                id="clear-filter"
                                onClick={() => {
                                    clearFilter();
                                    setDisableSelButton(false);
                                    setDisableUnsButton(false);
                                }}
                                onKeyDown={() => {
                                    clearFilter();
                                    setDisableSelButton(false);
                                    setDisableUnsButton(false);
                                }}
                                role="button"
                                tabIndex={0}
                            >
                                <label aria-label="clear filter" htmlFor="clear-filter">
                                    <Icon
                                        className="clear-icon"
                                        fill="#636161"
                                        height={20}
                                        iconName="CLOSE"
                                        width={20}
                                    />
                                </label>
                            </span>
                        </div>
                    </label>
                </div>
            </div>
            <div className="school-grade-outer-container">
                <div className="school-grade-outer-header sticky-top">
                    <div className="school-grade-outer-school">Participating School</div>
                    <div>Applicable Grades</div>
                </div>
                {filteredLocations?.length > 0 &&
                    filteredLocations.map((location, index) => {
                        const uniqueKey = `location-${location.key}-${index}`;
                        return (
                            <div key={uniqueKey}>
                                {location?.grade?.length > 0 && (
                                    <SchoolAndGrade
                                        formState={formState}
                                        handleSelectedSchoolsGrades={handleSelectedSchoolsGrades}
                                        location={location}
                                    />
                                )}
                            </div>
                        );
                    })}
                {filteredLocations?.length === 0 && (
                    <div className="no-filter-available">No results available for your search query.</div>
                )}
            </div>
            <div className="mt-5 mb-5">
                <div style={{ display: "flex", justifyContent: "center", marginTop: "30px" }}>
                    <ActionButton
                        ariaLabel="Cancel and close edit assessment editing"
                        className="action-button-reg-ghost"
                        label="Cancel and Go Back"
                        name="final-cancel"
                        onClick={(e) => {
                            handleSwitchView(e);
                        }}
                    />
                    <ActionButton
                        ariaLabel="Confirm and close saving an assessment"
                        disable={!canSubmit}
                        label="Save"
                        name="save-only"
                        onClick={() => {
                            handleSubmitOptOutLocations();
                        }}
                    />
                    {formState.status === "INACTIVE" && (
                        <ActionButton
                            ariaLabel="Confirm and close saving an assessment"
                            disable={!canSubmit}
                            label="Save and Activate"
                            name="save-and-activate"
                            onClick={() => {
                                handleSubmitOptOutLocations(true);
                            }}
                        />
                    )}
                </div>
            </div>
            <DcsdDialog
                ariaLabel="Edit Assessment Dialog"
                hasCloseX
                id="edit-dialog"
                onHide={() => {
                    setOpen("false");
                }}
                open={open}
                title="Edit Assessment"
            >
                <div>
                    Please make your edits to the assessment details below. Once you have completed your work, please
                    click the Save Changes to Assessment button below.
                </div>
                {newOptOutAssessmentDto && (
                    <>
                        <AssessmentNewForm
                            allowSave={allowSave}
                            formState={formState}
                            handleChange={handleChange}
                            handleSwitchView={handleSwitchView}
                            id={id}
                        />
                        <div style={{ display: "flex", justifyContent: "center", marginTop: "30px" }}>
                            <ActionButton
                                ariaLabel="Cancel and close edit assessment editing"
                                className="action-button-reg-ghost"
                                label="Cancel"
                                name="nope"
                                onClick={() => {
                                    setOpen("false");
                                }}
                            />
                            <ActionButton
                                ariaLabel="Confirm and close saving an assessment"
                                disable={!allowSave}
                                label="Save Changes to Assessment"
                                onClick={() => {
                                    handleUpdateAssessment();
                                }}
                            />
                        </div>
                    </>
                )}
            </DcsdDialog>
        </>
    );
};

AdminManageAssessmentCreate.propTypes = {
    allowSave: PropTypes.bool.isRequired,
    canSubmit: PropTypes.bool,
    clearFilter: PropTypes.func,
    clearFilteredGrades: PropTypes.func,
    clearSelectedButton: PropTypes.bool,
    clearUnselectedButton: PropTypes.bool,
    disableSelButton: PropTypes.bool,
    disableUnsButton: PropTypes.bool,
    enableFilteredButtonsFlag: PropTypes.bool,
    escapeToClear: PropTypes.func,
    filteredLocations: PropTypes.instanceOf(Array),
    formState: PropTypes.oneOfType([PropTypes.object]).isRequired,
    handleChange: PropTypes.func.isRequired,
    handleSelectedSchoolsGrades: PropTypes.func.isRequired,
    handleSubmitOptOutLocations: PropTypes.func,
    handleSwitchView: PropTypes.func,
    handleSubmitAssessment: PropTypes.func,
    handleUpdateAssessment: PropTypes.func,
    newOptOutAssessmentDto: PropTypes.oneOfType([PropTypes.object]),
    id: PropTypes.string,
    locationsSelectAll: PropTypes.func,
    locationsShowAllSelected: PropTypes.func,
    locationsShowAllUnselected: PropTypes.func,
    open: PropTypes.string,
    originalCreateDate: PropTypes.string,
    setClearSelectedButton: PropTypes.func.isRequired,
    setClearUnselectedButton: PropTypes.func.isRequired,
    setOpen: PropTypes.func.isRequired,
    setDisableSelButton: PropTypes.func,
    setDisableUnsButton: PropTypes.func
};

AdminManageAssessmentCreate.defaultProps = {
    canSumbit: false,
    clearFilter: null,
    clearFilteredGrades: null,
    clearSelectedButton: false,
    clearUnselectedButton: false,
    disableSelButton: false,
    disableUnsButton: false,
    enableFilteredButtonsFlag: false,
    escapeToClear: null,
    handleSubmitOptOutLocations: null,
    handleSubmitAssessment: null,
    handleSwitchView: null,
    handleUpdateAssessment: null,
    id: null,
    locationsSelectAll: null,
    locationsShowAllSelected: null,
    locationsShowAllUnselected: null,
    newOptOutAssessmentDto: null,
    open: "",
    originalCreateDate: "",
    setDisableSelButton: null,
    setDisableUnsButton: null
};

export default AdminManageAssessmentCreate;
