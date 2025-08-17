import React from "react";
import PropTypes from "prop-types";

import "../../../styles/AssessmentNewForm.scss";

const AssessmentNewForm = ({ formState, handleChange, id }) => {
    return (
        <div className="new-edit-form-container">
            <div className="new-edit-form-upper">
                <div className="new-edit-input">
                    <label className="heading" htmlFor="assessmentTitle">
                        Assessment Title:*
                    </label>
                    <input
                        className="title-width"
                        aria-label="assessment title input"
                        id="assessmentTitle"
                        name="assessmentTitle"
                        onChange={handleChange}
                        type="text"
                        value={formState.assessmentTitle}
                    />
                </div>
                <div className="coalt-container">
                    <label className="heading" htmlFor="coalt-yes">
                        CoAlt:*
                    </label>
                    <div>
                        <input
                            checked={formState.coAlt === "true"}
                            id="coalt-yes"
                            name="coAlt"
                            onChange={handleChange}
                            type="radio"
                            value="true"
                        />
                        <label className="radio-label" htmlFor="yes">
                            Yes
                        </label>
                    </div>
                    <div>
                        <input
                            checked={formState.coAlt === "false"}
                            id="no"
                            name="coAlt"
                            onChange={handleChange}
                            type="radio"
                            value="false"
                        />
                        <label className="radio-label" htmlFor="no">
                            No
                        </label>
                    </div>
                </div>
                <div className="status-container">
                    <label className="heading" htmlFor="status">
                        Assessment Status*
                    </label>
                    <div>
                        <input
                            checked={formState.status === "ACTIVE"}
                            disabled={!id}
                            id="active-yes"
                            name="status"
                            onChange={handleChange}
                            type="radio"
                            value="ACTIVE"
                        />
                        <label className="radio-label" htmlFor="active-yes">
                            Active
                        </label>
                    </div>
                    <div>
                        <input
                            checked={formState.status === "INACTIVE"}
                            disabled={!id}
                            id="active-no"
                            name="status"
                            onChange={handleChange}
                            type="radio"
                            value="INACTIVE"
                        />
                        <label className="radio-label" htmlFor="active-no">
                            Inactive
                        </label>
                    </div>
                </div>
            </div>
            <div className="new-description-container">
                <label className="heading" htmlFor="new-description">
                    Assessment Description:*
                </label>
                <textarea
                    id="new-description"
                    name="assessmentDescription"
                    onChange={handleChange}
                    rows="4"
                    value={formState.assessmentDescription || ""}
                ></textarea>
            </div>
        </div>
    );
};

AssessmentNewForm.propTypes = {
    formState: PropTypes.oneOfType([PropTypes.object]).isRequired,
    handleChange: PropTypes.func.isRequired,
    haveId: PropTypes.number,
    id: PropTypes.string
};

AssessmentNewForm.defaultProps = {
    haveId: null,
    id: null
};

export default AssessmentNewForm;
