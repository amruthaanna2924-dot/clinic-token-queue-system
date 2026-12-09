import { useEffect, useState } from "react";
import { getDoctors, getTokens } from "../api/clinicApi";
import StatusBadge from "./StatusBadge";

function DoctorQueueTable({ refreshKey }) {

    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState("");

    const [tokens, setTokens] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(false);
    const [doctorsLoading, setDoctorsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const loadDoctors = async () => {

            try {

                const response = await getDoctors();

                setDoctors(response.data);

                if (response.data.length > 0) {
                    setDoctorId(String(response.data[0].id));
                }

            } catch (err) {

                setError(
                    err.response?.data?.message
                    || "Unable to load doctors."
                );

            } finally {
                setDoctorsLoading(false);
            }
        };

        loadDoctors();

    }, []);

    useEffect(() => {

        if (!doctorId) return;

        let active = true;

        const loadQueue = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await getTokens(
                    Number(doctorId),
                    page,
                    10
                );

                if (active) {
                    setTokens(response.data.content);
                    setTotalPages(response.data.totalPages);
                }

            } catch (err) {

                if (active) {
                    setTokens([]);
                    setTotalPages(0);

                    setError(
                        err.response?.data?.message
                        || "Unable to load queue."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadQueue();

        return () => {
            active = false;
        };

    }, [doctorId, page, refreshKey]);

    const formatTime = (value) => {

        if (!value) return "-";

        return new Date(value).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Kolkata"
        });
    };

    return (
        <div className="card border-0 shadow-sm p-4">

            <h5 className="fw-bold mb-4">
                <i className="bi bi-list-ol me-2"
                   style={{ color: "#087f8c" }} />
                Today's Doctor Queue
            </h5>

            <div className="mb-4">

                <label htmlFor="queueDoctor"
                       className="form-label">
                    Select Doctor
                </label>

                <select
                    id="queueDoctor"
                    className="form-select"
                    value={doctorId}
                    disabled={doctorsLoading}
                    onChange={e => {
                        setDoctorId(e.target.value);
                        setPage(0);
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
                <div className="alert alert-danger"
                     role="alert">
                    {error}
                </div>
            )}

            {doctorsLoading || loading ? (

                <div className="text-center py-4"
                     role="status">

                    <div className="spinner-border text-primary" />

                    <p className="text-secondary mt-2">
                        Loading queue...
                    </p>

                </div>

            ) : !doctorId ? (

                <p className="text-secondary text-center py-3">
                    Select a doctor to view the queue.
                </p>

            ) : tokens.length === 0 ? (

                <p className="text-secondary text-center py-3">
                    No tokens issued for this doctor today.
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
                            </tr>

                            </thead>

                            <tbody>

                            {tokens.map(token => (

                                <tr key={token.id}>

                                    <td className="fw-bold"
                                        style={{ color: "#087f8c" }}>

                                        {String(token.tokenNumber)
                                            .padStart(2, "0")}

                                    </td>

                                    <td>{token.patientName}</td>

                                    <td>
                                        {formatTime(token.issuedAt)}
                                    </td>

                                    <td>
                                        <StatusBadge
                                            status={token.status}
                                        />
                                    </td>

                                </tr>

                            ))}

                            </tbody>

                        </table>

                    </div>

                    <div className="d-flex justify-content-between
                                    align-items-center mt-3">

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            disabled={page === 0}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </button>

                        <small className="text-secondary">
                            Page {page + 1} of {totalPages}
                        </small>

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </button>

                    </div>

                </>

            )}

        </div>
    );
}

export default DoctorQueueTable;