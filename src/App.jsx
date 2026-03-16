import React, { useState } from 'react';
import './App.css';
import Header from './components/Header';
import Stepper from './components/Stepper';
import UploadPage from './components/UploadPage';
import PreviewPage from './components/PreviewPage';
import CleanPage from './components/CleanPage';
import DownloadPage from './components/DownloadPage';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [selectedOps, setSelectedOps] = useState([]);

  function handleFileLoaded({ file, data }) {
    setUploadedFile(file);
    setParsedData(data);
    setCurrentStep(2);
    console.log('File loaded:', file.name, '| Rows:', data.length - 1, '| Cols:', data[0].length);
  }

  function handleUploadDifferent() {
    setUploadedFile(null);
    setParsedData(null);
    setCurrentStep(1);
  }

  function handleStartCleaning() {
    setCurrentStep(3);
  }

  function handleBackToPreview() {
    setCurrentStep(2);
  }

  function handleApplyCleaning(ops) {
    setSelectedOps(ops);
    console.log('Applying cleaning operations:', ops);
    setCurrentStep(4);
  }

  function handleStartOver() {
    setUploadedFile(null);
    setParsedData(null);
    setSelectedOps([]);
    setCurrentStep(1);
  }

  return (
    <>
      <Header />
      <Stepper activeStep={currentStep} />
      {currentStep === 1 && <UploadPage onFileLoaded={handleFileLoaded} />}
      {currentStep === 2 && parsedData && (
        <PreviewPage
          file={uploadedFile}
          data={parsedData}
          onUploadDifferent={handleUploadDifferent}
          onStartCleaning={handleStartCleaning}
        />
      )}
      {currentStep === 3 && parsedData && (
        <CleanPage
          data={parsedData}
          onBackToPreview={handleBackToPreview}
          onApplyCleaning={handleApplyCleaning}
        />
      )}
      {currentStep === 4 && parsedData && (
        <DownloadPage
          file={uploadedFile}
          data={parsedData}
          selectedOps={selectedOps}
          onStartOver={handleStartOver}
        />
      )}
    </>
  );
}

export default App;
