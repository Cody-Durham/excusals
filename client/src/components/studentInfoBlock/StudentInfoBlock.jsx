import React, { useContext } from "react";
import PropTypes from "prop-types";
import StudentImage from "./StudentImage";

import { GlobalContext } from "../contextProvider/ContextProvider";

import "../../styles/StudentInfoBlock.scss";

/**
 * A component that will render a grey box with student information within
 * @param {*} param0
 * @returns {jsx}
 */
const StudentInfoBlock = ({ studentNumber }) => {
    const { state } = useContext(GlobalContext);
    const { studentInfo } = state;

    return (
        <div className="student-block-container">
            {studentInfo && (
                <>
                    <div className="photo-container">
                        <StudentImage
                            className="ms-2 rounded-3"
                            height={166}
                            studentInfo={studentInfo}
                            studentNumber={studentNumber}
                        />
                    </div>
                    <div className="student-info-container">
                        <div className="student-name">
                            {`${studentInfo?.firstName} ${studentInfo?.lastName} - (${studentNumber})`}
                        </div>
                        <p>
                            Current Grade:<span>{studentInfo?.gradeName || "Unavailable"}</span>
                        </p>
                        <hr />
                        <p>
                            Current School:{" "}
                            <span>
                                <i>{studentInfo?.schoolName || "Unavailable"}</i>
                            </span>
                        </p>
                        <hr />
                    </div>
                </>
            )}
        </div>
    );
};

StudentInfoBlock.propTypes = {
    studentNumber: PropTypes.string.isRequired
};

export default StudentInfoBlock;
