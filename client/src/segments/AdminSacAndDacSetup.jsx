import React, { useCallback, useContext, useEffect, useReducer, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useParams } from "react-router-dom";

import AdminHeader from "../components/header/AdminHeader";
import BreadCrumb from "../components/breadCrumb/BreadCrumb";
import EmployeeAutoSuggest from "../components/formInputs/autoSuggest/EmployeeAutoSuggest";
import EmployeeDacSacTable from "../components/EmployeeDacSacTable";
import FormReducer from "../utils/FormReducer";
import LoadingSvg from "../components/loadingSvg/LoadingSvg";
import RbA from "../components/rba/RbA";
import Toolbar from "../components/Toolbar";
import UserDao from "../dao/UserDao";

import Accordion from "react-bootstrap/Accordion";

import { GlobalContext } from "../components/contextProvider/ContextProvider";

import "../styles/AdminSacDac.scss";
import UserDetails from "../utils/UserDetails";

const AdminSacAndDacSetup = () => {
    const { state } = useContext(GlobalContext);
    const { schoolYearDto, token, userDetails } = state;
    const { roleType } = useParams();

    const initialFormState = {
        employeeGuid: "",
        employeeSearch: "",
        filter: "",
        givenName: "",
        lastName: "",
        predominantSchool: "",
        selectedSchoolKey: "",
        locationCount: ""
    };
    const [allEmployeesByRoleDto, setAllEmployeesByRoleDto] = useState(null);
    const [allLocationsWithoutPermissions, setAllLocationsWithoutPermissions] = useState(null);
    const [chosenEmployee, setChosenEmployee] = useState(false);
    const [duplicateEmployeeDto, setDuplicateEmployeeDto] = useState(null);
    const [employeeSearchResults, setEmployeeSearchResults] = useState(null);
    const [formState, formDispatch] = useReducer(FormReducer, initialFormState);
    const [filteredEmployeeList, setFilteredEmployeeList] = useState(null);
    const [flag, setFlag] = useState(false);
    const [loader, setLoader] = useState(false);
    const [predominateSchoolDto, setPredominateSchoolDto] = useState(null);

    const [noLocationsFlag, setNoLocationsFlag] = useState(false);

    const allowedRolesArray = ["ASSESSMENT_EXCUSAL_DAC"];

    const handleChange = (e) => {
        const { name, value } = e.target;
        // Filter Employee (top right of table)
        if (name === "filter") {
            const filteredList = allEmployeesByRoleDto.filter(
                (obj) =>
                    obj.employeeNumber.toLowerCase().includes(value.toLowerCase()) ||
                    obj.givenName.toLowerCase().includes(value.toLowerCase()) ||
                    obj.userAttributeDto?.userAttributeMap?.CURRENT_PREDOMINANT_SCHOOL?.name
                        .toLowerCase()
                        .includes(value.toLowerCase()) ||
                    obj.surname.toLowerCase().includes(value.toLowerCase())
            );
            if (filteredList.length) {
                setFilteredEmployeeList(filteredList);
            }
            if (filteredList.length === 0) {
                setFilteredEmployeeList(null);
            }
            if (!value || value.length < 1) {
                setFilteredEmployeeList(allEmployeesByRoleDto);
            }
        }
        formDispatch({
            type: "text",
            field: name,
            payload: value
        });
    };

    /**
     * @name handleSubmit
     * Submit / add a selected employee as DAC / SAC role
     */
    const handleSubmit = () => {
        setLoader(true);

        const optionNoLocation = {
            action: "userUpdateRoleLocation",
            application: "ASSESSMENT_EXCUSAL",
            guid: formState.employeeGuid ? formState.employeeGuid : "",
            role: roleType.toUpperCase(),
            token
        };
        const optionLocation = {
            action: "userUpdateRoleLocation",
            application: "ASSESSMENT_EXCUSAL",
            guid: formState.employeeGuid ? formState.employeeGuid : "",
            params: {
                locKey: formState.selectedSchoolKey
            },
            role: roleType.toUpperCase(),
            token
        };
        const options = formState.predominantSchool ? optionNoLocation : optionLocation;

        UserDao(options).then((response) => {
            if (response) {
                const { payload } = response.data;
                const { givenName, surname } = payload;
                if (payload) {
                    setFlag(false);
                    setNoLocationsFlag(false);
                    resetAutoSuggest();
                    setLoader(false);
                    toast.success(
                        `${roleType.toUpperCase()} permissions successfully added for employee ${givenName}, ${surname}`,
                        {
                            autoclose: 2000
                        }
                    );
                    const tempFormState = formState;
                    tempFormState.locationCount = payload.length;

                    formDispatch({
                        type: "reset",
                        payload: tempFormState
                    });
                }
            }
        });
    };

    const handleDelete = (employee) => {
        const { givenName, surname } = employee;
        const options = {
            action: "userRemoveRole",
            application: "ASSESSMENT_EXCUSAL",
            guid: employee.uid,
            role: roleType.toUpperCase(),
            token
        };
        UserDao(options).then((response) => {
            if (response) {
                resetAutoSuggest();
                clearFilter();
                setFlag(false);
                setNoLocationsFlag(false);
                toast.success(
                    `Successfully removed ${roleType.toUpperCase()} permissions for employee ${surname}, ${givenName}`
                );
                clearFilter();
            }
        });
    };

    const clearFilter = useCallback(() => {
        setFilteredEmployeeList(allEmployeesByRoleDto);
        const tempFormState = formState;
        tempFormState.filter = "";

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    }, [allEmployeesByRoleDto, formDispatch, formState]);

    /**
     * Clear the search field and all other fields when clicking button
     * Reset the text input to initial and remove the options list
     */
    const resetAutoSuggest = useCallback(() => {
        setPredominateSchoolDto(null);
        setChosenEmployee(false);
        setDuplicateEmployeeDto(null);
        clearFilter();

        const tempFormState = formState;
        tempFormState.employeeGuid = "";
        tempFormState.employeeNumber = "";
        tempFormState.employeeSearch = "";
        tempFormState.givenName = "";
        tempFormState.lastName = "";
        tempFormState.predominantSchool = "";
        tempFormState.selectedSchoolKey = "";

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    }, [clearFilter, formState]);

    /**
     * @param {*} e
     * Pressing escape will clear
     */
    const escapeToClear = (e) => {
        if (e.key === "Escape" || e.keyCode === 27) {
            clearFilter();
            resetAutoSuggest();
        }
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
     * Get ALL users by role (SAC || DAC)
     */
    useEffect(() => {
        if (token && !flag) {
            if (userDetails) {
                const options = {
                    action: "useGetUsersByRole",
                    role: roleType.toUpperCase(),
                    token
                };
                UserDao(options).then((response) => {
                    if (response) {
                        setFlag(true);
                        const { payload } = response.data;

                        /**
                         * Sort the payload
                         * Location first
                         * Then Last Name
                         * Then First Name
                         */
                        if (payload && payload.length) {
                            payload.sort((a, b) => {
                                if (
                                    a.userAttributeDto?.userAttributeMap?.CURRENT_PREDOMINANT_SCHOOL?.name ===
                                    b.userAttributeDto?.userAttributeMap?.CURRENT_PREDOMINANT_SCHOOL?.name
                                ) {
                                    if (a.surname === b.surname) {
                                        return a.givenName > b.givenName ? 1 : -1;
                                    }
                                    return a.surname > b.surname ? 1 : -1;
                                }
                                return a.userAttributeDto?.userAttributeMap?.CURRENT_PREDOMINANT_SCHOOL?.name >
                                    b.userAttributeDto?.userAttributeMap?.CURRENT_PREDOMINANT_SCHOOL?.name
                                    ? 1
                                    : -1;
                            });
                            /**
                             * When adding an employee, if we get a new payload
                             * update the employee list
                             */
                            setAllEmployeesByRoleDto(payload);
                            setFilteredEmployeeList(payload);
                        }
                    }
                });
            }
        }
    }, [flag, roleType, token, userDetails]);

    /**
     * Get all of the locations that DO NOT have a SAC employee
     * Come into this effect every time an employee is added or removed with (!noLocationsFlag)
     */
    useEffect(() => {
        if (token && roleType === "sac" && !noLocationsFlag) {
            setLoader(true);
            const options = {
                action: "userLocationNoSacDacRole",
                role: roleType.toUpperCase(),
                token
            };
            UserDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload && payload.length > 0) {
                        setLoader(false);
                        setNoLocationsFlag(true);

                        payload.sort((a, b) => {
                            return a.name > b.name;
                        });
                        const tempFormState = formState;
                        tempFormState.locationCount = payload.length;

                        formDispatch({
                            type: "reset",
                            payload: tempFormState
                        });

                        setAllLocationsWithoutPermissions(payload);
                    }
                }
            });
        }
    }, [allLocationsWithoutPermissions, formState, loader, roleType, token, noLocationsFlag]);

    /**
     * Get a school location based off the selectedEmployee (chosenEmployee) location
     * Only for Employees that have a Predominate School Location
     */
    useEffect(() => {
        if (chosenEmployee && formState.predominantSchool.length > 0 && !predominateSchoolDto) {
            const options = {
                action: "userLocationRead",
                locKey: formState.predominantSchool.length > 0 ? formState.predominantSchool : null,
                token
            };
            UserDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        setPredominateSchoolDto(payload);
                    }
                }
            });
        }
    }, [chosenEmployee, formState.predominantSchool, predominateSchoolDto, setPredominateSchoolDto, token]);

    /**
     * Find a duplicate employee from autosuggest (selected) to employees in table
     */
    useEffect(() => {
        if (allEmployeesByRoleDto) {
            const findSame = allEmployeesByRoleDto.find(
                (obj) => parseInt(obj.employeeNumber, 10) === parseInt(formState.employeeNumber, 10)
            );
            if (findSame) {
                setDuplicateEmployeeDto(findSame);
            }
        }
    }, [duplicateEmployeeDto, allEmployeesByRoleDto, formState]);

    /**
     * If there is a duplicate employee (object) then show only that employee in the table
     */
    useEffect(() => {
        if (duplicateEmployeeDto) {
            const tempFormState = formState;
            tempFormState.filter = duplicateEmployeeDto.employeeNumber;

            formDispatch({
                type: "reset",
                payload: { ...tempFormState }
            });
            setFilteredEmployeeList([duplicateEmployeeDto]);
        }
        // eslint-disable-next-line
    }, [duplicateEmployeeDto]);

    return (
        <RbA allowedRoles={allowedRolesArray}>
            <AdminHeader />
            <ToastContainer style={{ width: "50% " }} />
            <Toolbar
                allowedRolesArray={allowedRolesArray}
                hasRole={hasRole}
                label="Assessment Excusals Manager"
                showBackButton={allowedRolesArray.includes("ASSESSMENT_EXCUSAL_DAC")}
                userDetails={UserDetails}
            />
            <BreadCrumb
                label={`Assesement Excusals > Admin > Add / Manage ${roleType.toLocaleUpperCase()} Permissions`}
            />
            <div className="gutter-95">
                {!loader && (
                    <div className="overall-search-container mt-5">
                        <h4>{roleType.toLocaleUpperCase()} Employee Search:</h4>
                        <p>
                            You may search below to find an employee to add{" "}
                            <strong>{roleType.toLocaleUpperCase()}</strong> permissions. Please note, if the user
                            already has <strong>{roleType.toLocaleUpperCase()}</strong> permissions you will see them
                            displayed in the table below.
                        </p>
                        <div className="search-employee-container">
                            <div className="employee-search">
                                <EmployeeAutoSuggest
                                    chosenEmployee={chosenEmployee}
                                    employeeSearchResults={employeeSearchResults}
                                    formDispatch={formDispatch}
                                    formState={formState}
                                    handleChange={handleChange}
                                    handleSubmit={handleSubmit}
                                    hasRole={hasRole}
                                    id="employeeSearch"
                                    label={`Search for an Active Employee to Add ${roleType.toUpperCase()} Permissions:*`}
                                    name="employeeSearch"
                                    predominateSchoolDto={predominateSchoolDto}
                                    resetAutoSuggest={resetAutoSuggest}
                                    setChosenEmployee={setChosenEmployee}
                                    setEmployeeSearchResults={setEmployeeSearchResults}
                                    escapeToClear={escapeToClear}
                                    duplicateEmployeeDto={duplicateEmployeeDto}
                                />
                            </div>
                        </div>
                    </div>
                )}
                {allLocationsWithoutPermissions && roleType.toUpperCase() === "SAC" && (
                    <div className="mt-4 accordion-parent">
                        <Accordion defaultActiveKey="">
                            <Accordion.Item eventKey="0">
                                <Accordion.Header>
                                    <div className="accordion-text-container">
                                        <div>Locations Without {roleType.toUpperCase()} Designee(s) </div>
                                        <div>{allLocationsWithoutPermissions?.length} Locations</div>
                                    </div>
                                </Accordion.Header>
                                <Accordion.Body>
                                    {allLocationsWithoutPermissions.length > 0 &&
                                        allLocationsWithoutPermissions.map((location, index) => {
                                            const uniqueKey = `location-${location.key}-${index}`;
                                            const { name } = location;
                                            return (
                                                <div key={uniqueKey}>
                                                    <ul className="no-locations">
                                                        <li>{name}</li>
                                                    </ul>
                                                </div>
                                            );
                                        })}
                                </Accordion.Body>
                            </Accordion.Item>
                        </Accordion>
                    </div>
                )}
                <div className="employee-table-container">
                    {!loader && (
                        <EmployeeDacSacTable
                            clearFilter={clearFilter}
                            escapeToClear={escapeToClear}
                            formState={formState}
                            filteredEmployeeList={filteredEmployeeList}
                            handleChange={handleChange}
                            handleDelete={handleDelete}
                            schoolYearDto={schoolYearDto}
                            duplicateEmployeeDto={duplicateEmployeeDto}
                        />
                    )}
                </div>
            </div>
            {loader && <LoadingSvg />}
        </RbA>
    );
};

export default AdminSacAndDacSetup;
