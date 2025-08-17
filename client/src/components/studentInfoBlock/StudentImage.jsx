import React, { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useParams } from "react-router-dom";

import Icon from "../icon/Icon";
import StudentInfoDao from "../../dao/StudentInfoDao";

import { GlobalContext } from "../contextProvider/ContextProvider";

/**
 * Return a student's picture, or if it doesn't exist, return a default placeholder
 * @name StudentImage
 * @param {string} className
 * @param {string} height
 * @param {string} width
 * @return {JSX.Element}
 */
const StudentImage = ({ className, height, studentInfo, studentNumber, width }) => {
    const { dispatch, state } = useContext(GlobalContext);
    const { schoolYearDto, studentImageUrl, token } = state || {};
    const { number } = useParams();

    const [retrieveUrl, setRetrieveUrl] = useState(true);

    /**
     * get the student's picture
     */
    useEffect(() => {
        if (schoolYearDto && token) {
            if (retrieveUrl) {
                setRetrieveUrl(false);
                const options = {
                    action: "studentImageRead",
                    ignoreError: true,
                    schoolYearKey: schoolYearDto.key,
                    studentNumber: number ? number : studentNumber,
                    token
                };
                StudentInfoDao(options).then((response) => {
                    if (response) {
                        const urlCreator = window.URL || window.webkitURL;
                        dispatch({
                            type: "StudentImageUrl",
                            studentImageUrl: urlCreator.createObjectURL(
                                new Blob([response.data], {
                                    type: "image/jpeg"
                                })
                            )
                        });
                    }
                });
            }
        }
    }, [dispatch, number, retrieveUrl, schoolYearDto, studentNumber, token]);

    return (
        <div className="d-flex flex-row me-2">
            {studentInfo && studentImageUrl ? (
                <img
                    alt={`${studentInfo?.firstName} ${studentInfo?.lastName}`}
                    className={className}
                    height={`${height}px`}
                    src={studentImageUrl}
                />
            ) : (
                <Icon iconName="NO_STUDENT_IMAGE" fill="#19608F" height={height} width={width} />
            )}
        </div>
    );
};

StudentImage.propTypes = {
    className: PropTypes.string,
    height: PropTypes.number,
    studentInfo: PropTypes.oneOfType([PropTypes.object]),
    studentNumber: PropTypes.string,
    width: PropTypes.number
};

StudentImage.defaultProps = {
    className: "",
    height: 90,
    studentInfo: null,
    studentNumber: "",
    width: 90
};

export default StudentImage;
