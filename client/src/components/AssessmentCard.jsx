import React from "react";
import PropTypes from "prop-types";

import Icon from "./icon/Icon";
import OverlayTrigger from "react-bootstrap/esm/OverlayTrigger";
import Popover from "react-bootstrap/Popover";

import "../styles/AssessmentCard.scss";

const AssessmentCard = ({ assessment, handleClick }) => {
    const { coAlt, createdDate, creatorName, lastUpdateDate, lastUpdaterName, optOutLocationCount, status, title } =
        assessment;

    const capitalizeFirstLetter = (string) => {
        if (string) {
            return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
        }
    };

    /**
     * @name truncate
     * @param {*} string
     * @returns
     */
    const truncate = (string) => {
        if (string && string.length > 28) {
            return string.substring(0, 28) + "...";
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
                <div>{title}</div>
            </Popover.Body>
        </Popover>
    );

    return (
        <div className="overall-card">
            <div className="manage-card-left-container">
                {title?.length > 28 ? (
                    <OverlayTrigger placement="top" delay={{ show: 250, hide: 400 }} overlay={popover}>
                        <div>
                            <div className="card-title with-pointer">{truncate(title)}</div>
                        </div>
                    </OverlayTrigger>
                ) : (
                    <div>
                        <div className="card-title">{truncate(title)}</div>
                    </div>
                )}
                <div className="card-attributes is-coAlt">
                    CoAlt: <span>{coAlt ? `Yes` : `No`}</span>
                </div>
                <div className="card-attributes">
                    Created Date: <span>{createdDate}</span>
                </div>
                <div className="card-attributes">
                    Created By: <span>{creatorName}</span>
                </div>
                <div className="card-attributes">
                    Updated Date: <span>{lastUpdateDate}</span>
                </div>
                <div className="card-attributes">
                    Last Updated By: <span>{lastUpdaterName}</span>
                </div>
            </div>
            <div className="manage-card-right-container">
                <div className="manage-card-right-upper-container">
                    <div className="manage-card-dual-button">
                        <button
                            onClick={() => {
                                handleClick("card-view", assessment);
                            }}
                            name="view"
                        >
                            <Icon fill="white" height={15} iconName="VIEW" width={15} />
                        </button>
                        <button
                            onClick={() => {
                                handleClick("edit", assessment);
                            }}
                            name="edit"
                        >
                            <Icon fill="white" height={15} iconName="EDIT" width={15} />
                        </button>
                    </div>
                    <div className="manage-card-status">
                        Status:{" "}
                        <span className={status === "INACTIVE" ? "red-status" : ""}>
                            {capitalizeFirstLetter(status)}
                        </span>
                    </div>
                </div>
                <div className="manage-card-use">
                    <div>
                        In Use:
                        <span>{optOutLocationCount} Locations</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

AssessmentCard.propTypes = {
    assessment: PropTypes.oneOfType([PropTypes.object]),
    handleClick: PropTypes.func.isRequired
};

AssessmentCard.defaultProps = {
    assessment: null
};

export default AssessmentCard;
