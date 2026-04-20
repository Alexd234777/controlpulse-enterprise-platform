import { useEffect, useState } from "react";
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

  const handleStatusUpdate = async (issueId, status) => {
    try {
      await api.patch(`/issues/${issueId}/status?status=${status}`);
      await loadIssues();

      if (selectedDatasetId) {
        await loadDatasetDetails(selectedDatasetId);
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
            <h2>Records</h2>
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
                  {records.length === 0 ? (
                    <tr>
                      <td colSpan="6">No records found.</td>
                    </tr>
                  ) : (
                    records.map((record) => (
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
            <h2>Issues</h2>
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
                  {issues.length === 0 ? (
                    <tr>
                      <td colSpan="7">No issues found.</td>
                    </tr>
                  ) : (
                    issues.map((issue) => (
                      <tr key={issue.id}>
                        <td>{issue.id}</td>
                        <td>{issue.title}</td>
                        <td>{issue.severity}</td>
                        <td>{issue.status}</td>
                        <td>{issue.sourceDatasetId || "-"}</td>
                        <td>{issue.sourceReferenceId || "-"}</td>
                        <td>
                          <div className="status-actions">
                            <button onClick={() => handleStatusUpdate(issue.id, "OPEN")}>
                              Open
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(issue.id, "IN_PROGRESS")}
                            >
                              In Progress
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(issue.id, "RESOLVED")}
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
        </main>
      </div>
    </div>
  );
}

export default App;
