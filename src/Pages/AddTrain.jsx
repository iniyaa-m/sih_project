import React, { useState, useEffect } from "react";
import { Pencil, Table, LayoutGrid } from "lucide-react";
import logo from "../assets/logo.jpg";

// fixed backend endpoint (no env)
const API_BASE = "http://localhost:5000/api/trains";

// ---------------- Train Card Component ----------------
function TrainCard({ train, onEdit }) {
  const cardColors = {
    Active: "bg-green-50 border-green-300",
    Expired: "bg-red-50 border-red-300",
    Default: "bg-yellow-50 border-yellow-300",
  };

  const statusColor =
    train.fobStatus === "Active"
      ? cardColors.Active
      : train.fobStatus === "Expired"
      ? cardColors.Expired
      : cardColors.Default;

  return (
    <div
      className={`rounded-2xl shadow-md border p-6 w-full max-w-sm ${statusColor}`}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-gray-200 overflow-hidden">
            <img
              src={logo}
              alt="train logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-xl font-bold">{train.trainId}</h2>
          </div>
        </div>
        <button
          onClick={() => onEdit(train)}
          className="text-gray-500 hover:text-black"
        >
          <Pencil size={18} />
        </button>
      </div>

      {/* Body */}
      <p>
        Mileage: <span className="font-semibold">{train.mileage} km</span>
      </p>
      <p>
        Branding Hours:{" "}
        <span className="font-semibold">{train.brandingHours}h</span>
      </p>
      <p>
        FOB Status:{" "}
        <span
          className={`font-semibold ${
            train.fobStatus === "Active" ? "text-green-600" : "text-red-600"
          }`}
        >
          {train.fobStatus}
        </span>
      </p>

      {/* Certificate Expiry */}
      <div className="mt-4">
        <p className="text-sm font-medium text-gray-700">
          Certificate Expiry:
        </p>
        <p className="text-sm text-red-600">
          Rolling-stock: {train.rollingStockExpiry}
        </p>
        <p className="text-sm text-red-600">
          Signalling: {train.signallingExpiry}
        </p>
        <p className="text-sm text-red-600">
          Telecom: {train.telecomExpiry}
        </p>
      </div>
    </div>
  );
}

// ---------------- Train Table Component ----------------
function TrainTable({ trains, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto bg-white rounded-2xl shadow-md">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100 text-gray-700 text-sm">
            <th className="p-3">Train ID</th>
            <th className="p-3">Mileage</th>
            <th className="p-3">Branding Hours</th>
            <th className="p-3">FOB Status</th>
            <th className="p-3">Rolling-stock Expiry</th>
            <th className="p-3">Signalling Expiry</th>
            <th className="p-3">Telecom Expiry</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {trains.map((train, index) => (
            <tr key={train.trainId ?? index} className="border-t text-sm">
              <td className="p-3">{train.trainId}</td>
              <td className="p-3">{train.mileage} km</td>
              <td className="p-3">{train.brandingHours}h</td>
              <td
                className={`p-3 font-semibold ${
                  train.fobStatus === "Active"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {train.fobStatus}
              </td>
              <td className="p-3 text-red-600">{train.rollingStockExpiry}</td>
              <td className="p-3 text-red-600">{train.signallingExpiry}</td>
              <td className="p-3 text-red-600">{train.telecomExpiry}</td>
              <td className="p-3 flex gap-3">
                <button
                  onClick={() => onEdit(train)}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(train.trainId)}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------- Main Page ----------------
export default function TrainManager() {
  const [trains, setTrains] = useState([]);
  const [formData, setFormData] = useState({
    trainId: "",
    mileage: "",
    brandingHours: "",
    rollingStockExpiry: "",
    signallingExpiry: "",
    telecomExpiry: "",
    fobStatus: "",
  });
  const [errors, setErrors] = useState({});
  const [viewMode, setViewMode] = useState("cards");

  const [editingTrain, setEditingTrain] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // ---------------- Load trains from backend on mount ----------------
  useEffect(() => {
    async function fetchTrains() {
      try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error(`Failed to fetch trains (${res.status})`);
        const data = await res.json();
        setTrains(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching trains:", err);
        setTrains([]);
      }
    }
    fetchTrains();
  }, []);

  // ---------------- Helpers & Validation ----------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = (data) => {
    const newErrors = {};
    const requiredFields = [
      "trainId",
      "mileage",
      "brandingHours",
      "rollingStockExpiry",
      "signallingExpiry",
      "telecomExpiry",
      "fobStatus",
    ];
    requiredFields.forEach((f) => {
      if (!data[f] && data[f] !== 0) newErrors[f] = "This field is required";
    });
    return newErrors;
  };

  // ---------------- Create ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(formData);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    // duplicate check (client-side)
    if (trains.some((t) => t.trainId === formData.trainId)) {
      setErrors({ trainId: "trainId already exists" });
      return;
    }

    // prepare payload with numeric conversion
    const payload = {
      ...formData,
      mileage: Number(formData.mileage),
      brandingHours: Number(formData.brandingHours),
    };

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Create failed: ${res.status} ${text}`);
      }

      const created = await res.json();
      // backend returns the created object (or echo). Use it, otherwise fallback to payload.
      setTrains((p) => [...p, created || payload]);

      setFormData({
        trainId: "",
        mileage: "",
        brandingHours: "",
        rollingStockExpiry: "",
        signallingExpiry: "",
        telecomExpiry: "",
        fobStatus: "",
      });
    } catch (err) {
      console.error(err);
      alert("Failed to add train — check console for details.");
    }
  };

  // ---------------- Edit ----------------
  const handleEdit = (train) => {
    setEditingTrain(train);
    // Create a shallow copy so editing doesn't immediately change display until saved
    setEditFormData({
      trainId: train.trainId,
      mileage: train.mileage,
      brandingHours: train.brandingHours,
      rollingStockExpiry: train.rollingStockExpiry,
      signallingExpiry: train.signallingExpiry,
      telecomExpiry: train.telecomExpiry,
      fobStatus: train.fobStatus,
      // keep any other fields if present
      ...train,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((p) => ({ ...p, [name]: value }));
  };

  const handleCancelEdit = () => {
    setEditingTrain(null);
    setEditFormData({});
  };

  const handleSaveEdit = async () => {
    // client-side required check
    const required = [
      "trainId",
      "mileage",
      "brandingHours",
      "rollingStockExpiry",
      "signallingExpiry",
      "telecomExpiry",
      "fobStatus",
    ];
    for (const k of required) {
      if (!editFormData[k] && editFormData[k] !== 0) {
        alert(`Please fill ${k} before saving.`);
        return;
      }
    }

    const payload = {
      ...editFormData,
      mileage: Number(editFormData.mileage),
      brandingHours: Number(editFormData.brandingHours),
    };

    try {
      // backend expects trainId in the URL (based on server.js you used)
      const id = encodeURIComponent(editingTrain.trainId);
      const res = await fetch(`${API_BASE}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Update failed: ${res.status} ${text}`);
      }

      const updated = await res.json();

      setTrains((prev) =>
        prev.map((t) =>
          t.trainId === (updated.trainId ?? editingTrain.trainId) ? updated : t
        )
      );

      handleCancelEdit();
    } catch (err) {
      console.error("Error updating train:", err);
      alert("Failed to update train — check console for details.");
    }
  };

  // ---------------- Delete ----------------
  const handleDelete = async (trainId) => {
    if (!window.confirm(`Delete train ${trainId}? This cannot be undone.`)) return;
    try {
      const id = encodeURIComponent(trainId);
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Delete failed: ${res.status} ${text}`);
      }
      setTrains((prev) => prev.filter((t) => t.trainId !== trainId));
    } catch (err) {
      console.error("Failed to delete train:", err);
      alert("Failed to delete train — check console.");
    }
  };

  // ---------------- JSX ----------------
  return (
    <div className="bg-[#FAF7F3] min-h-screen p-8">
      {/* ---------------- Form Section ---------------- */}
      <div className="bg-white shadow-lg rounded-3xl p-8 max-w-4xl mx-auto mb-12">
        <h1 className="text-2xl font-bold mb-4 text-[#3B2E2A]">
          Add New Train Data
        </h1>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* Train ID */}
          <div>
            <label className="block text-sm font-medium mb-1">Train ID</label>
            <input
              type="text"
              name="trainId"
              placeholder="e.g., T001"
              value={formData.trainId}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#4B3227] ${
                errors.trainId ? "border-red-500" : "border-[#D5CCC2]"
              }`}
            />
            {errors.trainId && (
              <p className="text-red-500 text-sm">{errors.trainId}</p>
            )}
          </div>

          {/* Mileage */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Mileage (km)
            </label>
            <input
              type="number"
              name="mileage"
              placeholder="Enter mileage"
              value={formData.mileage}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#4B3227] ${
                errors.mileage ? "border-red-500" : "border-[#D5CCC2]"
              }`}
            />
            {errors.mileage && (
              <p className="text-red-500 text-sm">{errors.mileage}</p>
            )}
          </div>

          {/* Branding Hours */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Branding Hours
            </label>
            <input
              type="number"
              name="brandingHours"
              placeholder="Enter branding hours"
              value={formData.brandingHours}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#4B3227] ${
                errors.brandingHours ? "border-red-500" : "border-[#D5CCC2]"
              }`}
            />
            {errors.brandingHours && (
              <p className="text-red-500 text-sm">{errors.brandingHours}</p>
            )}
          </div>

          {/* Rolling-stock Expiry */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Rolling-stock Certificate Expiry
            </label>
            <input
              type="date"
              name="rollingStockExpiry"
              value={formData.rollingStockExpiry}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#4B3227] ${
                errors.rollingStockExpiry
                  ? "border-red-500"
                  : "border-[#D5CCC2]"
              }`}
            />
            {errors.rollingStockExpiry && (
              <p className="text-red-500 text-sm">
                {errors.rollingStockExpiry}
              </p>
            )}
          </div>

          {/* Signalling Expiry */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Signalling Certificate Expiry
            </label>
            <input
              type="date"
              name="signallingExpiry"
              value={formData.signallingExpiry}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#4B3227] ${
                errors.signallingExpiry
                  ? "border-red-500"
                  : "border-[#D5CCC2]"
              }`}
            />
            {errors.signallingExpiry && (
              <p className="text-red-500 text-sm">{errors.signallingExpiry}</p>
            )}
          </div>

          {/* Telecom Expiry */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Telecom Certificate Expiry
            </label>
            <input
              type="date"
              name="telecomExpiry"
              value={formData.telecomExpiry}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#4B3227] ${
                errors.telecomExpiry ? "border-red-500" : "border-[#D5CCC2]"
              }`}
            />
            {errors.telecomExpiry && (
              <p className="text-red-500 text-sm">{errors.telecomExpiry}</p>
            )}
          </div>

          {/* FOB Cards Status */}
          <div>
            <label className="block text-sm font-medium mb-1">
              FOB Cards Status
            </label>
            <select
              name="fobStatus"
              value={formData.fobStatus}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-[#4B3227] ${
                errors.fobStatus ? "border-red-500" : "border-[#D5CCC2]"
              }`}
            >
              <option value="">Select status</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Pending">Pending</option>
            </select>
            {errors.fobStatus && (
              <p className="text-red-500 text-sm">{errors.fobStatus}</p>
            )}
          </div>

          {/* Submit */}
          <div className="col-span-2 flex justify-center mt-6">
            <button
              type="submit"
              className="bg-[#4B3227] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#3a251d] transition"
            >
              Submit Train Data
            </button>
          </div>
        </form>
      </div>

      {/* ---------------- Fleet Management Section ---------------- */}
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#3B2E2A]">Fleet Management</h1>
            <p className="text-gray-600">Monitor and manage your train fleet operations</p>
          </div>
          <div className="flex items-center bg-white rounded-full shadow-md">
            <button
              onClick={() => setViewMode("cards")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${viewMode === "cards" ? "bg-[#4B3227] text-white" : "text-gray-600"}`}
            >
              <LayoutGrid size={16} /> Cards
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${viewMode === "table" ? "bg-[#4B3227] text-white" : "text-gray-600"}`}
            >
              <Table size={16} /> Table
            </button>
          </div>
        </div>

        {viewMode === "cards" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
            {trains.map((train, index) => (
              <TrainCard key={train.trainId ?? index} train={train} onEdit={handleEdit} />
            ))}
          </div>
        ) : (
          <TrainTable trains={trains} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>

      {/* ---------------- Edit Modal ---------------- */}
      {editingTrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-2xl">
            <h2 className="text-xl font-bold mb-4">
              Edit Train {editingTrain.trainId}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Train ID (locked) */}
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Train ID (locked)
                </label>
                <input
                  type="text"
                  name="trainId"
                  value={editFormData.trainId || ""}
                  disabled
                  className="w-full border rounded-lg px-3 py-2 bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Mileage (km)</label>
                <input
                  type="number"
                  name="mileage"
                  value={editFormData.mileage ?? ""}
                  onChange={handleEditChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Branding Hours</label>
                <input
                  type="number"
                  name="brandingHours"
                  value={editFormData.brandingHours ?? ""}
                  onChange={handleEditChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">FOB Cards Status</label>
                <select
                  name="fobStatus"
                  value={editFormData.fobStatus ?? ""}
                  onChange={handleEditChange}
                  className="w-full border rounded-lg px-3 py-2 bg-white"
                >
                  <option value="">Select status</option>
                  <option value="Active">Active</option>
                  <option value="Expired">Expired</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Rolling-stock Certificate Expiry</label>
                <input
                  type="date"
                  name="rollingStockExpiry"
                  value={editFormData.rollingStockExpiry ?? ""}
                  onChange={handleEditChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Signalling Certificate Expiry</label>
                <input
                  type="date"
                  name="signallingExpiry"
                  value={editFormData.signallingExpiry ?? ""}
                  onChange={handleEditChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Telecom Certificate Expiry</label>
                <input
                  type="date"
                  name="telecomExpiry"
                  value={editFormData.telecomExpiry ?? ""}
                  onChange={handleEditChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={handleCancelEdit} className="px-4 py-2 rounded-lg bg-gray-200">Cancel</button>
              <button onClick={handleSaveEdit} className="px-4 py-2 rounded-lg bg-[#4B3227] text-white">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
