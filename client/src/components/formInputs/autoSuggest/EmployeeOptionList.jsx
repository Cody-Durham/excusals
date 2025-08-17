import React from "react";
import PropTypes from "prop-types";

import "../../../styles/AutoSuggest.scss";
import "../../../styles/ActionButton.scss";

/**
 * Build the auto complete list
 * @name EmployeeOptionList
 * @param {string} className
 * @param {[]} filteredOptions
 * @param {{}} formState
 * @param {func} handleChooseEmployee
 * @param {func} resetAutoSuggest
 * @param {bool} showOptions
 * @component
 */
const EmployeeOptionList = ({
    className,
    filteredOptions,
    formState,
    handleChooseEmployee,
    resetAutoSuggest,
    showOptions
}) => {
    if (showOptions && formState?.employeeSearch?.length > 2) {
        if (filteredOptions?.length) {
            return (
                <div className="auto-suggest-contain">
                    <div className={className}>
                        <ul className="option-list-ul">
                            <li className="border-bottom">
                                <div
                                    style={{ fontSize: "1.2em" }}
                                    type="button"
                                    onClick={() => {
                                        resetAutoSuggest();
                                    }}
                                >
                                    <div className="option-close-button">
                                        <i className="bi-x-lg"></i>
                                    </div>
                                </div>
                            </li>
                            {filteredOptions.map((dto, index) => {
                                const uniqueKey = `autoSuggest-${index}`;
                                return (
                                    <li key={uniqueKey}>
                                        <button
                                            className="btn"
                                            onClick={() => handleChooseEmployee(index)}
                                            onKeyDown={() => handleChooseEmployee(index)}
                                            type="button"
                                        >
                                            <div className="option-result-container">
                                                <div className="single">{`${dto.lastName}, ${dto.givenName}`}</div>
                                                <div className="single">{`#: ${dto.employeeNumber}`}</div>
                                            </div>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            );
        }
        return (
            <div className="auto-suggest-contain">
                <div className={className}>
                    <ul className="option-list-ul">
                        <li className="border-bottom">
                            <div
                                style={{ fontSize: "1.2em" }}
                                type="button"
                                onClick={() => {
                                    resetAutoSuggest();
                                }}
                            >
                                <div className="option-close-button">
                                    <i className="bi-x-lg"></i>
                                </div>
                            </div>
                        </li>
                        <div style={{ padding: "20px" }}>
                            No matching employee found. Please try again with a valid employee name or employee number.
                        </div>
                    </ul>
                </div>
            </div>
        );
    }

    return null;
};

EmployeeOptionList.propTypes = {
    className: PropTypes.string,
    filteredOptions: PropTypes.instanceOf(Array),
    formState: PropTypes.oneOfType([PropTypes.object]).isRequired,
    handleChooseEmployee: PropTypes.func.isRequired,
    resetAutoSuggest: PropTypes.func.isRequired,
    showOptions: PropTypes.bool
};

EmployeeOptionList.defaultProps = {
    className: "auto-suggest",
    filteredOptions: [],
    setSearchFlag: null,
    showOptions: false,
    showResetButton: false
};

export default EmployeeOptionList;
