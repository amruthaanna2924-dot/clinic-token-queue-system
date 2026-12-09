import { useEffect, useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import {
    getDoctorQueue,
    getActiveConsultation,
    callNextToken,
    completeToken,
    skipToken
} from "../api/clinicApi";

function DoctorDashboard() {

    const { user } = useAuth();

    const [tokens, setTokens] = useState([]);
    const [activeToken, setActiveToken] = useState(null);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadDashboard = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [queueResponse, activeResponse] =
                await Promise.all([
                    getDoctorQueue(page, 10),
                    getActiveConsultation()
                ]);

            setTokens(queueResponse.data.content);
            setTotalPages(queueResponse.data.totalPages);

            setActiveToken(
                activeResponse.status === 204
                    ? null
                    : activeResponse.data
            );

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to load doctor dashboard."
            );

        } finally {
            setLoading(false);
        }

    }, [page]);

    useEffect(() => {

        loadDashboard();

    }, [loadDashboard]);

    const handleAction = async (action, message) => {

        setProcessing(true);
        setError("");
        setSuccess("");

        try {

            await action();

            setSuccess(message);

            await loadDashboard();

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to perform the requested action."
            );

        } finally {
            setProcessing(false);
        }
    };

    const handleCallNext = () => {

        handleAction(
            callNextToken,
            "Next patient called successfully!"
        );
    };

    const handleComplete = (tokenId) => {

        handleAction(
            () => completeToken(tokenId),
            "Consultation completed successfully!"
        );
    };

    const handleSkip = (tokenId) => {

        const confirmed = window.confirm(
            "Are you sure you want to skip this patient?"
        );

        if (!confirmed) return;

        handleAction(
            () => skipToken(tokenId),
            "Patient skipped successfully!"
        );
    };

    const formatToken = (number) =>
        String(number).padStart(2, "0");

    const formatTime = (value) => {

        if (!value) return "-";

        return new Date(value).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Kolkata"
        });
    };

    return (
        <div className="min-vh-100 bg-light">

            <Navbar />

            <main className="container-fluid px-3 px-md-4 py-4">

                {/* Dashboard heading */}

                <div className="d-flex flex-wrap
                                justify-content-between
                                align-items-center mb-4 gap-3">

                    <div>

                        <h2 className="fw-bold"
                            style={{ color: "#123047" }}>
                            Doctor Dashboard
                        </h2>

                        <p className="text-secondary mb-0">
                            Welcome, {user.name}.
                            Manage your patient consultations.
                        </p>

                    </div>

                    <button
                        className="btn btn-outline-secondary"
                        onClick={loadDashboard}
                        disabled={loading || processing}
                    >
                        <i className="bi bi-arrow-clockwise me-2" />
                        Refresh Queue
                    </button>

                </div>

                {/* Notifications */}

                {error && (
                    <div className="alert alert-danger"
                         role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success"
                         role="status">
                        {success}
                    </div>
                )}

                {loading ? (

                    <div className="text-center py-5"
                         role="status">

                        <div className="spinner-border text-primary" />

                        <p className="text-secondary mt-3">
                            Loading dashboard...
                        </p>

                    </div>

                ) : (

                    <>

                        <div className="row g-4 mb-4">

                            {/* Current consultation */}

                            <div className="col-lg-6">

                                <div className="card border-0
                                                shadow-sm p-4 h-100">

                                    <h5 className="fw-bold mb-4">

                                        <i className="bi bi-person-check me-2"
                                           style={{ color: "#087f8c" }} />

                                        Current Consultation

                                    </h5>

                                    {activeToken ? (

                                        <div className="text-center">

                                            <small className="text-secondary">
                                                TOKEN NUMBER
                                            </small>

                                            <h1 className="display-3 fw-bold"
                                                style={{ color: "#087f8c" }}>

                                                {formatToken(
                                                    activeToken.tokenNumber
                                                )}

                                            </h1>

                                            <h4>
                                                {activeToken.patientName}
                                            </h4>

                                            <StatusBadge
                                                status={activeToken.status}
                                            />

                                            <p className="text-secondary
                                                          small mt-3">

                                                Queue date: {activeToken.queueDate}

                                                <br />

                                                Called at: {formatTime(
                                                activeToken.calledAt
                                            )}

                                            </p>

                                            <div className="d-grid gap-2 mt-4">

                                                <button
                                                    className="btn btn-success"
                                                    disabled={processing}
                                                    onClick={() =>
                                                        handleComplete(
                                                            activeToken.id
                                                        )
                                                    }
                                                >
                                                    <i className="bi bi-check-circle me-2" />

                                                    Complete Consultation
                                                </button>

                                                <button
                                                    className="btn btn-outline-danger"
                                                    disabled={processing}
                                                    onClick={() =>
                                                        handleSkip(
                                                            activeToken.id
                                                        )
                                                    }
                                                >
                                                    <i className="bi bi-skip-forward me-2" />

                                                    Skip Patient
                                                </button>

                                            </div>

                                        </div>

                                    ) : (

                                        <div className="text-center py-5">

                                            <i className="bi bi-person-check
                                                          display-4 text-secondary" />

                                            <h5 className="mt-3">
                                                No active consultation
                                            </h5>

                                            <p className="text-secondary">
                                                Call the next waiting patient
                                                to begin a consultation.
                                            </p>

                                        </div>

                                    )}

                                </div>

                            </div>

                            {/* Queue controls */}

                            <div className="col-lg-6">

                                <div className="card border-0
                                                shadow-sm p-4 h-100">

                                    <h5 className="fw-bold mb-4">

                                        <i className="bi bi-megaphone me-2"
                                           style={{ color: "#087f8c" }} />

                                        Queue Controls

                                    </h5>

                                    <div className="text-center py-4">

                                        <i className="bi bi-people display-4"
                                           style={{ color: "#087f8c" }} />

                                        <h4 className="mt-3">
                                            Call Next Patient
                                        </h4>

                                        <p className="text-secondary">

                                            {activeToken
                                                ? "Complete or skip the current consultation first."
                                                : "Call the next eligible waiting patient."}

                                        </p>

                                        <button
                                            className="btn btn-lg text-white w-100"
                                            style={{
                                                backgroundColor: "#087f8c"
                                            }}
                                            disabled={
                                                processing ||
                                                loading ||
                                                !!activeToken ||
                                                !!error
                                            }
                                            onClick={handleCallNext}
                                        >

                                            <i className="bi bi-megaphone me-2" />

                                            {processing
                                                ? "Processing..."
                                                : "Call Next Patient"}

                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Today's patient queue */}

                        <div className="card border-0 shadow-sm p-4">

                            <h5 className="fw-bold mb-4">

                                <i className="bi bi-list-ol me-2"
                                   style={{ color: "#087f8c" }} />

                                Today's Patient Queue

                            </h5>

                            {tokens.length === 0 ? (

                                <p className="text-secondary text-center py-4">
                                    No tokens available in today's queue.
                                </p>

                            ) : (

                                <>

                                    <div className="table-responsive">

                                        <table className="table table-hover align-middle">

                                            <thead className="table-light">

                                            <tr>
                                                <th>Token</th>
                                                <th>Patient Name</th>
                                                <th>Issued At</th>
                                                <th>Status</th>
                                                <th>Action</th>
                                            </tr>

                                            </thead>

                                            <tbody>

                                            {tokens.map(token => (

                                                <tr key={token.id}>

                                                    <td className="fw-bold"
                                                        style={{
                                                            color: "#087f8c"
                                                        }}>

                                                        {formatToken(
                                                            token.tokenNumber
                                                        )}

                                                    </td>

                                                    <td>
                                                        {token.patientName}
                                                    </td>

                                                    <td>
                                                        {formatTime(
                                                            token.issuedAt
                                                        )}
                                                    </td>

                                                    <td>
                                                        <StatusBadge
                                                            status={token.status}
                                                        />
                                                    </td>

                                                    <td>

                                                        {token.status === "WAITING" ? (

                                                            <button
                                                                className="btn btn-outline-danger btn-sm"
                                                                disabled={processing}
                                                                onClick={() =>
                                                                    handleSkip(token.id)
                                                                }
                                                            >
                                                                Skip
                                                            </button>

                                                        ) : (

                                                            <span className="text-secondary">
                                                                    -
                                                                </span>

                                                        )}

                                                    </td>

                                                </tr>

                                            ))}

                                            </tbody>

                                        </table>

                                    </div>

                                    <div className="d-flex
                                                    justify-content-between
                                                    align-items-center mt-3">

                                        <button
                                            className="btn btn-outline-secondary btn-sm"
                                            disabled={
                                                page === 0 ||
                                                processing
                                            }
                                            onClick={() =>
                                                setPage(previous => previous - 1)
                                            }
                                        >
                                            Previous
                                        </button>

                                        <small className="text-secondary">
                                            Page {page + 1} of {totalPages}
                                        </small>

                                        <button
                                            className="btn btn-outline-secondary btn-sm"
                                            disabled={
                                                page + 1 >= totalPages ||
                                                processing
                                            }
                                            onClick={() =>
                                                setPage(previous => previous + 1)
                                            }
                                        >
                                            Next
                                        </button>

                                    </div>

                                </>

                            )}

                        </div>

                    </>

                )}

            </main>

        </div>
    );
}

export default DoctorDashboard;