import client from "./client";

export const getTotalRequests = async () => {
  return (await client.get("/v1/stats/total-requests")).data;
};

export const getAverageLatency = async () => {
  return (await client.get("/v1/stats/avg-latency")).data;
};

export const getSuccessRate = async () => {
  return (await client.get("/v1/stats/success-rate")).data;
};

export const getErrorRate = async () => {
  return (await client.get("/v1/stats/error-rate")).data;
};

export const getStatusCodes = async () => {
  return (await client.get("/v1/stats/status-codes")).data;
};

export const getTopEndpoints = async () => {
  return (await client.get("/v1/stats/top-endpoints")).data;
};

export const getRecentRequests = async () => {
  return (await client.get("/v1/stats/recent-requests")).data;
};

export const getMethods = async () => {
  return (await client.get("/v1/stats/methods")).data;
};
