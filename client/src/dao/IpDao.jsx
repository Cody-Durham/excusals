import PropTypes from "prop-types";
import ServiceWrapper from "../utils/ServiceWrapper";

/**
 * Gets the IP address from the users local
 * Heres a good site to check your IP address below
 * https://whatismyipaddress.com/
 * @name IpDao
 * @param props
 * @return {null|*}
 */
const IpDao = (props) => {
    const { action, params } = props;
    const options = {};
    switch (action) {
        case "clientIpRead":
            options.method = "GET";
            options.url = "https://api.ipify.org";
            if (params) {
                options.params;
            }
            break;
        default:
            return null;
    }

    return ServiceWrapper.serviceCall({
        options,
        ...props
    });
};

IpDao.propTypes = {
    action: PropTypes.string.isRequired,
    params: PropTypes.oneOfType([PropTypes.object])
};

export default IpDao;
