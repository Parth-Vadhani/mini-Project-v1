import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import VideoResumeUpload from '../components/videoResume/VideoResumeUpload';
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
  Chip,
  Avatar,
  Badge,
  IconButton,
  InputAdornment,
  Tabs,
  Tab,
  Skeleton,
  useTheme,
  useMediaQuery,
  alpha,
  styled,
  Pagination
} from '@mui/material';
import {
  Search as SearchIcon,
  LocationOn as LocationIcon,
  Work as WorkIcon,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  FilterList as FilterListIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  Dashboard as DashboardIcon,
  ListAlt as ApplicationsIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  ArrowForward as ArrowForwardIcon,
  Schedule as ScheduleIcon,
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
  Videocam as VideoResumeIcon
} from '@mui/icons-material';

// Styled Components
const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: 8,
    top: 8,
    padding: '0 4px',
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
  },
}));

const StatCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.3s, box-shadow 0.3s',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8],
  },
}));

const JobCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[10],
    borderLeft: `4px solid ${theme.palette.primary.main}`,
  },
}));

const StudentDashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useContext(AuthContext);
  
  const [activeTab, setActiveTab] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [jobsPage, setJobsPage] = useState(1);
  const [jobsPerPage, setJobsPerPage] = useState(5);
  const [stats, setStats] = useState({
    applications: 0,
    interviews: 0,
    saved: 0,
  });
  const [resume, setResume] = useState(null); // normal resume file
  const [resumeUrl, setResumeUrl] = useState(''); // normal resume URL (PDF/DOC)
  const [videoResumeUrl, setVideoResumeUrl] = useState(''); // video resume stream URL
  const [videoResumeId, setVideoResumeId] = useState('');
  const [isUploadingProfilePic, setIsUploadingProfilePic] = useState(false);
  const [profilePictureUrl, setProfilePictureUrl] = useState(user?.profilePicture || user?.avatar || '');
  const profileInputRef = React.useRef(null);
  const resumeInputRef = React.useRef(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [showResumeDialog, setShowResumeDialog] = useState(false);
  const [firstName, setFirstName] = useState(() => (user?.name ? user.name.split(' ')[0] : ''));
  const [lastName, setLastName] = useState(() => (user?.name ? user.name.split(' ').slice(1).join(' ') : ''));
  const [savingProfile, setSavingProfile] = useState(false);

  // Tabs for navigation
  const tabs = [
    { label: 'Dashboard', icon: <DashboardIcon /> },
    { label: 'All Jobs', icon: <WorkIcon /> },
    { label: 'Applications', icon: <ApplicationsIcon /> },
    { label: 'Saved Jobs', icon: <BookmarkBorderIcon /> },
    { label: 'Video Resume', icon: <VideoResumeIcon /> },
    { label: 'Settings', icon: <SettingsIcon /> },
  ];

  const API_BASE = 'http://localhost:5050';

  const isNewJob = (job) => {
    const created = new Date(job.createdAt || job.updatedAt || Date.now());
    const diffDays = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 7; // within last week
  };

  // Resolve userId from context or localStorage
  const resolveUserId = () => {
    const ctxId = user?._id || user?.id;
    if (ctxId) return ctxId;
    try {
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      return stored?._id || stored?.id || null;
    } catch {
      return null;
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        navigate('/login');
        return;
      }
      
      try {
        // Fetch jobs data
        const jobsRes = await fetch('http://localhost:5050/api/jobs');
        if (!jobsRes.ok) throw new Error('Failed to fetch jobs');
        const jobsData = await jobsRes.json();
        
        setJobs(jobsData);
        setStats(prev => ({
          ...prev,
          applications: jobsData.length
        }));
        
        // Fetch user's applications
        const appsRes = await fetch('http://localhost:5050/api/applications', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (appsRes.ok) {
          const appsData = await appsRes.json();
          const appsArray = Array.isArray(appsData)
            ? appsData
            : (Array.isArray(appsData?.data) ? appsData.data : []);
          setApplications(appsArray);
        }
        
        // Skip saved-jobs for now (endpoint not implemented)
        setSavedJobs([]);

        // Fetch user's video resume using existing backend route
        const uid = resolveUserId();
        if (uid) {
          const vRes = await fetch(`${API_BASE}/api/videos/user/${uid}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (vRes.ok) {
            const vData = await vRes.json();
            setVideoResumeUrl(`${API_BASE}${vData.url}`);
            if (vData.id) setVideoResumeId(vData.id);
          } else {
            setVideoResumeUrl('');
            setVideoResumeId('');
          }
        }
        // Fetch user's normal resume URL if exists
        try {
          const docRes = await fetch('http://localhost:5050/api/student/resume', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (docRes.ok) {
            const data = await docRes.json();
            setResumeUrl(data.resumeUrl);
          }
        } catch(e) {
          // ignore if not found
        }
        
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [navigate]);

  // Handle job application
  const handleApply = async (jobId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5050/api/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        // Update UI to show application was successful
        setJobs(prevJobs => 
          prevJobs.map(job => 
            job._id === jobId 
              ? { ...job, hasApplied: true } 
              : job
          )
        );
        
        // Refresh applications list from server so we have populated job and correct dates
        try {
          const appsRes = await fetch('http://localhost:5050/api/applications', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (appsRes.ok) {
            const appsData = await appsRes.json();
            const appsArray = Array.isArray(appsData)
              ? appsData
              : (Array.isArray(appsData?.data) ? appsData.data : []);
            setApplications(appsArray);
          }
        } catch (e) {
          console.error('Failed to refresh applications after apply:', e);
        }
        
        // Update stats
        setStats(prev => ({
          ...prev,
          applications: prev.applications + 1
        }));
      } else {
        const errText = await response.text();
        console.error('Apply failed:', response.status, errText);
      }
    } catch (error) {
      console.error('Error applying to job:', error);
    }
  };

  // Toggle save job
  const handleSaveJob = async (jobId) => {
    try {
      const token = localStorage.getItem('token');
      const isCurrentlySaved = savedJobs.some(job => job._id === jobId);
      
      const response = await fetch(
        `http://localhost:5050/api/jobs/${jobId}/${isCurrentlySaved ? 'unsave' : 'save'}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      
      if (response.ok) {
        if (isCurrentlySaved) {
          setSavedJobs(prev => prev.filter(job => job._id !== jobId));
          setStats(prev => ({ ...prev, saved: prev.saved - 1 }));
        } else {
          const savedJob = await response.json();
          setSavedJobs(prev => [...prev, savedJob]);
          setStats(prev => ({ ...prev, saved: prev.saved + 1 }));
        }
      }
    } catch (error) {
      console.error('Error toggling saved job:', error);
    }
  };

  // Handle resume upload
  const handleResumeUpload = async (file) => {
    if (!file) return;
    
    setUploadingResume(true);
    const formData = new FormData();
    formData.append('resume', file);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5050/api/student/upload-resume', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      if (response.ok) {
        const data = await response.json();
        setResumeUrl(data.resumeUrl);
        setShowResumeDialog(false);
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
    } finally {
      setUploadingResume(false);
    }
  };

  // Upload profile picture
  const handleChangePhotoClick = () => {
    profileInputRef.current?.click();
  };

  const handleProfilePhotoSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('profilePicture', file);
    try {
      setIsUploadingProfilePic(true);
      const res = await fetch('http://localhost:5050/api/student/profile-picture', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to upload profile picture');
      const userLS = JSON.parse(localStorage.getItem('user') || '{}');
      const updated = { ...userLS, profilePicture: data.profilePicture };
      localStorage.setItem('user', JSON.stringify(updated));
      setProfilePictureUrl(data.profilePicture);
    } catch (err) {
      console.error('Profile picture upload failed:', err);
    } finally {
      setIsUploadingProfilePic(false);
      if (profileInputRef.current) profileInputRef.current.value = '';
    }
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box mb={4}>
          <Skeleton variant="rectangular" height={56} sx={{ mb: 2 }} />
          <Skeleton variant="rectangular" height={40} width={200} />
        </Box>
        <Grid container spacing={3}>
          {[1, 2, 3].map((item) => (
            <Grid item xs={12} md={6} lg={4} key={item}>
              <Skeleton variant="rectangular" height={200} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 0: // Dashboard
        return (
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Welcome, {user?.name || 'Student'}
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={3}>
              Here's what's happening with your job search
            </Typography>

            {/* Stats Grid */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4}>
                <StatCard>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={1}>
                      <DescriptionIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6">Applications</Typography>
                    </Box>
                    <Typography variant="h4" color="primary">
                      {stats.applications}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total applications submitted
                    </Typography>
                  </CardContent>
                </StatCard>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <StatCard>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={1}>
                      <ScheduleIcon color="secondary" sx={{ mr: 1 }} />
                      <Typography variant="h6">Interviews</Typography>
                    </Box>
                    <Typography variant="h4" color="secondary">
                      {stats.interviews}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Upcoming interviews
                    </Typography>
                  </CardContent>
                </StatCard>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <StatCard>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={1}>
                      <BookmarkBorderIcon color="success" sx={{ mr: 1 }} />
                      <Typography variant="h6">Saved Jobs</Typography>
                    </Box>
                    <Typography variant="h4" color="success.main">
                      {stats.saved}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Jobs saved for later
                    </Typography>
                  </CardContent>
                </StatCard>
              </Grid>
            </Grid>

            {/* Recent Applications */}
            <Typography variant="h6" gutterBottom>
              Recent Applications
            </Typography>
            <Paper sx={{ p: 2, mb: 4 }}>
              {applications.length > 0 ? (
                <Grid container spacing={2}>
                  {applications.slice(0, 3).map((app) => (
                    <Grid item xs={12} key={app._id}>
                      <Card>
                        <CardContent>
                          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                            <Box>
                              <Typography variant="h6" component="div">
                                {app.job?.title || 'Job Title'}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {app.job?.company?.name || 'Company'} • {app.job?.location || 'Location'}
                              </Typography>
                              <Box mt={1}>
                                <Typography variant="body2" component="span">
                                  Applied on {new Date(app.createdAt || app.appliedAt).toLocaleDateString()}
                                </Typography>
                                <Chip 
                                  label={app.status || 'Pending'} 
                                  color={
                                    app.status === 'Approved' ? 'success' : 
                                    app.status === 'Rejected' ? 'error' : 'default'
                                  }
                                  size="small"
                                  sx={{ ml: 1 }}
                                />
                              </Box>
                            </Box>
                            <Button 
                              variant="outlined" 
                              size="small"
                              onClick={() => setActiveTab(2)} // Switch to applications tab
                            >
                              View Details
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography color="text.secondary">
                    No recent applications. Start applying to jobs!
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        );

      case 1: // All Jobs
        return (
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Box>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  All Jobs
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Browse and apply for the latest job opportunities
                </Typography>
              </Box>
              <Button 
                variant="contained" 
                color="primary"
                startIcon={<FilterListIcon />}
              >
                Filters
              </Button>
            </Box>

            {/* Search and Filter */}
            <Paper sx={{ p: 2, mb: 3 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={5}>
                  <TextField
                    fullWidth
                    placeholder="Search jobs..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={5}>
                  <TextField
                    fullWidth
                    placeholder="Location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <Button fullWidth variant="contained" color="primary">
                    Search
                  </Button>
                </Grid>
              </Grid>
            </Paper>

            {/* Jobs List */}
            <Box>
              {(() => {
                // Filter and paginate
                const filtered = jobs.filter(j => {
                  const q = search.trim().toLowerCase();
                  const matchesSearch = !q || j.title?.toLowerCase().includes(q) || j.company?.toLowerCase().includes(q) || j.location?.toLowerCase().includes(q);
                  const matchesLocation = !location.trim() || j.location?.toLowerCase().includes(location.trim().toLowerCase());
                  return matchesSearch && matchesLocation;
                });
                const total = filtered.length;
                const startIndex = (jobsPage - 1) * jobsPerPage;
                const pageItems = filtered.slice(startIndex, startIndex + jobsPerPage);
                return (
                  <>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="body1" color="text.secondary">
                        {total} jobs found
                      </Typography>
                      <Box>
                        <Typography variant="body2" color="text.secondary" component="span" sx={{ mr: 1 }}>
                          Page {jobsPage} of {Math.max(1, Math.ceil(total / jobsPerPage))}
                        </Typography>
                      </Box>
                    </Box>

                    {total > 0 ? (
                      <>
                        <Grid container spacing={3}>
                          {pageItems.map((job) => (
                            <Grid item xs={12} key={job._id}>
                              <JobCard>
                                <CardContent>
                                  <Box display="flex" justifyContent="space-between">
                                    <Box>
                                      <Typography variant="h6" component="div">
                                        {job.title}
                                      </Typography>
                                      <Typography variant="body2" color="text.secondary">
                                        {job.company?.name || job.company || 'Company'} • {job.location || 'Location'}
                                      </Typography>
                                      <Box mt={1} display="flex" flexWrap="wrap" gap={1}>
                                        {isNewJob(job) && <Chip label="New" color="success" size="small" />}
                                        {String(job.location).toLowerCase().includes('remote') && <Chip label="Remote" color="primary" size="small" variant="outlined" />}
                                        {Array.isArray(job.skills) && job.skills.slice(0, 3).map((skill, idx) => (
                                          <Chip key={idx} label={skill} size="small" />
                                        ))}
                                      </Box>
                                    </Box>
                                    <Box>
                                      <Button 
                                        variant="contained" 
                                        color="primary"
                                        onClick={() => handleApply(job._id)}
                                        disabled={Array.isArray(applications) && applications.some(app => app.job?._id === job._id)}
                                      >
                                        {Array.isArray(applications) && applications.some(app => app.job?._id === job._id) ? 'Applied' : 'Apply Now'}
                                      </Button>
                                    </Box>
                                  </Box>
                                </CardContent>
                                <CardActions sx={{ justifyContent: 'space-between', p: 2, pt: 0 }}>
                                  <Typography variant="caption" color="text.secondary">
                                    Posted {new Date(job.createdAt || Date.now()).toLocaleDateString()}
                                  </Typography>
                                  <IconButton 
                                    size="small" 
                                    onClick={() => handleSaveJob(job._id)}
                                    color={savedJobs.some(j => j._id === job._id) ? 'primary' : 'default'}
                                  >
                                    {savedJobs.some(j => j._id === job._id) ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                                  </IconButton>
                                </CardActions>
                              </JobCard>
                            </Grid>
                          ))}
                        </Grid>

                        <Box display="flex" justifyContent="center" mt={3}>
                          <Pagination
                            count={Math.max(1, Math.ceil(total / jobsPerPage))}
                            page={jobsPage}
                            onChange={(e, page) => setJobsPage(page)}
                            color="primary"
                          />
                        </Box>
                      </>
                    ) : (
                      <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <SearchIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                        <Typography variant="h6" gutterBottom>
                          No jobs found
                        </Typography>
                        <Typography variant="body1" color="text.secondary" mb={3}>
                          We couldn't find any jobs matching your search. Try adjusting your filters.
                        </Typography>
                        <Button 
                          variant="outlined" 
                          color="primary"
                          onClick={() => {
                            setSearch('');
                            setLocation('');
                            setJobsPage(1);
                          }}
                        >
                          Clear all filters
                        </Button>
                      </Paper>
                    )}
                  </>
                );
              })()}
            </Box>
          </Box>
        );

      case 2: // Applications
        return (
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              My Applications
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={3}>
              Track the status of your job applications
            </Typography>

            {applications.length > 0 ? (
              <Grid container spacing={3}>
                {applications.map((app) => (
                  <Grid item xs={12} key={app._id}>
                    <Card>
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                          <Box>
                            <Typography variant="h6" component="div">
                              {app.job?.title || 'Job Title'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {app.job?.company?.name || 'Company'} • {app.job?.location || 'Location'}
                            </Typography>
                            <Box mt={1}>
                              <Typography variant="body2" component="span">
                                Applied on {new Date(app.appliedAt).toLocaleDateString()}
                              </Typography>
                              <Chip 
                                label={app.status || 'Pending'} 
                                color={
                                  app.status === 'Approved' ? 'success' : 
                                  app.status === 'Rejected' ? 'error' : 'default'
                                }
                                size="small"
                                sx={{ ml: 1 }}
                              />
                            </Box>
                          </Box>
                          <Button 
                            variant="outlined" 
                            size="small"
                            onClick={() => {}}
                          >
                            View Details
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <DescriptionIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No applications yet
                </Typography>
                <Typography variant="body1" color="text.secondary" mb={3}>
                  You haven't applied to any jobs yet. Start browsing jobs to apply!
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary"
                  onClick={() => setActiveTab(1)}
                >
                  Browse Jobs
                </Button>
              </Paper>
            )}
          </Box>
        );

      case 3: // Saved Jobs
        return (
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Saved Jobs
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={3}>
              Your saved job listings
            </Typography>

            {savedJobs.length > 0 ? (
              <Grid container spacing={3}>
                {savedJobs.map((job) => (
                  <Grid item xs={12} key={job._id}>
                    <JobCard>
                      <CardContent>
                        <Box display="flex" justifyContent="space-between">
                          <Box>
                            <Typography variant="h6" component="div">
                              {job.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {job.company?.name || 'Company'} • {job.location || 'Location'}
                            </Typography>
                            <Box mt={1} display="flex" flexWrap="wrap" gap={1}>
                              {job.skills?.slice(0, 3).map((skill, idx) => (
                                <Chip key={idx} label={skill} size="small" />
                              ))}
                            </Box>
                          </Box>
                          <Box>
                            <Button 
                              variant="contained" 
                              color="primary"
                              onClick={() => handleApply(job._id)}
                              disabled={Array.isArray(applications) && applications.some(app => app.job?._id === job._id)}
                            >
                              {Array.isArray(applications) && applications.some(app => app.job?._id === job._id) ? 'Applied' : 'Apply Now'}
                            </Button>
                          </Box>
                        </Box>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'space-between', p: 2, pt: 0 }}>
                        <Typography variant="caption" color="text.secondary">
                          Posted {new Date(job.postedAt || Date.now()).toLocaleDateString()}
                        </Typography>
                        <IconButton 
                          size="small" 
                          onClick={() => handleSaveJob(job._id)}
                          color="primary"
                        >
                          <BookmarkIcon />
                        </IconButton>
                      </CardActions>
                    </JobCard>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <BookmarkBorderIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No saved jobs
                </Typography>
                <Typography variant="body1" color="text.secondary" mb={3}>
                  Save jobs you're interested in to view them here later.
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary"
                  onClick={() => setActiveTab(1)}
                >
                  Browse Jobs
                </Button>
              </Paper>
            )}
          </Box>
        );

      case 4: // Video Resume
        return (
          <Box sx={{ maxWidth: 800, mx: 'auto' }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Video Resume
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={3}>
              Upload and manage your video resume
            </Typography>

            <Paper sx={{ p: 3, mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Upload Video Resume
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Record or upload a short video (2-3 minutes) introducing yourself and highlighting your skills and experience.
                This will help employers get to know you better.
              </Typography>
              
              <VideoResumeUpload 
                userId={resolveUserId()}
                onUploadSuccess={(resp) => {
                  // Use server response immediately
                  if (resp?.url) {
                    setVideoResumeUrl(`${API_BASE}${resp.url}`);
                  }
                  if (resp?.id) setVideoResumeId(resp.id);
                  // Fallback: refetch latest record
                  (async () => {
                    try {
                      const token = localStorage.getItem('token');
                      const uid = resolveUserId();
                      if (!uid) return;
                      const vRes = await fetch(`${API_BASE}/api/videos/user/${uid}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                      });
                      if (vRes.ok) {
                        const vData = await vRes.json();
                        setVideoResumeUrl(`${API_BASE}${vData.url}`);
                        if (vData.id) setVideoResumeId(vData.id);
                      }
                    } catch (e) {}
                  })();
                }}
                maxSizeMB={50}
                maxDuration={180}
              />
              
              <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                Max file size: 50MB | Max duration: 3 minutes | Supported formats: MP4, WebM, OGG
              </Typography>
            </Paper>

            <Typography variant="h6" gutterBottom>
              Your Video Resume
            </Typography>
            <Paper sx={{ p: 3 }}>
              {videoResumeUrl ? (
                <Box>
                  <video 
                    controls 
                    src={videoResumeUrl} 
                    style={{ width: '100%', borderRadius: 4, marginBottom: 16 }}
                  />
                  {videoResumeUrl && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                      Stream URL: <a href={videoResumeUrl} target="_blank" rel="noreferrer">{videoResumeUrl}</a>
                    </Typography>
                  )}
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body1">
                      Your video resume is ready to be viewed by employers.
                    </Typography>
                    <Box>
                      <Button 
                        variant="outlined" 
                        color="error"
                        size="small"
                        onClick={async () => {
                          try {
                            const token = localStorage.getItem('token');
                            if (!videoResumeId) {
                              console.warn('No video id to delete');
                              return;
                            }
                            const delRes = await fetch(`http://localhost:5050/api/videos/${videoResumeId}`, {
                              method: 'DELETE',
                              headers: { 'Authorization': `Bearer ${token}` }
                            });
                            const data = await delRes.json().catch(() => ({}));
                            if (!delRes.ok) {
                              console.error('Failed to delete video resume', data);
                            } else {
                              setVideoResumeUrl('');
                              setVideoResumeId('');
                              console.log('Video resume deleted successfully');
                            }
                          } catch (err) {
                            console.error('Error deleting video resume:', err);
                          }
                        }}
                        sx={{ mr: 1 }}
                      >
                        Delete
                      </Button>
                      <Button 
                        variant="contained" 
                        color="primary"
                        size="small"
                        onClick={() => {
                          if (videoResumeUrl) {
                            window.open(videoResumeUrl, '_blank', 'noopener');
                          } else if (videoResumeId) {
                            window.open(`${API_BASE}/api/videos/${videoResumeId}/stream`, '_blank', 'noopener');
                          }
                        }}
                      >
                        View Full Screen
                      </Button>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box textAlign="center" py={4}>
                  <VideoResumeIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    No video resume uploaded yet
                  </Typography>
                  <Typography variant="body1" color="text.secondary" mb={3}>
                    Upload a video resume to showcase your personality and skills to potential employers.
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        );

      case 5: // Settings
        return (
          <Box sx={{ maxWidth: 800, mx: 'auto' }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Settings
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={3}>
              Manage your account and preferences
            </Typography>

            <Paper sx={{ p: 3, mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Profile Information
              </Typography>
              <Box display="flex" alignItems="center" mb={3}>
                <Avatar 
                  src={profilePictureUrl} 
                  sx={{ width: 80, height: 80, mr: 3 }}
                >
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {user?.name || 'User Name'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user?.email || 'user@example.com'}
                  </Typography>
                  <Button 
                    variant="outlined" 
                    size="small"
                    sx={{ mt: 1 }}
                    onClick={handleChangePhotoClick}
                  >
                    Change Photo
                  </Button>
                  <input type="file" accept="image/*" ref={profileInputRef} onChange={handleProfilePhotoSelected} style={{ display: 'none' }} />
                  {isUploadingProfilePic && (
                    <Typography variant="caption" color="text.secondary" display="block">Uploading...</Typography>
                  )}
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={user?.email || ''}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    type="tel"
                    value={user?.phone || ''}
                    margin="normal"
                  />
                </Grid>
                
              </Grid>
            </Paper>

            <Paper sx={{ p: 3, mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Change Password
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Current Password"
                    type="password"
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="New Password"
                    type="password"
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button 
                    variant="contained" 
                    color="primary"
                    sx={{ mt: 1 }}
                  >
                    Update Password
                  </Button>
                </Grid>
              </Grid>
            </Paper>

            <Paper sx={{ p: 3, mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Resume
              </Typography>
              
              {resumeUrl ? (
                <Box>
                  <Box display="flex" alignItems="center" mb={2}>
                    <DescriptionIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      Your resume is uploaded
                    </Typography>
                  </Box>
                  <Box display="flex" gap={1}>
                    <Button 
                      variant="outlined" 
                      size="small"
                      onClick={() => window.open(resumeUrl, '_blank')}
                    >
                      View Resume
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small"
                      color="error"
                      onClick={() => setResumeUrl('')}
                    >
                      Remove
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box>
                  <input
                    accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    id="resume-upload"
                    type="file"
                    onChange={(e) => handleResumeUpload(e.target.files[0])}
                  />
                  <label htmlFor="resume-upload">
                    <Button 
                      variant="contained" 
                      component="span"
                      startIcon={<CloudUploadIcon />}
                      disabled={uploadingResume}
                    >
                      {uploadingResume ? 'Uploading...' : 'Upload Resume'}
                    </Button>
                  </label>
                  <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                    Supported formats: PDF, DOC, DOCX (Max 5MB)
                  </Typography>
                </Box>
              )}
            </Paper>

            <Paper sx={{ p: 3, borderColor: 'error.main', border: 1 }}>
              <Typography variant="h6" color="error" gutterBottom>
                Danger Zone
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Deleting your account will permanently remove all your data. This action cannot be undone.
              </Typography>
              <Button 
                variant="outlined" 
                color="error"
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                    // Handle account deletion
                    console.log('Account deletion requested');
                  }
                }}
              >
                Delete My Account
              </Button>
            </Paper>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Sidebar */}
      <Paper
        elevation={0}
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          width: 240,
          height: '100vh',
          position: 'fixed',
          borderRight: '1px solid',
          borderColor: 'divider',
          zIndex: 1,
        }}
      >
        <Typography variant="h6" sx={{ p: 2, fontWeight: 'bold' }}>
          Job Portal
        </Typography>
        
        <Tabs
          orientation="vertical"
          variant="scrollable"
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            '& .MuiTabs-indicator': {
              left: 0,
              right: 'auto',
              width: 4,
              borderRadius: '0 4px 4px 0',
            },
          }}
        >
          {tabs.map((tab, index) => (
            <Tab 
              key={index}
              icon={tab.icon}
              iconPosition="start"
              label={tab.label}
              sx={{ 
                justifyContent: 'flex-start', 
                textTransform: 'none',
                minHeight: 48,
                '&.Mui-selected': {
                  color: 'primary.main',
                  fontWeight: 'medium',
                },
              }}
            />
          ))}
        </Tabs>
        
        <Box sx={{ mt: 'auto', p: 2 }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={logout}
            fullWidth
          >
            Logout
          </Button>
        </Box>
      </Paper>

      {/* Main Content */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          ml: { md: '240px' },
          p: { xs: 2, md: 3 },
          width: { md: 'calc(100% - 240px)' },
          maxWidth: '100%',
          overflowX: 'hidden',
        }}
      >
        {renderTabContent()}
      </Box>
    </Box>
  );
};

export default StudentDashboard;
