import axios from 'axios';

// Base origin of the backend server (without trailing /api)
const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5050';

// Upload a new video resume
const uploadVideoResume = async (file, userId, onUploadProgress) => {
  const formData = new FormData();
  formData.append('video', file);
  if (userId) formData.append('userId', userId);

  const response = await axios.post(`${API_BASE}/api/videos/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    onUploadProgress
  });

  return response.data;
};

// Get the latest video resume record for a given user
const getVideoResume = async (userId) => {
  const response = await axios.get(`${API_BASE}/api/videos/user/${userId}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });
  return response.data;
};

// Delete a video resume by id
const deleteVideoResume = async (videoId) => {
  const response = await axios.delete(`${API_BASE}/api/videos/${videoId}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });
  return response.data;
};

// Build the stream URL for a given video id
const getStreamUrl = (videoId) => `${API_BASE}/api/videos/${videoId}/stream`;

export default {
  uploadVideoResume,
  getVideoResume,
  deleteVideoResume,
  getStreamUrl,
};
