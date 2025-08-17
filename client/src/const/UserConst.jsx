import { SERVICE_HOST } from "../utils/auth/config";

export const USER_SERVICE = `${SERVICE_HOST}/user/v1`;

export const USER_ACTIVE_SCHOOL_YEAR = `${USER_SERVICE}/schoolyear/active/detail.json`;
export const USER_GET_USERS_BY_ROLE = `${USER_SERVICE}/users/byRole`; // <ASSESSMENT_EXCUSAL>/<SAC or DAC>/index.json
export const USER_LOCATION = `${USER_SERVICE}/location`; // <key>/index.json
export const USER_LOCATION_NO_DAC_SAC_ROLE = `${USER_SERVICE}/location/schools/no_users`; // <DAC or SAC>/index.json
export const USER_LOCATION_SEARCHABLE_GET = `${USER_SERVICE}/location/searchable/index.json`;
export const USER_REMOVE_ROLE = `${USER_SERVICE}/remove/role`; // <guid>/<application>/<role>/.details.json
export const USER_ROLES = `${USER_SERVICE}/roles`;
export const USER_SCHOOL_YEAR_RANGE = `${USER_SERVICE}/schoolyear`; // <schoolYearKey> // detail.json
export const USERS_SUMMARY = `${USER_SERVICE}/users/summary.json`;
export const USER_UPDATE_ROLE_LOCATION = `${USER_SERVICE}/setup/roleAndLocation`; // <guid>/application>/<role>/details.json
