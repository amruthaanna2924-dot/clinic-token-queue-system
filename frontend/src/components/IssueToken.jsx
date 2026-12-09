import { useEffect, useState } from "react";
import { getDoctors, issueToken } from "../api/clinicApi";

function IssueToken({ patients, onTokenIssued }) {

    const [doctors, setDoctors] = useState([]);

    const [patientId, setPatientId] = useState("");
    const [doctorId, setDoctorId] = useState("");

    const [loading, setLoading] = useState(true);
    const [issuing, setIssuing] = useState(false);

    const [error, setError] = useState("");
    const [issuedToken, setIssuedToken] = useState(null);

    useEffect(() => {

        const loadDoctors = async () => {

            try {

                const response = await getDoctors();
                setDoctors(response.data);

            } catch (err) {

                setError(
                    err.response?.data?.message
                    || "Unable to load doctors."
                );

            } finally {
                setLoading(false);
            }
        };

        loadDoctors();

    }, []);

    const handleIssueToken = async (event) => {

        event.preventDefault();

        setError("");
        setIssuedToken(null);

        if (!patientId || !doctorId) {
            setError("Please select a patient and a doctor.");
            return;
        }

        setIssuing(true);

        try {

            const response = await issueToken({
                patientId: Number(patientId),
                doctorId: Number(doctorId)
            });

            setIssuedToken(response.data);
            setPatientId("");

            onTokenIssued?.(response.data);

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to issue token."
            );

        } finally {
            setIssuing(false);
        }
    };

    return (
        <div className="card border-0 shadow-sm p-4">

            <h5 className="fw-bold mb-4">
                <i className="bi bi-ticket-perforated me-2"
                   style={{ color: "#087f8c" }} />
                Issue Token
            </h5>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {loading ? (

                <p className="text-secondary" role="status">
                    Loading doctors...
                </p>

            ) : (

                <form onSubmit={handleIssueToken}>

                    <div className="mb-3">

                        <label htmlFor="selectPatient"
                               className="form-label">
                            Select Patient
                        </label>

                        <select
                            id="selectPatient"
                            className="form-select"
                            value={patientId}
                            onChange={e =>
                                setPatientId(e.target.value)
                            }
                            required
                        >
                            <option value="">
                                Choose a patient
                            </option>

                            {patients.map(patient => (

                                <option
                                    key={patient.id}
                                    value={patient.id}
                                >
                                    {patient.name} - {patient.phone}
                                </option>

                            ))}

                        </select>

                        <small className="text-secondary">
                            Patients from the current patient list page.
                        </small>

                    </div>

                    <div className="mb-4">

                        <label htmlFor="selectDoctor"
                               className="form-label">
                            Select Doctor
                        </label>

                        <select
                            id="selectDoctor"
                            className="form-select"
                            value={doctorId}
                            onChange={e =>
                                setDoctorId(e.target.value)
                            }
                            required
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

                        {doctors.length === 0 && (
                            <small className="text-secondary">
                                No doctors available.
                            </small>
                        )}

                    </div>

                    <button
                        type="submit"
                        className="btn text-white w-100"
                        style={{ backgroundColor: "#087f8c" }}
                        disabled={
                            issuing ||
                            patients.length === 0 ||
                            doctors.length === 0
                        }
                    >
                        <i className="bi bi-ticket-perforated me-2" />

                        {issuing
                            ? "Generating Token..."
                            : "Generate Token"}
                    </button>

                </form>

            )}

            {issuedToken && (

                <div className="text-center border rounded-3
                                bg-light p-4 mt-4"
                     role="status">

                    <div className="text-success fw-semibold mb-2">
                        <i className="bi bi-check-circle me-2" />
                        Token issued successfully!
                    </div>

                    <small className="text-secondary">
                        TOKEN NUMBER
                    </small>

                    <h1 className="display-3 fw-bold"
                        style={{ color: "#087f8c" }}>
                        {String(issuedToken.tokenNumber)
                            .padStart(2, "0")}
                    </h1>

                    <div className="fw-semibold">
                        {issuedToken.patientName}
                    </div>

                    <div className="text-secondary">
                        {issuedToken.doctorName}
                    </div>

                    <div className="text-secondary small mt-1">
                        {issuedToken.queueDate}
                    </div>

                    <span className="badge bg-warning text-dark mt-3">
                        {issuedToken.status}
                    </span>

                </div>

            )}

        </div>
    );
}

export default IssueToken;