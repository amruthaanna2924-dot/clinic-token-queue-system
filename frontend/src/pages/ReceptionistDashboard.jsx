import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import IssueToken from "../components/IssueToken";
import DoctorQueueTable from "../components/DoctorQueueTable";
import { useAuth } from "../context/AuthContext";
import { registerPatient, getPatients } from "../api/clinicApi";

function ReceptionistDashboard() {

    const { user } = useAuth();

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    const [patients, setPatients] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [queueRefreshKey, setQueueRefreshKey] = useState(0);

    const loadPatients = async (pageNumber = 0) => {

        setLoading(true);

        try {

            const response = await getPatients(pageNumber, 10);

            setPatients(response.data.content);
            setTotalPages(response.data.totalPages);
            setPage(pageNumber);

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to load patients."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPatients();
    }, []);

    const handleRegister = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (!name.trim()) {
            setError("Patient name is required.");
            return;
        }

        if (!/^\+?[0-9]{7,15}$/.test(phone.trim())) {
            setError("Please enter a valid phone number.");
            return;
        }

        setSaving(true);

        try {

            const response = await registerPatient({
                name: name.trim(),
                phone: phone.trim()
            });

            setSuccess(
                `Patient ${response.data.name} registered successfully!`
            );

            setName("");
            setPhone("");

            await loadPatients(0);

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Patient registration failed."
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-vh-100 bg-light">

            <Navbar />

            <main className="container-fluid px-3 px-md-4 py-4">

                <div className="mb-4">

                    <h2 className="fw-bold"
                        style={{ color: "#123047" }}>
                        Receptionist Dashboard
                    </h2>

                    <p className="text-secondary">
                        Welcome, {user.name}.
                        Manage patients and daily queues.
                    </p>

                </div>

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

                <div className="row g-4">

                    {/* Patient registration and token issuance */}

                    <div className="col-lg-4 d-flex flex-column gap-4">

                        <div className="card border-0 shadow-sm p-4">

                            <h5 className="fw-bold mb-4">
                                <i className="bi bi-person-plus me-2"
                                   style={{ color: "#087f8c" }} />
                                Register Patient
                            </h5>

                            <form onSubmit={handleRegister}>

                                <div className="mb-3">

                                    <label htmlFor="patientName"
                                           className="form-label">
                                        Patient name
                                    </label>

                                    <input
                                        id="patientName"
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter patient name"
                                        value={name}
                                        onChange={e =>
                                            setName(e.target.value)
                                        }
                                        maxLength={100}
                                        required
                                    />

                                </div>

                                <div className="mb-4">

                                    <label htmlFor="patientPhone"
                                           className="form-label">
                                        Phone number
                                    </label>

                                    <input
                                        id="patientPhone"
                                        type="tel"
                                        className="form-control"
                                        placeholder="Enter phone number"
                                        value={phone}
                                        onChange={e =>
                                            setPhone(e.target.value)
                                        }
                                        maxLength={16}
                                        required
                                    />

                                </div>

                                <button
                                    type="submit"
                                    className="btn text-white w-100"
                                    style={{
                                        backgroundColor: "#087f8c"
                                    }}
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Registering..."
                                        : "Register Patient"}
                                </button>

                            </form>

                        </div>

                        <IssueToken
                            patients={patients}
                            onTokenIssued={() =>
                                setQueueRefreshKey(previous => previous + 1)
                            }
                        />

                    </div>

                    {/* Registered patients and doctor queue */}

                    <div className="col-lg-8 d-flex flex-column gap-4">

                        <div className="card border-0 shadow-sm p-4">

                            <h5 className="fw-bold mb-4">
                                <i className="bi bi-people me-2"
                                   style={{ color: "#087f8c" }} />
                                Registered Patients
                            </h5>

                            {loading ? (

                                <div className="text-center py-4"
                                     role="status">

                                    <div className="spinner-border text-primary" />

                                    <p className="text-secondary mt-2">
                                        Loading patients...
                                    </p>

                                </div>

                            ) : patients.length === 0 ? (

                                <p className="text-secondary text-center py-4">
                                    No patients found.
                                </p>

                            ) : (

                                <>

                                    <div className="table-responsive">

                                        <table className="table table-hover align-middle">

                                            <thead className="table-light">
                                            <tr>
                                                <th>ID</th>
                                                <th>Patient Name</th>
                                                <th>Phone Number</th>
                                            </tr>
                                            </thead>

                                            <tbody>

                                            {patients.map(patient => (

                                                <tr key={patient.id}>

                                                    <td>{patient.id}</td>

                                                    <td>
                                                        {patient.name}
                                                    </td>

                                                    <td>
                                                        {patient.phone}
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
                                            disabled={page === 0 || loading}
                                            onClick={() =>
                                                loadPatients(page - 1)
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
                                                page + 1 >= totalPages || loading
                                            }
                                            onClick={() =>
                                                loadPatients(page + 1)
                                            }
                                        >
                                            Next
                                        </button>

                                    </div>

                                </>

                            )}

                        </div>

                        <DoctorQueueTable
                            refreshKey={queueRefreshKey}
                        />
                    </div>

                </div>


            </main>

        </div>
    );
}

export default ReceptionistDashboard;