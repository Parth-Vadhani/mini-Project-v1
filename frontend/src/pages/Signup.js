import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Typography,
  Container,
  Paper,
  Alert,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Link as MuiLink,
  Divider,
  Stepper,
  Step,
  StepLabel,
  Button,
  Grid,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Business as BusinessIcon,
  School as SchoolIcon,
  AdminPanelSettings as AdminIcon,
  CheckCircle as CheckCircleIcon,
  Google as GoogleIcon,
  GitHub as GitHubIcon,
  LinkedIn as LinkedInIcon,
} from '@mui/icons-material';
import FormInput from '../components/common/FormInput';
import CustomButton from '../components/common/CustomButton';

const steps = ['Account Type', 'Account Details', 'Complete'];

const Signup = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    handleNext();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await signup(name, email, password, role, role === 'recruiter' ? company : undefined);
      if (response?.message) {
        setError(response.message);
      } else {
        handleNext();
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderRoleSelection = () => (
    <Box sx={{ width: '100%', textAlign: 'center' }}>
      <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
        I am a...
      </Typography>
      <Grid container spacing={3} justifyContent="center">
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={role === 'student' ? 4 : 1}
            onClick={() => handleRoleSelect('student')}
            sx={{
              p: 3,
              textAlign: 'center',
              cursor: 'pointer',
              border: role === 'student' ? '2px solid' : '1px solid',
              borderColor: role === 'student' ? 'primary.main' : 'divider',
              borderRadius: 2,
              height: '100%',
              '&:hover': {
                borderColor: 'primary.main',
                boxShadow: 4,
              },
            }}
          >
            <SchoolIcon color="primary" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h6" gutterBottom>Student</Typography>
            <Typography variant="body2" color="text.secondary">
              Looking for job opportunities and internships
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={role === 'recruiter' ? 4 : 1}
            onClick={() => handleRoleSelect('recruiter')}
            sx={{
              p: 3,
              textAlign: 'center',
              cursor: 'pointer',
              border: role === 'recruiter' ? '2px solid' : '1px solid',
              borderColor: role === 'recruiter' ? 'primary.main' : 'divider',
              borderRadius: 2,
              height: '100%',
              '&:hover': {
                borderColor: 'primary.main',
                boxShadow: 4,
              },
            }}
          >
            <BusinessIcon color="primary" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h6" gutterBottom>Recruiter</Typography>
            <Typography variant="body2" color="text.secondary">
              Looking to hire talented students and graduates
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

  const renderAccountForm = () => (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FormInput
            name="name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
            autoFocus
          />
        </Grid>
        <Grid item xs={12}>
          <FormInput
            name="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormInput
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormInput
            name="confirmPassword"
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            fullWidth
            error={password && confirmPassword && password !== confirmPassword}
            helperText={
              password && confirmPassword && password !== confirmPassword
                ? 'Passwords do not match'
                : ''
            }
          />
        </Grid>
        {role === 'recruiter' && (
          <Grid item xs={12}>
            <FormInput
              name="company"
              label="Company Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required={role === 'recruiter'}
              fullWidth
            />
          </Grid>
        )}
      </Grid>
      
      {error && (
        <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button onClick={handleBack}>
          Back
        </Button>
        <CustomButton
          type="submit"
          variant="contained"
          color="primary"
          loading={isLoading}
          sx={{ minWidth: '120px' }}
        >
          Create Account
        </CustomButton>
      </Box>
    </Box>
  );

  const renderComplete = () => (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <CheckCircleIcon color="success" sx={{ fontSize: 80, mb: 2 }} />
      <Typography variant="h5" gutterBottom>
        Account Created Successfully!
      </Typography>
      <Typography color="text.secondary" paragraph>
        Thank you for signing up. Your account has been created successfully.
      </Typography>
      <Typography color="text.secondary" paragraph>
        We've sent a verification email to <strong>{email}</strong>. Please verify your email to continue.
      </Typography>
      <CustomButton
        variant="contained"
        color="primary"
        onClick={() => navigate('/login')}
        sx={{ mt: 2 }}
      >
        Go to Login
      </CustomButton>
    </Box>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderRoleSelection();
      case 1:
        return renderAccountForm();
      case 2:
        return renderComplete();
      default:
        return null;
    }
  };

  return (
    <Container 
      component="main" 
      maxWidth="md"
      sx={{
        py: 4,
        minHeight: 'calc(100vh - 64px)', // Adjust based on your header height
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flex: 1,
          width: '100%',
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography component="h1" variant="h4" fontWeight="bold" gutterBottom>
            Create Your Account
          </Typography>
          <Typography color="text.secondary">
            Join thousands of students and recruiters on our platform
          </Typography>
        </Box>
        
        <Paper
          elevation={3}
          sx={{
            p: { xs: 2, md: 4 },
            width: '100%',
            borderRadius: 2,
            mb: 4,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
            
            <Box sx={{ flex: 1 }}>
              {getStepContent(activeStep)}
            </Box>
            
            <Box sx={{ mt: 'auto', pt: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <MuiLink
                  component={Link}
                  to="/login"
                  color="primary"
                  underline="hover"
                  fontWeight="medium"
                >
                  Sign in
                </MuiLink>
              </Typography>
              
              <Divider sx={{ my: 3 }}>OR</Divider>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Sign up with
              </Typography>
              
              <Box sx={{ '& > button': { mx: 1 } }}>
                <IconButton
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <GoogleIcon color="error" />
                </IconButton>
                <IconButton
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <GitHubIcon />
                </IconButton>
                <IconButton
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <LinkedInIcon color="primary" />
                </IconButton>
              </Box>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Signup; 