import React from "react";
import PropTypes from "prop-types";

import "../../styles/Pickers.scss";

/**
 * Display a standard date input
 * @name DatePicker
 * @param {bool} disabled
 * @param {string} lable
 * @param {bool} labelAbove
 * @param {string} Name
 * @param {func} onChange
 * @param {string} pattern
 * @param {string} value
 * @return {JSX.element}
 */
const DatePicker = ({
    disabled,
    error,
    id,
    label,
    max,
    message,
    min,
    name,
    onChange,
    pattern,
    value,
    handleOnDateBlur
}) => {
    return (
        <div className="date-container">
            {label && label.length && (
                <label className="input-heading" htmlFor={id}>
                    {label}
                </label>
            )}
            <input
                className="date-width"
                disabled={disabled}
                id={id}
                max={max}
                min={min}
                name={name}
                onBlur={(e) => handleOnDateBlur(e)}
                onChange={onChange}
                pattern={pattern}
                type="date"
                value={value}
            />
            {error && <div className="show-error">{message}</div>}
        </div>
    );
};

DatePicker.propTypes = {
    disabled: PropTypes.bool,
    error: PropTypes.bool,
    handleOnDateBlur: PropTypes.func.isRequired,
    id: PropTypes.string,
    label: PropTypes.string,
    max: PropTypes.string,
    message: PropTypes.string,
    min: PropTypes.string,
    name: PropTypes.string.isRequired,
    onChange: PropTypes.func,
    pattern: PropTypes.string,
    value: PropTypes.string
};

DatePicker.defaultProps = {
    disabled: false,
    error: false,
    id: "",
    label: "",
    max: "",
    message: "",
    min: "",
    onChange: null,
    pattern: "d{4}-d{2}-d{2}",
    value: ""
};

export default DatePicker;
