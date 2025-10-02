import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Avatar,
  Typography,
  Box,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  TablePagination,
  Tooltip,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import {
  PlayCircleOutline as PlayIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';

const VideoResumeList = () => {
  const [videoResumes, setVideoResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [total, setTotal] = useState(0);

  const API_BASE = 'http://localhost:5050';

  const fetchVideoResumes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/api/admin/video-resumes`, {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          status: statusFilter === 'all' ? undefined : statusFilter,
          search: searchTerm || undefined,
          sort: sortBy
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      setVideoResumes(response.data.data || response.data);
      setTotal(response.data.pagination?.total || response.data.length || 0);
    } catch (error) {
      console.error('Error fetching video resumes:', error);
      // Handle error (e.g., show error message)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideoResumes();
  }, [page, rowsPerPage, statusFilter, sortBy, searchTerm]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleSortChange = (event) => {
    setSortBy(event.target.value);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(
        `${API_BASE}/api/admin/video-resumes/${id}/status`,
        { status: 'approved' },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      fetchVideoResumes();
    } catch (error) {
      console.error('Error approving video resume:', error);
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.put(
        `${API_BASE}/api/admin/video-resumes/${id}/status`,
        { 
          status: 'rejected',
          rejectionReason: rejectionReason
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setDialogOpen(false);
      setRejectionReason('');
      fetchVideoResumes();
    } catch (error) {
      console.error('Error rejecting video resume:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this video resume?')) {
      try {
        await axios.delete(`${API_BASE}/api/admin/video-resumes/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        fetchVideoResumes();
      } catch (error) {
        console.error('Error deleting video resume:', error);
      }
    }
  };

  const handleStatusUpdate = async (id, status, reason = '') => {
    try {
      await axios.put(
        `${API_BASE}/api/admin/video-resumes/${id}/status`,
        { status, rejectionReason: reason },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
      );
      fetchVideoResumes();
      setDialogOpen(false);
    } catch (error) {
      console.error('Error updating video status:', error);
    }
  };

  const handleRejectClick = (video) => {
    setSelectedVideo(video);
    setRejectionReason('');
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedVideo(null);
  };

  const handleRejectConfirm = () => {
    if (selectedVideo) {
      handleStatusUpdate(selectedVideo._id, 'rejected', rejectionReason);
    }
  };

  const filteredVideos = videoResumes.filter(video => {
    const matchesSearch = video.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedVideos = [...filteredVideos].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'duration') return b.duration - a.duration;
    return 0;
  });

  const paginatedVideos = sortedVideos.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getStatusChip = (status) => {
    const statusMap = {
      pending: { label: 'Pending', color: 'warning' },
      approved: { label: 'Approved', color: 'success' },
      rejected: { label: 'Rejected', color: 'error' }
    };
    
    const { label, color } = statusMap[status] || { label: 'Unknown', color: 'default' };
    return <Chip label={label} color={color} size="small" />;
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" mb={3} flexWrap="wrap" gap={2}>
        <TextField
          size="small"
          placeholder="Search by name or email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
          }}
          sx={{ minWidth: 250 }}
        />
        
        <Box display="flex" gap={2}>
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="all">All Statuses</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
          </TextField>
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={handleSortChange}
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>
      
      <Paper sx={{ width: '100%', overflow: 'hidden', mb: 2 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : videoResumes.length === 0 ? (
          <Box p={4} textAlign="center">
            <Typography variant="body1" color="textSecondary">
              No video resumes found
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {videoResumes.map((video) => (
                  <TableRow hover key={video._id}>
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <Avatar 
                          src={video.user?.profileImage} 
                          alt={video.user?.name}
                          sx={{ width: 40, height: 40, mr: 2 }}
                        >
                          {video.user?.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {video.user?.name || 'Unknown User'}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            {video.user?.email || 'No email'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <Chip
                          label={video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                          color={
                            video.status === 'approved'
                              ? 'success'
                              : video.status === 'rejected'
                              ? 'error'
                              : 'default'
                          }
                          size="small"
                          variant="outlined"
                        />
                        {video.rejectionReason && (
                          <Tooltip title={`Rejection Reason: ${video.rejectionReason}`} arrow>
                            <IconButton size="small" sx={{ ml: 1 }}>
                              <InfoIcon color="error" fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {video.duration ? 
                        new Date(video.duration * 1000).toISOString().substr(11, 8) : 
                        'N/A'}
                    </TableCell>
                    <TableCell>
                      {formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end">
                        <Tooltip title="Preview">
                          <IconButton 
                            onClick={() => setSelectedVideo(video)}
                            size="small"
                            sx={{ mr: 1 }}
                          >
                            <PlayIcon color="primary" />
                          </IconButton>
                        </Tooltip>
                        
                        {video.status !== 'approved' && (
                          <Tooltip title="Approve">
                            <IconButton 
                              onClick={() => handleApprove(video._id)} 
                              size="small"
                              sx={{ mr: 1 }}
                            >
                              <ApproveIcon color="success" />
                            </IconButton>
                          </Tooltip>
                        )}
                        
                        {video.status !== 'rejected' && (
                          <Tooltip title="Reject">
                            <IconButton 
                              onClick={() => {
                                setSelectedVideo(video);
                                setDialogOpen(true);
                              }} 
                              size="small"
                              sx={{ mr: 1 }}
                            >
                              <RejectIcon color="error" />
                            </IconButton>
                          </Tooltip>
                        )}
                        
                        <Tooltip title="Delete">
                          <IconButton 
                            onClick={() => handleDelete(video._id)}
                            size="small"
                          >
                            <DeleteIcon color="error" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={total}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>

    {/* Rejection Reason Dialog */}
    <Dialog 
      open={dialogOpen} 
      onClose={() => setDialogOpen(false)}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Reject Video Resume</DialogTitle>
      <DialogContent>
        <Typography variant="body1" gutterBottom>
          Please provide a reason for rejecting this video resume:
        </Typography>
        <TextField
          autoFocus
          margin="dense"
          label="Rejection Reason"
          fullWidth
          multiline
          rows={4}
          variant="outlined"
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
        <Button 
          onClick={() => selectedVideo && handleReject(selectedVideo._id)} 
          color="error"
          variant="contained"
          disabled={!rejectionReason.trim()}
        >
          Confirm Rejection
        </Button>
      </DialogActions>
    </Dialog>

    {/* Preview Dialog */}
    <Dialog
      open={Boolean(selectedVideo)}
      onClose={() => setSelectedVideo(null)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Preview Video Resume</DialogTitle>
      <DialogContent dividers>
        {selectedVideo && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              {selectedVideo.user?.name} • {selectedVideo.user?.email}
            </Typography>
            <video
              controls
              src={`${API_BASE}/api/videos/${selectedVideo._id}/stream`}
              style={{ width: '100%', borderRadius: 4 }}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setSelectedVideo(null)}>Close</Button>
      </DialogActions>
    </Dialog>
  </Box>
);
};

export default VideoResumeList;
