import React from "react";
import DcsdDialog from "./modals/DcsdDialog";

/**
 * @returns a simple looking dialog to tell the user they dont have access to this page
 */
const NotFound = () => {
    return (
        <>
            <DcsdDialog hasCloseX={false} id="out-of-bounds" open="out-of-bounds" title="Page Not Found">
                Sorry, but this resource is not available.
            </DcsdDialog>
            <hr className="mt-5" />
        </>
    );
};

export default NotFound;
