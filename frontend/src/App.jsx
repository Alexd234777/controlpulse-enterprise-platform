import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import api from "./api";
import "./App.css";

function App() {
  const [datasets, setDatasets] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState(null);
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [uploadName, setUploadName] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [issueStatusFilter, setIssueStatusFilter] = useState("ALL");
  const [issueSearch, setIssueSearch] = useState("");
  const [showOnlyDatasetIssues, setShowOnlyDatasetIssues] = useState(true);
  const [showOnlyFlaggedRecords, setShowOnlyFlaggedRecords] = useState(false);

  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  const pieColors = ["#f59e0b", "#10b981"];

  const loadDatasets = async () => {
    try {
      const res = await api.get("/datasets");
      setDatasets(res.data);

      if (res.data.length > 0 && !selectedDatasetId) {
        setSelectedDatasetId(res.data[0].id);
      }
    } catch (error) {
      console.error("Failed to load datasets", error);
      setMessage("Failed to load datasets.");
    }
  };

  const loadIssues = async () => {
    try {
      const res = await api.get("/issues");
      setIssues(res.data);
    } catch (error) {
      console.error("Failed to load issues", error);
      setMessage("Failed to load issues.");
    }
  };

  const loadDatasetDetails = async (datasetId) => {
    if (!datasetId) return;

    try {
      setLoading(true);

      const [summaryRes, recordsRes] = await Promise.all([
        api.get(`/datasets/${datasetId}/summary`),
        api.get(`/datasets/${datasetId}/records`),
      ]);

      setSummary(summaryRes.data);
      setRecords(recordsRes.data);
    } catch (error) {
      console.error("Failed to load dataset details", error);
      setMessage("Failed to load dataset details.");
    } finally {
      setLoading(false);
    }
  };

  const loadAuditLogs = async (issueId) => {
    if (!issueId) {
      setAuditLogs([]);
      return;
    }

    try {
      const res = await api.get(`/audit-logs/issue/${issueId}`);
      setAuditLogs(res.data);
    } catch (error) {
      console.error("Failed to load audit logs", error);
      setMessage("Failed to load audit logs.");
    }
  };

  const handleGenerateIssues = async () => {
    if (!selectedDatasetId) return;

    try {
      setMessage("");
      const res = await api.post(`/datasets/${selectedDatasetId}/generate-issues`);

      await loadDatasetDetails(selectedDatasetId);
      await loadIssues();

      if (res.data.length === 0) {
        setMessage("No new issues generated. Flagged records already have issues.");
      } else {
        setMessage(`${res.data.length} new issue(s) generated successfully.`);
      }
    } catch (error) {
      console.error("Failed to generate issues", error);
      setMessage("Failed to generate issues.");
    }
  };

  const handleStatusUpdate = async (event, issueId, status) => {
    event.stopPropagation();

    try {
      await api.patch(`/issues/${issueId}/status?status=${status}`);
      await loadIssues();

      if (selectedDatasetId) {
        await loadDatasetDetails(selectedDatasetId);
      }

      if (selectedIssueId === issueId) {
        await loadAuditLogs(issueId);
      }

      setMessage(`Issue updated to ${status}.`);
    } catch (error) {
      console.error("Failed to update issue status", error);
      setMessage("Failed to update issue status.");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!uploadName.trim()) {
      setMessage("Please enter a dataset name.");
      return;
    }

    if (!uploadFile) {
      setMessage("Please choose a CSV file.");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("name", uploadName);
      formData.append("file", uploadFile);

      const res = await api.post("/datasets/upload", formData);

      await loadDatasets();
      await loadIssues();

      setSelectedDatasetId(res.data.id);
      setUploadName("");
      setUploadFile(null);
      setMessage("Dataset uploaded successfully.");
    } catch (error) {
      console.error("Failed to upload dataset", error);
      setMessage("Failed to upload dataset.");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    loadDatasets();
    loadIssues();
  }, []);

  useEffect(() => {
    if (selectedDatasetId) {
      loadDatasetDetails(selectedDatasetId);
    }
  }, [selectedDatasetId]);

  useEffect(() => {
    if (selectedIssueId) {
      loadAuditLogs(selectedIssueId);
    } else {
      setAuditLogs([]);
    }
  }, [selectedIssueId]);

  const filteredRecords = useMemo(() => {
    if (!showOnlyFlaggedRecords) return records;
    return records.filter((record) => record.flagged);
  }, [records, showOnlyFlaggedRecords]);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesDataset =
        !showOnlyDatasetIssues ||
        !selectedDatasetId ||
        issue.sourceDatasetId === selectedDatasetId;

      const matchesStatus =
        issueStatusFilter === "ALL" || issue.status === issueStatusFilter;

      const search = issueSearch.trim().toLowerCase();
      const matchesSearch =
        search === "" ||
        issue.title?.toLowerCase().includes(search) ||
        issue.sourceReferenceId?.toLowerCase().includes(search);

      return matchesDataset && matchesStatus && matchesSearch;
    });
  }, [
    issues,
    selectedDatasetId,
    showOnlyDatasetIssues,
    issueStatusFilter,
    issueSearch,
  ]);

  const issueCounts = useMemo(() => {
    const baseIssues =
      showOnlyDatasetIssues && selectedDatasetId
        ? issues.filter((issue) => issue.sourceDatasetId === selectedDatasetId)
        : issues;

    return {
      total: baseIssues.length,
      open: baseIssues.filter((issue) => issue.status === "OPEN").length,
      inProgress: baseIssues.filter((issue) => issue.status === "IN_PROGRESS").length,
      resolved: baseIssues.filter((issue) => issue.status === "RESOLVED").length,
    };
  }, [issues, selectedDatasetId, showOnlyDatasetIssues]);

  const recordsPieData = useMemo(() => {
    if (!summary) return [];
    return [
      { name: "Flagged", value: summary.flaggedRecords },
      { name: "Clean", value: summary.cleanRecords },
    ];
  }, [summary]);

  const issuesBarData = useMemo(() => {
    return [
      { name: "Open", value: issueCounts.open },
      { name: "In Progress", value: issueCounts.inProgress },
      { name: "Resolved", value: issueCounts.resolved },
    ];
  }, [issueCounts]);

  const recordStatusData = useMemo(() => {
    const counts = records.reduce((acc, record) => {
      const key = record.status || "UNKNOWN";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [records]);

  return (
    <div className="app">
      <header className="header">
        <h1>ControlPulse Dashboard</h1>
        <p>Enterprise controls, record validation, and issue tracking</p>
      </header>

      <div className="layout">
        <aside className="sidebar card">
          <h2>Upload CSV</h2>

          <form className="upload-form" onSubmit={handleUpload}>
            <label>Dataset Name</label>
            <input
              type="text"
              value={uploadName}
              onChange={(e) => setUploadName(e.target.value)}
              placeholder="April Transactions Upload"
            />

            <label>CSV File</label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setUploadFile(e.target.files[0] || null)}
            />

            <button type="submit" disabled={uploading}>
              {uploading ? "Uploading..." : "Upload Dataset"}
            </button>
          </form>

          <hr />

          <h2>Datasets</h2>
          {datasets.length === 0 ? (
            <p>No datasets found.</p>
          ) : (
            <ul className="dataset-list">
              {datasets.map((dataset) => (
                <li key={dataset.id}>
                  <button
                    className={
                      selectedDatasetId === dataset.id
                        ? "dataset-button active"
                        : "dataset-button"
                    }
                    onClick={() => setSelectedDatasetId(dataset.id)}
                  >
                    <strong>{dataset.name}</strong>
                    <span>ID: {dataset.id}</span>
                    <span>{dataset.sourceType}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <main className="main">
          <section className="card">
            <div className="section-header">
              <h2>Dataset Summary</h2>
              <button onClick={handleGenerateIssues} disabled={!selectedDatasetId}>
                Generate Issues
              </button>
            </div>

            {message && <p className="message">{message}</p>}

            {loading ? (
              <p>Loading...</p>
            ) : summary ? (
              <div className="summary-grid">
                <div className="summary-card">
                  <span>Total Records</span>
                  <strong>{summary.totalRecords}</strong>
                </div>
                <div className="summary-card">
                  <span>Flagged Records</span>
                  <strong>{summary.flaggedRecords}</strong>
                </div>
                <div className="summary-card">
                  <span>Clean Records</span>
                  <strong>{summary.cleanRecords}</strong>
                </div>
                <div className="summary-card">
                  <span>Generated Issues</span>
                  <strong>{summary.generatedIssues}</strong>
                </div>
              </div>
            ) : (
              <p>Select a dataset.</p>
            )}
          </section>

          <section className="card">
            <div className="section-header">
              <h2>Charts</h2>
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h3>Flagged vs Clean Records</h3>
                {recordsPieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={recordsPieData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                        label
                      >
                        {recordsPieData.map((entry, index) => (
                          <Cell
                            key={`cell-${entry.name}`}
                            fill={pieColors[index % pieColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p>No chart data available.</p>
                )}
              </div>

              <div className="chart-card">
                <h3>Issue Status Breakdown</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={issuesBarData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" name="Issues" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card chart-card-wide">
                <h3>Record Status Distribution</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={recordStatusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" name="Records" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="section-header">
              <h2>Issue KPIs</h2>
            </div>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Total Issues</span>
                <strong>{issueCounts.total}</strong>
              </div>
              <div className="summary-card">
                <span>Open</span>
                <strong>{issueCounts.open}</strong>
              </div>
              <div className="summary-card">
                <span>In Progress</span>
                <strong>{issueCounts.inProgress}</strong>
              </div>
              <div className="summary-card">
                <span>Resolved</span>
                <strong>{issueCounts.resolved}</strong>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="section-header">
              <h2>Records</h2>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={showOnlyFlaggedRecords}
                  onChange={(e) => setShowOnlyFlaggedRecords(e.target.checked)}
                />
                Show only flagged
              </label>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Reference ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Flagged</th>
                    <th>Validation Message</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan="6">No records found.</td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.referenceId}</td>
                        <td>{record.amount}</td>
                        <td>{record.status}</td>
                        <td>{record.flagged ? "Yes" : "No"}</td>
                        <td>{record.validationMessage || "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <div className="section-header filter-header">
              <h2>Issues</h2>

              <div className="filters">
                <input
                  type="text"
                  placeholder="Search title or reference..."
                  value={issueSearch}
                  onChange={(e) => setIssueSearch(e.target.value)}
                />

                <select
                  value={issueStatusFilter}
                  onChange={(e) => setIssueStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={showOnlyDatasetIssues}
                    onChange={(e) => setShowOnlyDatasetIssues(e.target.checked)}
                  />
                  Selected dataset only
                </label>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Dataset ID</th>
                    <th>Reference ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.length === 0 ? (
                    <tr>
                      <td colSpan="7">No issues found.</td>
                    </tr>
                  ) : (
                    filteredIssues.map((issue) => (
                      <tr
                        key={issue.id}
                        className={selectedIssueId === issue.id ? "selected-row" : ""}
                        onClick={() => setSelectedIssueId(issue.id)}
                      >
                        <td>{issue.id}</td>
                        <td>{issue.title}</td>
                        <td>{issue.severity}</td>
                        <td>
                          <span className={`status-badge status-${issue.status}`}>
                            {issue.status}
                          </span>
                        </td>
                        <td>{issue.sourceDatasetId || "-"}</td>
                        <td>{issue.sourceReferenceId || "-"}</td>
                        <td>
                          <div className="status-actions">
                            <button
                              onClick={(event) =>
                                handleStatusUpdate(event, issue.id, "OPEN")
                              }
                            >
                              Open
                            </button>
                            <button
                              onClick={(event) =>
                                handleStatusUpdate(event, issue.id, "IN_PROGRESS")
                              }
                            >
                              In Progress
                            </button>
                            <button
                              onClick={(event) =>
                                handleStatusUpdate(event, issue.id, "RESOLVED")
                              }
                            >
                              Resolved
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <div className="section-header">
              <h2>Audit Log</h2>
              <span>{selectedIssueId ? `Issue ID: ${selectedIssueId}` : "Select an issue"}</span>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Action</th>
                    <th>Old Value</th>
                    <th>New Value</th>
                    <th>Changed At</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5">No audit logs found.</td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{log.id}</td>
                        <td>{log.actionType}</td>
                        <td>{log.oldValue}</td>
                        <td>{log.newValue}</td>
                        <td>{log.changedAt}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
