import PropTypes from "prop-types";
import ServiceWrapper from "../utils/ServiceWrapper";
import {
    ACTIVE_WINDOWS_READ,
    ALL_OPT_OUT_ASSESSMENTS,
    ALL_ACTION_WINDOWS_READ,
    EXCUSALS_EXPORT,
    GUARDIAN_EMAIL,
    OPT_OUT_ASSESSMENT_NEW,
    OPT_OUT_ASSESSMENT,
    OPT_OUT_LOCATIONS_GRADES_POST,
    OPT_OUT_LOCATIONS_GRADES_READ,
    SAC_EMAIL,
    STUDENT_SEARCHABLE
} from "../const/AssessmentConst";

/**
 * Data Access for the Echeckin Service
 * @name EcheckinDao
 * @param props
 * @return {null|*}
 */
const AssessmentDao = (props) => {
    const { action, data, key, params, schoolYearKey, studentNumber, token, username } = props;
    const bearer = `Bearer ${token}`;
    const options = {
        headers: {
            Authorization: bearer,
            "Access-Control-Max-Age": 86400
        },
        withCredentials: true
    };
    switch (action) {
        case "allActionWindowsRead":
            options.method = "GET";
            options.url = `${ALL_ACTION_WINDOWS_READ}/${schoolYearKey}/index.json`;
            break;
        case "allOptOutAssessmentsRead":
            options.method = "GET";
            options.url = `${ALL_OPT_OUT_ASSESSMENTS}/index.json`;
            break;
        case "activeWindowRead":
            options.method = "GET";
            options.url = `${ACTIVE_WINDOWS_READ}/index.json`;
            if (params) {
                options.params = params;
            }
            break;
        case "excusalsSearchableExport":
            options.headers.Accept = "application/csv";
            options.method = "GET";
            if (params) {
                options.params = params;
            }
            options.responseType = "arraybuffer";
            options.url = EXCUSALS_EXPORT;
            break;
        case "guardianEmail":
            options.method = "GET";
            options.url = `${GUARDIAN_EMAIL}/${username}/${studentNumber}/${schoolYearKey}/detail.json`;
            break;
        case "optOutAssessmentNew":
            options.data = data;
            options.method = "POST";
            options.url = `${OPT_OUT_ASSESSMENT_NEW}/detail.json`;
            break;
        case "optOutAssessmentUpdate":
            options.data = data;
            options.method = "PUT";
            options.url = `${OPT_OUT_ASSESSMENT}/${key}/detail.json`;
            break;
        case "optOutAssessmentGet":
            options.data = data;
            options.method = "GET";
            options.url = `${OPT_OUT_ASSESSMENT}/${key}/detail.json`;
            break;

        case "optOutLocationsGet":
            options.method = "GET";
            options.url = `${OPT_OUT_LOCATIONS_GRADES_READ}/${key}/index.json`;
            break;

        case "optOutLocationsPost":
            options.data = data;
            options.method = "POST";
            options.url = `${OPT_OUT_LOCATIONS_GRADES_POST}/${key}/index.json`;
            break;

        case "sacEmail":
            options.method = "GET";
            options.url = `${SAC_EMAIL}/${studentNumber}/${schoolYearKey}/detail.json`;
            break;
        case "studentSearchableRead":
            options.method = "GET";
            if (params) {
                options.params = params;
            }
            options.url = `${STUDENT_SEARCHABLE}/index.json`;
            break;
        default:
            return null;
    }

    return ServiceWrapper.serviceCall({
        options,
        ...props
    });
};

AssessmentDao.propTypes = {
    action: PropTypes.string.isRequired,
    data: PropTypes.oneOfType([PropTypes.object]),
    key: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    params: PropTypes.objectOf([PropTypes.object]),
    schoolYearKey: PropTypes.number,
    studentNumber: PropTypes.number.isRequired,
    token: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired
};

AssessmentDao.defaultProps = {
    data: null,
    key: null,
    params: null,
    schoolYearKey: null
};

export default AssessmentDao;
