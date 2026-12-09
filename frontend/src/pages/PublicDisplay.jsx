import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getPublicDoctors,
    getPublicDisplay
} from "../api/clinicApi";

function PublicDisplay() {

    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState("");

    const [display, setDisplay] = useState(null);
    const [loading, setLoading] = useState(true);
    const [doctorsLoading, setDoctorsLoading] = useState(true);

    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState(null);

    // Load available doctors

    useEffect(() => {

        let active = true;

        const loadDoctors = async () => {

            try {

                const response = await getPublicDoctors();

                if (!active) return;

                setDoctors(response.data);

                if (response.data.length > 0) {
                    setDoctorId(String(response.data[0].id));
                }

            } catch (err) {

                if (active) {
                    setError(
                        err.response?.data?.message
                        || "Unable to load doctors."
                    );
                }

            } finally {

                if (active) {
                    setDoctorsLoading(false);
                }
            }
        };

        loadDoctors();

        return () => {
            active = false;
        };

    }, []);

    // Automatically refresh the selected doctor's queue

    useEffect(() => {

        if (!doctorId) return;

        let active = true;
        let fetching = false;

        setLoading(true);
        setDisplay(null);
        setLastUpdated(null);
        setError("");

        const loadDisplay = async () => {

            if (fetching) return;

            fetching = true;

            try {

                const response = await getPublicDisplay(
                    Number(doctorId)
                );

                if (active) {

                    setDisplay(response.data);
                    setLastUpdated(new Date());
                    setError("");
                }

            } catch (err) {

                if (active) {

                    setError(
                        err.response?.data?.message
                        || "Unable to refresh the live queue."
                    );
                }

            } finally {

                fetching = false;

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadDisplay();

        const intervalId = setInterval(loadDisplay, 5000);

        return () => {

            active = false;
            clearInterval(intervalId);
        };

    }, [doctorId]);

    const formatToken = (number) =>
        String(number).padStart(2, "0");

    return (
        <div
            className="min-vh-100 text-white"
            style={{ backgroundColor: "#123047" }}
        >

            {/* Header */}

            <header
                className="border-bottom border-secondary
                           px-3 px-md-5 py-4"
            >

                <div className="d-flex flex-wrap
                                justify-content-between
                                align-items-center gap-3">

                    <div className="d-flex
                                    align-items-center gap-3">

                        <i
                            className="bi bi-hospital display-5"
                            style={{ color: "#5eead4" }}
                        />

                        <div>

                            <h2 className="fw-bold mb-0">
                                ClinicFlow
                            </h2>

                            <p className="text-white-50 mb-0">
                                Live Patient Queue
                            </p>

                        </div>

                    </div>

                    <Link
                        to="/"
                        className="btn btn-outline-light"
                    >
                        <i className="bi bi-house me-2" />
                        Home
                    </Link>

                </div>

            </header>

            <main className="container py-4 py-md-5">

                {/* Doctor selection */}

                <div className="mx-auto mb-4"
                     style={{ maxWidth: "420px" }}>

                    <label
                        htmlFor="publicDoctor"
                        className="form-label"
                    >
                        Select Doctor
                    </label>

                    <select
                        id="publicDoctor"
                        className="form-select form-select-lg"
                        value={doctorId}
                        disabled={doctorsLoading}
                        onChange={e => {

                            setDisplay(null);
                            setLastUpdated(null);
                            setDoctorId(e.target.value);
                        }}
                    >

                        <option value="">
                            Choose a doctor
                        </option>

                        {doctors.map(doctor => (

                            <option
                                key={doctor.id}
                                value={doctor.id}
                            >
                                {doctor.name}
                            </option>

                        ))}

                    </select>

                </div>

                {error && (

                    <div className="alert alert-warning"
                         role="alert">

                        {error}

                        {display && (
                            <div>
                                Showing last available queue data.
                            </div>
                        )}

                    </div>

                )}

                {doctorsLoading || (doctorId && loading) ? (

                    <div className="text-center py-5"
                         role="status">

                        <div className="spinner-border text-light" />

                        <p className="mt-3">
                            Loading live queue...
                        </p>

                    </div>

                ) : !doctorId ? (

                    <p className="text-center text-white-50 py-5">
                        No doctor selected or available.
                    </p>

                ) : display ? (

                    <>

                        <div className="text-center mb-4">

                            <h2 className="fw-bold">
                                {display.doctorName}
                            </h2>

                            <p className="text-white-50">
                                Queue date: {display.queueDate}
                            </p>

                        </div>

                        {/* Now serving */}

                        <div
                            className="rounded-4 text-center
                                       shadow p-4 p-md-5 mb-4"
                            style={{
                                backgroundColor: "#087f8c"
                            }}
                        >

                            <h3 className="fw-bold">
                                NOW SERVING
                            </h3>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize: "clamp(5rem, 15vw, 10rem)",
                                    lineHeight: 1.2
                                }}
                            >

                                {display.nowServing != null
                                    ? formatToken(display.nowServing)
                                    : "--"}

                            </div>

                            <p className="fs-5 mb-0">

                                {display.nowServing != null
                                    ? "Please proceed to the consultation room."
                                    : "Waiting for the next consultation."}

                            </p>

                        </div>

                        {/* Next five tokens */}

                        <div className="rounded-4 bg-white
                                        text-dark p-4 shadow">

                            <h4 className="text-center
                                           fw-bold mb-4">

                                NEXT IN QUEUE

                            </h4>

                            {display.nextTokens.length === 0 ? (

                                <p className="text-center
                                              text-secondary py-3">

                                    No patients waiting.

                                </p>

                            ) : (

                                <div className="d-flex flex-wrap
                                                justify-content-center
                                                gap-3">

                                    {display.nextTokens.map(number => (

                                        <div
                                            key={number}
                                            className="border rounded-3
                                                       text-center bg-light
                                                       p-3"
                                            style={{ minWidth: "100px" }}
                                        >

                                            <div
                                                className="display-5 fw-bold"
                                                style={{
                                                    color: "#087f8c"
                                                }}
                                            >

                                                {formatToken(number)}

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                    </>

                ) : (

                    <p className="text-center py-5">
                        Queue information is currently unavailable.
                    </p>

                )}

                {/* Refresh information */}

                <footer className="text-center
                                   text-white-50 mt-4">

                    <p className="mb-1">

                        <i className="bi bi-arrow-repeat me-2" />

                        Automatically refreshes every 5 seconds

                    </p>

                    {lastUpdated && (

                        <small>

                            Last updated:{" "}

                            {lastUpdated.toLocaleTimeString(
                                "en-IN",
                                { timeZone: "Asia/Kolkata" }
                            )}

                        </small>

                    )}

                </footer>

            </main>

        </div>
    );
}

export default PublicDisplay;