import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";

import OverlayTrigger from "react-bootstrap/esm/OverlayTrigger";
import Popover from "react-bootstrap/Popover";
import { gradeToString } from "../utils/Utilities";

import "../styles/SchoolAndGrade.scss";

const SchoolAndGrade = ({ formState, handleSelectedSchoolsGrades, location }) => {
    const { grade, key, name } = location;
    const [availableGrades, setAvailableGrades] = useState([]);
    const [applicableGrades, setApplicableGrades] = useState(null);
    const [changedGradeToNumber, setChangeGradeToNumber] = useState(null);
    const [checked, setChecked] = useState(false);
    const [stopFlag, setStopFlag] = useState(false);

    /**
     * @name truncate
     * @param {*} string
     * @returns
     */
    const truncate = (string) => {
        if (string.length > 26) {
            return string.substring(0, 24) + "...";
        } else {
            return string;
        }
    };

    /**
     * @name popover
     * This returns a node that will render down in the JSX
     * https://react-bootstrap.netlify.app/docs/components/overlays/
     */
    const popover = (
        <Popover id="popover-basic">
            <Popover.Body>
                <div>{name}</div>
            </Popover.Body>
        </Popover>
    );

    /**
     * Taking the 'grade' (from payload) and numerically sorting them
     */
    const translateSortGrade = useCallback(
        (arrString) => {
            const organizedArray = [];
            if (arrString.includes("KINDERGARTEN")) {
                organizedArray.push("K");
            }
            if (arrString.includes("FIRST")) {
                organizedArray.push("1");
            }
            if (arrString.includes("SECOND")) {
                organizedArray.push("2");
            }
            if (arrString.includes("THIRD")) {
                organizedArray.push("3");
            }
            if (arrString.includes("FOURTH")) {
                organizedArray.push("4");
            }
            if (arrString.includes("FIFTH")) {
                organizedArray.push("5");
            }
            if (arrString.includes("SIXTH")) {
                organizedArray.push("6");
            }
            if (arrString.includes("SEVENTH")) {
                organizedArray.push("7");
            }
            if (arrString.includes("EIGHTH")) {
                organizedArray.push("8");
            }
            if (arrString.includes("NINTH")) {
                organizedArray.push("9");
            }
            if (arrString.includes("TENTH")) {
                organizedArray.push("10");
            }
            if (arrString.includes("ELEVENTH")) {
                organizedArray.push("11");
            }
            if (arrString.includes("TWELFTH")) {
                organizedArray.push("12");
            }
            setChangeGradeToNumber(organizedArray);
        },
        /* eslint-disable-next-line */
        [stopFlag]
    );

    /**
     * Call the translateSortGrade method to get grades back in numerical order
     */
    useEffect(() => {
        if (applicableGrades && !stopFlag) {
            setStopFlag(true);
            translateSortGrade(applicableGrades);
        }
    }, [applicableGrades, stopFlag, translateSortGrade]);
    /**
     * Showing a checkmark or not
     */
    useEffect(() => {
        if (formState && availableGrades) {
            const { selectedOptOutSchools } = formState;
            const showCheckMark = selectedOptOutSchools?.filter(
                (obj) => parseInt(obj.locationKey, 10) === parseInt(key, 10)
            );

            setChecked(showCheckMark && showCheckMark.length > 0);

            if (showCheckMark && showCheckMark.length > 0) {
                setAvailableGrades(showCheckMark[0]?.tags);
            }
        }
    }, [availableGrades, formState, key]);

    useEffect(() => {
        if (location && !applicableGrades) {
            const { grade } = location;

            const kMatches = grade.find(
                (item) =>
                    item === "K_HALF" ||
                    item === "K_HALF_AM" ||
                    item === "K_HALF_PM" ||
                    item === "K_FULL" ||
                    item === "KINDERGARTEN"
            );

            const match = grade.filter(
                (item) =>
                    item !== "K_HALF" &&
                    item !== "K_HALF_AM" &&
                    item !== "K_HALF_PM" &&
                    item !== "K_FULL" &&
                    item !== "KINDERGARTEN"
            );

            if (kMatches) {
                match.push("KINDERGARTEN");
            }
            if (match && match.length > 0) {
                setApplicableGrades(match);
            }
        }
    }, [applicableGrades, location]);

    return (
        // School Checkbox
        <div className="main-container">
            <div className="school-grade-container">
                <div className="school-left-side">
                    <label htmlFor={key}>
                        <input
                            aria-label="checkbox"
                            id={key}
                            checked={checked}
                            name="selectedOptOutSchools"
                            onChange={handleSelectedSchoolsGrades}
                            style={{ cursor: "pointer" }}
                            tabIndex={0}
                            title="location"
                            type="checkbox"
                            value={key}
                        />
                        {name?.length > 26 ? (
                            <OverlayTrigger placement="top" delay={{ show: 250, hide: 400 }} overlay={popover}>
                                <div>
                                    <button className="school-button not-selected">{truncate(name)}</button>
                                </div>
                            </OverlayTrigger>
                        ) : (
                            <div>
                                <div className="school-button not-selected">{name}</div>
                            </div>
                        )}
                    </label>
                </div>
                <div className="connecting-line">
                    <hr />
                </div>
                {/* School Grade */}
                <div className="grade-right-side">
                    {changedGradeToNumber && location && grade?.length > 0 ? (
                        changedGradeToNumber.map((schoolGrade, index) => {
                            const uniqueKey = `${key}-${grade}-${index}`;
                            let newClass = "";

                            // loop over opt out locations
                            const schoolMatch = formState?.selectedOptOutSchools.find(
                                (obj) => parseInt(obj.locationKey, 10) === parseInt(location.key, 10)
                            );
                            // if school is clicked
                            if (schoolMatch) {
                                newClass = "different";
                                const { tags } = schoolMatch;
                                const gradeMatch = tags.find((obj) => obj.tag === gradeToString[schoolGrade]);

                                if (gradeMatch) {
                                    newClass = "grade-right-selected";
                                } else {
                                    newClass = "different";
                                }
                            } else {
                                newClass = "grade-right-not-selected";
                            }

                            return (
                                <button
                                    className={newClass}
                                    key={uniqueKey}
                                    name={`school-${key}-grade-${index}`}
                                    onClick={(e) => {
                                        handleSelectedSchoolsGrades(e, key, index);
                                    }}
                                    value={schoolGrade}
                                >
                                    {schoolGrade}
                                </button>
                            );
                        })
                    ) : (
                        <div className="no-grades-available">There are no grades available for this location</div>
                    )}
                </div>
            </div>
        </div>
    );
};

SchoolAndGrade.propTypes = {
    formState: PropTypes.oneOfType([PropTypes.object]),
    handleSelectedSchoolsGrades: PropTypes.func.isRequired,
    location: PropTypes.oneOfType([PropTypes.object])
};

export default SchoolAndGrade;
