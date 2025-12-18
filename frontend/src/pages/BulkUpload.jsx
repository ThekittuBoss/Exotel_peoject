import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { leadService } from '../api/services/leadService';

const BulkUpload = () => {
  const navigate = useNavigate();
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      setUploadFile(file);
    } else {
      alert('Please select a valid CSV file');
      e.target.value = '';
    }
  };

  const handleBulkUpload = async () => {
    if (!uploadFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);

      const response = await leadService.bulkUpload(formData);
      setUploadResults(response);
      setUploadFile(null);
      // Reset file input
      document.getElementById('csvFile').value = '';
    } catch (error) {
      console.error('Bulk upload failed:', error);
      alert('Bulk upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = 'first_name,last_name,email,phone,address,program,location,stage,sub_stage,next_followup_date,notes,is_active,source\nJohn,Doe,john@example.com,+1234567890,123 Main St,Program 1,Location 1,New,Initial Contact,2024-01-15,Interested in course,true,Website\nJane,Smith,jane@example.com,+0987654321,456 Oak Ave,Program 2,Location 2,Contacted,Follow-up Call,,High potential lead,true,Referral';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_leads.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="page-title mb-0">Bulk Upload Leads</h1>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Upload CSV File</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <label htmlFor="csvFile" className="form-label">Select CSV File</label>
                <input
                  type="file"
                  className="form-control"
                  id="csvFile"
                  accept=".csv"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
                <div className="form-text">
                  Upload a CSV file with lead information. Download the sample file to see the required format.
                </div>
              </div>

              {uploadResults && (
                <div className="mb-3">
                  <h6>Upload Results:</h6>
                  <div className="alert alert-info">
                    <p className="mb-1"><strong>Successful:</strong> {uploadResults.success_count || 0} leads</p>
                    <p className="mb-1"><strong>Failed:</strong> {uploadResults.error_count || 0} leads</p>
                    {uploadResults.success_count > 0 && (
                      <p className="mb-1">
                        <button
                          className="btn btn-link p-0 text-decoration-none"
                          onClick={() => navigate(`/leads?upload_batch=${uploadResults.upload_id}`)}
                        >
                          <i className="bi bi-eye me-1"></i>View Uploaded Leads
                        </button>
                      </p>
                    )}
                    {uploadResults.errors && uploadResults.errors.length > 0 && (
                      <div>
                        <strong>Errors:</strong>
                        <ul className="mb-0 mt-2">
                          {uploadResults.errors.slice(0, 5).map((error, index) => (
                            <li key={index} className="small">{error}</li>
                          ))}
                        </ul>
                        {uploadResults.errors.length > 5 && (
                          <p className="small mb-0">...and {uploadResults.errors.length - 5} more errors</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-primary"
                  onClick={downloadSampleCSV}
                  disabled={uploading}
                >
                  <i className="bi bi-download me-2"></i>Download Sample CSV
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleBulkUpload}
                  disabled={!uploadFile || uploading}
                >
                  {uploading ? (
                    <>
                      <LoadingSpinner size="sm" className="me-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-upload me-2"></i>Upload Leads
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkUpload;
