import React from "react";
import PropTypes from "prop-types";

import ActionButton from "../formInputs/buttons/ActionButton";

import "../../styles/SimpleSaveBlock.scss";

/**
 * @name SimpleSaveBlock
 * @param {func} allowSave
 * @param {str} ariaLabelLeftButton
 * @param {str} ariaLabelRightButton
 * @param {func} handleSubmitAssessment
 * @param {str} leftButtonLabel
 * @param {str} rightButtonLabel
 * @param {bool} showButtons
 
 * @returns {JSX.Element}
 */
const SimpleSaveBlock = ({
    allowSave,
    ariaLabelLeftButton,
    ariaLabelRightButton,
    handleSwitchView,
    handleSubmitAssessment,
    leftButtonLabel,
    rightButtonLabel,
    showButtons
}) => {
    return (
        <div>
            {showButtons && (
                <div className="simple-save-block-container">
                    <div className="save-button-container">
                        <ActionButton
                            ariaLabel={ariaLabelLeftButton}
                            className="action-button-reg-ghost"
                            label={leftButtonLabel}
                            name="dialog-cancel"
                            onClick={(e) => {
                                handleSwitchView(e);
                            }}
                        />
                        <ActionButton
                            ariaLabel={ariaLabelRightButton}
                            disable={!allowSave}
                            label={rightButtonLabel}
                            onClick={() => {
                                handleSubmitAssessment();
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

SimpleSaveBlock.propTypes = {
    allowSave: PropTypes.bool.isRequired,
    ariaLabelLeftButton: PropTypes.string,
    ariaLabelRightButton: PropTypes.string,
    handleSwitchView: PropTypes.func,
    handleSubmitAssessment: PropTypes.func,
    leftButtonLabel: PropTypes.string,
    rightButtonLabel: PropTypes.string,
    showButtons: PropTypes.bool
};

SimpleSaveBlock.defaultProps = {
    ariaLabelLeftButton: "Cancel and go back",
    ariaLabelRightButton: "Save and continue",
    dialogAriaLabel: "Save",
    handleSubmitAssessment: null,
    handleSwitchView: null,
    leftButtonLabel: "L Button Placeholder",
    rightButtonLabel: "R Button Placeholder",
    showButtons: true
};

export default SimpleSaveBlock;
