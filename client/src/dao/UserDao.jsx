import PropTypes from "prop-types";
import ServiceWrapper from "../utils/ServiceWrapper";
import {
    USER_ACTIVE_SCHOOL_YEAR,
    USER_GET_USERS_BY_ROLE,
    USER_LOCATION,
    USER_LOCATION_NO_DAC_SAC_ROLE,
    USER_LOCATION_SEARCHABLE_GET,
    USER_REMOVE_ROLE,
    USER_SERVICE,
    USER_SCHOOL_YEAR_RANGE,
    USERS_SUMMARY,
    USER_UPDATE_ROLE_LOCATION
} from "../const/UserConst";

/**
 * Data Access for the User API
 * @name UserDao
 * @param props
 * @return {null|*}
 */
const UserDao = (props) => {
    const { action, application, guid, locKey, params, schoolYearKey, role, token, username } = props;
    const bearer = `Bearer ${token}`;
    // @TODO: add "Access-Control-Max-Age" as an allowed header on the User Service
    const options = {
        headers: {
            Authorization: bearer
        },
        withCredentials: true
    };
    switch (action) {
        case "activeSchoolYearRead":
            options.method = "GET";
            options.url = USER_ACTIVE_SCHOOL_YEAR;
            break;
        case "locationsSearchableRead":
            options.method = "GET";
            if (params) {
                options.params = params;
            }
            options.url = USER_LOCATION_SEARCHABLE_GET;
            break;
        case "userDetailsRead":
            options.method = "GET";
            options.url = `${USER_SERVICE}/${username}/details.json`;
            break;
        case "userSchoolYearRange":
            options.method = "GET";
            options.url = `${USER_SCHOOL_YEAR_RANGE}/${schoolYearKey}/detail.json`;
            break;

        case "userSummariesRead":
            options.method = "GET";
            if (params) {
                options.params = params; // role=ROLE_EMPLOYEE&statuses=ACTIVE
            }
            options.url = USERS_SUMMARY;
            break;
        case "userLocationRead":
            options.method = "GET";
            options.url = `${USER_LOCATION}/${locKey}/index.json`;
            break;
        case "userUpdateRoleLocation":
            options.method = "GET";
            if (params) {
                options.params = params; // locKey
            }
            options.url = `${USER_UPDATE_ROLE_LOCATION}/${guid}/${application}/${role}/details.json`;
            break;
        case "useGetUsersByRole":
            options.method = "GET";
            options.url = `${USER_GET_USERS_BY_ROLE}/ASSESSMENT_EXCUSAL/${role}/index.json`;
            break;
        case "userLocationNoSacDacRole":
            options.method = "GET";
            options.url = `${USER_LOCATION_NO_DAC_SAC_ROLE}/${role}/index.json`;
            break;
        case "userRemoveRole":
            options.method = "GET";
            options.url = `${USER_REMOVE_ROLE}/${guid}/${application}/${role}/details.json`;
            break;
        default:
            return null;
    }

    return ServiceWrapper.serviceCall({
        options,
        ...props
    });
};

UserDao.propTypes = {
    action: PropTypes.string.isRequired,
    application: PropTypes.string,
    guid: PropTypes.number,
    icId: PropTypes.number,
    locKey: PropTypes.string,
    params: PropTypes.oneOfType([PropTypes.object]),
    role: PropTypes.string,
    schoolYearKey: PropTypes.number,
    token: PropTypes.string.isRequired,
    username: PropTypes.string
};

UserDao.defaultProps = {
    application: "",
    guid: null,
    icId: null,
    locKey: null,
    params: null,
    role: "",
    schoolYearKey: null,
    username: null
};

export default UserDao;
