import React from "react";
import PropTypes from "prop-types";

import "../../../styles/AdminStudentExcusals.scss";

const SacRequestDetailsForm = ({ sacData, selectedExcusal }) => {
    const { requestDateDisplay } = selectedExcusal;
    const timeSplit = requestDateDisplay?.split("T").shift();
    let selectedSac = {};

    if (sacData && selectedExcusal) {
        selectedSac = sacData.filter((obj) => parseInt(obj.key, 10) === parseInt(selectedExcusal.key, 10));
    }

    return (
        <div>
            {selectedSac && selectedSac.length > 0 ? (
                <>
                    <h5>
                        <u>{selectedExcusal.userFullName}&nbsp;</u>
                        <span>has submitted Assessment Excusal on behalf of</span>
                        <u>
                            &nbsp;{selectedExcusal.requestedGuardianFullName}
                            &nbsp;
                        </u>
                        <span>for</span>
                        <u className="sac-details-student-name">
                            &nbsp;{selectedExcusal.firstName} {selectedExcusal.lastName}
                        </u>
                    </h5>
                    <div className="sac-details-container">
                        <div className="sac-details">
                            Request Date:
                            <span>&nbsp; {timeSplit}</span>
                        </div>
                        <div className="sac-details">
                            Request Type:
                            <span>&nbsp; {selectedExcusal.requestType}</span>
                        </div>
                        <div className="sac-details">
                            Request Comments:
                            <div className="sac-details sac-comment-readable">{selectedExcusal.comments}</div>
                        </div>
                    </div>
                </>
            ) : (
                "Missing SAC data"
            )}
        </div>
    );
};

SacRequestDetailsForm.propTypes = {
    sacData: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.object])),
    selectedExcusal: PropTypes.oneOfType([PropTypes.object])
};

SacRequestDetailsForm.defaultProps = {
    sacData: null,
    selectedExcusal: null
};

export default SacRequestDetailsForm;
