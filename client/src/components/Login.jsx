import React, { useReducer } from "react";
import { useNavigate } from "react-router-dom";

import ActionButton from "./formInputs/buttons/ActionButton";
import FormReducer from "../utils/FormReducer";

const Login = () => {
    const navigate = useNavigate();

    const initialFormState = {
        username: "",
        studentNumber: ""
    };

    const [formState, formDispatch] = useReducer(FormReducer, initialFormState);

    const handleOnChange = (e) => {
        const { name, value } = e.target;

        formDispatch({
            type: "text",
            field: name,
            payload: value
        });
    };

    const handleSubmitStudentNumber = () => {
        const { studentNumber, username } = formState;
        if (username.trim().length && studentNumber.trim().length) {
            sessionStorage.clear();
            sessionStorage.setItem("devLogin", "devLogin");
            navigate(`/loadtest/parent/${username.trim()}/${studentNumber.trim()}`);
        }
    };
    const handleSubmitAdmin = () => {
        const { username } = formState;
        if (username.trim().length) {
            sessionStorage.clear();
            sessionStorage.setItem("devLogin", "devLogin");
            navigate(`/loadtest/admin/${username.trim()}`);
        }
    };

    return (
        <>
            {/* ASSESSMENT EXCUSALS STUDENT NUMBER */}
            <br />
            <br />
            <br />
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    width: "80%",
                    margin: "0 auto",
                    background: "#D3D3D3"
                }}
            >
                <div
                    style={{
                        width: "100%",
                        margin: "0 auto",
                        marginBottom: "50px",
                        marginTop: "50px",
                        textAlign: "center"
                    }}
                >
                    <h1>StudentNumber:</h1>
                    <h2>Welcome to Assessment Excusals Backdoor!</h2>
                    <p>Please Log In Below</p>
                    <div style={{ marginTop: "50px", width: "100%" }}>
                        <label htmlFor="username">
                            Username:
                            <input
                                className="form-control"
                                id="username"
                                name="username"
                                onChange={handleOnChange}
                                type="text"
                            />
                        </label>
                    </div>
                    <div style={{ marginTop: "20px", width: "100%" }}>
                        <label htmlFor="studentNumber">
                            Student Number:
                            <input
                                className="form-control"
                                id="studentNumber"
                                name="studentNumber"
                                onChange={handleOnChange}
                                type="text"
                                value={formState.studentNumber}
                            />
                        </label>
                    </div>
                    <div className="m-5" />
                    <ActionButton label="Log In" onClick={handleSubmitStudentNumber} />
                </div>
            </div>
            {/*  ---------------------------------------------------------------------------------  */}
            {/* ASSESSMENT EXCUSALS ADMIN */}
            <br />
            <br />
            <br />
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    width: "80%",
                    margin: "0 auto",
                    background: "#D3D3D3"
                }}
            >
                <div
                    style={{
                        width: "100%",
                        margin: "0 auto",
                        marginBottom: "50px",
                        marginTop: "50px",
                        textAlign: "center"
                    }}
                >
                    <h1>Admin:</h1>
                    <h2>Welcome to Assessment Excusals Backdoor!</h2>
                    <p>Please Log In Below</p>
                    <div style={{ marginTop: "50px", width: "100%" }}>
                        <label htmlFor="username">
                            Username:
                            <input
                                className="form-control"
                                id="username"
                                name="username"
                                onChange={handleOnChange}
                                type="text"
                            />
                        </label>
                    </div>
                    <div className="m-5" />
                    <ActionButton label="Log In" onClick={handleSubmitAdmin} />
                </div>
            </div>
        </>
    );
};

export default Login;
