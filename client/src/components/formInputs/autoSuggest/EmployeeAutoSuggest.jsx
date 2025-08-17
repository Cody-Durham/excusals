import React, { useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Popover from "react-bootstrap/Popover";
import { useParams } from "react-router-dom";

import ActionButton from "../buttons/ActionButton";
import EmployeeOptionList from "./EmployeeOptionList";
import Icon from "../../icon/Icon";
import UserDao from "../../../dao/UserDao";

import { GlobalContext } from "../../contextProvider/ContextProvider";

import "../../../styles/AutoSuggest.scss";

/**
 * All dependencies are passed from AdminSacAndDacSetup.jsx
 */

/**
 * Display a textfield that responds to user input by showing a list of
 * addresses matching the address entered (after 4 characters)
 * @name EmployeeAutoSuggest

 * @param {func} formDispatch
 * @param {{}} formState
 * @param {func} handleChange
 * @param {string} id
 * @param {string} label
 * @param {string} name
 * @return {JSX.element}
 * @constructor
 */
const EmployeeAutoSuggest = ({
    chosenEmployee,
    employeeSearchResults,
    escapeToClear,
    formDispatch,
    formState,
    handleChange,
    handleSubmit,
    hasRole,
    id,
    label,
    name,
    predominateSchoolDto,
    resetAutoSuggest,
    setChosenEmployee,
    setEmployeeSearchResults,
    duplicateEmployeeDto
}) => {
    const { state } = useContext(GlobalContext);
    const { allLocationDtos, token, userDetails } = state || {};
    const { roleType } = useParams();

    const [activeOption, setActiveOption] = useState(0);
    const [filteredOptions, setFilteredOptions] = useState([]);
    const [showOptions, setShowOptions] = useState(false);
    const [showResetButton, setShowResetButton] = useState(false);

    /**
     * When an employee in the options list is clicked
     * choose and send their info to formState
     * @name handleChooseEmployee
     * @param {number} index
     */
    const handleChooseEmployee = (index) => {
        setChosenEmployee(true);
        setActiveOption(index);

        const selectedEmployee = filteredOptions[index];
        const tempFormState = formState;

        tempFormState.employeeGuid = selectedEmployee?.guid;
        tempFormState.employeeNumber = selectedEmployee?.employeeNumber;
        tempFormState.givenName = selectedEmployee?.givenName;
        tempFormState.lastName = selectedEmployee?.lastName;
        tempFormState.predominantSchool =
            selectedEmployee.predominantSchool !== null ? selectedEmployee.predominantSchool.replace(/[^\d]/g, "") : ""; // remove brackets

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    };

    /**
     * @name popover
     * This returns a node that will render down in the JSX
     * https://react-bootstrap.netlify.app/docs/components/overlays/
     */
    const popover = (
        <Popover id="popover-basic">
            <Popover.Body>
                <div>If the employee&apos;s location is incorrect, please do the following:</div>
                <hr />
                <p>1: Request that the employee adjust the location in their user profile.</p>
                <p>2: Have the employee contact you when the location has been updated.</p>
                <p>3: Verify that the employee&apos;s location is accurate and complete SAC setup.</p>
            </Popover.Body>
        </Popover>
    );

    /**
     * Go over results from autosuggest and return them
     * based on being a SAC. First, Last, StudentNumber
     * SAC has location restriction
     * DAC has no location restriction
     */
    const filteredEmployees = useCallback(() => {
        const tempResults = employeeSearchResults.reduce((result, dto) => {
            const { employeeNumber, fullName, givenName, guid, lastName, predominantSchool } = dto;
            if (userDetails && hasRole("ASSESSMENT_EXCUSAL_DAC")) {
                const tempDto = {
                    employeeNumber,
                    fullName,
                    givenName,
                    guid,
                    lastName,
                    predominantSchool
                };
                result.push(tempDto);
            }

            return result;
        }, []);

        setFilteredOptions([...tempResults]);
    }, [hasRole, employeeSearchResults, userDetails]);

    /**
     * Filter results in autosuggest. Bring back ALL "ACTIVE" employees.
     * If we have employees coming back in the autosuggest
     */
    useEffect(() => {
        if (employeeSearchResults) {
            filteredEmployees();
        } else {
            setFilteredOptions([]);
        }
    }, [filteredEmployees, employeeSearchResults]);

    /**
     * If we get a token, call to get the list of employees after the user has
     * entered at least 3 characters
     */
    useEffect(() => {
        if (token && formState?.employeeSearch?.length > 2) {
            if (userDetails) {
                const params = {
                    role: "ROLE_EMPLOYEE, ROLE_CHARTER_EMPLOYEE",
                    statuses: "ACTIVE",
                    username: `*${formState.employeeSearch}*`
                };
                const options = {
                    action: "userSummariesRead",
                    params,
                    token
                };
                UserDao(options).then((response) => {
                    if (response) {
                        const { payload } = response.data;
                        if (payload && payload.length) {
                            payload.sort((a, b) => {
                                return a.lastName > b.lastName ? 1 : -1;
                            });
                            setEmployeeSearchResults(payload);
                        }
                    }
                });
            }
            setShowOptions(true);
        }
    }, [activeOption, setEmployeeSearchResults, formState.employeeSearch, token, userDetails]);

    /**
     * After an employee from the dropdown is chosen
     * hide the dropdown results
     */
    useEffect(() => {
        if (chosenEmployee) {
            setShowOptions(false);
        }
    }, [showOptions, chosenEmployee]);

    /**
     * Showing the reset button in the Employee Search
     */
    useEffect(() => {
        if (formState.employeeSearch?.length > 1) {
            setShowResetButton(true);
        } else {
            setShowResetButton(false);
        }
    }, [formState.employeeSearch, showResetButton]);

    const showSac = (stringLength) => {
        // If SAC has location
        if (stringLength > 0) {
            return (
                roleType.toLocaleUpperCase() === "SAC" &&
                formState.predominantSchool.length >= stringLength &&
                !duplicateEmployeeDto
            );
        }

        // if SAC has NO location
        return roleType.toLocaleUpperCase() === "SAC" && formState.predominantSchool === "" && !duplicateEmployeeDto;
    };

    return (
        <div>
            <div style={{ display: "flex", flexDirection: "column" }}>
                <label className="input-heading" id="label" htmlFor="searchAddress">
                    {label}
                </label>
                <div>
                    {chosenEmployee && (
                        <>
                            <div className="chosen-employee-search-container">
                                <div className="chosen-employee-container">
                                    <span className="chosen-employee-text">
                                        <span>
                                            {formState.lastName}, {formState.givenName}
                                        </span>
                                    </span>
                                </div>
                                {showResetButton && (
                                    <div style={{ marginLeft: "20px" }}>
                                        <ActionButton label="Reset Employee" onClick={resetAutoSuggest} tabIndex={0} />
                                    </div>
                                )}
                            </div>
                            {/* Showing the DAC form no matter the employees location */}
                            {roleType.toLocaleUpperCase() === "DAC" && (
                                <>
                                    <br />
                                    <hr />
                                    <br />
                                    <div className="overall-permissions-container">
                                        <div>
                                            <div>
                                                Please confirm that you would like to setup{" "}
                                                <strong>
                                                    {formState.lastName}, {formState.givenName}
                                                </strong>{" "}
                                                with <strong>{roleType.toUpperCase()}</strong> permissions
                                            </div>
                                            <ActionButton
                                                className="action-button-admin-SacDac-permissions"
                                                label={
                                                    roleType.toLocaleUpperCase() === "DAC"
                                                        ? "Submit as DAC"
                                                        : "Submit as SAC"
                                                }
                                                onClick={handleSubmit}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}
                            {/* Show the submit form if SAC and they have a location */}
                            {showSac(1) && (
                                <>
                                    <br />
                                    <hr />
                                    <br />
                                    <div className="overall-permissions-container">
                                        <div>
                                            <div>
                                                Please confirm that you would like to setup{" "}
                                                <strong>
                                                    {formState.lastName}, {formState.givenName}
                                                </strong>{" "}
                                                with <strong>{roleType.toUpperCase()}</strong> permissions
                                            </div>
                                            <ActionButton
                                                className="action-button-admin-SacDac-permissions"
                                                label={
                                                    roleType.toLocaleUpperCase() === "DAC"
                                                        ? "Submit as DAC"
                                                        : "Submit as SAC"
                                                }
                                                onClick={handleSubmit}
                                            />
                                        </div>
                                        <div className="right-permissions-container">
                                            <strong>Predominant School Location</strong>
                                            <div>
                                                {predominateSchoolDto?.name
                                                    ? predominateSchoolDto?.name
                                                    : "No Location"}
                                            </div>
                                            <div className="location-incorrect-container">
                                                <div className="incorrect-text">Location Incorrect?</div>
                                                <OverlayTrigger
                                                    placement="left"
                                                    delay={{ show: 250, hide: 400 }}
                                                    overlay={popover}
                                                >
                                                    <div className="location-icon-container">
                                                        <Icon height={15} iconName="QUESTION" width={15} />
                                                    </div>
                                                </OverlayTrigger>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                            {/* Show the school dropdown and submit form if SAC and they DO NOT have a location */}
                            {showSac(0) && (
                                <>
                                    <br />
                                    <hr />
                                    <br />
                                    <div className="no-location-container">
                                        <div className="mb-1">
                                            There is no predominant school location for{" "}
                                            <strong>
                                                {formState.lastName}, {formState.givenName}
                                            </strong>
                                            .
                                        </div>
                                        <div>
                                            Please select a location from the dropdown in order to continue assigning
                                            <strong> SAC</strong> permissions to the employee.
                                        </div>
                                        <div className="no-location-school-drop">
                                            <label className="input-heading" htmlFor="sac-no-location">
                                                Select a location
                                                <select
                                                    onKeyDown={escapeToClear}
                                                    id="sac-no-location"
                                                    name="selectedSchoolKey"
                                                    onChange={handleChange}
                                                    value={
                                                        formState.selectedSchoolKey ? formState.selectedSchoolKey : ""
                                                    }
                                                >
                                                    <option>-</option>
                                                    {allLocationDtos &&
                                                        allLocationDtos?.map((item, index) => {
                                                            const { key, name } = item;
                                                            const uniqueKey = `no-location-school-${index}`;
                                                            return (
                                                                <option key={uniqueKey} value={key}>
                                                                    {name}
                                                                </option>
                                                            );
                                                        })}
                                                </select>
                                            </label>
                                        </div>
                                        <ActionButton
                                            disable={formState.selectedSchoolKey.length === 0}
                                            className="action-button-admin-SacDac-permissions"
                                            label="Submit as SAC"
                                            onClick={handleSubmit}
                                        />
                                    </div>
                                </>
                            )}
                        </>
                    )}
                    {!chosenEmployee && (
                        <>
                            <div className="d-flex">
                                <label htmlFor={id}>
                                    <input
                                        aria-label="employee name input"
                                        id={id}
                                        name={name}
                                        onChange={handleChange}
                                        onKeyDown={escapeToClear}
                                        type="text"
                                        value={formState?.employeeSearch}
                                    />
                                </label>
                                {showResetButton && (
                                    <div>
                                        <ActionButton label="Reset Employee" onClick={resetAutoSuggest} tabIndex={0} />
                                    </div>
                                )}
                            </div>
                            <div className="mt-2">Search by first name, last name, username or employee number.</div>
                        </>
                    )}
                </div>
            </div>
            <div>
                <EmployeeOptionList
                    filteredOptions={filteredOptions}
                    formState={formState}
                    handleChooseEmployee={handleChooseEmployee}
                    resetAutoSuggest={resetAutoSuggest}
                    showOptions={showOptions}
                />
            </div>
        </div>
    );
};

EmployeeAutoSuggest.propTypes = {
    chosenEmployee: PropTypes.bool,
    duplicateEmployeeDto: PropTypes.oneOfType([PropTypes.object]),
    employeeSearchResults: PropTypes.instanceOf(Array),
    escapeToClear: PropTypes.func,
    formDispatch: PropTypes.func.isRequired,
    formState: PropTypes.oneOfType([PropTypes.object]).isRequired,
    handleChange: PropTypes.func.isRequired,
    handleSubmit: PropTypes.func.isRequired,
    hasRole: PropTypes.func.isRequired,
    id: PropTypes.string,
    label: PropTypes.string,
    name: PropTypes.string.isRequired,
    predominateSchoolDto: PropTypes.oneOfType([PropTypes.object]),
    resetAutoSuggest: PropTypes.func.isRequired,
    setChosenEmployee: PropTypes.func.isRequired,
    setEmployeeSearchResults: PropTypes.func
};

EmployeeAutoSuggest.defaultProps = {
    chosenEmployee: false,
    duplicateEmployeeDto: null,
    employeeSearchResults: [],
    escapeToClear: null,
    id: "",
    label: "",
    predominateSchoolDto: null,
    setEmployeeSearchResults: null
};

export default EmployeeAutoSuggest;
