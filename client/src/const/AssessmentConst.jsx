import { SERVICE_HOST } from "../utils/auth/config";

export const SAE_SERVICE = `${SERVICE_HOST}/student-excusals/v0`;

export const ACTIVE_WINDOWS_READ = `${SAE_SERVICE}/action_controller/active/by_differentiator`; // <differentiator = 1>/index.json
export const ALL_ACTION_WINDOWS_READ = `${SAE_SERVICE}/action_controller`; // <schoolYearKey>/index.json
export const ALL_OPT_OUT_ASSESSMENTS = `${SAE_SERVICE}/opt_out_assessment`; // <index.json>
export const EXCUSALS_EXPORT = `${SAE_SERVICE}/opt_out_student/search/export.csv`; // index.json`
export const GUARDIAN_EMAIL = `${SAE_SERVICE}/opt_out_student/email_guardian`; // /<username>/<studentNumber>/<schoolYearKey>/detail.json
export const SAC_EMAIL = `${SAE_SERVICE}/opt_out_student/as_sac/email_guardian`; // /<studentNumber>/<schoolYearKey>.detail.json
export const STUDENT_SEARCHABLE = `${SAE_SERVICE}/opt_out_student/searchable`; // /<index.json>

export const OPT_OUT_ASSESSMENT_NEW = `${SAE_SERVICE}/opt_out_assessment`; //<detail.json>
export const OPT_OUT_ASSESSMENT = `${SAE_SERVICE}/opt_out_assessment`; // /<assessmentId>/detail.json
export const OPT_OUT_LOCATIONS_GRADES_POST = `${SAE_SERVICE}/opt_out_location`; // /<assessmentId>/index.json
export const OPT_OUT_LOCATIONS_GRADES_READ = `${SAE_SERVICE}/opt_out_location/by_assessment_id`; // /<assessmentId>/index.json
