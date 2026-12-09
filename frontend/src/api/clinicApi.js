import axiosClient from "./axiosClient";

// Doctor APIs

export const getDoctors = () =>
    axiosClient.get("/doctors");

// Patient APIs

export const registerPatient = (patient) =>
    axiosClient.post("/patients", patient);

export const getPatients = (page = 0, size = 20) =>
    axiosClient.get("/patients", {
        params: { page, size }
    });

// Token APIs

export const issueToken = (tokenRequest) =>
    axiosClient.post("/tokens", tokenRequest);

export const getTokens = (doctorId, page = 0, size = 20) =>
    axiosClient.get("/tokens", {
        params: { doctorId, page, size }
    });

// Doctor Queue APIs

export const getDoctorQueue = (page = 0, size = 20) =>
    axiosClient.get("/doctor/queue", {
        params: { page, size }
    });
export const getActiveConsultation = () =>
    axiosClient.get("/doctor/active");
export const callNextToken = () =>
    axiosClient.post("/doctor/call-next");

export const completeToken = (tokenId) =>
    axiosClient.patch(`/tokens/${tokenId}/complete`);

export const skipToken = (tokenId) =>
    axiosClient.patch(`/tokens/${tokenId}/skip`);

// Public Display APIs

export const getPublicDoctors = () =>
    axiosClient.get("/public/doctors");

export const getPublicDisplay = (doctorId) =>
    axiosClient.get(`/public/display/${doctorId}`);

// Daily Summary API

export const getDailySummary = (doctorId, date) =>
    axiosClient.get("/summary/daily", {
        params: { doctorId, date }
    });