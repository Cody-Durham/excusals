import { SERVICE_HOST, USER_SERVICE } from "../utils/auth/config";

export const STUDENT_INFO = `${SERVICE_HOST}/student-info/v1`;
export const SAE_SERVICE = `${SERVICE_HOST}/student-excusals/v0`;

export const GUARDIAN_INFO_BY_USERNAME = `${STUDENT_INFO}/guardian`; // /<username>/detail.json
export const OPT_OUT_LOCATIONS_READ = `${SAE_SERVICE}/opt_out_location/by_student_number`; // <studentNumber>/index.json
export const SAC_REMOVE_EXCUSALS = `${SAE_SERVICE}/opt_out_student/as_sac/cancel`; // /<studentNumber>/<schoolYearKey>/index.json
export const STUDENT_INFO_BY_STUDENT_NUMBER = `${STUDENT_INFO}/studentNumber`; // /<{studentNumber}/summary.json>
export const STUDENT_INFO_STUDENT = `${STUDENT_INFO}/student`;
export const STUDENT_OPT_OUT_POST = `${SAE_SERVICE}/opt_out_student`; //<userGuid>/<studentNumber>/<schoolYearKey>/index.json
export const STUDENT_EXCUSALS_READ = `${SAE_SERVICE}/opt_out_student/by_student_number`; //<studentNumber>/<schoolYearKey>/index.json

export const USER_STUDENT_SEARCHABLE_GET = `${USER_SERVICE}/student/searchable`; // /index.json
