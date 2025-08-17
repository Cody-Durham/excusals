import React, { useState } from "react";
import PropTypes, { oneOfType } from "prop-types";
import { useParams } from "react-router-dom";

import ActionButton from "./formInputs/buttons/ActionButton";
import DcsdDialog from "./modals/DcsdDialog";
import Icon from "./icon/Icon";

import "../styles/AdminStudentExcusals.scss";

const EmployeeDacSacTable = ({
    clearFilter,
    escapeToClear,
    formState,
    filteredEmployeeList,
    handleChange,
    handleDelete,
    schoolYearDto
}) => {
    const [selectedDelete, setSelectedDelete] = useState(null);
    const [open, setOpen] = useState("false");
    const { roleType } = useParams();

    /**
     * @returns an Action Button that is used in the modal
     */
    const getBackToDashboardActions = () => {
        return (
            <>
                <ActionButton
                    ariaLabel="close the dialog"
                    className="action-button-reg"
                    label="Cancel"
                    onClick={() => {
                        setOpen("false");
                        setSelectedDelete(null);
                    }}
                />
                <ActionButton
                    ariaLabel="close the dialog"
                    className="action-button-reg"
                    label="Confirm"
                    onClick={() => {
                        handleDelete(selectedDelete);
                        setOpen("false");
                    }}
                />
            </>
        );
    };

    /**
     * @param {*} status
     * @returns an english status of Active or Inactive
     */
    const translateStatus = (status) => {
        switch (status) {
            case "ACTIVE":
                return "Active";
            case "DISABLED":
                return "Inactive";
            default:
                return "";
        }
    };

    return (
        <>
            <div className="text-above-table">
                <div>
                    <div className="large-label-text">
                        Employees With {roleType.toLocaleUpperCase()} Permissions for the {schoolYearDto?.name} school
                        year
                    </div>
                    <p>
                        Here is a listing of all employees with <strong>{roleType.toLocaleUpperCase()}</strong>{" "}
                        permissions for the current school year. If you need to remove access for an employee, please
                        click the trash can icon.
                    </p>
                </div>
                <div className="text-above-table-right">
                    <label className="staff-filter-by-name" htmlFor="filter">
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
                                onClick={clearFilter}
                                onKeyDown={clearFilter}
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
            <div className="students-table">
                <table>
                    <thead>
                        <tr className="sticky-top">
                            <th>Location</th>
                            <th>First Name</th>
                            <th>Last Name</th>
                            <th>Employee Number</th>
                            <th>Email</th>
                            <th>Position</th>
                            <th>Status</th>
                            <th>Remove</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEmployeeList?.length > 0 &&
                            filteredEmployeeList?.map((employee, index) => {
                                const uniqueKey = `employee-${employee.key}-${index}`;
                                const { userAttributeDto } = employee;
                                const { userAttributeMap } = userAttributeDto;
                                const { CURRENT_PREDOMINANT_SCHOOL } = userAttributeMap;
                                const { employeeNumber, givenName, surname, email, category, status } = employee;

                                const stripe = index % 2 === 0 ? "" : "stripe";
                                const match = employee.status === "DISABLED" ? "yellow" : "";
                                const combineYellowWithGreyClass = match ? "yellow" : stripe;

                                return (
                                    <tr className={combineYellowWithGreyClass} key={uniqueKey}>
                                        <td>{CURRENT_PREDOMINANT_SCHOOL?.name}</td>
                                        <td>{givenName}</td>
                                        <td>{surname}</td>
                                        <td>{employeeNumber}</td>
                                        <td>{email}</td>
                                        <td>{category}</td>
                                        <td className="status">{translateStatus(status)}</td>
                                        <td>
                                            <button
                                                aria-label="delete button"
                                                className="action-button-trash"
                                                onClick={() => {
                                                    setSelectedDelete(employee);
                                                    setOpen("delete-confirmation");
                                                }}
                                                role="button"
                                            >
                                                <label htmlFor="testing">
                                                    <Icon
                                                        id="testing"
                                                        fill="#0669B3"
                                                        height={21}
                                                        iconName="REMOVE"
                                                        width={21}
                                                    />
                                                </label>
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        <DcsdDialog
                            actions={getBackToDashboardActions()}
                            ariaLabel="SAC Data Entered on guardians behalf"
                            id="delete-confirmation"
                            onHide={() => {
                                setOpen("false");
                                setSelectedDelete(null);
                            }}
                            open={open}
                            title={`Remove ${roleType.toUpperCase()} Permissions`}
                        >
                            {selectedDelete &&
                                `Confirm that you would like to remove the ${roleType.toUpperCase()} permissions for ${selectedDelete.givenName} ${selectedDelete.surname}.`}
                        </DcsdDialog>
                        {filteredEmployeeList === null && (
                            <tr>
                                <td className="center first last" colSpan={13}>
                                    <div>No Employees Found</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
};

EmployeeDacSacTable.propTypes = {
    clearFilter: PropTypes.func,
    escapeToClear: PropTypes.func,
    facetPagination: oneOfType([PropTypes.object]),
    filteredEmployeeList: PropTypes.instanceOf(Array),
    formState: oneOfType([PropTypes.object]),
    handleChange: PropTypes.func,
    handleDelete: PropTypes.func,
    sacData: PropTypes.instanceOf(Array),
    schoolYearDto: PropTypes.oneOfType([PropTypes.object]),
    duplicateEmployeeDto: PropTypes.oneOfType([PropTypes.object])
};

EmployeeDacSacTable.defaultPropTypes = {
    clearFilter: null,
    escapeToClear: null,
    facetPagination: null,
    filteredEmployeeList: [],
    formState: {},
    handleChange: null,
    handleDelete: null,
    schoolYearDto: null,

    duplicateEmployeeDto: null
};

export default EmployeeDacSacTable;
