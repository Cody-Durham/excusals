import PropTypes from "prop-types";
import ServiceWrapper from "../utils/ServiceWrapper";
import {
    OPT_OUT_LOCATIONS_READ,
    GUARDIAN_INFO_BY_USERNAME,
    SAC_REMOVE_EXCUSALS,
    STUDENT_EXCUSALS_READ,
    STUDENT_INFO_BY_STUDENT_NUMBER,
    STUDENT_INFO_STUDENT,
    STUDENT_OPT_OUT_POST,
    USER_STUDENT_SEARCHABLE_GET
} from "../const/StudentInfoConst";

/**
 * Data Access for the User API // based on STUDENT NUMBER
 * @name StudentInfoDao
 * @param props
 * @return {null|*}
 */
const StudentInfoDao = (props) => {
    const { action, data, guid, params, schoolYearKey, studentNumber, token, username } = props;
    const bearer = `Bearer ${token}`;
    const options = {
        headers: {
            Authorization: bearer
        },
        withCredentials: true
    };
    switch (action) {
        case "guardianInfoRead":
            options.method = "GET";
            options.url = `${GUARDIAN_INFO_BY_USERNAME}/${username}/detail.json`;
            break;
        case "optOutByStudentNumberRead":
            options.method = "GET";
            options.url = `${OPT_OUT_LOCATIONS_READ}/${studentNumber}/index.json`;
            break;
        case "sacRemoveExcusals":
            options.data = data;
            options.method = "PUT";
            options.url = `${SAC_REMOVE_EXCUSALS}/${studentNumber}/${schoolYearKey}/index.json`;
            break;
        case "searchableStudentsRead":
            options.method = "GET";
            if (params) {
                options.params = params;
            }
            options.url = `${USER_STUDENT_SEARCHABLE_GET}/index.json`;
            break;
        case "studentImageRead":
            options.method = "GET";
            options.responseType = "blob";
            options.url = `${STUDENT_INFO_STUDENT}/${studentNumber}/${schoolYearKey}/image`;
            break;
        case "studentInfoByNumberGet":
            options.method = "GET";
            options.url = `${STUDENT_INFO_BY_STUDENT_NUMBER}/${studentNumber}/summary.json`;
            break;
        case "studentOptOutPost":
            options.method = "POST";
            options.url = `${STUDENT_OPT_OUT_POST}/${guid}/${studentNumber}/${schoolYearKey}/index.json`;
            options.data = data;
            break;
        case "studentExcusalsRead":
            options.method = "GET";
            options.url = `${STUDENT_EXCUSALS_READ}/${studentNumber}/${schoolYearKey}/index.json`;
            break;
    }

    return ServiceWrapper.serviceCall({
        options,
        ...props
    });
};

StudentInfoDao.propTypes = {
    action: PropTypes.string.isRequired,
    data: PropTypes.oneOfType([PropTypes.object]),
    guid: PropTypes.number.isRequired,
    id: PropTypes.string,
    params: PropTypes.oneOfType([PropTypes.object]),
    username: PropTypes.string,
    schoolYearKey: PropTypes.number,
    studentNumber: PropTypes.string,
    token: PropTypes.string.isRequired
};

StudentInfoDao.defaultProps = {
    data: null,
    params: null,
    id: "",
    schoolYearKey: null,
    studentNumber: null,
    username: null
};

export default StudentInfoDao;
