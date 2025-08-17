import React, { useState } from "react";
import PropTypes, { oneOfType } from "prop-types";

import ActionButton from "../formInputs/buttons/ActionButton";
import DcsdDialog from "./DcsdDialog";

import { EMPLOYEE_DASHBOARD, GUARDIAN_DASHBOARD } from "../../utils/auth/config";

const WindowAndPermissionDialog = ({ buttonText, id, isSac, open, sorryMessage, sorryTitle }) => {
    const [correctRouting, setCorrectRouting] = useState("");

    const getBackToDialogActions = () => {
        if (buttonText && buttonText.length > 0) {
            return (
                <a href={correctRouting}>
                    <ActionButton
                        ariaLabel="Back to DCSD Home"
                        className="action-button-reg"
                        label={isSac ? "Back to Employee Dashboard" : buttonText}
                        onClick={() => {
                            isSac
                                ? setCorrectRouting(window.location.replace(EMPLOYEE_DASHBOARD))
                                : setCorrectRouting("/admin/home");
                        }}
                    ></ActionButton>
                </a>
            );
        } else {
            return (
                <ActionButton
                    ariaLabel="Back to Guardian Dashboard"
                    className="action-button-reg"
                    label="Back to Dashboard"
                    onClick={() => {
                        window.location.replace(GUARDIAN_DASHBOARD);
                    }}
                />
            );
        }
    };

    return (
        <DcsdDialog actions={getBackToDialogActions()} hasCloseX={false} id={id} open={open} title={sorryTitle}>
            {sorryMessage}
        </DcsdDialog>
    );
};

WindowAndPermissionDialog.propTypes = {
    id: PropTypes.string,
    isSac: PropTypes.bool,
    open: PropTypes.string,
    buttonText: PropTypes.string,
    sorryMessage: oneOfType([PropTypes.object, PropTypes.string]),
    sorryTitle: PropTypes.string
};

WindowAndPermissionDialog.defaultProps = {
    isSac: false
};

export default WindowAndPermissionDialog;
