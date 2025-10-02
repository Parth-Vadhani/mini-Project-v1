import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Grid,
  TextField,
  Button,
  Paper,
  ThemeProvider,
  createTheme,
  useTheme,
  useMediaQuery,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Avatar,
  Divider,
  Stack,
  Badge,
  alpha,
  styled,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  AppBar,
  Toolbar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Clear as ClearIcon,
  Close as CloseIcon,
  Work as WorkIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  Business as BusinessIcon,
  Dashboard as DashboardIcon,
  PostAdd as PostAddIcon,
  Description as DescriptionIcon,
  ViewList as ViewListIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb',
      light: '#3b82f6',
      dark: '#1d4ed8',
    },
    secondary: {
      main: '#7c3aed',
      light: '#8b5cf6',
      dark: '#5b21b6',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
      fontSize: '2rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          '&:hover': {
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
  },
});

const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8],
  },
}));

const StatCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  color: 'white',
  '& .MuiCardContent-root': {
    padding: theme.spacing(3),
  },
}));

const JobCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease-in-out',
  border: `1px solid ${theme.palette.divider}`,
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    borderColor: theme.palette.primary.main,
  },
}));

const API_BASE = 'http://localhost:5050';

const RecruiterDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [showApplicants, setShowApplicants] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [shortlistedStudents, setShortlistedStudents] = useState([]);
  const [showShortlisted, setShowShortlisted] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    stipend: '',
  });

  useEffect(() => {
    fetchJobs();
    fetchShortlistedStudents();
  }, []);

  const fetchShortlistedStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5050/api/jobs/shortlisted', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setShortlistedStudents(data);
    } catch (error) {
      console.error('Error fetching shortlisted students:', error);
    }
  };

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5050/api/jobs/my-jobs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const fetchApplicants = async (jobId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5050/api/jobs/${jobId}/applicants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched applicants:', data); // Debug log
      console.log('First applicant structure:', data[0]); // Debug structure
      console.log('Application IDs:', data.map(app => app._id)); // Debug IDs
      setApplicants(data);
      setSelectedJob(jobs.find(job => job._id === jobId));
      setShowApplicants(true);
    } catch (error) {
      console.error('Error fetching applicants:', error);
      setApplicants([]);
    }
  };

  const handlePostJob = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5050/api/jobs', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newJob),
      });
      if (response.ok) {
        setNewJob({
          title: '',
          company: '',
          location: '',
          description: '',
          salary: '',
        });
        fetchJobs();
      }
    } catch (error) {
      console.error('Error posting job:', error);
    }
  };

  const handleUpdateApplication = async (jobId, applicationId, status) => {
    try {
      console.log('Updating application:', { jobId, applicationId, status }); // Debug log
      const token = localStorage.getItem('token');
      const url = `http://localhost:5050/api/jobs/${jobId}/applications/${applicationId}`;
      console.log('PUT URL:', url); // Debug URL
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      console.log('Response status:', response.status); // Debug response
      
      if (response.ok) {
        const result = await response.json();
        console.log('Application updated:', result);
        fetchApplicants(jobId); // Refresh the applicants list
        fetchShortlistedStudents(); // Refresh shortlisted list
      } else {
        const error = await response.json();
        console.error('Failed to update application:', error);
      }
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({
    totalJobs: jobs.length,
    totalApplicants: jobs.reduce((sum, job) => sum + job.applicants.length, 0),
    pendingApprovals: jobs.filter(job => !job.isApproved).length,
  });

  const sidebarItems = [
    { icon: <DashboardIcon />, label: 'Dashboard', value: 0 },
    { icon: <PostAddIcon />, label: 'Post Job', value: 1 },
    { icon: <ViewListIcon />, label: 'My Jobs', value: 2 },
    { icon: <PeopleIcon />, label: 'Shortlisted', value: 3 },
  ];

  useEffect(() => {
    setStats({
      totalJobs: jobs.length,
      totalApplicants: jobs.reduce((sum, job) => sum + job.applicants.length, 0),
      activeJobs: jobs.filter(job => job.isApproved).length,
      pendingJobs: jobs.filter(job => !job.isApproved).length,
    });
  }, [jobs]);

  const renderStatsCards = () => (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" fontWeight="bold">
                  {stats.totalJobs}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Total Jobs Posted
                </Typography>
              </Box>
              <WorkIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </StatCard>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard sx={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" fontWeight="bold">
                  {stats.totalApplicants}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Total Applicants
                </Typography>
              </Box>
              <PeopleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </StatCard>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard sx={{ background: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" fontWeight="bold">
                  {stats.activeJobs}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Active Jobs
                </Typography>
              </Box>
              <TrendingUpIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </StatCard>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard sx={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" fontWeight="bold">
                  {stats.pendingJobs}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Pending Approval
                </Typography>
              </Box>
              <ScheduleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </StatCard>
      </Grid>
    </Grid>
  );

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Sidebar */}
        <Paper 
          elevation={0} 
          sx={{
            width: 280,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid',
            borderColor: 'divider',
            position: 'fixed',
            height: '100vh',
            zIndex: 1,
            bgcolor: 'background.paper'
          }}
        >
          <Box sx={{ p: 2, mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              RecruiterHub
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your job postings
            </Typography>
          </Box>
          
          <List sx={{ flexGrow: 1 }}>
            <ListItemButton 
              selected={activeTab === 0}
              onClick={() => setActiveTab(0)}
              sx={{ borderRadius: 2, mb: 1 }}
            >
              <ListItemIcon>
                <DashboardIcon color={activeTab === 0 ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItemButton>
            
            <ListItemButton 
              selected={activeTab === 1}
              onClick={() => setActiveTab(1)}
              sx={{ borderRadius: 2, mb: 1 }}
            >
              <ListItemIcon>
                <PostAddIcon color={activeTab === 1 ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary="Post New Job" />
            </ListItemButton>
            
            <ListItemButton 
              selected={activeTab === 2}
              onClick={() => setActiveTab(2)}
              sx={{ borderRadius: 2, mb: 1 }}
            >
              <ListItemIcon>
                <ViewListIcon color={activeTab === 2 ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary="My Jobs" />
              <Badge badgeContent={jobs.length} color="primary" />
            </ListItemButton>
            
            <ListItemButton 
              selected={activeTab === 3}
              onClick={() => setActiveTab(3)}
              sx={{ borderRadius: 2, mb: 1 }}
            >
              <ListItemIcon>
                <AnalyticsIcon color={activeTab === 3 ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary="Analytics" />
            </ListItemButton>
          </List>
          
          <Box sx={{ mt: 'auto', p: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
              }}
            >
              Logout
            </Button>
          </Box>
        </Paper>

        {/* Main Content */}
        <Box sx={{ flexGrow: 1, ml: '280px', p: 3 }}>
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {activeTab === 0 && 'Dashboard Overview'}
              {activeTab === 1 && 'Post New Job'}
              {activeTab === 2 && 'My Job Postings'}
              {activeTab === 3 && 'Analytics & Insights'}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {activeTab === 0 && 'Welcome back! Here\'s an overview of your recruitment activities.'}
              {activeTab === 1 && 'Create a new job posting to attract top talent.'}
              {activeTab === 2 && 'Manage your existing job postings and view applicants.'}
              {activeTab === 3 && 'Track your recruitment performance and insights.'}
            </Typography>
          </Box>

          {/* Tab Content */}
          {activeTab === 0 && (
            <Box>
              {renderStatsCards()}
              
              <Typography variant="h6" gutterBottom sx={{ mt: 4, mb: 2 }}>
                Recent Job Posts
              </Typography>
              <Grid container spacing={3}>
                {jobs.slice(0, 3).map((job) => (
                  <Grid item xs={12} md={4} key={job._id}>
                    <JobCard>
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box display="flex" alignItems="center" mb={2}>
                          <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                            <WorkIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="h6" noWrap>
                              {job.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {job.company}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Stack direction="row" spacing={1} mb={2}>
                          <Chip 
                            size="small" 
                            icon={<LocationIcon />} 
                            label={job.location} 
                            variant="outlined" 
                          />
                          <Chip 
                            size="small" 
                            icon={<PeopleIcon />} 
                            label={`${job.applicants.length} applicants`}
                            color={job.applicants.length > 0 ? 'primary' : 'default'}
                          />
                        </Stack>
                        
                        <Chip 
                          size="small"
                          label={job.isApproved ? 'Active' : 'Pending Approval'}
                          color={job.isApproved ? 'success' : 'warning'}
                          sx={{ mb: 2 }}
                        />
                      </CardContent>
                      
                      <CardActions>
                        <Button 
                          size="small" 
                          startIcon={<VisibilityIcon />}
                          onClick={() => fetchApplicants(job._id)}
                        >
                          View Applicants
                        </Button>
                        <Button size="small" startIcon={<EditIcon />}>
                          Edit
                        </Button>
                      </CardActions>
                    </JobCard>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {activeTab === 1 && (
            <StyledCard sx={{ maxWidth: 800, mx: 'auto' }}>
              <CardContent sx={{ p: 4 }}>
                <Box display="flex" alignItems="center" mb={3}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <PostAddIcon />
                  </Avatar>
                  <Typography variant="h6">
                    Job Details
                  </Typography>
                </Box>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Job Title"
                      variant="outlined"
                      value={newJob.title}
                      onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Company"
                      variant="outlined"
                      value={newJob.company}
                      onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Location"
                      variant="outlined"
                      value={newJob.location}
                      onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                      InputProps={{
                        startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Salary"
                      variant="outlined"
                      placeholder="e.g., $75,000/year"
                      value={newJob.salary}
                      onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                      InputProps={{
                        startAdornment: <MoneyIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Job Description"
                      variant="outlined"
                      multiline
                      rows={6}
                      value={newJob.description}
                      onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                      placeholder="Describe the role, responsibilities, requirements, and benefits..."
                    />
                  </Grid>
                </Grid>
                
                <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<PostAddIcon />}
                    onClick={handlePostJob}
                    sx={{ px: 4 }}
                  >
                    Post Job
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => setNewJob({ title: '', company: '', location: '', description: '', salary: '' })}
                  >
                    Clear Form
                  </Button>
                </Box>
              </CardContent>
            </StyledCard>
          )}

          {activeTab === 3 && (
            <Box>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                Shortlisted Students
              </Typography>
              {shortlistedStudents.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <PeopleIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No shortlisted students yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Students you shortlist will appear here
                  </Typography>
                </Paper>
              ) : (
                <Grid container spacing={3}>
                  {shortlistedStudents.map((student) => (
                    <Grid item xs={12} md={6} key={student._id}>
                      <Card sx={{ p: 3 }}>
                        <Box display="flex" alignItems="center" mb={2}>
                          <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                            {student.name?.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="h6">{student.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {student.email}
                            </Typography>
                          </Box>
                        </Box>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Job:</strong> {student.job?.title} at {student.job?.company}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          <strong>Location:</strong> {student.job?.location}
                        </Typography>
                        {student.resumeLink && (
                          <Button
                            variant="outlined"
                            size="small"
                            href={student.resumeLink}
                            target="_blank"
                            startIcon={<DescriptionIcon />}
                          >
                            View Resume
                          </Button>
                        )}
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {activeTab === 2 && (
            <Grid container spacing={3}>
              {jobs.map((job) => (
                <Grid item xs={12} md={6} lg={4} key={job._id}>
                  <JobCard>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box display="flex" alignItems="center" mb={2}>
                        <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                          <WorkIcon />
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" noWrap>
                            {job.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {job.company}
                          </Typography>
                        </Box>
                        <Chip 
                          size="small"
                          label={job.isApproved ? 'Active' : 'Pending'}
                          color={job.isApproved ? 'success' : 'warning'}
                        />
                      </Box>
                      
                      <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
                        <Chip 
                          size="small" 
                          icon={<LocationIcon />} 
                          label={job.location} 
                          variant="outlined" 
                        />
                        <Chip 
                          size="small" 
                          icon={<MoneyIcon />} 
                          label={job.salary || job.stipend || 'Salary not specified'} 
                          variant="outlined" 
                        />
                      </Stack>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {job.description?.substring(0, 100)}...
                      </Typography>
                      
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography variant="body2" color="primary.main" fontWeight="medium">
                          {job.applicants.length} applicants
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Posted {new Date(job.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </CardContent>
                    
                    <CardActions sx={{ p: 2, pt: 0 }}>
                      <Button 
                        size="small" 
                        startIcon={<VisibilityIcon />}
                        onClick={() => fetchApplicants(job._id)}
                        disabled={job.applicants.length === 0}
                      >
                        View Applicants
                      </Button>
                      <Button size="small" startIcon={<EditIcon />}>
                        Edit
                      </Button>
                    </CardActions>
                  </JobCard>
                </Grid>
              ))}
            </Grid>
          )}

          {activeTab === 3 && (
            <Box>
              {renderStatsCards()}
              <Typography variant="h6" gutterBottom>
                Analytics coming soon...
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

        {/* Applicants Modal */}
        <Dialog 
          open={showApplicants} 
          onClose={() => setShowApplicants(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Applicants for {selectedJob?.title}
            <IconButton
              aria-label="close"
              onClick={() => setShowApplicants(false)}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Resume</TableCell>
                    <TableCell>Video</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {applicants.map((applicant) => (
                    <TableRow key={applicant._id}>
                      <TableCell>{applicant.student?.name || applicant.name || 'N/A'}</TableCell>
                      <TableCell>{applicant.student?.email || applicant.email || 'N/A'}</TableCell>
                      <TableCell>
                        {applicant.resumeLink ? (
                          <Button
                            size="small"
                            href={applicant.resumeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outlined"
                            startIcon={<DescriptionIcon />}
                          >
                            View Resume
                          </Button>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No Resume
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {applicant.videoStreamUrl ? (
                          <Button
                            size="small"
                            href={`${API_BASE}${applicant.videoStreamUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outlined"
                            startIcon={<VisibilityIcon />}
                          >
                            View Video
                          </Button>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No Video
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={applicant.status || 'Applied'}
                          color={
                            applicant.status === 'shortlisted'
                              ? 'success'
                              : applicant.status === 'rejected'
                              ? 'error'
                              : 'primary'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Shortlist">
                            <IconButton
                              color="success"
                              size="small"
                              onClick={() =>
                                handleUpdateApplication(
                                  selectedJob._id,
                                  applicant._id,
                                  'shortlisted'
                                )
                              }
                            >
                              <CheckCircleIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject">
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() =>
                                handleUpdateApplication(
                                  selectedJob._id,
                                  applicant._id,
                                  'rejected'
                                )
                              }
                            >
                              <ClearIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
        </Dialog>
      </ThemeProvider>
    );
  };

  export default RecruiterDashboard;
