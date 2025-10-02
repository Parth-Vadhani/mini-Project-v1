import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { startOfMonth, endOfMonth } from 'date-fns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Divider,
  CardHeader,
  CircularProgress,
  Alert,
  Snackbar,
  useMediaQuery,
  useTheme,
  Tabs,
  Tab,
  Paper,
  Skeleton,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import VideoResumeList from '../components/videoResume/VideoResumeList';
import {
  Business as BusinessIcon,
  Person as PersonIcon,
  People as PeopleIcon,
  Work as WorkIcon,
  VideoLibrary as VideoLibraryIcon,
  BarChart as BarChartIcon,
  Notifications as NotificationsIcon,
  CheckCircle as CheckCircleIcon,
  Clear as ClearIcon,
  ExitToApp as ExitToAppIcon,
  Refresh as RefreshIcon,
  GetApp as DownloadIcon,
  Search as SearchIcon,
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  DateRange as DateRangeIcon,
  Category as CategoryIcon,
  LocationOn as LocationIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from '@mui/icons-material';

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `admin-tab-${index}`,
    'aria-controls': `admin-tabpanel-${index}`,
  };
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [tabValue, setTabValue] = useState(0);
  const [videoResumeCount, setVideoResumeCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date())
  });

  // State management
  const [loading, setLoading] = useState({
    stats: true,
    jobs: true,
    users: true,
    analytics: true
  });
  
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Data states
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalUsers: 0,
    totalRecruiters: 0,
    totalStudents: 0,
    pendingApprovals: 0,
    applications: 0,
    newUsers: 0
  });

  const [jobs, setJobs] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [analytics, setAnalytics] = useState({
    jobsByMonth: [],
    userGrowth: [],
    popularCategories: [],
    applicationStats: {}
  });

  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    // Fetch video resumes when the tab is selected
    if (newValue === 3) { // Assuming Video Resumes is the 4th tab (0-indexed)
      fetchVideoResumeStats();
    }
  };

  const fetchVideoResumeStats = async () => {
    try {
      const response = await axios.get('http://localhost:5050/api/admin/video-resumes/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setVideoResumeCount(response.data.total);
    } catch (error) {
      console.error('Error fetching video resume stats:', error);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleDateChange = (field) => (newValue) => {
    setDateRange(prev => ({
      ...prev,
      [field]: newValue
    }));
    // Refetch data when date range changes
    if (field === 'end') {
      fetchDashboardData();
    }
  };

  // Fetch data on component mount and when tab changes
  useEffect(() => {
    fetchDashboardData();
  }, [tabValue]);

  const fetchDashboardData = async () => {
    try {
      setLoading(prev => ({ ...prev, stats: true, jobs: true, users: true, analytics: true }));
      setError(null);
      
      // Check if user is authenticated
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (!token || !user) {
        throw new Error('Please log in to access the admin dashboard');
      }
      
      if (user.role !== 'admin') {
        throw new Error('You do not have permission to access this page');
      }

      // Set axios default headers if not already set
      if (!axios.defaults.headers.common['Authorization']) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }

      // Common config for all API calls
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        withCredentials: true,
        validateStatus: (status) => status < 500 // Don't throw for 4xx errors
      };

      // Fetch all required data in parallel
      const [
        statsResponse,
        pendingRecruitersResponse,
        pendingJobsResponse,
        allUsersResponse,
        analyticsResponse
      ] = await Promise.all([
        // Get dashboard stats
        axios.get('http://localhost:5050/api/admin/stats', config),
        
        // Get pending recruiters
        axios.get('http://localhost:5050/api/admin/recruiters/pending', config)
          .catch(() => ({ data: [] })),
        
        // Get pending jobs
        axios.get('http://localhost:5050/api/jobs/pending', config)
          .catch(() => ({ data: [] })),
        
        // Get all users (for user management tab)
        tabValue === 1 ? axios.get('http://localhost:5050/api/admin/users', config) 
                      : Promise.resolve({ data: [] }),
        
        // Get analytics data
        tabValue === 2 ? axios.get('http://localhost:5050/api/admin/analytics', {
          ...config,
          params: {
            startDate: dateRange.start.toISOString(),
            endDate: dateRange.end.toISOString()
          }
        }) : Promise.resolve({ data: {} })
      ]);

      // Process stats
      if (statsResponse.data) {
        setStats({
          totalJobs: statsResponse.data.totalJobs || 0,
          activeJobs: statsResponse.data.activeJobs || 0,
          totalUsers: statsResponse.data.totalUsers || 0,
          totalRecruiters: statsResponse.data.totalRecruiters || 0,
          totalStudents: statsResponse.data.totalStudents || 0,
          pendingApprovals: (pendingRecruitersResponse.data?.length || 0) + 
                           (pendingJobsResponse.data?.length || 0),
          applications: statsResponse.data.totalApplications || 0,
          newUsers: statsResponse.data.newUsers || 0
        });
      }

      // Process pending recruiters and jobs
      const pendingRecruiters = pendingRecruitersResponse.data || [];
      const pendingJobs = pendingJobsResponse.data || [];
      
      // Format pending recruiters
      const formattedPendingUsers = pendingRecruiters.map(recruiter => ({
        id: recruiter._id,
        name: recruiter.name,
        email: recruiter.email,
        company: recruiter.company,
        role: 'recruiter',
        status: 'pending',
        createdAt: new Date(recruiter.createdAt).toLocaleDateString(),
        lastLogin: recruiter.lastLogin ? new Date(recruiter.lastLogin).toLocaleString() : 'Never'
      }));
      
      // Format pending jobs
      const formattedPendingJobs = pendingJobs.map(job => ({
        id: job._id,
        title: job.title,
        company: job.company?.name || 'N/A',
        location: job.location,
        type: job.jobType,
        status: 'pending',
        postedOn: new Date(job.createdAt).toLocaleDateString(),
        deadline: job.deadline ? new Date(job.deadline).toLocaleDateString() : 'No deadline'
      }));

      // Format all users if in user management tab
      let formattedAllUsers = [];
      if (tabValue === 1 && allUsersResponse.data) {
        formattedAllUsers = allUsersResponse.data.map(user => ({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status || 'active',
          company: user.company || 'N/A',
          createdAt: new Date(user.createdAt).toLocaleDateString(),
          lastLogin: user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never',
          actions: user._id // For action buttons
        }));
      }

      // Set state
      setJobs(formattedPendingJobs);
      setUsers(formattedPendingUsers);
      setAllUsers(formattedAllUsers);
      
      // Set analytics data if available
      if (tabValue === 2 && analyticsResponse.data) {
        setAnalytics(analyticsResponse.data);
      }
      
      setLoading(prev => ({ 
        ...prev, 
        stats: false, 
        jobs: false, 
        users: false,
        analytics: false
      }));
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to fetch dashboard data: ' + (err.response?.data?.message || err.message || 'Unknown error'));
      setLoading(prev => ({ 
        ...prev, 
        stats: false, 
        jobs: false, 
        users: false,
        analytics: false
      }));
    }
  };

  const handleApprove = async (id, type) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Update UI immediately for better UX
      if (type === 'job') {
        setJobs(prevJobs => prevJobs.filter(job => job.id !== id));
      } else if (type === 'user') {
        setUsers(prevUsers => prevUsers.filter(user => user.id !== id));
      }
      
      // Update pending approvals count
      setStats(prevStats => ({
        ...prevStats,
        pendingApprovals: Math.max(0, prevStats.pendingApprovals - 1)
      }));

      // Make API call to update the status using axios
      const endpoint = type === 'user' 
        ? `http://localhost:5050/api/admin/recruiters/${id}/approve`
        : `http://localhost:5050/api/admin/jobs/${id}/approve`;
      
      await axios.put(
        endpoint,
        { approve: true },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          withCredentials: true
        }
      );
      
      setSnackbar({
        open: true,
        message: `${type === 'job' ? 'Job' : 'Recruiter'} approved successfully`,
        severity: 'success',
        autoHideDuration: 3000
      });

      // Refresh relevant data
      if (tabValue === 0) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error approving item:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      
      setSnackbar({
        open: true,
        message: `Failed to approve ${type}: ${err.response?.data?.message || err.message}`,
        severity: 'error',
        autoHideDuration: 5000
      });
      
      // Refresh data to sync with server
      fetchDashboardData();
    }
  };

  const handleReject = async (id, type) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Update UI immediately for better UX
      if (type === 'job') {
        setJobs(prevJobs => prevJobs.filter(job => job.id !== id));
      } else if (type === 'user') {
        setUsers(prevUsers => prevUsers.filter(user => user.id !== id));
      }
      
      // Update pending approvals count
      setStats(prevStats => ({
        ...prevStats,
        pendingApprovals: Math.max(0, prevStats.pendingApprovals - 1)
      }));

      // Make API call to update the status using axios
      const endpoint = type === 'user' 
        ? `http://localhost:5050/api/admin/recruiters/${id}/approve`
        : `http://localhost:5050/api/admin/jobs/${id}/approve`;
      
      await axios.put(
        endpoint,
        { approve: false },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          withCredentials: true
        }
      );
      
      setSnackbar({
        open: true,
        message: `${type === 'job' ? 'Job' : 'Recruiter'} rejected successfully`,
        severity: 'success',
        autoHideDuration: 3000
      });

      // Refresh relevant data
      if (tabValue === 0) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error rejecting item:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      
      setSnackbar({
        open: true,
        message: `Failed to reject ${type}: ${err.response?.data?.message || err.message}`,
        severity: 'error',
        autoHideDuration: 5000
      });
      
      // Refresh data to sync with server
      fetchDashboardData();
    }
  };

  // Handle user actions (edit, delete, view, etc.)
  const handleUserAction = async (userId, action) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      let response;
      let successMessage = '';
      let severity = 'success';

      switch (action) {
        case 'view':
          const userToView = allUsers.find(u => u.id === userId);
          setSelectedUser(userToView || null);
          setUserDialogOpen(true);
          return;
        case 'delete':
          response = await axios.delete(
            `http://localhost:5050/api/admin/users/${userId}`,
            {
              headers: {
                'Authorization': `Bearer ${token}`
              },
              withCredentials: true
            }
          );
          successMessage = 'User deleted successfully';
          // Remove user from the list
          setAllUsers(prev => prev.filter(user => user.id !== userId));
          break;
        
        default:
          throw new Error('Invalid action');
      }
      
      setSnackbar({
        open: true,
        message: successMessage,
        severity,
        autoHideDuration: 3000
      });
      
    } catch (err) {
      console.error(`Error performing ${action} on user:`, {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      
      setSnackbar({
        open: true,
        message: `Failed to ${action} user: ${err.response?.data?.message || err.message}`,
        severity: 'error',
        autoHideDuration: 5000
      });
    }
  };

  const handleExport = async (type) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Show loading state
      setSnackbar({
        open: true,
        message: `Preparing ${type} data for export...`,
        severity: 'info',
        autoHideDuration: 3000
      });

      // Call the export API endpoint
      const response = await axios.get(
        `http://localhost:5050/api/admin/export/${type}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          },
          responseType: 'blob', // Important for file downloads
          withCredentials: true
        }
      );

      // Create a download link for the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Set the filename for the download
      const filename = response.headers['content-disposition']
        ? response.headers['content-disposition'].split('filename=')[1]
        : `${type}-export-${new Date().toISOString().split('T')[0]}.csv`;
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setSnackbar({
        open: true,
        message: `${type.charAt(0).toUpperCase() + type.slice(1)} data exported successfully`,
        severity: 'success',
        autoHideDuration: 3000
      });
      
    } catch (err) {
      console.error(`Error exporting ${type} data:`, {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      
      setSnackbar({
        open: true,
        message: `Failed to export ${type} data: ${err.response?.data?.message || err.message}`,
        severity: 'error',
        autoHideDuration: 5000
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Loading state for initial load
  if (loading.stats && loading.jobs && loading.users && loading.analytics) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '80vh' }}>
        {/* Header with skeleton */}
        <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
          <Skeleton variant="text" width="30%" height={40} />
        </Box>
        
        {/* Stats cards skeleton */}
        <Grid container spacing={3} sx={{ p: 3 }}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Skeleton variant="rectangular" height={118} />
            </Grid>
          ))}
        </Grid>
        
        {/* Content area skeleton */}
        <Box sx={{ flex: 1, p: 3 }}>
          <Skeleton variant="rectangular" height={400} />
        </Box>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert 
          severity="error" 
          sx={{ mb: 2 }}
          action={
            <Button 
              color="inherit" 
              size="small" 
              onClick={fetchDashboardData}
              startIcon={<RefreshIcon />}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  // Render stats cards
  const renderStatsCards = () => (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {/* Total Jobs Card */}
      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
          {loading.stats && <LinearProgress />}
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <BusinessIcon color="primary" sx={{ mr: 1, fontSize: 40, opacity: 0.8 }} />
              <Box>
                <Typography color="textSecondary" variant="subtitle2">
                  Total Jobs
                </Typography>
                <Typography variant="h4">
                  {loading.stats ? <Skeleton width={40} /> : stats.totalJobs}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Chip 
                size="small" 
                label={`${stats.activeJobs} Active`} 
                color="success"
                variant="outlined"
                sx={{ mr: 1 }}
              />
              <Chip 
                size="small" 
                label={`${stats.pendingApprovals} Pending`} 
                color="warning"
                variant="outlined"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Total Users Card */}
      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
          {loading.stats && <LinearProgress />}
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <PeopleIcon color="info" sx={{ mr: 1, fontSize: 40, opacity: 0.8 }} />
              <Box>
                <Typography color="textSecondary" variant="subtitle2">
                  Total Users
                </Typography>
                <Typography variant="h4">
                  {loading.stats ? <Skeleton width={40} /> : stats.totalUsers}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Chip 
                size="small" 
                label={`${stats.totalRecruiters} Recruiters`} 
                color="primary"
                variant="outlined"
                sx={{ mr: 1 }}
              />
              <Chip 
                size="small" 
                label={`${stats.totalStudents} Students`} 
                color="secondary"
                variant="outlined"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Applications Card */}
      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
          {loading.stats && <LinearProgress />}
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <WorkIcon color="success" sx={{ mr: 1, fontSize: 40, opacity: 0.8 }} />
              <Box>
                <Typography color="textSecondary" variant="subtitle2">
                  Applications
                </Typography>
                <Typography variant="h4">
                  {loading.stats ? <Skeleton width={60} /> : stats.applications.toLocaleString()}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Chip 
                size="small" 
                label={`${stats.newUsers} New Users`} 
                color="info"
                variant="outlined"
                icon={<PersonAddIcon fontSize="small" />}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Pending Approvals Card */}
      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
          {loading.stats && <LinearProgress />}
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <NotificationsIcon color="warning" sx={{ mr: 1, fontSize: 40, opacity: 0.8 }} />
              <Box>
                <Typography color="textSecondary" variant="subtitle2">
                  Pending Approvals
                </Typography>
                <Typography variant="h4">
                  {loading.stats ? <Skeleton width={40} /> : stats.pendingApprovals}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Chip 
                size="small" 
                label="View All" 
                color="warning"
                variant="outlined"
                onClick={() => setTabValue(0)}
                clickable
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Render pending approvals tab
  const renderPendingApprovals = () => (
    <>
      {renderStatsCards()}
      
      <Grid container spacing={3}>
        {/* Pending Jobs */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <WorkIcon sx={{ mr: 1 }} />
                  <span>Pending Job Approvals</span>
                  <Chip 
                    label={jobs.filter(j => j.status === 'pending').length} 
                    size="small" 
                    color="warning" 
                    sx={{ ml: 'auto' }} 
                  />
                </Box>
              }
              action={
                <IconButton 
                  onClick={() => handleExport('jobs')}
                  disabled={loading.jobs || jobs.length === 0}
                >
                  <DownloadIcon />
                </IconButton>
              }
            />
            <Divider />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading.jobs ? (
                    // Loading skeleton
                    [1, 2, 3].map((item) => (
                      <TableRow key={item}>
                        <TableCell colSpan={3}>
                          <Skeleton variant="text" height={40} />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : jobs.filter(job => job.status === 'pending').length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <CheckCircleIcon color="success" sx={{ fontSize: 40, mb: 1, opacity: 0.7 }} />
                          <Typography variant="subtitle1" color="textSecondary">
                            No pending job requests
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            All caught up! Check back later for new submissions.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    jobs
                      .filter(job => job.status === 'pending')
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((job) => (
                        <TableRow key={job.id} hover>
                          <TableCell>
                            <Typography variant="subtitle2">{job.title}</Typography>
                            <Typography variant="body2" color="textSecondary">
                              {job.type}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Avatar 
                                src={job.companyLogo} 
                                alt={job.company}
                                sx={{ width: 30, height: 30, mr: 1 }}
                              >
                                {job.company ? job.company.charAt(0) : 'C'}
                              </Avatar>
                              <div>
                                <Typography variant="body2">{job.company}</Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {job.location}
                                </Typography>
                              </div>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              color="primary"
                              onClick={() => handleApprove(job.id, 'job')}
                              size="small"
                              title="Approve"
                            >
                              <CheckCircleIcon />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleReject(job.id, 'job')}
                              size="small"
                              title="Reject"
                            >
                              <ClearIcon />
                            </IconButton>
                            <IconButton
                              color="info"
                              onClick={() => {}}
                              size="small"
                              title="View Details"
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {!loading.jobs && jobs.filter(j => j.status === 'pending').length > 0 && (
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={jobs.filter(j => j.status === 'pending').length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            )}
          </Card>
        </Grid>

        {/* Pending Users */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PersonIcon sx={{ mr: 1 }} />
                  <span>Pending User Approvals</span>
                  <Chip 
                    label={users.filter(u => u.status === 'pending').length} 
                    size="small" 
                    color="warning" 
                    sx={{ ml: 'auto' }} 
                  />
                </Box>
              }
              action={
                <IconButton 
                  onClick={() => handleExport('users')}
                  disabled={loading.users || users.length === 0}
                >
                  <DownloadIcon />
                </IconButton>
              }
            />
            <Divider />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading.users ? (
                    // Loading skeleton
                    [1, 2, 3].map((item) => (
                      <TableRow key={item}>
                        <TableCell colSpan={3}>
                          <Skeleton variant="text" height={40} />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : users.filter(user => user.status === 'pending').length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <CheckCircleIcon color="success" sx={{ fontSize: 40, mb: 1, opacity: 0.7 }} />
                          <Typography variant="subtitle1" color="textSecondary">
                            No pending user requests
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            All users have been processed. Check back later for new registrations.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    users
                      .filter(user => user.status === 'pending')
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((user) => (
                        <TableRow key={user.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Avatar 
                                alt={user.name} 
                                src={user.avatar}
                                sx={{ width: 32, height: 32, mr: 1 }}
                              >
                                {user.name ? user.name.charAt(0) : 'U'}
                              </Avatar>
                              <div>
                                <Typography variant="subtitle2">{user.name}</Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {user.role}
                                </Typography>
                              </div>
                            </Box>
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell align="right">
                            <IconButton
                              color="primary"
                              onClick={() => handleApprove(user.id, 'user')}
                              size="small"
                              title="Approve"
                            >
                              <CheckCircleIcon />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleReject(user.id, 'user')}
                              size="small"
                              title="Reject"
                            >
                              <ClearIcon />
                            </IconButton>
                            <IconButton
                              color="info"
                              onClick={() => {}}
                              size="small"
                              title="View Profile"
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {!loading.users && users.filter(u => u.status === 'pending').length > 0 && (
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={users.filter(u => u.status === 'pending').length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            )}
          </Card>
        </Grid>
      </Grid>
    </>
  );

  // Render user management tab
  const renderUserManagement = () => (
    <Card>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <PeopleIcon sx={{ mr: 1 }} />
            <span>User Management</span>
            <Chip 
              label={allUsers.length} 
              size="small" 
              color="primary" 
              sx={{ ml: 1 }} 
            />
          </Box>
        }
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              size="small"
              placeholder="Search users..."
              variant="outlined"
              value={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 250 }}
            />
            <Button
              variant="contained"
              color="primary"
              startIcon={<DownloadIcon />}
              onClick={() => handleExport('all-users')}
              disabled={loading.users || allUsers.length === 0}
            >
              Export
            </Button>
          </Box>
        }
      />
      <Divider />
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading.users ? (
              // Loading skeleton
              [1, 2, 3, 4, 5].map((item) => (
                <TableRow key={item}>
                  <TableCell colSpan={6}>
                    <Skeleton variant="rectangular" height={60} />
                  </TableCell>
                </TableRow>
              ))
            ) : allUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <PeopleIcon color="disabled" sx={{ fontSize: 40, mb: 1, opacity: 0.7 }} />
                    <Typography variant="subtitle1" color="textSecondary">
                      No users found
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      There are no users in the system yet.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              allUsers
                .filter(user => 
                  user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  user.status.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar 
                          alt={user.name} 
                          src={user.avatar}
                          sx={{ width: 36, height: 36, mr: 1 }}
                        >
                          {user.name ? user.name.charAt(0) : 'U'}
                        </Avatar>
                        <div>
                          <Typography variant="subtitle2">{user.name}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {user.company}
                          </Typography>
                        </div>
                      </Box>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip 
                        label={user.role} 
                        size="small" 
                        color={
                          user.role === 'admin' ? 'secondary' : 
                          user.role === 'recruiter' ? 'primary' : 'default'
                        }
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={user.status} 
                        size="small" 
                        color={
                          user.status === 'active' ? 'success' : 
                          user.status === 'pending' ? 'warning' : 'error'
                        }
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {user.lastLogin || 'Never logged in'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        color="info"
                        onClick={() => handleUserAction(user.id, 'view')}
                        size="small"
                        title="View Details"
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleUserAction(user.id, 'delete')}
                        size="small"
                        title="Delete User"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {!loading.users && allUsers.length > 0 && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={allUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      )}
    </Card>
  );

  // Render job management tab
  const renderJobManagement = () => (
    <Card>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <BusinessIcon sx={{ mr: 1 }} />
            <span>Jobs Management</span>
            <Chip 
              label={jobs.filter(j => j.status === 'pending').length} 
              size="small" 
              color="warning" 
              sx={{ ml: 1 }} 
            />
          </Box>
        }
        action={
          <IconButton onClick={fetchDashboardData} title="Refresh">
            <RefreshIcon />
          </IconButton>
        }
      />
      <Divider />
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Company</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Posted On</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading.jobs ? (
              [1,2,3,4].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton variant="text" height={40} />
                  </TableCell>
                </TableRow>
              ))
            ) : jobs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No jobs to manage
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              jobs
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((job) => (
                  <TableRow key={job.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2">{job.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{job.type || 'N/A'}</Typography>
                    </TableCell>
                    <TableCell>{job.company}</TableCell>
                    <TableCell>{job.location}</TableCell>
                    <TableCell>{job.postedOn}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        color="primary"
                        onClick={() => handleApprove(job.id, 'job')}
                        size="small"
                        title="Approve"
                      >
                        <CheckCircleIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleReject(job.id, 'job')}
                        size="small"
                        title="Reject"
                      >
                        <ClearIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {!loading.jobs && jobs.length > 0 && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={jobs.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      )}
    </Card>
  );

  // Render analytics tab
  const renderAnalytics = () => (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Card>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <BarChartIcon sx={{ mr: 1 }} />
              <span>Analytics Dashboard</span>
            </Box>
          }
          action={
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <DatePicker
                label="Start Date"
                value={dateRange.start}
                onChange={handleDateChange('start')}
                renderInput={(params) => <TextField {...params} size="small" sx={{ width: 150 }} />}
                inputFormat="MM/dd/yyyy"
              />
              <Typography>to</Typography>
              <DatePicker
                label="End Date"
                value={dateRange.end}
                onChange={handleDateChange('end')}
                renderInput={(params) => <TextField {...params} size="small" sx={{ width: 150 }} />}
                inputFormat="MM/dd/yyyy"
              />
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchDashboardData}
                disabled={loading.analytics}
              >
                {loading.analytics ? 'Loading...' : 'Refresh'}
              </Button>
            </Box>
          }
        />
        <Divider />
        <CardContent>
          {loading.analytics ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                  <Typography color="textSecondary">
                    Analytics charts will be displayed here
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          )}
        </CardContent>
      </Card>
    </LocalizationProvider>
  );

  const renderVideoResumes = () => (
    <Box mb={3}>
      <Typography variant="h5" gutterBottom>
        Video Resumes
      </Typography>
      <Typography variant="body2" color="textSecondary">
        Manage and review video resumes submitted by candidates
      </Typography>
      <VideoResumeList />
    </Box>
  );

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Admin Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={fetchDashboardData}
            disabled={loading.stats || loading.jobs || loading.users || loading.analytics}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<ExitToAppIcon />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ width: '100%', mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            aria-label="admin tabs"
          >
            <Tab icon={<WorkIcon />} label="Dashboard" {...a11yProps(0)} />
            <Tab icon={<PeopleIcon />} label="Users" {...a11yProps(1)} />
            <Tab icon={<BusinessIcon />} label="Jobs" {...a11yProps(2)} />
            <Tab 
              icon={
                <Box position="relative">
                  <VideoLibraryIcon />
                  {videoResumeCount > 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        right: -8,
                        backgroundColor: 'error.main',
                        color: 'white',
                        borderRadius: '50%',
                        width: 20,
                        height: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                      }}
                    >
                      {videoResumeCount}
                    </Box>
                  )}
                </Box>
              } 
              label="Video Resumes"
              {...a11yProps(3)}
            />
            <Tab 
              icon={<NotificationsIcon />} 
              label="Notifications"
              {...a11yProps(4)} 
            />
            <Tab 
              icon={<BarChartIcon />} 
              label="Analytics" 
              {...a11yProps(5)} 
            />
          </Tabs>
        </Box>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        {renderPendingApprovals()}
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        {renderUserManagement()}
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        {renderJobManagement()}
      </TabPanel>
      
      <TabPanel value={tabValue} index={3}>
        <VideoResumeList />
      </TabPanel>
      
      <TabPanel value={tabValue} index={4}>
        <Typography variant="h6" gutterBottom>
          Notifications
        </Typography>
        <Paper sx={{ p: 2 }}>
          <Typography>No new notifications</Typography>
        </Paper>
      </TabPanel>
      
      <TabPanel value={tabValue} index={5}>
        {renderAnalytics()}
      </TabPanel>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={snackbar.autoHideDuration || 6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        sx={{ '& .MuiPaper-root': { minWidth: 300 } }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%', boxShadow: 3 }}
          variant="filled"
          elevation={6}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* User Details Dialog */}
      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>User Details</DialogTitle>
        <DialogContent dividers>
          {selectedUser ? (
            <Box>
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar sx={{ width: 56, height: 56, mr: 2 }}>
                  {selectedUser.name?.[0]?.toUpperCase() || 'U'}
                </Avatar>
                <Box>
                  <Typography variant="h6">{selectedUser.name}</Typography>
                  <Typography color="text.secondary">{selectedUser.email}</Typography>
                </Box>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Role</Typography>
                  <Typography>{selectedUser.role}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Company</Typography>
                  <Typography>{selectedUser.company || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                  <Typography>{selectedUser.status || 'active'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Created</Typography>
                  <Typography>{selectedUser.createdAt}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Last Login</Typography>
                  <Typography>{selectedUser.lastLogin}</Typography>
                </Grid>
              </Grid>
            </Box>
          ) : (
            <Typography>No user selected</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;