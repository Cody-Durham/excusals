import React from "react";
import PropTypes from "prop-types";

import "../../styles/AddressBlock.scss";
import "../../styles/global/Global.scss";

/**
 * @name GuardianAddressBlock
 * @param {*} param0
 * @returns a Grey background block with user email and address
 * This is the GUARDIANS address block only. Top right of screen.
 */
const GuardianAddressBlock = ({ guardianInfo }) => {
    return (
        <div className="addressBlock-background">
            <div className="address-block-label">Guardian&apos;s Current Information:</div>
            <hr />
            <div className="email-container">
                <div className="email-label">Name:</div>
                <div className="email">
                    {guardianInfo?.firstName ? `${guardianInfo?.firstName} ${guardianInfo?.lastName}` : "Unavailable"}
                </div>
            </div>
            <div className="email-container">
                <div className="email-label">Email:</div>
                <div className="email">{guardianInfo?.email ? guardianInfo?.email : "Unavailable"}</div>
            </div>
            <div className="email-container">
                <div className="email-label">Telephone:</div>
                <div className="email">{guardianInfo?.cellPhone ? guardianInfo?.cellPhone : "Unavailable"}</div>
            </div>
        </div>
    );
};

GuardianAddressBlock.propTypes = {
    guardianInfo: PropTypes.oneOfType([PropTypes.object])
};

GuardianAddressBlock.defaultProps = {
    guardianInfo: null
};

export default GuardianAddressBlock;
