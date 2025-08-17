import React, { useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";

import ActionButton from "../buttons/ActionButton";
import OptionList from "./OptionList";
import StudentInfoDao from "../../../dao/StudentInfoDao";

import { getEpoch } from "../../../utils/DateFormatter";
import { GlobalContext } from "../../contextProvider/ContextProvider";

import "../../../styles/AutoSuggest.scss";
/**
 * Display a textfield that responds to user input by showing a list of
 * addresses matching the address entered (after 4 characters)
 * @name AutoSuggest

 * @param {func} formDispatch
 * @param {{}} formState
 * @param {func} handleChange
 * @param {string} id
 * @param {string} label
 * @param {string} name
 * @return {JSX.element}
 * @constructor
 */
const AutoSuggest = ({
    formDispatch,
    formState,
    handleChange,
    hasRole,
    id,
    label,
    name,
    studentSearchResults,
    setStudentSearchResults
}) => {
    const { dispatch, state } = useContext(GlobalContext);

    const { token, userDetails } = state || {};

    const [activeOption, setActiveOption] = useState(0);
    const [filteredOptions, setFilteredOptions] = useState([]);
    const [showOptions, setShowOptions] = useState(false);
    const [showResetButton, setShowResetButton] = useState(false);

    const [chosenStudent, setChosenStudent] = useState(false);

    /**
     * When a student in the options list is clicked show
     * choose and send their info to formState
     * @name handleChooseStudent
     * @param {number} index
     */
    const handleChooseStudent = (index) => {
        setChosenStudent(true);

        setActiveOption(index);
        setShowOptions(false);
        const selectedStudent = filteredOptions[index];
        const tempFormState = formState;

        tempFormState.firstName = selectedStudent?.firstName;
        tempFormState.lastName = selectedStudent?.lastName;
        tempFormState.studentNumber = selectedStudent.studentNumber;
        tempFormState.studentSearch = `${selectedStudent.lastName}, ${selectedStudent.firstName}`;

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    };

    /**
     * Clear the search field and all other fields when clicking button
     * Reset the text input to initial and remove the options list
     */
    const resetAutoSuggest = () => {
        setChosenStudent(false);

        setShowOptions(false);
        setShowResetButton(false);

        const tempFormState = formState;
        tempFormState.firstName = "";
        tempFormState.lastName = "";
        tempFormState.studentNumber = "";
        tempFormState.studentSearch = "";
        tempFormState.studentTableSearch = "";
        tempFormState.selectedGuardian = "";

        formDispatch({
            type: "reset",
            payload: { ...tempFormState }
        });
    };

    /**
     * Go over results from autosuggest and return them
     * based on being a SAC. First, Last, StudentNumber
     * SAC has location restriction
     * DAC has no location restriction
     */
    const filteredStudents = useCallback(() => {
        const { results } = studentSearchResults;
        const tempResults = results.reduce((result, dto) => {
            const { firstName, lastName, studentNumber } = dto;

            if (dto.endDate && Date.now() < getEpoch(dto.endDate)) {
                if (userDetails && hasRole("ASSESSMENT_EXCUSAL_SAC")) {
                    const { userAttributeMap } = userDetails.userAttributeDto;
                    const { CURRENT_PREDOMINANT_SCHOOL } = userAttributeMap;
                    if (
                        parseInt(CURRENT_PREDOMINANT_SCHOOL?.locationKey, 10) === parseInt(dto?.currentLocation, 10) &&
                        (firstName?.toLowerCase().includes(formState.studentSearch?.toLowerCase()) ||
                            lastName?.toLowerCase().includes(formState.studentSearch?.toLowerCase()) ||
                            studentNumber?.includes(formState.studentSearch))
                    ) {
                        const tempDto = {
                            firstName,
                            lastName,
                            studentNumber
                        };
                        result.push(tempDto);
                    }
                } else if (
                    firstName?.toLowerCase().includes(formState.studentSearch?.toLowerCase()) ||
                    lastName?.toLowerCase().includes(formState.studentSearch?.toLowerCase()) ||
                    studentNumber?.includes(formState.studentSearch)
                ) {
                    const tempDto = {
                        firstName,
                        lastName,
                        studentNumber
                    };
                    result.push(tempDto);
                }
            }
            return result;
        }, []);

        setFilteredOptions([...tempResults]);
    }, [formState.studentSearch, hasRole, studentSearchResults, userDetails]);

    /**
     * Filter results in autosuggest depending on SAC (restricted) or DAC (no restrictions)
     * If we have students coming back in the autosuggest
     */
    useEffect(() => {
        if (studentSearchResults) {
            filteredStudents();
        } else {
            setFilteredOptions([]);
        }
    }, [filteredStudents, studentSearchResults]);

    /**
     * If we get a token, call to get the list of students after the user has
     * entered at least 3 characters
     */
    useEffect(() => {
        if (token && formState?.studentSearch?.length > 2) {
            if (userDetails) {
                const params = {
                    numRows: 1000,
                    searchString: `*${formState.studentSearch}*`,
                    sort: "lastName:asc,firstName:asc,studentNumber:asc"
                };
                const options = {
                    action: "searchableStudentsRead",
                    params,
                    token
                };
                StudentInfoDao(options).then((response) => {
                    if (response) {
                        const { payload } = response.data;
                        setStudentSearchResults(payload);
                    }
                });
            }
            setShowOptions(true);
        }
    }, [activeOption, formState.studentSearch, setStudentSearchResults, token, userDetails]);

    /**
     * Get the students information based on the studentNumber that is
     * in formState after the user clicks a student from the dropdown.
     * HandleChooseStudent sets the student details in formState first.
     */
    useEffect(() => {
        if (filteredOptions?.length > 0 && formState.firstName && formState.lastName && formState.studentNumber) {
            const options = {
                action: "studentInfoByNumberGet",
                studentNumber: parseInt(formState.studentNumber, 10),
                token
            };
            StudentInfoDao(options).then((response) => {
                if (response) {
                    const { payload } = response.data;
                    if (payload) {
                        dispatch({
                            type: "StudentInfo",
                            studentInfo: payload
                        });
                    }
                }
            });
            setFilteredOptions([]);
            setShowOptions(false);
        }
    }, [dispatch, filteredOptions, formState, token]);

    /**
     * Showing the reset button in the auto suggest (address list)
     */
    useEffect(() => {
        if (formState.studentSearch?.length > 1) {
            setShowResetButton(true);
        } else {
            setShowResetButton(false);
        }
    }, [formState.studentSearch, showResetButton]);

    return (
        <div>
            <div style={{ display: "flex", flexDirection: "column" }}>
                <label className="input-heading" id="label" htmlFor="searchAddress">
                    {label}
                </label>
                <div>
                    {chosenStudent && (
                        <div className="chosen-student-search-container">
                            <div className="chosen-student-container">
                                <span className="chosen-student-text">
                                    <span>{formState.studentSearch}</span>
                                </span>
                            </div>
                            {showResetButton && (
                                <div style={{ marginLeft: "20px" }}>
                                    <ActionButton
                                        label="Reset Student"
                                        onClick={() => {
                                            resetAutoSuggest();
                                        }}
                                        tabIndex={0}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                    {!chosenStudent && (
                        <>
                            <div className="d-flex">
                                <label className="sr-only" htmlFor={id}>
                                    {id}
                                </label>
                                <input
                                    id={id}
                                    name={name}
                                    onChange={handleChange}
                                    type="text"
                                    value={formState?.studentSearch}
                                />
                                {showResetButton && (
                                    <div>
                                        <ActionButton
                                            label="Reset Student"
                                            onClick={() => {
                                                resetAutoSuggest();
                                            }}
                                            tabIndex={0}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="mt-2">
                                Search by student number, first name, or last name. Student name for chosen student will
                                show in text field.
                            </div>
                        </>
                    )}
                </div>
            </div>
            <OptionList
                filteredOptions={filteredOptions}
                formState={formState}
                handleChooseStudent={handleChooseStudent}
                resetAutoSuggest={resetAutoSuggest}
                showOptions={showOptions}
            />
        </div>
    );
};

AutoSuggest.propTypes = {
    formDispatch: PropTypes.func.isRequired,
    formState: PropTypes.oneOfType([PropTypes.object]).isRequired,
    handleChange: PropTypes.func.isRequired,
    hasRole: PropTypes.func.isRequired,
    id: PropTypes.string,
    label: PropTypes.string,
    name: PropTypes.string.isRequired,
    studentSearchResults: PropTypes.oneOfType([PropTypes.object]),
    setStudentSearchResults: PropTypes.func
};

AutoSuggest.defaultProps = {
    id: "",
    label: "",
    setStudentSearchResults: null,
    studentSearchResults: []
};

export default AutoSuggest;
