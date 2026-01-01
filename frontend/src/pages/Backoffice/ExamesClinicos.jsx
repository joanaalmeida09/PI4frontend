import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilePdf, FaImage, FaCheckCircle, FaTrash } from 'react-icons/fa';
import '../../styles/examesClinicos.css';

const ExamesClinicos = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  // Mock data for demonstration
  const [files, setFiles] = useState([]);

  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const newFile = e.target.files[0];
    if (newFile) {
      // Add new file to list with mock data
      const fileType = newFile.type.includes('pdf') ? 'pdf' : 'image';
      setFiles([...files, {
        id: Date.now(),
        name: newFile.name,
        size: '60KB of 120KB', // Mock size
        type: fileType,
        status: 'Concluído'
      }]);
    }
    // Reset input
    e.target.value = null;
  };

  const handleDelete = (id) => {
    setFiles(files.filter(file => file.id !== id));
  };

  return (
    <div className="ec-container">
      {/* Banner Superior */}
      <div className="ec-banner">
        <button className="ec-btn-voltar" onClick={() => navigate('/backoffice/pacientes')}>
          <FaChevronLeft />
        </button>
      </div>

      {/* Card Principal */}
      <div className="ec-form-card">
        {/* Header do Card */}
        <div className="ec-card-header">
          <div className="ec-avatar-placeholder"></div>
          <div className="ec-tabs-container">
            <div className="ec-tab">Exames Clínicos</div>
            <div className="ec-passos-info">
              <span>passos 5/9</span>
              <div className="ec-buttons-group">
                <button type="button" className="ec-btn-anterior" onClick={() => navigate('/backoffice/pacientes/criar/historico-medico')}>
                  <FaChevronLeft style={{ marginRight: '8px' }} /> Anterior
                </button>
                <button type="button" className="ec-btn-proximo" onClick={() => navigate('/backoffice/pacientes/criar/habitos')}>
                  Próximo <FaChevronRight style={{ marginLeft: '8px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="ec-content">
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
          />

          {files.length > 0 && (
            <div className="ec-header-actions">
              <button className="ec-btn-anexar" onClick={handleAttachClick}>
                Anexar Ficheiro
              </button>
            </div>
          )}

          {files.length === 0 ? (
            <div className="ec-empty-state">
              <button className="ec-btn-anexar" onClick={handleAttachClick} style={{ marginBottom: '20px' }}>
                Anexar Ficheiro
              </button>
              <p>Sem registo de exames clínicos anexados</p>
            </div>
          ) : (
            <div className="ec-files-list">
              {files.map((file) => (
                <div key={file.id} className="ec-file-item">
                  {file.type === 'pdf' ? (
                    <FaFilePdf className="ec-file-icon-pdf" />
                  ) : (
                    <FaImage className="ec-file-icon-img" />
                  )}
                  
                  <div className="ec-file-details">
                    <span className="ec-file-name">{file.name}</span>
                    <div className="ec-file-meta">
                      <span>{file.size}</span>
                      <span className="ec-status-concluido">
                        <FaCheckCircle /> {file.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="ec-actions" onClick={() => handleDelete(file.id)}>
                    <FaTrash />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamesClinicos;
