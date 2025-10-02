import React, { useState, useRef } from 'react';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Paper,
  IconButton,
  Alert
} from '@mui/material';
import { CloudUpload, PlayArrow, Delete } from '@mui/icons-material';
import axios from 'axios';

const VideoResumeUpload = ({ userId, onUploadSuccess, maxSizeMB = 50, maxDuration = 180 }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setError('');

    // Validate file type
    if (!selectedFile?.type.startsWith('video/')) {
      setError('Please upload a valid video file');
      return;
    }

    // Validate file size (default 50MB)
    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setError(`File size should be less than ${maxSizeMB}MB`);
      return;
    }

    // Create preview URL
    const videoURL = URL.createObjectURL(selectedFile);
    const video = document.createElement('video');
    
    video.onloadedmetadata = () => {
      // Validate video duration (default 3 minutes)
      if (video.duration > maxDuration) {
        setError(`Video should be shorter than ${maxDuration / 60} minutes`);
        URL.revokeObjectURL(videoURL);
        return;
      }
      
      setFile(selectedFile);
      setPreview(videoURL);
    };
    
    video.src = videoURL;
  };

  const handleUpload = async () => {
    if (!file) return;
    setSuccess('');

    const formData = new FormData();
    formData.append('video', file);
    if (userId) formData.append('userId', userId);

    try {
      setIsUploading(true);
      setError('');
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to upload a video resume.');
        setIsUploading(false);
        return;
      }
      
      const response = await axios.post('http://localhost:5050/api/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      });

      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }
      setSuccess('Video resume uploaded successfully.');
      // clear selection
      handleRemove();
      
    } catch (err) {
      const status = err.response?.status;
      const serverMessage = err.response?.data?.message || err.message;
      setError(`Upload failed${status ? ` (HTTP ${status})` : ''}: ${serverMessage}`);
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  const handleRemove = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setFile(null);
    setPreview('');
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3, maxWidth: 600, margin: '0 auto' }}>
      <Typography variant="h6" gutterBottom>
        Upload Video Resume
      </Typography>
      
      <input
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        ref={fileInputRef}
        style={{ display: 'none' }}
        id="video-upload"
      />
      
      <label htmlFor="video-upload">
        <Button
          variant="outlined"
          component="span"
          startIcon={<CloudUpload />}
          disabled={isUploading}
          fullWidth
          sx={{ mb: 2 }}
        >
          {file ? 'Change Video' : 'Select Video'}
        </Button>
      </label>

      {preview && (
        <Box sx={{ mb: 2, position: 'relative' }}>
          <video
            ref={videoRef}
            src={preview}
            controls
            style={{ width: '100%', borderRadius: '4px' }}
          />
          <IconButton
            onClick={handleRemove}
            color="error"
            sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.5)' }}
          >
            <Delete />
          </IconButton>
        </Box>
      )}

      {isUploading && (
        <Box sx={{ width: '100%', mb: 2 }}>
          <CircularProgress variant="determinate" value={progress} />
          <Typography variant="body2" color="text.secondary">
            Uploading: {progress}%
          </Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Button
        variant="contained"
        color="primary"
        onClick={handleUpload}
        disabled={!file || isUploading}
        fullWidth
        startIcon={isUploading ? <CircularProgress size={20} color="inherit" /> : <PlayArrow />}
      >
        {isUploading ? 'Uploading...' : 'Upload Video Resume'}
      </Button>
      
      <Typography variant="caption" display="block" sx={{ mt: 1, textAlign: 'center' }}>
        Max file size: {maxSizeMB}MB • Max duration: {maxDuration / 60} minutes
      </Typography>
    </Paper>
  );
};

export default VideoResumeUpload;
