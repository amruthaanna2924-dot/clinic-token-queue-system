import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import {
    getDoctors,
    getDailySummary
} from "../api/clinicApi";

function getClinicDate() {

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const getPart = type =>
        parts.find(part => part.type === type).value;

    return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
}

function DailySummary() {

    const { user } = useAuth();

    const isDoctor = user.role === "DOCTOR";

    const [doctors, setDoctors] = useState([]);

    const [doctorId, setDoctorId] = useState(
        isDoctor ? String(user.userId) : ""
    );

    const [date, setDate] = useState(getClinicDate);

    const [summary, setSummary] = useState(null);

    const [loading, setLoading] = useState(false);
    const [doctorsLoading, setDoctorsLoading] = useState(!isDoctor);

    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    // Load doctors for receptionist

    useEffect(() => {

        if (isDoctor) return;

        let active = true;

        const loadDoctors = async () => {

            try {

                const response = await getDoctors();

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

    }, [isDoctor]);

    // Load daily summary

    useEffect(() => {

        if (!doctorId || !date) return;

        let active = true;

        const loadSummary = async () => {

            setLoading(true);
            setError("");
            setSummary(null);

            try {

                const response = await getDailySummary(
                    Number(doctorId),
                    date
                );

                if (active) {
                    setSummary(response.data);
                }

            } catch (err) {

                if (active) {
                    setError(
                        err.response?.data?.message
                        || "Unable to load daily summary."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadSummary();

        return () => {
            active = false;
        };

    }, [doctorId, date, refreshKey]);

    const statistics = summary ? [

        {
            label: "Total Tokens",
            value: summary.totalTokens,
            icon: "bi-ticket-perforated",
            color: "primary"
        },
        {
            label: "Patients Seen",
            value: summary.patientsSeen,
            icon: "bi-person-check",
            color: "success"
        },
        {
            label: "Skipped Patients",
            value: summary.skippedPatients,
            icon: "bi-person-x",
            color: "danger"
        },
        {
            label: "Waiting Patients",
            value: summary.waitingPatients,
            icon: "bi-hourglass-split",
            color: "warning"
        },
        {
            label: "In Consultation",
            value: summary.inConsultation,
            icon: "bi-heart-pulse",
            color: "info"
        },
        {
            label: "Average Waiting Time",
            value: `${Number(
                summary.averageWaitingMinutes
            ).toFixed(2)} min`,
            icon: "bi-clock-history",
            color: "secondary"
        }

    ] : [];

    return (

        <div className="min-vh-100 bg-light">

            <Navbar />

            <main className="container py-4">

                <div className="mb-4">

                    <h2 className="fw-bold"
                        style={{ color: "#123047" }}>

                        Daily Summary

                    </h2>

                    <p className="text-secondary">

                        Monitor patient queue and consultation statistics.

                    </p>

                </div>

                {/* Filters */}

                <div className="card border-0 shadow-sm mb-4">

                    <div className="card-body p-4">

                        <div className="row g-3 align-items-end">

                            <div className="col-md-5">

                                <label
                                    htmlFor="summaryDoctor"
                                    className="form-label"
                                >
                                    Doctor
                                </label>

                                {isDoctor ? (

                                    <input
                                        id="summaryDoctor"
                                        className="form-control"
                                        value={user.name}
                                        readOnly
                                    />

                                ) : (

                                    <select
                                        id="summaryDoctor"
                                        className="form-select"
                                        value={doctorId}
                                        disabled={doctorsLoading}
                                        onChange={e => {
                                            setSummary(null);
                                            setDoctorId(e.target.value);
                                        }}
                                    >

                                        <option value="">
                                            Select a doctor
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

                                )}

                            </div>

                            <div className="col-md-4">

                                <label
                                    htmlFor="summaryDate"
                                    className="form-label"
                                >
                                    Queue Date
                                </label>

                                <input
                                    id="summaryDate"
                                    type="date"
                                    className="form-control"
                                    value={date}
                                    max={getClinicDate()}
                                    onChange={e => {
                                        setSummary(null);
                                        setDate(e.target.value);
                                    }}
                                />

                            </div>

                            <div className="col-md-3">

                                <button
                                    className="btn text-white w-100"
                                    style={{
                                        backgroundColor: "#087f8c"
                                    }}
                                    disabled={
                                        loading || !doctorId || !date
                                    }
                                    onClick={() =>
                                        setRefreshKey(previous =>
                                            previous + 1
                                        )
                                    }
                                >

                                    <i className="bi bi-arrow-clockwise me-2" />

                                    Refresh

                                </button>

                            </div>

                        </div>

                    </div>

                </div>

                {error && (

                    <div className="alert alert-danger"
                         role="alert">

                        {error}

                    </div>

                )}

                {loading || doctorsLoading ? (

                    <div className="text-center py-5"
                         role="status">

                        <div className="spinner-border text-primary" />

                        <p className="mt-3 text-secondary">
                            Loading daily summary...
                        </p>

                    </div>

                ) : summary ? (

                    <>

                        <div className="mb-4">

                            <h4 className="fw-bold">
                                {summary.doctorName}
                            </h4>

                            <p className="text-secondary">
                                Queue date: {summary.queueDate}
                            </p>

                        </div>

                        {summary.totalTokens === 0 && (

                            <div className="alert alert-info">

                                No tokens were issued on the selected date.

                            </div>

                        )}

                        {/* Statistics cards */}

                        <div className="row g-4">

                            {statistics.map(stat => (

                                <div
                                    key={stat.label}
                                    className="col-md-6 col-lg-4"
                                >

                                    <div className="card border-0
                                                    shadow-sm h-100">

                                        <div className="card-body p-4">

                                            <div className="d-flex
                                                            justify-content-between
                                                            align-items-center">

                                                <div>

                                                    <p className="text-secondary mb-2">

                                                        {stat.label}

                                                    </p>

                                                    <h2 className="fw-bold mb-0">

                                                        {stat.value}

                                                    </h2>

                                                </div>

                                                <div className={
                                                    `rounded-3 p-3
                                                     bg-${stat.color}
                                                     bg-opacity-10`
                                                }>

                                                    <i className={
                                                        `bi ${stat.icon}
                                                         fs-2 text-${stat.color}`
                                                    } />

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                        <div className="alert alert-light
                                        border mt-4">

                            <i className="bi bi-info-circle me-2" />

                            Average waiting time is calculated from
                            token issuance to consultation start
                            for completed consultations.

                        </div>

                    </>

                ) : !error && (

                    <div className="text-center text-secondary py-5">

                        Select a doctor and date to view the summary.

                    </div>

                )}

            </main>

        </div>

    );
}

export default DailySummary;