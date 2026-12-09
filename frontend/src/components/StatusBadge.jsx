function StatusBadge({ status }) {

    const statusConfig = {

        WAITING: {
            label: "WAITING",
            className: "bg-warning text-dark"
        },

        IN_CONSULTATION: {
            label: "IN CONSULTATION",
            className: "bg-primary"
        },

        DONE: {
            label: "DONE",
            className: "bg-success"
        },

        SKIPPED: {
            label: "SKIPPED",
            className: "bg-danger"
        }
    };

    const config = statusConfig[status] || {
        label: status || "UNKNOWN",
        className: "bg-secondary"
    };

    return (
        <span className={`badge ${config.className}`}>
            {config.label}
        </span>
    );
}

export default StatusBadge;