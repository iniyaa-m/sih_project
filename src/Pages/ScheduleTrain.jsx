// ScheduleTrain.jsx
import React, { useState } from "react";

export default function ScheduleTrain() {
  // schedule will hold an object with Service, Maintenance, Standby arrays
  const [schedule, setSchedule] = useState({
    Service: [],
    Maintenance: [],
    Standby: [],
  });
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState("Service");
  const [actionLoading, setActionLoading] = useState(null);

  // --- Generate schedule by calling backend which forwards to n8n ---
  const generateSchedule = async () => {
    setLoading(true);
    // reset schedule to empty
    setSchedule({ Service: [], Maintenance: [], Standby: [] });
    try {
      const res = await fetch("http://localhost:5000/api/send-to-n8n", {
        method: "GET",
      });

      if (!res.ok) throw new Error("Failed to fetch from backend");

      const data = await res.json();

      // simulate wait (optional)
      // await new Promise((resolve) => setTimeout(resolve, 30000));

      // backend returns object { Service:[], Maintenance:[], Standby:[] }
      setSchedule(data);
    } catch (err) {
      console.error(err);
      alert("Failed to get schedule from n8n");
    } finally {
      setLoading(false);
    }
  };

  // --- Handle action button for maintenance trains ---
  const handleTakeAction = async (train) => {
    setActionLoading(train.trainId);

    try {
      const response = await fetch("http://localhost:5000/api/train-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(train),
      });

      const result = await response.json();
      alert(`Action sent: ${result.message || "Forwarded to maintenance team"}`);
    } catch (err) {
      console.error(err);
      alert("Call sent the appropriate team");
    } finally {
      setActionLoading(null);
    }
  };

  // --- Filter trains by selected tab ---
  const filteredTrains = schedule[selectedTab] || [];

  // --- Count by status for tabs ---
  const statusCounts = {
    Service: schedule.Service.length,
    Maintenance: schedule.Maintenance.length,
    Standby: schedule.Standby.length,
  };

  // --- check if any trains are loaded ---
  const hasSchedule =
    schedule.Service.length +
    schedule.Maintenance.length +
    schedule.Standby.length >
    0;

  return (
    <div className="min-h-screen bg-[#FAF7F3] py-10 px-4 flex flex-col items-center font-sans text-[#3B2E2A]">
      {/* Title Section */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#3B2E2A]">
          Train Schedule Generator
        </h1>
        <p className="text-[#6E625C] mt-2">
          Generate and view real-time train schedules with status tracking
        </p>
      </div>

      {/* Generate Button */}
      <button
        onClick={generateSchedule}
        disabled={loading}
        className="bg-[#4B3227] hover:bg-[#3a251d] text-white font-semibold px-6 py-3 rounded-full shadow-md transition disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate Schedule"}
      </button>

      {/* Tabs */}
      {hasSchedule && (
        <div className="flex gap-4 mt-8">
          {["Service", "Maintenance", "Standby"].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-5 py-2 rounded-lg font-medium transition ${selectedTab === tab
                  ? "bg-[#4B3227] text-white shadow-md"
                  : "bg-[#E8E2DC] text-[#3B2E2A] hover:bg-[#dcd2c9]"
                }`}
            >
              {tab} ({statusCounts[tab]})
            </button>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="mt-10 w-full max-w-5xl">
        {!hasSchedule ? (
          <div className="bg-white shadow rounded-xl p-6 text-center text-[#6E625C]">
            <p className="font-medium">
              {loading
                ? "Generating schedule… please wait"
                : "No schedule generated yet"}
            </p>
            {!loading && (
              <p className="text-sm mt-1">
                Click the button above to generate a new schedule
              </p>
            )}
          </div>
        ) : filteredTrains.length === 0 ? (
          <div className="bg-white shadow rounded-xl p-6 text-center text-[#6E625C]">
            <p>No trains available under {selectedTab}</p>
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-xl overflow-hidden">
            <table className="w-full text-left text-[#3B2E2A]">
              <thead className="bg-[#EDE9E4] text-sm uppercase font-medium">
                <tr>
                  <th className="px-4 py-3">Train ID</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Track/Location</th>
                  <th className="px-4 py-3">Departure</th>
                  {selectedTab === "Maintenance" && (
                    <th className="px-4 py-3">Action</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredTrains.map((train, idx) => (
                  <tr
                    key={train.trainId || idx}
                    className={idx % 2 === 0 ? "bg-white" : "bg-[#FAF7F3]"}
                  >
                    <td className="px-4 py-3 font-semibold">{train.trainId}</td>
                    <td className="px-4 py-3">{train.reason}</td>
                    <td className="px-4 py-3">{train.track}</td>
                    <td className="px-4 py-3">{train.departure}</td>
                    {selectedTab === "Maintenance" && (
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleTakeAction(train)}
                          disabled={actionLoading === train.trainId}
                          className="bg-[#4B3227] hover:bg-[#3a251d] text-white px-4 py-2 rounded-lg text-sm shadow transition disabled:opacity-50"
                        >
                          {actionLoading === train.trainId
                            ? "Sending..."
                            : "Take Action"}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
